// open: 9:42, 9:52, 10:47, 10:57, 12:52, 13:50, 14:58, 15:50, 16:54, 16:64, 17:54, 17:73, 18:47, 18:57, 21:85, 22:95, 23:75, 24:102, 25:88, 26:83, 27:143
// `new URL(x)`, `url.hash = x` and `params.append(k, x)` make a text of x, and that runs what the program has for it. What an address gives is
// something else when a part of it has been given anew, or what is searched for in it.
class A { a = 1; }
class B { b = 2; }
class H { p: any = new A(); }
const h = new H(), reset = (): void => { h.p = new A(); }, log = (x: unknown): void => { console.log(x); };
const o: any = { toString(): string { h.p = new B(); return "https://a/"; } }, k = "hash" as string;
reset(); if (h.p instanceof A) { new URL(o); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { new URL("a", o); const x: A = h.p; log(x instanceof A); }
const u: any = new URL("a:b"), v = new URL("https://a/?a=b&a=#x"), s: any = new URLSearchParams("a");
reset(); if (h.p instanceof A) { u.hash = o; const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { u[k] = o; const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { s.append("a", o); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { s.get(o); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { new URLSearchParams(o); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { new URLSearchParams([["a", o]]); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { URL.canParse(o); const x: A = h.p; log(x instanceof A); }
reset(); if (h.p instanceof A) { u.port = 1; v.hash = "y"; v.searchParams.set("a", "c"); s.sort(); const x: A = h.p; log(x instanceof A); }
const cut = (x: URL): void => { x.search = ""; };
v.href = "https://a/?a=b&a=#x"; if (v.hash === "#x") { v.href = "https://a/"; const x: "#x" = v.hash as any; log(x); }
v.href = "https://a/?a=b&a="; if (v.search === "?a=b&a=") { v.searchParams.delete("a"); const x: "?a=b&a=" = v.search as any; log(x); }
v.href = "https://a/?a=b&a="; if (v.search === "?a=b&a=") { cut(v); const x: "?a=b&a=" = v.search as any; log(x); }
v.href = "https://a/?a=b&a="; if (v.search === "?a=b&a=") { Object.assign(v, { href: "a:b" }); const x: "?a=b&a=" = v.search as any; log(x); }
v.href = "https://a/?a=b&a="; if (v.search === "?a=b&a=") { (v as any)[k] = "z"; const x: "?a=b&a=" = v.search as any; log(x); }
const l = new URLSearchParams("a"); if (l.size === 1) { l.append("a", "b"); const x: 1 = l.size as any; log(x); }
const y = new URL("https://a/?b=c"), q = y.searchParams; if (y.search === "?b=c") { URLSearchParams.prototype.append.call(q, "a", "b"); const x: "?b=c" = y.search as any; console.log(x); }
// (an object of the program's own has its parts for itself)
class Parts { host = String("a"); href = "b"; } const w = new Parts(); if (w.host === "a") { w.href = "c"; const x: "a" = w.host as any; log(x); }
export {};
