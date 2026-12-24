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

const mk = (body: React.ReactNode) => ({ className }: P) => (
  <svg className={className} viewBox="0 0 16 16" {...base}>{body}</svg>
);

export const Back = mk(<path d="M13.5 8h-11M7 3.5L2.5 8 7 12.5" />);
export const Forward = mk(<path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" />);
export const ArrowUp = mk(<path d="M8 13.5v-11M3.5 7L8 2.5 12.5 7" />);
export const ArrowDown = mk(<path d="M8 2.5v11M3.5 9L8 13.5 12.5 9" />);
export const ChevronLeft = mk(<path d="M10 3.5L5.5 8l4.5 4.5" />);
export const Menu = mk(<path d="M2.5 4h11M2.5 8h11M2.5 12h11" />);
export const Lines = mk(<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h7" />);
export const BulletList = mk(<><path d="M6 4h7.5M6 8h7.5M6 12h7.5" /><circle cx="3" cy="4" r=".6" /><circle cx="3" cy="8" r=".6" /><circle cx="3" cy="12" r=".6" /></>);
export const Import = mk(<circle cx="8" cy="8" r="5.5" strokeDasharray="2 1.6" />);
export const Recurring = mk(<><path d="M12.8 6.5A5 5 0 0 0 3.5 5.5M3.2 9.5a5 5 0 0 0 9.3 1" /><path d="M3.3 2.8v2.9h2.9M12.7 13.2v-2.9H9.8" /></>);
export const Template = mk(<><path d="M3.5 13.5v-11h6l3 3V7" /><path d="M9.5 2.5v3h3M8 14l.4-2 4-4 1.6 1.6-4 4z" /></>);
export const Document = mk(<><path d="M3.5 13.5v-11h6l3 3v8z" /><path d="M9.5 2.5v3h3" /></>);
export const Folder = mk(<path d="M2 4.5V12.5h12V5.5H7.5L6 4H2z" />);
export const Eye = mk(<><path d="M1.5 8.5S3.8 4 8 4s6.5 4.5 6.5 4.5" /><circle cx="8" cy="9" r="2.2" /></>);
export const SearchPerson = mk(<><circle cx="6.5" cy="6.5" r="4" /><path d="M9.5 9.5l4 4" /><circle cx="6.5" cy="5.4" r="1.3" /><path d="M4.4 9a2.4 2.4 0 0 1 4.2 0" /></>);
export const Filter = mk(<path d="M2.5 3h11L9.2 8.3v4.4l-2.4 1V8.3z" />);
export const MoreV = mk(<><circle cx="8" cy="3.5" r=".7" fill="currentColor" /><circle cx="8" cy="8" r=".7" fill="currentColor" /><circle cx="8" cy="12.5" r=".7" fill="currentColor" /></>);
export const MoreH = mk(<><circle cx="3.5" cy="8" r=".7" fill="currentColor" /><circle cx="8" cy="8" r=".7" fill="currentColor" /><circle cx="12.5" cy="8" r=".7" fill="currentColor" /></>);
export const Close = mk(<path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />);
export const Info = mk(<><circle cx="8" cy="8" r="6" /><path d="M8 7.2v4M8 4.8v.4" /></>);
export const Help = mk(<><circle cx="8" cy="8" r="6" /><path d="M6.3 6.3a1.8 1.8 0 1 1 2.5 1.6c-.6.3-.8.6-.8 1.3M8 11.2v.4" /></>);
export const Warning = mk(<><path d="M8 2.2l6 11H2z" /><path d="M8 6.5v3.3M8 11.5v.3" /></>);
export const ErrorCircle = mk(<><circle cx="8" cy="8" r="6" /><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" /></>);
export const SuccessCircle = mk(<><circle cx="8" cy="8" r="6" /><path d="M5.2 8.2l2 2 3.6-4" /></>);
export const Circle = mk(<circle cx="8" cy="8" r="5.5" />);
export const Attach = mk(<path d="M10.5 5L6 9.5a1.2 1.2 0 0 0 1.7 1.7l5-5a2.6 2.6 0 0 0-3.7-3.7L3.8 7.7a4 4 0 0 0 5.7 5.7l3.5-3.5" />);
export const Link = mk(<><path d="M6.5 9.5l3-3" /><path d="M7.3 4.7l1.2-1.2a2.7 2.7 0 0 1 3.9 3.9l-1.2 1.2M8.7 11.3l-1.2 1.2a2.7 2.7 0 0 1-3.9-3.9l1.2-1.2" /></>);
export const Pin = mk(<path d="M9.8 2.2l4 4-2 .8-2.6 2.6-.2 2.6-1 1-5.2-5.2 1-1 2.6-.2L9 4.2zM5.6 10.4L2.5 13.5" />);
export const Bell = mk(<path d="M4 11.5V7.3a4 4 0 0 1 8 0v4.2l1 1H3zM6.5 13.5a1.5 1.5 0 0 0 3 0" />);
export const Person = mk(<><circle cx="8" cy="5" r="2.6" /><path d="M3 13.8c.5-2.6 2.5-4 5-4s4.5 1.4 5 4" /></>);
export const People = mk(<><circle cx="6" cy="5.5" r="2.2" /><path d="M1.8 13.5c.4-2.3 2-3.6 4.2-3.6s3.8 1.3 4.2 3.6" /><path d="M10 3.6a2 2 0 1 1 .6 3.9M11.5 9.9c1.6.3 2.6 1.6 2.8 3.6" /></>);
export const Mail = mk(<><rect x="2" y="3.5" width="12" height="9" rx=".8" /><path d="M2.5 4.5L8 9l5.5-4.5" /></>);
export const Phone = mk(<path d="M5.2 2.5l1.5 2.8-1.2 1.4a7 7 0 0 0 3.8 3.8l1.4-1.2 2.8 1.5-.5 2a1.4 1.4 0 0 1-1.5 1A10.5 10.5 0 0 1 2.2 4.5a1.4 1.4 0 0 1 1-1.5z" />);
export const Print = mk(<><path d="M4.5 5.5v-3h7v3M4.5 11h-2V6h11v5h-2" /><rect x="4.5" y="9" width="7" height="4.5" /></>);
export const Lock = mk(<><rect x="3.5" y="7" width="9" height="6.5" rx=".8" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></>);
export const OpenNew = mk(<><path d="M12.5 9v4.5h-10v-10H7" /><path d="M9.5 2.5h4v4M13.5 2.5L7.5 8.5" /></>);
export const ExpandAll = mk(<><rect x="2.5" y="2.5" width="11" height="11" rx="1" /><path d="M8 5v6M5 8h6" /></>);
export const CollapseAll = mk(<><rect x="2.5" y="2.5" width="11" height="11" rx="1" /><path d="M5 8h6" /></>);
export const Table = mk(<><rect x="2" y="3" width="12" height="10" rx=".8" /><path d="M2 6.3h12M2 9.6h12M6.5 3v10" /></>);
export const EmptyState = mk(<><circle cx="8" cy="8" r="7" /><path d="M4.5 7.2v4.3h7V8.2H8.2L7.4 7.2z" /><path d="M6.5 5.5l.3-1.2M8 5.2V4M9.5 5.5l-.3-1.2" /></>);
export const Money = mk(<><rect x="1.5" y="4" width="13" height="8" rx=".8" /><circle cx="8" cy="8" r="2" /><path d="M4 6v4M12 6v4" /></>);
export const Truck = mk(<><path d="M1.5 4h8v7.5h-8zM9.5 6.5h3l2 2.5v2.5h-5" /><circle cx="4.5" cy="12" r="1.3" /><circle cx="11.5" cy="12" r="1.3" /></>);
export const Box = mk(<><path d="M8 2l5.5 2.8v6.4L8 14l-5.5-2.8V4.8z" /><path d="M2.5 4.8L8 7.6l5.5-2.8M8 7.6V14" /></>);
export const Cart = mk(<><path d="M1.5 2.5h2l1.8 8h7.2l1.5-5.5H4.2" /><circle cx="6" cy="13" r="1" /><circle cx="11.5" cy="13" r="1" /></>);
export const Chart = mk(<path d="M2.5 2.5v11h11M5 11V8M8 11V5.5M11 11V7.5" />);

/** Ikoner för knappar, tiles och ikonkomponenten. Nyckeln används i projektfilen – byt inte namn. */
export const ICONS = {
  none: null,
  add: Add, edit: Edit, delete: Delete, save: Save, search: Search, refresh: Refresh,
  download: Download, upload: Upload, copy: Copy, gear: Gear, list: List, key: Key, share: Share,
  home: Home, star: Star, clock: Clock, workspace: Workspace, modules: Modules,
  back: Back, forward: Forward, arrowUp: ArrowUp, arrowDown: ArrowDown,
  chevronUp: ChevronUp, chevronDown: ChevronDown, chevronLeft: ChevronLeft, chevronRight: ChevronRight,
  menu: Menu, lines: Lines, bulletList: BulletList, sortUp: SortUp, sortDown: SortDown,
  import: Import, recurring: Recurring, template: Template, document: Document, folder: Folder,
  eye: Eye, searchPerson: SearchPerson, filter: Filter, moreV: MoreV, moreH: MoreH,
  check: Check, close: Close, info: Info, help: Help, warning: Warning, error: ErrorCircle, success: SuccessCircle,
  circle: Circle, calendar: Calendar, attach: Attach, link: Link, pin: Pin, bell: Bell,
  person: Person, people: People, mail: Mail, phone: Phone, print: Print, lock: Lock, openNew: OpenNew,
  expandAll: ExpandAll, collapseAll: CollapseAll, table: Table, emptyState: EmptyState,
  money: Money, truck: Truck, box: Box, cart: Cart, chart: Chart,
} as const;
export type IconName = keyof typeof ICONS;

/** Bara egna nycklar: namn som "constructor" får inte träffa det som objektet ärver. */
export const isIconName = (v: unknown): v is IconName => typeof v === 'string' && Object.hasOwn(ICONS, v);
export const iconFor = (name: string) => (isIconName(name) ? ICONS[name] : null);
/** Alla ikoner utom "ingen", i palettens ordning */
export const ICON_NAMES = (Object.keys(ICONS) as IconName[]).filter((k) => k !== 'none') as Exclude<IconName, 'none'>[];
export type RealIconName = Exclude<IconName, 'none'>;
