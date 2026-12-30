// Where types are taken at somebody's word, and rightly so: that is no break of the form that matters.
const kept: string[] = ["a", "b"];
export const all = (): string[] => kept;
export function joined(xs: readonly string[]): string { let s = ""; for (let i = 0; i < xs.length; i++) s += xs[i]!; return s; }
export const first = (): string => kept[0] as string;
export const one = (o: { a: number } | { b: string }): string => ("b" in o ? (o as { b: string }).b : "");
