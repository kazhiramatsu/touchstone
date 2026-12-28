// open: 16:56, 16:57, 20:82, 20:83, 24:68, 28:60, 33:69, 33:70, 38:85, 38:86, 43:67, 43:68, 48:71, 48:72, 52:75, 52:76, 57:44, 57:45
// What a test says of a thing three names deep holds until the variable that they begin with is assigned: in the test itself, by the
// clause above, by a case, by the part of a pattern before it, by what a pattern is taken from, and by a loop before its steps or its next round.
class A { a = "a"; n: string | undefined = "a"; }
class B { b = "b"; n: number | undefined = 1; }
class In { q: A | B; constructor(q: A | B) { this.q = q; } }
class Mid { m: In; constructor(q: A | B) { this.m = new In(q); } }
class Top { t: Mid; constructor(q: A | B) { this.t = new Mid(q); } }
const one = new Top(new A()), two: any = new Top(new B());
function kept(x: Top): string {
  if (x.t.m.q instanceof B) { if (x.t.m.q.n) { const m: number = x.t.m.q.n; return String(m); } return "n"; }
  if (x.t.m.q.n) { const t: string = x.t.m.q.n; return t; }
  return "";
}
function inIf(x: Top): string {
  if (x.t.m.q instanceof A && (x = two)) return String((x.t.m.q as A).a);
  return "";
}
function inFor(x: Top): string {
  for (let i = 0; x.t.m.q instanceof A && (x = two) && i < 1; i++) return String((x.t.m.q as A).a);
  return "";
}
function fallen(x: Top): string {
  switch (x.t.m.q.n) { case "a": x = two; case "b": return typeof (x.t.m.q.n as string); }
  return "";
}
function inCase(x: Top): string {
  switch (x.t.m.q.n) { case (x = two, "a"): return typeof (x.t.m.q.n as string); }
  return "";
}
function parts(x: Top, v: any): string {
  let y: any;
  if (x.t.m.q instanceof A) { [x, y = x.t.m.q] = [v]; return String((y as A).a); }
  return "";
}
function taken(x: Top): string {
  let y: any;
  if (x.t.m.q instanceof A) { [y = x.t.m.q] = [(x = two, undefined)]; return String((y as A).a); }
  return "";
}
function steps(x: Top): string {
  let s = "";
  for (let i = 0; i < 1 && x.t.m.q instanceof A; i++, s += String((x.t.m.q as A).a)) { x = two; }
  return s;
}
function rounds(x: Top): string {
  let s = "";
  if (x.t.m.q instanceof A) for (let i = 0; i < 2; i++) { s += String((x.t.m.q as A).a); x = two; }
  return s;
}
function byDefault(x: Top): string {
  if (x.t.m.q instanceof A) switch (2 as number) { default: return String((x.t.m.q as A).a); case (x = two, 1): break; }
  return "";
}
function ends(x: Top): string {
  let s = "", k = 0;
  for (; x.t.m.q instanceof A; s += String((x.t.m.q as A).a)) { if (k++) x.t.m.q = new B(); }
  return s;
}
console.log(kept(one), kept(two), inIf(one), inFor(one), fallen(one), inCase(one), parts(one, two), taken(one), steps(one), rounds(one), byDefault(one), ends(new Top(new A())));
export {};
