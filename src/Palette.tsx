import { PALETTE, REGISTRY } from './d365/registry';
import { useEffect, useRef, useState } from 'react';
import type { ElementType } from './model/types';
import type { Props } from './d365/props';
import { useT } from './i18n';

/** Exempelvärden i miniatyrerna, så att tomma fält ändå syns som det de är. */
const PREVIEW: Partial<Record<ElementType, Props>> = {
  field: { value: 'Text value' },
  lookup: { value: 'Value' },
  toggle: { on: true },
  checkbox: { on: true },
  fastTab: { summary: '*ea | 0.00' },
  grid: { columns: 'Column 1\nColumn 2\nAmount:70:#', rows: 'Value A | Text | 100.00\nValue B | Text | 250.00\nValue C | Text | 75.00' },
};
/** Smalare förhandsvisning för breda komponenter, så att de blir läsbara. */
const PREVIEW_SIZE: Partial<Record<ElementType, { w: number; h: number }>> = {
  fastTab: { w: 280, h: 44 },
  grid: { w: 280, h: 140 },
  navPane: { w: 254, h: 128 },
  menuTree: { w: 300, h: 140 },
};
/** Knappens vänster+höger padding och ram – miniatyren får resten av listans bredd */
const BTN_INSET = 18;
const MAX_K = 0.8;

type Props2 = {
  enabled: boolean;
  onAdd: (t: ElementType) => void;
  /** Starta drag (pekarhändelser) – klick utan rörelse anropar onClick */
  onDragBegin: (t: ElementType, e: React.PointerEvent, thumb: Element | null, onClick: () => void) => void;
  dragging: ElementType | null;
};

/** Komponentpalett med miniatyrer: dra in på canvasen, eller klicka för att lägga till mitt i vyn. */
export function Palette({ enabled, onAdd, onDragBegin, dragging }: Props2) {
  const tr = useT();
  // Mät tillgänglig bredd (rullningslisten tar olika mycket plats i olika OS), så att miniatyrerna aldrig blöder ut
  const listRef = useRef<HTMLUListElement>(null);
  const [thumbW, setThumbW] = useState(196);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setThumbW(Math.max(60, el.clientWidth - BTN_INSET)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <aside className="palette">
      <p className="panel-title">{tr.palette.title}</p>
      {!enabled && <p className="muted">{tr.palette.needImage}</p>}
      <ul className="palette-list" ref={listRef}>
        {PALETTE.map((t) => {
          const def = REGISTRY[t];
          const size = PREVIEW_SIZE[t] ?? def.size;
          const k = Math.min(MAX_K, thumbW / size.w);
          return (
            <li key={t}>
              <button
                disabled={!enabled}
                draggable={false}
                data-testid={`pal-${t}`}
                className={dragging === t ? 'dragging' : undefined}
                onPointerDown={(e) =>
                  onDragBegin(t, e, e.currentTarget.querySelector('.pal-thumb-inner'), () => onAdd(t))
                }
                onClick={(e) => {
                  // Bara tangentbord (Enter/mellanslag); musklick hanteras av onDragBegin
                  if (e.detail === 0) onAdd(t);
                }}
                title={tr.palette.itemTitle}
              >
                <span className="pal-name">{tr.names[t]}</span>
                <span className="pal-thumb" style={{ width: thumbW, height: Math.ceil(size.h * k) }} aria-hidden>
                  <span
                    className="pal-thumb-inner"
                    style={{ width: size.w, height: size.h, transform: `scale(${k})` }}
                  >
                    <def.Component props={{ ...def.defaults, ...PREVIEW[t] }} w={size.w} h={size.h} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {enabled && (
        <p className="hint">{tr.palette.hint}</p>
      )}
    </aside>
  );
}
