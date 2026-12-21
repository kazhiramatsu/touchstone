// no rule: 7:1, 8:1, 9:6, 10:6, 11:6, 12:8, 13:8, 14:8, 15:6, 16:6, 17:6, 18:6, 19:6, 20:6, 21:6, 22:6, 23:6, 24:6, 25:6, 26:6, 27:27, 28:6, 29:6, 30:1, 31:6, 32:23, 33:1, 34:1, 36:3, 37:1, 38:1, 39:1, 40:1, 41:1, 42:1, 43:1, 44:1, 46:26, 47:27, 48:5, 49:34, 51:12, 52:79, 53:21, 54:12, 55:12, 56:53, 57:12, 58:18, 59:18, 60:29, 61:72, 62:13, 63:13, 64:61, 65:19, 66:19, 66:45, 67:39, 68:25, 69:1, 70:4, 71:1, 72:1, 73:6, 74:6, 75:6, 76:6, 77:28, 77:51, 78:33, 78:51, 78:67, 78:81, 78:113, 79:30, 79:45, 79:64, 80:38, 80:69, 80:95, 81:6, 82:1, 83:75, 84:21, 85:21, 86:6, 87:1, 88:44, 89:23, 90:69, 91:1
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
new AggregateError(...(list as [any]));
new Intl.Collator();
void (class { }).prototype;
void import("node:fs");
void import.meta;
void { get [any.a](): any { return 1; } };
void { set [any.a](v: any) { } };
void { __proto__: any };
void String.raw`a`;
void globalThis;
void Math;
void Array.from;
void Object.getOwnPropertyNames(any);
void Symbol.for(any.a);
void JSON.parse("1", (k: string, v: any): any => new Plain());
void (Object.keys as any)();
void Math["max"](1);
void (any as Plain)(1);
void new.target;
void any.#secret;
void ({ m(): any { return super.m; } } as any).m();
void nowhere;
void arguments;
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
class C1 { [any.a](): number { return 1; } }
class C2 extends Plain { override a: string = super["m"](); static m(): any { super.a = 1; } } C2.m();
class C3 { static { (this as any).name = "x"; } }
class C4 { get [any.a](): number { return 1; } }
class C5 { set [any.a](v: number) { } }
class C6 extends Plain { n(k: string): any { return (super[k as "m"] as any)(); } } new C6().n("m");
class C7 { static [any.a](): number { return 1; } }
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
void Object.create(...(list as [any]));
void Object.create(any);
void Symbol.for("nodejs.util.inspect.custom");
void Symbol.toStringTag;
const texts: any = String; texts.fromCharCode(1); new texts(1);
const failing: any = TypeError; failing.mine = 1; failing[0] = 1; failing("x"); ({ m: failing } as any).m("x"); [1].map(Date as any);
const called: any = () => 1; called[0] = 1; called[any.a] = 1; called[true as any] = 1;
const bytes: any = new Int8Array(1); bytes[undefined as any] = any; bytes[true as any] = any; bytes[any.a] = any;
void "a".slice(...list);
list.splice(...(list as [any]));
class C22 extends Plain { m(): any { return { toString(): string { return super.toString(); } }; } } String(new C22().m());
function* early(x = yield 1): any { } early();
class Later extends Promise<any> { }
void Array;
({ hasOwnProperty: JSON.parse("1") } as any).hasOwnProperty("a");
const rx: any = /a/; rx.exec = () => null; "a".replace(rx, "b");
class SubBlob extends Blob { }
const blob: any = new Blob(["a"]); blob.stream = () => new Plain(); new Response(blob);
new Request("http://example.com/", { dispatcher: new Plain() } as any);
