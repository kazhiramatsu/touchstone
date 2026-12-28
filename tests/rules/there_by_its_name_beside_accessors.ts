// open: 3:59, 4:36, 5:23, 7:36
// An accessor of its own is there, too, and gives what it likes.
const key = ["a"].join(""), o: Record<string, number> = { get a() { return "s" as any; } };
if (Object.hasOwn(o, key)) { const n: number = o[key]!; console.log(n); }
if (key in o) { const n: number = o[key]!; console.log(n); }
const p: Record<string, number> = {}; Object.defineProperty(p, key, { get: () => "t" });
if (Object.hasOwn(p, key)) { const n: number = p[key]!; console.log(n); }
