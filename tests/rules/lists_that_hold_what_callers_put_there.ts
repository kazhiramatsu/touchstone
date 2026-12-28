// open: 4:7, 6:1, 6:1, 7:1, 7:1, 9:1, 9:1, 9:41, 10:1, 10:1, 11:1, 11:1, 11:22
// as a library
// `Array.isArray` says nothing of what is in there, nor that it is another array than one that the module has made and given them.
const mine = [1, 2];
export function get(): unknown { return mine; }
export function texts(x: unknown): string[] { return Array.isArray(x) ? x : []; }
export function first(x: unknown): number { return Array.isArray(x) ? x[0] : 0; }
export function put(x: unknown): void { if (Array.isArray(x)) x.push("a"); }
export function took(): number { return mine[0] ?? 0; }
export function same(x: unknown): number { const y = x; if (Array.isArray(x)) { if (y === x) return 1; return "a" as any; } return 0; }
export function kept(x: string[]): string[] { return x; }
export function more(o: { items: unknown }): void { if (Array.isArray(o.items)) o.items.push(o.items.length); }
