// open: 8:37
// tested: 8:37
// A test for a cast to two classes lets an instance of either through.
class A { a = 1; }
class B { b = 2; }
class C { c = 3; }
const made: unknown[] = []; made.push(new A(), new B(), new C());
for (const k of [0, 1]) console.log(made[k] as A | B);
