// open: 6:11, 7:34, 8:7
// The class whose instance it is to be goes to a constructor that nobody has read: as `new.target`.
// @ts-ignore
import { F } from "data:text/javascript,export function F() { this.made = new.target; }";
class A { a = 1; }
class B { b = 2; }
const o: any = Reflect.construct(F as any, [], B);
const x: A = new o.made();
