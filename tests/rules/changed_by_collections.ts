// open: 10:46, 18:42, 24:12, 26:42, 33:42, 137:5
// What a call of a method of the library's collections may change: an iterator whose `next` the program replaced, a class
// below `Map` with a `get` of its own, the `next` of a class of the program's, and that of an iterator helper, which calls
// its function.
{
class A1 { a = "a"; } class B1 { b = "b"; }
class S1 { e: A1 | B1 = new A1(); }
const s = new S1(), m = new Map<number, number>([[1, 1]]), it: any = m.keys();
it.next = () => { s.e = new B1(); return { done: true, value: undefined }; };
if (s.e instanceof A1) { it.toArray(); const x: A1 = s.e; console.log(x); }
}
{
class A2 { a = "a"; } class B2 { b = "b"; }
class S2 { e: A2 | B2 = new A2(); }
const s = new S2();
class Own2 extends Map<number, number> { get(_k: number): number { s.e = new B2(); return 1; } }
const m = new Own2();
if (s.e instanceof A2) { m.get(1); const x: A2 = s.e; console.log(x); }
}
{
class A3 { a = "a"; } class B3 { b = "b"; }
class S3 { e: A3 | B3 = new A3(); }
const s = new S3(), m = new Map<number, number>();
class Q3 { next(): number { s.e = new B3(); return m.size; } }
const q = new Q3();
if (s.e instanceof A3) { q.next(); const x: A3 = s.e; console.log(x); }
}
{
class A4 { a = "a"; } class B4 { b = "b"; }
class S4 { e: A4 | B4 = new A4(); }
const s = new S4();
const h = [1, 2].values().map((n) => { s.e = new B4(); return n; });
if (s.e instanceof A4) { h.next(); const x: A4 = s.e; console.log(x); }
}
