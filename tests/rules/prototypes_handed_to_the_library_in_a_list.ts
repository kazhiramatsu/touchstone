// open: 7:7
// And with its arguments in a list, whatever it does with them.
import { isDeepStrictEqual } from "node:util";
class A { a = 1; }
class C { }
console.log(isDeepStrictEqual.apply(null, [C.prototype, 1]));
const x: A = (new C() as any).other; console.log(x);
