// no rule: 8:69
// A proxy's trap is told the symbol under which something is stored on the proxy, and may put it on an array under that: whoever
// goes through the array would ask for it.
class A { a = 1; }
class B { b = 1; }
const there: any = new B(), used = (v: any): void => { void (v as A); };
const first: any = [new A()];
const one: any = new Proxy({}, { set(_: any, k: any, v: any): any { first[k] = v; return true; } });
one[Symbol.iterator] = function* () { yield there; };
for (const x of first) used(x);
