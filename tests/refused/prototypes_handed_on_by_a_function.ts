// no rule: 5:11, 6:1
// The same where such code is given it back by a function that it calls.
import { promisify } from "node:util";
class A { a = 1; }
const P = Array.prototype;
promisify((() => P) as any);
const x: A = ([] as any)[0];
console.log(x);
