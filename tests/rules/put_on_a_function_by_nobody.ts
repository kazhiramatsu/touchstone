// open: 8:7
// But nobody does that whom nobody calls. Nor does a function of the program's that is called for something from outside, unless it is
// written there, and what stands under a name that the library has as well need not be the library's.
import { EventEmitter } from "node:events";
class A { a = 1; }
const most: any = EventEmitter.prototype.setMaxListeners, list: any = new Uint8Array(1), bytes: any = new Uint8Array(1), push: any = [].push;
const never = (): void => { push.held = 5; most.held = 5; most.call(list, 1); Reflect.apply(most, list, [1]); Reflect.apply(most, bytes, [1]); }, looks: any = function (this: any): any { return this.name; };
const x: A = (Array.prototype.push as any).held;
console.log(typeof never, looks.call(push), x);
