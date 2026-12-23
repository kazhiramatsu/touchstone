// no rule: 3:1, 5:11, 6:1
// The same where such code catches it.
import { promisify } from "node:util";
class A { a = 1; }
const P = Array.prototype;
promisify((() => { throw P; }) as any);
const x: A = ([] as any)[0];
console.log(x);
