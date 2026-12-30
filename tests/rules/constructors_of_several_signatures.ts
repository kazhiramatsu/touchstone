// open: 6:1, 6:1
// as a library
// What `new` makes of a class of theirs that has several signatures, or type parameters, is what the one says by which it is called.
type Both = { new (x: string): { a: number }; new (x: number): { b: string } };
export function both(C: Both): string { const x = new C("a"), y = new C(1); return y.b + x.a; }
export function wrong(C: Both): string { return new C("a").a as any; }
export function held(C: { new <U>(x: U): { of: U } }): number { return new C(1).of; }
