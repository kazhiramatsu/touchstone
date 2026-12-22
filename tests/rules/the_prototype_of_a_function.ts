// open: 8:9, 9:9, 10:46, 11:9
// (nothing here but the name says that functions have a `prototype`)
class A { a = 1; }
class B { b = 2; }
function f(): void { }
const p: any = f.prototype;
p.k = new A();
{ const x: B = f.prototype.k; console.log(x); }
{ const x: B = Object.create(p).k; console.log(x); }
{ const { prototype: { k } }: any = f; const x: B = k; console.log(x); }
{ const x: B = p.constructor; console.log(x === f as any, f.prototype === p); }
