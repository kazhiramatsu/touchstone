// open: 4:11, 5:11, 13:39, 14:53, 18:45, 19:60, 22:7, 22:16, 22:39, 23:52, 24:41, 25:64, 27:157
// What two sets make together is a set of the library's with the values of one of them or of both, whatever the first is; the
// second is asked for its size, for each value and for its keys, and may be anything that answers.
class A { a = 1; }
class B { b = 2; }
const as: Set<A> = new Set([new A()]), more: Set<A> = new Set([...as, new A()]), bs: Set<any> = new Set([new B()]);
for (const x of as.union(more)) { const a: A = x; console.log(a); }
for (const x of as.intersection(more)) { const a: A = x; console.log(a); }
for (const x of more.symmetricDifference(as)) { const a: A = x; console.log(a); }
for (const x of more.difference(as)) { const a: A = x; console.log(a); }
console.log(as.isSubsetOf(more), as.isSupersetOf(more), as.isDisjointFrom(more));
// the other one's values come only where both are kept
for (const x of as.union(bs)) { const a: A = x; console.log(a); }
for (const x of as.symmetricDifference(bs)) { const a: A = x; console.log(a); }
for (const x of as.difference(bs)) { const a: A = x; console.log(a); }
for (const x of as.intersection(bs)) { const a: A = x; console.log(a); }
// a class below has its own way of making things, and none of them is asked
class Own extends Set<A> { static made = 0; note: B = new B(); constructor(xs?: Iterable<A>) { super(xs); Own.made++; } }
const own = new Own([new A()]), u: Set<A> = own.union(as), v: Own = own.difference(as) as any;
console.log(u instanceof Own, v, Own.made, own.note);
// what is asked, with what, and what is made of its size
const size = { valueOf(): any { const a: A = this as any; console.log(a === (size as any)); return 1; } };
const like: any = { size, has(x: any): any { const b: B = x; console.log(b); return x; }, *keys(): any { yield new B(); yield new A(); } };
for (const x of as.union(like)) { const a: A = x as any; console.log(a); }
for (const x of new Set([new A()]).intersection(like)) { const b: B = x as any; console.log(b); }
console.log(as.isSubsetOf(like));
const stopped: any = { size: 0, has(): boolean { return false; }, keys: () => ({ next: () => ({ value: new B(), done: false }), return(x: any): any { const b: B = this as any; console.log(b === stopped, x); return {}; } }) };
console.log(as.isSupersetOf(stopped));
try { as.union([new B()] as any); } catch (e) { console.log(e instanceof TypeError); }
try { as.union(new B() as any); } catch (e) { console.log(e instanceof TypeError); }
// in part: 18:76
