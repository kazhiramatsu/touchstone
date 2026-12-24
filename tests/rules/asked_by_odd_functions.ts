// open: 8:1, 8:65, 16:1, 16:66, 23:1, 24:1, 24:66, 31:1, 31:61, 38:1, 38:12, 38:71, 38:86
// Functions that test in odd shapes: a `return false` before the test, a `switch` without a `break` or with its `default`
// first, a loop that returns, and a spread argument before the one that is tested.
{
class A1 { a = 1; }
class B1 { b = 2; }
function isNotA(x: A1 | B1): boolean { if (x instanceof A1) return false; return x instanceof B1; }
function f(y: A1 | B1): B1 | undefined { if (!isNotA(y)) return y as B1; return undefined; }
console.log(f(new A1()), f(new B1()));
}
{
class A2 { kind: number = 1; }
class B2 { kind: number = 2; }
class C2 { kind: number = 3; }
function isA(x: A2 | B2 | C2): boolean { switch (x.kind) { case 3: return true; } return x instanceof A2; }
function f(z: A2 | B2 | C2): A2 | undefined { if (isA(z)) return z as A2; return undefined; }
console.log(f(new A2()), f(new B2()), f(new C2()));
}
{
class A3 { kind: number = 1; }
class B3 { kind: number = 2; }
class C3 { kind: number = 3; }
function isA(x: A3 | B3 | C3): boolean { switch (x.kind) { default: return true; case 1: return x instanceof A3; } }
function f(z: A3 | B3 | C3): A3 | undefined { if (isA(z)) return z as A3; return undefined; }
console.log(f(new A3()), f(new C3()));
}
{
class A4 { a = 1; }
class B4 { b = 2; }
function isA(x: A4 | B4): boolean { for (const _ of [1]) return true; return x instanceof A4; }
function f(z: A4 | B4): A4 | undefined { if (isA(z)) return z as A4; return undefined; }
console.log(f(new A4()), f(new B4()));
}
{
class A5 { a = 1; }
class B5 { b = 2; }
function second(p: unknown, q: unknown): boolean { return q instanceof A5; }
function f(xs: [unknown], y: A5 | B5): A5 | undefined { if (second(...xs, y)) return y as A5; return undefined; }
console.log(f([new A5(), new A5()] as any, new B5()));
}
