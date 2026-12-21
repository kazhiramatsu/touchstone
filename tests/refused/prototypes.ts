// no rule: 7:1, 8:1, 9:1, 10:1, 11:6, 12:6, 13:6
// What changes a prototype changes every instance of its class, and finds what is above it: no rule follows that yet. And the
// prototypes of the library's classes, and of those below them, have what the library has put there.
class A { m(): number { return 1; } }
class E extends Error { }
const keys: string[] = ["m"];
A.prototype.m = (): number => 2;
(A.prototype as any)[keys[0]!] = 1;
Object.defineProperty(A.prototype, "x", { value: 1 });
delete (A.prototype as any).m;
void E.prototype;
void Object.getPrototypeOf(new E());
void (Map as any).prototype;
