import { PALETTE, REGISTRY } from './d365/registry';
import { useEffect, useRef, useState } from 'react';
import type { ElementType } from './model/types';
import type { Props } from './d365/props';
import { useT } from './i18n';
import { ICONS, ICON_NAMES } from './d365/icons';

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
  onAdd: (t: ElementType, props?: Props) => void;
  /** Starta drag (pekarhändelser) – klick utan rörelse anropar onClick */
  onDragBegin: (t: ElementType, e: React.PointerEvent, thumb: Element | null, onClick: () => void, props?: Props, key?: string) => void;
  /** Nyckel för posten som dras (typ, eller icon:namn) */
  dragging: string | null;
};

/** Komponentpalett med miniatyrer: dra in på canvasen, eller klicka för att lägga till mitt i vyn. */
const OPEN_KEY = 'd365mock.paletteOpen';
type Section = 'components' | 'icons';
function loadOpen(): Record<Section, boolean> {
  try {
    const v = JSON.parse(localStorage.getItem(OPEN_KEY) ?? 'null');
    if (v && typeof v === 'object') return { components: v.components !== false, icons: v.icons !== false };
  } catch { /* ignorera */ }
  return { components: true, icons: true };
}

/** Rubrik som fäller ihop/ut en sektion i paletten */
function SectionHeader({ title, open, onToggle, sub, testId }: { title: string; open: boolean; onToggle: () => void; sub?: boolean; testId: string }) {
  return (
    <button
      type="button"
      className={'panel-title pal-section' + (sub ? ' sub' : '')}
      aria-expanded={open}
      data-testid={testId}
      onClick={onToggle}
    >
      <svg className={'pal-chev' + (open ? ' open' : '')} viewBox="0 0 16 16" width="10" height="10" aria-hidden>
        <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      {title}
    </button>
  );
}

export function Palette({ enabled, onAdd, onDragBegin, dragging }: Props2) {
  const tr = useT();
  const [open, setOpen] = useState(loadOpen);
  const toggle = (k: Section) =>
    setOpen((o) => {
      const n = { ...o, [k]: !o[k] };
      try { localStorage.setItem(OPEN_KEY, JSON.stringify(n)); } catch { /* ignorera */ }
      return n;
    });
  // Mät tillgänglig bredd (rullningslisten tar olika mycket plats i olika OS), så att miniatyrerna aldrig blöder ut
  const listRef = useRef<HTMLUListElement>(null);
  const [thumbW, setThumbW] = useState(196);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setThumbW(Math.max(60, el.clientWidth - BTN_INSET)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [open.components]);
  return (
    <aside className="palette">
      <SectionHeader title={tr.palette.title} open={open.components} onToggle={() => toggle('components')} testId="pal-sec-components" />
      {!enabled && <p className="muted">{tr.palette.needImage}</p>}
      {open.components && (<>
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
      {enabled && <p className="hint">{tr.palette.hint}</p>}
      </>)}
      <SectionHeader title={tr.palette.iconsTitle} open={open.icons} onToggle={() => toggle('icons')} sub testId="pal-sec-icons" />
      {open.icons && (<>
      <div className="pal-icons" data-testid="pal-icons">
        {ICON_NAMES.map((n) => {
          const Ic = ICONS[n];
          const key = `icon:${n}`;
          return (
            <button
              key={n}
              disabled={!enabled}
              draggable={false}
              title={tr.icons[n]}
              data-testid={`pal-icon-${n}`}
              className={dragging === key ? 'dragging' : undefined}
              onPointerDown={(e) => onDragBegin('icon', e, e.currentTarget, () => onAdd('icon', { icon: n }), { icon: n }, key)}
              onClick={(e) => {
                if (e.detail === 0) onAdd('icon', { icon: n });
              }}
            >
              <Ic />
            </button>
          );
        })}
      </div>
      {enabled && <p className="hint">{tr.palette.iconsHint}</p>}
      </>)}
    </aside>
  );
}
