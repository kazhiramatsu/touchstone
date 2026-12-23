// open: 7:6
// Nor does the program have to put it there itself: this function of the library's gives its `this` something under a name.
import { EventEmitter } from "node:events";
class A { a = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
EventEmitter.prototype.on.call(Array.prototype.push as any, "x", (): void => { });
used((Array.prototype.push as any)._events);
