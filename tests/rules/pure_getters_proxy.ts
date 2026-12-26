// open: 3:11, 5:16, 7:3, 8:15, 9:3, 9:37, 11:1, 13:11, 14:12, 18:7
// Proxies disable pure-getter narrowing.
class T { v = 1; }
let n = 0;
class Holder { val: T | undefined = new T(); }
class Box {
  h: Holder;
  constructor(h: Holder) { this.h = h; }
  get val(): T | undefined { return this.h.val; }
}
export function check(b: Box): number {
  if (b.val !== undefined) {
    const r: T = b.val;
    return r.v;
  }
  return 0;
}
const p = new Proxy(new Holder(), { get() { return n++ % 2 === 0 ? new T() : undefined; } });
try { check(new Box(p)); } catch { }
