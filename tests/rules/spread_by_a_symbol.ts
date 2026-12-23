// open: 7:131, 8:142, 9:145, 10:153, 11:194, 12:155, 13:157, 14:150
// `concat` adds the elements of an array, and of any other object that says so by a symbol of the library's: whatever is true.
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const none: any[] = [], b: any = new B();
const n0: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: true }; for (const x of none.concat(n0)) if (x instanceof B) used(x as any);
const n1: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: Symbol.iterator }; for (const x of none.concat(n1)) if (x instanceof B) used(x as any);
const n2: any = { length: 1, 0: b, get [Symbol.isConcatSpreadable]() { return 1; } }; for (const x of none.concat(n2)) if (x instanceof B) used(x as any);
const n3: any = Object.create({ [Symbol.isConcatSpreadable]: {} }); n3.length = 1; n3[0] = b; for (const x of none.concat(n3)) if (x instanceof B) used(x as any);
class N4 { get 0(): any { return b; } get length(): any { return 1; } get [Symbol.isConcatSpreadable](): any { return "yes"; } } for (const x of none.concat(new N4())) if (x instanceof B) used(x as any);
class N5 { static length = 1; static 0 = b; static [Symbol.isConcatSpreadable] = true; } for (const x of none.concat(N5 as any)) if (x instanceof B) used(x as any);
const n6: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: true }; for (const x of Array.prototype.concat.apply([], [1, n6])) if (x instanceof B) used(x as any);
const n7: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: true }; for (const x of Array.prototype.concat.call(n7, 1)) if (x instanceof B) used(x as any);
