// open: entry.ts:6:7, entry.ts:7:13
// `export default I` of an interface is a type of any time: what has its type is asked of it.
import type I from "./lib.ts";
import { B } from "./lib.ts";
const b: any = new B();
const v: I = b;
console.log(v.a);
