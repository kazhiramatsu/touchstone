// open: 16:85, 16:103, 17:67, 18:64, 19:80, 20:146, 22:80, 22:98, 25:71, 25:83, 25:101, 26:71, 26:116, 27:41, 27:76, 28:62
// `new.target` is the class that is made an instance of, in the constructors of those above it too and in the arrow functions
// there, and undefined in any other function; `Reflect.construct(C, args)` makes what `new C(...args)` does.
class A { a: string = "a"; }
class B { b: string = "b"; }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "function" ? x.name : typeof x === "object" ? "o" : "."; };

class Top {
  made: any; later: any;
  constructor(x: any = new.target) { this.made = x; this.later = (): any => new.target; see(new.target); }
  who(): any { return new (this.made)(); }
  plain(): any { return (function (this: any): any { return new.target ?? new B(); })(); }
}
class Low extends Top { low: string = "l"; static make(): any { return new this(); } }
{ const t: any = new Top(), l: any = new Low(), x: Top = t.who(), y: Low = l.who(), z: Low = t.who(), w: A = l.plain(); see(x); see(y); see(z); see(w); }
{ const l: any = new Low(), C: any = l.later(), x: Low = new C(), y: A = l.later(); see(x); see(y); }
{ class Told { static of: any = new A(); constructor() { const x: A = (new.target as any).of; see(x); } } class Under extends Told { static override of: any = new B(); } new Told(); new Under(); }
{ class Said { static get url(): any { return new B(); } constructor() { const x: A = new.target.url; see(x); } } new Said(); }
{ class Guard { constructor() { if (new.target === Guard) throw new B(); } } class Real extends Guard { } try { new Guard(); } catch (e) { const x: A = e as any; see(x); } const y: Guard = new Real(); out += y instanceof Real; }
{ class Named { name: any; constructor() { this.name = new.target.name; } } class Under extends Named { } out += new Named().name + new Under().name; }
{ class Fixed { static who: any = new.target; field: any = new.target; } const x: A = Fixed.who, y: A = new Fixed().field; see(x); see(y); }
// Reflect.construct
class Box { v: any; more: any[]; constructor(v?: any, ...more: any[]) { this.v = v; this.more = more; } }
{ const o: any = Reflect.construct(Box, [new B(), new A(), new B()]), x: A = o.v, y: A = o.more[0], z: A = o.more[1], w: Box = o; see(x); see(y); see(z); see(w); }
{ const args: any = [new A()], o: Box = Reflect.construct(Box, args), x: A = o.v; see(x); args[0] = new B(); const y: A = Reflect.construct(Box, args).v; see(y); }
{ const o: any = Reflect.construct(Box, { length: 1, 0: new B() } as any), x: A = o.v; see(x); }
{ const m: any = Reflect.construct(Map, [[["k", new B()]]]), x: A = m.get("k"), C: any = Reflect.construct(Low, []).made, y: Low = new C(); see(x); see(y); }
console.log(out);
