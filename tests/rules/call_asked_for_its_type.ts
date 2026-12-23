// open: 
// Who asks only whether there is a `call` has not got it, and who reads other names of a function neither.
import { EventEmitter } from "node:events";
class A { a = 1; }
const most: any = EventEmitter.prototype.setMaxListeners, emitter: any = new EventEmitter(), m = new Map([[1, Map]]);
function f() { return 1; } const read = (o: any, k: string): any => o[k];
most.call(emitter, 5);
const x: A = new A(); console.log(x, typeof most.call, read(f, "name"), Object.keys(Object.getOwnPropertyDescriptors(f)).length, m.size);
