// open: 5:36, 7:40, 8:60, 9:62
// as a library
export type Name = "a" | "b";
export const NAMES: string[] = ["a", "b"];
export const isName = (s: string): s is Name => NAMES.includes(s);
export const SET = new Set<string>(["a", "b"]);
export const isInTheSet = (s: string): s is Name => SET.has(s);
export const isKey = (o: Record<Name, number>, s: string): s is Name => Object.hasOwn(o, s);
export const isAsked = (o: Record<Name, number>, s: string): s is Name => o.hasOwnProperty(s);
