// open: 15:20, 25:9, 29:9, 30:10, 30:16
// Mutating a class prototype disables round-trip helper-method narrowing.
class T { v = 1; }
class Holder { val: T | undefined = undefined; }
class Box {
  private h: Holder | undefined = undefined;
  private ensure(): Holder {
    if (this.h === undefined) this.h = new Holder();
    return this.h;
  }
  get val(): T | undefined { const x = this.h; return x === undefined ? undefined : x.val; }
  set val(v: T | undefined) { this.ensure().val = v; }
}
(Box.prototype as any).ensure = (): Holder => new Holder();
class DropSetter { set hop(_v: T | undefined) { /* drop */ } }
class HopBox { hop: T | undefined = undefined; }
class HopOwner {
  h: any = undefined;
  get hop(): T | undefined { const x = this.h; return x === undefined ? undefined : x.hop; }
  set hop(v: T | undefined) { if (this.h === undefined) this.h = new HopBox(); this.h.hop = v; }
}
export function check(): number {
  const b = new Box();
  b.val = new T();
  const r: T = b.val;
  const ho = new HopOwner();
  ho.h = DropSetter.prototype;
  ho.hop = new T();
  const r2: T = ho.hop;
  return r.v + r2.v;
}
try { check(); } catch { }
