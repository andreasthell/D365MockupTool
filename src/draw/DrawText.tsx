import type { D365Props } from '../d365/props';
import { bool, num, str } from '../d365/props';

const BG: Record<string, string> = { none: 'transparent', white: '#ffffff', yellow: '#fff100' };

export const drawTextStyle = (props: D365Props['props']): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  padding: '4px 6px',
  boxSizing: 'border-box',
  color: str(props, 'color', '#d13438'),
  background: BG[str(props, 'bg', 'none')] ?? 'transparent',
  fontFamily: 'var(--d365-font)',
  fontSize: num(props, 'size', 16),
  lineHeight: 1.3,
  fontWeight: bool(props, 'bold') ? 700 : 400,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  overflow: 'hidden',
});

/** Fri text i bilden (ritverktyget). Dubbelklicka för att redigera direkt. */
export function DrawText({ props }: D365Props) {
  return <div style={drawTextStyle(props)}>{str(props, 'text')}</div>;
}
