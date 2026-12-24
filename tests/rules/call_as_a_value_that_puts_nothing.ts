// open: 5:89, 5:122
// Where nothing of the library's is handed over, or `call` is only asked for its type, what is called for something from outside is as any other.
import { EventEmitter } from "node:events";
class A { a = 1; }
const most: any = EventEmitter.prototype.setMaxListeners, emitter = new EventEmitter(), h = Function.prototype.call.bind(most);
h(emitter, 5); most.call(...([emitter, 5] as [any, any]));
const x: A = new A(); console.log(x, emitter.getMaxListeners());
