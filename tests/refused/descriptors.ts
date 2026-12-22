// no rule: 6:1, 7:1, 9:1, 11:13, 11:66, 14:1
// What has no rule of what a descriptor gives: an accessor of a function from outside, which would be called with the
// program's object; an accessor of an array's element, which every read of an element would have to ask; one of an object
// of the library's, which the library reads without asking it; and the names of a function, `prototype` among them.
const f: any = JSON.parse('{"a":1}').a, o: any = {}, xs: any[] = [1];
Object.defineProperty(o, "k", { get: f });
Object.defineProperty(xs, 0, { get() { return 5; } });
const m = new Map<number, number>();
Object.defineProperty(m, "size", { get() { return 1; } });
console.log(o.k, xs[0]);
console.log(Object.getOwnPropertyNames(class { static s = 1; }), Reflect.ownKeys(function f() { }));
// (what the class declares is counted from now on, and which of its accessors it is nobody knows)
class Getter { get k(): number { return 1; } }
Object.defineProperties(Getter.prototype, { k: { enumerable: true } });
class Quiet { get k(): number { return 1; } }
Object.defineProperties(Quiet.prototype, { k: { configurable: false } });
