// open: 9:29, 15:10, 17:45, 21:58, 21:67, 21:76, 21:85, 21:102, 21:121
// An enum is an object: a number's member stands under the number too, and whoever has the object may store there.
// in part: 9:19, 9:39, 9:77
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; }
let out = "";
const say = (v: unknown): void => { out += String(v) + " "; };
enum Kind { p, q = 4, r = "w" }
const by: any = { p: new A(), q: new B(), w: new C() };
{ const x: A = by[Kind[0]], y: A = by[Kind[4]], z: C = by[Kind.r], n: any = Kind["7" as any]; say(x.a); say((y as any).b); say(z.c); say(n); }
// one that is only looked into: its members are what is written
enum Whole { x = 1, y }
class P { constructor(readonly kind: any) { } } class Px extends P { px = "x"; } class Py extends P { py = "y"; }
function tell(p: P): string {
  if (p.kind === Whole.x) return (p as Px).px;
  return Whole[p.kind] === "y" && "y" in Whole ? (p as Py).py : "-";
}
new Px(1); new Py(Whole.y); say(Object.keys(Whole)); for (const k in Whole) say(k);
{ const p = new Py(2); say(tell(p)); say(tell(new Px(1))); }
// a second declaration adds to the first, and names its members
enum Two { a = 1 } enum Two { b = a + 1, c = Two.a }
{ const o: any = { a: new A(), b: new B(), c: new C() }, x: B = o[Two[2]], y: A = o[Two["c"] === 1 ? Two[1] : "b"]; say(x.b); say((y as any).c); say(Object.keys(Two)); }
console.log(out);
