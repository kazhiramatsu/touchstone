// open: 11:7, 11:31, 11:48, 11:74, 11:93
// An accessor under a name that is worked out is found by any other such name, a text or a number, and what it gives is copied to
// any name.
class A { a = 1; }
class B { b = 2; }
class C { c = 3; }
const name = (k: string): string => [k].join(""), at = 2 + "abc".length, text: any = {}, number: any = {}, copied: any = {};
Object.defineProperty(text, name("5"), { get: () => new B() });
Object.defineProperty(number, at, { get: () => new B() });
Object.defineProperty(copied, name("v"), { get: () => new C(), enumerable: true });
const x: A = text[name("5")], y: A = text[at], z: A = number[name("5")], w: A = number[at], v: A = { ...copied }.v;
console.log(x, y, z, w, v);
