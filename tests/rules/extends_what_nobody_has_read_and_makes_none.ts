// open: 6:19, 6:56
// (such a class and its prototype have what is above them though no instance is ever made)
import { EventEmitter } from "node:events";
class A { a = "a"; }
class T extends EventEmitter { }
const c: any = T, x: A = c.once, p: any = T.prototype, y: A = p.emit;
console.log(typeof x, typeof y);
