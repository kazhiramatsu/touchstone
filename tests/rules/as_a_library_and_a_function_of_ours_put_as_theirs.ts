// open: 4:14, 4:15, 4:37, 5:25, 6:24
// as a library
// What is put under a symbol of theirs and is of a type that callers choose is theirs, but for what the module only says is of that type.
const show = (s: string): number => s.length;
export function made<T>(k: symbol): object { const o: { [k: symbol]: unknown } = {}; o[k] = show as T; return o; }
export function put<T>(k: symbol, v: T): object { const o: { [k: symbol]: unknown } = {}; o[k] = (v); return o; }
