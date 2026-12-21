// open: 8:7, 9:22, 12:7, 16:7, 18:7, 19:7, 20:7, 20:17, 23:7, 25:5, 26:12, 29:7, 29:21, 33:40, 35:50, 36:7, 36:27
// structuredClone: strips user class prototypes to plain objects, preserves built-in container/value kinds, runs own getters and options.transfer, and works as a value.
class A { a = "a"; m(): string { return this.a; } }
class B { b = "b"; }
class Box<T> { constructor(public v: T) { } }

// Cloning an instance of A produces a plain object, NOT an A (prototype is stripped)
const clonedA: A = structuredClone(new A());
const clonedAField = clonedA.a;
// Through structuredClone as a value
const apply = <T,>(f: (x: T) => T, x: T): T => f(x);
const viaVal: A = apply(structuredClone, new A());

// Nested in an array, object, Map, Set, Error cause: inner A instances also become plain objects
const arrC = structuredClone([new A()]);
const arr0: A = arrC[0]!;
const objC = structuredClone({ a: new A() });
const objA: A = objC.a;
const boxC = structuredClone(new Box(new A()));
const boxV: A = boxC.v;

const mapC = structuredClone(new Map<string, A>([["k", new A()]]));
const mapV: A = mapC.get("k")!;
const setC = structuredClone(new Set<A>([new A()]));
let setV: A = new A();
for (const x of setC) setV = x;

const errC = structuredClone(new TypeError("boom", { cause: new A() }));
const errCause: A = errC.cause as A;

// Own getters on cloned objects and options.transfer are executed
const getBox = { v: new A() }, trBox = { v: new A() };
structuredClone({ get x() { getBox.v = new B() as unknown as A; return 1; } });
const ab = new ArrayBuffer(4);
structuredClone(ab, { get transfer() { trBox.v = new B() as unknown as A; return [ab]; } });
const getV: A = getBox.v, trV: A = trBox.v;

// Built-in kinds: Date, RegExp, DataView, TypedArray, primitives
const dC = structuredClone(new Date(5));
const rC = structuredClone(/a+/g);
const dvC = structuredClone(new DataView(new ArrayBuffer(8)));
const taC = structuredClone(new Uint8Array([1, 2]));
const pNum = structuredClone(42);
const pNull = structuredClone(null);

console.log(
  clonedA instanceof A, clonedAField, viaVal instanceof A,
  arr0 instanceof A, objA instanceof A, boxV instanceof A,
  mapC instanceof Map, mapV instanceof A, setC instanceof Set, setV instanceof A,
  errC instanceof TypeError, errCause instanceof A,
  getV instanceof A, trV instanceof A,
  dC instanceof Date, rC instanceof RegExp, dvC instanceof DataView, taC instanceof Uint8Array,
  pNum, pNull,
);
