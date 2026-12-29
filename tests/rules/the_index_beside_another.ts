// open: 7:51, 8:76, 10:65, 11:62, 14:66, 15:63, 16:51, 17:27, 23:55, 25:33, 30:32, 31:30, 33:9, 37:84, 40:26, 43:9, 43:30, 47:29, 48:27
// An index that is known to be one of an array's says something of the one beside it, and of the last; and what `indexOf` gives is
// one of them where it is not -1.
const c = (): boolean => Math.random() < 0.5;
export function pairs(xs: string[], also: string[]): void {
  for (let i = 0; i < xs.length - 1; i++) { const a: string = xs[i]!, b: string = xs[i + 1]!; void [a, b]; }
  for (let i = 0; i < xs.length - 1; i++) { const past: string = xs[i + 2]!; void past; }
  for (let i = 0; i <= xs.length - 2; i++) { const b: string = xs[i + 1]!, past: string = xs[i + 2]!; void [b, past]; }
  for (let j = 0; j < xs.length; j++) {
    for (let i = 0; i < j; i++) { const b: string = xs[i + 1]!, past: string = xs[i + 2]!; void [b, past]; }
    for (let i = 0; i <= j; i++) { const a: string = xs[i]!, past: string = xs[i + 1]!; void [a, past]; }
  }
  const last = xs.length - 1;
  for (let i = 0; i < last; i++) { const b: string = xs[i + 1]!, past: string = xs[i + 2]!; void [b, past]; }
  for (let i = 0; i <= last; i++) { const a: string = xs[i]!, past: string = xs[i + 1]!; void [a, past]; }
  if (last !== -1) { const a: string = xs[last]!, other: string = also[last]!; void [a, other]; }
  if (last !== 0) { const none: string = xs[last]!; void none; }
}
export function inTurn(xs: string[]): void {
  let i = 0;
  while (i < xs.length) { const a: string = xs[i++]!; void a; }
  i = 0;
  while (i < xs.length) { const a: string = xs[i++]!, past: string = xs[i++]!; void [a, past]; }
  i = 0;
  while (i < xs.length) { const past: string = xs[++i]!; void past; }
}
export function ends(xs: string[]): void {
  if (xs.length === 0) return;
  const last = xs.length - 1, before = xs.length - 2;
  const a: string = xs[last]!, none: string = xs[before]!;
  if (before !== -1) { const still: string = xs[before]!; void still; }
  xs.pop();
  const gone: string = xs[last]!;
  void [a, none, gone];
}
export function sought(xs: string[], p: string): void {
  const at = xs.indexOf(p), to = xs.findIndex((x) => x === p), cut = xs.findIndex((x) => { if (c()) xs.pop(); return x === p; });
  void cut;
  const by = xs.lastIndexOf(p);
  if (at !== -1) { const a: string = xs[at]!; void a; }
  if (by >= 0) { const a: string = xs[by]!; void a; }
  if (to < 0) return;
  const a: string = xs[to]!, none: string = xs[at]!;
  void [a, none];
}
export function soughtAndCut(xs: string[], p: string): void {
  const cut = xs.findIndex((x) => { if (c()) xs.pop(); return x === p; });
  if (cut !== -1) { const gone: string = xs[cut]!; void gone; }
}
for (let n = 0; n < 40; n++) {
  const make = (): string[] => ["a", "b", "c", "d"].slice(Math.floor(Math.random() * 5));
  for (const f of [inTurn, ends]) f(make());
  pairs(make(), make()); sought(make(), "c"); soughtAndCut(make(), "d");
}
