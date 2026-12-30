// open: 15:64, 16:57, 19:43, 20:53, 26:44, 26:49
// as a library
// `to.a = from.a` reads first and stores then, so what a test has said of `from.a` still holds there, also where the two may be one object.
interface Part { a?: string; n?: number }
export function copy(to: Part & { all: Record<string, number> }, from: Part, k: string): void {
  if (from.a !== undefined) to.a = from.a.trim();
  to.n = from.n !== undefined ? from.n * 2 : 0;
  if (from.n !== undefined) to.all[k] = from.n;
  if (from.n !== undefined) to.n += from.n * 4;
}
export function swap(p: { a?: string; b?: string }): void { if (p.a !== undefined && p.b !== undefined) [p.a, p.b] = [p.b.trim(), p.a.trim()]; }
export function named(p: { a?: string; b?: string }): void { if (p.a !== undefined && p.b !== undefined) ({ x: p.a, y: p.b } = { x: p.b.trim(), y: p.a.trim() }); }
// (here it has been stored before)
export function twice(to: Part, from: Part): void {
  if (from.a !== undefined) for (let i = 0; i < 2; i++) to.a = from.a.trim() ? undefined : "b";
  if (from.a !== undefined) to.a = ((to.a = undefined), from.a.trim());
}
export function taken(to: Part, from: Part): void {
  if (from.a !== undefined) [to.a, to.n = from.a.length] = [undefined];
  if (from.a !== undefined) { [to.a] = [undefined]; from.a.trim(); }
}

const p = { a: " a ", n: 1, all: {} as Record<string, number> };
copy(p, p, "b"); console.log(p);
const q = { a: "a ", b: " b" }; swap(q); console.log(q); named(q); console.log(q);
for (const f of [twice, taken]) for (const x of [{ a: "a" }, { a: " " }]) try { f(x, x); console.log(x); } catch (e) { console.log(e instanceof TypeError); }
