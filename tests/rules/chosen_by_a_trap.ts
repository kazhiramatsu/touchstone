// open: 13:7, 13:48, 13:187, 13:200, 15:7, 15:99, 15:112, 17:28
// What a trap of a proxy gives is read under a name, and each name has a type of its own: whatever the types of the trap say.
const t: { a: number; b: string } = { a: 1, b: "x" };
const p1: { a: number; b: string } = new Proxy(t, { get(o, k) { return k === "a" ? 7 : "y"; } }), n1: number = p1.a, s1: string = p1.b; console.log(n1, s1);
const p2: { a: number; b: string } = new Proxy(t, { get: (o, k) => { if (k === "a") return 7; return "y"; } }), n2: number = p2.a, s2: string = p2.b; console.log(n2, s2);
const p3: { a: number; b: string } = new Proxy(t, { get: function (o, k): number | string | undefined { switch (k) { case "a": return 7; case "b": return "y"; } return undefined; } }), n3: number = p3.a, s3: string = p3.b; console.log(n3, s3);
const p4: { a: number; b: string } = new Proxy(t, { get(o, k, r) { return k === "a" ? 7 : Reflect.get(o, k, r); } }), n4: number = p4.a, s4: string = p4.b; console.log(n4, s4);
const p5: { a: number; b: string } = new Proxy(t, { set(o, k, v) { if (k === "a") o.a = v; else o.b = v; return true; } }); p5.a = 2; p5.b = "z"; console.log(t.a, t.b);
// `k in o`, for the names that somebody may ask for
const u: { a: number; b: string; c?: string } = { a: 1, b: "x" };
const p7: { a: number; b: string; c: string } = new Proxy(u, { get(o: any, k: any) { return k in o ? o[k] : "none"; } }) as any, n7: number = p7.a, s7: string = p7.c; console.log(n7, s7);
const p8: { a: number; b: string; c: string } = new Proxy(u, { get(o: any, k: any) { if (!(k in o)) return "none"; return o[k]; } }) as any, n8: number = p8.a, s8: string = p8.c; console.log(n8, s8);
const v: { a: number; c?: string } = { a: 1 }, p9: { a: number; c: string } = new Proxy(v, { get(o: any, k: any) { return k in o ? o[k] : "none"; } }) as any; delete (v as any).a; const n9: number = p9.a; console.log(n9);
// (it says the wrong one)
const p6: { a: number; b: string } = new Proxy(t, { get(o, k) { return k === "b" ? 7 : "y"; } }), n6: number = p6.a; console.log(n6);
// (of a name that nobody has said anything about)
const far = (p7 as any).z, n10: string = far; console.log(n10);
