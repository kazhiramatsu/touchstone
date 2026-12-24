// open: 10:21, 10:39, 14:12, 14:63, 14:122, 19:9, 19:26, 19:43, 19:64, 19:91, 19:128, 19:137, 21:57, 21:82, 22:32, 24:9, 24:29, 24:49, 24:78, 25:79, 25:93, 25:110, 25:156, 26:28, 26:57, 26:59, 26:170, 29:73, 29:103, 29:104, 29:128, 29:159, 29:168, 31:9, 31:69
// What a class has itself: fields, methods, accessors and the blocks that run with it. A class below has all of that as
// well, until something is stored there under the name.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "function" ? "f" : "."; };
class Base {
  static ok: A = a; static no: A = b; static none: A; static 1: any = a; static "two words": any = b;
  static list: any[] = [this.ok]; static #count: any = a;
  static make(): any { return new this(); } static who(): any { return this; } static give(x?: any): any { return x; }
  static get v(): any { return this.#count; } static set v(x: any) { this.#count = x; }
  static { this.list.push(this.none); see(this.#count); const inner: A = Base.ok; see(inner); for (const x of [b]) { var last: A = x; } see(last!); }
  self(): any { return (this.constructor as any).mark; }
}
class Below extends Base { static mark: any = a; static other(): any { return super.who(); } static give(x?: any): any { return super.give(x); } }
class Lower extends Below { static { Below.mark = a; this.mark = b; } }
{ const ok: A = Base.ok, no: A = Base.no, none: A = Base.none, ok1: A = (Base as any)[1], no1: A = (Base as any)["two words"], ok2: A = Base.list[0]; see(ok); see(no); see(none); see(ok1); see(no1); see(ok2); }
// `this` is the class that is asked, and `new this()` one of that class
{ const p: Base = Base.make(), q: Below = Below.make(), r: Lower = Below.make(), s: Below = Base.who(), t: typeof Below = Below.who(), u: any = Below.other(); see(p.self()); see(q.self()); see(r); see(s); see(t); see(u === Below); }
{ const ok: A = Below.give(a), no: A = Below.give(b), bare: any = Base.give, gone: A = bare(a); see(ok); see(no); see(gone); }
// what is stored in the class below is its own, and the other does not see it
{ const ok: A = Below.mark, no: A = Lower.mark, ok1: A = new Below().self(), no1: A = new Lower().self(); see(ok); see(no); see(ok1); see(no1); }
{ class Own extends Base { } const o: any = Own; o.ok = b; o.fresh = b; const no: A = o.ok, ok: A = Base.ok, no1: A = o.fresh; see(no); see(ok); see(no1); Own.ok = b; }
{ const key: any = "mark", no: A = (Lower as any)[key], { mark: ok }: { mark: A } = Below, has: boolean = "mark" in Below; see(no); see(ok); see(has); Base.v = a; const v: A = Base.v; see(v); }
// a class becomes a text, and something to iterate over, by methods of its own
class Text { static toString(): string { see(this); return "t"; } } class Number_ { static valueOf(): any { see(b); return 1; } } class Each { static [Symbol.iterator](): any { see(this); return [b].values(); } }
see(`${Text}` + (Number_ as any)); for (const x of Each as any) { const no: A = x; see(no); } { const [no]: A[] = Each as any, all: A[] = [...(Each as any)], no1: A = all[0]!; see(no); see(no1); } see(String(Base).length > 0); see((Base as any).valueOf() === Base);
// what is no class has nothing of it, and what a function has from the library is not the class's
{ const name: A = Base.name as any, own: any = Base.hasOwnProperty, missing: A = (Base as any).missing; see(name); see(own); see(missing); if (typeof Base === "function") see(1); }
console.log("", out, Base.length, Below.name);
// in part: 29:103
