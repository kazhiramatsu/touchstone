// open: 8:11, 8:25, 9:16, 9:30, 10:15, 10:29, 11:20, 11:34, 21:14, 21:19, 21:19, 21:65, 24:14, 24:19, 24:19, 24:64, 33:58, 33:72
// What the program is called with for each element may make the list shorter: `find` and `findIndex` ask for each up to the length that
// there was in the beginning, and `map` leaves a hole. The other methods leave out what is gone.
const letters = (): string[] => ["a", "b", "c", "d"];
const no = (...xs: unknown[]): boolean => xs.length > 5;
export function sought(): void {
  const a = letters(), b = letters(), c = letters(), d = letters();
  a.find((x) => { const s: string = x; a.pop(); return no(s); });
  b.findIndex((x) => { const s: string = x; b.length = 0; return no(s); });
  c.findLast((x) => { const s: string = x; c.splice(0, 3); return no(s); });
  d.findLastIndex((x) => { const s: string = x; d.shift(); d.shift(); return no(s); });
}
export function another(): void {
  const a = letters(), b = letters();
  a.find((x) => { const s: string = x; b.pop(); return no(s); });
  b.pop();
  b.findIndex((x) => { const s: string = x; return no(s); });
}
export function left(): void {
  const a = letters(), b = letters(), c = letters(), d = letters();
  for (const x of a.map((x) => { a.pop(); return x; })) { const s: string = x; no(s); }
  for (const x of b.filter((x) => { const s: string = x; b.pop(); return !no(s); })) { const s: string = x; no(s); }
  for (const x of c.map((x) => { const s: string = x; return s; })) { const s: string = x; no(s); }
  for (const x of d.map(() => d.pop()).map(() => "x")) { const s: string = x; no(s); }
  c.pop();
  letters().forEach((x) => { const s: string = x; c.pop(); no(s); });
}
class Line {
  readonly all: string[] = letters();
  drop(): void { this.all.pop(); }
  has(q: string): boolean { return this.all.some((x) => { const s: string = x; this.drop(); return s === q; }); }
  first(): string | undefined { return this.all.find((x) => { const s: string = x; return no(s); }); }
  last(): string | undefined { return this.all.findLast((x) => { const s: string = x; this.drop(); this.drop(); return no(s); }); }
}
const line = new Line();
line.has("z"); line.first(); line.last();
sought(); another(); left();
