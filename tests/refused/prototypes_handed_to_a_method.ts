// no rule: 3:1, 5:16, 6:1
// No code from outside is here but the library's own. A method of it that nobody knows by its name may still put something on what it is given.
class A { a = 1; }
class B { b = 1; }
const P: any = Array.prototype, name = "pu" + String("sh"), push: any = ([] as any)[name];
push.call.call(push, P, new B());
const x: A = ([] as any)[0];
console.log(x);
