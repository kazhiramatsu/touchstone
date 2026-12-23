// open: 9:71, 9:113, 13:6, 14:29, 20:62, 23:46
// What an array has under a name the library asks for as it asks any object: `toJSON`, `then`, `next` and the like.
import { inspect } from "node:util";
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B();

const text: any = [1]; text.toJSON = function (this: any): any { used(this.held); return { toJSON(): any { used(there); return 1; } }; }; text.held = there;
console.log(JSON.stringify({ text }));

const later: any = []; later.then = (f: any): void => { f(there); };
used(await later);
later.then((x: any) => used(x));

// (an array may be an iterator, and what one gives)
const step: any = []; step.done = false; step.value = there;
let n = 0;
const it: any = []; it.next = (): any => (n++ ? { done: true } : step);
for (const x of { [Symbol.iterator]: () => it } as any) used(x);

// what is in one is printed with it
class Shown { [inspect.custom](): any { used(there); return "shown"; } }
const printed: any = []; printed.under = new Shown();
console.log(printed);

// but as a text it has its elements only
const joined: any = [1]; joined.under = { toString(): any { used(there); return "never"; } };
console.log(`${joined}`, joined + "", joined.join());
