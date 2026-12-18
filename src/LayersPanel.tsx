import type { MockElement } from './model/types';
import type { Selection } from './selection';
import { useT } from './i18n';

type Props = {
  elements: MockElement[];
  selection: Selection;
  onSelect: (id: string) => void;
  onToggleHidden: (id: string) => void;
  onMove: (id: string, dir: 1 | -1) => void;
  onClose: () => void;
};

/** Kort beskrivning av elementets innehåll, så att man känner igen det i listan. */
const snippet = (el: MockElement): string => {
  const p = el.props;
  for (const k of ['label', 'title', 'text', 'items', 'columns']) {
    const v = p[k];
    if (typeof v === 'string' && v.trim()) return v.trim().split('\n')[0].replace(/^[+-]\s+|\[\w+\]\s*/g, '').slice(0, 40);
  }
  return '';
};

/** Lista över alla element i mockupen – för att hitta det som hamnat bakom något annat. */
export function LayersPanel({ elements, selection, onSelect, onToggleHidden, onMove, onClose }: Props) {
  const tAll = useT();
  const t = tAll.layers;
  // Överst i listan = längst fram (sist i ritordningen)
  const list = [...elements].reverse();
  return (
    <div className="layers" data-testid="layers">
      <div className="layers-head">
        <strong>{t.title}</strong>
        <span className="count">{elements.length}</span>
        <button className="plain close" title={t.close} onClick={onClose}>
          ×
        </button>
      </div>
      {list.length === 0 && <p className="muted">{t.empty}</p>}
      <ul>
        {list.map((el, i) => {
          const sel = selection?.kind === 'element' && selection.id === el.id;
          const kind = el.type === 'drawShape' ? tAll.draw[(el.props.kind as 'rect') ?? 'rect'] : null;
          return (
            <li key={el.id} className={(sel ? 'sel' : '') + (el.hidden ? ' off' : '')} data-testid="layer-row">
              <button
                className="eye"
                title={el.hidden ? t.show : t.hide}
                data-testid="layer-eye"
                onClick={() => onToggleHidden(el.id)}
              >
                {el.hidden ? (
                  <svg viewBox="0 0 16 16"><path d="M2 8s2.2-4 6-4 6 4 6 4-2.2 4-6 4-6-4-6-4zM3 13L13 3" fill="none" stroke="currentColor" /></svg>
                ) : (
                  <svg viewBox="0 0 16 16"><path d="M2 8s2.2-4 6-4 6 4 6 4-2.2 4-6 4-6-4-6-4z" fill="none" stroke="currentColor" /><circle cx="8" cy="8" r="1.8" fill="currentColor" /></svg>
                )}
              </button>
              <button className="name" onClick={() => onSelect(el.id)}>
                <span className="type">{kind ?? tAll.names[el.type]}</span>
                <span className="snip">{snippet(el)}</span>
                {!!el.callout && <span className="callout-no">{el.callout}</span>}
              </button>
              <button className="mv" title={t.up} disabled={i === 0} onClick={() => onMove(el.id, 1)}>
                ↑
              </button>
              <button className="mv" title={t.down} disabled={i === list.length - 1} onClick={() => onMove(el.id, -1)}>
                ↓
              </button>
            </li>
          );
        })}
      </ul>
      {list.length > 1 && <p className="hint">{t.hint}</p>}
    </div>
  );
}
