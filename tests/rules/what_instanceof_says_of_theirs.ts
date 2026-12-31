// open: 7:34, 7:34, 7:34, 7:34, 7:34, 7:34, 7:34, 10:75, 10:75, 18:1, 18:1, 18:44, 18:48, 18:65, 19:68, 22:47, 23:33, 25:37, 26:67, 27:1, 27:1, 29:22, 30:22, 30:46, 30:59, 34:69, 34:82, 35:57, 38:65, 38:73, 40:19, 40:19, 40:19, 42:58, 43:41
// as a library
// What a caller hands over as one of a class above, and `instanceof` finds to be one of the class, is one of theirs of that class: its fields are
// what the class says. It is the same object by either type, though: what the program puts there is found by both. And it may be one that the
// module has made.
export class A { kind = "a"; } class A1 extends A { two = 2; }
export class N { k: A = new A(); name = "n"; }
export class Txt extends N { value = "t"; kid: A = new A(); long(): number { return this.value.length; } }
export class Num extends N { value = 1; #own = 2; static of(n: N): number { return n instanceof Num ? n.#own + n.value : 0; } }
export class Big extends Num { big = 1n; } export class Far extends Num { far = 1; }
export function sum(n: N): number { if (n instanceof Num) return n.value; if (n instanceof Txt) return n.long() + n.value.length; return 0; }
export function either(n: Txt | Num): number { return n instanceof Num ? n.value : n.long(); }
export function stays(b: Big): bigint { if (b instanceof Num) return b.big; return 0n; }
export function twice(n: N): bigint { return n instanceof Num && n instanceof Big ? b(n) : 0n; }
export function b(n: Big): bigint { return n.big; }
export function within(o: { s: N; t?: { s: N } }): number { if (o.s instanceof Num) return o.s.value; if (o.t?.s instanceof Num) return o.t.s.value; return 0; }
export class Held { constructor(private s: N) { } get(): number { if (this.s instanceof Num) return this.s.value; return 0; } }
export function cast(n: N): number { const m = n as Num; return m.value; }
export function not(n: N): void { if (!(n instanceof Num)) { const m: Num = n as any; void m; } }
export function put(n: N): void { if (n instanceof Txt) { n.k = new A1(); n.kid = new A1(); } }
export function see(n: N): void {
  const k = n.k; if (k instanceof A1) { const s1: undefined = k.two as any; void s1; }
  if (n instanceof Txt) { const s2: undefined = n.kid as any; void s2; }
}
export function above(n: N): void { n.name = 1 as any; (n as any).far = "b"; }
export function below(n: N): void { if (n instanceof Txt) { const s4: string = n.name; void s4; } }
export function far(n: N): number { return n instanceof Far ? n.far : 0; }
export interface Named { nick: string }
export function name(n: Named): void { if (n instanceof Txt) (n as any).nick = 1; }
export function nick(n: Named): void { const s5: string = n.nick; void s5; }
class Other extends N { value = 1; }
// @ts-ignore
Other = Txt;
export function other(n: N): void { if (n instanceof Other) { const s6: number = n.value; void s6; } }
class Kept extends N { grow(by: number): number { const s7: string = by as any; void s7; return by; } more = 1; }
export function make(): N { return new Kept(); }
export function use(n: N): number { if (n instanceof Kept) { n.more = 2; return n.grow(1) + n.more; } return 0; }
export function box(n: N): void { if (n instanceof Box) { const s8: 1 = n.v; void s8; } }
export class Box<T> extends N { constructor(public v: T) { super(); } }
export class Up { up = "u"; }
export class Low extends Up { }
export function low(n: Up): void { if (n instanceof Low) n.up = 3 as any; }
export function up(n: Up): void { const s9: string = n.up; void s9; }
// nobody calls: 31:1
