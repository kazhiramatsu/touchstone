// open: 6:20
/// <reference types="node" />
// A match takes the elements of the array that `concat` is given, and does not keep the array itself.
import { cpus } from "node:os";
class A { a = 1; }
const match: any = cpus(), mine: any[] = [undefined];
console.log(match.concat(mine).length);
const x: A | undefined = mine[0]; console.log(x);
