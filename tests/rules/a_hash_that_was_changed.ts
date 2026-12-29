// open: 9:1, 9:72
/// <reference types="node" />
// in part: 7:23, 7:27, 8:1, 9:72
// A method that the program puts on a hash is the one that is called.
import { createHash } from "node:crypto";
class Node { id: string | undefined = "a"; }
const z = new Node(), h = createHash("sha1");
h.update = (): any => { z.id = undefined; return h; };
function changed(n: Node): string { if (n.id === undefined) return ""; h.update("a"); return n.id; }
changed(z);
export {};
