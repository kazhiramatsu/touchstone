// no rule: 7:88
// `atime` makes a date of `atimeMs` when it is read first. A mere read that has an object of the program's asked for its number has no rule.
import { statSync } from "node:fs";
class A { a = 1; }
class B { b = 2; }
let x: any = new A(); const late: any = statSync(".");
late.atimeMs = { valueOf(): number { x = new B(); return 0; } }; if (x instanceof A) { late.atime; const y: A = x; console.log(y); }
