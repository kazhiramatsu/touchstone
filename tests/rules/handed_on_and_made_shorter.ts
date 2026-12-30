// open: 7:1, 7:1, 8:1, 8:1, 11:43
// as a library
// Callers take nothing out of a list that they have got from here. But where the module does so with what they hand on, by whatever type, it may be its own.
const kept: string[] = ["a"], shown: readonly string[] = ["c"], pairs: [string, string][] = [["d", "e"]];
export const get = (): string[] => kept, see = (): readonly string[] => shown, all = (): [string, string][] => pairs;
export function take<T>(xs: T[]): T | undefined { return xs.shift(); }
export function first(): string { return kept[0]!; }
export function use(g: () => void): string { if (kept.length > 0) { g(); return kept[0]!; } return ""; }
export function now(): string { return kept.length > 0 ? kept[0]! : ""; }
export function fixed(): string { return shown[0]!; }
export function second(): string { return pairs[0]![1]; }
console.log(first(), now(), use(() => { get().push("b"); }), fixed(), see().length, second(), all().length, take(["z"]));
