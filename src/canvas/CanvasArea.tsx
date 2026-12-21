import { useEffect, useRef, useState } from 'react';
import type { MockElement, Project } from '../model/types';
import { canvasHeight, canvasToImageY, isBlankBg, segments, sortedSplits, splitCanvasY } from '../model/project';
import { BlankStart, type BlankOptions } from './BlankStart';
import { SplitGap } from './SplitGap';
import type { Tool } from '../Toolbar';
import { ElementView, type Handle } from './ElementView';
import { bounds, intersects, NO_GUIDES, SNAP_PX, snapEdge, snapLines, snapMove, type Box, type Guides } from './snap';
import { GRID } from '../model/elements';
import type { DropPreview } from '../paletteDrag';
import { REGISTRY } from '../d365/registry';
import { useT } from '../i18n';
import { constrain, shapeElement, thin, type DrawStyle, type DrawTool, type Pt, type ShapeKind } from '../draw/model';
import { DrawShape } from '../draw/DrawShape';
import { selIds, selectElements, toggleInSelection, type Selection } from '../selection';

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
  /** Live-uppdatering under flytt/storleksändring (ett eller flera element) */
  onElementsChange: (patches: Record<string, Partial<MockElement>>) => void;
  onInsertSplit: (imageY: number) => void;
  onResizeSplit: (id: string, height: number) => void;
  onDropFile: (f: File) => void;
  /** Börja med en tom canvas i stället för en skärmdump */
  onStartBlank: (o: BlankOptions) => void;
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
  // Hjälplinjer vid fästning och rektangel vid områdesmarkering
  const [guides, setGuides] = useState<Guides>(NO_GUIDES);
  const [marquee, setMarquee] = useState<Box | null>(null);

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
          <BlankStart onCreate={p.onStartBlank} />
          <figure className="demo">
            <figcaption>{t.canvas.demoTitle}</figcaption>
            <video
              src={`${import.meta.env.BASE_URL}demo.mp4`}
              autoPlay
              muted
              loop
              playsInline
              aria-label={t.canvas.demoAlt}
              title={t.canvas.demoAlt}
            />
          </figure>
        </div>
      </div>
    );
  }

  const H = canvasHeight(project);
  const splitMode = p.tool === 'split';
  const drawMode = !!p.drawTool;
  const selectMode = !splitMode && !drawMode;

  const selected = selIds(p.selection);

  /** Linjer att fästa mot: synliga element som inte flyttas just nu. */
  const linesExcept = (ids: string[]) =>
    snapLines(project.elements.filter((e) => !ids.includes(e.id) && !e.hidden));

  /** Pekare ned på ett element: markera (Ctrl/Shift = lägg till/ta bort), flytta gruppen eller ändra storlek. */
  const onPointerDownEl = (e: React.PointerEvent, el: MockElement, handle: Handle | null) => {
    e.stopPropagation();
    e.preventDefault();
    // preventDefault stoppar fokusbytet – lämna egenskapspanelens fält så att tangentbordet når canvasen
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (!handle && (e.ctrlKey || e.metaKey || e.shiftKey)) {
      p.onSelect(toggleInSelection(p.selection, el.id));
      return;
    }
    const inSel = selected.includes(el.id);
    const ids = handle || !inSel ? [el.id] : selected;
    if (!inSel || handle) p.onSelect(selectElements([el.id]));
    const starts = project.elements.filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, x: x.x, y: x.y, w: x.w, h: x.h }));
    const group = bounds(starts);
    const lines = linesExcept(ids);
    const th = SNAP_PX / zoom;
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / zoom;
      const dy = (ev.clientY - sy) / zoom;
      if (!moved && Math.hypot(dx, dy) * zoom < 2) return;
      moved = true;
      const free = ev.altKey;
      if (!handle) {
        const r = snapMove({ ...group, x: group.x + dx, y: group.y + dy }, lines, th, free);
        const ox = Math.max(-group.x, r.x - group.x);
        const oy = Math.max(-group.y, r.y - group.y);
        const patches: Record<string, Partial<MockElement>> = {};
        for (const b of starts) patches[b.id] = { x: b.x + ox, y: b.y + oy };
        p.onElementsChange(patches);
        setGuides(r.guides);
        return;
      }
      const b = starts[0];
      let { x, y, w, h } = b;
      const gx: number[] = [];
      const gy: number[] = [];
      if (handle.includes('e')) {
        const r = snapEdge(b.x + b.w + dx, lines.xs, th, free);
        w = Math.max(GRID, r.v - b.x);
        if (r.guide !== null) gx.push(r.guide);
      }
      if (handle.includes('s')) {
        const r = snapEdge(b.y + b.h + dy, lines.ys, th, free);
        h = Math.max(GRID, r.v - b.y);
        if (r.guide !== null) gy.push(r.guide);
      }
      if (handle.includes('w')) {
        const r = snapEdge(b.x + dx, lines.xs, th, free);
        x = Math.min(b.x + b.w - GRID, Math.max(0, r.v));
        w = b.x + b.w - x;
        if (r.guide !== null) gx.push(r.guide);
      }
      if (handle.includes('n')) {
        const r = snapEdge(b.y + dy, lines.ys, th, free);
        y = Math.min(b.y + b.h - GRID, Math.max(0, r.v));
        h = b.y + b.h - y;
        if (r.guide !== null) gy.push(r.guide);
      }
      p.onElementsChange({ [b.id]: { x, y, w, h } });
      setGuides({ x: gx, y: gy });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setGuides(NO_GUIDES);
      // Klick (utan flytt) på ett element i en grupp: markera bara det
      if (!moved && !handle && inSel && selected.length > 1) p.onSelect(selectElements([el.id]));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  /** Dra på tom yta: områdesmarkering (Ctrl/Shift lägger till). Klick utan dra avmarkerar. */
  const startMarquee = (e: React.PointerEvent) => {
    const a = toCanvas(e.clientX, e.clientY);
    const additive = e.ctrlKey || e.metaKey || e.shiftKey;
    const base = additive ? selected : [];
    let box: Box | null = null;
    const move = (ev: PointerEvent) => {
      const b = toCanvas(ev.clientX, ev.clientY);
      box = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
      if (box.w * zoom < 3 && box.h * zoom < 3) return;
      setMarquee(box);
      const hit = project.elements.filter((x) => !x.hidden && intersects(x, box!)).map((x) => x.id);
      p.onSelect(selectElements([...new Set([...base, ...hit])]));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setMarquee(null);
      if (!box || (box.w * zoom < 3 && box.h * zoom < 3)) {
        if (!additive) p.onSelect(null);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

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
          style={{ width: bg.width, height: H, background: isBlankBg(bg) ? bg.color : undefined, transform: `scale(${zoom})`, '--s': project.scale, '--d365-accent': project.theme.accent, '--d365-accent-light': `color-mix(in srgb, ${project.theme.accent} 18%, white)` } as React.CSSProperties}
          onMouseMove={(e) => {
            if (!splitMode) return;
            const cy = toCanvasY(e.clientY);
            const iy = canvasToImageY(project, cy);
            setHover(iy === null ? null : { canvasY: cy, imageY: Math.round(iy) });
          }}
          onMouseLeave={() => setHover(null)}
          onPointerDown={(e) => {
            if (drawMode) return startDraw(e);
            if (selectMode && e.button === 0 && (e.target === e.currentTarget || (e.target as HTMLElement).dataset.bg)) {
              e.preventDefault();
              (document.activeElement as HTMLElement | null)?.blur?.();
              startMarquee(e);
            }
          }}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            if (splitMode) {
              const iy = canvasToImageY(project, toCanvasY(e.clientY));
              if (iy !== null && iy > 0 && iy < bg.height) p.onInsertSplit(Math.round(iy));
              setHover(null);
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
              {'dataUrl' in bg && <img src={bg.dataUrl} alt="" draggable={false} data-bg="1" style={{ top: -s.srcY }} />}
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
              selected={selected.includes(el.id)}
              handles={selected.length === 1}
              interactive={selectMode}
              showMarks={project.showMarks !== false}
              onPointerDownEl={(e, h) => onPointerDownEl(e, el, h)}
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

          {(p.dropPreview?.guides.x ?? guides.x).map((x, i) => (
            <div key={`gx${i}`} className="snap-guide v" style={{ left: x, width: 1 / zoom }} />
          ))}
          {(p.dropPreview?.guides.y ?? guides.y).map((y, i) => (
            <div key={`gy${i}`} className="snap-guide h" style={{ top: y, height: 1 / zoom }} />
          ))}
          {marquee && (
            <div
              className="marquee"
              data-testid="marquee"
              style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h, borderWidth: 1 / zoom }}
            />
          )}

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
      <def.Component props={{ ...def.defaults, ...pv.props }} w={pv.w} h={pv.h} />
      <span className="drag-ghost-pos" style={{ transform: `scale(${1 / zoom})` }}>
        {pv.x}, {pv.y}
      </span>
    </div>
  );
}
