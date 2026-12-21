import { B } from "./b.ts";
export class A { a = 1; }
export var x: A | B = new B();
export default x;
var x: A | B = new A();
