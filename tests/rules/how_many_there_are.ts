// open: 11:1, 12:59, 12:110, 12:158, 16:104, 16:172, 19:1, 20:50, 20:109, 23:1, 24:68, 24:123, 26:9, 29:1, 32:9, 35:1, 37:60, 41:32, 41:44, 41:94, 42:52, 42:64, 42:87, 42:99, 42:122, 42:134
// `switch (xs.length)`: in each clause there are so many, or none of those that have been asked for (src/ranges.ts).
function each(xs: string[]): string {
  switch (xs.length) {
    case 0: return "none";
    case 1: { const a: string = xs[0]; return a; }
    case 2: { const a: string = xs[0], b: string = xs[1]; return a + b; }
    default: { const a: string = xs[0], z: string = xs[xs.length - 1], c: string = xs[2]; return a + z + c; }
  }
}
function another(xs: string[], ys: string[]): string {
  switch (xs.length) { case 2: { const a: string = xs[1], b: string = ys[1]; return a + b; } case 3: { const a: string = xs[3]; return a; } default: { const a: string = xs[0]; return a; } }
}
function goesOn(xs: string[]): string {
  let s = "";
  switch (xs.length) { case 3: { const a: string = xs[2]; s += a; } case 2: { const a: string = xs[1], b: string = xs[2]; s += a + b; } case 1: { const a: string = xs[0], b: string = xs[1]; s += a + b; } }
  return s;
}
function shorter(xs: string[]): string {
  switch (xs.length) { case 2: { xs.pop(); const a: string = xs[1]; return a; } case (xs.pop(), 3): { const a: string = xs[2]; return a; } }
  return "";
}
function index(xs: string[], i: number): string {
  switch (i) { case 0: return "first"; case xs.length - 1: { const a: string = xs[i]; return a; } case xs.length: { const a: string = xs[i]; return a; } }
  if (i < 0 || i > xs.length) return "";
  const a: string = xs[i];
  return a;
}
function whole(xs: string[], i: number): string {
  switch (i) { case 1: case 0: if (i < xs.length) { const a: string = xs[i]; return a; } return ""; case 2: return "2"; }
  if (i < 0 || i >= xs.length) return "";
  const a: string = xs[i];
  return a;
}
function changed(xs: string[], i: number): string {
  if (xs.length < 2) return "";
  switch (i) { case 5: return ""; case (i = 9, 1): { const a: string = xs[i]; return a; } }
  return "";
}
const lists = (): string[][] => [[], ["a"], ["a", "b"], ["a", "b", "c"], ["a", "b", "c", "d"]];
console.log(lists().map(each), lists().map((xs) => another(xs, ["c"])), lists().map(goesOn), lists().map(shorter));
for (const i of [-1, 0, 1, 2, 3, 0.5]) console.log(lists().map((xs) => index(xs, i)), lists().map((xs) => whole(xs, i)), lists().map((xs) => changed(xs, i)));
export {};
