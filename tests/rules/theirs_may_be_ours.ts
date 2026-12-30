// open: 6:88, 6:138, 10:33, 11:28, 15:65, 17:64, 18:69, 19:115
// as a library
// What a caller hands over may be a thing that the module itself has given: behind a test or a cast it has what its own class has, or what stands
// in the literal, and its own methods run.
export class Animal { name = "a"; }
class Dog extends Animal { bark = 1; #tag = 2; tag(x: Animal, n: number): void { const r: string = (x as Dog).#tag as any; void r; const m: string = n as any; void m; } }
class Cat extends Animal { purr(n: number): void { const m: number = n; void m; } }
export function dog(): Animal { return new Dog(); }
export function seen(x: Animal): void {
  if (x instanceof Dog) { const q: string = x.bark as any; void q; x.tag(x, 1); }
  if ("bark" in x) { const p: string = x.bark as any; void p; }
  if (x instanceof Cat) x.purr(1);
}
export interface Named { name: string }
const kept = { name: "k", more: 1, run(n: number): void { const m: string = n as any; void m; } };
export function give(): Named { return kept; }
export function back(x: Named): void { if (x === kept) { const k: string = x.more as any; void k; x.run(3); } }
export function mine(f: () => void): void { if (f === mine) { const m: string = 1 as any; void m; } }
export class Own { #k = 1; same(o: Own): number { const u: number = o.#k; return u; } other(o: Own): void { const u: string = o.#k as any; void u; } }
// nobody calls: 7:1, 7:28
