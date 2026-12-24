// open: 7:64, 8:55, 9:1, 9:1, 10:55, 11:64, 13:67
// Whether something is an instance of a function hangs on what stands under its `prototype` when it is asked: any object may be
// one, and what is no object is none.
class A { a = 1; }
class B { b = 2; }
function F(this: any) { }
{ const x: any = new (F as any)(); if (x instanceof F) { const y: B = x as any; console.log(y); } }
{ const x: any = new A(); if (x instanceof F) { const y: B = x as any; console.log(y); } }
F.prototype = A.prototype;
{ const x: any = new A(); if (x instanceof F) { const y: B = x as any; console.log(y); } }
{ const x: any = new (F as any)(); if (x instanceof A) { const y: B = x as any; console.log(y); } }
for (const x of [5, "k", undefined, null, true, 5n] as any[]) if (x instanceof F) { const y: B = x as any; console.log(y); }
{ const x: any = JSON.parse("[]"); if (!(x instanceof F)) { const y: B = x; console.log(y); } }
