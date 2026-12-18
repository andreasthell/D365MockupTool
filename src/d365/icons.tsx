// Enkla Fluent-lika ikoner (egen ritning, inga externa resurser).
type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const ChevronDown = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>
);
export const ChevronUp = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M3.5 10L8 5.5l4.5 4.5" /></svg>
);
export const Calendar = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>
    <rect x="2.5" y="3.5" width="11" height="10" rx="1" /><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
  </svg>
);
export const Check = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base} strokeWidth={1.5}><path d="M3.5 8.5l3 3 6-7" /></svg>
);
export const SortUp = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M8 13V3M4.5 6.5L8 3l3.5 3.5" /></svg>
);
export const SortDown = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M8 3v10M4.5 9.5L8 13l3.5-3.5" /></svg>
);
export const Add = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M8 2.5v11M2.5 8h11" /></svg>
);
export const Edit = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M10.5 2.5l3 3-8 8H2.5v-3zM9 4l3 3" /></svg>
);
export const Delete = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>
    <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.5 6.5v5M9.5 6.5v5" />
  </svg>
);
export const Save = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>
    <path d="M2.5 2.5h9l2 2v9h-11z" /><path d="M5 2.5v3.5h5.5V2.5M5 13.5V9.5h6v4" />
  </svg>
);
export const Search = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><circle cx="9.5" cy="6.5" r="4" /><path d="M6.5 9.5L2.5 13.5" /></svg>
);
export const Refresh = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M13 8a5 5 0 1 1-1.5-3.6M12.5 2v3h-3" /></svg>
);

export const ICONS = { none: null, add: Add, edit: Edit, delete: Delete, save: Save, search: Search, refresh: Refresh } as const;
export type IconName = keyof typeof ICONS;
