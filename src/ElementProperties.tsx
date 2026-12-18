import type { MockElement } from './model/types';
import { REGISTRY, type PropSpec } from './d365/registry';

type Props = {
  el: MockElement;
  onChange: (patch: Partial<MockElement>) => void;
  onProp: (key: string, value: unknown) => void;
  onDuplicate: () => void;
  onReorder: (where: 'front' | 'back') => void;
  onRemove: () => void;
};

/** Egenskapspanel för ett element: position/storlek + typens egna egenskaper (från registry). */
export function ElementProperties({ el, onChange, onProp, onDuplicate, onReorder, onRemove }: Props) {
  const def = REGISTRY[el.type];
  const v = (k: string) => el.props[k] ?? def.defaults[k];

  const input = (s: PropSpec) => {
    switch (s.kind) {
      case 'text':
        return (
          <label className="prop" key={s.key}>
            <span>{s.label}</span>
            <input data-prop={s.key} value={String(v(s.key) ?? '')} onChange={(e) => onProp(s.key, e.target.value)} />
          </label>
        );
      case 'textarea':
        return (
          <label className="prop" key={s.key}>
            <span>{s.label}</span>
            <textarea
              data-prop={s.key}
              rows={s.rows ?? 3}
              value={String(v(s.key) ?? '')}
              onChange={(e) => onProp(s.key, e.target.value)}
            />
            {s.hint && <span className="prop-hint">{s.hint}</span>}
          </label>
        );
      case 'bool':
        return (
          <label className="prop check" key={s.key}>
            <input data-prop={s.key} type="checkbox" checked={!!v(s.key)} onChange={(e) => onProp(s.key, e.target.checked)} />
            <span>{s.label}</span>
          </label>
        );
      case 'number':
        return (
          <label className="prop" key={s.key}>
            <span>{s.label}</span>
            <input
              data-prop={s.key}
              type="number"
              min={s.min}
              max={s.max}
              value={Number(v(s.key) ?? 0)}
              onChange={(e) => onProp(s.key, Number(e.target.value) || 0)}
            />
          </label>
        );
      case 'select':
        return (
          <label className="prop" key={s.key}>
            <span>{s.label}</span>
            <select data-prop={s.key} value={String(v(s.key) ?? '')} onChange={(e) => onProp(s.key, e.target.value)}>
              {s.options.map(([val, txt]) => (
                <option key={val} value={val}>
                  {txt}
                </option>
              ))}
            </select>
          </label>
        );
    }
  };

  const num = (k: 'x' | 'y' | 'w' | 'h', label: string) => (
    <label className="prop">
      <span>{label}</span>
      <input
        type="number"
        data-geom={k}
        value={el[k]}
        min={k === 'w' || k === 'h' ? 4 : 0}
        onChange={(e) => onChange({ [k]: Math.max(k === 'w' || k === 'h' ? 4 : 0, Math.round(Number(e.target.value) || 0)) })}
      />
    </label>
  );

  return (
    <>
      <p className="panel-title">{def.name}</p>
      {def.specs.map(input)}
      <div className="prop-grid">
        {num('x', 'X')}
        {num('y', 'Y')}
        {num('w', 'Bredd')}
        {num('h', 'Höjd')}
      </div>
      <div className="btn-row">
        <button onClick={onDuplicate}>Duplicera (Ctrl+D)</button>
        <button onClick={() => onReorder('front')}>Längst fram</button>
        <button onClick={() => onReorder('back')}>Längst bak</button>
      </div>
      <button className="danger" onClick={onRemove}>
        Ta bort (Del)
      </button>
    </>
  );
}
