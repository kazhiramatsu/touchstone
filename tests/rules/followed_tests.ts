// open: 7:41, 8:56, 9:51, 10:60, 12:72, 13:76, 15:55, 16:55, 17:63, 18:58, 20:60, 22:58, 23:56, 25:95, 30:53, 32:53, 35:42, 38:45
// A trap runs where the proxy is read, stored into or asked, so what a test before it has found need not hold behind it. (Where nothing of the kind
// comes between them, it does.)
let s: any = 1;
const told = (): any => { s = "told"; return true; };
const p: any = new Proxy({ a: 1, me() { return 1; } } as any, { get(t: any, k: any): any { told(); return t[k]; } });
if (typeof s === "number") { p.a; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { p["a" + ""]; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { p.me(); const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { const { a } = p; const n: number = s; console.log(n, a); }
const text: any = new Proxy({} as any, { get(): any { told(); return undefined; } });
s = 1; if (typeof s === "number") { try { `${text}`; } catch { } const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { try { [text].join(); } catch { } const n: number = s; console.log(n); }
const has: any = new Proxy({} as any, { has: told }), sets: any = new Proxy({} as any, { set: told }), less: any = new Proxy({} as any, { deleteProperty: told }), up: any = new Proxy({} as any, { getPrototypeOf() { told(); return null; } });
s = 1; if (typeof s === "number") { "a" in has; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { sets.a = 1; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { sets["a" + ""] = 1; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { delete less.a; const n: number = s; console.log(n); }
class A { a = 1; }
s = 1; if (typeof s === "number") { up instanceof A; const n: number = s; console.log(n); }
const defines: any = new Proxy({ a: 1 } as any, { defineProperty: told }), looks: any = new Proxy({ a: 1 } as any, { getOwnPropertyDescriptor(t: any, k: any): any { told(); return Reflect.getOwnPropertyDescriptor(t, k); } });
s = 1; if (typeof s === "number") { defines.a = 1; const n: number = s; console.log(n); }
s = 1; if (typeof s === "number") { looks.a = 1; const n: number = s; console.log(n); }
const then: any = new Proxy({} as any, { get(_t: any, k: any): any { if (k === "then") told(); return undefined; } });
const go = async (): Promise<void> => { s = 1; if (typeof s === "number") { await then; const n: number = s; console.log(n); } };
void go();

// what a test has found out about the proxy itself, or about what it stands for
const t: { a: number | string } = { a: 1 }, plain = new Proxy(t, {});
if (typeof t.a === "number") { plain.a = "s"; const n: number = t.a; console.log(n); }
t.a = 1;
if (typeof plain.a === "number") { t.a = "s"; const n: number = plain.a as any; console.log(n); }
let turn = 0;
const turns: any = new Proxy({ a: 1 } as any, { get(): any { return turn++ ? "s" : 1; } });
if (typeof turns.a === "number") { const n: number = turns.a; console.log(n); }
turn = 0;
const holder: any = { p: turns };
if (typeof holder.p.a === "number") { const n: number = holder.p.a; console.log(n); }
// (this one keeps still)
let still: any = 1;
const quiet: any = new Proxy({ a: 1 } as any, { get(t: any, k: any): any { return t[k]; } });
if (typeof still === "number") { quiet.a; quiet.a = 2; const n: number = still; console.log(n); }
const kinds: any = new Proxy({} as any, { get: (): any => "x" });
if (kinds.kind === "x") console.log([kinds].length);
