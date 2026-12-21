import { useEffect, useRef, useState } from 'react';
import type { ElementType, Project } from './model/types';
import { GRID, snap } from './model/elements';
import { REGISTRY } from './d365/registry';
import type { Props } from './d365/props';
import { SNAP_PX, snapLines, snapMove, type Guides } from './canvas/snap';

/** Där komponenten skulle hamna om den släpps nu (canvas-koordinater). */
export type DropPreview = { type: ElementType; x: number; y: number; w: number; h: number; props?: Props; guides: Guides };

type DragState = {
  type: ElementType;
  /** Förinställda egenskaper (t.ex. vilken ikon) */
  props?: Props;
  /** Palettpostens nyckel – för att markera den som dras */
  key: string;
  /** Greppunkt som andel av komponentens bredd/höjd (från miniatyren) */
  fx: number;
  fy: number;
  clientX: number;
  clientY: number;
  alt: boolean;
};

const START_PX = 4;

/** Storlek som ett nytt element får (samma som createElement). */
export const elementSize = (p: Project, type: ElementType) => {
  const s = REGISTRY[type].size;
  return { w: snap(s.w * p.scale), h: Math.max(GRID, snap(s.h * p.scale)) };
};

/**
 * Dra komponenter från paletten med pekarhändelser (inte HTML5-dnd), så att en riktig
 * förhandsvisning i full storlek följer markören och visar exakt var elementet hamnar.
 */
export function usePaletteDrag(opts: {
  project: Project;
  zoom: number;
  onDrop: (type: ElementType, x: number, y: number, props?: Props) => void;
}) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  /** Anropas från palettknappens pointerdown. Klick utan rörelse → onClick. */
  const begin = (type: ElementType, e: React.PointerEvent, thumb: Element | null, onClick: () => void, props?: Props, itemKey: string = type) => {
    if (e.button !== 0) return;
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    const r = thumb?.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const fx = r && r.width ? clamp((e.clientX - r.left) / r.width) : 0;
    const fy = r && r.height ? clamp((e.clientY - r.top) / r.height) : 0;
    const sx = e.clientX;
    const sy = e.clientY;
    let started = false;

    const move = (ev: PointerEvent) => {
      if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) < START_PX) return;
      started = true;
      setDrag({ type, props, key: itemKey, fx, fy, clientX: ev.clientX, clientY: ev.clientY, alt: ev.altKey });
    };
    const finish = (ev: PointerEvent | null) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key, true);
      if (!started) {
        if (ev) onClick();
        return;
      }
      setDrag(null);
      if (!ev) return;
      const pv = previewAt(optsRef.current, { type, props, key: itemKey, fx, fy, clientX: ev.clientX, clientY: ev.clientY, alt: ev.altKey });
      if (pv) optsRef.current.onDrop(type, pv.x, pv.y, props);
    };
    const up = (ev: PointerEvent) => finish(ev);
    const cancel = () => finish(null);
    const key = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        started = true;
        finish(null);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key, true);
  };

  // Alt under pågående drag ändrar snap direkt
  useEffect(() => {
    if (!drag) return;
    document.body.classList.add('palette-dragging');
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Alt') {
        ev.preventDefault();
        setDrag((d) => (d ? { ...d, alt: ev.type === 'keydown' } : d));
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      document.body.classList.remove('palette-dragging');
    };
  }, [!!drag]); // eslint-disable-line react-hooks/exhaustive-deps

  const preview = drag ? previewAt(opts, drag) : null;
  return { begin, drag, preview };
}

/** Förhandsvisning på canvasen, eller null om markören inte är över bilden. */
function previewAt(o: { project: Project; zoom: number }, d: DragState): DropPreview | null {
  const stage = document.getElementById('stage');
  const scroll = stage?.closest('.canvas-scroll');
  if (!stage || !scroll || !o.project.background) return null;
  const vr = scroll.getBoundingClientRect();
  if (d.clientX < vr.left || d.clientX > vr.right || d.clientY < vr.top || d.clientY > vr.bottom) return null;
  const r = stage.getBoundingClientRect();
  const { w, h } = elementSize(o.project, d.type);
  const maxX = Math.max(0, o.project.background.width - w);
  const maxY = Math.max(0, r.height / o.zoom - h);
  // Samma fästning som vid flytt: mot andra komponenters kanter och mitt, annars 4 px-rutnätet (Alt = fritt)
  const lines = snapLines(o.project.elements.filter((e) => !e.hidden));
  const raw = { x: (d.clientX - r.left) / o.zoom - d.fx * w, y: (d.clientY - r.top) / o.zoom - d.fy * h, w, h };
  const s = snapMove(raw, lines, SNAP_PX / o.zoom, d.alt);
  const x = Math.min(maxX, Math.max(0, s.x));
  const y = Math.min(maxY, Math.max(0, s.y));
  // Visa bara hjälplinjer som fortfarande stämmer efter att rutan hållits inom canvasen
  const guides: Guides = { x: x === s.x ? s.guides.x : [], y: y === s.y ? s.guides.y : [] };
  return { type: d.type, x, y, w, h, props: d.props, guides };
}

/** Flytande förhandsvisning som följer markören utanför bilden (i aktuell zoom). */
export function FloatingGhost({ drag, project, zoom }: { drag: DragState; project: Project; zoom: number }) {
  const def = REGISTRY[drag.type];
  const { w, h } = elementSize(project, drag.type);
  return (
    <div
      className="drag-ghost floating"
      style={
        {
          left: drag.clientX - drag.fx * w * zoom,
          top: drag.clientY - drag.fy * h * zoom,
          width: w,
          height: h,
          transform: `scale(${zoom})`,
          '--s': project.scale,
          '--d365-accent': project.theme.accent,
          '--d365-accent-light': `color-mix(in srgb, ${project.theme.accent} 18%, white)`,
        } as React.CSSProperties
      }
    >
      <def.Component props={{ ...def.defaults, ...drag.props }} w={w} h={h} />
    </div>
  );
}
