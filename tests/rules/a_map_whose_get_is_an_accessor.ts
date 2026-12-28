// open: 6:25, 6:37, 7:12, 7:45, 7:57
// What `get` stands for may be another function each time.
let c = 0;
class M extends Map<string, number> { get get(): any { return c++ % 2 ? Map.prototype.has : Map.prototype.get; } }
const m: Map<string, number> = new M(); m.set("a", 1);
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
if (typeof m.get("a") === "number") { const n: number = m.get("a")!; console.log(n); }
export {};
