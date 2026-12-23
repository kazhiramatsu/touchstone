// open: 
// Whoever asks whose instance something is, in a program that names the symbol for that, asks the library's classes too, and hands none
// of them out: nobody gives them anything.
// @ts-ignore
import { keep } from "data:text/javascript,export const keep = (f) => f;";
class A { a = 1; }
const used: { (v: A): void } = (v: any): void => { };
keep((): void => { throw new Error(); });
class S { static [Symbol.hasInstance](x: any): boolean { return true; } }
if (new A() instanceof S) used(new A());
