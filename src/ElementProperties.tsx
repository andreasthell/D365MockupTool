import type { MockElement } from './model/types';
import { REGISTRY, type PropSpec } from './d365/registry';
import { useT } from './i18n';
import { ICONS, ICON_NAMES, type IconName } from './d365/icons';

type Props = {
  el: MockElement;
  onChange: (patch: Partial<MockElement>) => void;
  onProp: (key: string, value: unknown) => void;
  onDuplicate: () => void;
  onReorder: (where: 'front' | 'back') => void;
  onRemove: () => void;
  /** Nästa lediga callout-nummer i mockupen */
  nextCallout: number;
};

/** Egenskapspanel för ett element: position/storlek + typens egna egenskaper (från registry). */
export function ElementProperties({ el, onChange, onProp, onDuplicate, onReorder, onRemove, nextCallout }: Props) {
  const def = REGISTRY[el.type];
  const tAll = useT();
  const t = tAll.panel;
  const lbl = (s: PropSpec) => tAll.props[s.label];
  const v = (k: string) => el.props[k] ?? def.defaults[k];

  const input = (s: PropSpec) => {
    switch (s.kind) {
      case 'text':
        return (
          <label className="prop" key={s.key}>
            <span>{lbl(s)}</span>
            <input data-prop={s.key} value={String(v(s.key) ?? '')} onChange={(e) => onProp(s.key, e.target.value)} />
          </label>
        );
      case 'textarea':
        return (
          <label className="prop" key={s.key}>
            <span>{lbl(s)}</span>
            <textarea
              data-prop={s.key}
              rows={s.rows ?? 3}
              value={String(v(s.key) ?? '')}
              onChange={(e) => onProp(s.key, e.target.value)}
            />
            {s.hint && <span className="prop-hint">{tAll.hints[s.hint]}</span>}
          </label>
        );
      case 'bool':
        return (
          <label className="prop check" key={s.key}>
            <input data-prop={s.key} type="checkbox" checked={!!v(s.key)} onChange={(e) => onProp(s.key, e.target.checked)} />
            <span>{lbl(s)}</span>
          </label>
        );
      case 'number':
        return (
          <label className="prop" key={s.key}>
            <span>{lbl(s)}</span>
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
      case 'icon': {
        const cur = String(v(s.key) ?? 'none');
        const names: IconName[] = s.allowNone ? ['none', ...ICON_NAMES] : ICON_NAMES;
        return (
          <div className="prop" key={s.key}>
            <span>{lbl(s)}</span>
            <div className="icon-picker" data-prop={s.key}>
              {names.map((n) => {
                const Ic = ICONS[n];
                return (
                  <button
                    key={n}
                    className={cur === n ? 'on' : ''}
                    title={n === 'none' ? tAll.options.none : tAll.icons[n]}
                    data-icon={n}
                    onClick={() => onProp(s.key, n)}
                  >
                    {Ic ? <Ic /> : <span className="none">∅</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }
      case 'color':
        return (
          <label className="prop" key={s.key}>
            <span>{lbl(s)}</span>
            <input data-prop={s.key} type="color" value={String(v(s.key) ?? '#000000')} onChange={(e) => onProp(s.key, e.target.value)} />
          </label>
        );
      case 'select':
        return (
          <label className="prop" key={s.key}>
            <span>{lbl(s)}</span>
            <select data-prop={s.key} value={String(v(s.key) ?? '')} onChange={(e) => onProp(s.key, e.target.value)}>
              {s.options.map(([val, txt]) => (
                <option key={val} value={val}>
                  {tAll.options[txt]}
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
      <p className="panel-title">{tAll.names[el.type]}</p>
      <label className="prop">
        <span>{t.name}</span>
        <input data-testid="el-name" value={el.name ?? ''} onChange={(e) => onChange({ name: e.target.value || undefined })} />
        <span className="prop-hint">{t.nameHint}</span>
      </label>
      {def.specs.map(input)}
      <p className="panel-title sub">{t.marking}</p>
      <label className="prop check">
        <input data-testid="mark-highlight" type="checkbox" checked={!!el.highlight} onChange={(e) => onChange({ highlight: e.target.checked })} />
        <span>{t.redFrame}</span>
      </label>
      <div className="callout-row">
        <label className="prop">
          <span>{t.callout}</span>
          <input
            data-testid="mark-callout"
            type="number"
            min={0}
            value={el.callout ?? 0}
            onChange={(e) => onChange({ callout: Math.max(0, Math.round(Number(e.target.value) || 0)) || undefined })}
          />
        </label>
        <button className="plain" data-testid="mark-next" onClick={() => onChange({ callout: nextCallout })} title={t.nextCalloutTitle}>
          {t.nextCallout(nextCallout)}
        </button>
      </div>
      <p className="panel-title sub">{t.geometry}</p>
      <div className="prop-grid">
        {num('x', 'X')}
        {num('y', 'Y')}
        {num('w', t.width)}
        {num('h', t.height)}
      </div>
      <div className="btn-row">
        <button onClick={onDuplicate}>{t.duplicate}</button>
        <button onClick={() => onReorder('front')}>{t.toFront}</button>
        <button onClick={() => onReorder('back')}>{t.toBack}</button>
      </div>
      <button className="danger" onClick={onRemove}>
        {t.remove}
      </button>
    </>
  );
}
