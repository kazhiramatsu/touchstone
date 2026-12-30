// as a library
// A clone of data has the type that the data has.
interface Tree { name: string; at?: Date; below: readonly Tree[] }
export const tree = (t: Tree): Tree => structuredClone(t);
export const pairs = (xs: Map<string, [number, string | null]>): Map<string, [number, string | null]> => structuredClone(xs);
export const bytes = (x: { of: Uint8Array; then?: () => void }): Uint8Array => structuredClone(x).of;
export function more(xs: string[]): string[] { const all = structuredClone(xs); all.push("more"); return all; }

if (tree({ name: "a", below: [] }).below.length !== 0) throw new Error("not so");
if (pairs(new Map([["a", [1, null]]])).size !== 1 || more(["a"]).length !== 2 || bytes({ of: new Uint8Array(3) }).length !== 3) throw new Error("not so");
