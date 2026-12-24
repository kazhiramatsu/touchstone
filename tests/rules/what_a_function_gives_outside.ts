// open: 6:12, 6:32, 9:7, 9:21
// What a function gives, or throws, to code that nobody knows it has.
// @ts-ignore
import { gives, thrown } from "data:text/javascript,export const gives = (o, f) => { o.k = f(); }, thrown = (o, f) => { try { f(); } catch (e) { o.k = e; } };";
class A { a = 1; }
class B1 { b = 1; } class B2 { b = 2; }
const o1: any = { }, o2: any = { };
gives(o1, (): any => new B1()); thrown(o2, (): void => { throw new B2(); });
const x1: A = o1.k, x2: A = o2.k;
console.log(x1, x2);
