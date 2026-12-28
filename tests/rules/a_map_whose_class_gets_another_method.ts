// open: 7:25, 7:37, 8:25, 8:37, 10:25, 10:37
// A method of the library's under another's name on the prototype of a class below.
class M extends Map<string, number> { }
(M.prototype as any).get = Map.prototype.has;
class N extends Map<string, number> { }
const m: Map<string, number> = new M(), o: Map<string, number> = new N(); m.set("a", 1); o.set("a", 1);
if (m.has("a")) { const n: number = m.get("a")!; console.log(n); }
if (o.has("a")) { const n: number = o.get("a")!; console.log(n); }
(Object.getPrototypeOf(new N()) as any).get = o.has;
if (o.has("a")) { const n: number = o.get("a")!; console.log(n); }
export {};
