import { FieldShell } from './FieldShell';
import { bool, str, type D365Props } from './props';
import './Toggle.css';

/** Ja/Nej-växel med etikett ovanför och "Yes"/"No" bredvid. */
export function Toggle({ props }: D365Props) {
  const on = bool(props, 'on');
  const cls = 'd365-toggle' + (on ? ' on' : '') + (bool(props, 'readOnly') ? ' disabled' : '');
  return (
    <FieldShell label={str(props, 'label')} required={bool(props, 'required')} variant="plain">
      <span className={cls}>
        <span className="track"><span className="knob" /></span>
        <span className="txt">{on ? str(props, 'onText', 'Yes') : str(props, 'offText', 'No')}</span>
      </span>
    </FieldShell>
  );
}
