// open: 7:33, 7:40, 8:14, 8:41, 8:48, 9:32, 9:39
// as a library
// Whoever imports a list, a map or a set puts into it what its type lets in.
export const list: (number | string)[] = [1];
export const map = new Map<string, number | string>([["a", 1]]), set = new Set<number | string>([1]);
export function first(): void {
  for (const v of list) { const n: 1 = v as 1; void n; }
  for (const v of map.values()) { const n: 1 = v as 1; void n; }
  for (const v of set) { const n: 1 = v as 1; void n; }
}
// in part: 8:19
