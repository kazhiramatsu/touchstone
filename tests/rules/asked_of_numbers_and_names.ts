// open: 6:1, 11:1, 16:1, 21:1, 28:30
// A number compared with another variable, masked with two bits, a bit compared with what it can never be and one that is
// not set; and `process.argv`, which is one array however often it is named.
{
class A1 { a = "a"; } class B1 { b = "b"; }
function pick(k: string, j: string): A1 { if (k === j) return new B1() as any; return new A1(); }
console.log(pick("x", "x"));
}
{
class A2 { a = "a"; } class B2 { b = "b"; }
function pick(k: number): A2 { if ((k & 3) !== 0) return new B2() as any; return new A2(); }
console.log(pick(1));
}
{
class A3 { a = "a"; } class B3 { b = "b"; }
function pick(k: number): A3 { if ((k & 4) === 1) { return new A3(); } else { return new B3() as any; } }
console.log(pick(4));
}
{
class A4 { a = "a"; } class B4 { b = "b"; }
function pick(k: number): A4 { if ((k & 4) !== 4) return new B4() as any; return new A4(); }
console.log(pick(0));
}
{
class A5 { a = "a"; } class C5 { c = "c"; } class B5 { c: any = new C5(); }
const all: any[] = process.argv; all.push(new B5());
const y: any = process.argv[process.argv.length - 1];
if (y instanceof B5) { const x: A5 = y.c; console.log(x); }
}
