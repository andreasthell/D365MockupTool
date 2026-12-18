import { FieldShell } from './FieldShell';
import { ChevronDown } from './icons';
import { bool, str, type D365Props } from './props';

/** Lookup: värdet visas som länk; i redigeringsläge med pil till höger. */
export function Lookup({ props }: D365Props) {
  const edit = bool(props, 'edit', true);
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant={edit ? 'box' : 'underline'} readOnly={bool(props, 'readOnly')}>
      <span className="val link">{str(props, 'value')}</span>
      {edit && <ChevronDown className="ico" />}
    </FieldShell>
  );
}
