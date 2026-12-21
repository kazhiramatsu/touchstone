// What the language's own functions do with the values they are given, spelled in the type IR and written out at each
// call; and the library's classes, each written once as a class of the program is. Nothing here is trusted more than the
// lowering is: a wrong entry shows in the comparison with Node.
//
// A name that is missing here is not passed over: the lowering refuses it, or the kernel does. Only a method that one of the
// classes here lacks would be: to call it would throw, as it does where a class has none (tests/run.ts holds them to Node's).
import { ASYNC_ITERATOR, ITERATOR, type Instr, type PKind, type Test } from "./ir.ts";

/** Where a library call is being written: new places, and instructions into the calling function. */
export interface Out {
  temp(): number;
  emit(i: Instr): void;
  /** The place of one of `libraryClasses`. */
  classOf(name: string): number;
  /** Does the program name the class anywhere? (There are no instances of one that it does not name.) */
  names(name: string): boolean;
  /** Has one of the program's classes a static `name`, in the place of the one that every function has? */
  readonly named: boolean;
  /** The names under which the program has an accessor somewhere. */
  readonly accessors: ReadonlySet<string>;
  /** A function that the library makes as it runs, for `fn`: it sees the places of the code that makes it, as a closure
   *  does. */
  code(params: number, body: (o: Out, args: number[], d: number) => void): number;
  /** The place, at the top of the module, of every promise that is made. */
  promises(): number;
}

const read = (o: Out, of: number, k: string): number => { const d = o.temp(); o.emit(["get", d, of, k]); return d; };
export const foreign = (o: Out): number => { const d = o.temp(); o.emit(["outside", d]); return d; };
const copied = (o: Out, ...vs: number[]): number => { const d = o.temp(); for (const v of vs) o.emit(["copy", d, v]); return d; };

/** What is done with an iterator or with what its `next()` gives, where the program's types say what it is. */
export type Asked = (q: number, what: "iterator" | "result") => number;
/** A generator whose `yield*` goes through an iterator: it hands on what it is handed, to `next`, `return` and `throw`, and
 *  gives on what they give. (An async generator gives on what they give, and not as it is: it has no `generator` here.) */
export interface Through { generator?: number; sent: number }
/** What the iterator gives one by one. */
function steps(o: Out, it: number, asked: Asked = (q) => q, through?: Through): number {
  const r = o.temp();
  o.emit(["callm", r, it, "next", through === undefined ? [] : [through.sent]]);
  if (through === undefined) o.emit(["callm", o.temp(), it, "return", []]);          // (where it is left before its end)
  else {
    for (const m of ["return", "throw"]) o.emit(["callm", r, it, m, [through.sent]]);
    if (through.generator !== undefined) o.emit(["set", through.generator, PASSED, r]);
  }
  const s = asked(r, "result");
  read(o, s, "done");                                     // (which a getter may give)
  return read(o, s, "value");
}
/** What an object's own iterator gives one by one, and what is called for it. (A class can have one too.) */
export function byIterator(o: Out, e: number, asked: Asked = (q) => q, through?: Through): number {
  const object = o.temp(), other = o.temp(), own = o.temp(), it = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, e, ["typeof", t], true]);
  o.emit(["assume", other, object, ["arr"], false]);
  o.emit(["assume", own, other, ["made", "numbers"], false]);
  o.emit(["callm", it, own, ITERATOR, []]);
  return steps(o, asked(it, "iterator"), asked, through);
}
/** Whatever `for..of` gives one by one: an array, a string and what comes from outside are the library's affair. */
export function iterate(o: Out, e: number, asked?: Asked, through?: Through): number {
  const x = byIterator(o, e, asked, through);
  o.emit(["elem", x, e]);
  return x;
}

/** What `for await` goes through, and an async generator's `yield*`: of an object's own async iterator each result is
 *  waited for, and its value is what it is; of what has none, its iterator's values are waited for, one by one. What comes
 *  from outside gives what comes from outside, as by its iterator. */
export function awaitedEach(o: Out, e: number, asked: { async: Asked; sync: Asked }, through?: Through): number {
  const x = o.temp(), object = o.temp(), other = o.temp(), own = o.temp(), mine = o.temp(), it = o.temp(), r = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, e, ["typeof", t], true]);
  o.emit(["assume", other, object, ["arr"], false]);
  o.emit(["assume", own, other, ["made", "numbers"], false]);
  o.emit(["assume", mine, own, ["made", "outside"], false]);
  o.emit(["callm", it, mine, ASYNC_ITERATOR, []]);
  const its = asked.async(it, "iterator");
  o.emit(["callm", r, its, "next", through === undefined ? [] : [through.sent]]);
  // (where it is left before its end, what `return` gives is waited for as well)
  if (through === undefined) { const done = o.temp(); o.emit(["callm", done, its, "return", []]); awaited(o, done); }
  else for (const m of ["return", "throw"]) o.emit(["callm", r, its, m, [through.sent]]);
  const s = asked.async(awaited(o, r), "result");
  read(o, s, "done");                                     // (which a getter may give)
  o.emit(["copy", x, read(o, s, "value")]);
  const y = byIterator(o, e, asked.sync, through && { sent: through.sent });
  o.emit(["elem", y, e]);
  o.emit(["copy", x, awaited(o, y)]);
  return x;
}

/** What Node asks an object that it prints for (it might be a URL), and besides that one that nobody catches. An accessor can
 *  have the name. Of an error it asks for its texts, and for what it shows with it. (tests/run.ts holds this to Node's.) */
export const PRINTED = ["href"], UNCAUGHT = ["name", "stack", "message"], OF_AN_ERROR = ["cause", "errors"];
/** Node shows what it prints with all that can be reached from there, and asks each `Map` and `Set` in it for its size and
 *  its elements: what that runs a class that extends them can have written itself. It also asks the class of each object for
 *  its name, which may be the program's. */
export function show(o: Out, vs: number[]): void {
  const kinds = ["Map", "Set"].filter((k) => o.names(k)), asked = PRINTED.filter((k) => o.accessors.has(k)), errors = ERRORS.some((k) => o.names(k));
  if (!(kinds.length || o.named || asked.length || errors) || !vs.length) return;
  const all = copied(o, ...vs);
  o.emit(["values", all, all]);
  for (const k of asked) o.emit(["coerce", read(o, all, k)]);
  if (errors) {
    const e = o.temp();
    o.emit(["assume", e, all, ["inst", o.classOf("Error")], true]);
    // (its name and its message have been asked for their texts since it was made, and here how long they are. Where the stack
    //  is no text it is shown as well)
    for (const k of ["name", "message"]) o.emit(["coerce", read(o, read(o, e, k), "length")]);
    for (const k of ["stack", ...OF_AN_ERROR]) o.emit(["copy", all, read(o, e, k)]);
  }
  if (o.named) {
    const c = read(o, all, "constructor"), name = read(o, c, "name");
    o.emit(["assume", c, all, ["typeof", "function"], true]);
    o.emit(["coerce", name]);
  }
  if (!kinds.length) return;
  const m = o.temp();
  for (const k of kinds) o.emit(["assume", m, all, ["inst", o.classOf(k)], true]);
  o.emit(["coerce", read(o, m, "size")]);
  // (of what a `Map` gives it takes the key and the value, be it by an accessor)
  const x = iterate(o, m);
  for (const v of [x, read(o, x, "0"), read(o, x, "1")]) o.emit(["copy", all, v]);
}

/** What nobody catches is shown. One that calls itself a `ReferenceError` may get a longer message before. (Whether somebody
 *  catches it is not asked.) */
export function uncaught(o: Out, v: number): void {
  show(o, [v]);
  for (const k of UNCAUGHT) if (o.accessors.has(k)) o.emit(["coerce", read(o, v, k)]);
  if (!o.accessors.has("message")) return;
  const own = o.temp();
  o.emit(["assume", own, v, ["made", "outside"], false]);
  o.emit(["set", own, "message", prim(o, "str")]);
}

/** All that can be reached from these through objects and arrays, with what their accessors give on the way. */
export function reached(o: Out, vs: readonly number[]): number {
  const all = copied(o, ...vs), own = o.temp();
  o.emit(["obj", own]);
  o.emit(["assign", own, all, []]);
  o.emit(["values", all, own]);
  o.emit(["values", all, all]);
  return all;
}
/** What the library only reads, with all that is in it: options, a list. Nothing but objects and arrays of plain things may
 *  be in there, for what is of a class could be asked for anything. */
export function data(o: Out, vs: readonly number[]): void {
  if (!vs.length) return;
  const all = reached(o, vs), rest = o.temp(), others = o.temp();
  o.emit(["assume", rest, all, ["made", "literal"], false]);
  o.emit(["assume", others, rest, ["arr"], false]);
  o.emit(["lib", o.temp(), [others]]);
}
/** What goes to another thread is cloned: that reads all of it, and of an error in it the stack, be it its class's. (For its
 *  name and its message it has been asked since it was made.) */
export function cloned(o: Out, vs: readonly number[]): void {
  const all = reached(o, vs);
  if (!ERRORS.some((k) => o.names(k))) return;
  const e = o.temp();
  o.emit(["assume", e, all, ["inst", o.classOf("Error")], true]);
  read(o, e, "stack");
}
/** The text that `JSON.stringify` and `%j` make of a value: they ask it, and all that is in it, for its `toJSON`. `by`: what
 *  is called with each, or names those that count. */
function serialized(o: Out, v: number, by?: number): void {
  const all = reached(o, [v]), key = prim(o, "str"), json = o.temp();
  o.emit(["callm", json, all, "toJSON", [key]]);
  o.emit(["copy", all, json]);
  if (by === undefined) return;
  // (what holds the first value is an object that is made for it)
  const f = o.temp(), r = o.temp(), outer = o.temp(), holder = copied(o, all);
  o.emit(["obj", outer]);
  o.emit(["define", outer, "", v]);
  o.emit(["copy", holder, outer]);
  o.emit(["assume", f, by, ["typeof", "function"], true]);
  o.emit(["call", r, f, holder, [key, all]]);
  o.emit(["copy", all, r]);
}
/** The library calls it later, as a function that it was given: with these, or with `more` by their indices. Only a function
 *  may be there, or something that is plain. (A class would throw, but who was given it could also look into it.) */
export function later(o: Out, f: number, args: number[], more?: number | undefined): void {
  const g = o.temp(), other = o.temp();
  o.emit(["assume", g, f, ["made", "function"], true]);
  o.emit(more === undefined ? ["call", o.temp(), g, foreign(o), args] : ["call", o.temp(), g, foreign(o), args, more]);
  o.emit(["assume", other, f, ["made", "function"], false]);
  o.emit(["lib", o.temp(), [other]]);
}
/** A function that a promise calls, without a `this`, and what it gives back. What is no function it passes over; a class
 *  of the program's it calls, which throws, and one of the library's or a function from outside, which has no rule. */
function calledLater(o: Out, f: number, args: number[], more?: number): number {
  const g = o.temp(), r = o.temp(), none = o.temp();
  o.emit(["undef", none]);
  o.emit(["assume", g, f, ["typeof", "function"], true]);
  o.emit(more === undefined ? ["call", r, g, none, args] : ["call", r, g, none, args, more]);
  return r;
}

/** The class of promises. What one is fulfilled with it keeps under VALUES, and under RESOLVE and REJECT the functions that
 *  settle it. A rejection is thrown, and whoever catches anything gets what is thrown. */
export const PROMISE = "Promise", REGEXP = "RegExp", RESOLVE = "\ue001resolve", REJECT = "\ue001reject";
/** The name of a function that the library makes as it runs (`Out.code`): under Node it is one of Node's. */
export const MADE = "(a function of the library's)";
interface Settled { p: number; resolve: number; reject: number }
/** A promise that the library makes, and its functions. */
function promised(o: Out): Settled {
  const p = o.temp();
  o.emit(["new", p, o.classOf(PROMISE), []]);
  return { p, resolve: read(o, p, RESOLVE), reject: read(o, p, REJECT) };
}
/** `resolve(v)` of the promise `p`: v itself, unless it is a thenable, whose `then` is called later with the functions of
 *  `p` (a promise of the library's is one); where its `then` is no function, it is v again. What comes from outside may be a
 *  promise of the library's, which gives what comes from outside. */
export function settle(o: Out, { p, resolve, reject }: Settled, v: number): void {
  const outside = o.temp(), mine = o.temp(), plain = o.temp(), thenable = o.temp(), notFn = o.temp(), as = o.temp();
  o.emit(["assume", outside, v, ["made", "outside"], true]);
  o.emit(["set", p, VALUES, outside]);
  // (no function of Node's that gives a promise has a rule yet)
  const given = o.temp();
  o.emit(["assume", given, foreign(o), ["there", outside], true]);
  o.emit(["set", p, VALUES, given]);
  o.emit(["assume", mine, v, ["made", "outside"], false]);
  // (an array of numbers cannot hold a function on `.then`, so it is never a thenable)
  const nums = o.temp(), nonNums = o.temp();
  o.emit(["assume", nums, mine, ["made", "numbers"], true]);
  o.emit(["set", p, VALUES, nums]);
  o.emit(["assume", nonNums, mine, ["made", "numbers"], false]);
  // (a primitive and undefined are what they are, and so is null, which may be the same here; of an object it is asked
  //  whether it has a `then`)
  const object = o.temp(), notObject = o.temp(), prim = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, nonNums, ["typeof", t], true]);
  o.emit(["assume", notObject, nonNums, ["typeof", "object"], false]);
  o.emit(["assume", prim, notObject, ["typeof", "function"], false]);
  o.emit(["set", p, VALUES, prim]);
  o.emit(["assume", plain, object, ["has", "then"], false]);
  o.emit(["set", p, VALUES, plain]);
  o.emit(["assume", thenable, object, ["has", "then"], true]);
  // (a promise's `then` is the library's, which is a function, unless the program has given the promise one of its own; of
  //  another a method may be gone)
  const promise = o.temp(), other = o.temp(), own = o.temp(), notOwn = o.temp(), as2 = o.temp();
  o.emit(["assume", promise, thenable, ["inst", o.classOf(PROMISE)], true]);
  o.emit(["own", own, promise, "then"]);
  o.emit(["assume", notOwn, own, ["typeof", "function"], false]);
  o.emit(["assume", as, promise, ["there", notOwn], true]);
  o.emit(["set", p, VALUES, as]);
  o.emit(["assume", other, thenable, ["inst", o.classOf(PROMISE)], false]);
  o.emit(["assume", notFn, read(o, other, "then"), ["typeof", "function"], false]);
  o.emit(["assume", as2, other, ["there", notFn], true]);
  // (a field may be gone, and then the thenable is no thenable: the same comes in as what has no `then`. Where it has one in
  //  any case, it is here that it comes in)
  o.emit(["set", p, VALUES, as2]);
  o.emit(["callm", o.temp(), thenable, "then", [resolve, reject]]);
}
/** What `await v` comes out as. */
export function awaited(o: Out, v: number): number {
  const w = promised(o);
  settle(o, w, v);
  return read(o, w.p, VALUES);
}
/** What a promise gives on to what `then` makes of it: what the functions return, and where `onFulfilled` is no function
 *  the value. What is thrown is what `onRejected` gets. */
function chained(o: Out, self: number, f: number, g: number, d: number): void {
  const r = promised(o), v = read(o, self, VALUES), caught = o.temp(), notFn = o.temp(), on = o.temp();
  o.emit(["catch", caught]);
  settle(o, r, calledLater(o, f, [v]));
  settle(o, r, calledLater(o, g, [caught]));
  o.emit(["assume", notFn, f, ["typeof", "function"], false]);
  o.emit(["assume", on, v, ["there", notFn], true]);
  o.emit(["set", r.p, VALUES, on]);
  o.emit(["copy", d, r.p]);
}
/** What the promises that are iterated give, one by one. */
function eachAwaited(o: Out, from: number): number { return awaited(o, iterate(o, from)); }
/** The function of the library's: the promise in its first argument gives an array of what it is fulfilled with. */
const allOf = (made: (o: Out, x: number) => number): LibraryCall => (o, [from], d) => {
  if (from === undefined) from = undef(o);
  const r = promised(o), all = o.temp();
  o.emit(["arr", all]);
  o.emit(["putElem", all, made(o, eachAwaited(o, from))]);
  o.emit(["set", r.p, VALUES, all]);
  o.emit(["copy", d, r.p]);
  return true;
};
const settledAs = (o: Out, x: number): number => {
  const ok = o.temp(), no = o.temp(), caught = o.temp();
  o.emit(["catch", caught]);
  for (const [s, k, v] of [[ok, "value", x], [no, "reason", caught]] as const) { o.emit(["obj", s]); o.emit(["set", s, "status", prim(o, "str")]); o.emit(["set", s, k, v]); }
  return copied(o, ok, no);
};
const oneOf = (rejects: boolean): LibraryCall => (o, [from], d) => {
  if (from === undefined) from = undef(o);
  const r = promised(o);
  o.emit(["set", r.p, VALUES, eachAwaited(o, from)]);
  // (an AggregateError, whose `errors` are what the promises are rejected with)
  if (rejects) { const e = o.temp(), why = o.temp(); o.emit(["new", e, o.classOf("Error"), [undef(o), undef(o)]]); o.emit(["catch", why]); o.emit(["set", e, "errors", listOf(o, why)]); o.emit(["throw", e]); }
  o.emit(["copy", d, r.p]);
  return true;
};
export const promiseCalls = new Map<string, LibraryCall>(Object.entries({
  "Promise.resolve": (o, [v], d) => {
    // (a promise of the library's is given back itself)
    const r = promised(o), mine = o.temp();
    if (v !== undefined) { settle(o, r, v); o.emit(["assume", mine, v, ["inst", o.classOf(PROMISE)], true]); o.emit(["copy", d, mine]); }
    else o.emit(["set", r.p, VALUES, undef(o)]);
    o.emit(["copy", d, r.p]);
    return true;
  },
  "Promise.reject": (o, [e], d) => { const r = promised(o); o.emit(["throw", e ?? undef(o)]); o.emit(["copy", d, r.p]); return true; },
  "Promise.all": allOf((_o, x) => x), "Promise.allSettled": allOf(settledAs), "Promise.race": oneOf(false), "Promise.any": oneOf(true),
  "Promise.withResolvers": (o, _args, d) => {
    const r = promised(o);
    o.emit(["obj", d]);
    for (const [k, v] of [["promise", r.p], ["resolve", r.resolve], ["reject", r.reject]] as const) o.emit(["set", d, k, v]);
    return true;
  },
  "Promise.try": (o, [f, ...args], d, _said, more) => {
    const r = promised(o);
    settle(o, r, calledLater(o, f ?? undef(o), args, others(o, more)));
    o.emit(["copy", d, r.p]);
    return true;
  },
} satisfies Record<string, LibraryCall>));

/** The function listens to the event, of something from outside. Where that is an error that nobody catches it gets what
 *  the program has thrown, and where it is another listener that comes or goes it gets that: there is no rule for it. */
export function listener(o: Out, event: number, f: number): void {
  const both = o.temp(), where = (name: string): number => {
    const k = o.temp(), is = o.temp();
    o.emit(["const", k, "str", name]);
    o.emit(["assume", is, both, ["tag", "event", k], true]);
    return read(o, is, "f");
  };
  o.emit(["obj", both]);
  o.emit(["define", both, "event", event]);
  o.emit(["define", both, "f", f]);
  later(o, f, [], unknown(o));
  // (with what is rejected the promise; a promise also that is handled late)
  for (const k of ["uncaughtException", "uncaughtExceptionMonitor", "unhandledRejection"]) { const e = o.temp(); o.emit(["catch", e]); later(o, where(k), [e, k === "unhandledRejection" ? o.promises() : foreign(o)]); }
  later(o, where("rejectionHandled"), [o.promises()]);
  o.emit(["lib", o.temp(), [where("newListener"), where("removeListener")]]);
}
/** Arguments that come from outside, however many. */
export const unknown = (o: Out): number => { const xs = made(o); o.emit(["putElem", xs, foreign(o)]); return xs; };

/** `args` hold the arguments; the result goes to `d`. Gives false for a use it has no translation for. `said` has the
 *  arguments' texts where they are written out, null for a `null`, "" where one is no string, and undefined where nothing is
 *  known. Where a
 *  spread hands them over nobody knows how many there are: `args` has the first APART of those one by one, and ends with
 *  `more`, which is what any of the others may be. */
export type LibraryCall = (o: Out, args: number[], d: number, said: readonly (string | null | undefined)[], more?: number) => boolean;
/** How many arguments the functions here tell apart at most. */
export const APART = 4;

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
   "expm1", "f16round", "floor", "fround", "hypot", "imul", "log", "log10", "log1p", "log2", "max", "min", "pow",
   "random", "round", "sign", "sin", "sinh", "sqrt", "tan", "tanh", "trunc"].map((k) => [`Math.${k}`, toNumber]));

/** What is printed is shown. After a string that has a `%s` or a `%d` it becomes a primitive too, and after one with a `%j`
 *  a text of JSON. */
const print: LibraryCall = (o, args, d, [first]) => {
  const rest = args.slice(1), said = (k: string): boolean => first === undefined || (first ?? "").includes(k);
  show(o, args);
  if (rest.length && said("%j")) serialized(o, copied(o, ...rest));
  if (said("%")) for (const a of rest) o.emit(["coerce", a]);
  o.emit(["undef", d]);
  return true;
};

/** The classes of what is thrown. */
export const ERRORS = ["Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError", "EvalError", "URIError"];
/** The arrays that hold numbers and nothing else. (Those that hold bigints have no rule.) */
const NUMBERS = ["Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Int32Array", "Uint32Array", "Float16Array", "Float32Array", "Float64Array"];
/** What such an array is filled with: what can be iterated gives, or what is there under the indices. It becomes a number. */
export function numbers(o: Out, from: number): number { const x = elements(o, from); o.emit(["coerce", x]); return x; }
/** What `Array.from` takes: what iterating gives, and of what cannot be iterated the elements under their indices, as many
 *  as its `length` says. (Whatever has an iterator may give none by its name, as an accessor without a getter does, and then
 *  it is taken by its indices: so is everything here.) */
function elements(o: Out, from: number): number {
  const x = iterate(o, from);
  o.emit(["coerce", read(o, from, "length")]);
  o.emit(["index", x, from, prim(o, "num")]);
  return x;
}
/** Each value that an object has itself, with what its own accessors give. */
const owned = (o: Out, v: number): number => { const own = o.temp(), x = o.temp(); o.emit(["obj", own]); o.emit(["assign", own, v, []]); o.emit(["values", x, own]); return x; };
/** A new array of as many of it as there may be. */
export const listOf = (o: Out, x: number): number => { const r = made(o); o.emit(["putElem", r, x]); return r; };
/** The same of the last arguments that a spread hands over, if one does. */
export const others = (o: Out, more: number | undefined): number | undefined => (more === undefined ? undefined : listOf(o, more));
/** The value, where there is something at the other place. */
const where = (o: Out, q: number, a: number): number => { const t = o.temp(); o.emit(["assume", t, q, ["there", a], true]); return t; };

const itsArgument: LibraryCall = (o, [v], d) => { o.emit(v === undefined ? ["undef", d] : ["copy", d, v]); return true; };
/** A question that turns nothing into a primitive. */
const isIt: LibraryCall = (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; };
const clock: LibraryCall = (o, _args, d) => { o.emit(["prim", d, "num"]); return true; };
/** (Node reads and writes what a timer of its own has there.) */
export const forgets: LibraryCall = (o, args, d) => { o.emit(["lib", o.temp(), args]); o.emit(["undef", d]); return true; };
/** What is behind the time is given to the function, and the timer keeps it, where the program can find it. */
const timer: LibraryCall = (o, [f, ms, ...args], d, _said, more) => { if (f !== undefined) later(o, f, args, others(o, more)); if (ms !== undefined) o.emit(["coerce", ms]); o.emit(["lib", d, args]); return true; };

/** `new Array(...)` and `Array(...)`: one numeric argument is the length (holes only), one non-number is its sole element,
 *  and two or more arguments are its elements. With a spread the arity is unknown, so every argument may be an element. */
const makeArray: LibraryCall = (o, args, d, _said, more) => {
  const r = made(o);
  if (more !== undefined) {
    for (const a of args) o.emit(["putElem", r, a]);
  } else if (args.length === 1) {
    const one = o.temp();
    o.emit(["assume", one, args[0]!, ["typeof", "number"], false]);
    o.emit(["define", r, "0", one]);
  } else {
    for (let i = 0; i < args.length; i++) o.emit(["define", r, String(i), args[i]!]);
  }
  o.emit(["copy", d, r]);
  return true;
};

/** What `structuredClone` makes of `src`, with `child` for any cloned values inside it: primitives stay themselves, arrays,
 *  Maps, Sets, Dates, RegExps, DataViews, Errors and TypedArrays keep their kinds (not subclasses), and instances of user
 *  classes become plain objects without their prototypes. */
function cloneOne(o: Out, src: number, child: number, out: number): void {
  o.emit(["assume", out, src, ["typeof", "undefined"], true]);
  for (const t of ["string", "number", "boolean", "bigint"]) o.emit(["assume", out, src, ["typeof", t], true]);
  const ns = o.temp(), madeNums = o.temp(), ext = o.temp();
  o.emit(["assume", ns, src, ["made", "numbers"], true]);
  o.emit(["nums", madeNums]);
  o.emit(["copy", out, where(o, madeNums, ns)]);
  o.emit(["assume", ext, src, ["made", "outside"], true]);
  o.emit(["copy", out, where(o, foreign(o), ext)]);
  const nonOut = o.temp();
  o.emit(["assume", nonOut, src, ["made", "outside"], false]);
  // arrays
  const myArr = o.temp(), arrOut = made(o);
  o.emit(["assume", myArr, nonOut, ["arr"], true]);
  o.emit(["putElem", arrOut, where(o, child, myArr)]);
  o.emit(["copy", out, where(o, arrOut, myArr)]);
  // built-in cloneable classes
  const cloneClass = (name: string, fill?: (inst: number, matched: number) => void): void => {
    if (!o.names(name)) return;
    const is = o.temp(), c = o.temp();
    o.emit(["assume", is, nonOut, ["inst", o.classOf(name)], true]);
    o.emit(["new", c, o.classOf(name), []]);
    fill?.(c, is);
    o.emit(["copy", out, where(o, c, is)]);
  };
  cloneClass("Date");
  cloneClass("Map", (c, is) => { o.emit(["set", c, KEYS, where(o, child, is)]); o.emit(["set", c, VALUES, where(o, child, is)]); });
  cloneClass("Set", (c, is) => o.emit(["set", c, VALUES, where(o, child, is)]));
  cloneClass(REGEXP);
  cloneClass("DataView");
  if (o.names("Blob")) {
    const isBlob = o.temp(), onlyBlob = o.temp(), c = o.temp();
    o.emit(["assume", isBlob, nonOut, ["inst", o.classOf("Blob")], true]);
    if (o.names("File")) o.emit(["assume", onlyBlob, isBlob, ["inst", o.classOf("File")], false]);
    else o.emit(["copy", onlyBlob, isBlob]);
    o.emit(["new", c, o.classOf("Blob"), []]);
    o.emit(["copy", out, where(o, c, onlyBlob)]);
  }
  cloneClass("File");
  if (ERRORS.some((k) => o.names(k))) {
    const isErr = o.temp();
    o.emit(["assume", isErr, nonOut, ["inst", o.classOf("Error")], true]);
    // (V8 chooses the cloned error's constructor by its `.name`, so any standard error subclass may come out)
    for (const k of ERRORS) {
      const ce = o.temp();
      o.emit(["new", ce, o.classOf(k), [prim(o, "str")]]);
      has(o, ce, "cause", where(o, child, isErr));
      o.emit(["copy", out, where(o, ce, isErr)]);
    }
  }
  // plain objects and instances of user classes both become plain objects (prototype stripped)
  let plainSrc = o.temp();
  o.emit(["assume", plainSrc, nonOut, ["typeof", "object"], true]);
  const drop = (test: Test): void => { const next = o.temp(); o.emit(["assume", next, plainSrc, test, false]); plainSrc = next; };
  drop(["arr"]);
  drop(["made", "numbers"]);
  { const next = o.temp(); o.emit(["assume", next, plainSrc, ["has", "toString"], true]); plainSrc = next; }
  for (const k of ["Date", "Map", "Set", "Error", REGEXP, "DataView", ...FETCH, "WeakMap", "WeakSet", PROMISE, "TextEncoder", "TextDecoder"])
    if (o.names(k) || (k === "Error" && ERRORS.some((e) => o.names(e)))) drop(["inst", o.classOf(k)]);
  const plainObj = o.temp();
  o.emit(["obj", plainObj]);
  o.emit(["setIndex", plainObj, prim(o, "str"), where(o, child, plainSrc)]);
  o.emit(["copy", out, where(o, plainObj, plainSrc)]);
}
/** `structuredClone(v, options?)`: walks own properties (calling own getters), arrays, Maps, Sets, and Error causes,
 *  iterates `options.transfer`, and produces the cloned graph. */
const structuredCloned: LibraryCall = (o, [v, options], d) => {
  if (options !== undefined) iterate(o, read(o, options, "transfer"));
  if (v === undefined) { o.emit(["undef", d]); return true; }
  const children = o.temp(), ownV = o.temp(), ownC = o.temp();
  o.emit(["obj", ownV]);
  o.emit(["assign", ownV, v, []]);
  o.emit(["values", children, ownV]);
  o.emit(["values", children, v]);
  o.emit(["obj", ownC]);
  o.emit(["assign", ownC, children, []]);
  o.emit(["values", children, ownC]);
  o.emit(["values", children, children]);
  if (ERRORS.some((k) => o.names(k))) {
    const err = o.temp();
    o.emit(["assume", err, copied(o, v, children), ["inst", o.classOf("Error")], true]);
    for (const k of ["name", "message", "stack"]) read(o, err, k);
    o.emit(["copy", children, read(o, err, "cause")]);
  }
  const clonedChild = o.temp();
  cloneOne(o, children, clonedChild, clonedChild);
  cloneOne(o, v, clonedChild, d);
  return true;
};

export const libraryCalls = new Map<string, LibraryCall>(Object.entries({
  ...Object.fromEntries(promiseCalls),
  ...math,
  "console.log": print, "console.error": print, "console.warn": print, "console.info": print, "console.debug": print,
  String: toString,
  Number: toNumber,
  Boolean: isIt,
  parseInt: toNumber, parseFloat: toNumber, isNaN: toBoolean, isFinite: toBoolean,
  "Number.parseInt": toNumber, "Number.parseFloat": toNumber,
  // (these look at the value's kind and turn nothing into a primitive)
  "Number.isInteger": isIt, "Number.isSafeInteger": isIt, "Number.isNaN": isIt, "Number.isFinite": isIt, "Object.is": isIt, "Array.isArray": isIt, "ArrayBuffer.isView": isIt,
  "String.fromCharCode": toString, "String.fromCodePoint": toString,
  "Date.now": clock, "performance.now": clock,
  "JSON.parse": (o, [text, by], d) => {
    if (text !== undefined) o.emit(["coerce", text]);
    if (by !== undefined) {
      // (it is given each value with what holds it and the text it was read from, and what it makes of one stands there
      //  afterwards)
      const f = o.temp(), r = o.temp();
      o.emit(["assume", f, by, ["typeof", "function"], true]);
      o.emit(["call", r, f, foreign(o), [prim(o, "str"), foreign(o), foreign(o)]]);
      o.emit(["lib", o.temp(), [r]]);
    }
    o.emit(["outside", d]);
    return true;
  },
  "JSON.stringify": (o, [v, by], d) => {
    if (v !== undefined) serialized(o, v, by);
    o.emit(["prim", d, "str"]);
    o.emit(["undef", d]);
    return true;
  },
  structuredClone: structuredCloned,
  "Object.keys": (o, args, d) => { o.emit(["copy", d, listOf(o, prim(o, "str"))]); return args.length > 0; },
  "Object.values": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, owned(o, v))]); return true; },
  "Object.entries": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, pair(o, prim(o, "str"), owned(o, v)))]); return true; },
  // (what is stored in a frozen object later throws: that it goes there all the same is more than happens)
  "Object.freeze": itsArgument, "Object.seal": itsArgument, "Object.preventExtensions": itsArgument,
  "Object.assign": (o, [to, ...from], d) => {
    if (to === undefined) return false;
    // (an object that a literal has made gets each value under its own name, as long as no such object has a setter)
    const literal = o.temp(), other = o.temp(), name = prim(o, "str");
    o.emit(["assume", literal, to, ["made", "literal"], true]);
    o.emit(["assume", other, to, ["made", "literal"], false]);
    for (const s of from) {
      if (o.accessors.size) o.emit(["setIndex", literal, name, owned(o, s)]); else o.emit(["assign", literal, s, []]);
      o.emit(["setIndex", other, name, owned(o, s)]);
    }
    for (const t of ["object", "function"]) o.emit(["assume", d, to, ["typeof", t], true]);
    // (a primitive is given back in a wrapper: something of the library's, as its constructor is, which has what it is given)
    const alone = o.temp(), wrapper = o.temp();
    for (const t of ["string", "number", "boolean", "bigint"]) o.emit(["assume", alone, to, ["typeof", t], true]);
    o.emit(["get", wrapper, alone, "constructor"]);
    for (const s of from) o.emit(["setIndex", wrapper, prim(o, "num"), owned(o, s)]);      // (which may be nothing but plain)
    o.emit(["copy", d, wrapper]);
    return true;
  },
  "Object.fromEntries": (o, [from], d) => {
    if (from === undefined) return false;
    const x = iterate(o, from);
    o.emit(["obj", d]);
    o.emit(["setIndex", d, read(o, x, "0"), read(o, x, "1")]);
    return true;
  },
  // (what inherits from another object finds all that this has: only what inherits nothing has a rule)
  "Object.create": (o, args, d, said) => { o.emit(["obj", d]); return args.length === 1 && said[0] === null; },
  "Error.isError": isIt, "Error.captureStackTrace": (o, [e], d) => { if (e !== undefined) { o.emit(["define", e, "stack", prim(o, "str")]); headed(o, e); } o.emit(["undef", d]); return true; },
  "Object.isFrozen": isIt, "Object.isSealed": isIt, "Object.isExtensible": isIt,
  "Object.hasOwn": (o, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "bool"]); return true; },
  "Array.from": (o, [from, f, self], d) => {
    if (from === undefined) return false;
    const x = elements(o, from);
    o.emit(["undef", x]);
    const y = f === undefined ? x : o.temp();
    if (f !== undefined) {
      // (it may be undefined, and then there are the elements themselves)
      const none = o.temp();
      o.emit(["call", y, f, self ?? undef(o), [x, prim(o, "num")]]);
      o.emit(["assume", none, f, ["typeof", "undefined"], true]);
      o.emit(["copy", y, where(o, x, none)]);
    }
    o.emit(["copy", d, listOf(o, y)]);
    return true;
  },
  Array: makeArray,
  "Array.of": (o, args, d, _said, more) => {
    const r = made(o);
    if (more !== undefined) for (const a of args) o.emit(["putElem", r, a]);
    else for (let i = 0; i < args.length; i++) o.emit(["define", r, String(i), args[i]!]);
    o.emit(["copy", d, r]);
    return true;
  },
  BigInt: (o, args, d) => all(o, args, d, "other"),
  "BigInt.asIntN": (o, args, d) => all(o, args.slice(0, 2), d, "other"),
  "BigInt.asUintN": (o, args, d) => all(o, args.slice(0, 2), d, "other"),
  // (Node asks objects for what they have under some of its own symbols, which are `Symbol.for("nodejs...")`: the text has to
  //  stand there)
  Symbol: (o, args, d) => all(o, args, d, "other"), "Symbol.for": (o, args, d, [said]) => all(o, args, d, "other") && Boolean(said) && !said!.startsWith("nodejs."),
  "Symbol.keyFor": (o, _args, d) => { o.emit(["prim", d, "str"]); o.emit(["undef", d]); return true; },
  "Date.UTC": toNumber, "Date.parse": toNumber, Date: (o, _args, d) => { o.emit(["prim", d, "str"]); return true; },
  RegExp: (o, [pattern, flags], d) => {
    const r = o.temp();
    o.emit(["new", r, o.classOf(REGEXP), [pattern ?? undef(o), flags ?? undef(o)]]);
    o.emit(["copy", d, r]);
    if (pattern !== undefined) {
      // (without flags, RegExp(r) returns r itself when r is a RegExp or an IsRegExp object with constructor === RegExp)
      const rx = o.temp(), out = o.temp(), object = o.temp(), mine = o.temp(), sym = o.temp();
      o.emit(["assume", rx, pattern, ["inst", o.classOf(REGEXP)], true]);
      o.emit(["copy", d, rx]);
      o.emit(["assume", out, pattern, ["made", "outside"], true]);
      o.emit(["copy", d, out]);
      for (const t of ["object", "function"]) o.emit(["assume", object, pattern, ["typeof", t], true]);
      o.emit(["assume", mine, object, ["made", "outside"], false]);
      o.emit(["get", sym, mine, BY_A_SYMBOL]);
      const isRe = where(o, mine, sym);
      read(o, isRe, "constructor");
      o.emit(["copy", d, isRe]);
    }
    return true;
  },
  "RegExp.escape": (o, _args, d) => { o.emit(["prim", d, "str"]); return true; },
  "Response.error": (o, _args, d) => { o.emit(["new", d, o.classOf("Response"), []]); return true; },
  "Response.json": (o, [value, init], d) => {
    if (value !== undefined) serialized(o, value);
    if (init !== undefined) responseInit(o, init);
    o.emit(["new", d, o.classOf("Response"), []]);
    return true;
  },
  "Response.redirect": (o, [url, status], d) => { coerce(o, [url, status]); o.emit(["new", d, o.classOf("Response"), []]); return true; },
  encodeURIComponent: toString, decodeURIComponent: toString, encodeURI: toString, decodeURI: toString,
  setTimeout: timer, setInterval: timer, clearTimeout: forgets, clearInterval: forgets,
  queueMicrotask: (o, [f], d) => { if (f !== undefined) later(o, f, []); o.emit(["undef", d]); return true; },
  // (an array of numbers is shared by threads, and each of these gives what it has had there)
  ...Object.fromEntries(["load", "store", "add", "sub", "and", "or", "xor", "exchange", "compareExchange", "notify"].map((k) => [`Atomics.${k}`, toNumber])),
  "Atomics.wait": toString, "Atomics.isLockFree": toBoolean,
  ...Object.fromEntries(ERRORS.map((k): [string, LibraryCall] => [k, (o, [message, options], d) => { o.emit(["new", d, o.classOf(k), [message ?? undef(o), options ?? undef(o)]]); return true; }])),
  ...Object.fromEntries(NUMBERS.flatMap((k): [string, LibraryCall][] => [
    [`${k}.from`, (o, [from, f, self], d) => {
      if (from === undefined) return false;
      const x = numbers(o, from);
      if (f !== undefined) { const y = o.temp(); o.emit(["call", y, f, self ?? undef(o), [x, prim(o, "num")]]); o.emit(["coerce", y]); }
      o.emit(["nums", d]);
      return true;
    }],
    [`${k}.of`, (o, args, d) => { coerce(o, args); o.emit(["nums", d]); return true; }],
  ])),
} satisfies Record<string, LibraryCall>));

/** An object from outside (not undefined or a primitive): `typeof` is `"object"`, never `"string"`, `"number"` or `"boolean"`. */
const onlyOutside = (o: Out): number => {
  const tmp = foreign(o), d = o.temp();
  o.emit(["assume", d, tmp, ["made", "outside"], true]);
  return d;
};

/** `new X(...)` of the library's, where the result holds nothing the program made. */
export const libraryNews = new Map<string, LibraryCall>(Object.entries({
  Array: makeArray,
  String: (o, [v], d) => { if (v !== undefined) o.emit(["coerce", v]); o.emit(["copy", d, onlyOutside(o)]); return true; },
  Number: (o, [v], d) => { if (v !== undefined) o.emit(["coerce", v]); o.emit(["copy", d, onlyOutside(o)]); return true; },
  Boolean: (o, _args, d) => { o.emit(["copy", d, onlyOutside(o)]); return true; },
  Object: (o, [v], d) => {
    if (v === undefined) { o.emit(["obj", d]); return true; }
    const empty = o.temp(), madeObj = o.temp(), primVal = o.temp();
    o.emit(["assume", empty, v, ["typeof", "undefined"], true]);
    o.emit(["obj", madeObj]);
    o.emit(["copy", d, where(o, madeObj, empty)]);
    for (const t of ["object", "function"]) o.emit(["assume", d, v, ["typeof", t], true]);
    for (const t of ["string", "number", "boolean", "bigint", "symbol"]) o.emit(["assume", primVal, v, ["typeof", t], true]);
    o.emit(["copy", d, where(o, onlyOutside(o), primVal)]);
    return true;
  },
  ...Object.fromEntries(["ArrayBuffer", "SharedArrayBuffer"].map((k): [string, LibraryCall] => [k, (o, args, d) => { o.emit(["lib", d, args]); return true; }])),
  // (from a number, from what can be iterated or has elements under their indices, or over a buffer)
  ...Object.fromEntries(NUMBERS.map((k): [string, LibraryCall] => [k, (o, [from, ...args], d) => { if (from !== undefined) numbers(o, from); coerce(o, args); o.emit(["nums", d]); return true; }])),
} satisfies Record<string, LibraryCall>));

/** What stands under a name: a primitive of a kind, something from outside, or what is made once and is the same thing
 *  wherever it is named. */
export type Constant = PKind | "outside" | ((o: Out, d: number) => void);
export const libraryConstants = new Map<string, Constant>(Object.entries({
  NaN: "num", Infinity: "num", "performance.timeOrigin": "num",
  ...Object.fromEntries(NUMBERS.map((k): [string, Constant] => [`${k}.BYTES_PER_ELEMENT`, "num"])),
  "Math.PI": "num", "Math.E": "num", "Math.LN2": "num", "Math.LN10": "num", "Math.LOG2E": "num", "Math.LOG10E": "num",
  "Math.SQRT2": "num", "Math.SQRT1_2": "num",
  "Number.MAX_SAFE_INTEGER": "num", "Number.MIN_SAFE_INTEGER": "num", "Number.MAX_VALUE": "num", "Number.MIN_VALUE": "num",
  "Number.EPSILON": "num", "Number.POSITIVE_INFINITY": "num", "Number.NEGATIVE_INFINITY": "num", "Number.NaN": "num",
} satisfies Record<string, Constant>));

/** The array's methods that take any number of arguments, and from which on they are alike. */
export const alike = new Map([["push", 0], ["unshift", 0], ["concat", 0], ["splice", 2], ["toSpliced", 2]]);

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

/** `[a, b]` */
const pair = (o: Out, a: number, b: number): number => { const e = made(o); o.emit(["set", e, "0", a]); o.emit(["set", e, "1", b]); return e; };
/** What goes through the values one by one goes to `d`. */
const through = (o: Out, values: number, d: number, by = EACH): void => { o.emit(["new", d, o.classOf(by), []]); o.emit(["set", d, VALUES, values]); };

/** Calls `toLocaleString` of an object or a class instance, or its `toString` where it inherits `Object.prototype`'s. */
export function toLocale(o: Out, target: number, args: number[], d: number): void {
  const object = o.temp(), noArr = o.temp(), noNums = o.temp(), noOut = o.temp(), mine = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, target, ["typeof", t], true]);
  o.emit(["assume", noArr, object, ["arr"], false]);
  o.emit(["assume", noNums, noArr, ["made", "numbers"], false]);
  o.emit(["assume", noOut, noNums, ["made", "outside"], false]);
  o.emit(["assume", mine, noOut, ["has", "toString"], true]);
  const loc = [args[0] ?? undef(o), args[1] ?? undef(o)];
  if (o.accessors.has("toLocaleString")) {
    o.emit(["callm", d, mine, "toLocaleString", loc]);
  } else {
    const m = read(o, mine, "toLocaleString"), fn = o.temp(), own = o.temp();
    o.emit(["assume", fn, m, ["made", "outside"], false]);
    o.emit(["call", d, fn, mine, loc]);
    o.emit(["own", own, mine, "toLocaleString"]);
    o.emit(["call", d, own, mine, loc]);
  }
  o.emit(["callm", d, mine, "toString", []]);
}

export const arrayCalls = new Map<string, ArrayCall>(Object.entries({
  push: puts, unshift: moving(puts),
  // (the last is gone: what was tested of an element or of the length is not so any more)
  pop: moving(takes), shift: moving(takes), at: takes,
  map: (o, a, args, d) => { const r = made(o); o.emit(["putElem", r, callback(o, a, args, element(o, a))]); o.emit(["copy", d, r]); },
  filter: (o, a, args, d) => { const r = made(o), x = element(o, a); callback(o, a, args, x); o.emit(["putElem", r, x]); o.emit(["copy", d, r]); },
  forEach: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["undef", d]); },
  some: answers("bool"), every: answers("bool"), findIndex: answers("num"), findLastIndex: answers("num"),
  find: finds, findLast: finds,
  reduce: folds, reduceRight: folds,
  keys: (o, _a, _args, d) => through(o, prim(o, "num"), d), values: (o, a, _args, d) => through(o, element(o, a), d), [ITERATOR]: (o, a, _args, d) => through(o, element(o, a), d),
  entries: (o, a, _args, d) => through(o, pair(o, prim(o, "num"), element(o, a)), d),
  slice: (o, a, args, d) => { coerce(o, args); const r = made(o); o.emit(args.length ? ["putElem", r, element(o, a)] : ["spread", r, a, 0, 0]); o.emit(["copy", d, r]); },
  concat: (o, a, args, d) => {
    const r = made(o);
    o.emit(["spread", r, a, 0, 0]);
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
  toSpliced: (o, a, args, d) => {
    coerce(o, args.slice(0, 2));
    const r = made(o);
    o.emit(["putElem", r, element(o, a)]);
    for (const v of args.slice(2)) o.emit(["putElem", r, v]);
    o.emit(["copy", d, r]);
  },
  with: (o, a, args, d) => {
    coerce(o, args.slice(0, 1));
    const r = made(o);
    o.emit(["putElem", r, element(o, a)]);
    o.emit(["putElem", r, args[1] ?? undef(o)]);
    o.emit(["copy", d, r]);
  },
  copyWithin: (o, a, args, d) => { coerce(o, args.slice(0, 3)); moves(o, a); o.emit(["copy", d, a]); },
  flat: (o, a, args, d) => {
    const r = made(o);
    if (args.length === 0) {
      const x = element(o, a), sub = o.temp(), one = o.temp();
      o.emit(["assume", sub, x, ["arr"], true]);
      o.emit(["putElem", r, element(o, sub)]);
      o.emit(["assume", one, x, ["arr"], false]);
      o.emit(["putElem", r, one]);
    } else {
      coerce(o, args.slice(0, 1));
      const all = element(o, a), sub = o.temp();
      o.emit(["assume", sub, all, ["arr"], true]);
      o.emit(["elem", all, sub]);
      o.emit(["putElem", r, all]);
    }
    o.emit(["copy", d, r]);
  },
  flatMap: (o, a, args, d) => {
    const r = made(o), v = callback(o, a, args, element(o, a)), xs = o.temp(), one = o.temp();
    o.emit(["assume", xs, v, ["arr"], true]);
    o.emit(["putElem", r, element(o, xs)]);
    o.emit(["assume", one, v, ["arr"], false]);
    o.emit(["putElem", r, one]);
    o.emit(["copy", d, r]);
  },
  join: (o, a, args, d) => { coerce(o, [a, args[0]]); o.emit(["prim", d, "str"]); },
  toString: ((o, a, _args, d) => { o.emit(["coerce", a]); o.emit(["prim", d, "str"]); }) satisfies ArrayCall,
  toLocaleString: ((o, a, args, d) => {
    const loc = args.slice(0, 2);
    if (loc.length) data(o, loc);
    const all = o.temp(), sub = o.temp(), r = o.temp();
    o.emit(["elem", all, a]);
    o.emit(["assume", sub, all, ["arr"], true]);
    o.emit(["elem", all, sub]);
    toLocale(o, all, loc, r);
    o.emit(["coerce", r]);
    o.emit(["prim", d, "str"]);
  }) satisfies ArrayCall,
  valueOf: ((o, a, _args, d) => o.emit(["copy", d, a])) satisfies ArrayCall,
  hasOwnProperty: ((o, _a, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  propertyIsEnumerable: ((o, _a, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  isPrototypeOf: ((o, _a, _args, d) => o.emit(["prim", d, "bool"])) satisfies ArrayCall,
  indexOf: seeks("num"), lastIndexOf: seeks("num"), includes: seeks("bool"),
} satisfies Record<string, ArrayCall>));

/** Those of an array of numbers that call what they are given, or coerce non-plain arguments. */
export const numberCalls = new Map<string, ArrayCall>(Object.entries({
  map: (o, a, args, d) => { o.emit(["coerce", callback(o, a, args, element(o, a))]); o.emit(["nums", d]); },
  filter: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["nums", d]); },
  forEach: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["undef", d]); },
  some: answers("bool"), every: answers("bool"), findIndex: answers("num"), findLastIndex: answers("num"),
  find: finds, findLast: finds,
  reduce: folds, reduceRight: folds,
  ...Object.fromEntries(["sort", "toSorted"].map((k): [string, ArrayCall] => [k, (o, a, args, d) => { asks(o, a, args); o.emit(["nums", d]); }])),
  set: (o, _a, [from, offset], d) => {
    if (offset !== undefined) o.emit(["coerce", offset]);
    if (from !== undefined) {
      o.emit(["coerce", read(o, from, "length")]);
      const v = o.temp();
      o.emit(["index", v, from, prim(o, "num")]);
      o.emit(["coerce", v]);
    }
    o.emit(["undef", d]);
  },
  with: (o, _a, args, d) => { coerce(o, args.slice(0, 2)); o.emit(["nums", d]); },
  at: (o, _a, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "num"]); o.emit(["undef", d]); },
  indexOf: (o, _a, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "num"]); },
  lastIndexOf: (o, _a, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "num"]); },
  includes: (o, _a, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "bool"]); },
  join: (o, _a, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "str"]); },
  slice: (o, _a, args, d) => { coerce(o, args.slice(0, 2)); o.emit(["nums", d]); },
  subarray: (o, _a, args, d) => { coerce(o, args.slice(0, 2)); o.emit(["nums", d]); },
  fill: (o, a, args, d) => { coerce(o, args.slice(0, 3)); o.emit(["copy", d, a]); },
  copyWithin: (o, a, args, d) => { coerce(o, args.slice(0, 3)); o.emit(["copy", d, a]); },
} satisfies Record<string, ArrayCall>));

/** The methods of a number primitive that coerce a non-plain argument. */
const numFmt: ArrayCall = (o, _n, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "str"]); };
export const primNumberCalls = new Map<string, ArrayCall>(Object.entries({
  toPrecision: numFmt, toFixed: numFmt, toExponential: numFmt,
  toString: numFmt,
  valueOf: ((o, _n, _args, d) => o.emit(["prim", d, "num"])) satisfies ArrayCall,
  toLocaleString: ((o, _n, args, d) => { const loc = args.slice(0, 2); if (loc.length) data(o, loc); o.emit(["prim", d, "str"]); }) satisfies ArrayCall,
  hasOwnProperty: ((o, _n, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  propertyIsEnumerable: ((o, _n, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  isPrototypeOf: ((o, _n, _args, d) => o.emit(["prim", d, "bool"])) satisfies ArrayCall,
} satisfies Record<string, ArrayCall>));

/** Object.prototype methods on a function of the program (which can have no own properties). */
export const fnCalls = new Map<string, ArrayCall>(Object.entries({
  hasOwnProperty: ((o, _f, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  propertyIsEnumerable: ((o, _f, args, d) => { coerce(o, args.slice(0, 1)); o.emit(["prim", d, "bool"]); }) satisfies ArrayCall,
  isPrototypeOf: ((o, _f, _args, d) => o.emit(["prim", d, "bool"])) satisfies ArrayCall,
  toLocaleString: ((o, _f, _args, d) => o.emit(["prim", d, "str"])) satisfies ArrayCall,
} satisfies Record<string, ArrayCall>));

/** Object.prototype methods on an object, class instance, boolean or bigint: call an own or class method if present,
 *  and otherwise run Object.prototype's (with coercion for property keys). */
const objectProto = (k: string, coerceKey: boolean): ArrayCall => (o, target, args, d) => {
  const m = read(o, target, k), fn = o.temp(), own = o.temp(), inherited = o.temp();
  o.emit(["assume", fn, m, ["made", "outside"], false]);
  o.emit(["call", d, fn, target, args]);
  o.emit(["own", own, target, k]);
  o.emit(["call", d, own, target, args]);
  o.emit(["assume", inherited, m, ["made", "outside"], true]);
  if (coerceKey) coerce(o, args.slice(0, 1).map((x) => where(o, x, inherited)));
  o.emit(["copy", d, where(o, prim(o, "bool"), inherited)]);
};
export const objectCalls = new Map<string, ArrayCall>(Object.entries({
  hasOwnProperty: objectProto("hasOwnProperty", true),
  propertyIsEnumerable: objectProto("propertyIsEnumerable", true),
  isPrototypeOf: objectProto("isPrototypeOf", false),
  toLocaleString: ((o, target, args, d) => {
    const m = read(o, target, "toLocaleString"), fn = o.temp(), own = o.temp(), inherited = o.temp();
    const loc = [args[0] ?? undef(o), args[1] ?? undef(o)];
    o.emit(["assume", fn, m, ["made", "outside"], false]);
    o.emit(["call", d, fn, target, loc]);
    o.emit(["own", own, target, "toLocaleString"]);
    o.emit(["call", d, own, target, loc]);
    o.emit(["assume", inherited, m, ["made", "outside"], true]);
    const big = o.temp();
    o.emit(["assume", big, target, ["typeof", "bigint"], true]);
    if (args.length) data(o, args.slice(0, 2).map((x) => where(o, x, big)));
    o.emit(["callm", d, where(o, target, inherited), "toString", []]);
  }) satisfies ArrayCall,
} satisfies Record<string, ArrayCall>));

/** What `new RegExp(pattern, flags)` and `RegExp.prototype.compile` read and coerce: `pattern` is coerced unless it is
 *  a RegExp or an object with `[Symbol.match]` (whose `.source` and `.flags` are read and coerced), and `flags` is coerced. */
function regexpArgs(o: Out, pattern: number | undefined, flags: number | undefined): void {
  if (flags !== undefined) o.emit(["coerce", flags]);
  if (pattern === undefined) return;
  const object = o.temp(), mine = o.temp(), sym = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, pattern, ["typeof", t], true]);
  o.emit(["assume", mine, object, ["made", "outside"], false]);
  o.emit(["get", sym, mine, BY_A_SYMBOL]);
  const isRe = where(o, mine, sym);
  coerce(o, [read(o, isRe, "source"), read(o, isRe, "flags"), pattern]);
}
/** What string methods do to a `RegExp` argument: coerce and update its `lastIndex`, and refuse if the program replaced
 *  its `.exec` or `.constructor` (which V8 calls for matching or species). */
function useRegExp(o: Out, what: number): void {
  if (!o.names(REGEXP)) return;
  const re = o.temp(), ex = o.temp(), ct = o.temp();
  o.emit(["assume", re, what, ["inst", o.classOf(REGEXP)], true]);
  o.emit(["coerce", read(o, re, "lastIndex")]);
  o.emit(["set", re, "lastIndex", prim(o, "num")]);
  o.emit(["own", ex, re, "exec"]);
  o.emit(["own", ct, re, "constructor"]);
  o.emit(["lib", o.temp(), [ex, ct]]);
}
/** The methods of a string that do more than give a primitive for plain arguments. */
const matches: ArrayCall = (o, s, [what], d) => {
  if (what !== undefined) {
    useRegExp(o, what);
    byItsSymbol(o, s, what, undefined, d);
    regexpArgs(o, what, undefined);
  }
  o.emit(["outside", d]);
};
/** What an object that is given to `replace`, `replaceAll` or `split` gives by the method that it has under a symbol of the
 *  library's, called with the text and the other argument. (`Symbol("x").constructor.replace` is that symbol, and is
 *  something from outside here: what is stored under it is stored under a name that nobody knows.) */
const BY_A_SYMBOL = "\ue001by a symbol";
function byItsSymbol(o: Out, s: number, what: number, other: number | undefined, d: number): void {
  const object = o.temp(), mine = o.temp(), m = o.temp(), r = o.temp();
  // (a regular expression is something from outside, whose method is Node's)
  for (const t of ["object", "function"]) o.emit(["assume", object, what, ["typeof", t], true]);
  o.emit(["assume", mine, object, ["made", "outside"], false]);
  // (a symbol of the library's is no name of a class's member: it is stored under a name that nobody knows, which any name
  //  reads, also one that nobody has)
  o.emit(["get", m, mine, BY_A_SYMBOL]);
  o.emit(["call", r, m, mine, other === undefined ? [s] : [s, other]]);
  o.emit(["copy", d, r]);
}
const replaces: ArrayCall = (o, s, [what, by], d) => {
  if (what !== undefined) useRegExp(o, what);
  if (what !== undefined) byItsSymbol(o, s, what, by, d);
  coerce(o, [what]);
  if (by !== undefined) {
    const f = o.temp(), text = o.temp(), r = o.temp(), more = made(o);
    o.emit(["assume", f, by, ["typeof", "function"], true]);
    // (the match, its groups, where it stands, the whole text, and the groups by their names)
    for (const x of [prim(o, "str"), undef(o), prim(o, "num"), foreign(o)]) o.emit(["putElem", more, x]);
    o.emit(["call", r, f, undef(o), [prim(o, "str")], more]);
    o.emit(["coerce", r]);
    o.emit(["assume", text, by, ["typeof", "function"], false]);
    o.emit(["coerce", text]);
  }
  o.emit(["prim", d, "str"]);
};
const strPrim = (n: number, k: PKind, maybeUndef = false): ArrayCall => (o, _s, args, d) => {
  coerce(o, args.slice(0, n));
  o.emit(["prim", d, k]);
  if (maybeUndef) o.emit(["undef", d]);
};
const strLocaleCase: ArrayCall = (o, _s, args, d) => {
  if (args[0] !== undefined) coerce(o, [elements(o, args[0])]);
  o.emit(["prim", d, "str"]);
};
export const stringCalls = new Map<string, ArrayCall>(Object.entries({
  // (a group that is not there is undefined among the parts)
  split: (o, s, args, d) => { if (args[0] !== undefined) useRegExp(o, args[0]); if (args[0] !== undefined) byItsSymbol(o, s, args[0], args[1], d); coerce(o, args); const r = listOf(o, prim(o, "str")); o.emit(["putElem", r, undef(o)]); o.emit(["copy", d, r]); },
  match: matches, matchAll: matches, replace: replaces, replaceAll: replaces,
  search: (o, s, [what], d) => { if (what !== undefined) { useRegExp(o, what); byItsSymbol(o, s, what, undefined, d); } coerce(o, [what]); o.emit(["prim", d, "num"]); },
  [ITERATOR]: (o, _s, _args, d) => through(o, prim(o, "str"), d),
  concat: (o, _s, args, d) => { coerce(o, args); o.emit(["prim", d, "str"]); },
  at: strPrim(1, "str", true), charAt: strPrim(1, "str"), repeat: strPrim(1, "str"), normalize: strPrim(1, "str"),
  padStart: strPrim(2, "str"), padEnd: strPrim(2, "str"), slice: strPrim(2, "str"), substr: strPrim(2, "str"), substring: strPrim(2, "str"),
  charCodeAt: strPrim(1, "num"), codePointAt: strPrim(1, "num", true),
  indexOf: strPrim(2, "num"), lastIndexOf: strPrim(2, "num"),
  includes: strPrim(2, "bool"), startsWith: strPrim(2, "bool"), endsWith: strPrim(2, "bool"),
  toLocaleLowerCase: strLocaleCase, toLocaleUpperCase: strLocaleCase,
  localeCompare: (o, _s, args, d) => { coerce(o, args.slice(0, 1)); if (args[1] !== undefined) coerce(o, [elements(o, args[1])]); if (args[2] !== undefined) data(o, args.slice(2, 3)); o.emit(["prim", d, "num"]); },
  trim: strPrim(0, "str"), trimStart: strPrim(0, "str"), trimLeft: strPrim(0, "str"), trimEnd: strPrim(0, "str"), trimRight: strPrim(0, "str"),
  toLowerCase: strPrim(0, "str"), toUpperCase: strPrim(0, "str"), toWellFormed: strPrim(0, "str"), isWellFormed: strPrim(0, "bool"),
  toString: strPrim(0, "str"), valueOf: strPrim(0, "str"), toLocaleString: strPrim(0, "str"),
  hasOwnProperty: strPrim(1, "bool"), propertyIsEnumerable: strPrim(1, "bool"), isPrototypeOf: strPrim(0, "bool"),
} satisfies Record<string, ArrayCall>));

/** What something from outside is asked for and given more than plain things: a listener, a message, a callback. It may be an
 *  array, an array of numbers, an iterator or a collection. */
const listens: ArrayCall = (o, p, [event, f, ...rest], d) => { coerce(o, [event]); if (f !== undefined) listener(o, event!, f); if (rest.length) o.emit(["lib", o.temp(), rest]); o.emit(["copy", d, p]); };
const visited = (then: (o: Out, r: number, d: number) => void): ArrayCall => (o, a, args, d) => {
  const r = o.temp();
  o.emit(["call", r, args[0] ?? undef(o), args[1] ?? undef(o), [foreign(o), foreign(o), a]]);
  then(o, r, d);
};
const found = visited((o, _r, d) => o.emit(["outside", d]));
/** A new array of what there is there, or something else that gives it. */
const chosen = visited((o, _r, d) => { o.emit(["copy", d, listOf(o, foreign(o))]); o.emit(["outside", d]); });
const folded: ArrayCall = (o, a, [f, first], d) => {
  const r = o.temp();
  o.emit(["outside", d]);
  if (first !== undefined) o.emit(["copy", d, first]);
  o.emit(["call", r, f ?? undef(o), undef(o), [d, foreign(o), foreign(o), a]]);
  o.emit(["copy", d, r]);
};
export const outsideCalls = new Map<string, ArrayCall>(Object.entries({
  on: listens, once: listens, addListener: listens,
  postMessage: (o, _p, [message, ...options], d) => { if (message !== undefined) cloned(o, [message]); data(o, options); o.emit(["undef", d]); },
  map: visited((o, r, d) => { const it = o.temp(); through(o, r, it, HELPER); for (const x of [listOf(o, r), it]) o.emit(["copy", d, x]); o.emit(["coerce", r]); o.emit(["nums", d]); }),
  filter: chosen, forEach: found, some: found, every: found, find: found, findLast: found, findIndex: found, findLastIndex: found,
  reduce: folded, reduceRight: folded,
  sort: (o, a, [f], d) => { const r = o.temp(); if (f !== undefined) { o.emit(["call", r, f, undef(o), [foreign(o), foreign(o)]]); o.emit(["coerce", r]); } o.emit(["copy", d, a]); },
  concat: (o, _a, args, d) => {
    const r = made(o);
    o.emit(["putElem", r, foreign(o)]);
    for (const v of args) {
      const xs = o.temp(), one = o.temp();
      o.emit(["assume", xs, v, ["arr"], true]);
      o.emit(["putElem", r, element(o, xs)]);
      o.emit(["assume", one, v, ["arr"], false]);
      o.emit(["putElem", r, one]);
      o.emit(["coerce", v]);
    }
    o.emit(["copy", d, r]);
    o.emit(["prim", d, "str"]);
  },
} satisfies Record<string, ArrayCall>));

// ----- the classes -----

/** A function with so many parameters of interest, called with the instance at `self`. What it gives back goes to `d`. */
export type LibraryFunction = [params: number, body: (o: Out, self: number, args: number[], d: number) => void];
/** A class of the library's. `fields` runs for every instance before the constructor. A method can have several names: those
 *  of one function of Node's, the first of which comes first there. `statics`: what the class has itself, besides what every
 *  function has. `outside`: there are instances that the program did not make (a message of another thread may hold one). */
export interface LibraryClass { above?: string; fields?: LibraryFunction; ctor?: LibraryFunction; getters?: [name: string, f: LibraryFunction][]; methods: [names: string[], f: LibraryFunction][]; statics?: string[]; outside?: true }

/** The properties that hold all the keys and all the values. (No text of a program has U+E001 in it.) */
export const KEYS = "\ue001keys", VALUES = "\ue001values";
/** The class of what `m.values()` gives, and that of what its `map` or `filter` gives. (They have no names that a program
 *  could use.) */
export const EACH = "(iterator)", HELPER = "(iterator helper)";
/** The class of what a generator function gives: what is yielded and returned it keeps under VALUES, what `next(v)` hands in
 *  under SENT, and under PASSED what the iterators that `yield*` goes through give, which it gives on as they are. */
export const GENERATOR = "(generator)", SENT = "\ue001sent", PASSED = "\ue001passed";
/** The class of what an async generator function gives: as a generator's, but what its `next`, `return` and `throw` give is a
 *  promise of it, and what is yielded or returned is waited for first. Under REJECTED it keeps what a promise that `return`
 *  was given may be rejected with: V8 hands that on to the `next` of an iterator that `yield*` goes through (the
 *  specification to its `throw`). */
export const ASYNC_GENERATOR = "(async generator)", REJECTED = "\ue001rejected";

const gives = (k: PKind): LibraryFunction => [0, (o, _self, _args, d) => o.emit(["prim", d, k])];
const nothing: LibraryFunction = [0, (o, _self, _args, d) => o.emit(["undef", d])];
const itself: LibraryFunction = [0, (o, self, _args, d) => o.emit(["copy", d, self])];
/** A method that gives something to iterate over. */
const each = (values: (o: Out, self: number) => number): LibraryFunction => [0, (o, self, _args, d) => through(o, values(o, self), d)];
/** One that calls its argument with a value, and says what becomes of that. (An iterator's methods ask the `next` that it
 *  has, which need not be the library's.) */
const asking = (params: number, then: (o: Out, x: number, r: number, d: number) => void): LibraryFunction => [params, (o, self, args, d) => {
  const x = steps(o, self), r = o.temp();
  o.emit(["call", r, args[0]!, undef(o), [x, prim(o, "num")]]);
  then(o, x, r, d);
}];
/** What `next()` gives: an object, a new one each time. */
const step = (value: (o: Out, self: number) => number): LibraryFunction => [0, (o, self, _args, d) => { o.emit(["obj", d]); o.emit(["set", d, "value", value(o, self)]); o.emit(["set", d, "done", prim(o, "bool")]); }];
const next = step((o, self) => read(o, self, VALUES));
/** What a generator gives when it goes on: what it yields or returns, or what an iterator gives that its `yield*` goes through,
 *  which is an object (or `yield*` has thrown). */
const resumed = (o: Out, self: number, d: number): void => {
  // (what it makes is filled in apart from what it passes on)
  const made = o.temp();
  next[1](o, self, [], made);
  o.emit(["copy", d, made]);
  const passed = read(o, self, PASSED);
  for (const t of ["object", "function"]) o.emit(["assume", d, passed, ["typeof", t], true]);
};
/** What an async generator's `next` gives: a promise of what it yields or returns. */
const promisedStep = (o: Out, self: number, d: number): void => {
  const r = promised(o), made = o.temp();
  next[1](o, self, [], made);
  settle(o, r, made);
  o.emit(["copy", d, r.p]);
};
const norule = (what: string): LibraryFunction => [0, (o) => o.emit(["norule", what])];
const sized: LibraryClass["getters"] = [["size", gives("num")]];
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

/** An error's own property, which no accessor of a class below sees being made. */
const has = (o: Out, e: number, k: string, v: number): void => o.emit(["define", e, k, v]);
/** The first line of a stack is made when somebody reads it, of the name and the message that are there then, as the text of
 *  the error is: so they are asked for at any time from here on. */
function headed(o: Out, e: number): void { for (const k of ["name", "message"]) o.emit(["coerce", read(o, e, k)]); }

/** Web Fetch API classes whose subclasses are refused (Node inspects their getters and hooks). */
export const FETCH = new Set(["Blob", "File", "Headers", "FormData", "URLSearchParams", "Response", "Request"]);
/** A promise settled with `v` goes to `d`. */
const promiseOf = (o: Out, v: number, d: number): void => { const r = promised(o); o.emit(["set", r.p, VALUES, v]); o.emit(["copy", d, r.p]); };
/** `Headers` / `URLSearchParams` init: iterable of `[k, v]` pairs (or another instance), or a record of own properties. */
function headersInit(o: Out, init: number): void {
  const x = iterate(o, init);
  coerce(o, [iterate(o, x), owned(o, init)]);
}
/** `Blob` / `File` parts and options: iterates parts (coercing non-Blob items) and coerces option fields. */
function blobParts(o: Out, parts: number | undefined, opts: number | undefined, lastModified = false): void {
  if (parts !== undefined) {
    const x = iterate(o, parts), nonBlob = o.temp();
    o.emit(["assume", nonBlob, x, ["inst", o.classOf("Blob")], false]);
    o.emit(["coerce", nonBlob]);
  }
  if (opts !== undefined) coerce(o, [read(o, opts, "type"), read(o, opts, "endings"), ...(lastModified ? [read(o, opts, "lastModified")] : [])]);
}
/** `Response` / `Request` body: calls `.stream()` on a Blob (refusing a non-plain custom stream), and coerces other bodies. */
function bodyInit(o: Out, body: number): void {
  const myBlob = o.temp(), isBlob = o.temp(), nonBlob = o.temp(), st = o.temp();
  o.emit(["assume", myBlob, body, ["made", "outside"], false]);
  o.emit(["assume", isBlob, myBlob, ["inst", o.classOf("Blob")], true]);
  o.emit(["callm", st, isBlob, "stream", []]);
  o.emit(["lib", o.temp(), [st]]);
  o.emit(["assume", nonBlob, body, ["inst", o.classOf("Blob")], false]);
  o.emit(["coerce", nonBlob]);
}
/** `ResponseInit`: reads and coerces `status` and `statusText`, and reads `headers`. */
function responseInit(o: Out, init: number): void {
  coerce(o, [read(o, init, "status"), read(o, init, "statusText")]);
  headersInit(o, read(o, init, "headers"));
}
/** `RequestInit`: reads and coerces string fields, reads `headers` and `body`, and checks `signal` and `dispatcher`. */
function requestInit(o: Out, init: number): void {
  for (const k of ["method", "referrer", "referrerPolicy", "mode", "credentials", "cache", "redirect", "integrity", "duplex"])
    o.emit(["coerce", read(o, init, k)]);
  for (const k of ["keepalive", "window"]) read(o, init, k);
  headersInit(o, read(o, init, "headers"));
  bodyInit(o, read(o, init, "body"));
  o.emit(["lib", o.temp(), [read(o, init, "signal"), read(o, init, "dispatcher")]]);
}
/** `FormData.prototype.append` / `set`: keeps a `File` or wraps a `Blob` into a `File`, and coerces other values to strings. */
const formPut: LibraryFunction = [3, (o, self, [name, value, filename], d) => {
  coerce(o, [name, filename]);
  const isBlob = o.temp(), nonBlob = o.temp(), isFile = o.temp(), outBlob = o.temp(), freshFile = o.temp();
  o.emit(["assume", isBlob, value!, ["inst", o.classOf("Blob")], true]);
  o.emit(["assume", isFile, value!, ["inst", o.classOf("File")], true]);
  o.emit(["assume", outBlob, value!, ["made", "outside"], true]);
  o.emit(["new", freshFile, o.classOf("File"), []]);
  o.emit(["set", self, VALUES, isFile]);
  o.emit(["set", self, VALUES, where(o, freshFile, copied(o, isBlob, outBlob))]);
  o.emit(["assume", nonBlob, value!, ["inst", o.classOf("Blob")], false]);
  o.emit(["coerce", nonBlob]);
  o.emit(["set", self, VALUES, where(o, prim(o, "str"), nonBlob)]);
  o.emit(["undef", d]);
}];
/** Values stored in a `FormData` (never undefined). */
const formValues = (o: Out, self: number): number => {
  const v = o.temp();
  o.emit(["assume", v, read(o, self, VALUES), ["typeof", "undefined"], false]);
  return v;
};
/** Body-reading methods shared by `Response` and `Request`. */
const bodyMethods: LibraryClass["methods"] = [
  [["blob"], [0, (o, _self, _args, d) => { const b = o.temp(); o.emit(["new", b, o.classOf("Blob"), []]); promiseOf(o, b, d); }]],
  [["arrayBuffer"], [0, (o, _self, _args, d) => promiseOf(o, onlyOutside(o), d)]],
  [["text"], [0, (o, _self, _args, d) => promiseOf(o, prim(o, "str"), d)]],
  [["json"], [0, (o, _self, _args, d) => promiseOf(o, foreign(o), d)]],
  [["formData"], [0, (o, _self, _args, d) => {
    const fd = o.temp(), f = o.temp();
    o.emit(["new", fd, o.classOf("FormData"), []]);
    o.emit(["new", f, o.classOf("File"), []]);
    o.emit(["set", fd, VALUES, prim(o, "str")]);
    o.emit(["set", fd, VALUES, f]);
    promiseOf(o, fd, d);
  }]],
  [["bytes"], [0, (o, _self, _args, d) => { const ns = o.temp(); o.emit(["nums", ns]); promiseOf(o, ns, d); }]],
];

export const libraryClasses = new Map<string, LibraryClass>([
  // (its name is the class's in fact. The lowering refuses a program that stores a `prepareStackTrace`)
  ["Error", { outside: true, statics: ["captureStackTrace", "isError", "stackTraceLimit", "prepareStackTrace"],
    ctor: [2, (o, self, [message, options]) => {
      const object = o.temp(), text = prim(o, "str");
      o.emit(["coerce", message!]);
      for (const k of ["name", "message", "stack"]) has(o, self, k, text);
      for (const t of ["object", "function"]) o.emit(["assume", object, options!, ["typeof", t], true]);
      has(o, self, "cause", read(o, object, "cause"));
      headed(o, self);
    }],
    methods: [[["toString"], gives("str")]] }],
  ...ERRORS.slice(1).map((k): [string, LibraryClass] => [k, { above: "Error", outside: true, methods: [] }]),
  ["Map", { outside: true, getters: sized, ctor: keeps("set", entry), methods: [...mapped, [["clear"], nothing], [["forEach"], visits(KEYS)],
    [["keys"], each((o, self) => read(o, self, KEYS))], [["values"], each((o, self) => read(o, self, VALUES))],
    [["entries", ITERATOR], each((o, self) => pair(o, read(o, self, KEYS), read(o, self, VALUES)))]] }],
  ["Set", { outside: true, getters: sized, ctor: keeps("add", (_o, x) => [x]), methods: [...held, [["clear"], nothing], [["forEach"], visits(VALUES)],
    [["values", "keys", ITERATOR], each((o, self) => read(o, self, VALUES))], [["entries"], each((o, self) => pair(o, read(o, self, VALUES), read(o, self, VALUES)))],
    ...["union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom"].map((k): LibraryClass["methods"][number] => [[k], norule(`a Set's ${k}`)])] }],
  // (asked for its text of JSON it asks itself for its `toISOString`)
  ["Date", { outside: true, statics: ["now", "parse", "UTC"], ctor: [7, (o, _self, args) => coerce(o, args)], methods: [
    [["getDate", "getDay", "getFullYear", "getHours", "getMilliseconds", "getMinutes", "getMonth", "getSeconds", "getTime", "getTimezoneOffset", "getUTCDate", "getUTCDay", "getUTCFullYear", "getUTCHours", "getUTCMilliseconds", "getUTCMinutes", "getUTCMonth", "getUTCSeconds", "getYear"], gives("num")],
    [["valueOf"], gives("num")],
    [["setDate", "setFullYear", "setHours", "setMilliseconds", "setMinutes", "setMonth", "setSeconds", "setTime", "setUTCDate", "setUTCFullYear", "setUTCHours", "setUTCMilliseconds", "setUTCMinutes", "setUTCMonth", "setUTCSeconds", "setYear"], [4, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "num"]); }]],
    [["toString", "toDateString", "toTimeString", "toISOString", "toUTCString", "toGMTString"], gives("str")],
    [["toLocaleString", "toLocaleDateString", "toLocaleTimeString"], [2, (o, _self, args, d) => { data(o, args); o.emit(["prim", d, "str"]); }]],
    [["toJSON"], [0, (o, self, _args, d) => { o.emit(["coerce", self]); o.emit(["callm", d, self, "toISOString", []]); o.emit(["undef", d]); }]],
  ] }],
  ["TextEncoder", { getters: [["encoding", gives("str")]], methods: [
    [["encode"], [1, (o, _self, [text], d) => { o.emit(["coerce", text!]); o.emit(["nums", d]); }]],
    [["encodeInto"], [2, (o, _self, [text, into], d) => { o.emit(["lib", o.temp(), [text!, into!]]); o.emit(["obj", d]); o.emit(["set", d, "read", prim(o, "num")]); o.emit(["set", d, "written", prim(o, "num")]); }]],
  ] }],
  ["TextDecoder", { ctor: [2, (o, _self, [label, options]) => { o.emit(["coerce", label!]); data(o, [options!]); }], getters: [["encoding", gives("str")], ["fatal", gives("bool")], ["ignoreBOM", gives("bool")]], methods: [
    [["decode"], [2, (o, _self, args, d) => { data(o, args); o.emit(["prim", d, "str"]); }]],
  ] }],
  [REGEXP, { outside: true,
    statics: ["escape", "input", "$_", "lastMatch", "$&", "lastParen", "$+", "leftContext", "$`", "rightContext", "$'", "$1", "$2", "$3", "$4", "$5", "$6", "$7", "$8", "$9"],
    fields: [0, (o, self) => o.emit(["define", self, "lastIndex", prim(o, "num")])],
    ctor: [2, (o, _self, [pattern, flags]) => regexpArgs(o, pattern, flags)],
    getters: [
      ...["dotAll", "global", "hasIndices", "ignoreCase", "multiline", "sticky", "unicode", "unicodeSets"].map((k): [string, LibraryFunction] => [k, gives("bool")]),
      ["flags", gives("str")], ["source", gives("str")],
    ],
    methods: [
      [["exec"], [1, (o, self, [text], d) => { o.emit(["coerce", text!]); o.emit(["coerce", read(o, self, "lastIndex")]); o.emit(["set", self, "lastIndex", prim(o, "num")]); o.emit(["outside", d]); }]],
      [["test"], [1, (o, self, [text], d) => { o.emit(["callm", o.temp(), self, "exec", [text!]]); o.emit(["prim", d, "bool"]); }]],
      [["toString"], [0, (o, self, _args, d) => { coerce(o, [read(o, self, "source"), read(o, self, "flags")]); o.emit(["prim", d, "str"]); }]],
      [["compile"], [2, (o, self, [pattern, flags], d) => { regexpArgs(o, pattern, flags); o.emit(["set", self, "lastIndex", prim(o, "num")]); o.emit(["copy", d, self]); }]],
    ] }],
  ["DataView", { outside: true, ctor: [3, (o, _self, [_buf, offset, length]) => coerce(o, [offset, length])],
    getters: [["buffer", [0, (o, _self, _args, d) => o.emit(["outside", d])]], ["byteLength", gives("num")], ["byteOffset", gives("num")]],
    methods: [
      ...["getInt8", "getUint8", "getInt16", "getUint16", "getInt32", "getUint32", "getFloat16", "getFloat32", "getFloat64"].map((k): LibraryClass["methods"][number] =>
        [[k], [1, (o, _self, [offset], d) => { o.emit(["coerce", offset!]); o.emit(["prim", d, "num"]); }]]),
      ...["getBigInt64", "getBigUint64"].map((k): LibraryClass["methods"][number] =>
        [[k], [1, (o, _self, [offset], d) => { o.emit(["coerce", offset!]); o.emit(["prim", d, "other"]); }]]),
      ...["setInt8", "setUint8", "setInt16", "setUint16", "setInt32", "setUint32", "setFloat16", "setFloat32", "setFloat64", "setBigInt64", "setBigUint64"].map((k): LibraryClass["methods"][number] =>
        [[k], [2, (o, _self, [offset, value], d) => { coerce(o, [offset, value]); o.emit(["undef", d]); }]]),
    ] }],
  ["Blob", { outside: true, ctor: [2, (o, _self, [parts, opts]) => blobParts(o, parts, opts)],
    getters: [["type", gives("str")], ["size", gives("num")]],
    methods: [
      [["slice"], [3, (o, _self, args, d) => { coerce(o, args); o.emit(["new", d, o.classOf("Blob"), []]); }]],
      [["arrayBuffer"], [0, (o, _self, _args, d) => promiseOf(o, onlyOutside(o), d)]],
      [["text"], [0, (o, _self, _args, d) => promiseOf(o, prim(o, "str"), d)]],
      [["bytes"], [0, (o, _self, _args, d) => { const ns = o.temp(); o.emit(["nums", ns]); promiseOf(o, ns, d); }]],
      [["stream"], [0, (o, _self, _args, d) => o.emit(["copy", d, onlyOutside(o)])]],
    ] }],
  ["File", { above: "Blob", outside: true,
    ctor: [3, (o, _self, [bits, name, opts]) => { blobParts(o, bits, opts, true); if (name !== undefined) o.emit(["coerce", name]); }],
    getters: [["name", gives("str")], ["lastModified", gives("num")]],
    methods: [] }],
  ["Headers", { outside: true, ctor: [1, (o, _self, [init]) => headersInit(o, init!)],
    methods: [
      [["append"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["undef", d]); }]],
      [["delete"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["undef", d]); }]],
      [["get"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["prim", d, "str"]); o.emit(["undef", d]); }]],
      [["has"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["prim", d, "bool"]); }]],
      [["set"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["undef", d]); }]],
      [["getSetCookie"], [0, (o, _self, _args, d) => o.emit(["copy", d, listOf(o, prim(o, "str"))])]],
      [["keys"], each((o) => prim(o, "str"))],
      [["values"], each((o) => prim(o, "str"))],
      [["entries", ITERATOR], each((o) => pair(o, prim(o, "str"), prim(o, "str")))],
      [["forEach"], [2, (o, self, [f, t], d) => { o.emit(["call", o.temp(), f!, t!, [prim(o, "str"), prim(o, "str"), self]]); o.emit(["undef", d]); }]],
    ] }],
  ["FormData", { outside: true,
    methods: [
      [["append"], formPut],
      [["delete"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["undef", d]); }]],
      [["get"], [1, (o, self, [name], d) => { o.emit(["coerce", name!]); o.emit(["get", d, self, VALUES]); }]],
      [["getAll"], [1, (o, self, [name], d) => { o.emit(["coerce", name!]); o.emit(["copy", d, listOf(o, formValues(o, self))]); }]],
      [["has"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["prim", d, "bool"]); }]],
      [["set"], formPut],
      [["keys"], each((o) => prim(o, "str"))],
      [["values"], each(formValues)],
      [["entries", ITERATOR], each((o, self) => pair(o, prim(o, "str"), formValues(o, self)))],
      [["forEach"], [2, (o, self, [f, t], d) => { o.emit(["call", o.temp(), f!, t!, [formValues(o, self), prim(o, "str"), self]]); o.emit(["undef", d]); }]],
    ] }],
  ["URLSearchParams", { outside: true, getters: sized, ctor: [1, (o, _self, [init]) => headersInit(o, init!)],
    methods: [
      [["append"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["undef", d]); }]],
      [["delete"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["undef", d]); }]],
      [["get"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["prim", d, "str"]); o.emit(["undef", d]); }]],
      [["getAll"], [1, (o, _self, [name], d) => { o.emit(["coerce", name!]); o.emit(["copy", d, listOf(o, prim(o, "str"))]); }]],
      [["has"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["prim", d, "bool"]); }]],
      [["set"], [2, (o, _self, [name, value], d) => { coerce(o, [name, value]); o.emit(["undef", d]); }]],
      [["sort"], nothing],
      [["entries", ITERATOR], each((o) => pair(o, prim(o, "str"), prim(o, "str")))],
      [["forEach"], [2, (o, self, [f, t], d) => {
        const notFn = o.temp();
        o.emit(["assume", notFn, f!, ["typeof", "function"], false]);
        show(o, [notFn]);
        o.emit(["call", o.temp(), f!, t!, [prim(o, "str"), prim(o, "str"), self]]);
        o.emit(["undef", d]);
      }]],
      [["keys"], each((o) => prim(o, "str"))],
      [["values"], each((o) => prim(o, "str"))],
      [["toString"], gives("str")],
    ] }],
  ["Response", { outside: true, statics: ["error", "json", "redirect"],
    ctor: [2, (o, _self, [body, init]) => { bodyInit(o, body!); responseInit(o, init!); }],
    getters: [
      ["type", gives("str")], ["url", gives("str")], ["redirected", gives("bool")],
      ["status", gives("num")], ["ok", gives("bool")], ["statusText", gives("str")],
      ["headers", [0, (o, _self, _args, d) => o.emit(["new", d, o.classOf("Headers"), []])]],
      ["body", [0, (o, _self, _args, d) => { o.emit(["outside", d]); o.emit(["undef", d]); }]],
      ["bodyUsed", gives("bool")],
    ],
    methods: [[["clone"], [0, (o, _self, _args, d) => o.emit(["new", d, o.classOf("Response"), []])]], ...bodyMethods] }],
  ["Request", { outside: true,
    ctor: [2, (o, _self, [input, init]) => {
      const nonReq = o.temp();
      o.emit(["assume", nonReq, input!, ["inst", o.classOf("Request")], false]);
      o.emit(["coerce", nonReq]);
      requestInit(o, init!);
    }],
    getters: [
      ["method", gives("str")], ["url", gives("str")],
      ["headers", [0, (o, _self, _args, d) => o.emit(["new", d, o.classOf("Headers"), []])]],
      ["destination", gives("str")], ["referrer", gives("str")], ["referrerPolicy", gives("str")],
      ["mode", gives("str")], ["credentials", gives("str")], ["cache", gives("str")],
      ["redirect", gives("str")], ["integrity", gives("str")], ["keepalive", gives("bool")],
      ["isReloadNavigation", gives("bool")], ["isHistoryNavigation", gives("bool")],
      ["signal", [0, (o, _self, _args, d) => o.emit(["copy", d, onlyOutside(o)])]],
      ["body", [0, (o, _self, _args, d) => { o.emit(["outside", d]); o.emit(["undef", d]); }]],
      ["bodyUsed", gives("bool")], ["duplex", gives("str")], ["attribute", nothing],
    ],
    methods: [[["clone"], [0, (o, _self, _args, d) => o.emit(["new", d, o.classOf("Request"), []])]], ...bodyMethods] }],
  ["WeakMap", { ctor: keeps("set", entry), methods: mapped }],
  ["WeakSet", { ctor: keeps("add", (_o, x) => [x]), methods: held }],
  // (the executor runs at once, with the functions that settle the promise: they are made for it. Every promise is made
  //  so, and Node may hand any of them to a listener)
  [PROMISE, { outside: true, statics: ["resolve", "reject", "all", "allSettled", "race", "any", "withResolvers", "try"], ctor: [1, (o, self, [executor]) => {
    const resolve = o.temp(), reject = o.temp(), s: Settled = { p: self, resolve, reject };
    o.emit(["copy", o.promises(), self]);
    o.emit(["fn", resolve, o.code(1, (o, [v], d) => { settle(o, s, v!); o.emit(["undef", d]); })]);
    o.emit(["fn", reject, o.code(1, (o, [e], d) => { o.emit(["throw", e!]); o.emit(["undef", d]); })]);
    o.emit(["set", self, RESOLVE, resolve]);
    o.emit(["set", self, REJECT, reject]);
    calledLater(o, executor!, [resolve, reject]);
  }], methods: [
    [["then"], [2, (o, self, [f, g], d) => chained(o, self, f!, g!, d)]],
    [["catch"], [1, (o, self, [g], d) => chained(o, self, undef(o), g!, d)]],
    // (what the function gives is waited for, and then the value goes on)
    [["finally"], [1, (o, self, [f], d) => { const r = promised(o); awaited(o, calledLater(o, f!, [])); o.emit(["set", r.p, VALUES, read(o, self, VALUES)]); o.emit(["copy", d, r.p]); }]],
  ] }],
  // (its `constructor` is the library's `Iterator`, not the class here)
  [EACH, { fields: [0, (o, self) => { const c = o.temp(); o.emit(["outside", c]); o.emit(["set", self, "constructor", c]); }], methods: [
    [["next"], next], [[ITERATOR], itself],
    [["toArray"], [0, (o, self, _args, d) => { const r = made(o); o.emit(["putElem", r, steps(o, self)]); o.emit(["copy", d, r]); }]],
    [["take", "drop"], [1, (o, self, [n], d) => { o.emit(["coerce", n!]); through(o, steps(o, self), d, HELPER); }]],
    [["forEach"], asking(1, (o, _x, _r, d) => o.emit(["undef", d]))], [["some", "every"], asking(1, (o, _x, _r, d) => o.emit(["prim", d, "bool"]))],
    [["find"], asking(1, (o, x, _r, d) => o.emit(["copy", d, x]))], [["filter"], asking(1, (o, x, _r, d) => through(o, x, d, HELPER))],
    [["map"], asking(1, (o, _x, r, d) => through(o, r, d, HELPER))],
    // (what the callback gives may be iterated, or be an iterator and nothing else)
    [["flatMap"], asking(1, (o, _x, r, d) => through(o, copied(o, iterate(o, r), steps(o, r)), d, HELPER))],
    [["reduce"], [2, (o, self, [f, first], d) => {
      const x = steps(o, self), r = o.temp();
      o.emit(["copy", d, first!]); o.emit(["copy", d, x]);
      o.emit(["call", r, f!, undef(o), [d, x, prim(o, "num")]]);
      o.emit(["copy", d, r]);
    }]],
  ] }],
  [HELPER, { above: EACH, methods: [[["next"], next], [["return"], step(undef)]] }],
  // (what `return(v)` gives is v, or what a `finally` yields or returns, and a `finally` that yields leaves v to a later
  //  `next`; `throw(e)` throws it where the generator stands, and what has been thrown anywhere is what any `catch` gets)
  [GENERATOR, { above: EACH, methods: [
    [["next"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); resumed(o, self, d); }]],
    [["return"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); o.emit(["set", self, VALUES, v!]); resumed(o, self, d); }]],
    [["throw"], [1, (o, self, [e], d) => { o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); resumed(o, self, d); }]],
  ] }],
  // (`return(v)` waits for v first, and then hands it on where the generator stands, to a `yield*` too; its prototype's
  //  `[Symbol.asyncIterator]()` gives itself)
  [ASYNC_GENERATOR, { methods: [
    [["next"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); promisedStep(o, self, d); }]],
    [["return"], [1, (o, self, [v], d) => {
      const w = awaited(o, v!), object = o.temp(), thenable = o.temp(), why = o.temp(), told = o.temp();
      o.emit(["set", self, SENT, w]);
      o.emit(["set", self, VALUES, w]);
      // (only a thenable is rejected, with whatever may be thrown)
      for (const t of ["object", "function"]) o.emit(["assume", object, v!, ["typeof", t], true]);
      o.emit(["assume", thenable, object, ["has", "then"], true]);
      o.emit(["catch", why]);
      o.emit(["assume", told, why, ["there", thenable], true]);
      o.emit(["set", self, REJECTED, told]);
      promisedStep(o, self, d);
    }]],
    [["throw"], [1, (o, self, [e], d) => { o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); promisedStep(o, self, d); }]],
    [[ASYNC_ITERATOR], itself],
  ] }],
]);
