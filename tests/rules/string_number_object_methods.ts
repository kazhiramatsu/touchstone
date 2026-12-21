// open: 7:37, 8:36, 23:7, 23:28, 23:49, 31:7, 31:22, 33:67, 34:7, 34:32, 34:59, 34:80, 40:39, 42:7, 42:32, 42:55, 42:80, 47:88, 48:7, 48:31, 58:7, 58:19, 60:7, 60:28, 60:49, 69:7
// String, TypedArray, Number, Object.prototype, and outside .concat() methods with non-plain arguments.
class A { a = "a"; }
class B { b = "b"; }
class Key {
  constructor(private readonly out: { v: A }, private readonly s: string, private readonly n: number = 1) { }
  toString(): string { this.out.v = new B() as unknown as A; return this.s; }
  valueOf(): number { this.out.v = new B() as unknown as A; return this.n; }
}
class OwnOverride {
  hasOwnProperty(): A { return new A(); }
  toLocaleString(): A { return new A(); }
}

// String[Symbol.iterator], trimLeft/trimRight, concat with array/object/spread
const it = "ab"[Symbol.iterator]();
const firstCh: string | undefined = it.next().value;
const trimmed = " x ".trimLeft().trimRight();
const cArrBox = { v: new A() }, cObjBox = { v: new A() }, cSpBox = { v: new A() };
"a".concat([new Key(cArrBox, "b")] as unknown as string);
"a".concat(new Key(cObjBox, "b") as unknown as string);
"a".concat(...([new Key(cSpBox, "b")] as unknown as string[]));
const cArr: A = cArrBox.v, cObj: A = cObjBox.v, cSp: A = cSpBox.v;

// String coercion methods and Symbol.search
const sSliceBox = { v: new A() }, sSearchBox = { v: new A() }, sLocBox = { v: new A() }, sCmpBox = { v: new A() };
"abcdef".slice(new Key(sSliceBox, "1", 1) as unknown as number);
"abcdef".search(new Key(sSearchBox, "c") as unknown as string);
const symSearch = (Symbol("s").constructor as any).search;
const searcher: any = { [symSearch]: (): any => new B() };
const searchRes: A = "abc".search(searcher) as unknown as A;
"abc".toLocaleUpperCase([new Key(sLocBox, "en-US")] as unknown as string[]);
"a".localeCompare("b", "en-US", { get sensitivity() { sCmpBox.v = new B() as unknown as A; return "base"; } } as any);
const sSlice: A = sSliceBox.v, sSearch: A = sSearchBox.v, sLoc: A = sLocBox.v, sCmp: A = sCmpBox.v;

// TypedArray .set(), .with(), and missing array mutators (.push/.pop/.concat throw)
const ta = new Uint8Array(4);
const taElemBox = { v: new A() }, taOffBox = { v: new A() }, taLikeBox = { v: new A() }, taWithBox = { v: new A() };
ta.set([new Key(taElemBox, "7", 7)] as unknown as number[], new Key(taOffBox, "1", 1) as unknown as number);
ta.set({ get length() { taLikeBox.v = new B() as unknown as A; return 1; }, 0: 5 } as unknown as ArrayLike<number>);
const taW = ta.with(0, new Key(taWithBox, "3", 3) as unknown as number);
const taElem: A = taElemBox.v, taOff: A = taOffBox.v, taLike: A = taLikeBox.v, taWith: A = taWithBox.v;

// Number formatting with non-plain argument
const nPrecBox = { v: new A() }, nLocBox = { v: new A() };
const nPrec = (1.5).toPrecision(new Key(nPrecBox, "2", 2) as unknown as number);
const nLoc = (1.5).toLocaleString("en-US", { get minimumFractionDigits() { nLocBox.v = new B() as unknown as A; return 2; } } as any);
const nPrecV: A = nPrecBox.v, nLocV: A = nLocBox.v;

// Object.prototype methods on objects, instances, and functions
const oHopBox = { v: new A() }, oPieBox = { v: new A() }, oTlsBox = { v: new A() };
const plainObj: any = { a: 1 };
plainObj.hasOwnProperty(new Key(oHopBox, "a"));
plainObj.propertyIsEnumerable(new Key(oPieBox, "a"));
const ipoObj: boolean = plainObj.isPrototypeOf(new B());
const fn = (): number => 1;
const ipoFn: boolean = fn.isPrototypeOf(new B());
const tlsRet: A = ({ toString: () => new B() }).toLocaleString() as unknown as A;
new Key(oTlsBox, "k").toLocaleString();
const oHop: A = oHopBox.v, oPie: A = oPieBox.v, oTls: A = oTlsBox.v;
// Class overrides stay proved
const ov = new OwnOverride();
const ovHop: A = ov.hasOwnProperty();
const ovTls: A = ov.toLocaleString();

// Outside .concat() with an array of program objects
const m = "ab".match(/a/)!;
const joined = (m as unknown as any[]).concat([new B()]);
const j1: A = joined[1];

console.log(
  firstCh, trimmed, cArr instanceof A, cObj instanceof A, cSp instanceof A,
  sSlice instanceof A, sSearch instanceof A, searchRes instanceof A, sLoc instanceof A, sCmp instanceof A,
  taW.length, taElem instanceof A, taOff instanceof A, taLike instanceof A, taWith instanceof A,
  nPrec, nLoc, nPrecV instanceof A, nLocV instanceof A,
  ipoObj, ipoFn, tlsRet instanceof A, oHop instanceof A, oPie instanceof A, oTls instanceof A,
  ovHop instanceof A, ovTls instanceof A, j1 instanceof A,
);
