// open: 23:14, 23:21
// as a library
// What is a list or a dictionary by its type: a caller has the one or the other of it, and a list is no dictionary to them. A dictionary is one.
type J = null | string | J[] | { [k: string]: J };
export const at = (j: J, i: number): J => (Array.isArray(j) ? j[i] ?? null : null);
export const under = (j: J, names: string): J => {
  let it: J = j;
  for (const k of names.split(".")) {
    if (it === null || typeof it === "string") return null;
    if (Array.isArray(it)) it = it[Number(k)] ?? null; else it = it[k] ?? null;
  }
  return it;
};
export const size = (j: J): number => (j === null || typeof j !== "object" ? 1 : Array.isArray(j) ? j.reduce((n: number, x) => n + size(x), 0) : Object.values(j).reduce((n: number, x) => n + size(x), 0));
const names: string[] = ["a"];
export const some: readonly string[] | { [k: string]: string } = names;
export const first = (): string => (names.length > 0 ? names[0]! : "");
const more: string[] = ["a"];
export const list: string[] | { [k: string]: number } = more;
export const last = (): string => more.join("");
const texts: { [k: string]: string } = { a: "a" };
export const either: string[] | { [k: string]: string } = texts;
export const text = (): string => texts["a"]!;
