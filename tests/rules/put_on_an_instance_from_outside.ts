// open: 7:11, 10:35, 11:39
// What the program puts on an instance of one of the library's classes that comes from outside it finds there again, whichever class it
// is one of.
// @ts-ignore
import { weak, text } from "data:text/javascript,export const weak = new WeakSet(), text = new TextEncoder();";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { void v; };
weak.held = text.held = new B();
if (weak instanceof WeakSet) used((weak as any).held);
if (text instanceof TextEncoder) used((text as any).held);
console.log(weak.held === text.held);
