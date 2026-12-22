// open: 6:11, 7:25, 7:50, 7:81, 7:133, 7:162, 8:7, 8:40, 8:85, 9:7, 9:58, 11:7, 11:203, 12:31, 12:99, 13:36, 13:135, 15:32, 15:180, 21:70, 21:129, 21:188
// `Object.prototype.toString` reads `[Symbol.toStringTag]`, and so does whoever prints: a getter under it runs, with the object.
class A { a = 1; }
class B { b = 2; }
let got: any = new A(); const of = (does: () => void): any => { got = new A(); does(); return got; };
class T { get [Symbol.toStringTag](): string { got = this; return "T"; } }
const t: any = new T(), a: A = of(() => `${t}`), b: A = of(() => t.toString()), c: A = of(() => Object.prototype.toString.call(t)), d: A = of(() => [t].join()), e: A = of(() => ({ } as any)[t]); console.log(a === t, b === t, c === t, d === t, e === t);
const f: A = of(() => console.log(t)), g: A = of(() => console.log("%s", [{ t }])), h: A = of(() => console.error(new Map([[1, t]]))); console.log(typeof f, typeof g, typeof h);
const i: A = of(() => Array.prototype.toString.call(t)), s: A = of(() => String(new (class extends T { })())); console.log(typeof i, typeof s);
// of a literal, of a class itself, by a definition, by a name that is worked out or that the symbol has got
const o: A = of(() => `${{ get [Symbol.toStringTag]() { got = new B(); return "o"; } }}`), own: any = { }; Object.defineProperty(own, Symbol.toStringTag, { get() { got = this; return "own"; } }); const p: A = of(() => `${own}`); console.log(o, p === own);
const K = Symbol.toStringTag, q: A = of(() => `${{ get [K]() { got = new B(); return "o"; } }}`), r: A = of(() => console.log(class { static get [K](): string { got = new B(); return "o"; } })); console.log(q, r);
class Up { } Object.defineProperty(Up.prototype, K, { get(this: any) { got = this; return "up"; } }); class Down extends Up { } const u: A = of(() => `${new Down()}`); console.log(typeof u);
// (one that nobody names is shown with the last of its prototypes, which is asked too)
class Lone { static name = ""; get [Symbol.toStringTag](): string { if (this === Lone.prototype) got = this; return "lone"; } } Object.setPrototypeOf(Lone.prototype, null); const w: Lone = of(() => console.log(new Lone())); console.log(typeof w, w === Lone.prototype);
// (a value is no getter, and what stands there is read as any other property is)
class V { [Symbol.toStringTag] = "V"; } const v = new V(), tag: string = v[Symbol.toStringTag]; console.log(`${v}`, tag, v);

// the library's things have one, and so do some of its functions: texts, and nothing where there is none
const m: any = new Map(), mt: any = m[Symbol.toStringTag], at: any = [][Symbol.toStringTag as any], pt: any = (Promise.resolve() as any)[K], ft: any = (of as any)[K], gt: any = ((async () => { }) as any)[K]; console.log(mt, at, pt, ft, gt);
let none: any = new B(); if (mt === undefined) none = new A(); const has: A = none; if (at === undefined) none = new A(); const not: B = none; if (gt !== undefined) none = new A(); const async: B = none; console.log(has, not, async);
