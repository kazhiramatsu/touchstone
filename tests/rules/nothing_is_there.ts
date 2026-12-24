// open: 10:7, 10:35, 10:63, 10:91, 14:7, 14:33, 14:68, 16:7, 18:7, 22:32, 22:76, 23:47, 24:43, 24:89
// What is compared with undefined or null is one of the two where that says yes, and may still be the other where it says no.
class A { a: string = "a"; }
class B { b: string = "b"; }
const held = new Map<string, any>([["a", new A()], ["b", new B()]]), show = (x: any): void => { console.log(x?.constructor.name ?? String(x)); };
const some = (k: string): any => held.get(k);
function tested1(x: any): any { if (x === undefined || x === null || x instanceof A) return x; return undefined; }
function tested2(x: any): any { if (x == null || x instanceof A) return x; throw new TypeError("no A"); }
function tested3(x: any): any { if (null !== x && x !== undefined && !(x instanceof A)) return null; return x; }
const a1: A = tested1(some("b")), a2: A = tested2(some("a")), a3: A = tested3(some("b")), a4: A = tested1(some("c"));
show(a1); show(a2); show(a3); show(a4);
// which of them it is nobody knows: `typeof` tells them apart, and these tests do not
function other(x: any): any { return x !== undefined ? x === null ? new B() : 1 : undefined; }
const b1: A = other(some("c")), b2: A = other(JSON.parse("null")), b3: A = other(some("a")); show(b1); show(b2); show(b3);
// where it says no everything else may be there
const c1: A = some("b") === undefined ? undefined : some("b"); show(c1);
function rest(x: any): any { if (x === null) return new A(); return x; }
const c2: A = rest(some("b")); show(c2);
// of a property the same, for as long as nothing is stored there
class S { e: any = some("b"); f: any; }
const s = new S(), t: any = s;
if (s.f === undefined) { const d1: A = s.f; show(d1); t.f = new B(); const d2: A = s.f; show(d2); }
if (s.e === null || s.e instanceof A) { const d3: A = s.e; show(d3); }
s.e = null; if (s.e == undefined) { const d4: A = s.e; show(d4); s.e = some("b"); const d5: A = s.e; show(d5); }
