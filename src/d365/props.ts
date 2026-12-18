// Hjälpare för att läsa element-props typsäkert.
export type Props = Record<string, unknown>;
export const str = (p: Props, k: string, d = '') => (typeof p[k] === 'string' ? (p[k] as string) : d);
export const bool = (p: Props, k: string, d = false) => (typeof p[k] === 'boolean' ? (p[k] as boolean) : d);
export const num = (p: Props, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);

/** Komponentprops: element-props + elementets storlek i canvas-pixlar. */
export type D365Props = { props: Props; w: number; h: number };
