import { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasArea } from './canvas/CanvasArea';
import { Toolbar, type Tool } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import type { Project, SplitFill } from './model/types';
import { emptyProject } from './model/project-defaults';
import { insertSplit, removeSplit, resizeSplit, setSplitFill } from './model/project';
import { loadAutosave, saveAutosave } from './model/storage';
import { findQuietRow, loadImageElement, readImageBlob, sampleRowColor } from './canvas/image';

const DEFAULT_GAP = 120;
const ZOOMS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2, 3];

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

export function App() {
  const [project, setProject] = useState<Project>(loadAutosave);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [tool, setTool] = useState<Tool>('select');
  const [selectedSplitId, setSelectedSplitId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [autosaveOk, setAutosaveOk] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
        const { background, scale } = await readImageBlob(blob);
        if (project.background && (project.splits.length || project.elements.length)) {
          if (!confirm('Ersätta bakgrunden? Glapp och element tas bort.')) return;
        }
        setProject((p) => ({ ...p, background, scale: scale ?? p.scale, splits: [], elements: [] }));
        setSelectedSplitId(null);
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
      if (isTyping(e.target)) return;
      if (e.key === 'Escape') {
        setTool('select');
        setSelectedSplitId(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedSplitId) {
        e.preventDefault();
        setProject((p) => removeSplit(p, selectedSplitId));
        setSelectedSplitId(null);
      } else if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && project.background) {
        setTool((t) => (t === 'split' ? 'select' : 'split'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSplitId, project.background]);

  const stepZoom = (dir: 1 | -1) =>
    setZoom((z) => {
      const next = dir > 0 ? ZOOMS.find((v) => v > z + 0.001) : [...ZOOMS].reverse().find((v) => v < z - 0.001);
      return next ?? z;
    });

  const onInsertSplit = (imageY: number) => {
    const fill: SplitFill = { mode: 'row', srcY: img ? findQuietRow(img, imageY) : imageY - 1 };
    const [next, split] = insertSplit(project, imageY, DEFAULT_GAP, fill);
    setProject(next);
    setSelectedSplitId(split.id);
    setTool('select');
  };

  const selectedSplit = project.splits.find((s) => s.id === selectedSplitId) ?? null;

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
          setSelectedSplitId(null);
        }}
      />
      <aside className="palette">
        <p className="panel-title">Komponenter</p>
        <p className="muted">Kommer i nästa steg.</p>
      </aside>
      <main className="canvas-area" ref={areaRef}>
        <CanvasArea
          project={project}
          img={img}
          zoom={zoom}
          onZoomStep={stepZoom}
          tool={tool}
          selectedSplitId={selectedSplitId}
          onSelectSplit={setSelectedSplitId}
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
        autosaveOk={autosaveOk}
        onScale={(scale) => setProject((p) => ({ ...p, scale }))}
        onResizeSplit={(id, h) => setProject((p) => resizeSplit(p, id, h))}
        onFill={(id, fill) => setProject((p) => setSplitFill(p, id, fill))}
        quietRow={(y) => (img ? findQuietRow(img, y) : y - 1)}
        imageHeight={project.background?.height ?? 0}
        sampleColor={(y) => (img ? sampleRowColor(img, y) : '#faf9f8')}
        onRemoveSplit={(id) => {
          setProject((p) => removeSplit(p, id));
          setSelectedSplitId(null);
        }}
      />
    </div>
  );
}
