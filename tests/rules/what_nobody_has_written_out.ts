// open: 9:1, 9:104, 10:1, 11:1, 12:56
/// <reference types="node" />
// in part: 11:70
// Of a function of Node's that has no rule nobody knows what it does with what it is given, nor what it leaves behind.
import * as fs from "node:fs"; import * as path from "node:path";
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function filter(n: Node): string { if (n.id === undefined) return ""; try { fs.cpSync("none", "none2", { filter: () => { drop(); return false; } }); } catch { } return n.id; }
function joined(n: Node): string { if (n.id === undefined) return ""; path.join("a"); return n.id; }
function timer(n: Node): string { if (n.id === undefined) return ""; setTimeout(drop, 0); return n.id; }
for (const f of [filter, joined, timer]) { z.id = "a"; f(z); }
export {};
