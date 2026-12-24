// open: 21:9, 21:23, 21:37, 21:55, 21:99, 21:101, 21:126, 22:50, 22:145, 22:171, 24:74, 24:137, 26:47, 26:83, 31:77, 32:79, 33:30, 33:47, 35:9, 35:85, 37:171, 37:184, 37:197, 38:78, 38:124, 38:169, 41:70
// What an accessor gives is what its function gives at that time, and what is stored there is given to the other one. Each
// `ok` is an A and each `no` a B.
class A { a: string = "a"; kind: string = "a"; }
class B { b: string = "b"; kind: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
class Held {
  kept: any; asked: any; log: any[] = [];
  get v(): any { this.asked = this; return this.kept; }
  set v(x: any) { this.kept = x; }
  get only(): any { return b; }
  set none(x: any) { this.log.push(x); }
  get itself(): any { return this; }
  get fn(): any { return (x: any): any => x; }
  get me(): any { return function (this: any): any { return this; }; }
}
// each object by itself, in every way to read and to store
const h1 = new Held(), h2 = new Held(), key: any = "v"; h1.v = a; h2.v = b;
{ const ok: A = h1.v, no: A = h2.v, ok1: A = h1["v"], no1: A = (h2 as any)[key], { v: ok2 } = h1, { v: no2 }: { v: A } = h2, x: A = ok2; see(ok); see(no); see(ok1); see(no1); see(no2); see(x); }
{ const h3: any = new Held(); h3[key] = b; const no: A = h3.kept; see(no); ({ v: h3.v } = { v: a }); h3["v"] = a; h3.v ??= a; h3.v += ""; const was: Held = h1.asked; see(was.v); }
// what has only one of the two: nothing is kept, nothing is read
{ const h: any = new Held(); try { h.only = a; } catch { see(1); } const no: B = h.only; h.none = a; const nothing: undefined = h.none, put: A = h.log[0]; see(no); see(nothing); see(put); }
// what is called is read first, and has the object for its `this`
{ const h: any = new Held(), ok: A = h.fn(a), no: A = h.fn(b), me: Held = h.me(), it: Held = h.itself.itself; see(ok); see(no); see(me.itself.fn(1)); void it; }
// below: one that is written again hides both, and a method, a field and a property of the object's own hide it too
class Half extends Held { get v(): any { return a; } }
class Other extends Held { set v(x: any) { this.asked = x; } }
class Whole extends Held { override v: any = b; constructor() { super(); this.v = a; } }
{ const half: any = new Half(); try { half.v = b; } catch { see(1); } const ok: A = half.v, none: undefined = half.kept; see(ok); see(none); }
{ const other = new Other(); other.v = b; const nothing: undefined = other.v, no: A = other.asked; see(nothing); see(no); }
{ const whole = new Whole(), no: A = whole.v, none: undefined = whole.kept; see(no); see(none); }
class Method { m(): any { return a; } } class Gives extends Method { get m(): any { return (): any => b; } } class Again extends Gives { m(): any { return a; } }
{ const no: A = new Gives().m(), ok: A = new Again().m(), up: Method = new Gives(), no1: A = up.m(); see(no); see(ok); see(no1); }
// an object's own
{ const o: any = { kept: a, get v() { return this.kept; }, set v(x: any) { this.kept = x; }, get ["w"](): any { return b; }, get 1(): any { return a; } }; o.v = a; const ok: A = o.v, no: A = o.w, ok1: A = o[1]; see(ok); see(no); see(ok1); }
{ const o: any = { set v(x: any) { see(x); this.put = x; } }; o.v = b; const no: A = o.put; see(no); if ("v" in o) { const p: A = o; void p; } if (!("v" in o)) { const p: A = o; void p; } }
// a tag behind one says nothing of the next time, and an object that has one has the name
let turn = 0; class Turns { get kind(): string { return turn++ % 2 ? "a" : "b"; } }
{ const t: any = turn ? a : new Turns(); if (t.kind === "a") { const no: A = t; see(no); } if (t instanceof Turns && "kind" in t) { const is: Turns = t; void is; } if (!("only" in h1)) see(1); }
console.log("", out);
