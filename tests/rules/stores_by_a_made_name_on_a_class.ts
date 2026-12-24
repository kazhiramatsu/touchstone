// open: 5:11, 8:7, 8:20, 8:35, 8:61, 11:7, 13:68, 15:7, 18:7
// A class may be given anything under a name that is made as the program runs, but for its prototype; and an instance may have
// anything there that it was given.
class A { a: any = "a"; static s: any = 5; static m(): any { return new A(); } }
class B { b = "b"; }
const keys: string[] = ["s"], x: any = new A(), y: any = new B();
(A as any)[keys.join()] = y;
const s1: A = A.s, s2: A = A.m(), s3: A = (A as any).other, p: A = Object.create(A.prototype);
console.log(s1, s2, s3, p instanceof A);
x.a = (): any => y;
const c: A = x[["a"].join()]();
console.log(c);
const groups: any = (Map as any).groupBy([y], (v: any): any => v), g: A = groups.get(y)[0];
console.log(g);
const copy: A = structuredClone(new B()) as any;
let failed: any = new A();
try { structuredClone(x, { transfer: [y] }); } catch (e) { failed = e; }
const h: A = failed;
console.log(copy, h instanceof Error, h instanceof A);
