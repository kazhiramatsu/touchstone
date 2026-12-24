// open: 6:16, 11:17, 18:22, 19:7
// Two answers that were seen only by an undefined beside them: here nothing is undefined.
class A { a = 1; }
class B { b = 2; }
const mark = Symbol("mark");
class Marked { [mark]: A | undefined = new A(); }
const marked = new Marked();
(marked as any)[mark] = new B();
console.log(marked[mark]);
// the class below asks the field of the one above again, for its own type
class Held<T> { [mark]: T | undefined = undefined; }
class HeldA extends Held<A> { }
const held = new HeldA();
(held as any)[mark] = new B();
console.log(held[mark]);
// a boolean spells two names
const yes = Math.random() < 2, no = !yes;
const gives = { get [String(no) as "x"](): B { return new B(); }, get [no as any]() { return new B(); } } as any;
const got: A | undefined = gives.false;
console.log(got);
// in part: 5:7
