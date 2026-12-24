// open: 4:11, 7:7, 7:19
// What a constructor of Node's puts on an object of the program's nobody here knows.
import { EventEmitter } from "node:events";
class A { a = 1; }
const o: any = { a: new A() };
EventEmitter.call(o);
const x: A = o.a, y: A = o._events;
console.log(typeof x, typeof y);
