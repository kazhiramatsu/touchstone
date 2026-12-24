// open: 13:7, 13:22, 13:85, 14:7, 17:7, 17:25, 18:60, 18:66
// Node has generator functions of its own. What one gives, and what all prototypes of generators inherit from, is something of
// the library's. What a generator of the program's gives keeps what it is given, like any object.
import { setInterval as every } from "node:timers/promises";
class A { a = 1; }
class B { b = 1; }
function* gives(): any { yield 1; }
async function* waits(): any { yield 1; }
class Has { *gives(): any { yield 1; } }
const ticks: any = every(1, "tick");
let n = 0;
for await (const _t of ticks) if (++n === 2) break;
const x1: A = ticks, x2: A = Object.getPrototypeOf(Object.getPrototypeOf(gives())), x3: A = Object.getPrototypeOf(Object.getPrototypeOf(waits()));
const x4: A = Object.getPrototypeOf(Object.getPrototypeOf([1].values()));
const one: any = gives(), two: any = waits(), three: any = new Has().gives();
one.note = new A(); two.note = new A(); three.note = new B();
const x5: A = one.note, x6: A = three.note;
console.log(n, typeof x1, typeof x2, typeof x3, typeof x4, x5.a, x6.a);
