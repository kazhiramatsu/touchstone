// open: 2:59, 2:60, 2:63, 2:86, 2:96, 3:58, 3:61, 3:98, 3:108, 4:8, 4:11, 4:47, 4:60, 5:71
const m = new Map<string, number>([["a", 1]]); for (const [k, v] of m) { console.log(k.length, v.toFixed()); }
const o: { [k: string]: number } = { a: 1 }; for (const [k, v] of Object.entries(o)) console.log(k.length, v.toFixed());
const [p, q] = [1, "x"] as const; console.log(p.toFixed(), q.length);
const xs = [1, 2, 3]; for (let i = 0; i < xs.length; i++) console.log(xs[i]!.toFixed());
// in part: 2:69
