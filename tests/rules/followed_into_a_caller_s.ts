// open: 5:1, 5:1, 5:24, 5:46, 5:69, 5:90, 5:90, 5:118, 5:136
// as a library
// What a trap stores in the object of a caller has to be what its type says.
interface T { a: number; b?: string }
export function stores(t: T): number { const p = new Proxy(t, { set(o, _k, v): boolean { o.a = v; return true; } }); p.b = "s"; return t.a; }
