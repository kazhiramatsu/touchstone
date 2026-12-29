// open: 14:1, 15:1, 17:1, 18:1, 20:1, 20:104, 22:71, 22:95, 23:49, 23:92
// A method of the library's does what is written here, and where a class of the program's has one by that name, what that does.
class Node { id: string | undefined = "a"; }
const z = new Node();
class Day extends Date { override toISOString(): string { z.id = undefined; return super.toISOString(); } }
class Coat { toJSON(): string { z.id = undefined; return ""; } }
class A extends Date { override getTime(): number { return 1; } }
class B extends Date { override getTime(): number { return 2; } }
class C extends Date { override getTime(): number { return 3; } }
class D extends Date { override getTime(): number { return 4; } }
class E extends Date { override getTime(): number { z.id = undefined; return 5; } }
const both = (d: Date): string => d.toISOString();
function plain(n: Node): string { if (n.id === undefined) return ""; const t = new Date(0).toUTCString() + new URL("a:b").toString(); return t ? n.id : ""; }
function below(n: Node): string { if (n.id === undefined) return ""; const t = both(new Day(0)); return t ? n.id : ""; }
function many(n: Node, d: Date = new E(0)): string { if (n.id === undefined) return ""; const t = d.getTime(); return t ? n.id : ""; }
function json(n: Node): string { if (n.id === undefined) return ""; const t = JSON.stringify([n, 1, { a: 2 }]); return t ? n.id : ""; }
function coat(n: Node): string { if (n.id === undefined) return ""; const t = JSON.stringify({ a: new Coat() }); return t ? n.id : ""; }
function made(n: Node): string { if (n.id === undefined) return ""; const o = { toJSON() { z.id = undefined; return ""; } }; const t = JSON.stringify(o); return t ? n.id : ""; }
function bytes(n: Node, b: Uint8Array): string { if (n.id === undefined) return ""; const t = b.join("-") + b.toString(); return t ? n.id : ""; }
function between(n: Node, b: Uint8Array): string { if (n.id === undefined) return ""; const t = b.join({ toString() { z.id = undefined; return "-"; } } as any); return t ? n.id : ""; }
for (const d of [new A(0), new B(0), new C(0), new D(0)]) many(z, d);
for (const f of [plain, below, many, json, coat, made]) { z.id = "a"; f(z); z.id = undefined; f(z); }
for (const f of [bytes, between]) { z.id = "a"; f(z, new Uint8Array(2)); z.id = undefined; f(z, new Uint8Array(2)); }
both(new Date(0));
export {};
