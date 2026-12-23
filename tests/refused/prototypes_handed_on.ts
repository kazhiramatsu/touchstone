// no rule: 5:11, 6:1
// Who has one of the library's prototypes may put something there that every array finds, and code that nobody has read may do it unseen.
import { promisify } from "node:util";
class A { a = 1; }
const P = Array.prototype;
promisify(P as any); P.slice.call([]);
const x: A = ([] as any)[0];
console.log(x);
