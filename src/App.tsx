import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasArea } from './canvas/CanvasArea';
import { Toolbar, type Tool } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import type { ElementType, Project, SplitFill } from './model/types';
import { emptyProject } from './model/project-defaults';
import { insertSplit, removeSplit, resizeSplit, setSplitFill } from './model/project';
import { loadAutosave, saveAutosave } from './model/storage';
import { addElement, createElement, duplicateElement, removeElement, reorderElement, setElementProp, updateElement } from './model/elements';
import { Palette } from './Palette';
import type { Selection } from './selection';
import { findQuietRow, loadImageElement, readImageBlob, sampleRowColor, type ScaleSource } from './canvas/image';

const DEFAULT_GAP = 120;
const ZOOMS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2, 3];

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

export function App() {
  const [project, setProject] = useState<Project>(loadAutosave);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [tool, setTool] = useState<Tool>('select');
  const [selection, setSelection] = useState<Selection>(null);
  const [zoom, setZoom] = useState(1);
  const [autosaveOk, setAutosaveOk] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scaleSource, setScaleSource] = useState<ScaleSource | 'manual' | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  // Ladda bildelementet när bakgrunden byts
  const dataUrl = project.background?.dataUrl;
  useEffect(() => {
    if (!dataUrl) return setImg(null);
    let alive = true;
    loadImageElement(dataUrl).then((i) => alive && setImg(i), () => alive && setError('Kunde inte läsa bilden'));
    return () => {
      alive = false;
    };
  }, [dataUrl]);

  // Autospara (debounce)
  useEffect(() => {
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
          if (!confirm('Ersätta bakgrunden? Glapp och element tas bort.')) return;
        }
        setProject((p) => ({ ...p, background, scale, splits: [], elements: [] }));
        setScaleSource(source);
        setSelection(null);
        setZoom(fitZoom(background.width));
      } catch {
        setError('Kunde inte läsa bilden');
      }
    },
    [project.background, project.splits.length, project.elements.length, fitZoom],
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
      if (e.key === 'Escape') {
        setTool('select');
        setSelection(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) {
        e.preventDefault();
        setProject((p) => (sel.kind === 'split' ? removeSplit(p, sel.id) : removeElement(p, sel.id)));
        setSelection(null);
      } else if (sel?.kind === 'element' && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 1 : 4;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        setProject((p) => {
          const el = p.elements.find((x) => x.id === sel.id);
          return el ? updateElement(p, sel.id, { x: Math.max(0, el.x + dx), y: Math.max(0, el.y + dy) }) : p;
        });
      } else if (sel?.kind === 'element' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const [next, copy] = duplicateElement(project, sel.id);
        setProject(next);
        if (copy) setSelection({ kind: 'element', id: copy.id });
      } else if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && project.background) {
        setTool((t) => (t === 'split' ? 'select' : 'split'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, project]);

  const stepZoom = (dir: 1 | -1) =>
    setZoom((z) => {
      const next = dir > 0 ? ZOOMS.find((v) => v > z + 0.001) : [...ZOOMS].reverse().find((v) => v < z - 0.001);
      return next ?? z;
    });

  const onInsertSplit = (imageY: number) => {
    const fill: SplitFill = { mode: 'row', srcY: img ? findQuietRow(img, imageY) : imageY - 1 };
    const [next, split] = insertSplit(project, imageY, DEFAULT_GAP, fill);
    setProject(next);
    setSelection({ kind: 'split', id: split.id });
    setTool('select');
  };

  const onAddElement = (type: ElementType, x?: number, y?: number) => {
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
    setProject((p) => addElement(p, el));
    setSelection({ kind: 'element', id: el.id });
    setTool('select');
  };

  const selectedSplit = selection?.kind === 'split' ? (project.splits.find((s) => s.id === selection.id) ?? null) : null;
  const selectedElement = selection?.kind === 'element' ? (project.elements.find((e) => e.id === selection.id) ?? null) : null;

  return (
    <div className="app">
      <Toolbar
        hasImage={!!project.background}
        tool={tool}
        setTool={setTool}
        zoom={zoom}
        onZoomIn={() => stepZoom(1)}
        onZoomOut={() => stepZoom(-1)}
        onZoomFit={() => setZoom(fitZoom())}
        onZoomPixel={() => setZoom(1 / (window.devicePixelRatio || 1))}
        onOpenFile={(f) => void loadBlob(f)}
        onNew={() => {
          if (project.background && !confirm('Börja om? Allt i nuvarande mockup tas bort.')) return;
          setProject(emptyProject());
          setSelection(null);
        }}
      />
      <Palette enabled={!!project.background} onAdd={(t) => onAddElement(t)} />
      <main className="canvas-area" ref={areaRef}>
        <CanvasArea
          project={project}
          img={img}
          zoom={zoom}
          onZoomStep={stepZoom}
          tool={tool}
          selection={selection}
          onSelect={setSelection}
          onDropElement={(t, x, y) => onAddElement(t, x, y)}
          onElementChange={(id, patch) => setProject((p) => updateElement(p, id, patch))}
          onInsertSplit={onInsertSplit}
          onResizeSplit={(id, h) => setProject((p) => resizeSplit(p, id, h))}
          onDropFile={(f) => void loadBlob(f)}
        />
        {error && (
          <div className="toast" role="alert" onClick={() => setError(null)}>
            {error}
          </div>
        )}
      </main>
      <PropertiesPanel
        project={project}
        split={selectedSplit}
        element={selectedElement}
        onElementChange={(id, patch) => setProject((p) => updateElement(p, id, patch))}
        onElementProp={(id, k, v) => setProject((p) => setElementProp(p, id, k, v))}
        onDuplicate={(id) => {
          const [next, copy] = duplicateElement(project, id);
          setProject(next);
          if (copy) setSelection({ kind: 'element', id: copy.id });
        }}
        onReorder={(id, where) => setProject((p) => reorderElement(p, id, where))}
        onRemoveElement={(id) => {
          setProject((p) => removeElement(p, id));
          setSelection(null);
        }}
        onAccent={(accent) => setProject((p) => ({ ...p, theme: { ...p.theme, accent } }))}
        autosaveOk={autosaveOk}
        onScale={(scale) => {
          // Komponenternas mått skalas med; positionerna (i bildens pixlar) står kvar
          setProject((p) => {
            const k = scale / p.scale;
            const sz = (v: number) => Math.max(4, Math.round((v * k) / 4) * 4);
            return { ...p, scale, elements: p.elements.map((e) => ({ ...e, w: sz(e.w), h: sz(e.h) })) };
          });
          setScaleSource('manual');
        }}
        scaleSource={scaleSource}
        onResizeSplit={(id, h) => setProject((p) => resizeSplit(p, id, h))}
        onFill={(id, fill) => setProject((p) => setSplitFill(p, id, fill))}
        quietRow={(y) => (img ? findQuietRow(img, y) : y - 1)}
        imageHeight={project.background?.height ?? 0}
        sampleColor={(y) => (img ? sampleRowColor(img, y) : '#faf9f8')}
        onRemoveSplit={(id) => {
          setProject((p) => removeSplit(p, id));
          setSelection(null);
        }}
      />
    </div>
  );
}
