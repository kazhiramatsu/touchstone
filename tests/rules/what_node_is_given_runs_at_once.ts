// open: 8:1, 9:1, 10:1, 11:1, 11:117, 12:1, 13:1, 13:77, 13:81, 13:114, 13:123, 14:1, 14:178, 15:1, 15:86, 16:1, 16:77, 16:145, 17:1, 17:166, 18:112
/// <reference types="node" />
// What Node is given it may run there and then: what makes a text of it, a getter, whatever says how it is shown.
import * as crypto from "node:crypto"; import * as fs from "node:fs"; import * as path from "node:path"; import * as util from "node:util";
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function text(n: Node): string { if (n.id === undefined) return ""; console.log("%s", { toString() { drop(); return ""; } }); return n.id; }
function custom(n: Node): string { if (n.id === undefined) return ""; console.log({ [util.inspect.custom]() { drop(); return ""; } }); return n.id; }
function tagged(n: Node): string { if (n.id === undefined) return ""; util.inspect({ get [Symbol.toStringTag]() { drop(); return ""; } }); return n.id; }
function getters(n: Node): string { if (n.id === undefined) return ""; util.inspect({ get a() { return drop(); } }, { getters: true }); return n.id; }
function options(n: Node): string { if (n.id === undefined) return ""; fs.readdirSync(".", { get recursive() { drop(); return false; } }); return n.id; }
function hashed(n: Node): string { if (n.id === undefined) return ""; const h = crypto.createHash("sha1"); try { h.update({ get byteLength() { return drop(); } } as any); } catch { } return n.id; }
function thrown(n: Node): string { if (n.id === undefined) return ""; const o: any = { constructor: undefined, [util.inspect.custom]() { drop(); return ""; } }; try { path.join(o); } catch { } return n.id; }
function named(n: Node): string { if (n.id === undefined) return ""; try { path.join({ get constructor() { drop(); return Object; } } as any); } catch { } return n.id; }
function chosen(n: Node): string { if (n.id === undefined) return ""; const o = { getters: true }; util.inspect({ get a() { return drop(); } }, o); return n.id; }
function handed(n: Node): string { if (n.id === undefined) return ""; const f: any = () => 1; f[util.inspect.custom] = () => { drop(); return ""; }; try { path.join(f); } catch { } return n.id; }
for (const f of [chosen, handed, text, custom, tagged, getters, options, hashed, thrown, named]) { z.id = "a"; f(z); }
export {};
