// no rule: dep.ts:3:1, entry.ts:3:1
// `{ w }` reads w, which another module has: a module that it stands in runs code where only types are taken from it.
import { type T } from "./dep.ts";
class A { a = 1; }
let t: T | undefined;
console.log(new A(), t);
