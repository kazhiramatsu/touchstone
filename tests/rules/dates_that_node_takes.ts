// open: 10:13, 10:17
// Of a `Date` that it is given for a file Node takes the time that is in it, and asks it for nothing.
import { mkdtempSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
class A { a: string = "a"; }
class D extends Date { valueOf(): number { const x: A = "never" as any; return x.a.length; } }
const dir = mkdtempSync(join(tmpdir(), "touchstone-")), file = join(dir, "file");
writeFileSync(file, "x");
for (const [at, is] of [[new Date(1e12), 1e12], [new D(2e12), 2e12], [3e9, 3e12], ["4000000000", 4e12]] as const) { utimesSync(file, at, at); console.log(statSync(file).mtimeMs === is); }
rmSync(dir, { recursive: true });
