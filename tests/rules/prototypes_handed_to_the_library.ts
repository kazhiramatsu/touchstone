// open: 8:7
// A function of the library's that has no rule may put something on a class's prototype that it is given, as code from outside may:
// this one makes its `this` something that others listen to.
import { EventEmitter } from "node:events";
class A { a = 1; }
class C { }
EventEmitter.call(C.prototype as any);
const x: A = (new C() as any)._events; console.log(typeof x);
