// no rule: 7:1, 8:1, 9:1, 10:6, 11:6, 12:6, 13:8, 14:8, 15:8, 16:8, 17:8, 18:6, 19:6, 20:6, 21:6, 22:6, 23:6, 24:6, 25:6, 26:6, 27:6, 28:6, 29:6, 30:7, 31:6, 32:6, 33:1, 34:21, 35:14, 36:6, 37:23, 38:1, 39:1, 41:1, 42:1, 43:15, 44:3, 45:1, 46:1, 47:1, 48:1, 49:1, 50:1, 51:1, 52:1, 54:1, 55:1, 56:15, 57:18, 58:5, 59:20, 59:49, 61:12, 62:12, 63:12, 64:12, 65:12, 66:12, 67:12, 68:18, 69:18, 70:29, 71:54, 72:13, 73:13, 74:45, 75:19, 76:19, 76:45, 77:39, 78:25, 79:1, 80:4, 81:1
// Every form that the lowering has no translation for, a line each. One that is passed over without a word would make
// whatever it does invisible, and the goals behind it proved.
class Plain { a: string = "a"; m(): string { return this.a; } }
const any: any = new Plain(), list: any[] = [any];
// expressions
new Error(...(list as [any]));
any.m(...list);
new Date();
void class { };
void import("node:fs");
void import.meta;
void { ...any };
void { get g(): any { return 1; } };
void { set g(v: any) { } };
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
void (#secret in any);
void nowhere;
void arguments;
delete any.a;
const { a: pattern, ...others } = any;
({ a: any.a, ...any.b } = any);
void "\ue001keys";
var twice: any; var { twice } = any;
nowhere = any;
Math.PI = any;
// statements
for (any.a in any) { }
for (const k in any) { }
for (const [{ ...k }] of any) { }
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
function rest(...xs: any[]): void { } rest();
function parts({ ...a }: any): void { } parts(any);
(({ m(): void }) as any).m();
const later: any = async (): Promise<void> => { await any; }; later();
// classes
class C1 { static s: number = 1; }
class C2 { static m(): void { } }
class C3 { static { } }
class C4 { get g(): number { return 1; } }
class C5 { set g(v: number) { } }
class C6 { #p: number = 1; }
class C7 { [any.a]: number = 1; }
class C8 extends (Plain as any) { }
class C9 extends Error { }
class C10 { constructor() { return any; } } new C10();
class C11 extends Plain { override m(): any { return super.m(); } } new C11().m();
class C12 { accessor x: number = 1; }
class C13 { async m(): Promise<void> { } } new C13().m();
class C14 extends Plain { n(): any { return super["m"](); } } new C14().n();
class C15 extends C15 { }
class C16 extends C17 { } class C17 extends C16 { } class C21 extends C16 { }
class C20 extends Plain { o(): void { super(); } } new C20().o();
class C18 { constructor(private readonly { a }: any) { } } new C18(any);
@any class C19 { }
({ m() { } } = any);
for (const of list) { }
