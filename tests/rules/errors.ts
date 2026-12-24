// open: 9:48, 9:64, 9:114, 10:56, 10:97, 11:17, 11:43, 11:131, 12:67, 13:33, 14:138, 16:53, 17:57, 18:96, 18:169, 19:148, 19:163, 21:111, 22:79, 137:5
// An error is an object like any other, of a class that a program can extend. What it is asked for runs accessors, when it is
// printed, turned into a text or into JSON, or thrown and caught by nobody.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(); let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
Error.stackTraceLimit = 0;
{ const e: any = new Error("m", { cause: b }), x: A = e.cause, y: A = e.other; see(x); see(y); e.more = b; const z: A = e.more; see(z); out += e.message + e.name + typeof e.stack; }
{ const e: any = Error("m", { get cause(): any { const x: A = b; see(x); return b; } } as any), x: A = e.cause; see(x); out += e instanceof Error && !(e instanceof TypeError); }
{ new TypeError({ toString(): any { const x: A = b; see(x); return "m"; } } as any); const C: any = new RangeError().constructor, x: A = C; void x; out += C === RangeError; }
class Told extends Error { held: any = b; get name(): any { const x: A = b; see(x); return "Told"; } }
{ const e: any = new Told("m"), x: A = e.held; see(x); out += String(e); }
class Shown extends TypeError { cause: any = { in: new Asked() }; } class Asked extends Map<any, any> { [Symbol.iterator](): any { const x: A = b; see(x); return [][Symbol.iterator](); } }
console.log(String(new Shown("m")).length, [new Shown("m")]);
class Named extends Error { get name(): any { const x: A = b; see(x); return "Named"; } } console.log({ in: new Named("m") });
class Several extends Error { get errors(): any { const x: A = b; see(x); return 1; } } console.log(new Several("m"));
class Texts extends Error { } { const e: any = new Texts(); e.name = { toString(): any { const x: A = b; see(x); return "n"; } }; e.message = { toString(): any { const x: A = b; see(x); return "m"; } }; out += `${e}`; }
class Made extends Error { held: any; constructor(held: any) { super("made", { cause: held }); this.held = this; } } { const e: any = new Made(b), x: A = e.held, y: A = e.cause; see(x); see(y); }
// what the engine throws comes from outside, and is an instance of the same classes
try { (undefined as any).x; } catch (e: any) { out += e instanceof TypeError; if (e instanceof Error) { const x: A = e as any; see(x); } if (e instanceof Told) { const x: A = e as any; see(x); } }
{ const t: any = {}; Error.captureStackTrace(t); out += typeof t.stack; const x: A = t.stack; see(x); }
console.log("", out);
