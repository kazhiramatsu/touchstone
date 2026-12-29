// open: 10:35, 11:45, 12:45, 13:47, 15:73, 16:5, 16:5, 16:36, 16:49
// What the program has put on an address itself is asked for, and runs.
/// <reference types="node" />
import { execFileSync } from "node:child_process";
class A { a = 1; }
class H { p: A | undefined = new A(); }
const h = new H(), log = (x: unknown): void => { console.log(typeof x); }, t = (): any => { h.p = undefined; return "https://a/"; };
const u: any = new URL("https://a/"), v: any = new URL("https://b/"), s: any = new URLSearchParams("a=b");
u.toString = t; v[Symbol.toPrimitive] = t; s.get = t;
if (h.p) { new URL("b", u); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { new URL(v); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { s.get("a"); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { s.forEach(t); const x: A = h.p; log(x); }
// (where it is made a text)
const f: any = new URL("file:///a"); f.toString = (): string => { const n: string = 1 as any; log(n); return "a"; };
log(execFileSync(process.execPath, ["-p", "1"], { env: { A: f } }).length);
export {};
