// open: 5:133, 6:142, 6:159, 7:108, 8:106, 9:89
// What an object has under a name may be a proxy, which answers `instanceof` as it likes, and is a function or a list where what stands behind it is one.
// So the object is among those of which that is so.
class B { }
{ const p: any = new Proxy({}, { getPrototypeOf(): any { return B.prototype; } }), o: any = { b: p }; if (o.b instanceof B) { const n: number = o; void n; } }
{ const p: any = new Proxy({}, { getPrototypeOf(): any { return B.prototype; } }), o: any = { a: { b: p } }; if (o.a.b instanceof B) { const n: number = o.a, m: number = o; void n; void m; } }
{ const p: any = new Proxy(function () { }, {}), o: any = { b: p }; if (typeof o.b === "function") { const n: number = o; void n; } }
{ const p: any = new Proxy(function () { }, {}), o: any = { b: p }; if (typeof o.b !== "object") { const n: number = o; void n; } }
{ const p: any = new Proxy([1], {}), o: any = { b: p }; if (Array.isArray(o.b)) { const n: number = o; void n; } }
// (and not where it is none of them)
{ const p: any = new Proxy({}, {}), o: any = { b: p }; if (typeof o.b === "function" || Array.isArray(o.b)) { const n: number = o; void n; } }
export {};
