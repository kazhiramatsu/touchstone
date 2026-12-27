// open: 15:7, 15:28, 16:46, 17:7, 18:17, 22:7
// `console.dir` shows a thing, and how deep it is told: nobody gets hold of it.
class A { a = 1; }
const one = { a: new A() }, coerced: any[] = [];
console.dir(one, { depth: null });
console.dir(one);
console.dir({ z: 1, y: { x: "two" } }, { depth: 0, compact: true, customInspect: false });
console.dir("text", undefined);
console.dir();
const a1: A = one.a;
// (what it is told is read as a spread reads it, and a depth becomes a number)
class B { b = 2; }
const told: { b: B }[] = [], how = { b: new B(), get depth(): number { told.push(this); return 1; } };
console.dir(one, how);
const deep = { b: new B(), valueOf(): number { coerced.push(this); return 1; } };
console.dir({ x: { y: { z: 1 } } }, { depth: deep as unknown as number });
const b1: A = coerced[0].b;
console.log(a1, told[0]!.b.b, b1);
// (and what it shows is asked what kind of thing it is)
const tagged = { b: new B(), get [Symbol.toStringTag](): string { shown.push(this); return "T"; } }, shown: any[] = [];
console.dir(tagged);
const b2: A = shown[0].b;
console.log(b2);
