// open: 9:1, 9:156, 10:1
/// <reference types="node" />
// in part: 9:98, 10:102, 10:106, 10:126
// What `createHash` makes has the methods that Node gives it, but where the program has put one there, or something else in its place.
import { createHash } from "node:crypto";
class Node { id: string | undefined = "a"; }
const z = new Node();
const mine: any = { update() { z.id = undefined; return mine; }, digest: () => 1 };
function changing(n: Node, c: boolean): string { if (n.id === undefined) return ""; let h: any = createHash("sha1"); if (c) h = mine; h.update("a"); const d: string = h.digest("hex"); return d ? n.id : ""; }
function shadowed(n: Node): string { if (n.id === undefined) return ""; const h: any = mine; { const h = createHash("sha1"); h.update("a"); } h.update("a"); return n.id; }
z.id = "a"; changing(z, false); changing(z, true); z.id = "a"; shadowed(z);
export {};
