// no rule: 7:6, 8:6, 9:6, 10:8, 11:6, 12:6, 13:6, 14:6, 15:6, 16:6, 17:6, 18:27, 19:6, 20:18, 21:1, 22:6, 23:23, 24:1, 25:1, 27:3, 28:1, 29:1, 30:1, 31:1, 32:1, 33:1, 34:1, 36:26, 37:27, 38:5, 39:34, 41:79, 43:53, 44:18, 45:18, 46:29, 47:13, 48:21, 49:61, 50:19, 51:19, 51:45, 52:39, 53:25, 54:1, 55:4, 56:1, 57:6, 58:6, 59:6, 60:6, 61:28, 62:33, 62:51, 63:34, 63:49, 63:68, 64:38, 64:69, 64:95, 65:68, 66:21, 67:21, 68:15
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
void (function* () { }).prototype;
void import("node:fs");
void import.meta;
void { #x: 1 };
void String.raw`a`;
void Symbol;
void Object.setPrototypeOf(list, null);
void Symbol.unscopables;
void Math["max"](1);
void (any as Plain)(1);
void any.#secret;
void ({ m(): any { return super.toLocaleString(); } } as any).m();
void nowhere;
class C1 { all = arguments; } void new C1();
delete (() => 1)();
void "\ue001keys";
var twice: any; var { twice } = any;
nowhere = any;
Math.PI = any;
// statements
{ using u: any = null; }
for (using u of list) { }
for await (await using u of list) { }
namespace N { export const n: number = 1; }
debugger;
import same = N.n;
export * from "node:fs";
export default any;
// functions
function waits(): void { await 1; } waits();
async function* gives(x = yield 1): any { } gives();
(({ m(): void }) as any).m();
const later: any = (): void => { for await (const x of list) { } }; later();
// classes
class C2 extends Plain { override a: string = super["m"](); static m(): any { super.a = 1; } } C2.m();
class C3 { static { (this as any).name = "x"; } }
class C6 extends Plain { n(k: string): any { return (super[k as "m"] as any)(); } } new C6().n("m");
class C8 extends (() => Plain)() { }
class C9 extends RegExp { }
class C10 { constructor() { return any; } } new C10();
class C12 { accessor x: number = 1; }
class C13 { async *[Symbol.asyncDispose](): any { } }
class C14 extends Plain { static override g(): any { return super.h; } static get h(): any { return 1; } } C14.g();
class C15 extends C15 { }
class C16 extends C17 { } class C17 extends C16 { } class C21 extends C16 { }
class C20 extends Plain { o(): void { super(); } } new C20().o();
class C18 { constructor(private readonly { a }: any) { } } new C18(any);
@any class C19 { }
({ m() { } } = any);
for (const of list) { }
void Object.setPrototypeOf(...([any, list] as [any, any]));
void Object.setPrototypeOf(any, () => any);
void Symbol.species;
void Symbol.isConcatSpreadable;
const texts: any = String; new texts(1);
const failing: any = TypeError; failing.mine = 1; failing[0] = 1;
const called: any = Object.keys; called[0] = 1; called[any.a] = 1; called[true as any] = 1;
const bytes: any = new Int8Array(1); bytes[undefined as any] = any; bytes[true as any] = any; bytes[any.a] = any;
class C22 extends Plain { m(): any { return { toString(): string { super.a = any; return ""; } }; } } String(new C22().m());
function* early(x = yield 1): any { } early();
class Later extends Promise<any> { }
class C23 { } (C23 as any).__proto__ = Plain;
