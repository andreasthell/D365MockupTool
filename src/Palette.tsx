import { PALETTE, REGISTRY } from './d365/registry';
import type { ElementType } from './model/types';
import type { Props } from './d365/props';

export const DND_TYPE = 'application/x-d365-element';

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
};
const THUMB_W = 196;
const MAX_K = 0.8;

type Props2 = { enabled: boolean; onAdd: (t: ElementType) => void };

/** Komponentpalett med miniatyrer: dra in på canvasen, eller klicka för att lägga till mitt i vyn. */
export function Palette({ enabled, onAdd }: Props2) {
  return (
    <aside className="palette">
      <p className="panel-title">Komponenter</p>
      {!enabled && <p className="muted">Klistra in en skärmdump först.</p>}
      <ul className="palette-list">
        {PALETTE.map((t) => {
          const def = REGISTRY[t];
          const size = PREVIEW_SIZE[t] ?? def.size;
          const k = Math.min(MAX_K, THUMB_W / size.w);
          return (
            <li key={t}>
              <button
                disabled={!enabled}
                draggable={enabled}
                data-testid={`pal-${t}`}
                onDragStart={(e) => {
                  e.dataTransfer.setData(DND_TYPE, t);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => onAdd(t)}
                title="Dra in på bilden eller klicka"
              >
                <span className="pal-name">{def.name}</span>
                <span className="pal-thumb" style={{ height: Math.ceil(size.h * k) }} aria-hidden>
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
        <p className="hint">
          Dra in en komponent på bilden. Flytta och ändra storlek med musen (snap 4 px, håll Alt för fri placering).
          Piltangenter flyttar 4 px, Shift+pil 1 px. Ctrl+D duplicerar, Del tar bort.
        </p>
      )}
    </aside>
  );
}
