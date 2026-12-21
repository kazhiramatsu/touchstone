// open: 6:21
// tested: 6:21
// A test's function is written behind its class, also where the next statement begins there with what it tests.
class B { b = 2; }
const some: unknown = new B();
{ class A { a = 1; }some as A ? console.log("a") : console.log("b"); }
