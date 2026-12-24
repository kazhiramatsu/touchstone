// open: 11:59, 12:13, 12:17, 12:36, 12:54, 13:13, 13:17, 13:46, 13:57, 14:37, 15:46, 16:22, 16:72, 17:9, 18:9, 20:25, 23:30, 23:63, 23:67, 23:95, 23:106, 24:96, 25:34, 25:45, 28:12, 28:13, 28:17, 28:36, 28:54, 28:162, 29:34, 29:51, 29:94, 29:166, 31:69, 31:119, 31:132, 33:87, 34:9, 34:29
// What the library's collections do with what they are given, whatever way it goes in and comes out again. Each `ok` is an
// A, each `no` a B, and every map has only one of the two where the other has to stay out.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), key: any = "k";
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
// a map keeps its keys apart from its values, and one map from another
const m1 = new Map<B, A>(); m1.set(b, a); const m2 = new Map<string, any>([["x", b]]).set("y", b);
{ const ok: A | undefined = m1.get(b); see(ok); } { const no: A | undefined = m2.get("x"); see(no); }
for (const [no, ok] of m1) { const x: A = no as any, y: A = ok; see(x); see(y); }
for (const [no, ok] of m1.entries()) { const x: B = no, y: A = ok; see(x); see(y); }
for (const no of m1.keys()) { const x: A = no as any; see(x); } for (const ok of m1.values()) { const x: A = ok; see(x); }
m1.forEach((ok, no, m) => { const x: A = ok, y: A = no as any, z: A | undefined = m.get(b); see(x); see(y); see(z); });
m1.forEach(function (this: A) { see(this); }, a); m2.forEach(function (this: A) { see(this); }, b);
{ const ok: A = m1.has(b) && m1.size ? m1.get(b)! : a; see(ok); m1.delete(b); const none: undefined = m1.clear() as undefined; see(none); }
{ const x: A = m1 as any, y: Map<any, any> = m1.set(b, a), z: A | undefined = y.get(1); see(x); see(z); }
// what stands under a key has nothing to do with the key
m2.set(key, a); { const no: A = m2.get(key); see(no); }
// a set
const s1 = new Set<A>([a]), s2 = new Set<any>().add(b); s1.add(a); for (const ok of s1) see(ok);
for (const no of s2) { const x: A = no; see(x); } for (const [ok, k] of s1.entries()) { const x: A = ok, y: A = k; see(x); see(y); }
for (const ok of s1.keys()) { const x: A = ok; see(x); } for (const no of s2.values()) { const x: A = no; see(x); }
s2.forEach((no, k, s) => { const x: A = no, y: A = k; see(x); see(y); s.delete(b); }); { const is: boolean = s1.has(a) && s1.size > 0; s2.clear(); if (is) see(1); }
// made of one another, of arrays, of what is nothing, and of what a string has
const m3 = new Map(m1), s3 = new Set(m1.values()), s4 = new Set([...s1, ...s2]), m4 = new Map(null), m5 = new Map([...m1, ["q", a] as any]);
for (const [no, ok] of m3) { const x: A = no as any, y: A = ok; see(x); see(y); } for (const ok of s3) { const x: A = ok; see(x); } for (const no of s4) { const x: A = no; see(x); }
for (const [k, v] of m4) { const x: A = k as any, y: A = v as any; see(x); see(y); } { const ok: A = m5.get("q")!; see(ok); } for (const c of new Set("ab")) { const x: A = c as any; see(x); }
// objects with two properties are entries too, and two ways lead to the same method
const m6 = new Map([{ 0: "k", 1: b } as any]), get = "get"; { const no: A = m6[get]("k") as any; see(no); } { const { size } = m6, x: A = size as any; see(x); }
// weak ones
const w1 = new WeakMap<object, A>([[a, a]]), w2 = new WeakSet<object>([b]); w1.set(b, b); w2.add(a);
{ const no: A | undefined = w1.get(b); see(no); if (w1.has(a) && w2.has(a) && w1.delete(a) && w2.delete(a)) see(1); }
{ const each: any = "forEach", r: any = (m1 as any)[each]((x: any) => x), q: any = (s1 as any)[each]((x: any) => x); see(r); see(q); }
console.log("", out, m1 instanceof Map, m1 instanceof Set, m1.constructor === Map);
// in part: 28:24
