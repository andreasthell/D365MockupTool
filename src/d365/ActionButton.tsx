import { ICONS, type IconName } from './icons';
import { bool, str, type D365Props } from './props';
import './ActionButton.css';

/** Knapp i action pane / verktygsfält: ikon + text. */
export function ActionButton({ props }: D365Props) {
  const Icon = ICONS[(str(props, 'icon', 'none') as IconName)] ?? null;
  return (
    <span className={'d365 d365-action' + (bool(props, 'disabled') ? ' disabled' : '')}>
      {Icon && <Icon />}
      {str(props, 'text')}
    </span>
  );
}
