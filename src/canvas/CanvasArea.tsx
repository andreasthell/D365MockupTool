import { useEffect, useRef, useState } from 'react';
import type { MockElement, Project } from '../model/types';
import { canvasHeight, canvasToImageY, segments, sortedSplits, splitCanvasY } from '../model/project';
import { SplitGap } from './SplitGap';
import type { Tool } from '../Toolbar';
import { ElementView } from './ElementView';
import type { DropPreview } from '../paletteDrag';
import { REGISTRY } from '../d365/registry';
import { useT } from '../i18n';
import { constrain, shapeElement, thin, type DrawStyle, type DrawTool, type Pt, type ShapeKind } from '../draw/model';
import { DrawShape } from '../draw/DrawShape';
import type { Selection } from '../selection';

type Props = {
  project: Project;
  img: HTMLImageElement | null;
  zoom: number;
  onZoomStep: (dir: 1 | -1) => void;
  tool: Tool;
  selection: Selection;
  onSelect: (sel: Selection) => void;
  /** Komponent som dras från paletten: visas där den hamnar */
  dropPreview: DropPreview | null;
  onElementChange: (id: string, patch: Partial<MockElement>) => void;
  onInsertSplit: (imageY: number) => void;
  onResizeSplit: (id: string, height: number) => void;
  onDropFile: (f: File) => void;
  /** Aktivt ritverktyg (null = markera) */
  drawTool: DrawTool | null;
  drawStyle: DrawStyle;
  onDrawShape: (el: MockElement) => void;
  onDrawText: (at: Pt) => void;
  editingId: string | null;
  onStartEdit: (id: string) => void;
  onEditText: (id: string, text: string, h: number) => void;
  onEditDone: (id: string) => void;
};

/**
 * Canvas: bakgrundsbilden ritas i segment med glapp emellan.
 * Allt inuti `.stage` är i canvas-koordinater (bildpixlar); zoom är bara en CSS-transform.
 */
export function CanvasArea(p: Props) {
  const { project, zoom } = p;
  const t = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<{ canvasY: number; imageY: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  // Form som ritas just nu (förhandsvisning)
  const [draft, setDraft] = useState<MockElement | null>(null);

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

  const toCanvas = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: (clientX - r.left) / zoom, y: (clientY - r.top) / zoom };
  };
  const toCanvasY = (clientY: number) => toCanvas(0, clientY).y;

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
          <strong>{t.canvas.pasteTitle}</strong>
          <br />
          {t.canvas.orDrop}
          <br />
          <small>{t.canvas.privacy}</small>
        </div>
      </div>
    );
  }

  const H = canvasHeight(project);
  const splitMode = p.tool === 'split';
  const drawMode = !!p.drawTool;
  const selectMode = !splitMode && !drawMode;

  const startDraw = (e: React.PointerEvent) => {
    const tool = p.drawTool;
    if (!tool || e.button !== 0) return;
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    const a = toCanvas(e.clientX, e.clientY);
    if (tool === 'text') {
      p.onDrawText(a);
      return;
    }
    const kind = tool as ShapeKind;
    const pts: Pt[] = [a];
    let end = a;
    const build = (shift: boolean) =>
      kind === 'pen' ? shapeElement(kind, thin(pts), p.drawStyle) : shapeElement(kind, [a, shift ? constrain(kind, a, end) : end], p.drawStyle);
    const move = (ev: PointerEvent) => {
      end = toCanvas(ev.clientX, ev.clientY);
      if (kind === 'pen') pts.push(end);
      setDraft(build(ev.shiftKey));
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      end = toCanvas(ev.clientX, ev.clientY);
      if (kind === 'pen') pts.push(end);
      setDraft(null);
      const el = build(ev.shiftKey);
      if (el) p.onDrawShape(el);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <div ref={wrapRef} className={'canvas-scroll' + (dragOver ? ' drag-over' : '')} {...dropProps}>
      <div className="stage-outer" style={{ width: bg.width * zoom, height: H * zoom }}>
        <div
          ref={stageRef}
          id="stage"
          className={'stage' + (splitMode ? ' split-mode' : '') + (drawMode ? ' draw-mode' : '')}
          data-testid="stage"
          style={{ width: bg.width, height: H, transform: `scale(${zoom})`, '--s': project.scale, '--d365-accent': project.theme.accent, '--d365-accent-light': `color-mix(in srgb, ${project.theme.accent} 18%, white)` } as React.CSSProperties}
          onMouseMove={(e) => {
            if (!splitMode) return;
            const cy = toCanvasY(e.clientY);
            const iy = canvasToImageY(project, cy);
            setHover(iy === null ? null : { canvasY: cy, imageY: Math.round(iy) });
          }}
          onMouseLeave={() => setHover(null)}
          onPointerDown={startDraw}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            if (splitMode) {
              const iy = canvasToImageY(project, toCanvasY(e.clientY));
              if (iy !== null && iy > 0 && iy < bg.height) p.onInsertSplit(Math.round(iy));
              setHover(null);
            } else if (!drawMode && (e.target === e.currentTarget || (e.target as HTMLElement).dataset.bg)) {
              p.onSelect(null);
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
              selected={p.selection?.kind === 'split' && s.id === p.selection.id}
              interactive={selectMode}
              onSelect={() => p.onSelect({ kind: 'split', id: s.id })}
              onResize={(h) => p.onResizeSplit(s.id, h)}
            />
          ))}

          {project.elements.map((el) => (
            <ElementView
              key={el.id}
              el={el}
              zoom={zoom}
              selected={p.selection?.kind === 'element' && p.selection.id === el.id}
              interactive={selectMode}
              showMarks={project.showMarks !== false}
              onSelect={() => p.onSelect({ kind: 'element', id: el.id })}
              onChange={(patch) => p.onElementChange(el.id, patch)}
              editing={p.editingId === el.id}
              onStartEdit={() => p.onStartEdit(el.id)}
              onEditText={(text, h) => p.onEditText(el.id, text, h)}
              onEditDone={() => p.onEditDone(el.id)}
            />
          ))}

          {draft && (
            <div className="el passive" style={{ left: draft.x, top: draft.y, width: draft.w, height: draft.h }}>
              <DrawShape props={draft.props} w={draft.w} h={draft.h} />
            </div>
          )}

          {p.dropPreview && <DropGhost pv={p.dropPreview} zoom={zoom} />}

          {splitMode && hover && (
            <div className="split-guide" style={{ top: hover.canvasY - 0.5 }}>
              <span style={{ transform: `scale(${1 / zoom})` }}>{t.canvas.insertGapAt(hover.imageY)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Halvgenomskinlig förhandsvisning av en komponent som dras in från paletten. */
function DropGhost({ pv, zoom }: { pv: DropPreview; zoom: number }) {
  const def = REGISTRY[pv.type];
  return (
    <div className="drag-ghost" data-testid="drop-preview" style={{ left: pv.x, top: pv.y, width: pv.w, height: pv.h }}>
      <def.Component props={def.defaults} w={pv.w} h={pv.h} />
      <span className="drag-ghost-pos" style={{ transform: `scale(${1 / zoom})` }}>
        {pv.x}, {pv.y}
      </span>
    </div>
  );
}
