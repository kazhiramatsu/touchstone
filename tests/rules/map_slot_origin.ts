// open: 22:17, 24:12, 25:12, 25:16, 27:9, 30:12, 30:42, 31:12, 31:33
// Map and Set slotOrigin preserves the origin of stored `undefined` through `for (const [k, v] of m)`,
// `m.keys()`, `m.values()`, and `for (const x of s)` without losing soundness or looping on cyclic `m.set(k, v)`.
class A { readonly tag = "A"; }
const flag = Math.random() < 0;

// Clean Map & Set: all loop variables and tuple receivers are proved.
const cleanMap = new Map<string, A>();
cleanMap.set("ok", new A());
const cleanSet = new Set<A>();
cleanSet.add(new A());
let out = "";
for (const [k, v] of cleanMap) out += k + v.tag;
for (const k of cleanMap.keys()) out += k;
for (const v of cleanMap.values()) out += v.tag;
for (const x of cleanSet) out += x.tag;

// Polluted Map & Set: upstream `undefined` flows through `Map.set` / `Set.add` and MUST keep downstream loops open,
// while tracing back to the upstream cause (and terminating on cyclic `m.set(k, v)`).
const maybeA: A | undefined = flag ? undefined : new A();
const badMap = new Map<string, A>();
badMap.set("k", maybeA as A);
const badSet = new Set<A>();
badSet.add(maybeA as A);
for (const [k, v] of badMap) {
  if (flag) badMap.set(k, v);
  const a: A = v;
  out += k + (a ? a.tag : "u");
}
for (const v of badMap.values()) { const a: A = v; out += a ? a.tag : "u"; }
for (const x of badSet) { const a: A = x; out += a ? a.tag : "u"; }
console.log(out.length);
// in part: 25:22, 30:17, 31:17
