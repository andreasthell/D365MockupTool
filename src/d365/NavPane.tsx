import { ChevronDown, ChevronUp, ICONS } from './icons';
import { str, type D365Props } from './props';
import { parseMenu } from './menuText';
import './NavPane.css';

/** Navigeringsfönstret till vänster (Home, Favorites, Modules …). */
export function NavPane({ props }: D365Props) {
  const lines = parseMenu(str(props, 'items'));
  return (
    <div className="d365 d365-navpane">
      {lines.map((l, i) => {
        const Icon = l.icon ? ICONS[l.icon] : null;
        return (
          <div key={i} className={'row' + (l.depth > 0 ? ' sub' : '')}>
            {l.depth === 0 && <span className="ico">{Icon && <Icon />}</span>}
            <span className="txt">{l.text}</span>
            {l.group && <span className="chev">{l.group === 'open' ? <ChevronUp /> : <ChevronDown />}</span>}
          </div>
        );
      })}
    </div>
  );
}
