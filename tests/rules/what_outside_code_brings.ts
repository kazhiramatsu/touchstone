// open: 7:7
// Code that nobody knows calls what it is given with things of its own.
// @ts-ignore
import { calls } from "data:text/javascript,export const calls = (f) => { f({ n: 1 }); };";
class A { a = 1; }
let got: any = new A(); calls((x: any): void => { got = x; });
const x: A = got;
console.log(x);
