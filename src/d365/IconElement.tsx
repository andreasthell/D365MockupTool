import { ICONS, type IconName } from './icons';
import { str, type D365Props } from './props';
import './IconElement.css';

/** Fristående ikon som fyller sin ruta. Färg: accent, text, grå, inaktiv, vit eller röd. */
export function IconElement({ props }: D365Props) {
  const Icon = ICONS[str(props, 'icon', 'add') as IconName] ?? null;
  return <span className={'d365 d365-icon c-' + str(props, 'color', 'accent')}>{Icon && <Icon />}</span>;
}
