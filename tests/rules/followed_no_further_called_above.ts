// open: 7:21, 9:7
// `super.m()` calls what the class above has.
let told: any = 1;
const p: any = new Proxy(function (): any { return 1; } as any, { apply(): any { told = "told"; return 1; } });
class A { }
(A.prototype as any).m = p;
class B extends A { m(): any { return (super.m as any)(); } }
new B().m();
const n: number = told;
console.log(n);
