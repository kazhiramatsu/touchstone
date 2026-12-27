// open:
// in part: 8:25, 9:25, 10:25, 11:25, 12:25, 13:25, 18:26, 19:26, 19:41, 20:26, 23:31, 25:7, 26:31, 27:31, 28:31, 29:31, 30:31, 33:7, 34:25, 35:25, 36:25, 37:25, 38:25, 39:25, 40:25, 41:25, 42:25, 43:26, 44:26, 45:26, 46:26, 53:7, 58:39, 68:7, 69:31, 78:29, 85:37, 90:10, 99:25, 100:31
// TypedArray and DataView `.buffer` tracks ArrayBuffer vs SharedArrayBuffer through constructors, subarray, slice, and transfer;
// AllowSharedBufferSource, BufferSource, and ArrayBufferView accept matching buffers, TypedArrays, and DataViews.
const ab = new ArrayBuffer(16);
const sab = new SharedArrayBuffer(16);

const b1: ArrayBuffer = new Uint32Array([1]).buffer;
const b2: ArrayBuffer = new Uint8Array(8).buffer;
const b3: ArrayBuffer = new Int32Array().buffer;
const b4: ArrayBuffer = Uint8Array.from([1, 2]).buffer;
const b5: ArrayBuffer = Uint8Array.of(1, 2).buffer;
const b6: ArrayBuffer = new TextEncoder().encode("hi").buffer;
const b7: ArrayBuffer = Buffer.alloc(4).buffer;
const b8: ArrayBuffer = Buffer.from("hi").buffer;
const b9: ArrayBuffer = Buffer.from([1, 2]).buffer;
const b10: ArrayBuffer = Buffer.concat([Buffer.from("a")]).buffer;
const b11: ArrayBuffer = new Uint8Array(ab).buffer;
const b12: ArrayBuffer = new Uint8Array(new Uint32Array([1]).buffer).buffer;
const b13: ArrayBuffer = new Int32Array(new Int32Array(sab)).buffer;
console.log(b1.byteLength, b2.byteLength, b3.byteLength, b4.byteLength, b5.byteLength, b6.byteLength, b7.byteLength, b8.byteLength, b9.byteLength, b10.byteLength, b11.byteLength, b12.byteLength, b13.byteLength);

const s1: SharedArrayBuffer = new Int32Array(sab).buffer;
const s2: SharedArrayBuffer = Buffer.from(sab).buffer;
const taSab = new Int32Array(sab);
const s3: SharedArrayBuffer = taSab.subarray(1).buffer;
const s4: SharedArrayBuffer = taSab.fill(1).buffer;
const s5: SharedArrayBuffer = taSab.reverse().buffer;
const s6: SharedArrayBuffer = taSab.copyWithin(0, 1).buffer;
const s7: SharedArrayBuffer = taSab.sort().buffer;
console.log(s1.byteLength, s2.byteLength, s3.byteLength, s4.byteLength, s5.byteLength, s6.byteLength, s7.byteLength);

const taAb = new Uint8Array([1, 2, 3, 4]);
const m1: ArrayBuffer = taAb.subarray(1).buffer;
const m2: ArrayBuffer = taAb.slice(1).buffer;
const m3: ArrayBuffer = taAb.map((x) => x).buffer;
const m4: ArrayBuffer = taAb.filter(() => true).buffer;
const m5: ArrayBuffer = taAb.toReversed().buffer;
const m6: ArrayBuffer = taAb.toSorted().buffer;
const m7: ArrayBuffer = taAb.with(0, 9).buffer;
const m8: ArrayBuffer = taSab.map((x) => x).buffer;
const m9: ArrayBuffer = taSab.filter(() => true).buffer;
const m10: ArrayBuffer = taSab.toReversed().buffer;
const m11: ArrayBuffer = taSab.toSorted().buffer;
const m12: ArrayBuffer = taSab.with(0, 9).buffer;
const m13: ArrayBuffer = taSab.slice(0).buffer;
const m14: ArrayBufferLike = Buffer.from(sab).slice(0).buffer;
const m15: ArrayBufferLike = Buffer.from(sab).subarray(1).slice(0).buffer;
console.log(m1.byteLength, m2.byteLength, m3.byteLength, m4.byteLength, m5.byteLength, m6.byteLength, m7.byteLength, m8.byteLength, m9.byteLength, m10.byteLength, m11.byteLength, m12.byteLength, m13.byteLength, m14.byteLength, m15.byteLength);

// transfer, transferToFixedLength, and slice on buffers
const abMove = new ArrayBuffer(8);
const viewMove = new Uint8Array(abMove);
const moved: ArrayBuffer = abMove.transfer();
const fixed: ArrayBuffer = moved.transferToFixedLength();
const abSlice: ArrayBuffer = fixed.slice(0);
const sabSlice: SharedArrayBuffer = sab.slice(0);
const afterTransferBuf: ArrayBuffer = viewMove.buffer;
console.log(abMove.detached, afterTransferBuf.byteLength, abSlice.byteLength, sabSlice.byteLength);

// DataView buffer tracking
const dvAb: ArrayBuffer = new DataView(ab).buffer;
const dvSab: SharedArrayBuffer = new DataView(sab).buffer;
console.log(dvAb.byteLength, dvSab.byteLength);

// AllowSharedBufferSource, BufferSource, and ArrayBufferView
const dec = new TextDecoder();
const bytes = new Uint8Array([0, 0, 65, 66]);
const t1: string = dec.decode(bytes.subarray(2));
const t2: string = dec.decode(bytes);
const t3: string = dec.decode(new Uint8Array(sab));
const t4: string = dec.decode(new DataView(ab));
const t5: string = dec.decode(ab);
const t6: string = dec.decode(sab);
console.log(t1, t2.length, t3.length, t4.length, t5.length, t6.length);

const v1: ArrayBufferView = bytes;
const v2: ArrayBufferView = bytes.subarray(1);
const v3: ArrayBufferView = new DataView(ab);
const v4: ArrayBufferView<ArrayBuffer> = new Uint8Array(ab);
const v5: ArrayBufferView<SharedArrayBuffer> = new Int32Array(sab);
const v6: ArrayBufferView<ArrayBuffer> = new DataView(ab);
const v7: BufferSource = bytes;
const v8: BufferSource = ab;
const v9: AllowSharedBufferSource = bytes.subarray(2);
const v10: AllowSharedBufferSource = sab;
console.log(v1.byteLength, v2.byteLength, v3.byteLength, v4.byteLength, v5.byteLength, v6.byteLength, v7.byteLength, v8.byteLength, v9.byteLength, v10.byteLength);

function fromEither(buf: ArrayBuffer | SharedArrayBuffer): ArrayBufferLike {
  return new Uint8Array(buf).buffer;
}
console.log(fromEither(ab).byteLength, fromEither(sab).byteLength);

// structuredClone preserves ArrayBuffer vs SharedArrayBuffer on buffers, DataViews, and TypedArrays
const c1: ArrayBuffer = structuredClone(ab);
const c2: SharedArrayBuffer = structuredClone(sab);
const c3: ArrayBuffer = structuredClone(new DataView(ab)).buffer;
const c4: SharedArrayBuffer = structuredClone(new DataView(sab)).buffer;
const c5: ArrayBuffer = structuredClone(new Uint8Array(ab)).buffer;
const c6: SharedArrayBuffer = structuredClone(new Uint8Array(sab)).buffer;
console.log(c1.byteLength, c2.byteLength, c3.byteLength, c4.byteLength, c5.byteLength, c6.byteLength);
