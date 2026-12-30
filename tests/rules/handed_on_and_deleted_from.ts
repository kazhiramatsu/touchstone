// open: 7:1, 7:1
// as a library
// Callers delete nothing from a dictionary that they have got from here. But where the module does so with what they hand on, by whatever type, it may be its own.
const names: Record<string, string> = { a: "a" }, parts: { b: string } = { b: "b" };
export const get = (): Record<string, string> => names, see = (): { b: string } => parts;
export function drop<T>(o: { [k: string]: T }, k: string): void { delete o[k]; }
export function first(): string { return names["a"]!; }
export function part(): string { return parts.b; }
console.log(first(), part(), see().b, drop({ b: "b" }, "b"), get()["a"]);
