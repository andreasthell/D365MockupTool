import type { MockElement } from '../model/types';
import { GRID, snap as snap4 } from '../model/elements';
import { REGISTRY } from '../d365/registry';

type Props = {
  el: MockElement;
  zoom: number;
  selected: boolean;
  interactive: boolean;
  showMarks: boolean;
  onSelect: () => void;
  /** Live-uppdatering under drag */
  onChange: (patch: Partial<MockElement>) => void;
};

const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;
type Handle = (typeof HANDLES)[number];

/** Ett element på canvasen: rendera D365-komponenten + markering, flytt och storleksändring (snap 4 px). */
export function ElementView({ el, zoom, selected, interactive, showMarks, onSelect, onChange }: Props) {
  const def = REGISTRY[el.type];

  const drag = (e: React.PointerEvent, handle: Handle | null) => {
    if (e.button !== 0 || !interactive) return;
    e.stopPropagation();
    e.preventDefault();
    // preventDefault stoppar fokusbytet – lämna egenskapspanelens fält så att tangentbordet når canvasen
    (document.activeElement as HTMLElement | null)?.blur?.();
    onSelect();
    const sx = e.clientX;
    const sy = e.clientY;
    const start = { x: el.x, y: el.y, w: el.w, h: el.h };
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / zoom;
      const dy = (ev.clientY - sy) / zoom;
      // Alt = ingen snap (för att linjera exakt mot skärmdumpens egna fält)
      const snap = ev.altKey ? Math.round : snap4;
      if (!handle) {
        onChange({ x: Math.max(0, snap(start.x + dx)), y: Math.max(0, snap(start.y + dy)) });
        return;
      }
      let { x, y, w, h } = start;
      if (handle.includes('e')) w = Math.max(GRID, snap(start.w + dx));
      if (handle.includes('s')) h = Math.max(GRID, snap(start.h + dy));
      if (handle.includes('w')) {
        x = Math.min(start.x + start.w - GRID, Math.max(0, snap(start.x + dx)));
        w = start.x + start.w - x;
      }
      if (handle.includes('n')) {
        y = Math.min(start.y + start.h - GRID, Math.max(0, snap(start.y + dy)));
        h = start.y + start.h - y;
      }
      onChange({ x, y, w, h });
    };
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
  };

  return (
    <div
      className={'el' + (selected ? ' selected' : '') + (interactive ? '' : ' passive')}
      data-testid={`el-${el.type}`}
      style={{ left: el.x, top: el.y, width: el.w, height: el.h }}
      onPointerDown={(e) => drag(e, null)}
    >
      <def.Component props={el.props} w={el.w} h={el.h} />
      {showMarks && el.highlight && <span className="mark-frame" />}
      {showMarks && !!el.callout && <span className="mark-callout">{el.callout}</span>}
      {selected && interactive &&
        HANDLES.map((hd) => (
          <span
            key={hd}
            className={`handle h-${hd}`}
            style={{ transform: `scale(${1 / zoom})` }}
            onPointerDown={(e) => drag(e, hd)}
          />
        ))}
    </div>
  );
}
