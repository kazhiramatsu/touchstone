// open: 11:133, 13:73, 15:60, 19:28, 19:55, 19:103, 20:28, 20:51, 20:65, 21:86, 21:160, 22:58, 22:97, 24:36, 24:95, 25:31, 25:110, 26:34, 26:81, 28:28, 28:137, 29:30, 29:71, 29:122, 30:38, 30:68, 30:129, 30:167, 30:174
// A class below one of the library's has its fields before anybody can look for them, for the library's constructor shows nobody what it makes.
// A collection does: it puts what it is given into itself by a method, which the class, or one below it, may have written itself.
class A { a = 1; }
class B { b = 1; }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : typeof x); };
class Failure extends Error { own = new A(); kind: string; constructor(readonly code: B, message: string) { super(message, { cause: code }); this.name = "Failure"; this.kind = "bad"; } }
class Lower extends Failure { more = new B(); constructor() { super(new B(), "lower"); } }
try { throw new Lower(); } catch (e) { if (e instanceof Failure) { const x: A = e.own, y: B = e.code, m: string = e.message, k: string = e.kind, n: string = e.name, s: string | undefined = e.stack; see(x); see(y); see(m); see(k); see(n); see(typeof s); } }
{ const e = new Lower(), x: B = e.more, m: string = new RangeError("x").message, all: any[] = new AggregateError([new A()]).errors, one: A = all[0]; see(x); see(m); see(one); }
class Several extends AggregateError { own = new A(); constructor(xs: B[]) { super(xs, "several"); } }
{ const e = new Several([new B()]), x: A = e.own, xs: any[] = e.errors, y: B = xs[0]; see(x); see(y); }
class Table extends Map<string, B> { own = new A(); constructor(readonly by: B) { super([["b", by]]); } }
{ const t = new Table(new B()), x: A = t.own, y: B = t.by, z: B = t.get("b")!; see(x); see(y); see(z); }
class Bag extends Set<B> { own = new A(); } { const x: A = new Bag([new B()]).own; see(x); }
class Day extends Date { own = new A(); constructor(readonly at: B) { super(0); } } { const d = new Day(new B()), x: A = d.own, y: B = d.at; see(x); see(y); }
// what the class says of a field without a value, and what is taken away
class Bare extends Error { override message!: string; declare own: A; } class Emptied extends Error { override message: string; constructor() { super("x"); } }
{ const e = new Bare("x"), m: string = e.message, x: A = e.own, n: string = new Emptied().message; see(m); see(x); see(n); }
{ const e: { message?: string } = new Failure(new B(), "x"); delete e.message; const m: string = e.message!; see(m); if (!Object.hasOwn(e, "message")) { const x: B = new A() as any; see(x); } }
{ const e = new Error("x"); if (!("cause" in e)) { const x: B = new A() as any; see(x); } const c: B = e.cause as any; see(c); }
// a collection that puts what it is given into itself by a method of the class's, of one below it, or by a getter
class Own extends Map<string, B> { own = new A(); override set(k: string, v: B): this { const x: A = this.own; see(x); return super.set(k, v); } } new Own([["b", new B()]]);
class Middle extends Set<B> { own = new A(); } class Below extends Middle { override add(v: B): this { const x: A = this.own; see(x); return super.add(v); } } new Below([new B()]);
class Asked extends WeakSet<B> { own = new A(); override get add(): any { const x: A = this.own; see(x); return super.add; } } new Asked([new B()]);
// and one whose constructor hands on what is being made, or that asks for it above `super(...)`
class Told extends Error { own: A; constructor() { super("x"); look(this); this.own = new A(); } } function look(t: Told): void { const x: A = t.own; see(x); } new Told();
class Within extends Error { own = new A(); constructor() { const f = (): A => this.own; super("x", { cause: f }); const x: A = f(); see(x); } } new Within();
class Held extends SuppressedError { first: A = asked(this.error); own = new A(); constructor() { super(() => this.own, 1); } } function asked(f: () => A): A { const x: A = f(); see(x); return x; } new Held();
console.log(seen.join());
