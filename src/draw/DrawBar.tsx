import { useT } from '../i18n';
import { DRAW_COLORS, DRAW_WIDTHS, type DrawFill, type DrawStyle, type DrawTool } from './model';

type Props = {
  tool: DrawTool | null;
  onTool: (t: DrawTool | null) => void;
  style: DrawStyle;
  onStyle: (s: DrawStyle) => void;
  onClose: () => void;
};

const sv = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const ICON: Record<DrawTool | 'select', React.ReactNode> = {
  select: <svg viewBox="0 0 20 20" {...sv}><path d="M5 3l10 6-4.5 1.2L13 15.5l-2 1-2.6-5.2L5 14.5z" /></svg>,
  pen: <svg viewBox="0 0 20 20" {...sv}><path d="M3 15c3-1 3.5-6 6.5-6S11 15 17 5" /></svg>,
  line: <svg viewBox="0 0 20 20" {...sv}><path d="M4 16L16 4" /></svg>,
  arrow: <svg viewBox="0 0 20 20" {...sv}><path d="M4 16L15 5M9 4.5h6.5V11" /></svg>,
  rect: <svg viewBox="0 0 20 20" {...sv}><rect x="3.5" y="5.5" width="13" height="9" rx="1" /></svg>,
  ellipse: <svg viewBox="0 0 20 20" {...sv}><ellipse cx="10" cy="10" rx="7" ry="5" /></svg>,
  text: <svg viewBox="0 0 20 20" {...sv}><path d="M4.5 5h11M10 5v11M7.5 16h5" /></svg>,
};
const TOOLS: DrawTool[] = ['pen', 'line', 'arrow', 'rect', 'ellipse', 'text'];
const FILLS: DrawFill[] = ['none', 'tint', 'solid'];

/** Flytande verktygsrad för ritverktygen – visas bara när "Rita" är påslaget. */
export function DrawBar({ tool, onTool, style, onStyle, onClose }: Props) {
  const t = useT().draw;
  const fillTitle = { none: t.fillNone, tint: t.fillTint, solid: t.fillSolid };
  return (
    <div className="drawbar" role="toolbar" aria-label={t.button} data-testid="drawbar">
      <button className={tool === null ? 'on' : ''} title={t.select} onClick={() => onTool(null)}>
        {ICON.select}
      </button>
      {TOOLS.map((k) => (
        <button key={k} className={tool === k ? 'on' : ''} title={t[k]} data-testid={`draw-${k}`} onClick={() => onTool(k)}>
          {ICON[k]}
        </button>
      ))}
      <span className="sep" />
      {DRAW_COLORS.map((c) => (
        <button
          key={c}
          className={'swatch' + (style.color === c ? ' on' : '')}
          title={`${t.color} ${c}`}
          onClick={() => onStyle({ ...style, color: c })}
        >
          <span style={{ background: c }} />
        </button>
      ))}
      <label className="custom-color" title={t.color}>
        <input type="color" value={style.color} onChange={(e) => onStyle({ ...style, color: e.target.value })} />
      </label>
      <span className="sep" />
      {DRAW_WIDTHS.map((w) => (
        <button key={w} className={style.width === w ? 'on' : ''} title={`${t.width} ${w} px`} onClick={() => onStyle({ ...style, width: w })}>
          <svg viewBox="0 0 20 20"><path d="M3 10h14" stroke="currentColor" strokeWidth={w * 0.8} strokeLinecap="round" /></svg>
        </button>
      ))}
      <span className="sep" />
      {FILLS.map((f) => (
        <button key={f} className={style.fill === f ? 'on' : ''} title={fillTitle[f]} onClick={() => onStyle({ ...style, fill: f })}>
          <svg viewBox="0 0 20 20">
            <rect
              x="4" y="5" width="12" height="10" rx="1"
              stroke="currentColor" strokeWidth="1.4"
              fill={f === 'none' ? 'none' : 'currentColor'}
              fillOpacity={f === 'tint' ? 0.3 : 1}
            />
          </svg>
        </button>
      ))}
      <span className="sep" />
      <button title={t.close} onClick={onClose} className="close">
        ×
      </button>
      <span className="drawbar-hint">{t.hint}</span>
    </div>
  );
}
