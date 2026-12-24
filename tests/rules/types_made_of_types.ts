// open: 2:91, 2:120, 3:53, 3:98, 4:37, 4:82
type P = Partial<{ a: number }> & { b: string }; const j: any = { a: "x", b: "y" }; const p: P = j; console.log(typeof p.a);
type Q = Pick<{ a: number; c: string }, "a">; const q: Q = { a: "z" as any }; console.log(typeof q.a);
type R = Record<"k", number>; const r: R = { k: "z" } as any; console.log(typeof r.k);
