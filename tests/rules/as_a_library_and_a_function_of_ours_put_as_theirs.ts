// open: 5:14, 5:15, 5:37, 6:25, 7:24
// in part: 6:93
// as a library
// What is put under a symbol of theirs and is of a type that callers choose is theirs, but for what the module only says is of that type.
const show = (s: string): number => s.length;
export function made<T>(k: symbol): object { const o: { [k: symbol]: unknown } = {}; o[k] = show as T; return o; }
export function put<T>(k: symbol, v: T): object { const o: { [k: symbol]: unknown } = {}; o[k] = (v); return o; }
