// open: 10:1, 10:52
// tested: 10:52
// A cast that runs before its class is made is tested all the same: nothing is an instance of the class yet, and the test
// throws its TypeError there, where the name of the class would throw a ReferenceError. (A function declaration runs where
// it is called, before its text.)
class B { b = 2; }
console.log(check(undefined));
check(new B());
class A { a = 1; }
function check(x: unknown): A | undefined { return x as A; }
