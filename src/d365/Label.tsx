import { bool, num, str, type D365Props } from './props';

const COLORS: Record<string, string> = {
  text: 'var(--d365-text)',
  secondary: 'var(--d365-text-secondary)',
  link: 'var(--d365-accent)',
};

/** Fri text (rubrik, hjälptext, länk). */
export function Label({ props }: D365Props) {
  return (
    <div
      className="d365"
      style={{
        fontSize: `calc(${num(props, 'size', 14)}px * var(--s))`,
        fontWeight: bool(props, 'bold') ? 600 : 400,
        color: COLORS[str(props, 'color', 'text')] ?? COLORS.text,
        whiteSpace: 'pre-wrap',
        lineHeight: 1.35,
      }}
    >
      {str(props, 'text')}
    </div>
  );
}
