// no rule: 4:1, 7:1
// Code from outside may call whatever it gets hold of with all that it has. It is not taken to give anything another prototype or to
// put a name on an array: so what the library has for that may not get there.
class A { a = 1; }
class B { b = 2; }
const o: any = new A(), call: any = (() => 1).call;
call.call(Object.setPrototypeOf, Object, o, B.prototype);
const x: A = o; console.log(x);
