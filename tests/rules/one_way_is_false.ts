// open: 11:21, 11:107, 12:20, 12:111, 13:22, 13:127, 20:50
// `a ? b : false` holds by way of `b` alone, and `a ? b : true` fails by way of `b` alone. It is the other one that tells nothing.
type Circle = { kind: "circle"; r: number };
type Text = { kind: "text"; of: string };
const isShape = (v: any): v is Circle | Text => (v?.kind === "circle" ? typeof v.r === "number" : v?.kind === "text" ? typeof v.of === "string" : false);
export const size = (v: unknown): number => { if (!isShape(v)) return 0; const n: number = v.kind === "circle" ? v.r : v.of.length; return n; };
export const one = (x: number | string, n: number): number => ((n > 0 ? typeof x === "number" : false) ? (x as number) : 0);
export const two = (x: number | string, n: number): number => { if (n > 0 ? typeof x === "string" : true) return 0; return x as number; };
export const three = (x: number | string | undefined): number => ((x === undefined ? false : typeof x === "number") ? (x as number) : 0);
export const four = (x: number | string, n: number): number => ((n > 0 ? false : typeof x === "number") ? (x as number) : 0);
export const five = (x: number | string, n: number): number => ((n > 0 ? typeof x === "number" : true) ? (x as number) : 0);
export const six = (x: number | string, n: number): number => ((n > 0 ? typeof x === "number" : false) ? 0 : (x as number));
export const seven = (x: number | string, n: number): number => { if (n > 0 ? typeof x === "string" : false) return 0; return x as number; };
class A { a = 1; }
class B { b = 2; }
const isA = (x: A | B, n: number): x is A => (n > 0 ? x instanceof A : false);
const isB = (x: A | B, n: number): x is B => (n > 0 ? x instanceof B : true);
for (const n of [0, 1]) for (const x of [new A(), new B()]) {
  if (isA(x, n)) { const a: number = x.a; console.log(a); }
  if (isB(x, n)) { const b: number | undefined = x.b; console.log(b); }
  if (!(n > 0 ? x instanceof A : true)) { const b: number = (x as B).b; console.log(b); }
}
size({ kind: "circle", r: 1 }); size({ kind: "text", of: "a" }); size(1);
for (const n of [0, 1]) for (const x of [1, "a"]) { one(x, n); two(x, n); three(x); four(x, n); five(x, n); six(x, n); seven(x, n); }
