// no rule: 6:1, 7:1, 8:1
// `Reflect.set` with a receiver puts something under a name on that, and where nobody has written out how, it does what any code
// may do. That is not taken to put a name on an array, an array of numbers or a class's prototype.
class A { a = 1; }
const list: any = [1], numbers: any = new Uint8Array(1), proto: any = A.prototype;
Reflect.set({}, "x", 1, list);
Reflect.set({}, "x", 1, numbers);
Reflect.set({}, "x", 1, proto);
Reflect.set({}, "x", 1, {});
