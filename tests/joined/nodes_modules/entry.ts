// open: entry.ts:9:7, entry.ts:9:66
// What comes from Node's modules comes once, under whatever names each module has for it.
import * as path from "node:path";
import { existsSync, readFileSync as read } from "node:fs";
import { Entry, entries, sep } from "./entries.ts";
const out: unknown[] = [];
for (const e of entries(["b/c.ts", "a.ts"])) { const x: Entry = e; out.push(x.name, x.there); }
out.push(path.join("a", "b").split(path.sep).length, existsSync("/nowhere"), sep, typeof read("/dev/null", "utf8"));
const wrong: Entry = { name: "n", there: true } as any; out.push(wrong.name);
console.log(out.join(" "));
