// no rule: 5:1, 7:1, 9:13, 9:60, 12:1
// What has no rule of what a descriptor gives: an accessor of an array's element, which every read of an element would have to
// ask; one of an object of the library's, which the library reads without asking it; and the symbols of what is the library's.
const xs: any[] = [1];
Object.defineProperty(xs, 0, { get() { return 5; } });
const m = new Map<number, number>();
Object.defineProperty(m, "size", { get() { return 1; } });
console.log(xs[0]);
console.log(Object.getOwnPropertySymbols(process.release), Reflect.ownKeys(Array.of));
// (what the class declares is counted from now on, and which of its accessors it is nobody knows)
class Getter { get k(): number { return 1; } }
Object.defineProperties(Getter.prototype, { k: { enumerable: true } });
class Quiet { get k(): number { return 1; } }
Object.defineProperties(Quiet.prototype, { k: { configurable: false } });
