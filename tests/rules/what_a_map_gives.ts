// open: 2:54, 2:66, 3:12, 3:13, 3:16, 3:33, 3:55, 4:32, 4:47, 4:72
const m = new Map<string, number>([["a", 1]]); const x: number = m.get("b")!; console.log(typeof x);
for (const [k, v] of m) { const kk: string = k; const vv: number = v; console.log(typeof kk, typeof vv); }
const j: any = "z"; m.set("c", j); for (const v of m.values()) { const w: number = v; console.log(typeof w); }
// in part: 3:22, 4:52
