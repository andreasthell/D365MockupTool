import { ICONS, type IconName } from './icons';
import { bool, str, type D365Props } from './props';
import './Tile.css';

/** Blå tile i en arbetsyta (t.ex. Data management): ikon uppe till vänster, text nere. */
export function Tile({ props }: D365Props) {
  const Icon = ICONS[str(props, 'icon', 'none') as IconName] ?? null;
  return (
    <div className={'d365 d365-tile' + (bool(props, 'focused') ? ' focused' : '')}>
      {Icon && <Icon className="ico" />}
      <span className="txt">{str(props, 'text')}</span>
    </div>
  );
}
