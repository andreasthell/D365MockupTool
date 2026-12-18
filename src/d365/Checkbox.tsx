import { FieldShell } from './FieldShell';
import { Check } from './icons';
import { bool, str, type D365Props } from './props';
import './Checkbox.css';

/** Kryssruta med etikett ovanför (som i D365-formulär). */
export function Checkbox({ props }: D365Props) {
  const on = bool(props, 'on');
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant="plain">
      <span className={'d365-check' + (on ? ' on' : '')}>
        <span className="box">{on && <Check />}</span>
        {str(props, 'text') && <span className="txt">{str(props, 'text')}</span>}
      </span>
    </FieldShell>
  );
}
