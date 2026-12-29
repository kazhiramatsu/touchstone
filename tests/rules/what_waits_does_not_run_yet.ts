/// <reference types="node" />
// in part: 8:71, 8:92, 8:171, 10:104, 13:77, 13:81, 13:121, 14:137, 19:72
// A timer, a promise and a listener wait until all that is being run is over, and most of what Node has runs none of them.
import * as crypto from "node:crypto"; import * as fs from "node:fs"; import * as os from "node:os"; import * as path from "node:path"; import * as util from "node:util"; import * as zlib from "node:zlib";
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): void => { z.id = undefined; };
function timers(n: Node): string { if (n.id === undefined) return ""; setTimeout(drop, 0); setImmediate(drop); queueMicrotask(drop); process.nextTick(drop); clearTimeout(setTimeout(() => { z.id = undefined; }, 1)); return n.id; }
function promises(n: Node): string { if (n.id === undefined) return ""; void Promise.resolve(1).then(drop).finally(drop); void Promise.reject(1).catch(drop); void Promise.all([1, 2]).then(drop); return n.id; }
function made(n: Node): string { if (n.id === undefined) return ""; void new Promise<number>((go) => { setTimeout(drop, 0); go(1); }).then(drop); return n.id; }
function files(n: Node): string { if (n.id === undefined) return ""; const there = fs.existsSync(path.join(os.tmpdir(), "none", n.id)); void there; return n.id; }
function about(n: Node): string { if (n.id === undefined) return ""; const is = fs.statSync(process.cwd()).isDirectory(); void is; return n.id; }
function hashed(n: Node): string { if (n.id === undefined) return ""; const h = crypto.createHash("sha1").update(n.id); h.update("b"); return h.digest("hex").length ? n.id : ""; }
function random(n: Node): string { if (n.id === undefined) return ""; crypto.randomBytes(4, drop); crypto.randomInt(4, drop); const u = crypto.randomUUID() + crypto.randomBytes(4).toString("hex"); return u ? n.id : ""; }
function packed(n: Node): string { if (n.id === undefined) return ""; const b = zlib.gunzipSync(zlib.gzipSync(n.id)); void b; return n.id; }
function said(n: Node): string { if (n.id === undefined) return ""; console.log("it is", 1, [n.id], { a: 1 }); console.log(util.format("%s", 1), util.inspect({ a: 1 }, { depth: 0 })); return n.id; }
function shown(n: Node): string { if (n.id === undefined) return ""; const t = util.inspect(n); return t ? n.id : ""; }
function dated(n: Node): string { if (n.id === undefined) return ""; const t = new Date(0).toISOString() + JSON.stringify(n) + String(performance.now()); return t ? n.id : ""; }
function listens(n: Node): string { if (n.id === undefined) return ""; process.once("exit", drop); return n.id; }
for (const f of [listens, timers, promises, made, files, about, hashed, random, packed, said, shown, dated]) { z.id = "a"; f(z).length; z.id = undefined; f(z).length; }
export {};
