import { ChevronDown, ChevronRight, ICONS } from './icons';
import { str, type D365Props } from './props';
import { parseMenu } from './menuText';
import './MenuTree.css';

/** Länkträd i en modulmeny/arbetsyta: grupper med chevron och blå länkar. */
export function MenuTree({ props }: D365Props) {
  const lines = parseMenu(str(props, 'items'));
  return (
    <div className="d365 d365-menutree">
      {lines.map((l, i) => {
        // Text i nivå 0 börjar vid 6 px, nivå n ≥ 1 vid 26 + 20·(n−1) px (gruppens text + 20)
        const x = l.depth === 0 ? 6 : 26 + 20 * (l.depth - 1);
        const style = { '--x': x } as React.CSSProperties;
        if (l.group) {
          return (
            <div key={i} className={'grp' + (l.depth === 0 ? ' top' : '')} style={style}>
              <span className="chev">{l.group === 'open' ? <ChevronDown /> : <ChevronRight />}</span>
              <span className="txt">{l.text}</span>
            </div>
          );
        }
        const Icon = l.icon ? ICONS[l.icon] : null;
        return (
          <div key={i} className={'lnk' + (Icon ? ' with-icon' : '')} style={style}>
            {Icon && (
              <span className="ico">
                <Icon />
              </span>
            )}
            <span className="txt">{l.text}</span>
          </div>
        );
      })}
    </div>
  );
}
