// open: 8:7
// Where the things of a spread begin with whom `call` is called for, that may be a function of the library's: it gets a property there, and
// whoever asks any such function for the name may find it.
import { EventEmitter } from "node:events";
class A { a = 1; }
const most: any = EventEmitter.prototype.setMaxListeners, all: any = [EventEmitter.once, 5];
most.call(...all);
const x: A | undefined = (Array.prototype.push as any)._maxListeners; console.log(x);
