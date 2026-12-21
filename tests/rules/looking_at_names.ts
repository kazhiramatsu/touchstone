// open: 5:7, 6:7
// Looking at the prototype does not give the program a way to change it.
class A { a = 1; get b() { throw new Error("must not read the getter"); } }
const names = Object.getOwnPropertyNames(new A());
const item: A = names[0] as any;
const length: A = Object.getOwnPropertyNames(new Array(2))[0] as any;
console.log(item, length, Object.getOwnPropertyNames({ get getter() { return new A(); } }));
console.log(Object.getOwnPropertyNames(BigInt.prototype), typeof BigInt.prototype, BigInt.prototype.constructor === BigInt);
console.log(Array.prototype instanceof Array, Array.isArray(Array.prototype), Array.prototype === Array.prototype);
