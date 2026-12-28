// open: 4:98, 4:110, 5:103, 5:115, 6:68, 6:88, 6:150, 6:170
// What stands there is the library's, but not that method.
class M extends Map<string, number> { get = new Map().has as any; }
{ const m: Map<string, number> = new M(); if (m.has("a") || m.size === 0) { m.set("a", 1); const n: number = m.get("a")!; console.log(n); } }
{ const m = new Map<string, number>(); (m as any).get = m.has; m.set("a", 1); if (m.has("a")) { const n: number = m.get("a")!; console.log(n); } }
{ const m = new Map<string, number>(); (m as any).has = m.set; if (m.has("a")) { const n: number = m.get("a")!; console.log(n); } m.delete("a"); if (m.has("a")) { const n: number = m.get("a")!; console.log(n); } }
export {};
