// open: 6:36
// What code that nobody has read gives may be a function of the library's: one that is called by its name, a method, or what
// stands behind a property.
class A { a = 1; }
const gives: any = new Function("return [Object.keys, Map.prototype.get, Object.getOwnPropertyDescriptor(Map.prototype, 'size').get]");
const [keys, get, size] = gives(), x: A = size;
console.log(keys({ a: 1 }).length, get.call(new Map([[1, 2]]), 1), size.call(new Map([[1, 2]])), typeof x);
