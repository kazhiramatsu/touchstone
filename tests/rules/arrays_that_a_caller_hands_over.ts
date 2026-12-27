// open: 6:52, 6:67, 8:1, 8:1, 8:83, 8:204, 9:1, 9:1, 9:57, 9:71
// as a library
// An array that keeps to its type has the library's methods, and what these call a function with is what stands in it.
export function whole(xs: readonly bigint[]): bigint { return xs.map((x) => x * 2n).filter((x) => x > 1n).reduce((s, x) => s + x, 0n); }
export function found(xs: string[]): number { xs.sort((a, b) => a.length - b.length); xs.push("s"); const f = (s: string): boolean => s.length > 1; return (xs.find(f) ?? "").length + (xs.some(f) ? 1 : xs.findIndex(f)); }
export function gone(xs: string[]): string { const last: string = xs.pop() as string; return last + xs.slice(1).concat("a").join(); }
export function each(xs: readonly string[]): number { let n = 0; xs.forEach((x, i) => { n += x.length + i; }); for (const [i, x] of xs.entries()) n += i * x.length; return n; }
export function either(xs: readonly string[] | Map<string, number>): number { let n = 0; if (Array.isArray(xs)) xs.forEach((x: string) => { n += x.length; }); else xs.forEach((v: any, k: any) => { const w: number = v; n += w; }); return n; }
export function loose(xs: any): string { return xs.map((x: string) => x.length); }
console.log(whole([1n, 2n]), found(["a", "bc"]), gone(["x"]), each(["p"]), either(["q"]), either(new Map([["r", 2]])), loose(["t"]));
