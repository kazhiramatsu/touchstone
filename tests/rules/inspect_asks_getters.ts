// open: 8:1, 8:127
/// <reference types="node" />
// `util.inspect` asks a getter for its value where it is told to.
import * as util from "node:util";
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function getters(n: Node): string { if (n.id === undefined) return ""; const t = util.inspect({ get a() { return drop(); } }, { getters: true }); return t ? n.id : ""; }
getters(z);
export {};
