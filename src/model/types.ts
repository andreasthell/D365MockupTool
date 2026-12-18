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
  | 'label';

/** Infogat glapp i bakgrundsbilden (bildkoordinater, före scale). */
export type Split = { id: string; y: number; height: number };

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
};

export type Background = { dataUrl: string; width: number; height: number };

export type Project = {
  version: 1;
  background: Background | null;
  /** 1, 1.25, 1.5 – matchar skärmdumpens Windows-skalning */
  scale: number;
  theme: { accent: string };
  splits: Split[];
  elements: MockElement[];
};

export const emptyProject = (): Project => ({
  version: 1,
  background: null,
  scale: 1,
  theme: { accent: '#0f6cbd' },
  splits: [],
  elements: [],
});
