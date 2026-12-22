// no rule: 8:1, 10:1, 11:6, 12:6, 13:6, 15:1, 18:76, 21:1, 22:43, 23:1
// What is stored on a prototype under a name that is worked out, or deleted from one, has no rule yet, whoever deletes it. And
// the prototypes of the library's classes, and of those below them, have what the library has put there.
class A { m(): number { return 1; } }
class E extends Error { }
const keys: string[] = ["m"];
A.prototype.m = (): number => 2;
(A.prototype as any)[keys[0]! + String(Math.random())] = 1;
Object.defineProperty(A.prototype, "x", { value: 1 });
delete (A.prototype as any).m;
void E.prototype;
void Object.getPrototypeOf(new E());
void (Map as any).prototype;
class P { }
(P.prototype as any)[keys[0]! + String(Math.random())] = 1;
void (new P() as any).other;
class Q { }
for (let i = 0; i < 2; i++) if (i === 1) void (new Q() as any).other; else (Q.prototype as any)[keys[0]! + String(i)] = 1;
class R extends A { override m(): number { return 3; } 0(): number { return 4; } }
(R.prototype as any).length = 1;
Reflect.deleteProperty(R.prototype, "m");
{ const deletes = Reflect.deleteProperty; deletes(R.prototype, "m"); }
Array.prototype.pop.call(R.prototype);
