// no rule: 6:19, 7:19, 8:19, 10:19, 11:30, 13:5, 18:3, 21:30, 23:19, 24:19, 25:19
// What a class extends that may be null, or something that nobody knows: null can be extended, and is the same as undefined here.
const any = (x: any): any => x;
class A { a = "a"; }
const kept: any = { K: null }, below: any = Object.create({ K: null }), later: any = {}, got: any = { get K(): any { return null; } };
{ class D extends kept.K { static m = 1; } void D; }
{ class D extends below.K { static m = 1; } void D; }
{ class D extends got.K { static m = 1; } void D; }
Reflect.set(later, "K", null);
{ class D extends later.K { static m = 1; } void D; }
for (const C of [A, null]) { class D extends any(C) { } void D; }
// a circle that something else gets into
let V: any = A;
for (let i = 0; i < 2; i++) { const W: any = class C1 extends V { }; V = W; }
// a function whose `prototype` may be null
function F(this: any) { }
F.prototype = null;
{ class D extends any(F) { } void D; }
// what stands above a class is changed
function G(this: any) { }
{ class D extends any(G) { } Object.setPrototypeOf(D, A); }
// a class's or a function's double, and what comes from outside
{ class D extends any(A.bind(null)) { } void D; }
{ class D extends any(new Proxy(A, {})) { } void D; }
{ class D extends any(globalThis).nowhere { } void D; }
