import type { Project } from './types';

export const emptyProject = (): Project => ({
  version: 1,
  background: null,
  scale: 1,
  theme: { accent: '#0f6cbd' },
  splits: [],
  elements: [],
});
