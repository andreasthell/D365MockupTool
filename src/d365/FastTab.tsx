import { ChevronDown, ChevronUp } from './icons';
import { bool, str, type D365Props } from './props';
import './FastTab.css';

/**
 * FastTab: kort med rubrikrad (titel, sammanfattningsfält, chevronknapp).
 * Utfälld: rubriken får en avdelare och kortet fyller elementets höjd – placera fält ovanpå.
 * Sammanfattning: värden separerade med |, inled med * för länkfärg (t.ex. "*ea | *ALL | 0.00").
 */
export function FastTab({ props }: D365Props) {
  const open = bool(props, 'expanded', true);
  const summary = str(props, 'summary')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <div className={'d365 d365-fasttab' + (open ? ' open' : '')}>
      <div className="hdr">
        <span className="title">{str(props, 'title')}</span>
        {summary.length > 0 && (
          <span className="summary">
            {summary.map((s, i) =>
              s.startsWith('*') ? <span key={i} className="link">{s.slice(1)}</span> : <span key={i}>{s}</span>,
            )}
          </span>
        )}
        <span className="btn">{open ? <ChevronUp /> : <ChevronDown />}</span>
      </div>
    </div>
  );
}
