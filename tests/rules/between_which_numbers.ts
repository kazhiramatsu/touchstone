// open: 160:61, 165:97, 170:87, 173:1, 176:39, 181:38, 186:66, 191:50, 196:87, 201:43, 204:47, 207:90, 212:43, 212:116, 218:48, 218:95, 225:9, 231:67, 235:9, 241:44, 249:9, 254:89, 254:108, 256:9, 265:62, 271:91, 273:30, 275:67, 280:73, 284:89, 284:108, 286:39, 289:79, 290:111, 290:141, 291:109, 292:153, 302:66, 302:84, 303:261
// What an index may be is worked out by going through the function: from what its variables are given, and from every test on the way (src/ranges.ts).
// In the first half each index is one of the list's own. In the second there is a list, or a number, with which it is not.
const c = (k: number): boolean => k % 2 === 0;

// ----- by halves
function closed(xs: number[], x: number): number {
  let lo = 0, hi = xs.length - 1;
  while (lo <= hi) { const mid = (lo + hi) >>> 1, v: number = xs[mid]; if (v === x) return mid; if (v < x) lo = mid + 1; else hi = mid - 1; }
  return ~lo;
}
function halfOpen(xs: number[], x: number): number {
  let lo = 0, hi = xs.length;
  while (lo < hi) { const mid = Math.floor((lo + hi) / 2), v: number = xs[mid]; if (v < x) lo = mid + 1; else hi = mid; }
  return lo;
}
function fromBelow(xs: number[], x: number): number {
  let lo = -1, hi = xs.length;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1, v: number = xs[mid]; if (v < x) lo = mid; else hi = mid; }
  return hi;
}
function apart(xs: number[], x: number): boolean {
  let lo = 0, hi = xs.length - 1;
  while (lo <= hi) { const mid = lo + ((hi - lo) >> 1), v: number = xs[mid]; if (v === x) return true; if (v < x) lo = mid + 1; else hi = mid - 1; }
  return false;
}
function belowTheMiddle(xs: number[]): number {
  let lo = -1, hi = xs.length, n = 0;
  while (hi - lo > 0 && n < 9) { const mid = Math.floor((lo + hi) / 2); if (mid >= 0) { const v: number = xs[mid]; n += v; } hi--; }
  return n;
}
// ----- two that go towards each other, and what is put there
function turned(xs: number[]): number {
  for (let i = 0, j = xs.length - 1; i < j; i++, j--) [xs[i], xs[j]] = [xs[j], xs[i]];
  let all = 0;
  for (const x of xs) { const n: number = x; all += n; }
  return all;
}
function same(s: string): boolean {
  let i = 0, j = s.length - 1;
  while (i < j) { const a: string = s[i], b: string = s[j]; if (a !== b) return false; i += 1; j -= 1; }
  return true;
}
// ----- sorts
function bubble(xs: number[]): number[] {
  const n = xs.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < n - i - 1; j++) { const a: number = xs[j], b: number = xs[j + 1]; if (a > b) { xs[j] = b; xs[j + 1] = a; } }
  return xs;
}
function insertion(xs: number[]): number[] {
  for (let i = 1; i < xs.length; i++) {
    const v: number = xs[i];
    let j = i - 1;
    while (j >= 0) { const w: number = xs[j]; if (w <= v) break; xs[j + 1] = w; j--; }
    xs[j + 1] = v;
  }
  return xs;
}
function least(xs: number[]): number {
  let at = 0;
  for (let i = 1; i < xs.length; i++) { const a: number = xs[i], b: number = xs[at]; if (a < b) at = i; }
  return at;
}
function once(xs: number[]): number {
  if (!xs.length) return 0;
  let k = 1;
  for (let i = 1; i < xs.length; i++) { const v: number = xs[i]; if (v !== xs[i - 1]) { xs[k] = v; k++; } }
  let all = 0;
  for (const x of xs) { const n: number = x; all += n; }
  return all;
}
class Heap {
  items: number[] = [];
  put(v: number): void {
    this.items.push(v);
    let i = this.items.length - 1;
    while (i > 0) { const up = (i - 1) >> 1, a: number = this.items[up], b: number = this.items[i]; if (a <= b) return; this.items[up] = b; this.items[i] = a; i = up; }
  }
  down(): void {
    const xs = this.items, n = xs.length;
    let i = 0;
    while (true) {
      let k = 2 * i + 1;
      if (k >= n) return;
      if (k + 1 < n) { const a: number = xs[k], b: number = xs[k + 1]; if (b < a) k++; }
      const a: number = xs[i], b: number = xs[k];
      if (a <= b) return;
      xs[i] = b; xs[k] = a; i = k;
    }
  }
}
// ----- any of them, what is left of a division, the smaller of two
function mixed(xs: number[]): number {
  for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), a: number = xs[i], b: number = xs[j]; xs[i] = b; xs[j] = a; }
  if (xs.length === 0) return 0;
  const any: number = xs[Math.floor(Math.random() * xs.length)];
  return any * 0;
}
function around(xs: number[], many: number): number {
  let all = 0;
  if (xs.length) for (let i = 0; i < many; i++) { const v: number = xs[(i + 1) % xs.length]; all += v; }
  return all;
}
function smaller(xs: number[], ys: number[]): number {
  let all = 0;
  for (let i = Math.min(xs.length, ys.length) - 1; i >= 0; i--) { const a: number = xs[i], b: number = ys[i]; all += a * b; }
  return all;
}
function larger(xs: number[], to: number): number {
  let i = 0;
  while (i < xs.length && i < to) i++;
  if (xs.length < 2) return 0;
  const v: number = xs[Math.max(0, 1)], w: number = xs[i > 0 ? i - 1 : 0], k = xs.indexOf(v), last: number = k > 0 ? xs[k - 1] : w, half: number = xs[xs.length >> 1];
  return v + last + half;
}
// ----- lists that are made
function sums(xs: number[]): number {
  const n = xs.length, to: number[] = new Array(n + 1).fill(0), from = Array.from({ length: n }, () => 1);
  for (let i = 1; i <= n; i++) { const a: number = to[i - 1], b: number = xs[i - 1], one: number = from[i - 1]; to[i] = a + b * one; }
  const all: number = to[n];
  return all;
}
function top(xs: number[]): number {
  const at = xs.push(4) - 1, v: number = xs[at];
  xs.push(5, 6);
  const w: number = xs[xs.length - 3], three = [1, 2, 3], u: number = three[at > 3 ? 2 : 0];
  return v + w + u;
}
// ----- on ways through that are not straight
function options(args: string[]): string {
  let out = "", i = 0;
  each: while (i < args.length) {
    const a: string = args[i];
    switch (a) {
      case "-o": if (i + 1 >= args.length) break each; { const v: string = args[++i]; out = v; } break;
      case "-x": i++; continue each;
      default: { const again: string = args[i]; out += again; }
    }
    const read: string = args[i];
    out += read.length;
    i++;
  }
  return out;
}
function through(xs: number[]): number {
  let i = 0, all = 0;
  do {
    if (i >= xs.length) break;
    try { const v: number = xs[i]; all += v; if (v < 0) continue; } finally { const v: number = xs[i]; all += v * 0; }
    const w: number = xs[i];
    all += w;
  } while (++i < 9);
  for (let j = xs.length; j--;) { const v: number = xs[j]; all += v; }
  return all;
}

// ===== and these are not there, for some
function tooFar(xs: number[]): number {
  let lo = 0, hi = xs.length, n = 0;
  while (lo <= hi && n++ < 9) { const mid = (lo + hi) >> 1, v: number = xs[mid]; if (v === undefined) return -1; lo = mid + 1; }
  return lo;
}
function cutTowardsZero(xs: number[]): number {
  let lo = -1, hi = xs.length, n = 0;
  while (hi - lo > 0 && n++ < 9) { const mid = Math.trunc((lo + hi) / 2); if (mid >= 0) { const v: number = xs[mid]; if (v === undefined) return -1; } hi--; }
  return n;
}
function withoutASign(xs: number[]): number {
  let lo = -1, hi = xs.length, n = 0;
  while (hi - lo > 0 && n++ < 9) { const mid = (lo + hi) >>> 1; if (mid >= 0) { const v: number = xs[mid]; if (v === undefined) return -1; } hi--; }
  return n;
}
function crossed(xs: number[], at: number): number {
  let lo = 0, hi = xs.length - 1;
  if (at > 0) hi = 0;
  const mid = lo + ((hi - lo) >>> 1), v: number = xs[mid];
  return v;
}
function behind(xs: number[]): number {
  let i = 0, all = 0;
  while (i < xs.length) { i++; const v: number = xs[i]; all += v ?? 0; }
  return all;
}
function shorter(xs: number[]): number {
  let lo = 0, hi = xs.length - 1, all = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1; xs.pop(); const v: number = xs[mid]; all += v ?? 0; lo = mid + 1; }
  return all;
}
function shorterThen(xs: number[]): number {
  let lo = 0, hi = xs.length - 1, all = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1, v: number = xs[mid]; all += v ?? 0; lo = mid + 1; xs.pop(); xs.pop(); }
  return all;
}
function called(xs: number[]): number {
  const cut = (): void => { xs.length = 0; };
  for (let i = xs.length - 1; i >= 0; i--) { const j = i >> 1; if (c(i)) cut(); const v: number = xs[j]; if (v === undefined) return -1; }
  return 0;
}
function half(xs: number[], by: number): number {
  let i = by, all = 0;
  while (i >= 0 && i < xs.length) { const v: number = xs[i]; all += v ?? 0; i++; }
  return all;
}
function ofNone(xs: number[]): number { const v: number = xs[Math.floor(Math.random() * xs.length)]; return v ?? 0; }
function oneMore(xs: number[]): number {
  let all = 0;
  for (let i = xs.length - 1; i > 0; i--) { const j = i + Math.floor(Math.random() * 2), v: number = xs[j]; all += v ?? 0; }
  return all;
}
function left(xs: number[], many: number): number {
  let all = 0;
  for (let i = -2; i < many; i++) { const v: number = xs[i % xs.length]; all += v ?? 0; if (xs.length > 0) { const w: number = xs[i % xs.length]; all += w ?? 0; } }
  return all;
}
function inOrder(xs: number[]): number {
  let i = 0;
  if (xs.length < 2) return 0;
  const j = i + (i = 7, 1), v: number = xs[j], w: number = xs[i], both = [xs[1], (i = 9, 0)], u: number = xs[i];
  return v + (w ?? 0) + (u ?? 0) + both.length;
}
function falls(xs: number[], k: number): number {
  let i = 0;
  if (xs.length < 2) return 0;
  switch (k) { case 1: i = 1; case 2: { const v: number = xs[i]; i = v ? 7 : 8; break; } case 3: i = 5; break; case (i = 6, 4): return 0; }
  const v: number = xs[i];
  return v ?? 0;
}
function thrown(xs: number[]): number {
  let i = 0, all = 0;
  if (!xs.length) return 0;
  try { i = 99; if (c(xs.length)) throw 1; i = 0; } catch { const v: number = xs[i]; all += v ?? 0; i = 0; }
  const v: number = xs[i];
  all += v;
  way: { try { if (c(all | 0)) break way; } finally { i = 77; } }
  const w: number = xs[i];
  return all + (w ?? 0);
}
function goesOn(xs: number[]): number {
  let i = 0, all = 0;
  if (!xs.length) return 0;
  rows: for (const k of [1, 2, 3]) { const v: number = xs[i]; all += v ?? 0; for (;;) { i = 4; if (c(k)) continue rows; i = 0; break; } }
  return all;
}
function elsewhere(xs: number[]): number {
  let i = 0;
  const set = (): void => { i = 9; };
  if (!xs.length) return 0;
  set();
  const v: number = xs[i];
  return v ?? 0;
}
function another(xs: number[], ys: number[]): number {
  let all = 0;
  for (let i = xs.length - 1; i >= 0; i--) { const j = i >> 1; if (c(i)) xs = ys; const v: number = xs[j], w: number = xs[(xs = [], j)]; all += (v ?? 0) + (w ?? 0); }
  xs = [1];
  const v: number = xs[(xs = [1, 2, 3], xs.push(4) - 1)];
  return all + (v ?? 0);
}
function rows(grid: number[][]): number {
  let all = 0;
  for (let y = 0; y < grid.length; y++) {
    let x = grid[y].length;
    while (x > 0) { x--; const v: number = grid[y][x]; all += v; }
    x = grid[y].length;
    if (y + 1 < grid.length) while (x > 0) { x--; y++; const v: number = (grid[y] ?? [])[x]; all += v ?? 0; if (y > 5) return all; }
  }
  return all;
}
class Row {
  xs = [1, 2, 3];
  last(): number { let j = this.xs.length - 1; if (j >= 0) { j >>= 1; this.xs = []; const v: number = this.xs[j]; return v ?? 0; } return 0; }
}
function given(xs: number[], n: number): number {
  let all = 0;
  if (n <= xs.length) for (let i = 0; i + 1 < n + 1; i++) { const v: number = xs[i]; all += v ?? 0; if (i > 40) break; }
  return all;
}
function largerOf(xs: number[], ys: number[]): number {
  let all = 0;
  for (let i = Math.max(xs.length, ys.length) - 1; i >= 0; i--) { const v: number = xs[i]; all += v ?? 0; }
  return all;
}
function madeOf(k: number): number {
  const to = Array.from({ length: k }, () => 1), more: number[] = new Array(3).fill(0), v: number = to[k], w: number = more[3];
  let all = 0;
  for (let i = 0; i < k; i++) { const u: number = to[i]; all += u; }
  return all + (v ?? 0) + (w ?? 0);
}
function notThere(xs: number[], x: number): number { const k = xs.indexOf(x), v: number = xs[k]; return v ?? 0; }
function either(xs: number[], k: number): number { const i = c(k) ? 0 : k; if (xs.length < 2) return 0; const v: number = xs[i], j = i - 1, w: number = xs[-j]; return (v ?? 0) + (w ?? 0); }
function unlike(xs: number[]): number { let i = 0; while (i !== xs.length) { i++; if (i > 5) break; } const v: number = xs[i]; return v ?? 0; }
function growing(xs: number[]): number { const n = xs.length - (xs.push(1), xs.push(2), 0), v: number = xs[n], less = xs.length !== xs.push(7) ? 1 : 0, w: number = xs[n + 2 + less]; return v + (w ?? 0); }

const lists = (): number[][] => [[], [1], [3, 1], [2, 2, 5], [9, 7, 5, 3, 1]], one = (f: (xs: number[]) => unknown): unknown[] => lists().map(f);
console.log(one((xs) => closed(xs, 3)), one((xs) => halfOpen(xs, 3)), one((xs) => fromBelow(xs, 3)), one((xs) => apart(xs, 3)), one(belowTheMiddle), one(turned), ["", "a", "ab", "aba"].map(same));
console.log(one(bubble), one(insertion), one(least), one(once), one(mixed), one((xs) => around(xs, 4)), one((xs) => smaller(xs, [1, 2])), one((xs) => larger(xs, 3)), one(sums), one(top), one(through));
const heap = new Heap();
for (const x of [5, 3, 8, 1]) heap.put(x);
heap.items[0] = 9;
heap.down();
console.log(heap.items, [["-o"], ["-o", "x"], ["-x"], ["a", "-x", "b"]].map(options));
console.log(one(tooFar), one(cutTowardsZero), one(withoutASign), [[1, 2], [3]].map((xs) => crossed(xs, xs.length - 1)), one(behind), one(shorter), one(shorterThen), one(called), one((xs) => half(xs, 0.5)), one(ofNone).length, one(oneMore).length);
console.log(one((xs) => left(xs, 3)), one(inOrder), [1, 2, 3, 4].map((k) => falls([1, 2], k)), one(thrown), one(goesOn), one(elsewhere), one((xs) => another(xs, [])), rows([[1], [2, 3], [4]]), new Row().last(), one((xs) => given(xs, 1)), one((xs) => given(xs, "2" as unknown as number)));
console.log(one((xs) => largerOf(xs, [1, 2])), madeOf(2), madeOf(2.5), one((xs) => notThere(xs, 3)), one((xs) => either(xs, 5)), one(unlike), one(growing));
export {};
