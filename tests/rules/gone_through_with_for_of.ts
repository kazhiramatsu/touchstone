// open: 6:12, 6:43, 7:12, 7:35, 8:12, 8:13, 8:16, 8:42, 9:12, 9:13, 9:16, 9:52, 13:13, 13:16, 13:53, 15:7, 15:47, 16:7, 16:53, 17:12, 17:32
// What goes through a collection or a generator gives what is in it, and not what comes when it is done. (A pair has no length here.)
class A { a = 1; }
const m = new Map<string, A>([["a", new A()]]), xs = [new A()], s = new Set([new A()]);
function* g(): Generator<A> { yield new A(); }
for (const v of m.values()) { console.log(v.a); }
for (const v of m.keys()) { const k: string = v; console.log(k); }
for (const [k, v] of m) { console.log(k, v.a); }
for (const [k, v] of m.entries()) { console.log(k, v.a); }
for (const v of s) { console.log(v.a); }
for (const v of s.values()) { console.log(v.a); }
for (const v of xs.values()) { console.log(v.a); }
for (const [i, v] of xs.entries()) { console.log(i, v.a); }
for (const v of g()) { console.log(v.a); }
const all: A[] = [...m.values()]; console.log(all.length);
const as: A[] = Array.from(m.values()); console.log(as.length);
m.forEach((v) => { console.log(v.a); });
// in part: 6:17, 7:17, 8:22, 9:22, 15:22
