// open: 5:37, 5:41, 5:84, 5:106
// A cast that a prototype gets through is a test for the rest all the same: no B is behind it.
class A { a = 1; }
class B { b = 1; }
function pass(x: any): void { const y = x as A, w: any = y; if (w.b === 1) { const z: A = w; console.log(z.a); } }
pass(Object.create(A.prototype)); try { pass(new B()); } catch (e) { console.log(e instanceof TypeError); }
// tested: ; open: 5:37, 5:41
