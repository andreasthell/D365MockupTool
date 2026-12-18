import type { ReactNode } from 'react';
import './FieldShell.css';

type Props = {
  label: string;
  required?: boolean;
  /** 'box' = redigeringsläge, 'underline' = visningsläge, 'plain' = utan ram (toggle/checkbox) */
  variant: 'box' | 'underline' | 'plain';
  readOnly?: boolean;
  children: ReactNode;
};

/** Etikett ovanför + inmatningsyta. Används av alla fälttyper. */
export function FieldShell({ label, required, variant, readOnly, children }: Props) {
  return (
    <div className="d365 d365-field">
      <div className="lbl">
        {label}
        {required && <span className="req">*</span>}
      </div>
      <div className={`inp ${variant}${readOnly ? ' readonly' : ''}`}>{children}</div>
    </div>
  );
}
