import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasArea } from './canvas/CanvasArea';
import { Toolbar, type Tool } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import type { ElementType, MockElement, Project, SplitFill } from './model/types';
import { emptyProject } from './model/project-defaults';
import { insertBlankSpace, insertSplit, isBlankBg, isImageBg, MAX_CANVAS, removeSplit, resizeBlank, resizeSplit, setSplitFill } from './model/project';
import type { BlankOptions } from './canvas/BlankStart';
import { loadAutosave, normalizeProject, NotProjectError, rememberProject, saveAutosave } from './model/storage';
import { copyPng, download, renderPng, stamp } from './export';
import { canvasHeight } from './model/project';
import { useHistory } from './model/history';
import { addElement, alignElements, createElement, duplicateElements, moveElement, removeElement, removeElements, reorderElement, setElementProp, updateElement, updateElements } from './model/elements';
import { DrawBar } from './draw/DrawBar';
import { DEFAULT_STYLE, textElement, type DrawStyle, type DrawTool } from './draw/model';
import { LayersPanel } from './LayersPanel';
import { Palette } from './Palette';
import { useT } from './i18n';
import { FloatingGhost, usePaletteDrag } from './paletteDrag';
import { selIds, selectElements, toggleInSelection, type Selection } from './selection';
import { convertOldBackground, findQuietRow, loadImageElement, readImageBlob, sampleRowColor } from './canvas/image';
import { isGuess, saveLastScale } from './model/scalePref';
import { useScaleSource } from './model/useScaleSource';
import { ScaleNotice } from './ScaleControl';

const DEFAULT_GAP = 120;
/** Större projektfiler än så öppnas inte (skärmdumpar inbäddade som base64) */
const MAX_PROJECT_BYTES = 150 * 1024 * 1024;
const ZOOMS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2, 3];

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

export function App() {
  const [autosaved] = useState(loadAutosave);
  const history = useHistory<Project>(() => autosaved.project);
  const project = history.state;
  const setProject = history.set;
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [tool, setTool] = useState<Tool>('select');
  const [selection, setSelection] = useState<Selection>(null);
  const [zoom, setZoom] = useState(1);
  const [autosaveOk, setAutosaveOk] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const t = useT();
  const tRef = useRef(t);
  tRef.current = t;
  const [busy, setBusy] = useState(false);
  const { scaleSource, markScale } = useScaleSource(project);
  const areaRef = useRef<HTMLDivElement>(null);
  // Ritverktyg (visas med knappen Rita) och lagerlista
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawTool, setDrawTool] = useState<DrawTool | null>(null);
  const [drawStyle, setDrawStyle] = useState<DrawStyle>(DEFAULT_STYLE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [layersOpen, setLayersOpen] = useState(() => localStorage.getItem('d365mock.layers') === '1');
  useEffect(() => {
    try {
      localStorage.setItem('d365mock.layers', layersOpen ? '1' : '0');
    } catch {
      /* ignorera */
    }
  }, [layersOpen]);
  const activeDraw = tool === 'select' && drawOpen ? drawTool : null;

  // Ladda bildelementet när bakgrunden byts
  const dataUrl = isImageBg(project.background) ? project.background.dataUrl : undefined;
  useEffect(() => {
    if (!dataUrl) return setImg(null);
    let alive = true;
    loadImageElement(dataUrl).then((i) => alive && setImg(i), () => alive && setError(tRef.current.msg.readImageFailed));
    return () => {
      alive = false;
    };
  }, [dataUrl]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  // Autosparning som inte gick att läsa: försök rädda den (äldre bildformat), annars säg till
  const rejected = useRef(autosaved.rejected);
  useEffect(() => {
    if (!autosaved.rejected) return;
    let alive = true;
    void (async () => {
      try {
        const p = normalizeProject(await convertOldBackground(JSON.parse(autosaved.rejected!)));
        if (alive) setProject((cur) => (cur.background ? cur : p));
      } catch {
        if (alive) setError(tRef.current.msg.autosaveRejected);
      }
    })();
    return () => {
      alive = false;
    };
  }, [autosaved, setProject]);

  // Effekter körs bara när allt har ritats utan fel, så detta är alltid ett fungerande läge
  useEffect(() => rememberProject(project), [project]);

  // Autospara (debounce)
  useEffect(() => {
    // Skriv inte över en oläsbar autosparning med ett tomt projekt
    if (rejected.current && !project.background) return;
    rejected.current = null;
    const t = setTimeout(() => setAutosaveOk(saveAutosave(project)), 500);
    return () => clearTimeout(t);
  }, [project]);

  const fitZoom = useCallback(
    (w = project.background?.width) => {
      const area = areaRef.current;
      if (!area || !w) return 1;
      return Math.min(1, Math.max(0.1, (area.clientWidth - 48) / w));
    },
    [project.background?.width],
  );

  const loadBlob = useCallback(
    async (blob: Blob) => {
      try {
        setError(null);
        const { background, scale, source } = await readImageBlob(blob);
        if (project.background && (project.splits.length || project.elements.length)) {
          if (!confirm(t.msg.replaceBackground)) return;
        }
        setProject((p) => ({ ...p, background, scale, splits: [], elements: [] }));
        markScale(background, scale, source);
        // Avläst ur bilden: kom ihåg som bästa gissning nästa gång bilden inte avslöjar skalningen
        if (!isGuess(source)) saveLastScale(scale);
        setSelection(null);
        setZoom(fitZoom(background.width));
      } catch {
        setError(t.msg.readImageFailed);
      }
    },
    [project.background, project.splits.length, project.elements.length, fitZoom, markScale, t],
  );

  // Ctrl+V – klistra in skärmdump
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (isTyping(e.target)) return;
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        void loadBlob(file);
      }
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [loadBlob]);

  // Tangentbord
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) {
        // Escape lämnar fältet i egenskapspanelen så att kortkommandon fungerar igen
        if (e.key === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      const sel = selection;
      const ids = selIds(sel);
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) history.redo();
        else history.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        history.redo();
        return;
      }
      if (e.key === 'Escape') {
        setTool('select');
        setDrawTool(null);
        setSelection(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) {
        e.preventDefault();
        setProject((p) => (sel.kind === 'split' ? removeSplit(p, sel.id) : removeElements(p, sel.ids)));
        setSelection(null);
      } else if (ids.length && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 1 : 4;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        setProject((p) => {
          const patches: Record<string, Partial<MockElement>> = {};
          for (const el of p.elements) if (ids.includes(el.id)) patches[el.id] = { x: Math.max(0, el.x + dx), y: Math.max(0, el.y + dy) };
          return updateElements(p, patches);
        }, `geom:${ids.join(',')}`);
      } else if (ids.length && mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const [next, copies] = duplicateElements(project, ids);
        setProject(next);
        setSelection(selectElements(copies));
      } else if (mod && e.key.toLowerCase() === 'a' && project.elements.length) {
        e.preventDefault();
        setSelection(selectElements(project.elements.filter((x) => !x.hidden).map((x) => x.id)));
      } else if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && project.background) {
        setTool((t) => (t === 'split' ? 'select' : 'split'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, project, history]);

  const stepZoom = (dir: 1 | -1) =>
    setZoom((z) => {
      const next = dir > 0 ? ZOOMS.find((v) => v > z + 0.001) : [...ZOOMS].reverse().find((v) => v < z - 0.001);
      return next ?? z;
    });

  const onInsertSplit = (imageY: number) => {
    if (isBlankBg(project.background)) {
      if (project.background.height >= MAX_CANVAS) {
        setError(t.msg.canvasMax(MAX_CANVAS));
        setTool('select');
        return;
      }
      // Tom canvas: inget att klippa isär – skjut ned allt under linjen och gör canvasen högre
      setProject((p) => insertBlankSpace(p, imageY, DEFAULT_GAP));
      setTool('select');
      return;
    }
    const fill: SplitFill = { mode: 'row', srcY: img ? findQuietRow(img, imageY) : imageY - 1 };
    const [next, split] = insertSplit(project, imageY, DEFAULT_GAP, fill);
    setProject(next);
    setSelection({ kind: 'split', id: split.id });
    setTool('select');
  };

  const startBlank = (o: BlankOptions) => {
    setProject({ ...emptyProject(), scale: o.scale, background: { kind: 'blank', width: o.width, height: o.height, color: o.color } });
    saveLastScale(o.scale);
    setSelection(null);
    setZoom(fitZoom(o.width));
  };

  /** Ändra skalning (verktygsfältet eller panelen). Komponenternas mått skalas med; positionerna står kvar. */
  const changeScale = (scale: number) => {
    setProject((p) => {
      const k = scale / p.scale;
      const sz = (v: number) => Math.max(4, Math.round((v * k) / 4) * 4);
      return { ...p, scale, elements: p.elements.map((e) => ({ ...e, w: sz(e.w), h: sz(e.h) })) };
    });
    if (project.background) markScale(project.background, scale, 'manual');
    saveLastScale(scale);
  };

  const onAddElement = (type: ElementType, x?: number, y?: number, props?: Record<string, unknown>) => {
    if (!project.background) return;
    let px = x;
    let py = y;
    if (px === undefined || py === undefined) {
      // Klick i paletten: lägg till mitt i synlig del av canvasen
      const sc = areaRef.current?.querySelector('.canvas-scroll');
      px = sc ? (sc.scrollLeft + sc.clientWidth / 2) / zoom - 100 : 40;
      py = sc ? (sc.scrollTop + sc.clientHeight / 2) / zoom - 40 : 40;
    }
    const el = createElement(project, type, px, py);
    if (props) el.props = { ...el.props, ...props };
    // Släppt från paletten: exakt där förhandsvisningen stod (redan snappad, eller fri med Alt)
    if (x !== undefined && y !== undefined) Object.assign(el, { x: Math.max(0, x), y: Math.max(0, y) });
    setProject((p) => addElement(p, el));
    setSelection(selectElements([el.id]));
    setTool('select');
  };

  const paletteDrag = usePaletteDrag({ project, zoom, onDrop: (t, x, y, props) => onAddElement(t, x, y, props) });

  const exportImage = async (mode: 'download' | 'copy') => {
    const stage = document.getElementById('stage');
    if (!stage || !project.background) return;
    setBusy(true);
    setError(null);
    setSelection(null);
    setTool('select');
    try {
      // vänta en frame så att markering/hjälplinjer hinner försvinna
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const blob = await renderPng(stage, project.background.width, canvasHeight(project));
      if (mode === 'download') {
        download(blob, `mockup_${stamp()}.png`);
      } else {
        await copyPng(blob);
        setNotice(t.msg.copied);
      }
    } catch (e) {
      setError(mode === 'copy' ? t.msg.copyFailed : t.msg.exportFailed((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const saveProject = () => {
    const blob = new Blob([JSON.stringify(project)], { type: 'application/json' });
    download(blob, `mockup_${stamp()}.d365mock.json`);
  };

  const openProject = async (f: File) => {
    try {
      if (f.size > MAX_PROJECT_BYTES) {
        setError(t.msg.fileTooLarge);
        return;
      }
      const p = normalizeProject(await convertOldBackground(JSON.parse(await f.text())));
      if (project.background && !confirm(t.msg.openProjectConfirm)) return;
      setProject(p);
      setSelection(null);
      setZoom(fitZoom(p.background?.width));
    } catch (e) {
      setError(e instanceof NotProjectError ? t.msg.notProject : t.msg.readProjectFailed);
    }
  };

  const selectedSplit = selection?.kind === 'split' ? (project.splits.find((s) => s.id === selection.id) ?? null) : null;
  const selectedIds = selIds(selection);
  const selectedElement = selectedIds.length === 1 ? (project.elements.find((e) => e.id === selectedIds[0]) ?? null) : null;

  return (
    <div className="app">
      <Toolbar
        hasImage={!!project.background}
        scale={project.scale}
        scaleSource={scaleSource}
        onScale={changeScale}
        tool={tool}
        setTool={setTool}
        zoom={zoom}
        onZoomIn={() => stepZoom(1)}
        onZoomOut={() => stepZoom(-1)}
        onZoomFit={() => setZoom(fitZoom())}
        onZoomPixel={() => setZoom(1 / (window.devicePixelRatio || 1))}
        onOpenFile={(f) => void loadBlob(f)}
        onOpenProject={(f) => void openProject(f)}
        onSaveProject={saveProject}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={history.undo}
        onRedo={history.redo}
        showMarks={project.showMarks !== false}
        onShowMarks={(v) => setProject((p) => ({ ...p, showMarks: v }))}
        onExport={() => void exportImage('download')}
        onCopy={() => void exportImage('copy')}
        busy={busy}
        drawOpen={drawOpen}
        onToggleDraw={() => {
          setDrawOpen((o) => !o);
          setDrawTool(null);
          setTool('select');
        }}
        layersOpen={layersOpen}
        onToggleLayers={() => setLayersOpen((o) => !o)}
        onNew={() => {
          if (project.background && !confirm(t.msg.newConfirm)) return;
          setProject(emptyProject());
          setSelection(null);
        }}
      />
      <Palette
        enabled={!!project.background}
        onAdd={(t, props) => onAddElement(t, undefined, undefined, props)}
        onDragBegin={paletteDrag.begin}
        dragging={paletteDrag.drag?.key ?? null}
      />
      {paletteDrag.drag && !paletteDrag.preview && (
        <FloatingGhost drag={paletteDrag.drag} project={project} zoom={zoom} />
      )}
      <main className="canvas-area" ref={areaRef}>
        <CanvasArea
          project={project}
          img={img}
          zoom={zoom}
          onZoomStep={stepZoom}
          tool={tool}
          selection={selection}
          onSelect={setSelection}
          dropPreview={paletteDrag.preview}
          onElementsChange={(patches) => setProject((p) => updateElements(p, patches), `geom:${Object.keys(patches).join(',')}`)}
          onInsertSplit={onInsertSplit}
          onResizeSplit={(id, h) => setProject((p) => resizeSplit(p, id, h), `split:${id}`)}
          onDropFile={(f) => void loadBlob(f)}
          onStartBlank={startBlank}
          drawTool={activeDraw}
          drawStyle={drawStyle}
          onDrawShape={(el) => {
            setProject((p) => addElement(p, el));
            setSelection(selectElements([el.id]));
          }}
          onDrawText={(at) => {
            const el = textElement(at, drawStyle, project.scale);
            setProject((p) => addElement(p, el), `text:${el.id}`);
            setSelection(selectElements([el.id]));
            setEditingId(el.id);
          }}
          editingId={editingId}
          onStartEdit={(id) => setEditingId(id)}
          onEditText={(id, text, h) =>
            setProject((p) => {
              const el = p.elements.find((x) => x.id === id);
              return el ? updateElement(p, id, { h: Math.round(h), props: { ...el.props, text } }) : p;
            }, `text:${id}`)
          }
          onEditDone={(id) => {
            setEditingId(null);
            // Tom text tas bort direkt (slås ihop med skapandet i ångra-historiken)
            setProject((p) => {
              const el = p.elements.find((x) => x.id === id);
              return el && !String(el.props.text ?? '').trim() ? removeElement(p, id) : p;
            }, `text:${id}`);
          }}
        />
        {drawOpen && project.background && (
          <DrawBar
            tool={drawTool}
            onTool={(k) => {
              setDrawTool(k);
              setTool('select');
            }}
            style={drawStyle}
            onStyle={setDrawStyle}
            onClose={() => {
              setDrawOpen(false);
              setDrawTool(null);
            }}
          />
        )}
        {layersOpen && project.background && (
          <LayersPanel
            elements={project.elements}
            selection={selection}
            onSelect={(id, additive) => {
              setSelection(additive ? toggleInSelection(selection, id) : selectElements([id]));
              setDrawTool(null);
              requestAnimationFrame(() =>
                document.querySelector(`[data-el-id="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }),
              );
            }}
            onToggleHidden={(id) =>
              setProject((p) => {
                const el = p.elements.find((x) => x.id === id);
                return el ? updateElement(p, id, { hidden: !el.hidden || undefined }) : p;
              })
            }
            onMove={(id, dir) => setProject((p) => moveElement(p, id, dir))}
            onRename={(id, name) => setProject((p) => updateElement(p, id, { name: name.trim() || undefined }))}
            onClose={() => setLayersOpen(false)}
          />
        )}
        {error && (
          <div className="toast" role="alert" onClick={() => setError(null)}>
            {error}
          </div>
        )}
        {notice && !error && <div className="toast ok">{notice}</div>}
        {project.background && scaleSource && isGuess(scaleSource) && (
          <ScaleNotice
            scale={project.scale}
            source={scaleSource}
            onConfirm={() => {
              markScale(project.background!, project.scale, 'manual');
              saveLastScale(project.scale);
            }}
          />
        )}
      </main>
      <PropertiesPanel
        project={project}
        split={selectedSplit}
        element={selectedElement}
        multiCount={selectedIds.length}
        onAlign={(how) => setProject((p) => alignElements(p, selectedIds, how))}
        onDuplicateMany={() => {
          const [next, copies] = duplicateElements(project, selectedIds);
          setProject(next);
          setSelection(selectElements(copies));
        }}
        onRemoveMany={() => {
          setProject((p) => removeElements(p, selectedIds));
          setSelection(null);
        }}
        onElementChange={(id, patch) =>
          setProject((p) => updateElement(p, id, patch), `el:${id}:${Object.keys(patch).join(',')}`)
        }
        onElementProp={(id, k, v) => setProject((p) => setElementProp(p, id, k, v), `prop:${id}:${k}`)}
        onDuplicate={(id) => {
          const [next, copies] = duplicateElements(project, [id]);
          setProject(next);
          setSelection(selectElements(copies));
        }}
        onReorder={(id, where) => setProject((p) => reorderElement(p, id, where))}
        onRemoveElement={(id) => {
          setProject((p) => removeElement(p, id));
          setSelection(null);
        }}
        onAccent={(accent) => setProject((p) => ({ ...p, theme: { ...p.theme, accent } }), 'accent')}
        autosaveOk={autosaveOk}
        onScale={changeScale}
        scaleSource={scaleSource}
        onResizeSplit={(id, h) => setProject((p) => resizeSplit(p, id, h), `split:${id}`)}
        onFill={(id, fill) => setProject((p) => setSplitFill(p, id, fill), `fill:${id}`)}
        quietRow={(y) => (img ? findQuietRow(img, y) : y - 1)}
        imageHeight={project.background?.height ?? 0}
        onResizeCanvas={(size) => setProject((p) => resizeBlank(p, size), 'canvas-size')}
        onCanvasColor={(color) =>
          setProject((p) => (isBlankBg(p.background) ? { ...p, background: { ...p.background, color } } : p), 'canvas-color')
        }
        sampleColor={(y) => (img ? sampleRowColor(img, y) : '#faf9f8')}
        onRemoveSplit={(id) => {
          setProject((p) => removeSplit(p, id));
          setSelection(null);
        }}
      />
    </div>
  );
}
