// open: 10:44, 13:106, 14:80
// What `statSync` gives asks itself: `isFile` calls `this._checkModeProperty`, which the program can have written, and that makes a number of `mode`.
import { statSync } from "node:fs";
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const st: any = statSync("."), up: any = { __proto__: statSync("/"), get _checkModeProperty(): any { h.p = new B(); return () => true; } }, h = new H();
Object.setPrototypeOf(st, up);
if (h.p === undefined) { st.isFile(); used(h.p); }
let x: any = new A();
const late: any = statSync("."), plain: boolean = late.isDirectory(); console.log(plain, late.mtime instanceof Date);
late.mode = { valueOf(): number { x = new B(); return 0; } }; if (x instanceof A) { late.isFile(); const y: A = x; console.log(y); }
const other: any = statSync("."); other._checkModeProperty = () => "no"; const is: boolean = other.isFile(); console.log(is);
