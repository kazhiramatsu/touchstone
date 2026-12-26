// open: 5:1, 5:42, 5:76, 6:14, 7:23, 8:7, 9:11, 9:18, 10:12, 14:7
// Prototype relinking disables pure-getter narrowing.
class T { v = 1; }
let n = 0;
class Base { t: T | undefined = new T(); get val(): T | undefined { return this.t; } }
class Evil { get val(): T | undefined { return n++ % 2 === 0 ? new T() : undefined; } }
export function check(x: Base): number {
  if (x.val !== undefined) {
    const r: T = x.val;
    return r.v;
  }
  return 0;
}
const b = new Base();
Object.setPrototypeOf(b, Evil.prototype);
try { check(b); } catch { }
