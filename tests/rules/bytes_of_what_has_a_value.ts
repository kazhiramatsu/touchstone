// open: 7:1, 7:92
/// <reference types="node" />
// `Buffer.from` asks an object for its value.
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function bytes(n: Node): string { if (n.id === undefined) return ""; const b = Buffer.from({ valueOf() { drop(); return "a"; } }); return b.length ? n.id : ""; }
bytes(z);
export {};
