// no rule: 7:6, 8:6, 9:6, 10:8, 11:6, 12:6, 13:6, 14:6, 15:6, 16:6, 17:6, 18:6, 19:18, 20:1, 21:6, 22:23, 23:1, 24:1, 26:3, 27:1, 28:1, 30:1, 31:1, 32:1, 33:1, 35:26, 36:27, 37:5, 38:34, 41:18, 42:18, 43:29, 44:13, 45:21, 46:19, 47:19, 47:45, 48:39, 49:25, 50:1, 51:4, 52:1, 53:6, 54:6, 55:6, 56:6, 57:28, 58:33, 58:51, 59:34, 59:49, 59:68, 60:38, 60:69, 60:95, 61:21, 62:21, 63:15
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
void (function* () { }).prototype;
void import("node:fs");
void import.meta;
void { #x: 1 };
void (Object.keys as any)`a`;
void Symbol;
void Object.setPrototypeOf(list, null);
void Symbol.unscopables;
void Math["max"](1);
void (any as Plain)(1);
void any.#secret;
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
class C3 { static { (this as any).name = "x"; } }
class C8 extends (() => Plain)() { }
class C9 extends RegExp { }
class C10 { constructor() { return any; } } new C10();
class C12 { accessor x: number = 1; }
class C13 { async *[Symbol.asyncDispose](): any { } }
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
void Symbol.asyncDispose;
const texts: any = String; new texts(1);
const failing: any = TypeError; failing.mine = 1; failing[0] = 1;
const called: any = Object.keys; called[0] = 1; called[any.a] = 1; called[true as any] = 1;
const bytes: any = new Int8Array(1); bytes[undefined as any] = any; bytes[true as any] = any; bytes[any.a] = any;
function* early(x = yield 1): any { } early();
class Later extends Promise<any> { }
class C23 { } (C23 as any).__proto__ = Plain;
