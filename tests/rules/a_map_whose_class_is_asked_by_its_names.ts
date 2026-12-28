// open: 5:41, 6:5, 6:25, 6:37
// One of the names that the class has is `prototype`, and what is found there is what its instances have.
class M extends Map<string, number> { }
for (const k of Object.getOwnPropertyNames(M)) { const p: any = (M as any)[k]; if (typeof p === "object") p.get = new Map().has; }
const m: Map<string, number> = new M(); m.set("a", 1);
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
export {};
