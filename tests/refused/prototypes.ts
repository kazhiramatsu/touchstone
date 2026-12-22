// no rule: 6:1, 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 21:1
// What the library has put on the prototypes of its classes it looks for itself: nothing is stored, defined or deleted there by
// any name, and they get no other prototype. A class that extends one has no other `prototype` for that, nor an accessor there.
class E extends Error { }
const some = "m" + String(Math.random()), m: any = Map.prototype, a: any = { };
m.get = (): number => 2;
m[some] = 1;
m[Math.random()] = 1;
Object.defineProperty(m, "x", { value: 1 });
Object.defineProperty(m, "y", { get(): number { return 1; } });
Object.defineProperty(m, some, { value: 1 });
delete m.get;
delete m[some];
Reflect.deleteProperty(Error.prototype, "name");
Array.prototype.pop.call(Set.prototype);
Object.setPrototypeOf(Error.prototype, a);
Object.setPrototypeOf(m, null);
m.__proto__ = a;
Object.defineProperty(E.prototype, "code", { get(): number { return 1; } });
(E as any).prototype = a;
(Set as any).prototype = a;
