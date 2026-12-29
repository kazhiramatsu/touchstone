// open: 5:1, 5:1, 5:22, 5:46, 5:53, 5:71, 5:76, 6:1, 6:1, 6:23, 6:47, 6:47, 6:73, 6:78, 7:1, 7:1, 7:21, 7:47, 7:47, 7:72, 7:77, 8:1, 8:1, 8:25, 8:67, 8:67, 8:103, 8:108, 9:1, 9:1, 9:27, 9:51, 9:95, 9:100, 10:1, 10:1, 10:1, 10:1, 10:1, 10:1, 10:25, 10:59, 10:59, 10:132, 10:137, 11:1, 11:1, 11:25, 11:83, 11:101, 11:101, 11:129, 11:134, 12:1, 12:1, 12:24, 12:65, 12:87, 12:87, 12:124, 12:129, 14:1, 14:1, 14:23, 14:59, 14:59, 14:75, 15:1, 15:1, 15:21, 15:51, 15:51, 15:51, 15:73, 15:74, 16:15, 16:54, 16:69, 16:69, 16:69, 17:1, 17:1, 17:24, 17:115
// as a library
// After what is done here to a list of somebody else's nothing stands in it where its type says that something does. Who hands it over
// leaves no hole in it: the module has to be asked where it does so.
export function gone(xs: string[]): string { delete xs[0]; for (const x of xs) return x; return ""; }
export function grown(xs: number[]): number { xs.length = 2; for (const x of xs) return x; return 0; }
export function far(xs: boolean[]): boolean { xs[2] = true; for (const x of xs) return x; return false; }
export function spelled(xs: WeakSet<object>[]): WeakSet<object> { xs["1"] = new WeakSet(); for (const x of xs) return x; return new WeakSet(); }
export function reflected(xs: bigint[]): bigint { Reflect.deleteProperty(xs, "0"); for (const x of xs) return x; return 0n; }
export function defined(xs: Set<string>[]): Set<string> { Object.defineProperty(xs, "1", { value: new Set<string>() }); for (const x of xs) return x; return new Set(); }
export function between(xs: RegExp[], n: number, g: () => void): RegExp { if (n < xs.length) { g(); xs.length = n; } for (const x of xs) return x; return /a/; }
export function within(xs: Error[], g: () => void): Error { if (xs.length > 1) { g(); xs[1] = new Error("a"); } for (const x of xs) return x; return new Error("b"); }
// (a tuple has as many as its type names, though it has the methods that take one out)
export function taken(t: [symbol, ...symbol[]]): symbol { t.pop(); return t[0]; }
export function cut(t: [Date, ...Date[]]): Date { t.splice(0, 1); const [x] = t; return x; }
function less(xs: Map<string, string>[]): void { if (xs.length > 0) xs.length--; }
export function handed(t: [Map<string, string>, ...Map<string, string>[]]): Map<string, string> { less(t); return t[0]; }
const p = [/a/, /b/], q = [new Error("c"), new Error("d")];
console.log(spelled([]), defined([]), between(p, 1, () => { p.length = 0; }), within(q, () => { q.length = 0; }), handed([new Map()]));
console.log(gone(["a", "b"]), grown([]), far([]), reflected([1n, 2n]), taken([Symbol.iterator]), cut([new Date(0)]));
