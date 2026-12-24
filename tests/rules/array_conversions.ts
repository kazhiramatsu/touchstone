// open: 6:61, 7:11, 12:15, 12:66, 13:9, 14:17, 17:31, 18:37
// The arguments that give an index or a text run code of their own.
class A { a = 1; }
const xs: any[] = [new A()];
const bytes = new Uint8Array(8);
bytes.set([new class { valueOf() { return 3; } }() as any], new class { valueOf() { return 1; } }() as any);
bytes.set({
  get length() { return new class { valueOf() { return 1; } }(); },
  get 0() { return new class { valueOf() { return 5; } }(); },
  [Symbol.iterator]() { throw new Error("set does not iterate"); }
} as any);
xs.copyWithin(new class { valueOf() { return 0; } }() as any, 0, new class { valueOf() { return 1; } }() as any);
xs.with(new class { valueOf() { return 0; } }() as any, new A());
xs.toSpliced(0, new class { valueOf() { return 1; } }() as any);
xs.flat(new class { valueOf() { return 1; } }() as any);
console.log(bytes[0], bytes[1], [[new class { toString() { return "x"; } }()]].toString());
console.log(xs.hasOwnProperty(new class { toString() { return "0"; } }() as any));
console.log(xs.propertyIsEnumerable(new class { toString() { return "0"; } }() as any));
// in part: 5:7, 6:1, 7:1, 16:13, 16:23
