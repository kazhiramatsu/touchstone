// open: 6:83, 9:66, 9:142, 10:36, 10:114, 10:186, 12:44, 14:112, 14:126, 14:165, 16:113, 19:56, 19:145, 19:227, 20:67, 22:42, 23:28, 23:116, 24:98, 27:154
// A tag is called with the texts, one array for each place in the program, and with what stands between them.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; } class E { e = "e"; } class F { f = "f"; }
const out: any[] = [], say = (v: any): void => { out.push(v); };
let kept: any; function tag(s: any, ...vs: any[]): any { kept = s; return vs[1]; }
{ const x: any = tag`p${new B()}q${new A()}r`; if (typeof x === "object") { const y: B = x; say((y as any).a); } }
// the texts as they are read, and as they are written
function texts(s: any): any { return s; }
{ const s: any = texts`a\n${1}\u{}`; if (s[0] === "a\n") { const x: A = new C() as any; say((x as any).c); } if (s[1] === undefined) { const x: A = new C() as any; say((x as any).c); }
  if (s.raw[0] === "a\\n") { const x: A = new C() as any; say((x as any).c); } if (s.raw[1] === "\\u{}") { const x: A = new C() as any; say((x as any).c); } if (s.length === 2) { const x: A = new C() as any; say((x as any).c); } }
{ const s: any = texts`one
two`; if (s.raw[0] === "one\ntwo") { const x: A = new C() as any; say((x as any).c); } }
// one array for the place, however often it is come by; another place has another
function again(): any { return texts`same`; } { const x: any = again(), y: any = again(); if (x === y) { const z: A = x; say(z.a); } if (x !== texts`same`) { const z: A = new D() as any; say((z as any).d); } }
const seen: any = new Map(); function memo(s: any): any { const was = seen.get(s); if (was) return was; seen.set(s, new E()); return 1; }
function twice(): any { return memo`x`; } twice(); { const x: any = twice(); if (typeof x === "object") { const y: A = x; say((y as any).e); } }
// `this` is what the tag is a member of, and nothing for a name; what the tag gives may be one
const o: any = { v: new F(), at(this: any): any { return this?.v; }, next(this: any): any { return (..._: any[]) => new B(); } }, at = o.at;
{ const x: any = o.at`x`; if (x !== undefined) { const y: A = x; say((y as any).f); } const z: any = (o["at"])`x`; if (z !== undefined) { const y: A = z; say((y as any).f); } const n: any = at`x`; if (n === undefined) { const y: A = new F() as any; say((y as any).f); } }
{ const x: any = o.next`a``b`; if (typeof x === "object") { const y: A = x; say((y as any).b); } }
// what is given is asked for the parameter's type, and a value is what it is
function typed(_s: TemplateStringsArray, a: A): any { return (a as any).b; } say(typed`x${new B() as any}y`); say(texts.call`x${1}`);
{ const x: any = String.raw`a${{ toString: () => { kept = new D(); return "t"; } }}\n`; if (x === "at\\n") { const y: A = kept; say((y as any).d); } }
{ const xs: any[] = [1]; xs.push`${new E()}`; const x: any = xs[2]; if (x !== undefined) { const y: A = x; say((y as any).e); } }
try { (texts`frozen` as any)[0] = 1; } catch (e) { say(e instanceof TypeError); }
say(Object.isFrozen(texts`f`)); say(Object.keys(texts`f`).length); say(JSON.stringify(texts`g${1}h`));
const listed: any = [new C()], like: any = { slice(_: any): any { return listed; } }; { const x: any = like.slice`x`; if (typeof x === "object") { const y: A = x[0]; say((y as any).c); } }
console.log(out);
