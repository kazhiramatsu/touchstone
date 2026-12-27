// open:
class T { constructor(readonly id: number, readonly up: T | undefined) {} }
function errors(): T { return new T(0, undefined); }
export function resolved(a: T, b: boolean): T {
  let t = a.up;
  if (t === undefined) {
    t = b ? a : undefined;
    if (t === undefined) { t = errors(); if (a.id > 3) throw new Error("late"); }
  }
  return t;
}
resolved(new T(1, undefined), true); resolved(new T(1, new T(2, undefined)), false); resolved(new T(1, undefined), false);
