// open: 6:9, 7:9, 14:9
// (nothing here but `new` says that functions make objects, and nothing else that anything gets another prototype)
class A { a = 1; }
class B { b = 2; }
function F(this: any) { this.k = new A(); }
{ const x: A = new (F as any)().k; console.log(x); }
{ const x: B = new (F as any)().k; console.log(x); }
// a primitive that it returns is not what `new` gives
function G(this: any) { return 5; }
{ const x: any = new (G as any)(); if (typeof x === "number") { const y: B = x as any; console.log(y); } }
// what every object has may stand on the prototype
function Has(this: any) { }
Has.prototype.hasOwnProperty = (): any => new A();
{ const x: B = new (Has as any)().hasOwnProperty("k"); console.log(x); }
// a timer keeps the function, with its `prototype`, which nobody can ask it for
setTimeout(function (this: any): void { console.log("later"); }, 0);
