// open: 3:58, 3:137, 5:39, 5:46, 5:79, 5:106, 5:113
// as a library
export const api = { inner: { f(x: string): void { const n: number = x as any; console.log(n); } }, list: [(x: string): void => { const n: number = x as any; console.log(n); }] };
export const list: (number | string)[] = [1], map = new Map<string, number | string>([["a", 1]]);
export function first(): void { const a: 1 = list[0] as 1; void a; for (const v of map.values()) { const b: 1 = v as 1; void b; } }
// in part: 5:84
