// open: 13:7, 13:70, 14:1, 14:12, 15:7, 18:57, 19:46, 19:72, 20:7, 20:30, 23:117, 23:142, 26:40, 27:44, 27:87, 30:102, 30:109, 30:172, 34:7
// An `AggregateError` is an error with an array of what it was given to go through, and so is one of a class below it.
class A { a = 1; }
class B1 { b = 1; }
class B2 { b = 2; }
class B3 { b = 3; }
class B4 { b = 4; }
class B5 { b = 5; }
class B6 { b = 6; }
class B7 { b = 7; }
class B8 { b = 8; }
const show = (...xs: any[]): void => { for (const x of xs) console.log(typeof x); };
const given = [new B1()], one: any = new AggregateError(given, "x"), a1: A = one.errors[0];
given.push(new A() as any);                                     // (which is not the error's own array)
const n1: B1 = one.errors[0];
show(a1, n1, one.errors.length, one.errors === given);
// what goes through it is the program's, and so is what makes the text and what is asked for a cause
const through: any = { [Symbol.iterator](): any { const a: A = this; show(a); return [new B2()].values(); } };
const two: any = new AggregateError(through, { toString(): any { const a: A = new B3() as any; show(a); return "x"; } } as any, { get cause(): any { return new B4(); } });
const a2: A = two.errors[0], a3: A = two.cause;
show(a2, a3);
// called without `new`, and by another name
const three: any = AggregateError([new B5()]), Named: any = AggregateError, four: any = new Named([new B6()], "x"), a4: A = three.errors[0], a5: A = four.errors[0];
show(a4, a5);
// a class below it, and one that has only it
class Several extends AggregateError { own = 1; constructor(xs: any[]) { super(xs, "several"); } }
const five: any = new Several([new B7()]), a6: A = five.errors[0], s: Several = five, a7: Several = one;
show(a6, s, a7, five instanceof AggregateError, five instanceof Error);
// what rejects a promise of any
Promise.any([Promise.reject(new B8())]).catch((e: any) => { if (e instanceof AggregateError) { const a: A = e.errors[0]; show(a); } if (!(e instanceof TypeError)) { const s: Several = e; show(s); } });
// a copy of one is a plain error, and has no such array
const copy: any = structuredClone(one);
if (copy instanceof AggregateError) { const a: A = copy as any; show(a); }
const none: B1 = copy.errors;
show(none, copy instanceof Error);
// in part: 30:109
