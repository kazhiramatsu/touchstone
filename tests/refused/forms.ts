// no rule: 7:1, 8:1, 9:6, 10:6, 11:6, 12:8, 13:8, 14:8, 15:8, 16:6, 17:6, 18:6, 19:6, 20:6, 21:6, 22:6, 23:6, 24:6, 25:6, 26:6, 27:6, 28:27, 29:6, 30:6, 31:1, 32:6, 33:23, 34:1, 35:1, 37:1, 38:1, 39:3, 40:1, 41:1, 42:1, 43:1, 44:1, 45:1, 46:1, 47:1, 49:1, 50:1, 51:5, 52:20, 52:49, 54:12, 55:79, 56:21, 57:12, 58:12, 59:53, 60:12, 61:18, 62:18, 63:29, 64:72, 65:13, 66:13, 67:61, 68:19, 69:19, 69:45, 70:39, 71:25, 72:1, 73:4, 74:1, 75:1, 76:6, 77:1, 78:6, 79:1, 80:75
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
new Error(...(list as [any]));
new Date();
void (class { }).prototype;
void import("node:fs");
void import.meta;
void { get [any.a](): any { return 1; } };
void { set [any.a](v: any) { } };
void { [any.a]: 1 };
void { __proto__: any };
void String.raw`a`;
void globalThis;
void Math;
void Math.max;
void Object.values(any);
void Symbol("x");
void JSON.parse("1", (k: string, v: any): any => v);
void Object.keys(any, any);
void Math["max"](1);
void (any as Plain)(1);
void new.target;
void any.#secret;
void ({ m(): any { return super.m; } } as any).m();
void nowhere;
void arguments;
delete any.a;
void "\ue001keys";
var twice: any; var { twice } = any;
nowhere = any;
Math.PI = any;
// statements
for (any.a in any) { }
for (const k in any) { }
{ using u: any = null; }
for (using u of list) { }
for await (const x of list) { }
namespace N { export const n: number = 1; }
debugger;
import fs from "node:fs";
import same = N.n;
export * from "node:fs";
export default any;
// functions
async function waits(): Promise<void> { } waits();
function* gives(): any { } gives();
(({ m(): void }) as any).m();
const later: any = async (): Promise<void> => { await any; }; later();
// classes
class C1 { static [any.a]: number = 1; }
class C2 extends Plain { override a: string = super["m"](); static m(): any { super.a = 1; } } C2.m();
class C3 { static { (this as any).name = "x"; } }
class C4 { get [any.a](): number { return 1; } }
class C5 { set [any.a](v: number) { } }
class C6 extends Plain { n(k: string): any { return (super[k as "m"] as any)(); } } new C6().n("m");
class C7 { [any.a]: number = 1; }
class C8 extends (() => Plain)() { }
class C9 extends Error { }
class C10 { constructor() { return any; } } new C10();
class C11 extends Plain { get n(): any { return 1; } o(): any { return (super.toLocaleString as any)(); } } new C11().o();
class C12 { accessor x: number = 1; }
class C13 { async m(): Promise<void> { } } new C13().m();
class C14 extends Plain { static override g(): any { return super.h; } static get h(): any { return 1; } } C14.g();
class C15 extends C15 { }
class C16 extends C17 { } class C17 extends C16 { } class C21 extends C16 { }
class C20 extends Plain { o(): void { super(); } } new C20().o();
class C18 { constructor(private readonly { a }: any) { } } new C18(any);
@any class C19 { }
({ m() { } } = any);
for (const of list) { }
([1] as any[]).map(...(list as [any]));
void JSON.parse(...(list as [any]));
console.log(...list);
void "a".concat(...list);
list.splice(...(list as [any]));
class C22 extends Plain { m(): any { return { toString(): string { return super.toString(); } }; } } String(new C22().m());
