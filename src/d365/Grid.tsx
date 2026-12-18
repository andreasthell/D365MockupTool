import { Check, SortDown, SortUp } from './icons';
import { bool, num, str, type D365Props } from './props';
import './Grid.css';

type Col = { name: string; width?: number; num: boolean };

/**
 * Kolumner: en per rad, "Namn", "Namn:120" (bredd i px vid 100 %) eller "Namn:120:#" (högerjusterad/numerisk).
 * Rader: en per rad, celler separerade med | (eller tab, så att man kan klistra in från Excel).
 */
export const parseColumns = (s: string): Col[] =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [name, w, flag] = l.split(':');
      return { name: name.trim(), width: w ? Number(w) || undefined : undefined, num: flag?.trim() === '#' };
    });

export const parseRows = (s: string): string[][] =>
  s
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => (l.includes('\t') ? l.split('\t') : l.split('|')).map((c) => c.trim()));

export function Grid({ props }: D365Props) {
  const cols = parseColumns(str(props, 'columns'));
  const rows = parseRows(str(props, 'rows'));
  const check = bool(props, 'checkColumn', true);
  const sel = num(props, 'selectedRow', 0);
  const sortCol = num(props, 'sortColumn', 0);
  const sortDesc = bool(props, 'sortDesc');
  const linkCol = num(props, 'linkColumn', 1);
  return (
    <div className={'d365 d365-grid' + (bool(props, 'rowLines', true) ? ' lines' : '')}>
      <table>
        <colgroup>
          {check && <col style={{ width: 'calc(36px * var(--s))' }} />}
          {cols.map((c, i) => (
            <col key={i} style={c.width ? { width: `calc(${c.width}px * var(--s))` } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {check && (
              <th className="chk">
                <span className="circle" />
              </th>
            )}
            {cols.map((c, i) => (
              <th key={i} className={c.num ? 'num' : ''}>
                {c.name}
                {sortCol === i + 1 && (sortDesc ? <SortDown className="sort" /> : <SortUp className="sort" />)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="spacer" aria-hidden />
          {rows.map((r, ri) => (
            <tr key={ri} className={sel === ri + 1 ? 'sel' : ''}>
              {check && (
                <td className="chk">
                  <span className="circle">
                    <Check />
                  </span>
                </td>
              )}
              {cols.map((c, ci) => (
                <td key={ci} className={[c.num ? 'num' : '', linkCol === ci + 1 ? 'link' : ''].join(' ').trim() || undefined}>
                  {r[ci] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
