import { str, type D365Props } from './props';
import './FieldGroup.css';

/** Rubrik för en fältgrupp (versaler, fet). Fälten placeras som egna element under. */
export function FieldGroup({ props }: D365Props) {
  return <div className="d365 d365-group-hdr">{str(props, 'title')}</div>;
}
