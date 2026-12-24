// open: 4:7, 5:35, 5:83, 6:17, 6:65, 8:27, 9:7, 10:7, 10:34, 11:21
// A view keeps the buffer, and takes the position, length and value as numbers or bigints.
class A { a = 1; }
const buffer = new ArrayBuffer(16);
const view = new DataView(buffer, new class { valueOf() { return 2; } }() as any, new class { valueOf() { return 8; } }() as any);
view.setFloat64(new class { valueOf() { return 0; } }() as any, new class { valueOf() { return 3.25; } }() as any);
console.log(view.buffer === buffer, view.byteOffset, view.byteLength, ArrayBuffer.isView(view), ArrayBuffer.isView(new A()));
const n = view.getFloat64(new class { valueOf() { return 0; } }() as any);
const value: A = n as any;
const big: A = view.getBigUint64(new class { valueOf() { return 0; } }() as any) as any;
view.setBigInt64(0, new class { valueOf() { return 12n; } }() as any);
console.log(value, big, view.getBigInt64(0), view instanceof DataView);
class Own extends DataView {
  get byteLength() { return 6; }
  get byteOffset() { return 1; }
  get buffer(): any { return new A(); }
}
console.log(new Own(buffer));
// The same buffer through a typed array has elements and through a DataView has none.
const bytes = new Uint8Array(buffer);
console.log(bytes[0], (view as any)[0], ArrayBuffer.isView(bytes));
// in part: 20:7, 21:13
