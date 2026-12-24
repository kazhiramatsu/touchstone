// open: 9:3, 9:10, 9:13, 9:75, 12:62, 12:70, 12:132, 14:26, 14:55, 16:25, 17:45, 17:63, 18:45, 18:74, 18:158, 18:175, 18:176, 18:179, 19:47, 19:151, 20:105
// A private name is one class's: another class has another property under the same text, and so has the class below.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
class Up {
  #x: A; #m(v: A): A { return v; } get #g(): A { return this.#x; } set #g(v: A) { this.#x = v; }
  static #s: A = a; static #t(v: any): any { return v; }
  constructor(x: any) { this.#x = x; }
  up(): any { return this.#x; } method(v: any): any { return this.#m(v); } getter(): any { return this.#g; } store(v: any): void { this.#g = v; }
  static of(o: any): boolean { return #x in o; } static same(o: any): any { return #x in o ? o : undefined; } static both(): any { return [Up.#s, Up.#t(b)]; }
  apart(): any { const { up } = this; void up; return [this.#x] = [this.#x]; }
}
class Down extends Up { #x: A; constructor(x: any, y: any) { super(x); this.#x = y; } down(): any { return this.#x; } }
{ const d = new Down(a, b), ok: A = d.up(), no: A = d.down(), gone: A = (d as any)["#x"]; see(ok); see(no); see(gone); }
{ const u = new Up(a), ok: A = u.method(a), no: A = new Up(a).method(b), g: A = u.getter(); see(ok); see(no); see(g); const v = new Up(a); v.store(b); const no1: A = v.up(), [s, t]: [A, A] = Up.both(); see(no1); see(s); see(t); }
{ const any_: any = Up.of(a) ? a : new Up(a), yes: Up = Up.same(any_), x: any = [a, new Up(a), new Down(a, b)][out.length % 3]; if (Up.of(x)) { const no: Up = x; void no; } void yes; see(Up.same(new Up(a)).up()); }
class Says { #x: any = 1; is(o: any): void { if (#x in o) { const ok: Says = o; void ok; } else { const no: Says = o; void no; } } } new Says().is(new Says()); new Says().is(a);
console.log("", out, new Up(a).apart().length);
