// open: 
// A function that is called by the name that the library has for it is no `call`, though the program has got hold of one.
import { EventEmitter } from "node:events";
class A { a = 1; }
const most: any = EventEmitter.prototype.setMaxListeners, emitter: any = new EventEmitter(), call: any = most.call, m = new Map([[1, Map]]);
const x: A = new A(); console.log(x, EventEmitter.prototype.getMaxListeners.call(emitter), typeof call, m.size);
