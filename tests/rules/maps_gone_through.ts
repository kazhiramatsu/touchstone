const m = new Map<string, number>([["a", 1]]); for (const [k, v] of m) { console.log(k.length, v.toFixed()); }
const o: { [k: string]: number } = { a: 1 }; for (const [k, v] of Object.entries(o)) console.log(k.length, v.toFixed());
const [p, q] = [1, "x"] as const; console.log(p.toFixed(), q.length);
const xs = [1, 2, 3]; for (let i = 0; i < xs.length; i++) console.log(xs[i]!.toFixed());
