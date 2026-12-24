// open: 5:7, 5:27, 6:33, 7:29, 8:24, 9:30, 10:36, 11:34, 12:40, 15:31
// Each radix, precision and key asks for the primitive that the program gives.
class A { a = 1; }
const n = 12.5;
const text: A = n.toFixed(new class { valueOf() { return 2; } }() as any) as any;
console.log(text, n.toPrecision(new class { valueOf() { return 3; } }() as any));
console.log(n.toExponential(new class { valueOf() { return 1; } }() as any));
console.log(n.toString(new class { valueOf() { return 16; } }() as any));
console.log(n.hasOwnProperty(new class { toString() { return "x"; } }() as any));
console.log(n.propertyIsEnumerable(new class { toString() { return "y"; } }() as any));
console.log("abc".hasOwnProperty(new class { toString() { return "0"; } }() as any));
console.log("abc".propertyIsEnumerable(new class { toString() { return "1"; } }() as any));
console.log("i".toLocaleUpperCase({ get length() { return 1; }, get 0() { return "tr"; } } as any));
console.log("I".toLocaleLowerCase({ get length() { return 1; }, get 0() { return "tr"; } } as any));
console.log("a".localeCompare(new class { toString() { return "b"; } }() as any, ["en"], { get numeric() { return true; } }));
