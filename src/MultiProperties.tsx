import type { Align } from './model/elements';
import { useT } from './i18n';

type Props = {
  count: number;
  onAlign: (how: Align) => void;
  onDuplicate: () => void;
  onRemove: () => void;
};

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 } as const;
/** Små ikoner för justering (egen ritning). */
const ICON: Record<Align, React.ReactNode> = {
  left: <svg viewBox="0 0 20 20" {...s}><path d="M3 2v16" /><rect x="5" y="4" width="10" height="4" /><rect x="5" y="11" width="6" height="4" /></svg>,
  hcenter: <svg viewBox="0 0 20 20" {...s}><path d="M10 2v16" /><rect x="4" y="4" width="12" height="4" /><rect x="6.5" y="11" width="7" height="4" /></svg>,
  right: <svg viewBox="0 0 20 20" {...s}><path d="M17 2v16" /><rect x="5" y="4" width="10" height="4" /><rect x="9" y="11" width="6" height="4" /></svg>,
  top: <svg viewBox="0 0 20 20" {...s}><path d="M2 3h16" /><rect x="4" y="5" width="4" height="10" /><rect x="11" y="5" width="4" height="6" /></svg>,
  vcenter: <svg viewBox="0 0 20 20" {...s}><path d="M2 10h16" /><rect x="4" y="4" width="4" height="12" /><rect x="11" y="6.5" width="4" height="7" /></svg>,
  bottom: <svg viewBox="0 0 20 20" {...s}><path d="M2 17h16" /><rect x="4" y="5" width="4" height="10" /><rect x="11" y="9" width="4" height="6" /></svg>,
  hdist: <svg viewBox="0 0 20 20" {...s}><rect x="2" y="6" width="3" height="8" /><rect x="8.5" y="6" width="3" height="8" /><rect x="15" y="6" width="3" height="8" /></svg>,
  vdist: <svg viewBox="0 0 20 20" {...s}><rect x="6" y="2" width="8" height="3" /><rect x="6" y="8.5" width="8" height="3" /><rect x="6" y="15" width="8" height="3" /></svg>,
};

/** Egenskapspanel när flera komponenter är markerade: justera, fördela, duplicera, ta bort. */
export function MultiProperties({ count, onAlign, onDuplicate, onRemove }: Props) {
  const t = useT().panel;
  const btn = (how: Align, title: string) => (
    <button key={how} className="icon-btn" title={title} data-testid={`align-${how}`} onClick={() => onAlign(how)}>
      {ICON[how]}
    </button>
  );
  return (
    <>
      <p className="panel-title">{t.multiTitle(count)}</p>
      <p className="panel-title sub">{t.align}</p>
      <div className="icon-row">
        {btn('left', t.alignLeft)}
        {btn('hcenter', t.alignHCenter)}
        {btn('right', t.alignRight)}
        <span className="gap" />
        {btn('top', t.alignTop)}
        {btn('vcenter', t.alignVCenter)}
        {btn('bottom', t.alignBottom)}
      </div>
      {count > 2 && (
        <>
          <p className="panel-title sub">{t.distribute}</p>
          <div className="icon-row">
            {btn('hdist', t.distH)}
            {btn('vdist', t.distV)}
          </div>
        </>
      )}
      <div className="btn-row">
        <button onClick={onDuplicate}>{t.duplicate}</button>
      </div>
      <button className="danger" onClick={onRemove}>
        {t.remove}
      </button>
      <p className="hint">{t.multiHint}</p>
    </>
  );
}
