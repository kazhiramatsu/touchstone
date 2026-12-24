// T13: more values from outside a hierarchy behind its class type, which the structural flows do not see.
class A {
  items: number[] = [1, 2];
  count(): number { return this.items.length; }
}
function size(a: A): number {
  let n = 0;
  for (let i = 0; i < 1; i++) n += a.items.length;
  return n;
}
function attempt(f: () => unknown): string {
  try { return String(f()); } catch (e) { return String(e).split(":")[0] ?? ""; }
}
// (a) a cast to a type parameter inside a generic function: `load<A>(text)` is typed A
function load(text: string): A { const data: unknown = JSON.parse(text); const a = new A(); if (typeof data === "object" && data !== null) { const items = (data as { items?: unknown }).items; if (Array.isArray(items)) for (let i = 0; i < 3; i++) { const v = items[i]; if (typeof v === "number") a.items.push(v); } } return a; }
const loaded = load('{"pad":"a string of more than a few units","items":[7,8,9]}');
// (b) a tuple mutated in place: `t[0]` is typed A and holds the other member
interface Plain { pad: string; items: number[]; }
const plain: Plain = { pad: "a string of more than a few units", items: [7, 8, 9] };
const t: [A, Plain] = [new A(), plain];
const first: A | Plain | undefined = t[0];
if (!(first instanceof A)) throw new Error("no A");
console.log(new A().count(), attempt(() => size(loaded)), attempt(() => loaded.items.length), attempt(() => size(first)), attempt(() => first.items.length));
