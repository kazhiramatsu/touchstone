// open: 7:102, 7:141, 8:108, 9:187, 9:191, 9:209, 10:1, 10:1, 11:1, 11:1, 12:1, 12:1, 14:1, 14:1, 15:1, 15:1, 15:84, 16:1, 16:1, 16:124
// as a library
// Where what every object has is among it, or a function stands there itself, that shows: `get` and `any` are open for `toString`, and `odd`
// for what the program puts there. The others are open for a name that the object may not have itself, one that is gone again, one under
// which its type lets undefined stand, a function of their own that is asked in place of the library's, and what is no list by its type.
type Lists = Record<string, string[]>;
export function get(ws: readonly string[]): Lists { const o: Lists = {}; for (const w of ws) { const l: string[] | undefined = o[w]; if (l) l.push(w); else o[w] = [w]; } return o; }
export function any(ws: readonly string[]): Lists { const o: Lists = {}; for (const w of ws) { if (w in o) o[w]!.push(w); else o[w] = [w]; } return o; }
export function odd(w: string): Record<string, unknown> { const o: Record<string, unknown> = {}; o[w] = Object.prototype.toString; o[w + "a"] = () => 1; if (Object.hasOwn(o, w)) { const l = o[w] as string[]; l.length; } return o; }
export function above(o: Lists, k: string): string[] { return k in o ? o[k]! : []; }
export function gone(o: Lists, k: string, f: () => void): string[] { if (!Object.hasOwn(o, k)) return []; f(); return o[k]!; }
export function none(o: Partial<Lists>, k: string): string[] { return Object.hasOwn(o, k) ? o[k]! : []; }
type Asked = (k: string) => boolean;
export function theirs(o: Record<string, Asked>, k: string): Asked { return o.hasOwnProperty(k) ? o[k]! : (k) => true; }
export function wrong(o: Lists, k: string): number { return Object.hasOwn(o, k) ? (o[k] as unknown as number) : 0; }
export function kept(v: string[], k: string): number { const o: Record<string, any> = Object.create(null); o[k] = v; const n: number = o[k]; return n; }
// nobody calls: 9:145
