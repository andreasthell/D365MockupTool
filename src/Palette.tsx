import { PALETTE, REGISTRY } from './d365/registry';
import type { ElementType } from './model/types';

export const DND_TYPE = 'application/x-d365-element';

type Props = { enabled: boolean; onAdd: (t: ElementType) => void };

/** Komponentpalett: dra in på canvasen, eller klicka för att lägga till mitt i vyn. */
export function Palette({ enabled, onAdd }: Props) {
  return (
    <aside className="palette">
      <p className="panel-title">Komponenter</p>
      {!enabled && <p className="muted">Klistra in en skärmdump först.</p>}
      <ul className="palette-list">
        {PALETTE.map((t) => (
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
              {REGISTRY[t].name}
            </button>
          </li>
        ))}
      </ul>
      {enabled && <p className="hint">Dra in en komponent på bilden. Flytta och ändra storlek med musen (snap 4 px, håll Alt för fri placering). Piltangenter flyttar 4 px, Shift+pil 1 px. Ctrl+D duplicerar, Del tar bort.</p>}
    </aside>
  );
}
