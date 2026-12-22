// no rule: 7:1, 8:1, 9:6, 10:6, 11:6, 12:8, 13:8, 14:6, 15:6, 16:6, 17:6, 18:6, 19:6, 20:6, 21:6, 22:6, 23:6, 24:6, 25:6, 26:27, 27:6, 28:18, 29:1, 30:6, 31:23, 32:1, 33:1, 35:3, 36:1, 37:1, 38:1, 39:1, 40:1, 41:1, 42:1, 43:1, 45:26, 46:27, 47:5, 48:34, 50:79, 51:21, 52:53, 53:18, 54:18, 55:29, 56:72, 57:13, 58:21, 59:61, 60:19, 61:19, 61:45, 62:39, 63:25, 64:1, 65:4, 66:1, 67:1, 68:6, 69:6, 70:6, 71:6, 72:28, 72:51, 73:33, 73:51, 73:67, 73:81, 73:113, 74:34, 74:49, 74:68, 75:38, 75:69, 75:95, 76:6, 77:1, 78:68, 79:21, 80:21, 81:15
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
new AggregateError(...(list as [any]));
new Intl.Collator();
void (function* () { }).prototype;
void import("node:fs");
void import.meta;
void { #x: 1 };
void { __proto__: list };
void String.raw`a`;
void globalThis;
void Reflect;
void Array.from;
void Object.setPrototypeOf(list, null);
void Symbol.for(any.a);
void JSON.parse("1", (k: string, v: any): any => new Plain());
void (Object.keys as any)();
void Math["max"](1);
void (any as Plain)(1);
void Reflect.construct(Plain, [], Plain);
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
import http from "node:http";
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
class C11 extends Plain { get n(): any { return 1; } o(): any { return (super.toLocaleString as any)(); } } new C11().o();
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
([1] as any[]).map(...(list as [any]));
void Object.create(...([list] as [any]));
void Object.create(() => any);
void Symbol.for("nodejs.util.inspect.custom");
void Symbol.isConcatSpreadable;
const texts: any = String; texts.fromCharCode(1); new texts(1);
const failing: any = TypeError; failing.mine = 1; failing[0] = 1; failing("x"); ({ m: failing } as any).m("x"); [1].map(Date as any);
const called: any = Object.keys; called[0] = 1; called[any.a] = 1; called[true as any] = 1;
const bytes: any = new Int8Array(1); bytes[undefined as any] = any; bytes[true as any] = any; bytes[any.a] = any;
void "a".slice(...list);
list.splice(...(list as [any]));
class C22 extends Plain { m(): any { return { toString(): string { super.a = any; return ""; } }; } } String(new C22().m());
function* early(x = yield 1): any { } early();
class Later extends Promise<any> { }
class C23 { } (C23 as any).__proto__ = Plain;
