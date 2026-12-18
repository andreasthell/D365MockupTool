import { useState } from 'react';
import type { MockElement } from './model/types';
import { selIds, type Selection } from './selection';
import { useT } from './i18n';
import type { RealIconName } from './d365/icons';

type Props = {
  elements: MockElement[];
  selection: Selection;
  /** additive = Ctrl/Shift-klick: lägg till/ta bort ur markeringen */
  onSelect: (id: string, additive: boolean) => void;
  onToggleHidden: (id: string) => void;
  onMove: (id: string, dir: 1 | -1) => void;
  onRename: (id: string, name: string) => void;
  onClose: () => void;
};

/** Kort beskrivning av elementets innehåll – visas när elementet saknar eget namn. */
export const snippet = (el: MockElement): string => {
  const p = el.props;
  for (const k of ['label', 'title', 'text', 'items', 'columns']) {
    const v = p[k];
    if (typeof v === 'string' && v.trim()) return v.trim().split('\n')[0].replace(/^[+-]\s+|\[\w+\]\s*/g, '').slice(0, 40);
  }
  return '';
};

/** Lista över alla element i mockupen – för att hitta det som hamnat bakom något annat. */
export function LayersPanel({ elements, selection, onSelect, onToggleHidden, onMove, onRename, onClose }: Props) {
  const tAll = useT();
  const t = tAll.layers;
  const [renaming, setRenaming] = useState<string | null>(null);
  const sel = selIds(selection);
  // Överst i listan = längst fram (sist i ritordningen)
  const list = [...elements].reverse();
  return (
    <div className="layers" data-testid="layers">
      <div className="layers-head">
        <strong>{t.title}</strong>
        <span className="count">{sel.length > 1 ? `${sel.length} / ${elements.length}` : elements.length}</span>
        <button className="plain close" title={t.close} onClick={onClose}>
          ×
        </button>
      </div>
      {list.length === 0 && <p className="muted">{t.empty}</p>}
      <ul>
        {list.map((el, i) => {
          const isSel = sel.includes(el.id);
          const typeName = el.type === 'drawShape' ? tAll.draw[(el.props.kind as 'rect') ?? 'rect'] : tAll.names[el.type];
          const auto = el.type === 'icon' ? (tAll.icons[el.props.icon as RealIconName] ?? '') : snippet(el);
          const primary = el.name || auto || typeName;
          return (
            <li key={el.id} className={(isSel ? 'sel' : '') + (el.hidden ? ' off' : '')} data-testid="layer-row">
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
              {renaming === el.id ? (
                <input
                  className="rename"
                  data-testid="layer-rename"
                  autoFocus
                  defaultValue={el.name ?? ''}
                  placeholder={auto || typeName}
                  onBlur={(e) => {
                    onRename(el.id, e.target.value);
                    setRenaming(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      e.stopPropagation();
                      setRenaming(null);
                    }
                  }}
                />
              ) : (
                <button
                  className="name"
                  title={t.renameHint}
                  onClick={(e) => onSelect(el.id, e.ctrlKey || e.metaKey || e.shiftKey)}
                  onDoubleClick={() => setRenaming(el.id)}
                >
                  <span className={'primary' + (el.name ? ' named' : '')}>{primary}</span>
                  {primary !== typeName && <span className="type">{typeName}</span>}
                  {!!el.callout && <span className="callout-no">{el.callout}</span>}
                </button>
              )}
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
