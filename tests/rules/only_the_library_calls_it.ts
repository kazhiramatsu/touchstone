// open: 7:21, 8:43, 8:43, 8:43, 8:56, 9:21
// What the library makes of an object it asks that object for, whenever it is asked for something itself.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h1 = new H(), i1 = Iterator.from({ next(): any { h1.p = new B(); return { done: true, value: 1 }; } } as any);
if (h1.p === undefined) { for (const _ of i1) { } used(h1.p); }
const h2 = new H(), i2 = Iterator.from({ next(): any { h2.p = new B(); return { done: true, value: 1 }; } } as any);
if (h2.p === undefined) { typeof i2; used(h2.p); }
