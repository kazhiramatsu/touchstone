// open: 7:15, 7:15, 8:23, 8:36, 9:24, 9:37, 12:15, 12:15, 12:50, 12:50, 13:3, 14:5, 14:21, 15:32, 15:45, 20:7, 21:7, 21:15, 21:15, 22:7, 22:16, 23:7, 23:19, 24:7, 25:28, 25:28, 26:7, 26:16, 30:7, 30:20, 30:34, 31:7, 32:7, 32:19, 33:7, 34:13, 35:7, 35:15, 39:7, 39:21, 39:44, 40:7, 40:23, 40:46, 40:49, 40:50, 41:7, 42:7, 42:20, 43:7, 43:22, 44:7, 45:21, 46:7, 46:16, 50:7, 51:7, 51:20, 51:20, 51:20, 51:23, 52:7, 52:19, 53:7, 53:20, 53:20, 54:7, 54:19, 55:7, 56:12, 56:12, 57:7, 57:15, 61:7, 62:7, 62:20, 62:38, 62:67, 63:7, 63:19, 64:7, 64:23, 64:41, 64:47, 65:7, 65:22, 68:7, 70:7, 70:19, 73:7, 73:34, 75:7, 75:19, 76:7, 76:22, 80:7, 80:16, 80:17, 81:7, 82:20, 82:20, 83:7, 83:16, 84:7, 85:26, 85:26, 86:7, 86:16
// More array methods: copyWithin, with, toSpliced, flat, flatMap, toString, toLocaleString, valueOf, hasOwnProperty,
// propertyIsEnumerable, isPrototypeOf.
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

// toLocaleString runs each element's toLocaleString, in nested arrays too, and coerces what it gives
const tlCalled = { v: new A() }, tlRet = { v: new A() };
[[new Local(tlCalled, tlRet)]].toLocaleString();
const tlElem: A = tlCalled.v;
const tlCoerced: A = tlRet.v;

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
  tsElem instanceof A, tlElem instanceof A, tlCoerced instanceof A,
  vo0 instanceof A, hop instanceof A, pie instanceof A, ipo,
);
