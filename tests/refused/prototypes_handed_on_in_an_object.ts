// no rule: 5:11, 6:1
// The same where such code finds it in what it is given.
import { promisify } from "node:util";
class A { a = 1; }
const P = Array.prototype;
promisify({ in: { it: P } } as any);
const x: A = ([] as any)[0];
console.log(x);
