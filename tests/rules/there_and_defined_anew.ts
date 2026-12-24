// open: 4:7, 5:7, 5:11, 5:22, 6:7, 6:19
const o: Record<string, number> = { a: 1 };
for (const k in o) delete o[k];
const x: number = o["a"]!; console.log(typeof x);
const q = JSON.parse(JSON.stringify({ a: undefined, b: 1 })) as { a: number };
const z: number = q.a; console.log(typeof z);
