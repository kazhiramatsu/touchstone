// open: odd.ts:5:22, odd.ts:5:23
// Each module runs once, behind what it imports; two that import each other run in the order in which they are met.
import { told, tell } from "./told.ts";
import "./aside.ts";
import { Even } from "./even.ts";
import { Odd, later } from "./odd.ts";
tell("entry");
const e: Even = new Even(4), o: Odd = e.next();
console.log(told.map((t) => t.text).join(" "), e.is(4), o.is(4), later(new Even(1)).n, o.next().n);
const wrong: Odd = later(o as any) as any; console.log(wrong.n);
