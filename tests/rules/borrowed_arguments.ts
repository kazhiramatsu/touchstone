// open: 12:7, 13:7, 14:7, 15:7
// Even one without a name is an argument. An arrow still sees it.
class A { a = 1; }
class B { b = 2; }
function named(x: any) {
  const read = () => Array.prototype.slice.call(arguments);
  return read()[0];
}
const slice = Array.prototype.slice;
function extra(x: any) { return slice.apply(arguments, [1])[0]; }
function rest(...xs: any[]) { return Reflect.apply(slice, arguments, [0])[0]; }
const first: A = named(new B());
const next: A = (extra as any)(new A(), new B());
const more: A = rest(new B());
const last: A = (function () { return slice.bind(arguments)(); } as any)(new B())[0];
console.log(first, next, more, last);
