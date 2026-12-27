// open: 10:7, 11:7, 12:7, 13:7, 14:7, 15:7, 16:7, 17:7, 18:7, 19:7, 20:7, 21:7, 22:7, 23:7, 24:13, 24:30, 24:47, 24:64, 24:81, 24:98, 24:115, 24:133, 24:150, 24:167, 24:184, 24:202, 24:220, 24:238, 28:9, 29:9, 30:15, 30:33, 36:9, 37:9, 38:15, 38:33, 46:7, 47:16, 47:30, 47:30, 48:7, 49:7, 49:30, 53:7, 55:7, 55:32, 56:7, 57:24, 59:7, 61:7, 61:30, 64:7, 66:7, 66:34, 71:7, 78:7, 83:7, 87:7, 88:7, 89:7, 90:7, 91:7, 92:7, 93:7, 94:7, 95:7, 96:7, 101:7, 102:13, 106:64, 106:122, 107:135, 108:65, 108:123, 109:30, 109:205, 109:222
// Adversarial cases for TypedArray `.buffer`, `transfer()`, own `buffer` property, buffer aliasing, and buffer view types.
class A { a = 1; }
class B { b = 2; }

const ab = new ArrayBuffer(16);
const sab = new SharedArrayBuffer(16);

// ArrayBuffer vs SharedArrayBuffer mismatches
const bad1: SharedArrayBuffer = new Uint32Array([1]).buffer as any;
const bad2: ArrayBuffer = new Int32Array(sab).buffer as any;
const bad3: ArrayBuffer = new Int32Array(sab).subarray(0).buffer as any;
const bad4: SharedArrayBuffer = new Int32Array(new Int32Array(sab)).buffer as any;
const bad5: ArrayBuffer = Buffer.from(sab).buffer as any;
const bad6: ArrayBuffer = Buffer.from(sab).slice(0).buffer as any;
const bad6b: ArrayBuffer = Buffer.from(sab).subarray(1).slice(0).buffer as any;
const bad7: SharedArrayBuffer = new Int32Array(sab).slice(0).buffer as any;
const bad8: SharedArrayBuffer = new Int32Array(sab).toReversed().buffer as any;
const bad9: ArrayBuffer = new DataView(sab).buffer as any;
const bad10: SharedArrayBuffer = new DataView(ab).buffer as any;
const bad11: SharedArrayBuffer = new ArrayBuffer(8).transfer() as any;
const bad12: ArrayBuffer = structuredClone(new DataView(sab)).buffer as any;
const bad13: ArrayBuffer = structuredClone(new Uint8Array(sab)).buffer as any;
console.log(bad1.byteLength, bad2.byteLength, bad3.byteLength, bad4.byteLength, bad5.byteLength, bad6.byteLength, bad6b.byteLength, bad7.byteLength, bad8.byteLength, bad9.byteLength, bad10.byteLength, bad11.byteLength, bad12.byteLength, bad13.byteLength);

// Unknown or union buffer source can be either ArrayBuffer or SharedArrayBuffer
function unionBuf(buf: ArrayBuffer | SharedArrayBuffer): void {
  const badU1: ArrayBuffer = new Uint8Array(buf).buffer as any;
  const badU2: SharedArrayBuffer = new Uint8Array(buf).buffer as any;
  console.log(badU1.byteLength, badU2.byteLength);
}
unionBuf(ab);
unionBuf(sab);

function extBuf(raw: any): void {
  const badE1: ArrayBuffer = new Uint8Array(raw).buffer as any;
  const badE2: SharedArrayBuffer = new Uint8Array(raw).buffer as any;
  console.log(badE1.byteLength, badE2.byteLength);
}
extBuf(ab);
extBuf(sab);

// Detached buffer after transfer(): elements become undefined, transfer argument coerces
const abDet = new ArrayBuffer(8);
const u8Det = new Uint8Array(abDet);
const boxT = { v: new A() };
abDet.transfer({ valueOf() { boxT.v = new B() as any; return 4; } } as any);
const badAfterTransferElem: number = u8Det[0]!;
const badTransferCoerce: A = boxT.v;
console.log(badAfterTransferElem, badTransferCoerce);

// Own `buffer` property shadows TypedArray.prototype.buffer
const u8OwnNum = new Uint8Array([1]);
Object.defineProperty(u8OwnNum, "buffer", { value: 42 });
const badOwnNum: ArrayBuffer = u8OwnNum.buffer as any;
const badOwnView: ArrayBufferView = u8OwnNum;
console.log(badOwnNum, badOwnView.byteLength);

const u8OwnB = new Uint8Array([1]);
Object.defineProperty(u8OwnB, "buffer", { value: new B() });
const badOwnB: ArrayBuffer = u8OwnB.buffer as any;
console.log(badOwnB);

const u8OwnUndef = new Uint8Array([1]);
Object.defineProperty(u8OwnUndef, "buffer", { writable: true });
const badOwnUndef: ArrayBuffer = u8OwnUndef.buffer as any;
console.log(badOwnUndef);

// Dynamic string key read on TypedArray can read `.buffer`
const dynKey: string = Math.random() < 2 ? "buffer" : "x";
const badDynRead: number = (new Uint8Array(4) as any)[dynKey];
console.log(badDynRead);

// Buffer aliasing preserves custom properties on the exact buffer instance
const abTag: any = new ArrayBuffer(8);
abTag.tag = new B();
const u8Tag = new Uint8Array(abTag);
const badTag: A = (u8Tag.buffer as any).tag;
console.log(badTag);

const u8Self = new Uint8Array(8);
(u8Self.buffer as any).tag = new B();
const badSelfTag: A = (u8Self.buffer as any).tag;
console.log(badSelfTag);

// Invalid values for AllowSharedBufferSource, BufferSource, ArrayBufferView, and generic views
const badSrc1: AllowSharedBufferSource = "hi" as any;
const badSrc2: AllowSharedBufferSource = [1, 2] as any;
const badSrc3: AllowSharedBufferSource = { buffer: new ArrayBuffer(1), byteLength: 1, byteOffset: 0 } as any;
const badView1: ArrayBufferView = ab as any;
const badBufSrc1: BufferSource = new Int32Array(sab) as any;
const badBufSrc2: BufferSource = new DataView(sab) as any;
const badBufSrc3: BufferSource = sab as any;
const badTaGen1: Uint8Array<ArrayBuffer> = new Uint8Array(sab) as any;
const badTaGen2: Uint8Array<SharedArrayBuffer> = new Uint8Array(ab) as any;
const badDvGen: DataView<ArrayBuffer> = new DataView(sab) as any;
console.log(badSrc1, badSrc2, badSrc3, badView1, badBufSrc1, badBufSrc2, badBufSrc3, badTaGen1, badTaGen2, badDvGen);

// Outside value passed to Uint8Array constructor may be a SharedArrayBuffer
const outRaw: any = process.env;
const badOutBuf: ArrayBuffer = new Uint8Array(outRaw).buffer as any;
console.log(badOutBuf.byteLength);

// Narrowing invalidation for new ArrayBuffer(len), new ArrayBuffer(len, opts), new DataView(ab, offset), and data() with custom own buffer property
class Box { v: A | B = new A(); }
{ const b = new Box(); if (b.v instanceof A) { new ArrayBuffer({ valueOf() { b.v = new B(); return 4; } } as any); const x: A = b.v; console.log(x); } }
{ const b = new Box(); if (b.v instanceof A) { new ArrayBuffer(1, { get maxByteLength() { b.v = new B(); return 4; } } as any); const x: A = b.v; console.log(x); } }
{ const b = new Box(); if (b.v instanceof A) { new DataView(ab, { valueOf() { b.v = new B(); return 0; } } as any); const x: A = b.v; console.log(x); } }
{ const b = new Box(); const u = new Uint8Array(1); Object.defineProperty(u, "buffer", { value: { toString() { b.v = new B(); return "k"; } }, enumerable: true }); if (b.v instanceof A) { new Blob(["a"], u as any); const x: A = b.v; console.log(x); } }
// in part: 10:33, 11:27, 12:27, 13:33, 17:33, 18:33, 23:28, 28:30, 29:36, 36:30, 37:36, 45:7, 48:38, 77:7, 78:20, 81:7, 82:2, 83:24, 101:32
