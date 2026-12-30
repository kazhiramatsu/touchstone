// open: 14:14, 14:22
// as a library
// Of `string[] | Uint8Array` an array of numbers is the second: nobody puts a text on it, nor a list under a name that only the other has.
interface Key { names?: string[]; [other: string]: unknown }
export const same = (p: Uint8Array): string[] | Uint8Array => p;
export const pair = (p: Uint8Array): [string, string?] | Uint8Array => p;
export const key = (p: Uint8Array): { names?: string[] } | Uint8Array => p;
export const other = (p: Uint8Array | Key): Key | Uint8Array => p;
export const asked = (p: Uint8Array, f: (k: string[] | Uint8Array) => string): string => f(p);
export const first = (p: Uint8Array): number => p[0] ?? 0;
// (they do hand it on as an array of numbers)
const kept = new Float64Array(2);
export const made = (): (string | number)[] | Float64Array => kept;
export const wrong = (x: Float64Array): string => (x === kept ? 1 as any : "other");
export const name = (k: Key | string[]): string => (Array.isArray(k) ? k[0] : k.names?.[0]) ?? "";
const p = new Uint8Array(3);
console.log(same(p).length, other({ names: ["b"] }) === p, asked(p, (k) => typeof k[0]), first(p), made().length, key(p) === p, name(["c"]), pair(p) === p);
