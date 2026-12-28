// open: 4:39, 5:7, 6:5, 6:25, 6:37, 6:37, 8:5, 8:25, 8:37, 8:37, 10:5, 10:25, 10:37, 10:37
// in part: 7:39
// What `get` gives is then what that one's gives.
class M extends Map<string, number> { get(_: string): any { return undefined; } }
const m: Map<string, number> = new Map([["a", 1]]);
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
Object.setPrototypeOf(m, { __proto__: Map.prototype, get: new Map().has });
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
Object.setPrototypeOf(m, M.prototype);
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
export {};
