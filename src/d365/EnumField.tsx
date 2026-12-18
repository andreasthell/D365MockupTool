import { FieldShell } from './FieldShell';
import { ChevronDown } from './icons';
import { bool, str, type D365Props } from './props';

/** Enum/dropdown: svart värde, pil till höger i redigeringsläge. */
export function EnumField({ props }: D365Props) {
  const edit = bool(props, 'edit', true);
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant={edit ? 'box' : 'underline'} readOnly={bool(props, 'readOnly')}>
      <span className="val">{str(props, 'value')}</span>
      {edit && <ChevronDown className="ico" />}
    </FieldShell>
  );
}
