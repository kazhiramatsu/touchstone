// open: 4:1, 4:1, 4:1
// as a library
// So is what a map or a set of the callers' is given: they find it there by their own type.
export function put(m: Map<string, number>): void { (m as any).set("a", "b"); }
export function add(s: Set<number>): void { (s as Set<unknown>).add("b"); }
export function taken(m: Map<string, string[]>): void { const f = m.set as any; f.call(m, "a", ["b", 1]); }
