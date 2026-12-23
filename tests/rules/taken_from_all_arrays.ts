// open: 9:7, 9:49, 10:7
// What an array has lost it finds in what every object inherits from. `toLocaleString` is another there: it asks for the array's text, and
// that asks each element for its `toString`.
class A { a = 1; }
class B { b = 1; }
class C { c = 1; toLocaleString(): string { return "l"; } toString(): string { seen = this; return "c"; } }
let seen: any = undefined;
delete (Array.prototype as any).toLocaleString;
const x: A = [new C()].toLocaleString() as any, y: A = seen;
const z: B = seen;
const w: C | undefined = seen;
console.log(x, y, z, w);
