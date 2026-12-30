// A parameter is an index from the beginning where the function is only ever called by its name, and with one each time; and it stays one where nothing else is ever put into it.
const xs: readonly string[] = ["a", "b", "c"];
function from(ts: readonly string[], i: number): string { let s = ""; while (i < ts.length) { const t: string = ts[i++]!; s += t; } return s; }
const last = (ts: readonly string[], n: number): string => { if (n < ts.length) { const t: string = ts[n]!; return n + 1 < ts.length ? last(ts, n + 1) : t; } return ""; };
// (a variable that is counted up, by a function too, and one that is chosen)
let at = 0;
const step = (): void => { at += 1; };
step();
// (what a function takes from another one, which goes on with it later)
function nested(ts: readonly string[], i: number, then: (s: string) => string): string {
  while (i < ts.length) { const t: string = ts[i++]!; if (t === "b") return nested(["x"], 0, (s) => s + nested(ts, i, then)); }
  return then("");
}
// (one that another goes down to)
function down(ts: readonly string[], i: number): string { let s = ""; for (let j = ts.length - 1; j >= i; j--) { const t: string = ts[j]!; s += t; } return s; }
console.log(down(xs, 0), down(xs, 1));
console.log(from(xs, 0), from(xs, at), from(xs, at > 1 ? at : 2), last(xs, 0), nested(xs, 0, (s) => s));
// (a generator goes on with it where it was)
function* each(ts: readonly string[], i: number): Generator<string, void> { while (i < ts.length) { const t: string = ts[i++]!; yield t; } }
console.log([...each(xs, 0)].length, [...each(xs, 1)].length);
export {};
