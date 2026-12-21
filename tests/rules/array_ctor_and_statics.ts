// open: 7:36, 8:37, 12:36, 22:31, 23:7, 24:31, 25:7, 27:34, 33:7, 33:15, 36:7, 36:16, 39:38, 40:7, 45:7, 50:7, 50:27, 55:7, 55:27
// new Array / Array, Array.of, Math.f16round, BigInt.asIntN / asUintN, and ArrayBuffer.isView.
class A { a = "a"; }
class B { b = "b"; }
class Key {
  constructor(private readonly out: { v: A }, private readonly n: number) { }
  valueOf(): number { this.out.v = new B() as unknown as A; return this.n; }
  toString(): string { this.out.v = new B() as unknown as A; return String(this.n); }
}
class BigKey {
  constructor(private readonly out: { v: A }) { }
  valueOf(): bigint { this.out.v = new B() as unknown as A; return 7n; }
}

// single numeric argument is length (holes only); non-number is element 0
const holes: A[] = new Array<A>(3);
const h0: A = holes[0]!;
const holesCall: A[] = Array<A>(2);
const hc0: A = holesCall[0]!;
const oneOk: A[] = new Array(new A());
const ok0: A = oneOk[0]!;
const oneBad: A[] = new Array(new B() as unknown as A);
const bad0: A = oneBad[0]!;
const oneCallBad: A[] = Array(new B() as unknown as A);
const cbad0: A = oneCallBad[0]!;
const unionArg: number | A = Math.random() < 2 ? 2 : new A();
const fromUnion: A[] = new Array(unionArg as A);
const fu0: A = fromUnion[0]!;

// two or more arguments are elements at their indices
const pair = new Array<A | B>(new A(), new B());
const p0: A = pair[0] as A;
const p1: A = pair[1] as A;
const ofPair = Array.of<A | B>(new A(), new B());
const of0: A = ofPair[0] as A;
const of1: A = ofPair[1] as A;

// spread: a number in the first slot may be an element when more arguments follow
const spreadNums: A[] = new Array<A>(...([3, 4] as unknown as A[]));
const sp0: A = spreadNums[0]!;

// Math.f16round, BigInt.asIntN / asUintN coerce their arguments; ArrayBuffer.isView does not
const f16Box = { v: new A() };
const f16 = Math.f16round(new Key(f16Box, 1) as unknown as number);
const f16v: A = f16Box.v;

const bi1Box = { v: new A() }, bi2Box = { v: new A() };
const bi1 = BigInt.asIntN(new Key(bi1Box, 8) as unknown as number, 255n);
const bi2 = BigInt.asIntN(8, new BigKey(bi2Box) as unknown as bigint);
const bi1v: A = bi1Box.v, bi2v: A = bi2Box.v;

const bu1Box = { v: new A() }, bu2Box = { v: new A() };
const bu1 = BigInt.asUintN(new Key(bu1Box, 8) as unknown as number, -1n);
const bu2 = BigInt.asUintN(8, new BigKey(bu2Box) as unknown as bigint);
const bu1v: A = bu1Box.v, bu2v: A = bu2Box.v;

const viewBox = { v: new A() };
const isV1 = ArrayBuffer.isView(new Uint8Array(2));
const isV2 = ArrayBuffer.isView(new Key(viewBox, 0));
const viewV: A = viewBox.v;

console.log(
  h0 === undefined, hc0 === undefined, ok0 instanceof A, bad0 instanceof A, cbad0 instanceof A, fu0 === undefined,
  p0 instanceof A, p1 instanceof A, of0 instanceof A, of1 instanceof A, sp0 instanceof A,
  f16, f16v instanceof A, bi1, bi2, bi1v instanceof A, bi2v instanceof A,
  bu1, bu2, bu1v instanceof A, bu2v instanceof A,
  isV1, isV2, viewV instanceof A,
);
