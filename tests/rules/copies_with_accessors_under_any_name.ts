// open: 3:11, 4:11, 6:11, 6:27, 8:9, 9:9, 11:9
// Where an accessor has a name that is worked out, a copy may have it under any.
class A { a = 1; }
class B { b = 1; }
const twin = (x: any): any => Object.create(Object.getPrototypeOf(x), Object.getOwnPropertyDescriptors(x));
class P { v: A = new A(); get w(): B { return new B(); } }
const c = twin(new P());
{ const x: A = c.v; console.log(x); }
{ const x: A = c.w; console.log(x); }
const q = twin({ get [["dy", "n"].join("")](): B { return new B(); } });
{ const x: A = q.dyn; console.log(x); }
