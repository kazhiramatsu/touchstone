// no rule: 7:16
// `once` calls `this.on`, and Node tells whatever happens by `emit`, whoever has put them there.
import { spawn } from "node:child_process";
class A { a = 1; }
class B { b = 2; }
let x: any = new A();
const c: any = spawn("true");
c.on = (k: any, f: any): any => { x = new B(); return c; };
if (x instanceof A) { c.once("exit", () => { }); const y: A = x; console.log(y); }
