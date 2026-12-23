// no rule: 6:1, 7:1, 9:1
// An instance of one of the library's classes stays one when the program gives something another prototype, or this one.
class B { b = 2; } class F { f = 6; } class Fails extends Error { }
const plain: any = {}, m: any = new Map(), e: any = new Fails("x"), moved: any = new Map();
Object.setPrototypeOf(plain, F.prototype);
Object.defineProperty(m, "size", { get: () => new B() });
Object.defineProperty(e, "message", { get: () => new B() });
Object.setPrototypeOf(moved, F.prototype);
Object.defineProperty(moved, "size", { get: () => new B() });
Object.defineProperty(plain, "size", { get: () => new B() });
console.log(plain.size, m.size, e.message, moved.size);
