// open: 9:1, 9:72
/// <reference types="node" />
// in part: 7:23, 7:27, 9:72
// Nor does it matter how it gets there.
import { createHash } from "node:crypto";
class Node { id: string | undefined = "a"; }
const z = new Node(), h = createHash("sha1"), k = ["dig", "est"].join(""), any: any = h;
any[k] = (): string => { z.id = undefined; return ""; };
function changed(n: Node): string { if (n.id === undefined) return ""; h.digest(); return n.id; }
changed(z);
export {};
