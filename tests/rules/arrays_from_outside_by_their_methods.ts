// open: 5:11, 6:17, 8:7, 9:13
/// <reference types="node" />
// What comes from outside is asked by the name alone, and not as if it were an array of the program's (which takes no accessor here).
import { cpus } from "node:os";
class A { a = 1; }
const r: any = (cpus() as any).slice(0);
Object.defineProperty(r, "first", { get: () => new A() });
const x: A = r.first;
console.log(x.a);
