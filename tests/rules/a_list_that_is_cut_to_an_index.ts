// open: 6:9, 6:28, 6:47, 8:14, 8:31, 9:66, 17:14, 17:31
// `xs.length = n` leaves no hole where n is known to be no more than the list has (src/ranges.ts), and the list has so many then.
function cutThere(xs: number[]): number {
  if (xs.length < 3) return 0;
  xs.length = 2;
  const v: number = xs[0], w: number = xs[1], u: number = xs[2];
  let all = v + w + (u ?? 0);
  for (const x of xs) { const m: number = x; all += m; }
  for (let i = xs.length - 1; i > 0; i--) { xs.length = i; const last: number = xs[i - 1]; all += last; }
  return all;
}
function longer(ys: number[], k: number): number {
  if (!ys.length) return 0;
  const n = ys.length + 1;
  let all = 0;
  if (k === 1) ys.length = n;
  for (const y of ys) { const m: number = y; all += m ?? 0; }
  return all;
}
class Held {
  xs = [1, 2, 3, 4, 5];
  again(): number {
    if (this.xs.length < 5) return 0;
    this.xs = [7, 8];
    if (!this.xs.length) return 0;
    const v: number = this.xs[this.xs.length >> 1];
    if (this.xs.length > 1) this.xs.length = 1;
    if (!this.xs.length) return 0;
    const w: number = this.xs[this.xs.length >> 1];
    return v + w;
  }
}
const lists = (): number[][] => [[], [1], [3, 1], [2, 2, 5], [9, 7, 5, 3, 1]], one = (f: (xs: number[]) => unknown): unknown[] => lists().map(f);
console.log(one(cutThere), longer([1, 2], 0), longer([1, 2], 1), new Held().again());
export {};
