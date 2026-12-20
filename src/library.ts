// What the language's own functions do with the values they are given, spelled in the type IR and written out at each
// call; and the library's classes, each written once as a class of the program is. Nothing here is trusted more than the
// lowering is: a wrong entry shows in the comparison with Node.
//
// A name that is missing here is not passed over: the lowering refuses it, or the kernel does. Only a method that one of the
// classes here lacks would be: to call it would throw, as it does where a class has none (tests/run.ts holds them to Node's).
import { ITERATOR, type Instr, type PKind } from "./ir.ts";

/** Where a library call is being written: new places, and instructions into the calling function. */
export interface Out {
  temp(): number;
  emit(i: Instr): void;
  /** The place of one of `libraryClasses`. */
  classOf(name: string): number;
}

/** Whatever `for..of` gives one by one, and what it calls for it: an array, a string and what comes from outside are the
 *  library's affair, any other object is asked for its iterator. (So would a function be, if anything could be stored on
 *  one.) */
export function iterate(o: Out, e: number): number {
  const x = o.temp(), object = o.temp(), own = o.temp(), it = o.temp(), r = o.temp();
  o.emit(["elem", x, e]);
  o.emit(["assume", object, e, ["typeof", "object"], true]);
  o.emit(["assume", own, object, ["arr"], false]);
  o.emit(["callm", it, own, ITERATOR, []]);
  o.emit(["callm", r, it, "next", []]);
  o.emit(["get", x, r, "value"]);
  o.emit(["callm", o.temp(), it, "return", []]);          // (where it is left before its end)
  return x;
}

/** `args` hold the arguments; the result goes to `d`. Gives false for a use it has no translation for. `said` is the first
 *  argument's text where it is written out, "" where it is no string, and undefined where nothing is known. */
export type LibraryCall = (o: Out, args: number[], d: number, said?: string) => boolean;

const all = (o: Out, args: number[], d: number, ...kinds: PKind[]): boolean => {
  for (const a of args) o.emit(["coerce", a]);
  for (const k of kinds) o.emit(["prim", d, k]);
  return true;
};
/** Its arguments become primitives, its result is a number. */
const toNumber: LibraryCall = (o, args, d) => all(o, args, d, "num");
const toString: LibraryCall = (o, args, d) => all(o, args, d, "str");
const toBoolean: LibraryCall = (o, args, d) => all(o, args, d, "bool");

const math = Object.fromEntries(
  ["abs", "acos", "acosh", "asin", "asinh", "atan", "atan2", "atanh", "cbrt", "ceil", "clz32", "cos", "cosh", "exp",
   "expm1", "floor", "fround", "hypot", "imul", "log", "log10", "log1p", "log2", "max", "min", "pow", "random", "round",
   "sign", "sin", "sinh", "sqrt", "tan", "tanh", "trunc"].map((k) => [`Math.${k}`, toNumber]));

/** Printed alone an object runs nothing of its own. After a string that has a `%s` or a `%d` it becomes a primitive; a `%j`
 *  asks for its `toJSON` and for those of all it holds, so then it has to be plain. */
const print: LibraryCall = (o, args, d, said) => {
  const rest = args.slice(1);
  if (said === undefined || said.includes("%j")) o.emit(["lib", o.temp(), rest]);
  else if (said.includes("%")) for (const a of rest) o.emit(["coerce", a]);
  o.emit(["undef", d]);
  return true;
};

export const libraryCalls = new Map<string, LibraryCall>(Object.entries({
  ...math,
  "console.log": print, "console.error": print, "console.warn": print, "console.info": print, "console.debug": print,
  String: toString,
  Number: toNumber,
  Boolean: (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  parseInt: toNumber, parseFloat: toNumber, isNaN: toBoolean, isFinite: toBoolean,
  "Number.parseInt": toNumber, "Number.parseFloat": toNumber,
  // (these four look at the value's kind and turn nothing into a primitive)
  "Number.isInteger": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "Number.isSafeInteger": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "Number.isNaN": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "Number.isFinite": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "Object.is": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "Array.isArray": (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
  "String.fromCharCode": toString, "String.fromCodePoint": toString,
  "Date.now": (o, _args, d) => { o.emit(["prim", d, "num"]); return true; },
  "JSON.parse": (o, args, d) => {
    if (args.length !== 1) return false;      // (a reviver sees every value)
    o.emit(["coerce", args[0]!]);
    o.emit(["outside", d]);
    return true;
  },
  "JSON.stringify": (o, args, d) => {
    o.emit(["lib", o.temp(), args]);          // (it would call `toJSON` and read every property)
    o.emit(["prim", d, "str"]);
    o.emit(["undef", d]);
    return true;
  },
  "Object.keys": (o, args, d) => {
    if (args.length !== 1) return false;
    const k = o.temp();
    o.emit(["arr", d]);
    o.emit(["prim", k, "str"]);
    o.emit(["putElem", d, k]);
    return true;
  },
} satisfies Record<string, LibraryCall>));

/** `new X(...)` of the library's, where the result holds nothing the program made. */
export const libraryNews = new Set(["Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError", "EvalError", "URIError"]);

export const libraryConstants = new Map<string, PKind>(Object.entries({
  NaN: "num", Infinity: "num",
  "Math.PI": "num", "Math.E": "num", "Math.LN2": "num", "Math.LN10": "num", "Math.LOG2E": "num", "Math.LOG10E": "num",
  "Math.SQRT2": "num", "Math.SQRT1_2": "num",
  "Number.MAX_SAFE_INTEGER": "num", "Number.MIN_SAFE_INTEGER": "num", "Number.MAX_VALUE": "num", "Number.MIN_VALUE": "num",
  "Number.EPSILON": "num", "Number.POSITIVE_INFINITY": "num", "Number.NEGATIVE_INFINITY": "num", "Number.NaN": "num",
}));

/** The array's methods, `a` the array. */
export type ArrayCall = (o: Out, a: number, args: number[], d: number) => void;

/** One of its elements, or undefined: there may be none. */
const element = (o: Out, a: number): number => { const x = o.temp(); o.emit(["elem", x, a]); return x; };
/** Its elements change places. */
const moves = (o: Out, a: number): void => o.emit(["putElem", a, element(o, a)]);
const prim = (o: Out, k: PKind): number => { const x = o.temp(); o.emit(["prim", x, k]); return x; };
const undef = (o: Out): number => { const x = o.temp(); o.emit(["undef", x]); return x; };
const coerce = (o: Out, args: (number | undefined)[]): void => { for (const a of args) if (a !== undefined) o.emit(["coerce", a]); };
/** A new array, made by this call. */
const made = (o: Out): number => { const r = o.temp(); o.emit(["arr", r]); return r; };
/** The callback is called with an element, its index and the array, and with `thisArg` for `this`. */
const callback = (o: Out, a: number, args: number[], x: number): number => {
  const r = o.temp();
  const f = args[0] ?? undef(o);
  o.emit(["call", r, f, args[1] ?? undef(o), [x, prim(o, "num"), a]]);
  return r;
};
const answers = (k: PKind): ArrayCall => (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["prim", d, k]); };
const finds: ArrayCall = (o, a, args, d) => {
  const x = element(o, a);
  callback(o, a, args, x);
  o.emit(["copy", d, x]);
};
const puts: ArrayCall = (o, a, args, d) => { for (const v of args) o.emit(["putElem", a, v]); o.emit(["prim", d, "num"]); };
const takes: ArrayCall = (o, a, args, d) => { coerce(o, args); o.emit(["elem", d, a]); };
/** The same, and the others move. */
const moving = (f: ArrayCall): ArrayCall => (o, a, args, d) => { moves(o, a); f(o, a, args, d); };
/** Compared with ===; only the start index becomes a number. */
const seeks = (k: PKind): ArrayCall => (o, _a, args, d) => { coerce(o, args.slice(1)); o.emit(["prim", d, k]); };
const folds: ArrayCall = (o, a, args, d) => {
  const x = element(o, a);
  o.emit(["copy", d, args[1] ?? x]);
  const r = o.temp();
  o.emit(["call", r, args[0] ?? undef(o), undef(o), [d, x, prim(o, "num"), a]]);
  o.emit(["copy", d, r]);
};
const asks = (o: Out, a: number, args: number[]): void => {
  o.emit(["coerce", a]);                       // (without a comparator, or with undefined for one, by their texts)
  if (args[0] === undefined) return;
  const x = element(o, a), r = o.temp();
  o.emit(["call", r, args[0], undef(o), [x, x]]);
  o.emit(["coerce", r]);                       // (what a comparator gives becomes a number)
};

const read = (o: Out, of: number, k: string): number => { const d = o.temp(); o.emit(["get", d, of, k]); return d; };
/** `[a, b]` */
const pair = (o: Out, a: number, b: number): number => { const e = made(o); o.emit(["set", e, "0", a]); o.emit(["set", e, "1", b]); return e; };
/** What goes through the values one by one goes to `d`. */
const through = (o: Out, values: number, d: number): void => { o.emit(["new", d, o.classOf(EACH), []]); o.emit(["set", d, "value", values]); };

export const arrayCalls = new Map<string, ArrayCall>(Object.entries({
  push: puts, unshift: moving(puts),
  pop: takes, shift: moving(takes), at: takes,
  map: (o, a, args, d) => { const r = made(o); o.emit(["putElem", r, callback(o, a, args, element(o, a))]); o.emit(["copy", d, r]); },
  filter: (o, a, args, d) => { const r = made(o), x = element(o, a); callback(o, a, args, x); o.emit(["putElem", r, x]); o.emit(["copy", d, r]); },
  forEach: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["undef", d]); },
  some: answers("bool"), every: answers("bool"), findIndex: answers("num"), findLastIndex: answers("num"),
  find: finds, findLast: finds,
  reduce: folds, reduceRight: folds,
  keys: (o, _a, _args, d) => through(o, prim(o, "num"), d), values: (o, a, _args, d) => through(o, element(o, a), d), [ITERATOR]: (o, a, _args, d) => through(o, element(o, a), d),
  entries: (o, a, _args, d) => through(o, pair(o, prim(o, "num"), element(o, a)), d),
  slice: (o, a, args, d) => { coerce(o, args); const r = made(o); o.emit(["putElem", r, element(o, a)]); o.emit(["copy", d, r]); },
  concat: (o, a, args, d) => {
    const r = made(o);
    o.emit(["putElem", r, element(o, a)]);
    for (const v of args) {                    // an array gives its elements, anything else itself
      const xs = o.temp(), one = o.temp();
      o.emit(["assume", xs, v, ["arr"], true]);
      o.emit(["putElem", r, element(o, xs)]);
      o.emit(["assume", one, v, ["arr"], false]);
      o.emit(["putElem", r, one]);
    }
    o.emit(["copy", d, r]);
  },
  splice: (o, a, args, d) => {
    coerce(o, args.slice(0, 2));
    moves(o, a);
    const r = made(o);
    o.emit(["putElem", r, element(o, a)]);
    for (const v of args.slice(2)) o.emit(["putElem", a, v]);
    o.emit(["copy", d, r]);
  },
  fill: (o, a, args, d) => { coerce(o, args.slice(1)); o.emit(["putElem", a, args[0] ?? undef(o)]); o.emit(["copy", d, a]); },
  reverse: (o, a, _args, d) => { moves(o, a); o.emit(["copy", d, a]); },
  sort: (o, a, args, d) => { asks(o, a, args); moves(o, a); o.emit(["copy", d, a]); },
  toSorted: (o, a, args, d) => { asks(o, a, args); const r = made(o); o.emit(["putElem", r, element(o, a)]); o.emit(["copy", d, r]); },
  toReversed: (o, a, _args, d) => { const r = made(o); o.emit(["putElem", r, element(o, a)]); o.emit(["copy", d, r]); },
  join: (o, a, args, d) => { coerce(o, [a, args[0]]); o.emit(["prim", d, "str"]); },
  indexOf: seeks("num"), lastIndexOf: seeks("num"), includes: seeks("bool"),
} satisfies Record<string, ArrayCall>));

// ----- the classes -----

/** A function with so many parameters of interest, called with the instance at `self`. What it gives back goes to `d`. */
export type LibraryFunction = [params: number, body: (o: Out, self: number, args: number[], d: number) => void];
/** A class of the library's. `fields` runs for every instance before the constructor. A method can have several names: those
 *  of one function of Node's, the first of which comes first there. */
export interface LibraryClass { fields?: LibraryFunction; ctor?: LibraryFunction; methods: [names: string[], f: LibraryFunction][] }

/** The properties that hold all the keys and all the values. (No text of a program has U+E001 in it.) */
export const KEYS = "\ue001keys", VALUES = "\ue001values";
/** The class of what `m.values()` gives, which has no name that a program could use. */
export const EACH = "(iterator)";

const gives = (k: PKind): LibraryFunction => [0, (o, _self, _args, d) => o.emit(["prim", d, k])];
const nothing: LibraryFunction = [0, (o, _self, _args, d) => o.emit(["undef", d])];
const itself: LibraryFunction = [0, (o, self, _args, d) => o.emit(["copy", d, self])];
/** A method that gives something to iterate over. */
const each = (values: (o: Out, self: number) => number): LibraryFunction => [0, (o, self, _args, d) => through(o, values(o, self), d)];
/** One that calls its argument with a value, and says what becomes of that. */
const asking = (params: number, then: (o: Out, x: number, r: number, d: number) => void): LibraryFunction => [params, (o, self, args, d) => {
  const x = read(o, self, "value"), r = o.temp();
  o.emit(["call", r, args[0]!, undef(o), [x, prim(o, "num")]]);
  then(o, x, r, d);
}];
const norule = (what: string): LibraryFunction => [0, (o) => o.emit(["norule", what])];
const sized: LibraryFunction = [0, (o, self) => o.emit(["set", self, "size", prim(o, "num")])];
/** The constructor gives what it is given to the method that the instance has, which may be another class's. */
const keeps = (by: string, parts: (o: Out, x: number) => number[]): LibraryFunction => [1, (o, self, [from]) => o.emit(["callm", o.temp(), self, by, parts(o, iterate(o, from!))])];
const entry = (o: Out, x: number): number[] => [read(o, x, "0"), read(o, x, "1")];

const mapped: LibraryClass["methods"] = [
  [["get"], [0, (o, self, _args, d) => o.emit(["get", d, self, VALUES])]],
  [["set"], [2, (o, self, [k, v], d) => { o.emit(["set", self, KEYS, k!]); o.emit(["set", self, VALUES, v!]); o.emit(["copy", d, self]); }]],
  [["has"], gives("bool")], [["delete"], gives("bool")],
];
const held: LibraryClass["methods"] = [
  [["add"], [1, (o, self, [v], d) => { o.emit(["set", self, VALUES, v!]); o.emit(["copy", d, self]); }]],
  [["has"], gives("bool")], [["delete"], gives("bool")],
];
/** `m.forEach(f, t)` */
const visits = (key: string): LibraryFunction => [2, (o, self, [f, t], d) => { o.emit(["call", o.temp(), f!, t!, [read(o, self, VALUES), read(o, self, key), self]]); o.emit(["undef", d]); }];

export const libraryClasses = new Map<string, LibraryClass>([
  ["Map", { fields: sized, ctor: keeps("set", entry), methods: [...mapped, [["clear"], nothing], [["forEach"], visits(KEYS)],
    [["keys"], each((o, self) => read(o, self, KEYS))], [["values"], each((o, self) => read(o, self, VALUES))],
    [["entries", ITERATOR], each((o, self) => pair(o, read(o, self, KEYS), read(o, self, VALUES)))]] }],
  ["Set", { fields: sized, ctor: keeps("add", (_o, x) => [x]), methods: [...held, [["clear"], nothing], [["forEach"], visits(VALUES)],
    [["values", "keys", ITERATOR], each((o, self) => read(o, self, VALUES))], [["entries"], each((o, self) => pair(o, read(o, self, VALUES), read(o, self, VALUES)))],
    ...["union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom"].map((k): LibraryClass["methods"][number] => [[k], norule(`a Set's ${k}`)])] }],
  ["WeakMap", { ctor: keeps("set", entry), methods: mapped }],
  ["WeakSet", { ctor: keeps("add", (_o, x) => [x]), methods: held }],
  // what `next()` gives is the same object each time, whose `value` has them all
  [EACH, { fields: [0, (o, self) => o.emit(["set", self, "done", prim(o, "bool")])], methods: [
    [["next"], itself], [["return"], itself], [[ITERATOR], itself],
    [["toArray"], [0, (o, self, _args, d) => { const r = made(o); o.emit(["putElem", r, read(o, self, "value")]); o.emit(["copy", d, r]); }]],
    [["take", "drop"], [1, (o, self, [n], d) => { o.emit(["coerce", n!]); through(o, read(o, self, "value"), d); }]],
    [["forEach"], asking(1, (o, _x, _r, d) => o.emit(["undef", d]))], [["some", "every"], asking(1, (o, _x, _r, d) => o.emit(["prim", d, "bool"]))],
    [["find"], asking(1, (o, x, _r, d) => o.emit(["copy", d, x]))], [["filter"], asking(1, (o, x, _r, d) => through(o, x, d))],
    [["map"], asking(1, (o, _x, r, d) => through(o, r, d))], [["flatMap"], asking(1, (o, _x, r, d) => through(o, iterate(o, r), d))],
    [["reduce"], [2, (o, self, [f, first], d) => {
      const x = read(o, self, "value"), r = o.temp();
      o.emit(["copy", d, first!]); o.emit(["copy", d, x]);
      o.emit(["call", r, f!, undef(o), [d, x, prim(o, "num")]]);
      o.emit(["copy", d, r]);
    }]],
  ] }],
]);
