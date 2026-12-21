// Datamodell enligt CLAUDE.md. Utgångspunkt – utökas vid behov.

export type ElementType =
  | 'field'
  | 'lookup'
  | 'enum'
  | 'date'
  | 'checkbox'
  | 'toggle'
  | 'fieldGroup'
  | 'fastTab'
  | 'grid'
  | 'actionButton'
  | 'tab'
  | 'label'
  | 'navPane'
  | 'menuTree'
  | 'tile'
  | 'icon'
  /** Ritverktyget (inte i paletten) */
  | 'drawShape'
  | 'drawText';

/**
 * Hur ett glapp fylls:
 *  - 'row': en bildrad (`srcY`, standard närmaste "lugna" rad vid snittet) sträcks ut –
 *    ramar, kortkanter och scrollbar löper vidare
 *  - 'color': enfärgad yta
 */
export type SplitFill = { mode: 'row'; srcY?: number } | { mode: 'color'; color: string };

/**
 * Infogat glapp i bakgrundsbilden.
 * `y` är i bildkoordinater (pixelrad i originalbilden där bilden klipps),
 * `height` i canvas-pixlar (= bildpixlar).
 */
export type Split = { id: string; y: number; height: number; fill: SplitFill };

export type MockElement = {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  props: Record<string, unknown>;
  highlight?: boolean;
  callout?: number;
  /** Eget namn som visas i lagerlistan (annars visas innehållet) */
  name?: string;
  /** Dold: visas inte på canvasen och kommer inte med i exporten */
  hidden?: boolean;
};

/** Inklistrad skärmdump. `kind` saknas i projekt sparade före tom canvas. */
export type ImageBackground = { kind?: 'image'; dataUrl: string; width: number; height: number };
/** Tom canvas med enfärgad bakgrund – ingen skärmdump. */
export type BlankBackground = { kind: 'blank'; width: number; height: number; color: string };
export type Background = ImageBackground | BlankBackground;

export type Project = {
  version: 1;
  background: Background | null;
  /** 1, 1.25, 1.5 – matchar skärmdumpens Windows-skalning */
  scale: number;
  theme: { accent: string };
  splits: Split[];
  elements: MockElement[];
  /** Visa röda ramar och callouts (även i export). Saknas = visas. */
  showMarks?: boolean;
};
