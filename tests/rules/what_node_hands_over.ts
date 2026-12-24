// open: 10:28, 13:60, 13:100, 16:85, 16:125, 18:60, 18:97, 22:61, 22:104, 23:53, 23:96, 33:39, 33:74
// What the library and Node call the program with, and what they give where it is asked for otherwise.
import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
class A { a: string = "a"; }
class B { b: string = "b"; }
class Oops extends Error { b: string = "b"; }

// a reviver is told the text that a value was read from as well
JSON.parse("[1]", ((_k: any, v: any, more: any) => { const x: A = more; console.log(typeof x, x && x.a); return v; }) as any);

// what nobody catches goes to those that listen to it, whatever name the process has here, and to no other listener
process.on("uncaughtExceptionMonitor", (e: any) => { if (e instanceof Oops) { const x: A = e as any; console.log("monitor", x.a); } });
const p: any = process, event: any = "uncaughtException";
p.once(event, (e: any) => { if (e instanceof Oops) { const x: A = e as any; console.log("once", x.a); } });
process.on("exit", (code: any) => { if (code instanceof Oops) { const x: A = code as any; console.log(x.a); } console.log("exit", code); });

// what goes to another thread is cloned, and an error is asked for its texts for that
class Sent extends Error { override get name(): any { const x: A = new B() as any; console.log("sent", x.a); return "Sent"; } override set name(_: any) { } }
class Told extends Error { get stack(): any { const x: A = new B() as any; console.log("told", x.a); return "Told"; } set stack(_: any) { } }
new Worker(new URL("data:text/javascript,1"), { workerData: { of: [new Sent("m")] } });
const told: any = new Told("m");
delete told.stack;
new Worker(new URL("data:text/javascript,1"), { workerData: { told } });

// the output of a command may go elsewhere, and a path can be asked for in bytes
const none: any = execSync("true", { stdio: "inherit" }), ignored: any = execFileSync("true", [], { stdio: "ignore" }), bytes: any = execSync("echo hi", "utf8" as any);
console.log(none, ignored, typeof bytes);
const here: any = realpathSync(".", "buffer" as any), dir: any = mkdtempSync(join(tmpdir(), "touchstone-rule-"), "buffer" as any);
if (typeof here !== "string") { const x: A = here; console.log(typeof x, x.a); }
if (typeof dir !== "string") console.log(typeof dir);
rmdirSync(dir);

setTimeout(() => { throw new Oops("m"); }, 1);
