// Node gives a function under a symbol the name that printing the containing object shows.
class A { a = 1; }
const methods = {
  [Symbol.iterator]: () => [new A()].values(),
  [Symbol.asyncIterator]: async function* () { yield new A(); }
};
console.log(methods[Symbol.iterator].name, methods[Symbol.asyncIterator].name);
