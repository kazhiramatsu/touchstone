// open: 10:13, 10:14, 18:13, 18:14, 26:13, 26:14, 34:13, 34:14
// tested: 10:14, 18:14, 26:14, 34:14; without: 10:14, 18:14, 26:14, 34:14
// A class whose name is given something else by `^=`, `++`, `--` or `for..of` has no test written for its cast.
{
class A1 { a = 1; }
class B1 { b = 2; }
function pick(flag: boolean): unknown { return flag ? new A1() : new B1(); }
const orig = pick([true, false][Math.random() < 0 ? 1 : 0]!);
(A1 as any) ^= 1;
console.log((orig as A1).a);
}
{
class A2 { a = 1; }
class B2 { b = 2; }
function pick(flag: boolean): unknown { return flag ? new A2() : new B2(); }
const orig = pick([true, false][Math.random() < 0 ? 1 : 0]!);
(A2 as any)++;
console.log((orig as A2).a);
}
{
class A3 { a = 1; }
class B3 { b = 2; }
function pick(flag: boolean): unknown { return flag ? new A3() : new B3(); }
const orig = pick([true, false][Math.random() < 0 ? 1 : 0]!);
(A3 as any)--;
console.log((orig as A3).a);
}
{
class A4 { a = 1; }
class B4 { b = 2; }
function pick(flag: boolean): unknown { return flag ? new A4() : new B4(); }
const orig = pick([true, false][Math.random() < 0 ? 1 : 0]!);
for ((A4 as any) of [0]);
console.log((orig as A4).a);
}
