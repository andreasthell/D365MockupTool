/** Vad som är markerat på canvasen. */
export type Selection = { kind: 'split'; id: string } | { kind: 'element'; id: string } | null;
