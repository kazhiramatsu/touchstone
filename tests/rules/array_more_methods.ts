// open: 7:36, 8:37, 13:21, 14:45, 21:7, 22:7, 25:7, 29:34, 31:7, 34:7, 38:44, 39:46, 41:7, 42:7, 45:7, 50:23, 51:7, 53:7, 56:7, 61:67, 62:7, 63:47, 64:7, 69:7, 74:7, 75:7, 78:7, 80:76, 81:7, 85:7, 88:7, 91:7
// More array methods: copyWithin, with, toSpliced, flat, flatMap, toString, toLocaleString, valueOf, hasOwnProperty, propertyIsEnumerable, isPrototypeOf.
class A { a = "a"; }
class B { b = "b"; }
class Key {
  constructor(private readonly out: { v: A }, private readonly n: number) { }
  valueOf(): number { this.out.v = new B() as unknown as A; return this.n; }
  toString(): string { this.out.v = new B() as unknown as A; return String(this.n); }
}
class Local {
  constructor(private readonly called: { v: A }, private readonly ret: { v: A }) { }
  toLocaleString(): { toString(): string } {
    this.called.v = new B() as unknown as A;
    return { toString: () => { this.ret.v = new B() as unknown as A; return "loc"; } };
  }
}

// copyWithin moves elements and coerces its three indices
const cw: [A, B] = [new A(), new B()];
const cwRet = cw.copyWithin(0, 1);
const cw0: A = cw[0];
const cwRet0: A = cwRet[0];
const cwCoerce = { v: new A() };
[1, 2, 3].copyWithin(0, 1, new Key(cwCoerce, 2) as unknown as number);
const cwC: A = cwCoerce.v;

// with returns a new array with the replaced element and coerces its index
const wOrig: [A] = [new A()];
const wNext: A[] = wOrig.with(0, new B() as unknown as A);
const wOrig0: A = wOrig[0];
const wNext0: A = wNext[0];
const wCoerce = { v: new A() };
[1, 2].with(new Key(wCoerce, 0) as unknown as number, 9);
const wC: A = wCoerce.v;

// toSpliced returns a new array with old and inserted elements, leaving the receiver unchanged, and works with spread
const tsOrig: [A] = [new A()];
const tsNext: A[] = tsOrig.toSpliced(0, 0, new B() as unknown as A);
const tsSpread: A[] = tsOrig.toSpliced(0, 0, ...([new B()] as unknown as A[]));
const tsOrig0: A = tsOrig[0];
const tsNext0: A = tsNext[0];
const tsSpread0: A = tsSpread[0];
const tsCoerce = { v: new A() };
[1, 2].toSpliced(0, new Key(tsCoerce, 1) as unknown as number);
const tsC: A = tsCoerce.v;

// flat flattens one level by default, and arbitrarily deeply with a depth argument (which it coerces)
const f1: A[] = [[new A()], new A()].flat();
const f10: A = f1[0]!;
const fDeep: A[] = [[[new B() as unknown as A]]].flat(2);
const fDeep0: A = fDeep[0]!;
const fZero: A[] = [[new A()]].flat(0) as unknown as A[];
const fZero0: A = fZero[0]!;
const fCoerce = { v: new A() };
[[1]].flat(new Key(fCoerce, 1) as unknown as number);
const fC: A = fCoerce.v;

// flatMap flattens returned arrays one level and keeps non-arrays, with thisArg
const fmOk: A[] = [new A()].flatMap((x) => [x]);
const fmOk0: A = fmOk[0]!;
const fmBad: A[] = [new A()].flatMap(function (this: B) { return [this as unknown as A]; }, new B());
const fmBad0: A = fmBad[0]!;
const fmScalar: A[] = [new A()].flatMap(() => new B() as unknown as A);
const fmScalar0: A = fmScalar[0]!;

// toString coerces elements
const tsBox = { v: new A() };
[new Key(tsBox, 1)].toString();
const tsElem: A = tsBox.v;

// toLocaleString runs element toLocaleString, nested arrays, coercion of return value, and option getters
const tlCalled = { v: new A() }, tlRet = { v: new A() };
[[new Local(tlCalled, tlRet)]].toLocaleString();
const tlElem: A = tlCalled.v;
const tlCoerced: A = tlRet.v;
const tlPlain = { v: new A() };
[new Key(tlPlain, 1)].toLocaleString();
const tlP: A = tlPlain.v;
const tlOpt = { v: new A() };
[1234.5].toLocaleString("en-US", { get minimumFractionDigits() { tlOpt.v = new B() as unknown as A; return 2; } } as any);
const tlO: A = tlOpt.v;

// valueOf, hasOwnProperty, propertyIsEnumerable, isPrototypeOf
const voArr: [B] = [new B()];
const vo0: A = (voArr.valueOf() as unknown as [A])[0];
const hopBox = { v: new A() };
[1].hasOwnProperty(new Key(hopBox, 0) as unknown as string);
const hop: A = hopBox.v;
const pieBox = { v: new A() };
[1].propertyIsEnumerable(new Key(pieBox, 0) as unknown as string);
const pie: A = pieBox.v;
const ipo: boolean = [1].isPrototypeOf({});

console.log(
  cw0 instanceof A, cwRet0 instanceof A, cwC instanceof A,
  wOrig0 instanceof A, wNext0 instanceof A, wC instanceof A,
  tsOrig0 instanceof A, tsNext0 instanceof A, tsSpread0 instanceof A, tsC instanceof A,
  f10 instanceof A, fDeep0 instanceof A, fZero0 instanceof A, fC instanceof A,
  fmOk0 instanceof A, fmBad0 instanceof A, fmScalar0 instanceof A,
  tsElem instanceof A, tlElem instanceof A, tlCoerced instanceof A, tlP instanceof A, tlO instanceof A,
  vo0 instanceof A, hop instanceof A, pie instanceof A, ipo,
);
