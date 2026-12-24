// open: 8:52, 8:62, 8:72, 9:59, 9:73, 10:53, 10:164, 10:174, 11:36, 11:62, 11:63, 11:122, 11:148, 11:149, 11:216, 11:242, 11:243, 12:153, 12:176, 13:76, 13:97, 13:121, 14:56, 14:121, 14:131, 14:156, 16:15, 16:103, 16:169, 16:181, 17:149, 17:149, 18:58, 18:172
// `f(a, ...xs, b)`: what is in front of a spread goes to its parameter, the elements of an array behind it to theirs, and
// where what follows goes nobody knows. What is no array is iterated.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), o: any = { k: a, l: a }; let out = "";
const see = (...xs: any[]): void => { for (const x of xs) out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
function s1(x: any, y: any, z?: any): void { const u: A = x, v: A = y, w: A = z; see(u, v, w); } s1(...([a, b] as [any, any]));
function s2(x: any, ...ys: any[]): void { const u: A = x, v: A = ys[0], w: A = ys[1]; see(u, v, w); } s2(a, ...[a, b]);
function s3(x: any, y: any): void { const u: A = x, v: A = y; see(u, v); } s3(a, ...([b] as [any])); function s4(x: any, y?: any, z?: any): void { const u: A = x, v: A = y, w: A = z; see(u, v, w); } s4(a, ...([a] as any[]), b);
function s5(x?: any): void { const u: A = x; see(u); } s5(...("xy" as any as [any])); function s6(x?: any): void { const u: A = x; see(u); } s6(...(new Set([b]) as any as [any])); function s7(x?: any): void { const u: A = x; see(u); } s7(...(new Set([a]) as any as [any]));
class P { v: any; constructor(n: any, v: any) { this.v = v; } } class Q extends P { constructor(...xs: any[]) { super(...(xs as [any, any])); } } const v8: A = new Q(1, b).v, w8: A = new P(...([b, a] as [any, any])).v; see(v8, w8);
class M { m(...xs: any[]): any { return xs[0]; } } const m: any = new M(), v9: A = m.m(...[b]), w9: A = m["m"](...[a]), x9: A = m.m?.(...[a, b]); see(v9, w9, x9);
{ const xs: any[] = []; xs.push(...[a], ...[b]); const x: A = xs[0]; see(x); xs.splice(0, 1, ...[a]); const ys: any[] = [].concat(...([[a], a] as any[])), y: A = ys[1]; see(y); }
// the library's functions take them one by one, and turn them into numbers and texts as they do others
void Math.max(...([{ valueOf(): any { o.k = b; return 1; } }] as any[])); void String.fromCharCode(1, ...([{ valueOf(): any { o.l = b; return 1; } }] as any[])); const k: A = o.k, l: A = o.l; see(k, l);
console.log("", ...[a, 1]); console.log(...(["x", 1] as [string, any])); { const e: any = new Error(...(["e"] as [string])), s: string = "a".concat(...["b", "c"]); see(e.message === "e", s); }
{ const made: any = new Map(...([[["k", b]]] as [any])), x: A = made.get("k"); see(x); } { const none: any = undefined; none?.(...[b]); const f: any = (x: any): any => x, x: A = f?.(...[b]); see(x); }
console.log("", out);
