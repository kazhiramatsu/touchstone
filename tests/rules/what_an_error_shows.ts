// open: 8:1, 8:178
/// <reference types="node" />
// What Node throws says what it was given, and asks that how it is shown.
import * as path from "node:path"; import * as util from "node:util";
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function thrown(n: Node): string { if (n.id === undefined) return ""; const o: any = { constructor: undefined, [util.inspect.custom]() { drop(); return ""; } }; try { path.join(o); } catch { } return n.id; }
thrown(z);
export {};
