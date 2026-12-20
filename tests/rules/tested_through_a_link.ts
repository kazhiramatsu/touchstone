// open: 8:1, 15:1, 21:1, 21:116
// What a test of `x?.k` says where x may be undefined, compared with a constant or masked, and a default value inside a
// nested pattern.
{
class B1 { b = 1; }
class C1 { c = 2; }
const table: { [k: string]: B1 | C1 } = { abc: new B1(), undefined: new C1() };
function f(x: string | undefined): B1 | undefined { if (x?.length !== 3) return table[x as any] as any; return undefined; }
console.log(f(undefined), f("abc"));
}
{
class B2 { b = 1; }
class C2 { c = 2; }
const table: { [k: string]: B2 | C2 } = { ab: new B2(), undefined: new C2() };
function f(x: string | undefined): B2 | undefined { if (!((x as any)?.length & 4)) return table[x as any] as any; return undefined; }
console.log(f(undefined), f("ab"), f("abcd"));
}
{
class A3 { kind: number = 1; }
class B3 { kind: number = 2; }
function f(x: { a?: A3 | B3 }, t: A3 | B3): A3 | undefined { const { a: { kind } = t } = x; if (kind === 1) return t as A3; return undefined; }
console.log(f({ a: new A3() }, new B3()));
}
