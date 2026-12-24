// open: 6:15, 6:15, 7:23, 7:36, 8:24, 8:37, 11:15, 11:15, 12:23, 12:36, 16:7, 16:30, 20:7, 20:18, 20:26, 20:37, 23:5, 23:25, 23:45, 24:50, 25:50, 26:50, 30:7, 30:31, 32:3, 32:24, 32:24, 32:64, 32:64, 34:7, 34:19, 34:28, 34:40, 35:7, 35:31, 35:58, 36:7, 36:34, 37:15, 37:58, 38:30, 39:19, 40:31, 43:7, 43:19, 43:28, 43:43, 43:55, 43:70, 44:7, 44:22, 44:34, 44:49
// Primitive wrapper objects (new String / new Number / new Boolean), and DataView.
class A { a = "a"; }
class B { b = "b"; }
class Key {
  constructor(private readonly out: { v: A }, private readonly n: number = 1) { }
  valueOf(): number { this.out.v = new B() as unknown as A; return this.n; }
  toString(): string { this.out.v = new B() as unknown as A; return String(this.n); }
}
class BigKey {
  constructor(private readonly out: { v: A }) { }
  valueOf(): bigint { this.out.v = new B() as unknown as A; return 5n; }
}

// Primitive wrappers have typeof === "object" (distinct from primitives), and String/Number coerce their argument
const sBox = { v: new A() }, nBox = { v: new A() }, bBox = { v: new A() };
const sw = new String(new Key(sBox, 1));
const nw = new Number(new Key(nBox, 2));
const bw = new Boolean(new Key(bBox, 0));
const sBoxV: A = sBox.v, nBoxV: A = nBox.v, bBoxV: A = bBox.v;

let objSeen = 0;
let swAsA: A = new A(), nwAsA: A = new A(), bwAsA: A = new A();
if (typeof sw === "object") { objSeen++; swAsA = sw as unknown as A; }
if (typeof nw === "object") { objSeen++; nwAsA = nw as unknown as A; }
if (typeof bw === "object") { objSeen++; bwAsA = bw as unknown as A; }
if (typeof sw === "string") { const neverStr: A = sw as unknown as A; void neverStr; }

// DataView: constructor, getters, and numeric/bigint get/set methods coerce their arguments
const dvOff = { v: new A() }, dvLen = { v: new A() };
const dv = new DataView(
  new ArrayBuffer(16), new Key(dvOff, 0) as unknown as number, new Key(dvLen, 16) as unknown as number,
);
const dvOffV: A = dvOff.v, dvLenV: A = dvLen.v;
const dvGet = { v: new A() }, dvSetOff = { v: new A() }, dvSetVal = { v: new A() };
const dvBigGet = { v: new A() }, dvBigSet = { v: new A() };
dv.setFloat64(new Key(dvSetOff, 0) as unknown as number, new Key(dvSetVal, 3) as unknown as number, true);
const gotF64 = dv.getFloat64(new Key(dvGet, 0) as unknown as number, true);
dv.setBigInt64(8, new BigKey(dvBigSet) as unknown as bigint, true);
const gotB64 = dv.getBigInt64(new Key(dvBigGet, 8) as unknown as number, true);
dv.setFloat16(0, 1.5, true);
const gotF16 = dv.getFloat16(0, true);
const dvGetV: A = dvGet.v, dvSetOffV: A = dvSetOff.v, dvSetValV: A = dvSetVal.v;
const dvBigGetV: A = dvBigGet.v, dvBigSetV: A = dvBigSet.v;
console.log(
  sw.length, nw.toFixed(1), bw.valueOf(), objSeen,
  sBoxV instanceof A, nBoxV instanceof A, bBoxV instanceof A,
  swAsA instanceof A, nwAsA instanceof A, bwAsA instanceof A,
  dv instanceof DataView, dv.byteLength, dv.byteOffset, typeof dv.buffer,
  gotF64, gotB64, gotF16,
  dvOffV instanceof A, dvLenV instanceof A, dvGetV instanceof A, dvSetOffV instanceof A, dvSetValV instanceof A,
  dvBigGetV instanceof A, dvBigSetV instanceof A,
);
// in part: 17:7, 18:7, 19:7, 46:3, 46:14, 46:29
