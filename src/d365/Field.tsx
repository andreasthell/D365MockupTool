import { FieldShell } from './FieldShell';
import { bool, str, type D365Props } from './props';

/** Textfält. */
export function Field({ props }: D365Props) {
  const edit = bool(props, 'edit', true);
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant={edit ? 'box' : 'underline'} readOnly={bool(props, 'readOnly')}>
      <span className={'val' + (bool(props, 'alignRight') ? ' right' : '')}>{str(props, 'value')}</span>
    </FieldShell>
  );
}
