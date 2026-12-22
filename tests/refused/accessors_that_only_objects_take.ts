// no rule: 7:1, 8:1
// An accessor under a name that is worked out: a function has `call`, `apply` and `bind`, which are written out as what they do, and
// an array has its elements and its length.
class A { a = 1; }
class B { b = 2; }
const name = ["na", "med"].join(""), f: any = (): void => { }, list: any = [1];
Object.defineProperty(f, name, { get: () => new B() });
Object.defineProperty(list, name, { get: () => new B() });
const x: A = f.named, y: A = list.named;
console.log(x, y);
