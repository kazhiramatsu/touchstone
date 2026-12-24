// open: 8:19, 8:19, 8:103, 9:85, 10:54, 10:72, 13:123, 18:136, 18:170, 19:7, 19:19, 19:31, 19:43
// The copy of an error is one of the engine's, of the kind that its name says: with a copy of its cause, and with texts for its
// name, its message and its stack. What a class has put there is gone, and its getters have run.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();
class Mine extends TypeError { kept: any = new B(); override get cause(): any { got = new B(); return new A(); } }
const copy: any = structuredClone([{ nested: new Error("message", { cause: new A() }) }])[0]!.nested, x: A = copy.cause;
console.log(copy instanceof Error, copy.message, typeof copy.stack, x instanceof A, x.a);
const mine: any = structuredClone(new Mine("mine")), k: A = mine.kept, c: A = mine.cause, g: A = got;
console.log(mine instanceof TypeError, mine instanceof Mine, mine.name, k, c, g);
const range: any = structuredClone(new RangeError("range")); if (range instanceof RangeError) console.log(range.name, range.message);
const own: any = Object.assign(new Error("own"), { cause: new B(), name: "EvalError" }), its: any = structuredClone(own), y: A = its.cause;
console.log(its instanceof EvalError, its.name, y instanceof B, structuredClone(new Map([[own, own]])).size);
// (what it is asked for a class may answer)
let n1: any = new A(), n2: any = new A(), n3: any = new A(), n4: any = new A();
class Says extends Error { override get name(): any { n1 = new B(); return { toString(): string { n2 = new B(); return "Error"; } }; } override get stack(): any { n3 = new B(); return "none"; } }
structuredClone(new Says("asked")); { const bare: any = new Says("asked"); delete bare.stack; structuredClone(bare); } structuredClone(Object.assign(new Error("asked"), { message: { toString(): string { n4 = new B(); return "told"; } } }));
const s1: A = n1, s2: A = n2, s3: A = n3, s4: A = n4; console.log(s1, s2, s3, s4);
