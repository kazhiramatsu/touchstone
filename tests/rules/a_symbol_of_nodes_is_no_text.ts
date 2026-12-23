// A symbol of Node's is neither a text nor a number.
import { inspect } from "node:util";
class A { a = 1; }
const s: any = inspect.custom;
const x: A = typeof s === "string" || typeof s === "number" ? s : new A();
console.log(x.a);
