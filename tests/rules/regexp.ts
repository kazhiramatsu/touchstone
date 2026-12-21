// open: 7:37, 8:36, 20:7, 20:23, 26:29, 27:28, 28:35, 31:7, 31:27, 35:7, 35:21, 36:7, 43:7, 43:33, 46:52, 48:7, 55:7, 58:7, 59:7, 59:17, 66:7
// RegExp as a library class: literals, new RegExp, RegExp(...), RegExp.escape, lastIndex, exec, test, toString, compile, and string methods.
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

// test calls overridden exec; exec coerces text and lastIndex
const exTextBox = { v: new A() }, exIdxBox = { v: new A() }, exOverrideBox = { v: new A() };
const r2 = new RegExp("x", "g");
r2.lastIndex = new Key(exIdxBox, "0", 0) as unknown as number;
r2.exec(new Key(exTextBox, "x") as unknown as string);
const exTextV: A = exTextBox.v, exIdxV: A = exIdxBox.v;

const r3 = /z/;
(r3 as any).exec = (): null => { exOverrideBox.v = new B() as unknown as A; return null; };
r3.test("z");
const exOverrideV: A = exOverrideBox.v;

// String methods coerce RegExp's lastIndex and update it, and handle custom Symbol.match / coercion
const strIdxBox = { v: new A() }, mCoerceBox = { v: new A() };
const r4 = /a/g;
r4.lastIndex = new Key(strIdxBox, "0", 0) as unknown as number;
"aba".replace(r4, "x");
const strIdxV: A = strIdxBox.v;

"abc".match(new Key(mCoerceBox, "b") as unknown as string);
const mCoerceV: A = mCoerceBox.v;
const mSym: A = "abc".match({ [symMatch]: () => new B() } as unknown as RegExp) as unknown as A;

// RegExp.escape and compile
const esc = RegExp.escape("a.b");
const cmpBox = { v: new A() };
const r5 = /a/;
r5.compile(new Key(cmpBox, "b") as unknown as string, "i");
const cmpV: A = cmpBox.v;

console.log(
  lit instanceof RegExp, litOk, litExec?.[0], r1.source, r1.flags, r1.ignoreCase, r1.toString(),
  same === lit, rFake.source, esc,
  pV instanceof A, fV instanceof A, srcV instanceof A, flgV instanceof A, ctorV instanceof A, fakeBack instanceof A,
  exTextV instanceof A, exIdxV instanceof A, exOverrideV instanceof A,
  strIdxV instanceof A, mCoerceV instanceof A, mSym instanceof A, cmpV instanceof A,
);
