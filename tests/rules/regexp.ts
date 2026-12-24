// open: 7:15, 7:15, 8:24, 8:37, 9:23, 9:36, 13:7, 14:1, 15:7, 15:15, 16:7, 16:17, 19:7, 19:30, 20:23, 20:23, 20:65, 20:65, 21:7, 21:15, 21:23, 21:31, 24:7, 24:32, 24:57, 27:18, 27:29, 28:17, 28:28, 29:23, 29:35, 31:26, 32:7, 32:17, 32:27, 32:37, 35:7, 35:21, 36:7, 36:21, 36:28, 37:7, 37:18, 40:7, 41:1, 44:7, 45:7, 46:15, 48:13, 48:13, 49:7, 49:21, 50:7, 50:17, 50:29, 56:33
// Patterns: literals, new RegExp, RegExp(...), RegExp.escape, lastIndex, exec, test, toString, and the methods of a
// text that take one.
class A { a = "a"; }
class B { b = "b"; }
class Key {
  constructor(private readonly out: { v: A }, private readonly s: string, private readonly n: number = 0) { }
  toString(): string { this.out.v = new B() as unknown as A; return this.s; }
  valueOf(): number { this.out.v = new B() as unknown as A; return this.n; }
}

// RegExp literals and lastIndex
const lit = /a+/g;
lit.lastIndex = 1;
const litOk = lit.test("baa");
const litExec = lit.exec("aaa");

// new RegExp coerces pattern and flags, and reads source/flags when IsRegExp
const pBox = { v: new A() }, fBox = { v: new A() };
const r1 = new RegExp(new Key(pBox, "a+") as unknown as string, new Key(fBox, "i") as unknown as string);
const pV: A = pBox.v, fV: A = fBox.v;

const symMatch = (Symbol("m").constructor as any).match;
const srcBox = { v: new A() }, flgBox = { v: new A() }, ctorBox = { v: new A() };
const fakeRe: any = {
  [symMatch]: true,
  get source() { srcBox.v = new B() as unknown as A; return "b+"; },
  get flags() { flgBox.v = new B() as unknown as A; return "i"; },
  get constructor() { ctorBox.v = new B() as unknown as A; return RegExp; },
};
const rFake = new RegExp(fakeRe);
const srcV: A = srcBox.v, flgV: A = flgBox.v;

// RegExp(...) without new returns same RegExp, or returns IsRegExp with constructor === RegExp
const same = RegExp(lit);
const fakeBack: A = RegExp(fakeRe) as unknown as A;
const ctorV: A = ctorBox.v;

// test runs the pattern's own exec
const r3 = /z/;
r3.test("z");

// String methods update a pattern's lastIndex, and handle custom Symbol.match / coercion
const mCoerceBox = { v: new A() };
const r4 = /a/g;
"aba".replace(r4, "x");

"abc".match(new Key(mCoerceBox, "b") as unknown as string);
const mCoerceV: A = mCoerceBox.v;
const mSym: A = "abc".match({ [symMatch]: () => new B() } as unknown as RegExp) as unknown as A;

// RegExp.escape
const esc = RegExp.escape("a.b");

console.log(
  lit instanceof RegExp, litOk, litExec?.[0], r1.source, r1.flags, r1.ignoreCase, r1.toString(),
  same === lit, rFake.source, esc,
  pV instanceof A, fV instanceof A, srcV instanceof A, flgV instanceof A, ctorV instanceof A, fakeBack instanceof A,
  mCoerceV instanceof A, mSym instanceof A,
);
// in part: 20:7, 31:7, 56:47, 56:58, 56:68, 56:83, 57:17
