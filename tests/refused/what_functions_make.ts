// no rule: 5:6, 6:6, 7:9, 7:37, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1, 16:1, 19:69, 22:81
// What functions can be given or asked for, and what `new` makes of them, where nobody follows it.
class A { a = 1; }
const f: any = function (this: any): void { }, arrow: any = (): number => 1, name = "prototype", at: number = Math.floor(0.5);
void (function* (): any { } as any).prototype;
void (async function* (): any { } as any).prototype;
{ const B: any = f.bind(undefined); B.prototype = { }; class C extends B { } new C(); }
new (([Object.keys] as any)[at].bind(undefined))();
arrow.prototype = { };
arrow[name] = { };
Object.defineProperty(arrow, "prototype", { value: { } });
Object.defineProperty(f, "prototype", { get: (): any => f });
Object.defineProperty(f, "call", { get: (): any => f });
Object.defineProperty(f, "apply", { set: (): void => { } });
(Object.keys as any).k = 1;
(Object.keys as any)[at] = 1;
Object.defineProperty(Object.keys, "k", { value: 1 });
Object.defineProperty(Object.keys, "k", { get: (): any => f });
{ const g: any = function (this: any): void { }; g.prototype = [1]; new g(); }
{ const g: any = function (this: any): void { }; g.prototype = A; new g(); }
{ const g: any = function (this: any): void { }; g.prototype = f; new g(); }
{ const g: any = function (this: any): void { }; g.prototype = process.release; new g(); }
console.log(arrow.prototype, new f());
