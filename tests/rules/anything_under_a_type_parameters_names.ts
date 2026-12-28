// open: 5:40, 6:1, 6:1, 6:39
// as a library
// Where the type says nothing of what stands under the names of a type parameter, whoever has the object may put anything there.
const kept: any = {};
export function give<K extends string>(_: K): Record<K, unknown> { return kept; }
export function count(): number { let n = 0; for (const k in kept) n += kept[k].length; return n; }
