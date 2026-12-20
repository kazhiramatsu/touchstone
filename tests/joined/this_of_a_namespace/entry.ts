// no rule: entry.ts:3:1, entry.ts:4:1, entry.ts:7:11, entry.ts:9:5, entry.ts:11:7, entry.ts:11:8
// A function that is called as a namespace's member has the namespace for its `this`, and a namespace is no value here.
import * as log from "./lib.ts";
import held from "./middle.ts";
import { A } from "./lib.ts";
let x: A = new A();
try { x = log.who(); } catch { }
console.log(x.a, log.plain(), log.arrow(), new log.A().a, log.logger instanceof log.A);
x = held as any;
console.log(x.a, (x as any) instanceof A);
try { (log as any).logger = 1; } catch { console.log("no one assigns there"); }
