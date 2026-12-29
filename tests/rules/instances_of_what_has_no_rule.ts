// open: 7:31, 8:34, 9:34, 10:26, 11:34, 12:77, 13:66
// Nothing that the program makes is an instance of one of the library's classes that have no rule here, but what inherits from one that came from
// there. What comes from outside may be one, or none.
class Mine { m = 1; }
let from: any = new AbortController(), text: any = new String("x");
const o: any = { __proto__: from }, r: any = Object.create(text), m: any = new Mine();
if (o instanceof URL) { const x: string = o as any; console.log(typeof x); }
if (r instanceof String) { const x: string = r as any; console.log(typeof x); }
if (m instanceof String) { const x: string = m as any; console.log(typeof x); } else { const y: Mine = m; console.log(y.m); }
class S extends String { s = 1; } const s: any = new S("a");
if (s instanceof String) { const x: string = s as any; console.log(typeof x); }
function f(v: unknown): void { if (!(v instanceof AbortController)) { const w: string = v as any; console.log(typeof w); } } f(from); f("a");
function g1(v: unknown): void { if (v instanceof String) { const x: string = v as any; console.log(x); } }
function g2(v: unknown): void { if (v instanceof BigInt) { const x: string = v as any; console.log(x); } }
function g3(v: unknown): void { if (typeof BigInt !== "undefined" && v instanceof BigInt) { const x: string = v as any; console.log(x); } }
function g4(v: unknown): void { if (v instanceof URL) { const x: string = v as any; console.log(x); } }
function g5(v: unknown): void { if (v instanceof RegExp) { const x: string = v as any; console.log(x); } }
for (const g of [g1, g2, g3, g4, g5]) { g(new Mine()); g([1]); g({ a: 1 }); g(3); }
