// open: 9:95, 10:112, 11:134
// as a library
// The next one is asked for before a round, and nothing is asked between a test in the round and what is read there.
export function first(m: ReadonlyMap<string, { n?: number }>): number { for (const v of m.values()) if (v.n !== undefined) return v.n; return 0; }
export function all(m: Map<string, { n?: number }>, to: Record<string, number>): void { for (const [k, v] of m) if (v.n !== undefined) to[k] = v.n; }
// (here it may be asked for between the two)
let last: { a?: string } = { a: "1" };
const some = { [Symbol.iterator]() { let k = 0; return { next() { if (k === 1) delete last.a; return { done: k === 2, value: k++ }; }, return() { delete last.a; return { done: true, value: 0 }; } }; } };
function each(): number { let sum = 0; if (last.a !== undefined) for (const x of some) sum += last.a.length + x; return sum; }
function left(): number { if (last.a === undefined) return 0; for (const x of some) if (x === 0) break; return last.a.length; }
function inner(): number { let sum = 0; for (const x of [1, 2]) { if (last.a === undefined) return sum; for (const y of some) sum += last.a.length + y * x; } return sum; }

console.log(first(new Map([["a", {}], ["b", { n: 2 }]])));
const to = {}; all(new Map([["a", { n: 3 }]]), to); console.log(to);
for (const f of [each, left, inner]) try { last = { a: "2" }; console.log(f()); } catch (e) { console.log(e instanceof TypeError); }
