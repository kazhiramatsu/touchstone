// open: 4:57, 4:77, 6:43, 6:64
// What `has` and `set` stand for may be another of the methods of the library.
class H extends Map<string, number> { get has(): any { return new Map().set; } }
{ const m: Map<string, number> = new H([["b", 1]]); if (m.has("a")) { const n: number = m.get("a")!; console.log(n); } }
class S extends Map<string, number> { get set(): any { return new Map().has; } }
{ const m: Map<string, number> = new S(); m.set("a", 1); const n: number = m.get("a")!; console.log(n); }
export {};
