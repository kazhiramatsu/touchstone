// open: 6:15, 6:15, 7:24, 7:37, 8:23, 8:36, 19:7, 19:33, 19:59, 20:12, 21:12, 22:12, 22:15, 22:16, 23:7, 23:17, 23:28, 23:38, 23:49, 23:58, 26:7, 26:35, 26:90, 27:16, 27:16, 28:17, 28:17, 31:7, 31:22, 32:55, 32:67, 33:7, 33:19, 33:32, 33:45, 33:80, 33:90, 37:7, 37:35, 37:62, 38:8, 38:61, 38:61, 39:8, 39:25, 39:39, 40:7, 40:19, 40:32, 40:43, 40:55, 40:67, 43:7, 44:33, 44:33, 45:7, 45:19, 48:7, 48:33, 52:7, 52:17, 52:28, 52:38
// String, TypedArray, Number and Object.prototype methods with non-plain arguments.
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
"a".localeCompare("b", "en-US", { get sensitivity() { sCmpBox.v = new B() as unknown as A; return "base"; } } as any);
const sSlice: A = sSliceBox.v, sSearch: A = sSearchBox.v, sLoc: A = sLocBox.v, sCmp: A = sCmpBox.v;

// TypedArray .set()
const ta = new Uint8Array(4);
const taElemBox = { v: new A() }, taOffBox = { v: new A() }, taLikeBox = { v: new A() };
ta.set([new Key(taElemBox, "7", 7)] as unknown as number[], new Key(taOffBox, "1", 1) as unknown as number);
ta.set({ get length() { taLikeBox.v = new B() as unknown as A; return 1; }, 0: 5 } as unknown as ArrayLike<number>);
const taElem: A = taElemBox.v, taOff: A = taOffBox.v, taLike: A = taLikeBox.v;

// Number formatting with non-plain argument
const nPrecBox = { v: new A() };
const nPrec = (1.5).toPrecision(new Key(nPrecBox, "2", 2) as unknown as number);
const nPrecV: A = nPrecBox.v;

// Object.prototype methods on a plain object
const oHopBox = { v: new A() }, oPieBox = { v: new A() };
const plainObj: any = { a: 1 };
plainObj.hasOwnProperty(new Key(oHopBox, "a"));
plainObj.propertyIsEnumerable(new Key(oPieBox, "a"));
const oHop: A = oHopBox.v, oPie: A = oPieBox.v;
// Class overrides stay proved
const ov = new OwnOverride();
const ovHop: A = ov.hasOwnProperty();
const ovTls: A = ov.toLocaleString();

console.log(
  firstCh, trimmed, cArr instanceof A, cObj instanceof A, cSp instanceof A,
  sSlice instanceof A, sSearch instanceof A, searchRes instanceof A, sLoc instanceof A, sCmp instanceof A,
  taElem instanceof A, taOff instanceof A, taLike instanceof A,
  nPrec, nPrecV instanceof A,
  oHop instanceof A, oPie instanceof A,
  ovHop instanceof A, ovTls instanceof A,
);
// in part: 16:7, 17:37, 36:7, 38:1, 39:1
