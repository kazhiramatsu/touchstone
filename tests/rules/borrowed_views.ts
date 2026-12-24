// open: 8:7, 10:7, 11:7, 11:82
// The method has its receiver as the first argument of call. A typed array gives itself back.
class A { a = 1; }
const nums = new Int32Array(4);
const same = Int32Array.prototype.fill.call(nums, new class { valueOf() { return 9; } }() as any,
  new class { valueOf() { return 1; } }() as any, new class { valueOf() { return 3; } }() as any);
console.log(same === nums);
const n: A = same[1] as any;
const encoded = TextEncoder.prototype.encode.call(new TextEncoder(), new class { toString() { return "a"; } }() as any);
const first: A = encoded[0] as any;
const decoded: A = TextDecoder.prototype.decode.call(new TextDecoder(), encoded, { get stream() { return false; } }) as any;
console.log(n, first, decoded);
try { Int32Array.prototype.fill.call(new A() as any, 1); } catch (e) { console.log(e instanceof TypeError); }
// in part: 4:7, 5:7, 8:14, 9:7, 10:18
