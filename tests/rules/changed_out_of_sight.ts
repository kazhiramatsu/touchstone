// open: 10:1, 18:7, 20:1, 28:1, 38:23, 39:13, 50:1, 63:1, 73:1, 73:77
// What may change a property between a test of it and the next read, where it is out of sight: an array's method that
// moves what is there, a key that is converted, a store by a key, a getter of a name that Lean cannot hold, a getter that
// calls whatever it is given later (in one function and in two), and a getter that a `switch` runs.
{
class A1 { a = 1; }
class B1 { b = 2; }
class S1 { list: (A1 | B1)[] = [new A1()]; }
const other = new B1();
function g(s: S1): A1 | undefined { if (s.list[0] instanceof A1) { s.list.unshift(other); return s.list[0] as any; } return undefined; }
console.log(g(new S1()));
}
{
class A2 { a = 1; }
class B2 { b = 2; }
class S2 { e: A2 | B2 = new A2(); }
const s = new S2(), other = new B2();
const key = { toString(): string { s.e = other; return "x"; } };
const bag: Record<string, number> = { x: 1 };
function f(t: S2): A2 | undefined { if (t.e instanceof A2) { console.log(bag[key as any]); return t.e; } return undefined; }
console.log(f(s));
}
{
class A3 { a = 1; }
class B3 { b = 2; }
class S3 { e: A3 | B3 = new A3(); }
const s = new S3(), other = new B3();
function f(t: S3, k: string): A3 | undefined { if (t.e instanceof A3) { (t as any)[k] = other; return t.e; } return undefined; }
console.log(f(s, "e"));
}
{
class A4 { a = 1; }
class B4 { b = 2; }
class S4 { e: A4 | B4 = new A4(); }
const s = new S4(), other = new B4();
let count = 0;
class P4 { get "\ud800"(): number { s.e = other; return 1; } }
class C4 extends P4 { m(t: S4): A4 | undefined { if (t.e instanceof A4) { count += super["\ud800"]; return t.e; } return undefined; } }
console.log(new C4().m(s), count);
}
{
class A5 { a = 1; }
class B5 { b = 2; }
class S5 { e: A5 | B5 = new A5(); }
const s = new S5(), other = new B5();
let hook = (): void => {}, count = 0;
class G5 { get g(): number { hook(); return 1; } }
const gg = new G5();
hook = () => { s.e = other; };
function f(t: S5): A5 | undefined { if (t.e instanceof A5) { count += gg.g; return t.e; } return undefined; }
console.log(f(s), count);
}
{
class A6 { a = 1; }
class B6 { b = 2; }
class S6 { e: A6 | B6 = new A6(); }
const s = new S6(), other = new B6();
let hook = (): void => {}, count = 0;
class G6 { get g(): number { hook(); return 1; } }
const gg = new G6();
hook = () => { s.e = other; };
function f(t: S6): A6 | undefined { if (t.e instanceof A6) { count += gg.g; return t.e; } return undefined; }
function h(t: S6): A6 | undefined { if (t.e instanceof A6) { count += gg.g; return t.e; } return undefined; }
console.log(h(s), count, f);
}
{
class A7 { kind: number = 1; }
class G7 { get kind(): number { s.e = other; return 1; } }
class B7 { kind: number = 2; }
class S7 { e: A7 | G7 | B7 = new G7(); }
const other = new B7();
const s = new S7();
function f(t: S7): A7 | G7 | undefined { switch (t.e.kind) { case 1: return t.e as A7 | G7; } return undefined; }
console.log(f(s));
}
