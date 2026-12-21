// open: 6:7, 7:7, 8:7, 9:7, 10:7, 11:7, 13:7, 14:7
// Even a primitive asks for a property's name. A method on a literal can give back the original argument.
class A { a = 1; }
class B { b = 2; }
const f: any = () => new A(), o: any = { x: 1 }, nums: any = new Uint8Array(2);
const one: A = o.hasOwnProperty(new class { toString() { return "x"; } }());
const two: A = (true as any).hasOwnProperty("x");
const three: A = (Symbol() as any).hasOwnProperty("x");
const four: A = (3n as any).propertyIsEnumerable("x");
const five: A = f.hasOwnProperty("length");
const six: A = nums.propertyIsEnumerable(new class { toString() { return "0"; } }());
const own: any = { b: new B(), hasOwnProperty(x: any) { return x; }, propertyIsEnumerable() { return this.b; } };
const arg: A = own.hasOwnProperty(new B());
const self: A = own.propertyIsEnumerable("a");
console.log(one, two, three, four, five, six, arg, self);
