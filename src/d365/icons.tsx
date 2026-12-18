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

export const ChevronRight = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M6 3.5l4.5 4.5L6 12.5" /></svg>
);
export const Download = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M8 2v8.5M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
);
export const Upload = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M3 2.5h10M8 14V5.5M4.5 9L8 5.5 11.5 9" /></svg>
);
export const Copy = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>
    <path d="M5.5 4.5V2.5h5l3 3v7h-3" /><path d="M2.5 4.5h5l3 3v6h-8z" /><path d="M7.5 4.5v3h3" />
  </svg>
);
export const Gear = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>
    <circle cx="8" cy="8" r="2" />
    <path d="M6.9 1.8h2.2l.4 1.7 1.3.7 1.6-.6 1.1 1.9-1.3 1.2v1.5l1.3 1.2-1.1 1.9-1.6-.6-1.3.7-.4 1.7H6.9l-.4-1.7-1.3-.7-1.6.6-1.1-1.9 1.3-1.2V7.3L2.5 6.1l1.1-1.9 1.6.6 1.3-.7z" />
  </svg>
);
export const List = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M2.5 3.5h11M2.5 6.5h11M2.5 9.5h11M2.5 12.5h11" /></svg>
);
export const Key = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><circle cx="5.5" cy="5.5" r="3" /><path d="M7.7 7.7l5.8 5.8M11 11l1.5-1.5M12.3 12.3l1.2-1.2" /></svg>
);
export const Share = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M9.5 2.5l4 3.5-4 3.5V7.5C6.5 7.5 4.5 9 3.5 11.5c0-4 2.5-6.5 6-6.5z" /><path d="M2.5 6v7.5h10V11" /></svg>
);
export const Home = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M2.5 7.5L8 2.5l5.5 5M4 6.5v7h3v-4h2v4h3v-7" /></svg>
);
export const Star = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M8 2l1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.3l-3.7 2 .8-4.1L2 6.3l4.2-.5z" /></svg>
);
export const Clock = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><circle cx="8" cy="8" r="5.5" /><path d="M8 4.5V8l2.5 1.5" /></svg>
);
export const Workspace = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><rect x="2" y="3" width="12" height="10" rx=".5" /><path d="M2 5.5h12M4 7.5h3.5v3.5H4zM9 7.5h3M9 9.5h3" /></svg>
);
export const Modules = ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}><path d="M2.5 3h2v2h-2zM2.5 7h2v2h-2zM2.5 11h2v2h-2zM6.5 4h7M6.5 8h7M6.5 12h7" /></svg>
);

/** Ikoner för knappar och tiles. Nyckeln används i projektfilen – byt inte namn. */
export const ICONS = {
  none: null, add: Add, edit: Edit, delete: Delete, save: Save, search: Search, refresh: Refresh,
  download: Download, upload: Upload, copy: Copy, gear: Gear, list: List, key: Key, share: Share,
  home: Home, star: Star, clock: Clock, workspace: Workspace, modules: Modules,
} as const;
export type IconName = keyof typeof ICONS;
