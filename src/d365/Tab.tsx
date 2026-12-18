import { bool, str, type D365Props } from './props';
import './Tab.css';

/** Flik i action pane (aktiv flik får accentstreck under). */
export function Tab({ props }: D365Props) {
  return <div className={'d365 d365-tab' + (bool(props, 'active') ? ' active' : '')}>{str(props, 'text')}</div>;
}
