// open: 5:11, 6:11, 7:11, 9:7
// (nor stand by itself in what it hands over)
// @ts-ignore
import { all } from "data:text/javascript,export const all = (xs, b) => { for (const x of xs) x.m = () => b; };";
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } }
all([C.prototype], new B());
const x: A = new C().m(); console.log((x as any).b);
