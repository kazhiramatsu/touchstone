// open: 7:9, 7:52, 8:9, 12:9, 21:9, 24:9
// In a function that `new` has called, `new.target` is the function, and undefined in one that has been called without it. An arrow
// function has that of the one around it.
class A { a = 1; }
class B { b = 2; }
function F(this: any, a: any): any { if (!new.target) return new (F as any)(a); this.a = a; }
{ const x: A = F.call(undefined, new A()).a; const y: B = new (F as any)(new B()).a; console.log(x, y); }
{ const x: B = F.call(undefined, new A()).a; console.log(x); }
let last: any = new B();
function G(this: any) { const f = (): any => new.target; last = f(); }
new (G as any)();
{ const x: B = last; console.log(x === G as any); }
(G as any)();
console.log(last);
// a method, an accessor and an async function are never called by `new`, and what is in them says so
const o = { m(): any { return new.target; }, get g(): any { return new.target; } };
console.log(o.m(), o.g, (async (): Promise<any> => 1)() instanceof Promise);
function H(this: any) { last = new (new.target as any).Kind(); }
(H as any).Kind = A;
new (H as any)();
{ const x: B = last; console.log(x); }
function I(this: any) { return Object.create((new.target as any).prototype); }
I.prototype.k = new A();
{ const x: B = new (I as any)().k; console.log(x); }
