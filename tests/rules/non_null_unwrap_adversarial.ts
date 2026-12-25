// open: 18:14, 18:85, 19:14, 19:94, 20:14, 20:92, 21:14, 21:86, 22:14, 22:87
// Unwrapping `x ?? fail()` for narrowing is only valid when `fail` syntactically never returns.
enum F { A = 1, B = 2 }
class Base { flags: number | undefined; constructor(flags: number | undefined) { this.flags = flags; } }
class Sub extends Base { tag = "sub"; constructor() { super(F.A); } }
class Other extends Base { other = "other"; constructor() { super(undefined); } }
function alwaysThrows(): never { while (true) (null as any).$boom; }
function mayReturn(): number { if (Math.random() >= 0) return F.A; throw new Error("no"); }
async function asyncFail(): Promise<number> { return F.A; }
function* genFail(): Generator<never, never> { throw new Error("gen"); }
let reassigned: () => any = (): never => { throw new Error("init"); };
if (Math.random() >= 0) reassigned = () => F.A;
function withFinally(): any { try { throw new Error("try"); } finally { return F.A; } }

// Good: `alwaysThrows` has no `return` and never falls through, so `t.flags` is narrowed.
const good = (t: Sub | Other): Sub | undefined => ((t.flags ?? alwaysThrows()) & F.A ? t as Sub : undefined);
// Bad: each right-hand side may return (or returns a Promise/Generator), so `t as Sub` must stay open for `Other`.
const bad1 = (t: Sub | Other): Sub | undefined => ((t.flags ?? mayReturn()) & F.A ? t as Sub : undefined);
const bad2 = (t: Sub | Other): Sub | undefined => (((t.flags ?? asyncFail()) as any) & F.A ? t as Sub : undefined);
const bad3 = (t: Sub | Other): Sub | undefined => (((t.flags ?? genFail()) as any) & F.A ? t as Sub : undefined);
const bad4 = (t: Sub | Other): Sub | undefined => ((t.flags ?? reassigned()) & F.A ? t as Sub : undefined);
const bad5 = (t: Sub | Other): Sub | undefined => ((t.flags ?? withFinally()) & F.A ? t as Sub : undefined);
const s = new Sub(), o = new Other();
try { console.log(good(s)?.tag, good(o)?.tag); } catch (e) { console.log("good threw:", e instanceof TypeError); }
console.log(bad1(s)?.tag, bad1(o) instanceof Other);
console.log(bad2(s)?.tag, bad2(o) instanceof Other);
console.log(bad3(s)?.tag, bad3(o) instanceof Other);
console.log(bad4(s)?.tag, bad4(o) instanceof Other);
console.log(bad5(s)?.tag, bad5(o) instanceof Other);
