// open: 8:61, 8:73, 9:118, 9:132, 9:142, 10:45, 10:81, 10:131, 10:191, 10:219, 10:258, 10:273, 10:280, 10:288, 10:295, 10:303, 10:310, 10:318, 10:325, 11:9, 11:10, 11:13, 11:61, 13:36, 13:39, 13:72, 13:104, 13:128, 14:31, 14:57, 14:144, 14:155, 16:99, 16:138, 16:158, 16:258, 17:60, 17:135, 18:43, 20:90, 20:135, 20:171, 21:67, 21:158, 21:221, 22:32
// What the library's functions do with objects: which give their own argument back, which a new array of what is in it, and
// what a callback is given and gives.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
{ const f: any = Object.freeze({ x: a, y: b }), g: A = f.x, h: A = f.y, i: A = Object.seal(b); see(g); see(h); see(i); }
{ const vs: any[] = Object.values({ x: a, get y(): any { return b; } }), [k, v]: any = Object.entries({ x: b })[0]!, x: A = vs[0], y: A = v, z: A = Object.values([a])[0]; see(x); see(y); see(z); see(k); }
{ const xs: A[] = Array.from([b], () => a), ys: A[] = Array.from(new Set([b])), zs: A[] = Array.from({ length: 1, 0: b } as any), ws: A[] = Array.from({ length: 2 }, (_, i) => (i ? a : b)), none: A[] = Array.from([b], out ? undefined : (undefined as any)), x: A = xs[0]!, y: A = ys[0]!, z: A = zs[0]!, w: A = ws[1]!, n: A = none[0]!; see(x); see(y); see(z); see(w); see(n); }
{ const [x, y]: A[] = Array.of(a, b); see(x); see(y); const none: A = Array.from({ length: 1 })[0] as any; see(none); }
// the parts of a text are texts, and what stands for a match is called with it
{ const as: any = { a: a, b: b }, [p, q]: string[] = "a b".split(" "), x: A = as[p!], s = "ab".replace(/[ab]/g, (m) => { const y: A = as[m]; see(y); return m; }); see(x); see(as[q!]); out += s; }
{ const s = "a1".replace("1", { toString(): any { const x: A = b; see(x); return "2"; } } as any); out += s; out += "a-b".split("-").length + ("ab".match(/a/)?.length ?? 0); }
// numbers are all that an array of them has, whatever is put there
{ const ns: any = new Int32Array([1, 2]), many: any = [a, b, a]; ns[0] = { valueOf(): any { const x: A = b; see(x); return 1; } }; const x: A = many[ns[0]], y: A = ns[5]; see(x); see(y); out += ns.length + ns.subarray(1).length; for (const n of ns) { const z: A = many[n]; see(z); } }
{ const ms: any = Uint8Array.from([b], (x: any) => { const y: A = x; see(y); return 3; }); out += ms[0] + Atomics.load(new Int32Array(new SharedArrayBuffer(8)), 0); }
{ const n: any = { valueOf(): any { const x: A = b; see(x); return 3; } }; out += new Int8Array([n] as any)[0]; }
// something from outside may be an array
{ const xs: any = JSON.parse("[1, 2]"), ys: any = xs.map((x: any) => (x === 1 ? a : b)), x: A = ys[0]; xs.forEach((y: any) => { const z: A = y; void z; }); see(x); const r: A = xs.reduce((p: any) => p, b); see(r); }
{ const d: any = new Date(0); if (d.constructor !== Date) { const x: A = d; see(x); } class Own extends Date { override getTime(): any { return b; } } const y: A = new Own(1).getTime() as any; see(y); out += Number(d) + JSON.stringify({ d }).length; }
setTimeout((x: any) => { const y: A = x; see(y); console.log("", out.length > 0, y instanceof B); }, 1, 5);
console.log("", out);
// in part: 18:83
