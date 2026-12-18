import { useEffect, useRef, useState } from 'react';
import type { Project } from '../model/types';
import { canvasHeight, canvasToImageY, segments, sortedSplits, splitCanvasY } from '../model/project';
import { SplitGap } from './SplitGap';
import type { Tool } from '../Toolbar';

type Props = {
  project: Project;
  img: HTMLImageElement | null;
  zoom: number;
  onZoomStep: (dir: 1 | -1) => void;
  tool: Tool;
  selectedSplitId: string | null;
  onSelectSplit: (id: string | null) => void;
  onInsertSplit: (imageY: number) => void;
  onResizeSplit: (id: string, height: number) => void;
  onDropFile: (f: File) => void;
};

/**
 * Canvas: bakgrundsbilden ritas i segment med glapp emellan.
 * Allt inuti `.stage` är i canvas-koordinater (bildpixlar); zoom är bara en CSS-transform.
 */
export function CanvasArea(p: Props) {
  const { project, zoom } = p;
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ canvasY: number; imageY: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Ctrl+scroll zoomar (måste vara icke-passiv för att kunna stoppa webbläsarzoom)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      p.onZoomStep(e.deltaY < 0 ? 1 : -1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [p.onZoomStep]); // eslint-disable-line react-hooks/exhaustive-deps

  const toCanvasY = (clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return (clientY - r.top) / zoom;
  };

  const dropProps = {
    onDragOver: (e: React.DragEvent) => {
      if ([...e.dataTransfer.items].some((i) => i.kind === 'file')) {
        e.preventDefault();
        setDragOver(true);
      }
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('image/'));
      if (f) p.onDropFile(f);
    },
  };

  const bg = project.background;
  if (!bg) {
    return (
      <div ref={wrapRef} className={'canvas-scroll empty' + (dragOver ? ' drag-over' : '')} {...dropProps}>
        <div className="placeholder">
          <strong>Klistra in en skärmdump (Ctrl+V)</strong>
          <br />
          eller dra in en bildfil hit.
          <br />
          <small>Bilden stannar i din webbläsare – inget skickas någonstans.</small>
        </div>
      </div>
    );
  }

  const H = canvasHeight(project);
  const splitMode = p.tool === 'split';

  return (
    <div ref={wrapRef} className={'canvas-scroll' + (dragOver ? ' drag-over' : '')} {...dropProps}>
      <div className="stage-outer" style={{ width: bg.width * zoom, height: H * zoom }}>
        <div
          ref={stageRef}
          className={'stage' + (splitMode ? ' split-mode' : '')}
          data-testid="stage"
          style={{ width: bg.width, height: H, transform: `scale(${zoom})` }}
          onMouseMove={(e) => {
            if (!splitMode) return;
            const cy = toCanvasY(e.clientY);
            const iy = canvasToImageY(project, cy);
            setHover(iy === null ? null : { canvasY: cy, imageY: Math.round(iy) });
          }}
          onMouseLeave={() => setHover(null)}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            if (splitMode) {
              const iy = canvasToImageY(project, toCanvasY(e.clientY));
              if (iy !== null && iy > 0 && iy < bg.height) p.onInsertSplit(Math.round(iy));
              setHover(null);
            } else if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.bg) {
              p.onSelectSplit(null);
            }
          }}
        >
          {segments(project).map((s) => (
            <div
              key={`${s.srcY}`}
              className="bg-segment"
              data-bg="1"
              style={{ top: s.canvasY, height: s.height, width: bg.width }}
            >
              <img src={bg.dataUrl} alt="" draggable={false} data-bg="1" style={{ top: -s.srcY }} />
            </div>
          ))}

          {sortedSplits(project).map((s) => (
            <SplitGap
              key={s.id}
              split={s}
              img={p.img}
              top={splitCanvasY(project, s)}
              width={bg.width}
              zoom={zoom}
              selected={s.id === p.selectedSplitId}
              interactive={!splitMode}
              onSelect={() => p.onSelectSplit(s.id)}
              onResize={(h) => p.onResizeSplit(s.id, h)}
            />
          ))}

          {splitMode && hover && (
            <div className="split-guide" style={{ top: hover.canvasY - 0.5 }}>
              <span style={{ transform: `scale(${1 / zoom})` }}>Infoga glapp vid y = {hover.imageY}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
