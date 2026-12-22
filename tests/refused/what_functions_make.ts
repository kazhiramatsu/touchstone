// no rule: 5:6, 6:6, 7:6, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 21:69, 22:67, 23:67, 24:83, 25:1, 28:1
// What functions can be given or asked for, and what `new` makes of them, where nobody follows it.
class A { a = 1; }
const f: any = function (this: any): void { }, arrow: any = (): number => 1, name = "prototype", at: number = Math.floor(0.5);
void (function* (): any { } as any).prototype;
void (async function* (): any { } as any).prototype;
void f.bind(undefined).prototype;
new (f.bind(undefined))();
new (Object.keys as any)();
new (JSON.parse("5"))();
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
{ const g: any = function (this: any): void { }; g.prototype = JSON.parse("{ }"); new g(); }
Reflect.construct(f, [], A);
function tick(): void { }
(tick as any).k = new A();
setTimeout(tick, 0);
console.log(arrow.prototype, new f());
