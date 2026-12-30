// open: 3:34, 5:9, 5:13, 6:64, 9:80, 9:121, 10:35, 10:70, 10:125, 12:60, 12:194
// A `length` that no list has tells nothing of an index, nor does a `push` that is not the library's (src/ranges.ts).
function likeAList(xs: number[], ys: number[]): number {
  let all = 0;
  const n = ys.length;
  if (n + 1 <= xs.length) for (let i = 0; i <= n; i++) { const v: number = xs[i]; all += v ?? 0; }
  return all;
}
function puts(xs: number[], ys: number[]): number { const at = xs.push(1) - 1, v: number = xs[at], by = ys.push(1) - 1, w: number = ys[by]; return v + (w ?? 0); }
function notByAPush(xs: number[], ys: number[]): number { const at = ys.push(1) - 1; if (at >= 0 && at < xs.length) { const v: number = xs[at]; return v ?? 0; } return 0; }
const lists = (): number[][] => [[], [1], [3, 1], [2, 2, 5], [9, 7, 5, 3, 1]], one = (f: (xs: number[]) => unknown): unknown[] => lists().map(f);
console.log(one((xs) => likeAList(xs, [])), likeAList([1], { length: "20e-1" } as unknown as number[]), one((xs) => puts(xs, Object.assign([1], { push: () => 9 }))), one((xs) => notByAPush(xs, { push: () => 1.5 } as unknown as number[])));
export {};
