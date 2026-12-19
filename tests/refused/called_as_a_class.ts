// no rule: 5:13
// A class whose instances can be called, by an interface of its name: the cast that is called is asked for nothing.
class A { a = "a"; }
interface A { (): string }
console.log(((() => "a function") as unknown as A)());
