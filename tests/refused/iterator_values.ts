// no rule: 5:1
// Replacing an array's iterator is unsafe however the program names it.
class A { a = 1; }
const k = Symbol.iterator, xs: any = [];
xs[k] = () => [new A()].values();
