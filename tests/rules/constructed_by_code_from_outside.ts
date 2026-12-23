// open: 7:1, 7:14, 7:36, 8:1
// (and code that nobody has read calls it with all that it has got hold of)
// @ts-ignore
import { call } from "data:text/javascript,export const call = (f, ...xs) => f(...xs);";
class A { a = 1; }
class B { b = 2; }
class Made { constructor() { const x: Made = this; } }
class Other { }
call(Reflect.construct, Made, [], Other);
