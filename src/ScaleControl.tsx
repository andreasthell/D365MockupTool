import { useT } from './i18n';
import type { Dict } from './i18n/sv';
import { isGuess, SCALES, type ScaleSource } from './model/scalePref';

/** Förklaring av var skalningen kommer ifrån (tooltip och egenskapspanel). */
export const scaleSourceText = (t: Dict, src: ScaleSource | null): string | null => {
  switch (src) {
    case 'dpi':
      return t.panel.scaleDpi;
    case 'topbar':
      return t.panel.scaleTopbar;
    case 'elements':
      return t.panel.scaleElements;
    case 'last':
      return t.panel.scaleLast;
    case 'screen':
      return t.panel.scaleScreen;
    case 'manual':
      return t.panel.scaleManual;
    default:
      return null;
  }
};

export const TB_SCALE_ID = 'tb-scale';

/** Skalning i verktygsfältet – alltid synlig, varningsfärg så länge den bara är en gissning. */
export function ToolbarScale(p: { scale: number; source: ScaleSource | null; disabled: boolean; onScale: (s: number) => void }) {
  const t = useT();
  const why = scaleSourceText(t, p.source);
  const guess = isGuess(p.source);
  return (
    <label className={'tb-scale' + (guess && !p.disabled ? ' guess' : '')} title={[t.toolbar.scaleTitle, why].filter(Boolean).join('\n')}>
      <span>{t.toolbar.scale}</span>
      <select id={TB_SCALE_ID} data-testid="tb-scale" disabled={p.disabled} value={p.scale} onChange={(e) => p.onScale(Number(e.target.value))}>
        {SCALES.map((s) => (
          <option key={s} value={s}>
            {s * 100} %
          </option>
        ))}
      </select>
      {guess && !p.disabled && (
        <span className="tb-scale-warn" aria-hidden>
          ?
        </span>
      )}
    </label>
  );
}

/** Notis efter inklistring när skalningen bara är gissad. */
export function ScaleNotice(p: { scale: number; source: ScaleSource; onConfirm: () => void }) {
  const t = useT().scaleNotice;
  const pct = `${p.scale * 100}\u00a0%`;
  return (
    <div className="scale-notice" role="status" data-testid="scale-notice">
      <span>
        {p.source === 'last' ? t.last(pct) : t.screen(pct)} {t.check}
      </span>
      <button type="button" data-testid="scale-ok" onClick={p.onConfirm}>
        {t.ok}
      </button>
      <button
        type="button"
        className="primary"
        onClick={() => {
          const sel = document.getElementById(TB_SCALE_ID) as HTMLSelectElement | null;
          sel?.focus();
          try {
            sel?.showPicker?.();
          } catch {
            /* äldre webbläsare: fokus räcker */
          }
        }}
      >
        {t.change}
      </button>
    </div>
  );
}
