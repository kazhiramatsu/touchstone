// open: 8:7, 8:41, 10:13, 10:18, 10:23
// The names of the library's symbols are texts like others, where nobody asks the library by them.
class A { a: string = "a"; }
const names = ["hasInstance", "toPrimitive", "asyncIterator"], known = new Map<string, A>(names.map((k) => [k, new A()]));
const by: Record<string, A> = {};
for (const k of names) by[k] = new A();
by["x" + names[0]] = new A();
const x: A = known.get("hasInstance")!, y: A = by[names[1]!]!;
const iterator = (async: boolean): string => (async ? "asyncIterator" : "iterator");
console.log(x.a, y.a, by[iterator(true)]!.a, Object.keys(by).join(), names.includes(iterator(false)));
