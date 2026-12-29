// open: 8:1, 9:1, 10:104, 11:51
/// <reference types="node" />
// in part: 12:17
// What makes a promise runs there and then, and so does what listens to a signal when somebody stops it.
class Node { id: string | undefined = "a"; }
const z = new Node();
const drop = (): number => { z.id = undefined; return 1; };
function at_once(n: Node): string { if (n.id === undefined) return ""; void new Promise<void>((go) => { drop(); go(); }); return n.id; }
function settled(n: Node): string { if (n.id === undefined) return ""; void new Promise<unknown>((go) => { go({ get then() { drop(); return undefined; } }); }); return n.id; }
async function waited(n: Node): Promise<string> { if (n.id === undefined) return ""; await null; const id: string = n.id; return id; }
for (const f of [at_once, settled]) { z.id = "a"; f(z); }
void waited(z); setTimeout(drop, 0);
export {};
