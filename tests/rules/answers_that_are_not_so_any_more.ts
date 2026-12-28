// open: 5:94, 6:97, 7:118, 8:89, 9:91, 10:1, 10:102, 10:103, 11:121, 12:122, 13:109, 14:1, 14:108, 15:1, 15:93, 15:94, 17:1, 17:119, 17:120, 19:34, 19:84, 19:96, 19:97, 23:195, 25:102, 26:102
// What a constant says was so when it was asked. Here it is not so any more where the constant is.
type P = { p: string | undefined };
const say = (f: () => unknown): void => { try { console.log(f()); } catch { console.log("thrown"); } };
function stored(o: P): number { const has = o.p !== undefined; o.p = undefined; return has ? o.p!.length : 0; }
function called(o: P, f: () => void): number { const has = o.p !== undefined; f(); return has ? o.p!.length : 0; }
function round(o: P): number { const has = o.p !== undefined; let n = 0; for (let i = 0; i < 2; i++) { if (has) n += o.p!.length; o.p = undefined; } return n; }
function later(o: P): () => number { const has = o.p !== undefined; return () => (has ? o.p!.length : 0); }
function another(o: P, q: P): number { const has = o.p !== undefined; o = q; return has ? o.p!.length : 0; }
function assigned(x: string | number): number { const is = typeof x === "string"; x = 1; return is ? (x as unknown as string).length : 0; }
function name(m: Record<string, string>, k: string): number { const has = Object.hasOwn(m, k); k = "none"; return has ? m[k]!.length : 0; }
function gone(m: Record<string, string>, k: string): number { const has = Object.hasOwn(m, k); delete m[k]; return has ? m[k]!.length : 0; }
function taken(m: Map<string, string>, k: string): number { const has = m.has(k); m.delete(k); return has ? m.get(k)!.length : 0; }
function hoisted(): undefined { const no = x === undefined; var x: string | undefined = "ab"; return no ? (x as undefined) : undefined; }
function no(x: string | number): number { const is = typeof x === "string"; return is ? 0 : (x as string).length; }
let from: string | number = Math.max(1, 2) > 1 ? "ab" : 1;
function outer(): number { const is = typeof from === "string"; const f = (): void => { from = 1; }; f(); return is ? (from as string).length : 0; }
const all: (() => number)[] = [];
for (const y of ["ab", 7]) { var z = y; const is = typeof z === "string"; all.push(() => (is ? (z as string).length : 0)); }
const one: P = { p: "s" }, two: P = { p: "s" }, f = later(two);
two.p = undefined;
say(() => stored({ p: "s" })); say(() => called(one, () => { one.p = undefined; })); say(() => round({ p: "s" })); say(f); say(() => another({ p: "s" }, { p: undefined }));
say(() => assigned("s")); say(() => name({ a: "s" }, "a")); say(() => gone({ a: "s" }, "a")); say(() => taken(new Map([["a", "s"]]), "a")); say(hoisted); say(() => no(1)); say(outer); say(() => all[0]!());
type D = { d: P };
function under(o: D): number { const has = o.d.p !== undefined; o.d = { p: undefined }; return has ? o.d.p!.length : 0; }
function inside(o: D, d: P): number { const has = o.d.p !== undefined; d.p = undefined; return has ? o.d.p!.length : 0; }
say(() => under({ d: { p: "s" } })); const d: P = { p: "s" }; say(() => inside({ d }, d));
export {};
