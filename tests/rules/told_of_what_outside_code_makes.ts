// open: 6:17, 7:7, 8:13
/// <reference types="node" />
// What the report says of what a method gives that something from outside has: an array it is not said to be.
import { cpus } from "node:os";
class A { a = 1; }
const r: any = (cpus() as any);
const x: A = r.slice(0);
console.log(x.a);
/* told:
the program: 5 goals, 0 proved, 2 never reached, 3 open from 2 causes

  7:7  the variable `x` has to be A
      it can be something from outside the program
        made 7:14
      it can be undefined
        made 7:14
      it can be null
        made 7:14
      and so is open: the object of `.a` 8:13

  6:17  what comes of `cpus()` has to be CpuInfo[]
      it can be something from outside the program
        made 6:17
      it can be undefined
        made 6:17
      it can be null
        made 6:17
*/
