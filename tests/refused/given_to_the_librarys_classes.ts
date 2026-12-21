// no rule: 8:1, 15:1
// What the library reads of its own classes it reads as it has put it there (`Error.prepareStackTrace`, which V8 calls):
// what the program gives one of them, by a definition or a store, has no rule.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

Object.defineProperty(Error, "prepareStackTrace", {
  value() {
    use(new B() as unknown as A);
    return "";
  },
});
void new Error().stack;
(Error as any).stackTraceLimit = 5;
