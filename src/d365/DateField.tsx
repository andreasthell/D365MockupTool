import { FieldShell } from './FieldShell';
import { Calendar } from './icons';
import { bool, str, type D365Props } from './props';

/** Datumfält med kalenderikon i redigeringsläge. */
export function DateField({ props }: D365Props) {
  const edit = bool(props, 'edit', true);
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant={edit ? 'box' : 'underline'} readOnly={bool(props, 'readOnly')}>
      <span className="val">{str(props, 'value')}</span>
      {edit && <Calendar className="ico" />}
    </FieldShell>
  );
}
