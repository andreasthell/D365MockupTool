/** Vad som är markerat på canvasen: ett glapp, eller ett eller flera element. */
export type Selection = { kind: 'split'; id: string } | { kind: 'elements'; ids: string[] } | null;

/** Markerade element-id:n (tom lista om inget element är markerat). */
export const selIds = (s: Selection): string[] => (s?.kind === 'elements' ? s.ids : []);

export const selectElements = (ids: string[]): Selection => (ids.length ? { kind: 'elements', ids } : null);

/** Ctrl/Shift-klick: lägg till eller ta bort ett element ur markeringen. */
export const toggleInSelection = (s: Selection, id: string): Selection => {
  const ids = selIds(s);
  return selectElements(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
};
