// open: 7:83, 9:77, 11:42, 12:39, 15:69, 18:42
// What Node was given it gives back as it is, whatever its types say: a folder's name, a program's arguments, why one gave up.
import { ChildProcess, spawn, spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
const folder = Buffer.from("/"), odd: any = { toString: () => "x" }, why: any = { mine: 1 }, own: any[] = ["a", odd];
for (const x of readdirSync("/", { withFileTypes: true }).slice(0, 1)) { const v: string = x.parentPath; console.log(typeof v); }
for (const x of readdirSync(folder, { withFileTypes: true }).slice(0, 1)) { const v: string = x.parentPath; console.log(typeof v); }
for (const x of (spawnSync("/nope", ["a"]).error as any).spawnargs) { const v: string = x; console.log(typeof v); }
for (const x of (spawnSync("/nope", [odd]).error as any).spawnargs) { const v: string = x; console.log(typeof v); }
const giving = new AbortController(), child = spawn(process.execPath, ["-e", "", odd], { signal: giving.signal });
for (const x of child.spawnargs) { const v: string = x; console.log(typeof v); }
child.on("error", (e: any) => { const v: undefined = e.cause; console.log(typeof v); });
giving.abort(why);
const lost = spawn("/nope", [odd]);
lost.on("error", (e: any) => { for (const x of e.spawnargs) { const v: string = x; console.log(typeof v); } });
const other: any = new ChildProcess().on("error", () => {});
try { other.spawn({ file: "/nope", args: own, stdio: "ignore" }); } catch {}
for (const x of other.spawnargs) { const v: string = x; console.log(typeof v); }
// in part: 10:7, 10:98, 13:1
