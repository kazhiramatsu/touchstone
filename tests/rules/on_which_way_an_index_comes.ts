// open: 9:9, 16:58, 22:39, 28:27, 33:70, 40:58, 46:9, 59:73, 65:50, 72:9, 80:25, 85:50, 90:39, 95:47, 101:47, 107:59, 114:9, 121:9, 124:1, 127:30, 131:30, 133:64, 139:52, 149:36, 154:97, 154:196, 161:30, 161:76, 163:47, 163:66, 173:9, 173:65, 178:73, 184:66, 192:36, 193:35, 194:28, 195:26, 196:32, 197:31, 198:29, 200:39, 202:42, 203:35, 204:43, 210:37, 210:68, 220:9, 220:56, 228:37, 232:41, 237:9, 237:39, 244:9, 248:56, 259:190
// The index is one of the list's own on one way through the function, and not on the other (src/ranges.ts). Where both are, nothing is asked.
const c = (k: number): boolean => k % 2 === 0;

function onOneWay(xs: number[], k: number): number {
  let i = Math.floor(k);
  if (c(k)) i = 0;
  if (xs.length < 1 || i < 0) return 0;
  const v: number = xs[i];
  return v ?? 0;
}
function onBoth(xs: number[], k: number): number {
  let i = 1;
  if (c(k)) i = 0; else if (c(k + 1)) i++;
  if (xs.length < 3) return 0;
  const v: number = xs[i], w: number = xs[c(k) ? 0 : 2], u: number = xs[c(k) ? i : 5];
  return v + w + (u ?? 0);
}
function laterRounds(xs: number[], k: number): number {
  let i = 0, all = 0;
  if (xs.length < 2) return 0;
  for (const by of [1, 2, 3]) { const v: number = xs[i]; all += (v ?? 0) * by; i = Math.floor(k); if (i < 0) i = 0; }
  return all;
}
function further(xs: number[]): number {
  let i = 0, all = 0, n = 0;
  if (xs.length < 2) return 0;
  while (n++ < 5) { const v: number = xs[i]; all += v ?? 0; i++; }
  return all;
}
function aHalfThen(xs: number[], k: number): number {
  let i = 0, all = 0;
  for (const by of [1, 2, 3]) { if (i >= 0 && i < xs.length) { const v: number = xs[i]; all += (v ?? 0) * by; } i = k; }
  return all;
}
function rowsBelow(grid: number[][]): number {
  let y = 0, all = 0;
  if (!grid.length) return 0;
  let x = grid[y].length;
  while (x > 0 && y + 1 < grid.length) { x--; y++; const v: number = grid[y][x]; all += v ?? 0; }
  return all;
}
function noNumber(xs: number[], k: number): number {
  const i = Math.floor(k);
  if (i < 0 || i >= xs.length) return 0;
  const v: number = xs[i];
  return v ?? 0;
}
function aNumber(xs: number[], k: number): number {
  const i = Math.floor(k);
  if (!(i >= 0 && i < xs.length)) return 0;
  const v: number = xs[i];
  if (!Number.isInteger(k) || k < 0 || k >= xs.length) return v;
  const w: number = xs[k];
  return v + w;
}
function allButOne(xs: number[]): number {
  let all = 0;
  for (let i = 0; i <= xs.length + 1; i++) if (i !== xs.length) { const v: number = xs[i]; all += v ?? 0; }
  for (let i = 0; i <= xs.length; i++) if (i !== xs.length) { const v: number = xs[i]; all += v; }
  return all;
}
function orElse(xs: number[], k: number): number {
  const i = Math.floor(k);
  if (i >= 0 && (i < xs.length || c(i))) { const v: number = xs[i]; return v ?? 0; }
  return 0;
}
function andAsWell(xs: number[], k: number): number {
  let i = 0;
  while (i < 3) i++;
  if (i >= xs.length && c(k)) return 0;
  const v: number = xs[i];
  if (i >= xs.length || c(k)) return v ?? 0;
  const w: number = xs[i];
  return v + w;
}
function crossed(xs: number[]): number {
  let lo = 0, hi = xs.length - 1;
  const mid = lo + ((hi - lo) >>> 1);
  if (mid >= 0) { const v: number = xs[mid]; return v ?? 0; }
  return 0;
}
function nextToTheMiddle(xs: number[]): number {
  let lo = 0, hi = xs.length - 1, all = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1, v: number = xs[mid + 1]; all += v ?? 0; lo = mid + 1; }
  return all;
}
function ofNone(xs: number[]): number {
  let all = 0;
  for (let i = 0; i < 3; i++) { const v: number = xs[i % xs.length]; all += v ?? 0; }
  return all;
}
function theLarger(xs: number[]): number {
  if (!xs.length) return 0;
  const a = xs.length - 1, b = xs.length + 1, v: number = xs[Math.max(a, b)], w: number = xs[Math.max(a, 0)], u: number = xs[Math.min(a, b)], t: number = xs[Math.min(5, a)];
  return (v ?? 0) + w + u + t;
}
function jumpedTo(xs: number[], k: number): number {
  let i = 5;
  if (!xs.length) return 0;
  switch (k) { case 1: i = 0; case 2: { const v: number = xs[i]; return v ?? 0; } case 3: { i = 0; const v: number = xs[i]; return v; } }
  return 0;
}
function askedFirst(xs: number[], k: number): number {
  let i = 0;
  if (!xs.length) return 0;
  switch (k) { case (i = 6, 4): return 0; case 3: { const v: number = xs[i]; return v ?? 0; } }
  return 0;
}
function leftBehind(xs: number[], k: number): number {
  let i = 0;
  if (!xs.length) return 0;
  way: { try { if (c(k)) break way; return 1; } finally { i = 77; } }
  const v: number = xs[i];
  return v ?? 0;
}
function brokenOff(xs: number[], k: number): number {
  let i = 0;
  if (xs.length < 2) return 0;
  while (i < 1) { if (c(k)) { i = 9; break; } i++; }
  const v: number = xs[i];
  return v ?? 0;
}
function goesOn(xs: number[], k: number): number {
  let i = 0;
  if (xs.length < 2) return 0;
  for (; i < 1; i++) { const v: number = xs[i]; if (c(k)) { i = -2; k++; continue; } if (v < 0) return v; }
  const v: number = xs[i];
  return v;
}
function aText(xs: number[], n: number): number {
  let all = 0;
  if (n + 1 <= xs.length) for (let i = 0; i <= n; i++) { const v: number = xs[i]; all += v ?? 0; }
  return all;
}
function theRoundBefore(xs: number[]): number {
  let i = 0, all = 0;
  const cut = (): void => { xs.length = 0; };
  for (const by of [1, 2, 3]) { if (i > 0) { const v: number = xs[i - 1]; all += (v ?? 0) * by; } i = xs.length; if (c(by)) cut(); }
  return all;
}
function theRoundBeforeThat(xs: number[]): number {
  let i = 0, all = 0;
  for (const by of [1, 2, 3]) { if (i > 0) { const v: number = xs[i - 1]; all += v * by; } i = xs.length; xs.push(by); }
  return all;
}
function below(xs: number[]): number {
  if (xs.length < 2) return 0;
  const i = xs.length > 2 ? 1 : 0, v: number = xs[-i], w: number = xs[-i + 1];
  return (v ?? 0) + (w ?? 0);
}
function bits(xs: number[], k: number): number {
  if (xs.length < 4) return 0;
  const v: number = xs[k & 3], i = xs.length - 1, w: number = xs[i & 6], u: number = xs[i | 0], t: number = xs[i | 1], far = 2 ** 31 * 2 + i, s: number = xs[(far >> 1) & 1], low = c(k) ? -1 : 0, r: number = xs[low & 5];
  return v + w + u + (t ?? 0) + s + (r ?? 0);
}
function outOfReach(xs: number[]): number {
  let i = 0;
  for (let k = 0; k < 4; k++) i = i * 65536 + 65535;
  const j = i >> 1, h = Math.floor(i / 2);
  if (j < xs.length) { const v: number = xs[j]; if (h < xs.length) { const w: number = xs[h]; return v + w; } if (v > 9) return v; }
  const a = 65536 * 40000, n = a >> 1, m = (2000000000 + 2000000000) >> 1;
  if (n < xs.length && m < xs.length) { const v: number = xs[n], w: number = xs[m]; return (v ?? 0) + (w ?? 0); }
  return 0;
}
const counted = { n: 1 };
let shared = 0;
function ofTheModule(xs: number[]): number {
  shared = 0;
  if (!xs.length) return 0;
  const turn = (): void => { shared = 9; };
  turn();
  const v: number = xs[shared], LAST = 0, w: number = xs[LAST], u: number = xs[counted.n];
  return (v ?? 0) + w + (u ?? 0);
}
function withinAnother(xs: number[]): number {
  let i = 0;
  const near = 0, get = (): number => { if (!xs.length) return 0; const v: number = xs[i], w: number = xs[near]; return (v ?? 0) + w; };
  i = 7;
  return get();
}
function another(xs: number[]): number {
  let ys = xs, i = xs.length - 1, all = 0;
  while (i >= 0) { ys = c(i) ? ys : []; const v: number = xs[i], w: number = ys[i]; all += v + (w ?? 0); i--; }
  return all;
}

function inBetween(xs: number[], k: number): number {
  let i = 0, all = 0, t: number | undefined = c(k) ? 1 : undefined;
  if (xs.length < 2) return 0;
  const f = c(k) ? c : undefined, on = { a: c(k) ? 1 : undefined };
  void (k > 2 && (i = 9)); { const v: number = xs[i]; all += v ?? 0; i = 0; }
  void (on.a ?? (i = 9)); { const v: number = xs[i]; all += v ?? 0; i = 0; }
  void f?.(i = 9); { const v: number = xs[i]; all += v ?? 0; i = 0; }
  t ??= (i = 9); { const v: number = xs[i]; all += v ?? 0; i = 0; }
  [i, all] = [9, all]; { const v: number = xs[i]; all += v ?? 0; i = 0; }
  ({ i } = { i: 9 }); { const v: number = xs[i]; all += v ?? 0; i = 0; }
  for (i of [1, 9]) { const v: number = xs[i]; all += v ?? 0; }
  i = 0;
  const { a = (i = 9) } = on; { const v: number = xs[i]; all += v ?? 0; i = 0; }
  { const v: number = xs[i]; all += v; }
  i = 9; void (on.a ?? (i = 0)); { const v: number = xs[i]; all += v ?? 0; }
  i = 9; void f?.(i = 0); { const v: number = xs[i]; all += v ?? 0; }
  i = 9; t = on.a; t ??= (i = 0); { const v: number = xs[i]; all += v ?? 0; }
  return all + a;
}
function neverSet(xs: number[]): number {
  let all = 0;
  if (!xs.length) return 0;
  for (let n = 0; n < 2; n++) { let i!: number; if (n > 0) { const v: number = xs[i]; all += v ?? 0; } i = 0; }
  return all;
}
function shorterThenAsked(xs: number[]): number {
  let all = 0;
  while (xs.length > 1) { xs.pop(); if (xs.length > 0) { const v: number = xs[xs.length >> 1]; all += v; } }
  return all;
}
function putBehind(xs: number[], ys: number[]): number {
  xs.push(...ys);
  const v: number = xs[xs.length - 1], copy = [...ys], w: number = copy[0];
  copy.push(...ys, 1);
  const u: number = copy[copy.length - 1];
  return (v ?? 0) + (w ?? 0) + u;
}
function eitherOfTwo(xs: number[], k: number): number {
  if (xs.length < 2) return 0;
  if (k === 0 || k === 1) { const v: number = xs[k]; return v; }
  if (k === 2 || k === 0.5) { const v: number = xs[k]; return v ?? 0; }
  return 0;
}
function betweenTwo(xs: number[], k: number): number {
  if (k >= 1 && k <= xs.length) { const v: number = xs[k - 1]; return v ?? 0; }
  return 0;
}
function cutOff(xs: number[], k: number): number {
  if (!(k >= 0 && k < xs.length)) return 0;
  const w: number = xs[Math.ceil(k)], u: number = xs[Math.floor(k + 1)];
  if (k <= xs.length - 1) { const v: number = xs[Math.floor(k)], t: number = xs[Math.round(k)], r: number = xs[Math.ceil(k)]; return v + t + r; }
  return (w ?? 0) + (u ?? 0);
}
async function turns(): Promise<number[]> {
  const all: Promise<number>[] = [];
  for (let k = 0; k < 3; k++) {
    var n = k * 5;
    const near = k, later = async (): Promise<number> => {
      const ys = [1, 2, 3];
      let i = 0, sum = 0;
      if (n >= 0 && n < ys.length) { await null; const v: number = ys[n >> 1]; sum += v ?? 0; }
      if (Number.isInteger(near) && near >= 0 && near < ys.length) { await null; const v: number = ys[near], w: number = ys[i]; sum += v + w; i = 5; }
      return sum;
    };
    all.push(later());
  }
  return Promise.all(all);
}

const lists = (): number[][] => [[], [1], [3, 1], [2, 2, 5], [9, 7, 5, 3, 1]], one = (f: (xs: number[]) => unknown): unknown[] => lists().map(f), two = (f: (xs: number[], k: number) => unknown): unknown[] => [0, 1, 2, 3, 0.5, 1.5, 7, NaN].map((k) => one((xs) => f(xs, k)));
console.log(two(onOneWay), two(onBoth), two(laterRounds), one(further), two(aHalfThen), rowsBelow([[1, 2, 3], [4], []]), rowsBelow([]), two(noNumber), two(aNumber), one(allButOne), two(orElse), two(andAsWell));
console.log(one(crossed), one(nextToTheMiddle), one(ofNone), one(theLarger), two(jumpedTo), two(askedFirst), two(leftBehind), two(brokenOff), two(goesOn), two(aText), one((xs) => aText(xs, "20e-1" as unknown as number)));
console.log(one(theRoundBefore), one(theRoundBeforeThat), one(below), two(bits), one(outOfReach), one(ofTheModule), one(withinAnother), one(another));
console.log(two(inBetween), one(neverSet), one(shorterThenAsked), one((xs) => putBehind(xs, [])), one((xs) => putBehind(xs, [3])), two(eitherOfTwo), two(cutOff), two(betweenTwo));
turns().then((all) => console.log(all));
export {};
