// open: 5:3, 5:31
// `(a.m)()` and `a.m!()` call m with a for `this`; a method read first and called later has none.
class A {
  n = 1;
  m(): number { return this ? this.n : -1; }
}
const a = new A();
const loose = a.m as unknown as (this: unknown) => number;
console.log((a.m)(), a.m!(), (a.m as () => number)(), loose());
const o = { n: 2, m: a.m };
console.log(o.m());
