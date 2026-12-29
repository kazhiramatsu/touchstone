// open: 6:11, 7:11, 8:20, 9:7, 10:46, 11:7, 11:42, 12:5
/// <reference types="node" />
// The array comes from outside. The array given to concat can have a string made by a class, or things of the program's: what
// it gives has all of them.
import { cpus } from "node:os";
class A { a = 0; }
class B { b = "b"; }
const match: any = cpus();
const x: A = match.concat([new B().b])[1];
console.log(typeof x, typeof match.concat(...[[1], [2]]));
const y: A = match.concat([new B()])[1], z: A = match.concat(new B())[1], whole: any = match.concat(new A(), [new A()]);
let w: A = new A(); for (const v of whole) w = v;
console.log(typeof y, typeof z, w, typeof whole.length);
