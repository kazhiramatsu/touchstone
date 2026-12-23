// open: 
// (without that, or where it says that it is not, an object is one element)
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
const none: any[] = [], b: any = new B();
const n0: any = { length: 1, 0: b }; for (const x of none.concat(n0)) if (x instanceof B) used(x as any);
const n1: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: false }; for (const x of none.concat(n1)) if (x instanceof B) used(x as any);
const n2: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: undefined }; for (const x of none.concat(n2)) if (x instanceof B) used(x as any);
const n3: any = { length: 1, 0: b, [Symbol.isConcatSpreadable]: null }; for (const x of none.concat(n3)) if (x instanceof B) used(x as any);
