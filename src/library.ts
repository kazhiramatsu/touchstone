// What the language's own functions do with the values they are given, spelled in the type IR and written out at each
// call; and the library's classes, each written once as a class of the program is. Nothing here is trusted more than the
// lowering is: a wrong entry shows in the comparison with Node.
//
// A name that is missing here is not passed over: the lowering refuses it, or the kernel does. Only a method that one of the
// classes here lacks would be: to call it would throw, as it does where a class has none (tests/run.ts holds them to Node's).
import { ANEW, ARRAY_GETTERS, ARRAY_SETTERS, ASYNC_DISPOSE, ASYNC_ITERATOR, CUSTOM, DISPOSE, HAS_INSTANCE, ITERATOR, SPREADABLE, SYMBOLS, TO_PRIMITIVE, TO_STRING_TAG, type Args, type Instr, type PKind, type Ty } from "./ir.ts";
import { besides, endless, everyOf, everyone, inLists, isEvery, lacks, under, valueOf, ways, type Above, type Every, type Looked, type Written } from "./looks.ts";
import { namesElement, sharedNames, unmadeNames } from "./tables.ts";

/** Syntactic literal shape of a call argument, used for option objects whose fields determine return shapes (only inspected when literally written at the call site). */
export type LiteralVal =
  | { readonly kind: "omitted" | "nullish" | "unknown" }
  | { readonly kind: "bool"; readonly value: boolean }
  | { readonly kind: "str"; readonly value: string }
  | { readonly kind: "num"; readonly value: number }
  | { readonly kind: "arr"; readonly elements: readonly LiteralVal[] }
  | { readonly kind: "obj"; readonly props: ReadonlyMap<string, LiteralVal> };

/** Where a library call is being written: new places, and instructions into the calling function. */
export interface Out {
  temp(): number;
  /** The library asks whatever it is given for a method by this name. */
  looksFor(k: string): void;
  /** The names with which an object out of JSON is made that has something else under k than this, which the program looks for there. */
  apartBy(k: string, not: readonly (Written | Every)[]): string[];
  /** Of what the lists out of JSON hold all, and what of that the function may say yes to. */
  everyOf(every: Every): { all: number; good: number };
  /** Emits what a text of JSON says. */
  fromJson(emit: () => void): void;
  /** The names with which each thing in there is made. */
  readonly bornOfJson: readonly string[];
  shape(keys: readonly string[]): number;
  internTy(ty: Ty): number;
  literalArg(idx: number): LiteralVal;
  /** Is that a primitive in any case, as a text that is written out or what `typeof` gives? */
  primitive(v: number): boolean;
  /** The names that the type of this argument tells of. */
  told(idx: number): readonly string[];
  /** What the argument there has is put into an object. */
  puts(to: number, from: number, idx: number): void;
  /** The names under which an object of a literal's may have an accessor, if they are known. */
  readonly loose: readonly string[] | undefined;
  /** What the program looks for in what this call gives, or in what each call of a method by this name gives (src/looks.ts). */
  looked(k?: string): readonly Looked[];
  /** The type of this argument, and where that stands which callers can hand over by it, if a clone of such a thing is one as well: it tells of nothing but data. */
  data(idx: number): { all: number; slot: number } | undefined;
  /** Is there something that may have the name and not list it? */
  unlisted(k: string): boolean;
  /** How many elements from the beginning on the type of this argument tells apart. */
  front(idx: number): number;
  /** Of the element `x` what the function says yes to that the array's method is handed. */
  lets(x: number): number;
  /** There may be a hole in what stands there, which is a list. */
  holes(q: number): void;
  /** Something stands there if what this calls may make the array shorter meanwhile, or take the bytes away in which these numbers stand. */
  cut(a: number): number;
  /** Is it called for an array which is asked for nothing but to `fill` all of it? */
  filled(): boolean;
  /** What the list hands over to the function that is the argument there. */
  applied(idx: number, from: number): Args;
  /** Does the descriptor that is written there leave what stands under the name as it is? */
  leaves(idx: number, k: string): boolean;
  /** Shared module-level `ArrayBuffer` standing for Node's `Buffer` slab pool. */
  poolBuffer(): number;
  emit(i: Instr): void;
  /** The place of one of `libraryClasses` (optionally gated on `gate` being inhabited). */
  classOf(name: string, gate?: number): number;
  /** Does the program name the class anywhere? (There are no instances of one that it does not name.) */
  names(name: string): boolean;
  /** Has one of the program's classes a static `name`, in the place of the one that every function has? */
  readonly named: boolean;
  /** The names under which the program has an accessor somewhere. */
  readonly accessors: { has(k: string): boolean; readonly size: number };
  /** And under which of them something may have a setter. */
  readonly settable: { readonly size: number };
  /** The library's symbols that the program names, by their names here. */
  readonly symbols: ReadonlySet<string>;
  /** The names under which the program deletes something, undefined among them where one is worked out. */
  readonly deleted: { has(k: string | undefined): boolean };
  /** Does it name `bind`? */
  readonly binds: boolean;
  /** And by its types that of a function? */
  readonly bindsOne: boolean;
  /** Was the program seen to give something an accessor by a descriptor under a name that is worked out? */
  readonly describes: boolean;
  /** Does it define anything by a descriptor? (Only so does a method of a class come to be listed.) */
  readonly redefines: boolean;
  /** Is this `Object.create(above, Object.getOwnPropertyDescriptors(from))`? And the names under which something has an accessor of its own. */
  copied(): { from: number; names: readonly string[] } | undefined;
  /** Those of the names that no text spells which is made as the program runs under which it may store something: it has them
   *  written out, or out of a list. */
  readonly unmade: ReadonlySet<string>;
  /** Does it make proxies? */
  readonly proxies: boolean;
  /** Does it put anything on what every object of a kind inherits from? */
  readonly common: boolean;
  /** Is it asked what holds where whoever calls the module keeps to its types? */
  readonly called: boolean;
  /** Where stands what says whether something is an instance, if the program puts that somewhere without naming the symbol. */
  saying(): number | undefined;
  /** Is there code that nobody knows? What comes from outside need not be the library's then. */
  readonly strangers: boolean;
  /** Has every descriptor that the program defines the length of anything with a `value`, as one can see? */
  readonly sized: boolean;
  /** Does the program give an array something in place of what every array has (`Meant.owns`)? */
  readonly owns: boolean;
  /** The value that was read under the name, with what the program has put on it by another name for it (`Meant.puts`). */
  alsoPut(v: number, k: string | undefined): number;
  /** Something from outside as such: nothing that has gone there. */
  nobodys(): number;
  /** Something of such code. */
  stranger(): number;
  /** Where stands what such code has made with `new`, if there is any: of the program's classes, or of its own below them. */
  readonly madeThere: number | undefined;
  /** `new` of the class at `f` gives what its constructor has returned as well. */
  instead(d: number, f: number): void;
  /** It makes something for another than the constructor that it calls. */
  madeFor(by: number): void;
  /** It is called when all that runs now is over, and not before: by a timer, by what waits for a promise, by what the library tells of an event. */
  waits(call: Instr): void;
  /** The library keeps it where the program can find it again (`Program.kept`). */
  keep(v: number): void;
  /** A function that the library makes as it runs, for `fn`: it sees the places of the code that makes it, as a closure
   *  does. */
  code(params: number, body: (o: Out, args: number[], d: number, self: number) => void, asks?: true): number;
  /** The proxies of the program's among what stands there, and all else: only where they are followed (src/proxies.ts). Who asks for this does with
   *  them what the language does, and so does what is written with `asks`. All else that the library does with one has no rule. */
  readonly follows: boolean;
  apart(v: number): { proxies: number; others: number; behind: number } | undefined;
  /** Does the program make anything the prototype of something? That is done with what stands at the place `by`: without it the
   *  object is left with none. */
  readonly relinks: boolean;
  relink(to: number, by?: number): void;
  /** Notes that user code read an object's prototype (`Object.getPrototypeOf`, `Reflect.getPrototypeOf`, or `__proto__`). */
  userProto(): void;
  /** Reads a class's `.prototype` solely for read-only inspection (`console.log` / `util.inspect`), without exposing it to user code. */
  inspectProto(cls: number): number;
  /** Who asks a proxy gets this from the program. */
  given(v: number): void;
  /** The object that has just been made inherits from what stands at `from`. */
  under(made: number, from: number): void;
  /** What stands at `by`, an accessor, comes to stand on what stands at `to`: where that is one of the library's things, the library
   *  may find it there. */
  gives(by: number, to: number): void;
  /** The place, at the top of the module, of every promise that is made. */
  promises(): number;
  /** A place that gets what of the value is an instance of a class of the library's: written when all of those are known. */
  theirs(v: number): number;
  /** Node shows these: what they have under a symbol of its own is asked for as well (`shownByItself`), when it is known where
   *  the program may have put something under one. */
  shown(vs: readonly number[], stand?: number): void;
}

/** The names of what the library has for functions, be it in its modules, in its classes or for what it makes. */
export const isTheirName = (k: string): boolean => THEIR_NAMES.has(k);
export const read = (o: Out, of: number, k: string): number => { const d = o.temp(); o.emit(["get", d, of, k]); return d; };
/** What the library keeps under one of its names. As a property it is undefined until something is stored there: here only what has been
 *  stored counts, and of undefined a mark beside it says that (the lowering writes it, wherever something is stored). */
export const slot = (o: Out, of: number, k: string): number => {
  const d = o.temp(), out = o.temp(), any = o.temp(), mark = o.temp(), there = o.temp();
  o.emit(["own", any, of, k]);
  o.emit(["assume", d, any, ["typeof", "undefined"], false]);
  o.emit(["own", mark, of, k + STORED]);
  o.emit(["assume", there, mark, ["typeof", "undefined"], false]);
  o.emit(["assume", d, undef(o), ["there", there], true]);
  o.emit(["assume", out, of, ["made", "outside"], true]);
  o.emit(["assume", d, foreign(o), ["there", out], true]);
  return d;
};
export const foreign = (o: Out): number => { const d = o.temp(); o.emit(["outside", d]); return d; };
/** What of it has come from outside, and is not one of the library's own things. */
function fromOutside(o: Out, v: number): number {
  const all = o.temp(), d = o.temp();
  o.emit(["assume", all, v, ["made", "outside"], true]);
  o.emit(["assume", d, all, ["made", "shared"], false]);
  return d;
}
export const copied = (o: Out, ...vs: number[]): number => { const d = o.temp(); for (const v of vs) o.emit(["copy", d, v]); return d; };

/** What is done with an iterator or with what its `next()` gives, where the program's types say what it is. */
export type Asked = (q: number, what: "iterator" | "result") => number;
/** A generator whose `yield*` goes through an iterator: it hands on what it is handed, to `next`, `return` and `throw`, and
 *  gives on what they give. (An async generator gives on what they give, and not as it is: it has no `generator` here.) */
export interface Through { generator?: number; sent: number; returned?: number; thrown?: number }
const handedOn = (t: Through): [string, number][] => [["return", t.returned ?? t.sent], ["throw", t.thrown ?? t.sent]];
/** What the iterator gives one by one; of a `yield*` also what it gives as it ends. */
export function ends(o: Out, it: number, asked: Asked = (q) => q, through?: Through, waited?: true): { each: number; last: number } {
  const r = o.temp();
  o.emit(["callm", r, it, "next", through === undefined ? [] : [through.sent]]);
  if (through === undefined) {                                                         // (where it is left before its end)
    const done = o.temp();
    o.emit(["callm", done, it, "return", []]);
    // (`for await` wraps an iterator that is not async: the wrapper reads what `return` gives, and waits for its value)
    if (waited) { const s = asked(done, "result"); read(o, s, "done"); awaited(o, read(o, s, "value")); }
  } else {
    for (const [m, v] of handedOn(through)) o.emit(["callm", r, it, m, [v]]);
    if (through.generator !== undefined) o.emit(["set", through.generator, PASSED, r]);
  }
  const s = asked(r, "result");
  read(o, s, "done");                                     // (which a getter may give)
  const active = o.temp(), ended = o.temp();
  o.emit(["assume", active, s, ["prop", "done", ["truthy"]], false]);
  if (through !== undefined) o.emit(["assume", ended, s, ["prop", "done", ["truthy"]], true]);
  return { each: read(o, active, "value"), last: through === undefined ? ended : read(o, ended, "value") };
}
const steps = (o: Out, it: number, asked?: Asked): number => ends(o, it, asked).each;
/** What an object's own iterator gives one by one, what it gives as it ends, and what is called for it. (A class can have one too.) */
export function delegated(o: Out, e: number, asked: Asked = (q) => q, through?: Through, waited?: true): { each: number; last: number } {
  const object = o.temp(), other = o.temp(), own = o.temp(), it = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, e, ["typeof", t], true]);
  o.emit(["assume", other, object, ["arr"], false]);
  o.emit(["assume", own, other, ["made", "numbers"], false]);
  o.emit(["callm", it, own, ITERATOR, []]);
  const all = ends(o, asked(it, "iterator"), asked, through, waited);
  if (through !== undefined) noneAtEnd(o, e, all.last);
  return all;
}
/** An array, a string and an array of numbers give undefined as they end. (Of a caller's thing that may be an array the type says what its
 *  iterator gives then, if it says that it has one; nothing else would tell the two apart.) */
function noneAtEnd(o: Out, e: number, last: number): void {
  const arrays = o.temp(), typed = o.temp(), such = o.temp(), none = o.temp();
  o.emit(["assume", arrays, e, ["arr"], true]);
  o.emit(["assume", such, arrays, ["made", "typed"], false]);
  o.emit(["assume", typed, arrays, ["made", "typed"], true]);
  o.emit(["assume", such, read(o, typed, ITERATOR), ["made", "typed"], false]);
  o.emit(["assume", such, e, ["typeof", "string"], true]);
  o.emit(["assume", such, e, ["made", "numbers"], true]);
  o.emit(["undef", none]);
  o.emit(["assume", last, none, ["there", such], true]);
}
export const byIterator = (o: Out, e: number, asked?: Asked): number => delegated(o, e, asked).each;
/** Whatever `for..of` gives one by one: an array, a string and what comes from outside are the library's affair. */
export function iterate(o: Out, e: number, asked?: Asked): number {
  const x = byIterator(o, e, asked);
  o.emit(["elem", x, ofLists(o, e)]);
  return x;
}
/** What of it the library goes through by itself. (What callers hand over and is no array has an iterator, which is called for it.) */
export function ofLists(o: Out, e: number): number {
  const all = o.temp(), theirs = o.temp();
  o.emit(["assume", all, e, ["made", "typed"], false]);
  o.emit(["assume", theirs, e, ["made", "typed"], true]);
  o.emit(["assume", all, theirs, ["arr"], true]);
  return all;
}

/** What `for await` goes through, and an async generator's `yield*`: of an object's own async iterator each result is
 *  waited for, and its value is what it is; of what has none, its iterator's values are waited for, one by one. What comes
 *  from outside gives what comes from outside, as by its iterator. */
export function awaitedEach(o: Out, e: number, asked: { async?: Asked; sync?: Asked }, through?: Through): { each: number; last: number } {
  const object = o.temp(), other = o.temp(), own = o.temp(), mine = o.temp(), it = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, e, ["typeof", t], true]);
  o.emit(["assume", other, object, ["arr"], false]);
  o.emit(["assume", own, other, ["made", "numbers"], false]);
  // (whether a caller's thing has one its type says, and what that gives)
  o.looksFor(ASYNC_ITERATOR);
  const typed = o.temp(), others = o.temp();
  o.emit(["assume", mine, own, ["made", "outside"], false]);
  o.emit(["assume", typed, own, ["made", "typed"], true]);
  o.emit(["assume", mine, typed, ["prop", ASYNC_ITERATOR, ["typeof", "function"]], true]);
  o.emit(["assume", others, e, ["made", "typed"], false]);
  o.emit(["assume", others, typed, ["prop", ASYNC_ITERATOR, ["typeof", "function"]], false]);
  o.emit(["callm", it, mine, ASYNC_ITERATOR, []]);
  const { each: x, last: end } = asyncEnds(o, asked.async?.(it, "iterator") ?? it, asked.async, through);
  const { each: y, last } = delegated(o, others, asked.sync, through, true);
  o.emit(["elem", y, ofLists(o, others)]);
  o.emit(["copy", x, awaited(o, y)]);
  if (through !== undefined) o.emit(["copy", end, awaited(o, last)]);
  return { each: x, last: end };
}
/** What an async iterator gives, once that has been waited for. */
export function asyncEnds(o: Out, its: number, asked: Asked = (q) => q, through?: Through): { each: number; last: number } {
  const r = o.temp(), x = o.temp(), end = o.temp();
  o.emit(["callm", r, its, "next", through === undefined ? [] : [through.sent]]);
  // (where it is left before its end, what `return` gives is waited for as well)
  if (through === undefined) { const done = o.temp(); o.emit(["callm", done, its, "return", []]); awaited(o, done); }
  else for (const [m, v] of handedOn(through)) o.emit(["callm", r, its, m, [v]]);
  const s = asked(awaited(o, r), "result");
  read(o, s, "done");                                     // (which a getter may give)
  const active = o.temp(), ended = o.temp();
  o.emit(["assume", active, s, ["prop", "done", ["truthy"]], false]);
  o.emit(["copy", x, read(o, active, "value")]);
  if (through !== undefined) { o.emit(["assume", ended, s, ["prop", "done", ["truthy"]], true]); o.emit(["copy", end, read(o, ended, "value")]); }
  return { each: x, last: end };
}

/** `using x = v`: when the block is left, by whatever way, the object's own method is called for it. (Of undefined and null nothing
 *  is asked, and any other primitive throws.) `await using` asks for the one that gives a promise first, and waits for what that gives. What is
 *  thrown there while something else is being thrown comes with that in a SuppressedError. */
export function disposed(o: Out, v: number, waits: boolean): void {
  const thing = objectsOf(o, v), r = o.temp();
  if (waits) { o.emit(["callm", r, thing, ASYNC_DISPOSE, []]); awaited(o, r); }
  o.emit(["callm", o.temp(), thing, DISPOSE, []]);
  suppressing(o);
}
/** What is thrown while something else is being thrown comes with that in an error of its own. */
function suppressing(o: Out): void {
  const e = o.temp(), why = o.temp();
  o.emit(["catch", why]);
  o.emit(["new", e, o.classOf("SuppressedError"), [why, why, undef(o)]]);
  o.emit(["throw", e]);
}
/** What a stack of things to be disposed of keeps under LATER: a function for each of them. They are called for it one by one, the last first,
 *  and go over to another stack with `move`. `waits`: it asks for the method that gives a promise first, and waits for what each gives. */
export const STACKS = ["DisposableStack", "AsyncDisposableStack"];
const LATER = "\ue001later";
function stackOf(name: string, waits: boolean): [string, LibraryClass] {
  const keeps = (o: Out, self: number, f: number): void => o.emit(["set", self, LATER, f]), code = (o: Out, body: (o: Out, d: number) => void): number => { const f = o.temp(); o.emit(["fn", f, o.code(0, (o, _args, d) => body(o, d))]); return f; };
  return [name, { tagged: true, getters: [["disposed", gives("bool")]], methods: [
    // (undefined and null are given back and not kept. What has no such method throws, now and not later: so it is read here)
    [["use"], [1, (o, self, [v], d) => {
      const thing = objectsOf(o, v!);
      for (const k of waits ? [ASYNC_DISPOSE, DISPOSE] : [DISPOSE]) { read(o, thing, k); keeps(o, self, where(o, code(o, (o, r) => { const x = o.temp(); o.emit(["callm", x, thing, k, []]); if (k === ASYNC_DISPOSE) o.emit(["copy", r, x]); else o.emit(["undef", r]); }), thing)); }
      o.emit(["copy", d, v!]);
    }]],
    [["adopt"], [2, (o, self, [v, f], d) => { keeps(o, self, code(o, (o, r) => o.emit(["copy", r, calledBy(o, f!, [v!])]))); o.emit(["copy", d, v!]); }]],
    [["defer"], [1, (o, self, [f], d) => { keeps(o, self, f!); o.emit(["undef", d]); }]],
    [["move"], [0, (o, self, _args, d) => { o.emit(["new", d, o.classOf(name), []]); keeps(o, d, slot(o, self, LATER)); }]],
    [waits ? ["disposeAsync", ASYNC_DISPOSE] : ["dispose", DISPOSE], [0, (o, self, _args, d) => {
      const r = calledBy(o, slot(o, self, LATER), []);
      if (waits) { awaited(o, r); const p = promised(o); o.emit(["set", p.p, VALUES, undef(o)]); o.emit(["copy", d, p.p]); } else o.emit(["undef", d]);
      suppressing(o);
    }]],
  ] }];
}

/** `x instanceof e`: what `e` has for `[Symbol.hasInstance]`, itself or above it, is called for it with the value. (What every
 *  function has from the library asks nobody. One that `bind` has made asks the function that it was made of.) */
export function instance(o: Out, x: number, e: number): void {
  if (o.strangers) o.emit(["lib", o.temp(), [where(o, x, fromOutside(o, e))]]);
  const says = o.saying();
  if (says !== undefined) { x = where(o, x, says); e = where(o, e, says); } else if (!o.symbols.has(HAS_INSTANCE)) return;
  // (the library's own have but what every function has, and what has come from outside has been handed the value. Of the rest
  //  code from there may have put something on each, but on none of the library's classes)
  const own = o.temp();
  o.emit(["assume", own, e, ["made", o.strangers ? "outside" : "shared"], false]);
  for (const theirs of o.madeThere !== undefined ? [false, true] : [undefined]) {
    const it = theirs === undefined ? own : o.temp(), all = o.temp(), up = o.temp(), f = o.temp(), g = o.temp();
    if (theirs !== undefined) o.emit(["assume", it, own, ["made", "library"], theirs]);
    o.emit(["copy", all, it]);
    o.emit(["protoOf", up, all]);
    o.emit(["assume", all, up, ["made", "shared"], false]);
    o.emit(["own", f, all, HAS_INSTANCE]);
    o.emit(["accessor", g, all, HAS_INSTANCE, true]);
    o.emit(["call", f, g, it, []]);
    o.emit(["call", o.temp(), f, it, [x]]);
  }
  if (!o.binds) return;
  const fn = o.temp();
  o.emit(["assume", fn, e, ["made", "function"], true]);
  refusedWhere(o, fn, "`instanceof` with a function, which `bind` may have made");
}

/** What Node asks an object that it prints for (it might be a URL), and besides that one that nobody catches. An accessor can
 *  have the name. Of an error it asks for its texts, and for what it shows with it. (tests/run.ts holds this to Node's.) */
export const PRINTED = ["href"], UNCAUGHT = ["name", "stack", "message"], OF_AN_ERROR = ["cause", "errors"];
/** What a pattern is asked for its flags by, and what the class keeps of the last match. */
export const FLAGS = ["hasIndices", "global", "ignoreCase", "multiline", "dotAll", "unicode", "unicodeSets", "sticky"];
const LEGACY = ["input", "$_", "lastMatch", "$&", "lastParen", "$+", "leftContext", "$`", "rightContext", "$'", ...Array.from({ length: 9 }, (_, i) => `$${i + 1}`)];
/** What can be stored in a URL: each becomes a text. */
export const URL_PARTS = ["href", "protocol", "username", "password", "host", "hostname", "port", "pathname", "search", "hash"];
/** What a request says of itself as a text, and what as a truth value; and so a response, whose status is a number. */
const REQUEST_TEXTS = ["method", "url", "destination", "referrer", "referrerPolicy", "mode", "credentials", "cache", "redirect", "integrity", "duplex"], REQUEST_BOOLS = ["bodyUsed", "keepalive", "isReloadNavigation", "isHistoryNavigation"];
const RESPONSE_TEXTS = ["statusText", "type", "url"], RESPONSE_BOOLS = ["ok", "redirected", "bodyUsed"];
/** The library's classes for what goes over the net. */
export const OF_THE_WEB = ["Headers", "Request", "Response", "Blob", "File", "FormData", "AbortController", "AbortSignal"];
/** What Node shows of an object of these classes besides what it has itself. */
export const SHOWN: [string, string[]][] = [["DataView", ["byteLength", "byteOffset", "buffer"]], ["ArrayBuffer", ["byteLength"]], ["SharedArrayBuffer", ["byteLength"]], ["RegExp", ["source", "flags"]], ["TextEncoder", ["encoding"]], ["TextDecoder", ["encoding", "fatal", "ignoreBOM"]], ["URL", [...URL_PARTS, "origin", "searchParams"]],
  ["Request", ["method", "url", "headers", "destination", "referrer", "referrerPolicy", "mode", "credentials", "cache", "redirect", "integrity", "keepalive", "isReloadNavigation", "isHistoryNavigation", "signal"]],
  ["Response", ["status", "statusText", "headers", "body", "bodyUsed", "ok", "redirected", "type", "url"]], ["Blob", ["size", "type"]], ["File", ["size", "type"]],
  ["AbortController", ["signal"]], ["AbortSignal", ["aborted"]]];
/** Node shows what it prints with all that can be reached from there, and asks each `Map` and `Set` in it for its size and
 *  its elements: what that runs a class that extends them can have written itself. It also asks the class of each object for
 *  its name, which may be the program's. `hidden`: it shows what stands on the prototypes too. */
export function show(o: Out, vs: number[], hidden = false): void {
  const kinds = ["Map", "Set"].filter((k) => o.names(k)), asked = PRINTED.filter((k) => o.accessors.has(k)), errors = ERRORS.some((k) => o.names(k));
  const views = SHOWN.filter(([c]) => o.names(c)), tagged = o.accessors.has(TO_STRING_TAG), instances = o.symbols.has(HAS_INSTANCE);
  if (!vs.length) return;
  const says = o.saying();
  // (what may say there of anything that it is an instance is asked by code from outside)
  if (says !== undefined) o.emit(["lib", o.temp(), [where(o, copied(o, ...vs), says)]]);
  const stand = o.follows ? o.temp() : undefined;
  vs = vs.map((v) => unwrapped(o, v, stand));
  if (!(kinds.length || o.named || asked.length || errors || views.length || tagged || instances)) { o.shown(vs, stand); return; }
  const all = copied(o, ...vs), up = hidden || o.relinks || o.named || instances ? chain(o, all) : all;
  allWithin(o, all, stand);
  o.shown([all], stand);
  // (a class is shown with its `prototype` then, that with its `constructor`, and both are looked at as everything else is. What
  //  inherits from the class itself is shown with that `prototype` too)
  if (hidden) {
    const protos = o.temp();
    o.emit(["assume", protos, all, ["made", "prototype"], true]);
    for (const v of [prototypes(o, copied(o, all, up)), read(o, protos, "constructor")]) o.emit(["copy", all, v]);
    // (what the library's own prototypes have it does not show, and there is nothing of the program's where that has put nothing there)
    const theirs = o.common ? up : o.temp();
    if (theirs !== up) o.emit(["assume", theirs, up, ["made", "shared"], false]);
    o.emit(["values", all, theirs]);
  }
  if (o.relinks) o.emit(["copy", all, unnamed(o, up)]);
  for (const k of asked) o.emit(["coerce", read(o, all, k)]);
  if (tagged) read(o, all, TO_STRING_TAG);
  const makers = instances ? whose(o, all, up) : undefined;
  // (Node shows these too, even where a class below has something else there. For a coder it makes an object that holds them, and
  //  asks whose instance that is)
  for (const [c, ks] of views) {
    const v = o.temp(), it = o.temp(), made = c !== "DataView" && c !== "ArrayBuffer" && c !== "SharedArrayBuffer" && c !== "RegExp" ? makers : undefined;
    o.emit(["assume", v, all, ["inst", o.classOf(c)], true]);
    if (made !== undefined) o.emit(["obj", it]);
    for (const k of ks) { const x = read(o, v, k); o.emit(["copy", all, x]); if (made !== undefined) o.emit(["define", it, k, x]); }
    if (made !== undefined) instance(o, it, made);
  }
  if (errors) {
    const e = o.temp();
    o.emit(["assume", e, all, ["inst", o.classOf("Error")], true]);
    // (its name and its message are asked for their texts, and how long they are: also those of what only inherits from an
    //  error, as a prototype does. Where the stack is no text it is shown as well)
    for (const k of ["name", "message"]) {
      const text = read(o, e, k);
      o.emit(["coerce", text]);
      o.emit(["coerce", read(o, text, "length")]);
    }
    for (const k of ["stack", ...OF_AN_ERROR]) o.emit(["copy", all, read(o, e, k)]);
  }
  // (the class that shows is the first on the way up whose name is not "", and a class is shown with the one above it: each may
  //  be asked itself)
  if (o.named) {
    const each = copied(o, all, up), c = read(o, each, "constructor"), name = read(o, c, "name");
    o.emit(["assume", c, each, ["typeof", "function"], true]);
    o.emit(["coerce", name]);
    // (that of a function is shown where it is no text)
    o.emit(["copy", all, name]);
  }
  if (!kinds.length) return;
  const m = o.temp();
  for (const k of kinds) o.emit(["assume", m, all, ["inst", o.classOf(k)], true]);
  o.emit(["coerce", read(o, m, "size")]);
  // (of what a `Map` gives it takes the key and the value, be it by an accessor)
  const own = o.called ? o.temp() : m, x = iterate(o, own);
  // (one that whoever calls the module has made has in it what they have got hold of, and does with it what they may do anyway)
  if (own !== m) { o.emit(["assume", own, m, ["made", "outside"], false]); o.emit(["copy", x, read(o, m, "0")]); }
  for (const v of [x, read(o, x, "0"), read(o, x, "1")]) o.emit(["copy", all, v]);
}

/** Whose instance each of these is Node asks each `constructor` on the way up (`up`), which may be a function of the program's: these.
 *  `Object` says that everything is one of its own which inherits from what it has, and the rest is `unnamed`, whose prototypes it asks
 *  as well. The library's own things are none of the program's. */
function whose(o: Out, all: number, up: number): number {
  const of = o.temp(), makers = o.temp();
  o.emit(["assume", of, all, ["made", "shared"], false]);
  o.emit(["assume", makers, read(o, copied(o, all, up), "constructor"), ["typeof", "function"], true]);
  instance(o, of, makers);
  return makers;
}

/** Node shows of a proxy what that stands for, and does not ask its handler: that stands here instead, and is noted in `stand`. (Whether the proxy
 *  still stands for anything it asks of `target[0]`.) */
function unwrapped(o: Out, v: number, stand: number | undefined): number {
  const a = o.apart(v);
  if (!a || stand === undefined) return v;
  o.emit(["copy", stand, a.behind]);
  read(o, a.behind, "0");
  return copied(o, a.others, a.behind);
}
/** With these comes all that can be reached from there. */
function allWithin(o: Out, all: number, stand: number | undefined): void {
  const x = stand === undefined ? all : o.temp();
  o.emit(["values", x, all]);
  // (a promise that has been rejected is shown with why)
  if (o.names(PROMISE)) {
    const p = o.temp(), why = o.temp();
    o.emit(["assume", p, all, ["inst", o.classOf(PROMISE)], true]);
    o.emit(["catch", why]);
    o.emit(["copy", x, where(o, why, p)]);
  }
  if (x !== all) o.emit(["copy", all, unwrapped(o, x, stand)]);
}
/** What Node shows may say itself how: a function that it has under `inspect.custom` is called for it, with how deep that may go,
 *  with options and with `inspect`, and what it gives is shown. `symbols`: those among the names that the program has worked out
 *  and has put something under, each of which may be that one: where there is none nobody is asked. An array does not tell what
 *  it has under a symbol from its elements: `arrays` are those that have been given something so. `typed`: these it is given, where
 *  that is known. `any`: it may be told to go as deep as there is something. */
export function shownByItself(o: Out, vs: readonly number[], stand: number | undefined, symbols: number, arrays: number, typed: readonly (number | undefined)[], any: boolean): void {
  const all = copied(o, ...vs), list = o.temp(), other = o.temp(), f = o.temp(), shown = o.temp(), depth = prim(o, "num"), given = [typed[0] ?? depth, typed[1] ?? foreign(o), typed[2] ?? foreign(o)];
  allWithin(o, all, stand);
  // (the function that is found so is called for the proxy)
  if (stand !== undefined) {
    const says = o.temp();
    o.emit(["get", says, stand, CUSTOM]);
    o.emit(["index", says, where(o, stand, symbols), prim(o, "sym")]);
    refusedWhere(o, says, "what a proxy stands for and says itself how it is shown");
  }
  if (any) o.emit(["null", depth]);
  // (what comes from outside is asked by code from there)
  const asked = where(o, programs(o, all), symbols);
  o.emit(["assume", other, asked, ["arr"], false]);
  o.emit(["callm", shown, other, CUSTOM, given]);
  o.emit(["assume", list, asked, ["arr"], true]);
  const mine = where(o, list, arrays);
  o.emit(["index", f, mine, prim(o, "sym")]);
  o.emit(["call", shown, f, mine, given]);
  o.emit(["copy", all, shown]);
}

/** The prototypes in which these find something. */
function chain(o: Out, vs: number): number {
  const up = o.temp();
  o.emit(["protoOf", up, vs]);
  o.emit(["protoOf", up, up]);
  return up;
}
/** What stands under `prototype` in the classes among these. */
function prototypes(o: Out, vs: number): number {
  const fn = o.temp(), notFn = o.temp(), cls = o.temp();
  o.emit(["assume", fn, vs, ["typeof", "function"], true]);
  o.emit(["assume", notFn, fn, ["made", "function"], false]);
  o.emit(["assume", cls, notFn, ["made", "outside"], false]);
  return o.inspectProto(cls);
}
/** Those of these prototypes that may inherit from nothing: an object of which no `constructor` says whose instance it is Node
 *  shows with the last of its prototypes, unless that is the library's. (What a `constructor` says is not followed.) */
function unnamed(o: Out, up: number): number {
  const all = o.temp(), rest = o.temp(), others = o.temp(), last = o.temp(), nothing = o.temp();
  // (what is written as an object may always have been made with none)
  o.emit(["assume", all, up, ["made", "literal"], true]);
  o.emit(["assume", rest, up, ["made", "literal"], false]);
  o.emit(["assume", others, rest, ["made", "outside"], false]);
  o.emit(["protoOf", last, others]);
  o.emit(["assume", nothing, last, ["same", nullVal(o)], true]);
  o.emit(["copy", all, where(o, others, nothing)]);
  return all;
}

/** What nobody catches is shown. Where that throws, be it by the program's code or because Node cannot show an inherited
 *  `cause`, its stack is written as a text, or its name and its message. (Or itself: who calls this asks for that.) One that
 *  calls itself a `ReferenceError` may get a longer message before. (Whether somebody catches it is not asked.) */
export function uncaught(o: Out, v: number): void {
  show(o, [v]);
  for (const k of UNCAUGHT) o.emit(["coerce", read(o, v, k)]);
  if (!o.accessors.has("message")) return;
  const own = o.temp();
  o.emit(["assume", own, v, ["made", "outside"], false]);
  o.emit(["set", own, "message", prim(o, "str")]);
}

/** Callers of a module have shown what it has made and they have got hold of (`own`, with all that can be reached from there): what `show` runs
 *  of the program's code for it. */
export function shownByCallers(o: Out, vs: readonly number[]): void {
  const own = vs[0]!;
  o.shown(vs, undefined);
  for (const k of PRINTED) if (o.accessors.has(k)) o.emit(["coerce", read(o, own, k)]);
  if (o.accessors.has(TO_STRING_TAG)) read(o, own, TO_STRING_TAG);
  if (ERRORS.some((k) => o.names(k)) && [...UNCAUGHT, ...OF_AN_ERROR].some((k) => o.accessors.has(k))) {
    const e = o.temp();
    o.emit(["assume", e, own, ["inst", o.classOf("Error")], true]);
    for (const k of UNCAUGHT) o.emit(["coerce", read(o, e, k)]);
    for (const k of OF_AN_ERROR) read(o, e, k);
  }
}

/** All that can be reached from these through objects and arrays, with what their accessors give on the way. `ours`: not
 *  through something from outside, which has what has gone out there before. `held` gets what is in one of them. */
export function reached(o: Out, vs: readonly number[], ours?: true, held?: number): number {
  const all = copied(o, ...vs), own = o.temp(), from = ours ? o.temp() : all;
  if (ours) {
    const nonOut = o.temp(), nums = o.temp(), buf = o.temp(), par = o.temp(), nonAb = o.temp(), nonSab = o.temp();
    o.emit(["assume", nonOut, all, ["made", "outside"], false]);
    o.emit(["assume", from, nonOut, ["made", "numbers"], false]);
    // (a TypedArray's own `"buffer"`/`"parent"` property may hold a user value; its backing ArrayBuffer/SharedArrayBuffer is not read as JS properties by `data`)
    o.emit(["assume", nums, nonOut, ["made", "numbers"], true]);
    o.emit(["get", buf, nums, "buffer"]);
    o.emit(["get", par, nums, "parent"]);
    o.emit(["copy", buf, par]);
    o.emit(["assume", nonAb, buf, ["inst", o.classOf("ArrayBuffer")], false]);
    o.emit(["assume", nonSab, nonAb, ["inst", o.classOf("SharedArrayBuffer")], false]);
    o.emit(["copy", all, nonSab]);
  }
  o.emit(["obj", own]);
  o.emit(["assign", own, from, []]);
  o.emit(["values", held ?? all, own]);
  o.emit(["values", held ?? all, from]);
  if (held !== undefined) o.emit(["copy", all, held]);
  return all;
}
/** Those of them that the program has made: neither primitives nor things of the library's. */
function programs(o: Out, vs: number): number {
  const things = o.temp(), its = o.temp(), d = o.temp();
  o.emit(["assume", things, vs, ["has", "toString"], true]);           // (which undefined and null have not)
  o.emit(["assume", its, things, ["made", "outside"], false]);
  o.emit(["assume", d, its, ["made", "numbers"], false]);
  return d;
}
/** What the library only reads, with all that is in it: options, a list. Where more is in there than objects and arrays of
 *  plain things, a function or something of a class, that could be asked for anything, and so could what holds it: it is
 *  code from outside's then. */
export function data(o: Out, vs: readonly number[]): void {
  if (!vs.length) return;
  const all = reached(o, vs, true), its = addressed(o, all), rest = o.temp(), others = o.temp();
  // (what an object inherits is read as what it has itself is)
  if (o.relinks) o.emit(["index", all, its, prim(o, "str")]);
  o.emit(["assume", rest, its, ["made", "literal"], false]);
  o.emit(["assume", others, rest, ["arr"], false]);
  const mine = programs(o, others);
  o.emit(["lib", o.temp(), vs.map((v) => where(o, v, mine))]);
}
/** What of this is no URL, no list of what is searched for in one, no headers and nothing that has some: such a thing the library asks for its parts,
 *  which are texts, and does not keep. (What the program has put on it stands among all that can be reached from there.) */
function addressed(o: Out, vs: number): number {
  for (const k of ["URL", "URLSearchParams", ...OF_THE_WEB]) if (o.names(k)) {
    const rest = o.temp();
    o.emit(["assume", rest, vs, ["inst", o.classOf(k)], false]);
    vs = rest;
  }
  return vs;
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
/** Those that are functions. (A caller hands over none where its type tells of none: so it is promised.) */
function functionsOf(o: Out, q: number): number {
  const all = o.temp(), d = o.temp(), typed = o.temp(), call = o.temp(), calls = o.temp();
  o.looksFor("call");
  o.emit(["assume", all, q, ["typeof", "function"], true]);
  o.emit(["assume", d, all, ["made", "typed"], false]);
  o.emit(["assume", typed, all, ["made", "typed"], true]);
  o.emit(["get", call, typed, "call"]);
  o.emit(["assume", calls, call, ["typeof", "function"], true]);
  o.emit(["assume", d, typed, ["there", calls], true]);
  return d;
}
/** The text that `JSON.stringify` and `%j` make of a value: they ask it, and all that is in it, for its `toJSON`. `by`: what
 *  is called with each, or names those that count. */
function serialized(o: Out, v: number, by?: number): void {
  o.looksFor("toJSON");
  const all = reached(o, [v]), key = listed(o, all), json = o.temp();
  o.emit(["callm", json, all, "toJSON", [key]]);
  o.emit(["copy", all, json]);
  if (by === undefined) return;
  // (what holds the first value is an object that is made for it)
  const f = o.temp(), r = o.temp(), outer = o.temp(), holder = copied(o, all);
  o.emit(["obj", outer]);
  o.emit(["define", outer, "", v]);
  o.emit(["copy", holder, outer]);
  o.emit(["assume", f, by, ["typeof", "function"], true]);
  // (which properties it asks for is settled before it asks for the first: one that has been deleted since is undefined)
  const given = o.temp();
  o.emit(["copy", given, all]);
  o.emit(["undef", given]);
  o.emit(["call", r, f, holder, [key, given]]);
  o.emit(["copy", all, r]);
}
/** The library calls it later, as a function that it was given: with these, or with `more` by their indices. (What is none it
 *  may look into.) `kept`: the program can find it again in what the library has, as in `setTimeout(f)._onTimeout` and
 *  `process.listeners("exit")`. */
export function later(o: Out, f: number, args: number[], more?: number | undefined, kept?: true, self = foreign(o)): void {
  const g = o.temp(), other = o.temp();
  o.emit(["assume", g, f, ["typeof", "function"], true]);
  o.waits(more === undefined ? ["call", o.temp(), g, self, args] : ["call", o.temp(), g, self, args, more]);
  o.emit(["assume", other, f, ["typeof", "function"], false]);
  o.emit(["lib", o.temp(), [other]]);
  if (kept) o.keep(g);
}
/** A function that a promise calls, without a `this`, and what it gives back. What is no function it passes over; a class
 *  of the program's it calls, which throws, and one of the library's or a function from outside, which has no rule. */
function calledBy(o: Out, f: number, args: number[], more?: number, waits = false): number {
  const g = o.temp(), r = o.temp(), none = o.temp();
  o.emit(["undef", none]);
  o.emit(["assume", g, f, ["typeof", "function"], true]);
  const call: Instr = more === undefined ? ["call", r, g, none, args] : ["call", r, g, none, args, more];
  if (waits) o.waits(call); else o.emit(call);
  return r;
}
const calledLater = (o: Out, f: number, args: number[]): number => calledBy(o, f, args, undefined, true);

/** The class of promises. What one is fulfilled with it keeps under VALUES, and under RESOLVE and REJECT the functions that
 *  settle it. A rejection is thrown, and whoever catches anything gets what is thrown. */
export const PROMISE = "Promise", RESOLVE = "\ue001resolve", REJECT = "\ue001reject";
/** The name of a function that the library makes as it runs (`Out.code`): under Node it is one of Node's. */
export const MADE = "(a function of the library's)";
/** One of the functions that every object has, and that a text may name (`toString`, `valueOf`, `hasOwnProperty`, ...). */
export const OF_ALL = "toString, or another that every object has";
export const OF_FUNCTIONS = "call, or another that every function has", OF_ARRAYS = "push, or another that every array has";
/** An object that has been left without a prototype has something under this name (only where the program stores to `__proto__`). One that has
 *  been made without is born with it, and so the test whether something false stands there lets none of them through. */
export const BARE = "\ue001bare";
interface Settled { p: number; resolve: number; reject: number }
/** A promise that the library makes, and its functions. */
export function promised(o: Out): Settled {
  const p = o.temp();
  o.emit(["new", p, o.classOf(PROMISE), []]);
  return { p, resolve: read(o, p, RESOLVE), reject: read(o, p, REJECT) };
}
/** What gives a promise of what the other gives. (It may be rejected, with what every `catch` may get from the library.) */
export const inPromise = (call: LibraryCall): LibraryCall => (o, args, d, ...rest) => {
  const x = o.temp(), { p } = promised(o);
  if (!call(o, args, x, ...rest)) return false;
  o.emit(["set", p, VALUES, x]);
  o.emit(["copy", d, p]);
  return true;
};
/** `resolve(v)` of the promise `p`: v itself, unless it is a thenable, whose `then` is called later with the functions of
 *  `p` (a promise of the library's is one); where its `then` is no function, it is v again. What comes from outside may be a
 *  promise of the library's, which gives what comes from outside. */
export function settle(o: Out, { p, resolve, reject }: Settled, given: number): void {
  const outside = o.temp(), mine = o.temp(), plain = o.temp(), thenable = o.temp(), notFn = o.temp(), as = o.temp();
  // (what a caller hands over is waited for where its type says that it can be, and gives what that says. It may be rejected too, with what
  //  comes from outside: that every `catch` gets)
  o.looksFor("then");
  // (a proxy is no promise, whatever it stands for: it is asked for its `then`)
  const apart = o.apart(given);
  if (apart) {
    const none = o.temp(), is = o.temp();
    o.emit(["assume", none, read(o, apart.proxies, "then"), ["typeof", "function"], false]);
    o.emit(["assume", is, apart.proxies, ["there", none], true]);
    o.emit(["set", p, VALUES, is]);
    o.emit(["callm", o.temp(), apart.proxies, "then", [resolve, reject]]);
    given = apart.others;
  }
  // (an array of numbers keeps nothing else, and has no `then`)
  const numbers = o.temp(), others = o.temp();
  o.emit(["assume", numbers, given, ["made", "numbers"], true]);
  o.emit(["assume", others, given, ["made", "numbers"], false]);
  o.emit(["set", p, VALUES, numbers]);
  given = others;
  const v = o.temp(), typed = o.temp(), later = o.temp(), itself = o.temp();
  o.emit(["assume", v, given, ["made", "typed"], false]);
  o.emit(["assume", typed, given, ["made", "typed"], true]);
  o.emit(["assume", later, typed, ["prop", "then", ["typeof", "function"]], true]);
  o.emit(["assume", itself, typed, ["prop", "then", ["typeof", "function"]], false]);
  o.emit(["set", p, VALUES, itself]);
  o.emit(["set", p, VALUES, read(o, later, VALUES)]);
  o.emit(["assume", outside, v, ["made", "outside"], true]);
  o.emit(["set", p, VALUES, outside]);
  // (a function of Node's without a rule may give a promise)
  const some = o.temp();
  o.emit(["assume", some, foreign(o), ["there", outside], true]);
  o.emit(["set", p, VALUES, some]);
  o.emit(["assume", mine, v, ["made", "outside"], false]);
  // (a primitive and undefined are what they are, and so is null, which may be the same here; of an object it is asked
  //  whether it has a `then`)
  const object = o.temp(), notObject = o.temp(), prim = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", object, mine, ["typeof", t], true]);
  o.emit(["assume", notObject, mine, ["typeof", "object"], false]);
  o.emit(["assume", prim, notObject, ["typeof", "function"], false]);
  o.emit(["assume", prim, mine, ["same", nullVal(o)], true]);
  o.emit(["set", p, VALUES, prim]);
  o.emit(["assume", plain, object, ["has", "then"], false]);
  o.emit(["set", p, VALUES, plain]);
  o.emit(["assume", thenable, object, ["has", "then"], true]);
  // (a promise's `then` is the library's, which is a function, unless the program has given the promise one of its own; of
  //  another a method may be gone)
  const promise = o.temp(), other = o.temp(), own = o.temp(), notOwn = o.temp(), as2 = o.temp();
  o.emit(["assume", promise, thenable, ["inst", o.classOf(PROMISE)], true]);
  ownConstructor(o, promise);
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
const PATTERN = "a pattern";
/** A promise's or buffer's own `constructor`, a value or a getter: `then`/`finally` and `ArrayBuffer.prototype.slice` ask it
 *  for the species that makes the result. No rule follows that. */
function ownConstructor(o: Out, p: number, what = "a promise"): void {
  const own = o.temp(), getter = o.temp();
  let mine = p;
  // (what `new` has made of a function is no promise and no buffer, whatever that function has for its `prototype`: the library throws)
  if (what !== PATTERN) o.emit(["assume", mine = o.temp(), p, ["made", "literal"], false]);
  o.emit(["own", own, mine, "constructor"]);
  o.emit(["accessor", getter, mine, "constructor", true]);
  for (const x of [own, getter]) refusedWhere(o, x, `${what}'s own constructor, which the library asks for its species`);
  // (nor does any follow an instance that inherits from something else than its class's prototype)
  if (!o.relinks) return;
  const thing = o.temp(), lost = o.temp();
  o.emit(["assume", thing, p, ["made", "literal"], false]);
  o.emit(["assume", lost, thing, ["has", "constructor"], false]);
  refusedWhere(o, lost, `what may be ${what} that has been given another prototype`);
}
/** What `await v` comes out as. */
export function awaited(o: Out, v: number): number {
  const w = promised(o);
  settle(o, w, v);
  return slot(o, w.p, VALUES);
}
/** What a promise gives on to what `then` makes of it: what the functions return, and where `onFulfilled` is no function
 *  the value. What is thrown is what `onRejected` gets. */
function chained(o: Out, self: number, f: number, g: number, d: number): void {
  ownConstructor(o, self);
  const r = promised(o), v = slot(o, self, VALUES), caught = o.temp(), notFn = o.temp(), on = o.temp();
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
/** The function of the library's: the promise in its first argument gives an array of what it is fulfilled with. Of a list each of the first
 *  ones, as many as its type tells of, gives what stands in its place: where one is not there nothing stands there either, and that reads as
 *  undefined. What is no list has nothing in a place that is known. */
const allOf = (as: (o: Out, x: number) => number): LibraryCall => (o, [from], d) => {
  if (from === undefined) from = undef(o);
  const r = promised(o), all = o.temp(), n = o.front(0);
  if (n) {
    const list = o.temp(), other = o.temp(), more = made(o), rest = o.temp(), behind = made(o);
    o.emit(["assume", list, from, ["arr"], true]);
    o.emit(["assume", other, from, ["arr"], false]);
    o.emit(["spread", more, list, n, 0]);
    o.emit(["putElem", more, iterate(o, other)]);
    o.emit(["assume", rest, more, ["there", other], true]);
    o.emit(["arr", all, n]);
    for (let i = 0; i < n; i++) {
      const x = copied(o, read(o, list, String(i)), read(o, rest, String(i))), none = o.temp();
      o.emit(["assume", none, x, ["typeof", "undefined"], true]);
      o.emit(["define", all, String(i), copied(o, none, as(o, awaited(o, x)))]);
    }
    const x = iterate(o, more);
    o.emit(["putElem", behind, where(o, as(o, awaited(o, x)), x)]);
    o.emit(["spread", all, behind, 0, n]);
  } else {
    o.emit(["arr", all]);
    o.emit(["putElem", all, as(o, eachAwaited(o, from))]);
  }
  o.emit(["set", r.p, VALUES, all]);
  o.emit(["copy", d, r.p]);
  return true;
};
const settledAs = (o: Out, x: number): number => {
  const ok = o.temp(), no = o.temp(), caught = o.temp();
  o.emit(["catch", caught]);
  for (const [s, how, k, v] of [[ok, "fulfilled", "value", x], [no, "rejected", "reason", caught]] as const) {
    const is = o.temp();
    o.emit(["const", is, "str", how]);
    o.emit(["obj", s, o.shape(["status", k])]);
    o.emit(["set", s, "status", is]);
    o.emit(["set", s, k, v]);
  }
  return copied(o, ok, no);
};
const oneOf = (rejects: boolean): LibraryCall => (o, [from], d) => {
  if (from === undefined) from = undef(o);
  const r = promised(o);
  o.emit(["set", r.p, VALUES, eachAwaited(o, from)]);
  // (an AggregateError, whose `errors` are what the promises are rejected with)
  if (rejects) { const e = o.temp(), why = o.temp(); o.emit(["catch", why]); o.emit(["new", e, o.classOf("AggregateError"), [listOf(o, why), undef(o), undef(o)]]); o.emit(["throw", e]); }
  o.emit(["copy", d, r.p]);
  return true;
};
export const promiseCalls = new Map<string, LibraryCall>(Object.entries({
  "Promise.resolve": (o, [v], d) => {
    // (a promise of the library's is given back itself, and a proxy of one is none)
    const r = promised(o), mine = o.temp();
    if (v !== undefined) { settle(o, r, v); o.emit(["assume", mine, o.apart(v)?.others ?? v, ["inst", o.classOf(PROMISE)], true]); o.emit(["copy", d, mine]); }
    else o.emit(["set", r.p, VALUES, undef(o)]);
    o.emit(["copy", d, r.p]);
    return true;
  },
  "Promise.reject": (o, [e], d) => { const r = promised(o); o.emit(["throw", e ?? undef(o)]); o.emit(["copy", d, r.p]); return true; },
  "Promise.all": allOf((_o, x) => x), "Promise.allSettled": allOf(settledAs), "Promise.race": oneOf(false), "Promise.any": oneOf(true),
  "Promise.withResolvers": (o, _args, d) => {
    const r = promised(o);
    o.emit(["obj", d, o.shape(["promise", "resolve", "reject"])]);
    for (const [k, v] of [["promise", r.p], ["resolve", r.resolve], ["reject", r.reject]] as const) o.emit(["set", d, k, v]);
    return true;
  },
  "Promise.try": (o, [f, ...args], d, _said, more) => {
    const r = promised(o);
    settle(o, r, calledBy(o, f ?? undef(o), before(args, more), others(o, more)));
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
  // (it is called for what it listens to, which may be `process`)
  const self = foreign(o);
  theirOwn(o, self);
  later(o, f, [], unknown(o), true, self);
  // (with what is rejected the promise; a promise also that is handled late)
  for (const k of ["uncaughtException", "uncaughtExceptionMonitor", "unhandledRejection"]) { const e = o.temp(); o.emit(["catch", e]); later(o, where(k), [e, k === "unhandledRejection" ? o.promises() : foreign(o)]); }
  later(o, where("rejectionHandled"), [o.promises()]);
  o.emit(["lib", o.temp(), [where("newListener"), where("removeListener")]]);
}
/** Arguments that come from outside, however many. */
export const unknown = (o: Out): number => { const xs = made(o); o.emit(["putElem", xs, foreign(o)]); return xs; };

/** `args` hold the arguments; the result goes to `d`. Gives false for a use it has no translation for. `said` has the
 *  arguments' texts where they are written out, null for a `null`, "" where one is no string, and undefined where nothing is
 *  known; `keys` the names of properties that they spell. Where a spread hands them over nobody knows how many there are:
 *  `args` has the first APART of those one by one, and ends with `more`, which is what any of the others may be. */
export type LibraryCall = (o: Out, args: number[], d: number, said: readonly (string | null | undefined)[], more?: number, keys?: readonly (string | undefined)[]) => boolean;
/** How many arguments the functions here tell apart at most. */
export const APART = 4;

const all = (o: Out, args: number[], d: number, ...kinds: PKind[]): boolean => {
  for (const a of args) o.emit(["coerce", a]);
  for (const k of kinds) o.emit(["prim", d, k]);
  return true;
};
/** Its arguments become primitives, its result is a number. */
const toNumber: LibraryCall = (o, args, d) => all(o, args, d, "num");
/** `Math.max`, `Math.min`: one of the numbers that it is given. What is none of them becomes one first, and without any there is ±Infinity.
 *  (Of a spread that may have none the first is undefined.) */
const outermost: LibraryCall = (o, args, d) => {
  if (!args.length) return toNumber(o, args, d, []);
  for (const a of args) {
    const no = o.temp(), n = o.temp();
    o.emit(["coerce", a]);
    o.emit(["assume", d, a, ["typeof", "number"], true]);
    o.emit(["assume", no, a, ["typeof", "number"], false]);
    o.emit(["prim", n, "num"]);
    o.emit(["assume", d, n, ["there", no], true]);
  }
  return true;
};
const toString: LibraryCall = (o, args, d) => all(o, args, d, "str");
const toBigInt: LibraryCall = (o, args, d) => all(o, args, d, "big");
const toBoolean: LibraryCall = (o, args, d) => all(o, args, d, "bool");

const math = Object.fromEntries(
  ["abs", "acos", "acosh", "asin", "asinh", "atan", "atan2", "atanh", "cbrt", "ceil", "clz32", "cos", "cosh", "exp",
   "expm1", "floor", "f16round", "fround", "hypot", "imul", "log", "log10", "log1p", "log2", "max", "min", "pow", "random", "round",
   "sign", "sin", "sinh", "sqrt", "tan", "tanh", "trunc"].map((k) => [`Math.${k}`, k === "max" || k === "min" ? outermost : toNumber]));

/** What is printed is shown, and after a string that has a `%o` with what else can be found in it. After one with a `%s` or a
 *  `%d` it becomes a primitive too, and after one with a `%j` a text of JSON. */
const print: LibraryCall = (o, args, d, [first]) => {
  const rest = args.slice(1), said = (k: string): boolean => first === undefined || (first ?? "").includes(k);
  // (only a text that comes first says how to show the others)
  const text = o.temp(), as = (v: number): number => (first === undefined ? where(o, v, text) : v);
  if (rest.length && first === undefined) o.emit(["assume", text, args[0]!, ["typeof", "string"], true]);
  // (a text that is written out has nothing in it to ask for)
  const things = (vs: number[]): number[] => vs.filter((v) => !o.primitive(v));
  show(o, things(args), rest.length > 0 && first !== undefined && said("%o"));
  if (rest.length && first === undefined) show(o, things(rest).map(as), true);
  if (rest.length && said("%j")) serialized(o, as(copied(o, ...rest)));
  if (said("%")) for (const a of rest) o.emit(["coerce", as(a)]);
  o.emit(["undef", d]);
  return true;
};

/** What `console.dir` shows, as `console.log` does. Of what it is told besides, five things ask more of the object than that, or call something for
 *  it: only with one of these does it go out. */
const dir: LibraryCall = (o, [v, how], d) => {
  if (v !== undefined) show(o, [v], false);
  if (v !== undefined && how !== undefined) {
    const own = o.temp(), x = o.temp(), more = o.temp();
    o.emit(["obj", own]); o.emit(["assign", own, how, []]); o.emit(["values", x, own]); o.emit(["coerce", x]);
    for (const k of ["showHidden", "customInspect", "getters", "sorted", "stylize"]) o.emit(["assume", more, read(o, own, k), ["truthy"], true]);
    o.emit(["lib", o.temp(), [where(o, v, more), where(o, how, more)]]);
  }
  o.emit(["undef", d]);
  return true;
};

/** What `util.format` and `util.inspect` make is a text of what the others print. (In the older way it is `inspect(x, showHidden, depth, colors)`.) */
export const formatted: LibraryCall = (o, args, d, said) => { if (args.length) print(o, args, o.temp(), said); o.emit(["prim", d, "str"]); return true; };
export const inspected: LibraryCall = (o, args, d, said) => {
  const [v, how, ...more] = args;
  if (v !== undefined) dir(o, how === undefined ? [v] : [v, how], o.temp(), said);
  if (v !== undefined && how !== undefined) { const old = o.temp(), hidden = o.temp(); o.emit(["assume", old, how, ["typeof", "boolean"], true]); o.emit(["assume", hidden, old, ["truthy"], true]); o.emit(["lib", o.temp(), [where(o, v, hidden)]]); }
  data(o, more);
  o.emit(["prim", d, "str"]);
  return true;
};

/** The arrays that hold numbers and nothing else. (Those that hold bigints have no rule.) */
export const NUMBERS = ["Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Int32Array", "Uint32Array", "Float16Array", "Float32Array", "Float64Array"];
/** What such an array is filled with: what can be iterated gives, or what is there under the indices. It becomes a number. */
export function numbers(o: Out, from: number): number { const x = elements(o, from); o.emit(["coerce", x]); return x; }
/** What the function says of each of what is iterated, and a new array of those of which it has said the same. */
function grouped(o: Out, from: number, f: number): { key: number; list: number } {
  const x = iterate(o, from), key = o.temp();
  o.emit(["call", key, f, undef(o), [x, prim(o, "num")]]);
  return { key, list: listOf(o, x) };
}
/** What `Array.from` takes: what iterating gives, and of what cannot be iterated the elements under their indices, as many
 *  as its `length` says, which need not be there. (Whatever has an iterator may give none by its name, as an accessor without a
 *  getter does, and then it is taken by its indices. An array and a string have one, and the same is under their indices.) */
function elements(o: Out, from: number): number {
  const x = iterate(o, from), other = o.temp(), rest = o.temp(), none = o.temp();
  o.emit(["assume", rest, from, ["arr"], false]);
  o.emit(["assume", other, rest, ["typeof", "string"], false]);
  o.emit(["assume", none, read(o, other, ITERATOR), ["truthy"], false]);
  const like = where(o, other, none);
  o.emit(["coerce", read(o, like, "length")]);
  o.emit(["index", x, like, prim(o, "num")]);
  return x;
}
/** Each value that an object has itself, with what its own accessors give. */
export { owned as ownValues };
const owned = (o: Out, v: number): number => { const own = o.temp(), x = o.temp(); o.emit(["obj", own]); o.emit(["assign", own, v, []]); o.emit(["values", x, own]); return x; };
/** A new array of as many of it as there may be. */
export const listOf = (o: Out, x: number): number => { const r = made(o); o.emit(["putElem", r, x]); return r; };
/** What a text of JSON says that is written out in the program. */
function written(o: Out, x: unknown): number {
  const d = o.temp();
  if (x === null) o.emit(["null", d]);
  else if (typeof x !== "object") o.emit(["const", d, typeof x === "string" ? "str" : typeof x === "number" ? "num" : "bool", String(x)]);
  else if (Array.isArray(x)) {
    o.emit(x.length > 0 ? ["arr", d, x.length] : ["arr", d]);
    for (let i = 0; i < x.length; i++) o.emit(["define", d, String(i), written(o, x[i])]);
  } else {
    o.emit(["obj", d]);
    for (const [k, v] of Object.entries(x)) o.emit(["define", d, k, written(o, v)]);
  }
  return d;
}
/** What any other text of JSON says: primitives, objects that have any names, and arrays. One object stands for all that one
 *  call makes here, and one array. (But of the values that it gives those that are objects are apart by what the program looks for in them.) */
function parsed(o: Out, sites: readonly Looked[] = []): { v: number; holder: number } {
  const v = o.temp(), object = o.temp(), holder = o.temp(), born = o.bornOfJson;
  o.emit(born.length ? ["arr", holder, 0, o.shape(born)] : ["arr", holder]);
  o.emit(born.length ? ["obj", object, o.shape(born)] : ["obj", object]);
  for (const k of ["str", "num", "bool"] as const) o.emit(["prim", v, k]);
  o.emit(["null", v]);
  o.emit(["copy", holder, object]);
  o.emit(["copy", v, holder]);
  o.emit(["defineIndex", object, prim(o, "str"), v]);
  // (such a text comes from anywhere, and may well have the names that no program makes: the lowering counts on two of them. That
  //  it has no `__proto__`, by which an object may get a prototype when it is copied, is taken for granted like the rest)
  const arrays = o.temp();
  o.emit(["assume", arrays, holder, ["arr"], true]);
  // (a list of which `every` is asked is one of which that is so, or one that has the name of what it is not)
  const elements = o.temp(), told = new Map<Every, { good: number; other: number }>();
  const lists = (every: Every): { good: number; other: number } => {
    let its = told.get(every);
    if (!its) {
      const { all, good } = o.everyOf(every);
      told.set(every, its = { good: o.temp(), other: o.temp() });
      o.emit(["copy", all, elements]);
      o.emit(born.length ? ["arr", its.good, 0, o.shape(born)] : ["arr", its.good]);
      o.emit(["putElem", its.good, good]);
      o.emit(["arr", its.other, 0, o.shape([lacks("", every), ...born])]);
      o.emit(["putElem", its.other, elements]);
    }
    return its;
  };
  const apart = (sites: readonly Looked[]): number => {
    let objects: number[] = [];
    objects = objectsApart(o, sites, { v, arrays, object, lists }, []);
    const every = everyOf(sites);
    if (objects.length < 2 && !every) return v;
    const d = o.temp();
    for (const k of ["str", "num", "bool"] as const) o.emit(["prim", d, k]);
    o.emit(["null", d]);
    for (const x of [...(every ? Object.values(lists(every)) : [arrays]), ...objects]) o.emit(["copy", d, x]);
    return d;
  };
  o.emit(["copy", elements, apart(inLists(sites))]);
  o.emit(["putElem", holder, elements]);
  return { v: apart(sites), holder };
}
const outOfJson = (o: Out, sites: readonly Looked[]): { v: number; holder: number } => { let all!: { v: number; holder: number }; o.fromJson(() => { all = parsed(o, sites); }); return all; };
/** The objects in a text of JSON, one for each way in which one may be (src/looks.ts). Under a name in which something is looked for in turn stands one of
 *  others that are apart by that: the first of those where it is as it is wanted, and any of the others where it is not. */
function objectsApart(o: Out, sites: readonly Looked[], any: { v: number; arrays: number; object: number; lists: (every: Every) => { good: number; other: number } }, above: Above): number[] {
  const all = endless(sites, above) ? [] : ways(sites), within = [...above, new Set(everyone(sites, true))], below = new Map<string, number[]>();
  if (all.length < 2) return [any.object];
  const standing = (k: string): number[] => { let xs = below.get(k); if (!xs) below.set(k, xs = objectsApart(o, under(sites, k), any, within)); return xs; };
  return all.map((way) => {
    const d = o.temp(), born = [...way].flatMap(([k, kinds]) => [...(kinds.has("absent") ? [] : [k]), ...o.apartBy(k, besides(sites, k).filter((w) => !kinds.has(w)))]).concat(o.bornOfJson);
    o.emit(born.length ? ["obj", d, o.shape(born)] : ["obj", d]);
    for (const [k, kinds] of way) {
      const x = o.temp();
      for (const kind of kinds) switch (kind) {
        case "string": o.emit(["prim", x, "str"]); break;
        case "number": o.emit(["prim", x, "num"]); break;
        case "boolean": o.emit(["prim", x, "bool"]); break;
        case "null": o.emit(["null", x]); break;
        case "array": { const every = everyOf(under(sites, k)); o.emit(["copy", x, every ? any.lists(every).other : any.arrays]); break; }
        case "object": o.emit(["copy", x, standing(k)[0]!]); break;
        case "other": { const xs = standing(k); for (const q of xs.length > 1 ? xs.slice(1) : xs) o.emit(["copy", x, q]); break; }
        case "absent": break;
        default: if (isEvery(kind)) o.emit(["copy", x, any.lists(kind).good]); else o.emit(["const", x, ...valueOf(kind as Written)]);
      }
      if (kinds.size > 1 || !kinds.has("absent")) o.emit(["define", d, k, x]);
    }
    if (way.size) o.emit(["setIndex", d, prim(o, "str"), any.v, false, [...way.keys()]]); else o.emit(["setIndex", d, prim(o, "str"), any.v]);
    return d;
  });
}
/** The arguments in front of those: what a spread gives may be fewer than are written out here, and a parameter that nothing comes to
 *  is undefined. */
export const before = (args: number[], more: number | undefined): number[] => args.filter((v) => v !== more);
/** The same of the last arguments that a spread hands over, if one does. */
export const others = (o: Out, more: number | undefined): number | undefined => (more === undefined ? undefined : listOf(o, more));
/** Something from outside comes to d where the value may be what code from there has made with `new`. */
export function madeOutside(o: Out, d: number, v: number): void {
  if (o.madeThere === undefined) return;
  const one = o.temp(), theirs = o.temp();
  o.emit(["assume", one, v, ["same", o.madeThere], true]);
  opaque(o, theirs);
  o.emit(["copy", d, where(o, theirs, one)]);
}
/** What `new` of the function gives. One that `bind` has made is told so (`ANEW`), and does the same with what it was made of.
 *  (`named`: a class of the library's by its name, which nothing else can stand for.) */
export function construct(o: Out, d: number, f: number, [args, more]: Args, anew?: number, named = false): void {
  if (o.bindsOne && !named) {
    const bound = o.temp(), other = o.temp();
    o.emit(["assume", bound, f, ["made", "bound"], true]);
    if (anew === undefined) o.emit(["obj", anew = o.temp(), o.shape([ANEW])]);
    o.emit(more === undefined ? ["call", d, bound, anew, args] : ["call", d, bound, anew, args, more]);
    o.emit(["assume", other, f, ["made", "bound"], false]);
    f = other;
  }
  o.emit(more === undefined ? ["new", d, f, args] : ["new", d, f, args, more]);
}
/** What the value inherits from. (That may be the prototype of a class of theirs, below the program's.) */
export function prototypeOf(o: Out, d: number, v: number): void {
  o.userProto();
  o.emit(["protoOf", d, v]);
  madeOutside(o, d, v);
}
/** The value, where there is something at the other place. */
export const where = (o: Out, q: number, a: number): number => { const t = o.temp(); o.emit(["assume", t, q, ["there", a], true]); return t; };

/** The names of what the thing has itself, for the library to list: texts, and of those few that no text spells which is made as
 *  the program runs (`maySpell`) the ones under which the program has put something there. A class's prototype has a `constructor`
 *  from the beginning on, as what comes from outside or from the library may be one, and a function may have a `prototype`: these
 *  are listed where `all` are, and not those alone that are counted. */
function listed(o: Out, v: number, all?: true): number {
  const names = prim(o, "str"), under = (k: string, q: number): void => { const t = o.temp(); o.emit(["const", t, "str", k]); o.emit(["copy", names, where(o, t, q)]); };
  unmade(o, v, all, under);
  return names;
}
/** The names that are listed to the program: of an object that a literal has made each by itself where a type tells of it (`ks`), and any text
 *  where it has something under another. (No literal has anything of a class, and what stands under a symbol is not listed. An accessor stands under its name whether or not its getter ever
 *  gives a value, and is asked for none here.) */
function shownNames(o: Out, v: number, ks: readonly string[]): number { return namesOfIt(o, v, ks, () => listed(o, v)) ?? listed(o, v); }
/** What is one of the names that the thing has itself, where a literal has made it. Where it has something under another name than the type tells, or is anything else,
 *  that is `it`, whatever it is. */
export const ownNames = (o: Out, v: number, ks: readonly string[], it: number): number | undefined => namesOfIt(o, v, ks, () => it, true);
function namesOfIt(o: Out, v: number, ks: readonly string[], others: () => number, unmade?: true): number | undefined {
  const those = o.loose && [...new Set([...ks, ...o.loose])].filter((k) => (unmade || !unmadeNames.has(k)) && !k.startsWith("\ue001"));
  if (!ks.length || !those || those.length > 64) return undefined;
  const literal = o.temp(), other = o.temp(), thing = o.temp(), rest = o.temp(), more = o.temp(), d = o.temp();
  o.emit(["assume", literal, v, ["made", "literal"], true]);
  o.emit(["assume", thing, v, ["truthy"], true]);
  o.emit(["assume", other, thing, ["made", "literal"], false]);
  for (const k of those) {
    const own = o.temp(), t = o.temp();
    o.emit(["own", own, literal, k]);
    if (o.loose!.includes(k)) for (const get of [true, false]) o.emit(["accessor", own, literal, k, get]);
    o.emit(["const", t, "str", k]);
    o.emit(["copy", d, where(o, t, own)]);
  }
  o.emit(["obj", rest]);
  o.emit(["assign", rest, literal, [...those, ...o.symbols]]);
  o.emit(["values", more, rest]);
  o.emit(["copy", more, other]);
  o.emit(["copy", d, where(o, others(), more)]);
  return d;
}
/** Who copies all that the thing has takes what stands under the language's symbols as well. (Of an object nobody asks whether a text
 *  may be one; of an array the lowering has to know, `given` in check.ts.) */
function alsoSymbols(o: Out, names: number, v: number): number {
  for (const k of o.symbols) { const own = o.temp(), t = o.temp(); o.emit(["own", own, v, k]); o.emit(["const", t, "str", k]); o.emit(["copy", names, where(o, t, own)]); }
  return names;
}
function unmade(o: Out, v: number, all: true | undefined, each: (k: string, there: number) => void): void {
  if (all) {
    const proto = o.temp(), theirs = o.temp(), f = o.temp();
    o.emit(["assume", proto, v, ["made", "prototype"], true]);
    o.emit(["assume", theirs, v, ["made", "outside"], true]);
    o.emit(["assume", f, v, ["typeof", "function"], true]);
    each("constructor", copied(o, proto, theirs));
    each("prototype", f);
  }
  for (const k of o.unmade) {
    const own = o.temp();
    o.emit(["own", own, v, k]);
    for (const get of [true, false]) o.emit(["accessor", own, v, k, get]);
    each(k, own);
  }
}
/** And those that `for..in` goes through: of what is above the thing as well. (Of what the library has there it counts none, but for what the
 *  program has put on it: who does that names no `ks`.) */
export function everyName(o: Out, v: number, ks: readonly string[]): number {
  if (!o.unmade.size && !ks.length) return prim(o, "str");
  const all = o.temp(), up = o.temp();
  o.emit(["copy", all, v]);
  o.emit(["protoOf", up, all]);
  o.emit(["assume", all, up, ["made", "shared"], false]);
  return shownNames(o, all, ks);
}
/** Code from outside has got hold of what these are of the library's own things. (What such code is handed goes there by itself.) */
export function holding(o: Out, vs: readonly number[]): void {
  if (!vs.length) return;
  const own = o.temp();
  for (const v of vs) o.emit(["assume", own, v, ["made", "shared"], true]);
  o.emit(["call", o.temp(), o.nobodys(), undef(o), [own]]);
}
const itsArgument: LibraryCall = (o, [v], d) => { o.emit(v === undefined ? ["undef", d] : ["copy", d, v]); return true; };
/** A question that turns nothing into a primitive. */
const isIt: LibraryCall = (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; };
const clock: LibraryCall = (o, _args, d) => { o.emit(["prim", d, "num"]); return true; };
/** (Node reads and writes what a timer of its own has there.) */
export const forgets: LibraryCall = (o, args, d) => { o.emit(["lib", o.temp(), args]); o.emit(["undef", d]); return true; };
/** What a timer calls it keeps, with all that it is to be called with, where the program can find both
 *  (`setTimeout(f, 0, x)._timerArgs`). */
export function timed(o: Out, f: number | undefined, args: number[], more: number | undefined, d: number): void {
  if (f !== undefined) later(o, f, before(args, more), others(o, more), true);
  for (const a of args) o.keep(a);
  o.emit(["outside", d]);
}
const timer: LibraryCall = (o, [f, ms, ...args], d, _said, more) => { timed(o, f, args, more, d); if (ms !== undefined) o.emit(["coerce", ms]); return true; };

/** Array.of keeps even a single number. Array and new Array take it for a length instead. A spread may give more
 *  than one argument, in which case a number too may be an element. */
const arrayOf: LibraryCall = (o, args, d, _said, more) => {
  o.emit(more === undefined && args.length > 0 ? ["arr", d, args.length] : ["arr", d]);
  args.forEach((v, i) => o.emit(v === more ? ["putElem", d, v] : ["define", d, String(i), v]));
  return true;
};
const array: LibraryCall = (o, args, d, said, more) => {
  // (nobody sees the holes that the next call fills)
  if (o.filled()) { o.emit(["arr", d]); return true; }
  if (args.length !== 1) return arrayOf(o, args, d, said, more);
  const one = o.temp(), num = o.temp(), hole = o.temp();
  o.emit(["assume", one, args[0]!, ["typeof", "number"], false]);
  o.emit(["assume", num, args[0]!, ["typeof", "number"], true]);
  o.emit(["assume", hole, undef(o), ["there", num], true]);
  o.emit(["arr", d]);
  o.emit(["define", d, "0", one]);
  o.emit(["putElem", d, hole]);
  return true;
};

/** Of these a clone is another one with the same in it, whatever the class below them of what is cloned. */
export const CLONED_WHOLE: ReadonlySet<string> = new Set(["Map", "Set", "Date", "RegExp", "ArrayBuffer", "SharedArrayBuffer", ...NUMBERS]);
export const CLONED_CLASSES = ["Map", "Set", "Date", "RegExp", "DataView", "ArrayBuffer", "SharedArrayBuffer", "File", "Blob"];
/** The classes of what is thrown. */
/** Those of them that are made of other errors, which come before the message. */
export const OF_ERRORS: ReadonlySet<string> = new Set(["AggregateError", "SuppressedError"]);
export const ERRORS = ["Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError", "EvalError", "URIError", "AggregateError", "SuppressedError"];
/** A clone of a class instance loses its prototype. Make one object for all such copies and one array for all
 *  copied arrays, so that even a cycle, or two paths to the same copy, lead to the same stores. What stands in
 *  them is a copy in turn, never the original. Collections and dates keep the library's prototype. */
const MOST_CLONED = 12;
const clone: LibraryCall = (o, [from, options], d) => {
  if (from === undefined) { o.emit(["undef", d]); return true; }      // (Node throws)
  if (options !== undefined) {
    // (a list of buffers, or something from outside. Nothing else can be handed over for transfer, and Node throws)
    const taken = flatten(o, read(o, options, "transfer"));
    o.emit(["lib", o.temp(), [taken]]);
    o.emit(["shrink", taken]);
  }
  // (what callers hand over by a type that tells of data alone gives something that they could hand over by it too: nothing that it has can have got lost. That is read all the same)
  const data = options === undefined ? o.data(0) : undefined;
  if (data !== undefined) {
    const theirs = o.temp(), known = o.temp(), own = o.temp();
    o.emit(["assume", theirs, from, ["made", "typed"], true]);
    o.emit(["assume", known, theirs, ["isa", data.slot], true]);
    o.emit(["copy", d, where(o, data.all, known)]);
    reached(o, [known]);
    o.emit(["assume", own, from, ["made", "typed"], false]);
    o.emit(["assume", own, theirs, ["isa", data.slot], false]);
    from = own;
  }
  // (what a literal or a list has made is copied by itself, `top` and `front`, name by name as far as the types tell of names, and all that is in there as one of its kind. Where it is
  //  in there itself its copy is both, for whoever gets at the one gets at the other)
  const ks = o.told(0).length > MOST_CLONED ? [] : o.told(0), literal = o.temp(), items = o.temp(), others = o.temp(), beside = o.temp(), held = o.temp(), inside = o.temp(), each = o.temp();
  const top = o.temp(), front = listOf(o, each);
  o.emit(["assume", literal, from, ["made", "literal"], true]);
  o.emit(["assume", beside, from, ["made", "literal"], false]);
  o.emit(["assume", items, beside, ["arr"], true]);
  o.emit(["assume", others, beside, ["arr"], false]);
  o.emit(["copy", held, owned(o, literal)]);
  o.emit(["values", held, items]);
  for (const t of ["object", "function"]) o.emit(["assume", inside, held, ["typeof", t], true]);
  const within = o.temp(), all = reached(o, [others, inside], undefined, within), copies = o.temp(), object = o.temp(), array = listOf(o, copies);
  // (a hole stays a hole, and what goes through the copy finds undefined there)
  const lists = o.temp();
  o.emit(["assume", lists, all, ["arr"], true]);
  o.emit(["assume", copies, element(o, lists), ["typeof", "undefined"], true]);
  o.emit(["obj", object]);
  o.emit(["defineIndex", object, prim(o, "str"), copies]);
  o.emit(["putNamed", array, copies]);
  holey(o, array, lists);
  // (and there may be something in place of a method, which is no function)
  if (o.owns) o.emit(["defineIndex", array, prim(o, "str"), copies]);
  const kept = CLONED_CLASSES.filter((k) => o.names(k)).map((k) => {
    const c = o.classOf(k), q = o.temp();
    let ctorArgs: number[] = [];
    if (k === "DataView") {
      const dvs = o.temp(), dvBuf = o.temp(), dvAb = o.temp(), dvSab = o.temp(), dvExt = o.temp();
      o.emit(["assume", dvs, all, ["inst", c], true]);
      o.emit(["own", dvBuf, dvs, BUFFER]);
      o.emit(["assume", dvAb, dvBuf, ["inst", o.classOf("ArrayBuffer")], true]);
      o.emit(["assume", dvSab, dvBuf, ["inst", o.classOf("SharedArrayBuffer")], true]);
      o.emit(["assume", dvExt, dvBuf, ["made", "outside"], true]);
      ctorArgs = [copied(o, freshArrayBuffer(o, dvAb), freshSharedArrayBuffer(o, dvSab), freshArrayBuffer(o, dvExt), freshSharedArrayBuffer(o, dvExt))];
    }
    o.emit(["new", q, c, ctorArgs]);
    if (k === "Map") o.emit(["set", q, KEYS, copies]);
    if (k === "Map" || k === "Set") o.emit(["set", q, VALUES, copies]);
    return { is: c, q };
  });
  // (an error's copy is one of the library's: of which class its name says. That and its message become texts, as they have where
  //  the error was made, and one of several errors is copied as a plain one; of what else it has the stack and the cause go over. What is made as an object is none, nor a collection,
  //  whatever it inherits from)
  if (ERRORS.some((k) => o.names(k))) {
    const things = o.temp(), errors = o.temp(), q = o.temp(), is = o.classOf("Error");
    o.emit(["assume", things, all, ["made", "literal"], false]);
    o.emit(["assume", errors, things, ["inst", is], true]);
    read(o, errors, "stack");
    for (const k of ERRORS) if (k === "Error" || (!OF_ERRORS.has(k) && o.names(k))) o.emit(["new", q, o.classOf(k), [prim(o, "str")]]);
    o.emit(["set", q, "cause", copies]);
    kept.push({ is, q });
  }
  // (the outside part of a copy still holds nothing the program made. Numbers in a view stay numbers with a fresh buffer of the same kind)
  const cloned = (v: number, to: number, whole?: true): void => {
    for (const t of ["undefined", "boolean", "number", "bigint", "string"]) o.emit(["assume", to, v, ["typeof", t], true]);
    o.emit(["assume", to, v, ["same", nullVal(o)], true]);
    o.emit(["assume", to, v, ["made", "outside"], true]);
    const numsIn = o.temp(), nBuf = o.temp(), nAb = o.temp(), nSab = o.temp(), nExt = o.temp(), clonedNums = o.temp();
    o.emit(["assume", numsIn, v, ["made", "numbers"], true]);
    o.emit(["get", nBuf, numsIn, "buffer"]);
    o.emit(["assume", nAb, nBuf, ["inst", o.classOf("ArrayBuffer")], true]);
    o.emit(["assume", nSab, nBuf, ["inst", o.classOf("SharedArrayBuffer")], true]);
    o.emit(["assume", nExt, nBuf, ["made", "outside"], true]);
    makeNums(o, clonedNums, kindAnew(o, numsIn), copied(o, freshArrayBuffer(o, nAb), freshSharedArrayBuffer(o, nSab), freshArrayBuffer(o, nExt), freshSharedArrayBuffer(o, nExt)));
    o.emit(["copy", to, where(o, clonedNums, numsIn)]);
    const lists = o.temp(), literals = o.temp(), thing = o.temp(), nonNull = o.temp(), other = o.temp();
    o.emit(["assume", lists, v, ["arr"], true]);
    o.emit(["assume", literals, v, ["made", "literal"], true]);
    for (const [its, one, of, by] of [[lists, front, items, array], [literals, top, literal, object]] as const) {
      const same = o.temp();
      o.emit(["assume", same, its, ["same", of], true]);
      o.emit(["copy", to, where(o, one, same)]);
      if (!whole) o.emit(["copy", to, where(o, by, its)]);
    }
    o.emit(["assume", thing, v, ["made", "literal"], false]);
    o.emit(["assume", nonNull, thing, ["same", nullVal(o)], false]);
    o.emit(["assume", other, nonNull, ["typeof", "object"], true]);
    let rest = other;
    for (const { is, q } of kept) {
      const one = o.temp(), no = o.temp();
      o.emit(["assume", one, rest, ["inst", is], true]);
      o.emit(["copy", to, where(o, q, one)]);
      o.emit(["assume", no, rest, ["inst", is], false]);
      rest = no;
    }
    const nonArr = o.temp(), plain = o.temp();
    o.emit(["assume", nonArr, rest, ["arr"], false]);
    o.emit(["assume", plain, nonArr, ["made", "numbers"], false]);
    o.emit(["copy", to, where(o, object, plain)]);
  };
  cloned(within, copies);
  cloned(element(o, items), each);
  // (what a list has under a name is copied with all that is in it)
  const named = o.temp(), theirs = o.temp();
  o.emit(["values", named, items]);
  cloned(named, theirs);
  o.emit(["putNamed", front, theirs]);
  holey(o, front, items);
  if (o.owns) o.emit(["defineIndex", front, prim(o, "str"), theirs]);
  o.emit(["obj", top, o.shape(ks)]);
  for (const k of ks) {
    const its = o.temp(), copy = o.temp(), lacks = o.temp();
    o.emit(["get", its, literal, k]);
    cloned(its, copy);
    o.emit(["define", top, k, copy]);
    if (o.unlisted(k)) o.emit(["copy", lacks, literal]); else o.emit(["assume", lacks, literal, ["has", k], false]);
    o.emit(["delete", where(o, top, lacks), k]);
  }
  const rest = o.temp(), more = o.temp(), copy = o.temp();
  o.emit(["obj", rest]);
  o.emit(["assign", rest, literal, [...ks]]);
  o.emit(["values", more, rest]);
  cloned(more, copy);
  o.emit(["defineIndex", top, prim(o, "str"), copy]);
  cloned(from, d, true);
  return true;
};

/** One of the library's own things, which there is once for all of the program: what the program did to it the library itself
 *  would find. (A number inherits from one, and no rule tells one from another.) */
export const theirOwn = (o: Out, d: number): void => o.emit(["protoOf", d, prim(o, "num")]);
/** An object that holds nothing of the program's, even when read through another name. */
export const opaque = (o: Out, d: number): void => o.emit(["assume", d, foreign(o), ["made", "outside"], true]);
/** `new Headers(from)` and `new URLSearchParams(from)` take a record or an iterable of pairs. Both the names and the values become texts.
 *  Neither the pairs nor the objects that gave the texts are kept. */
function pairsOfTexts(o: Out, from: number, name: string): void {
  // (Node reads what a function of the program's has, its prototype among them, and turns that into texts)
  const f = o.temp(), mine = o.temp();
  o.emit(["assume", f, from, ["typeof", "function"], true]);
  o.emit(["assume", mine, f, ["made", "outside"], false]);
  refusedWhere(o, mine, `a function given to ${name}, which reads what it has`);
  o.emit(["coerce", owned(o, from)]);
  o.emit(["coerce", iterate(o, iterate(o, from))]);
}

const ASKING = ["get", "has", "getOwnPropertyDescriptor"], KEYED = [...ASKING, "set", "defineProperty", "deleteProperty"], TRAPS = [...KEYED, "ownKeys", "apply", "construct", "getPrototypeOf", "setPrototypeOf", "isExtensible", "preventExtensions"];
/** A proxy is something from outside. What is done with it, by whomever, its handler is asked for, and gets the target and whatever
 *  that is done with. Where that has no answer it is done with the target, which has gone out for that. The handler itself nobody
 *  gets hold of. (That code from outside changes no class's prototype and nothing of the library's is taken for granted, and the
 *  program would do that here: `new Proxy(A.prototype, {}).m = f`.) */
const proxied: LibraryCall = (o, [to, by], d) => {
  if (to !== undefined) {
    const own = o.temp();
    for (const m of ["prototype", "shared"] as const) o.emit(["assume", own, to, ["made", m], true]);
    refusedWhere(o, own, "a proxy of a class's prototype or of one of the library's own things");
  }
  const all = o.stranger(), keys = o.temp();
  o.emit(["lib", all, to === undefined ? [] : [to]]);
  for (const t of ["string", "symbol"]) o.emit(["assume", keys, all, ["typeof", t], true]);
  if (by !== undefined) for (const m of TRAPS) {
    const f = read(o, by, m), asked = (name: number): number => { const r = o.temp(); o.emit(["call", r, f, by, [to ?? undef(o), name, all, all]]); return r; };
    // (the name may be one that no text spells which is made as the program runs: `instanceof` and `new` ask for `prototype`, an
    //  array's own methods for `constructor`, as the program may itself. Nobody else stores anything there. And it may be one of the
    //  symbols by which the library asks an object what it does)
    const names = o.temp(), more = [...(ASKING.includes(m) ? ["constructor"] : []), ...o.unmade].filter((k) => k !== "prototype");
    o.emit(["copy", names, KEYED.includes(m) ? keys : all]);
    if (ASKING.includes(m) || o.unmade.has("prototype")) o.emit(["const", names, "str", "prototype"]);
    const gives = asked(names);
    o.emit(["lib", o.temp(), [gives]]);
    // (that may be one of the library's own things, and does not look like any other for that. What the proxy itself inherits from is said
    //  by whoever asks for it)
    if (m !== "getPrototypeOf") o.given(gives);
    if (!more.length) continue;
    // (what is found there may be the library's: that everything from outside has under these names in any case)
    const others = o.temp(), mine = o.temp();
    for (const k of new Set(more)) o.emit(["const", others, "str", k]);
    if (ASKING.includes(m)) for (const k of SYMBOLS.values()) o.emit(["const", others, "sym", k]);
    o.emit(["assume", mine, asked(others), ["made", "shared"], false]);
    o.emit(["lib", o.temp(), [mine]]);
  }
  o.emit(["assume", d, all, ["made", "outside"], true]);
  return true;
};

/** The object at d, which has just been made, inherits from what stands at `from`. That is an instance, a prototype or an object of
 *  the program's. Below an array, a function or something that is none of the program's, it is one more thing from outside: whatever
 *  is asked of it may be found up there. */
export function below(o: Out, d: number, from: number, held = false): void {
  let mine = from;
  const other = o.temp(), given = o.temp(), thing = o.temp();
  for (const t of [["made", "outside"], ["typeof", "function"], ["arr"], ["made", "numbers"]] as const) {
    const rest = o.temp();
    o.emit(["assume", other, from, [...t], true]);
    o.emit(["assume", rest, mine, [...t], false]);
    mine = rest;
  }
  o.relink(d, mine);
  // (what the library has gives by its names what anything from outside gives by them)
  o.emit(["assume", given, other, ["made", "shared"], false]);
  o.under(d, other);
  // (and is asked, and called, for the object itself)
  o.emit(["lib", o.temp(), [given, where(o, d, given)]]);
  opaque(o, thing);
  o.emit(["copy", d, where(o, thing, other)]);
  if (!held) return;
  // (who has got the object already, as its constructor has, has it as it is: he finds what stands in a function or class of the program's, and in
  //  an array or something from outside, which goes out here, anything)
  const theirs = o.temp(), answers = o.temp(), any = o.temp();
  let ours = given;
  for (const t of [["made", "outside"], ["made", "library"], ["arr"], ["made", "numbers"]] as const) {
    const rest = o.temp();
    o.emit(["assume", theirs, other, [...t], true]);
    o.emit(["assume", rest, ours, [...t], false]);
    ours = rest;
  }
  o.relink(d, ours);
  o.emit(["obj", answers]);
  opaque(o, any);
  o.emit(["setIndex", answers, prim(o, "str"), any]);
  o.relink(d, where(o, answers, theirs));
}

/** Whatever the library keeps (`Out.keep`), and what is none of the program's. */
const anyKept = (o: Out): number => read(o, foreign(o), "reason");
/** Whoever waits is thrown the reason that a signal has been told. */
const givenUp = (o: Out): void => o.emit(["throw", anyKept(o)]);
/** That is the reason. (Where there is none it is an error of Node's.) */
function told(o: Out, why: number): void {
  const some = o.temp();
  o.emit(["assume", some, why, ["typeof", "undefined"], false]);
  o.keep(some);
}
/** A response that Node makes. */
const answered = (o: Out, d: number): void => o.emit(["new", d, o.classOf("Response"), []]);
export const libraryCalls = new Map<string, LibraryCall>(Object.entries({
  ...Object.fromEntries(promiseCalls),
  ...math,
  structuredClone: clone,
  "Response.json": (o, [v, options], d) => {
    if (v !== undefined) serialized(o, v);
    if (options !== undefined) data(o, [options]);
    answered(o, d);
    return true;
  },
  // (it reads both as `new Request` does)
  fetch: inPromise((o, args, d) => { data(o, args); givenUp(o); answered(o, d); return true; }),
  "AbortSignal.abort": (o, [why], d) => { if (why !== undefined) told(o, why); o.emit(["new", d, o.classOf("AbortSignal"), []]); return true; },
  "AbortSignal.any": (o, args, d) => { data(o, args); o.emit(["new", d, o.classOf("AbortSignal"), []]); return true; },
  "AbortSignal.timeout": (o, args, d) => { data(o, args); o.emit(["new", d, o.classOf("AbortSignal"), []]); return true; },
  "Response.redirect": (o, args, d) => { coerce(o, args.slice(0, 2)); answered(o, d); return true; },
  "Response.error": (o, _args, d) => { answered(o, d); return true; },
  "console.log": print, "console.error": print, "console.warn": print, "console.info": print, "console.debug": print, "console.dir": dir,
  String: toString,
  Number: toNumber,
  Boolean: isIt,
  parseInt: toNumber, parseFloat: toNumber, isNaN: toBoolean, isFinite: toBoolean,
  "Number.parseInt": toNumber, "Number.parseFloat": toNumber,
  // (these look at the value's kind and turn nothing into a primitive)
  "Number.isInteger": isIt, "Number.isSafeInteger": isIt, "Number.isNaN": isIt, "Number.isFinite": isIt, "Object.is": isIt, "Array.isArray": isIt, "ArrayBuffer.isView": isIt,
  "RegExp.escape": toString,
  "String.fromCharCode": toString, "String.fromCodePoint": toString,
  "URL.canParse": (o, args, d) => { coerce(o, args); o.emit(["prim", d, "bool"]); return true; },
  "URL.parse": (o, args, d) => { coerce(o, args); o.emit(["new", d, o.classOf("URL"), []]); o.emit(["null", d]); return true; },
  "URL.createObjectURL": (o, args, d) => { data(o, args); o.emit(["prim", d, "str"]); return true; },
  "URL.revokeObjectURL": (o, args, d) => { coerce(o, args); o.emit(["undef", d]); return true; },
  "Date.now": clock, "performance.now": clock, "Proxy.revocable": proxied,
  "JSON.parse": (o, [text, by], d, [said]) => {
    if (text !== undefined) o.emit(["coerce", text]);
    if (said && by === undefined) try { o.emit(["copy", d, written(o, JSON.parse(said))]); return true; } catch { /* (it throws there too) */ }
    const { v, holder } = outOfJson(o, by === undefined ? o.looked() : []);
    if (by !== undefined) {
      // (it is given each value with what holds it and the text it was read from, and what it makes of one stands there
      //  afterwards)
      const f = o.temp(), from = o.temp();
      o.emit(["assume", f, by, ["typeof", "function"], true]);
      o.emit(["obj", from]);
      o.emit(["define", from, "source", prim(o, "str")]);
      // (it may change what holds the value, which is its `this`: each value is read when its turn comes, and is undefined where it
      //  is gone, and an object that has been put there is gone through as well)
      const inner = o.temp();
      o.emit(["undef", v]);
      o.emit(["assume", inner, v, ["typeof", "object"], true]);
      o.emit(["copy", holder, inner]);
      o.emit(["copy", v, owned(o, holder)]);
      const said = o.temp(), on = objectsOf(o, holder), none = o.temp(), listed = o.temp(), less = o.temp();
      o.emit(["call", said, f, holder, [prim(o, "str"), v, from]]);
      o.emit(["copy", v, said]);
      // (that may be something the program has had before: what is said is stored there, and undefined takes the property away)
      o.emit(["defineIndex", on, prim(o, "str"), said]);
      o.emit(["assume", none, said, ["typeof", "undefined"], true]);
      // (only what is listed has its turn. Of a class's prototype that is no method, unless the program has defined one anew: what
      //  else it was given may be missing anyway)
      if (o.redefines) o.emit(["copy", listed, on]); else o.emit(["assume", listed, on, ["made", "prototype"], false]);
      o.emit(["assume", less, listed, ["there", none], true]);
      o.emit(["delete", less, null]);
    }
    o.emit(["copy", d, v]);
    return true;
  },
  "JSON.stringify": (o, [v, by], d) => {
    if (v !== undefined) serialized(o, v, by);
    o.emit(["prim", d, "str"]);
    // (there is no text for undefined, a function and a symbol, nor where a `toJSON` or the function that is asked gives one of these)
    const none = o.temp(), nothing = o.temp(), textless = (q: number): void => { for (const t of ["undefined", "symbol"]) o.emit(["assume", none, q, ["typeof", t], true]); o.emit(["copy", none, functionsOf(o, q)]); };
    if (v === undefined || by !== undefined) o.emit(["undef", none]);
    else {
      const calls = o.temp(), json = o.temp();
      textless(v);
      o.emit(["assume", calls, v, ["prop", "toJSON", ["typeof", "function"]], true]);
      o.emit(["callm", json, calls, "toJSON", [prim(o, "str")]]);
      textless(json);
    }
    o.emit(["undef", nothing]);
    o.emit(["assume", d, nothing, ["there", none], true]);
    return true;
  },
  // (listing them asks no getter for its value)
  "Object.keys": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, shownNames(o, v, o.told(0)))]); return true; },
  "Object.values": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, owned(o, v))]); return true; },
  "Object.entries": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, pair(o, shownNames(o, v, o.told(0)), owned(o, v)))]); return true; },
  // (what is stored in a frozen object later throws: that it goes there all the same is more than happens)
  "Object.freeze": itsArgument, "Object.seal": itsArgument, "Object.preventExtensions": itsArgument,
  "Object.assign": (o, [to, ...from], d) => {
    if (to === undefined) return false;
    // (an object that a literal has made gets each value under its own name, as long as no such object has a setter. Another, and one
    //  with a setter, is given those by their names that a type here tells of, and what there may be besides under any)
    const literal = o.temp(), other = o.temp();
    o.emit(["assume", literal, to, ["made", "literal"], true]);
    o.emit(["assume", other, to, ["made", "literal"], false]);
    const ks = [...new Set([to, ...from].flatMap((_, i) => o.told(i)))];
    for (const [i, s] of from.entries()) {
      copying(o, s);
      const name = alsoSymbols(o, listed(o, s), s), own = o.temp(), rest = o.temp(), more = o.temp(), by = o.settable.size ? to : other;
      if (by === other) o.puts(literal, s, i + 1);
      if (ks.length) { o.emit(["obj", own]); o.emit(["assign", own, s, []]); }
      for (const k of ks) { const x = o.temp(); o.emit(["own", x, own, k]); o.emit(["set", by, k, x]); }
      o.emit(["obj", rest]); o.emit(["assign", rest, s, [...ks]]); o.emit(["values", more, rest]);
      o.emit(ks.length ? ["setIndex", by, name, more, false, ks] : ["setIndex", by, name, more]);
    }
    for (const t of ["object", "function"]) o.emit(["assume", d, to, ["typeof", t], true]);
    // (a primitive is given back in a wrapper, a new object of the library's, which has what it is given)
    const alone = o.temp(), object = o.temp();
    for (const t of ["string", "number", "boolean", "bigint"]) o.emit(["assume", alone, to, ["typeof", t], true]);
    opaque(o, object);
    const wrapper = where(o, object, alone);
    for (const s of from) o.emit(["setIndex", wrapper, prim(o, "num"), owned(o, s)]);
    o.emit(["copy", d, wrapper]);
    return true;
  },
  // (with a third argument the object inherits from what stands under `prototype` there, from the beginning on: for the constructor
  //  that makes it `this` is an instance of another class then. Where that is no object it inherits what every object does. A
  //  constructor from outside is told by whom it is to be made, and makes there what it likes)
  "Reflect.construct": (o, args, d) => {
    const [f, list, by] = args;
    if (f === undefined || list === undefined) return false;
    construct(o, d, f, o.applied(0, list));
    o.instead(d, f);
    if (by === undefined) return true;
    o.madeFor(by);
    const theirs = o.temp(), mine = o.temp(), made = o.temp(), proto = read(o, by, "prototype"), other = o.temp(), none = o.temp(), from = o.temp();
    o.emit(["assume", theirs, f, ["made", "outside"], true]);
    o.emit(["lib", o.temp(), [where(o, by, theirs)]]);
    for (const t of ["object", "function"]) o.emit(["assume", from, proto, ["typeof", t], true]);
    o.emit(["assume", other, proto, ["typeof", "object"], false]);
    o.emit(["assume", none, other, ["typeof", "function"], false]);
    o.emit(["assume", none, proto, ["same", nullVal(o)], true]);
    o.emit(["copy", from, where(o, nullVal(o), none)]);
    o.emit(["assume", mine, f, ["made", "outside"], false]);
    construct(o, made, mine, o.applied(0, list));
    below(o, made, from, true);
    o.emit(["copy", d, made]);
    return true;
  },
  "Object.fromEntries": (o, [from], d) => {
    if (from === undefined) return false;
    const x = iterate(o, from);
    o.emit(["obj", d]);
    o.emit(["setIndex", d, read(o, x, "0"), read(o, x, "1")]);
    return true;
  },
  // (nobody above has anything under a name there: what is asked for is a list of what was handed over, or nothing)
  "Object.groupBy": (o, [from, f], d) => {
    if (from === undefined || f === undefined) return false;
    const { key, list } = grouped(o, from, f);
    o.emit(["obj", d, o.shape([BARE])]);
    o.relink(d, undefined);
    o.emit(["setIndex", d, key, list]);
    return true;
  },
  "Map.groupBy": (o, [from, f], d) => {
    if (from === undefined || f === undefined) return false;
    const { key, list } = grouped(o, from, f);
    o.emit(["new", d, o.classOf("Map"), []]);
    o.emit(["set", d, KEYS, key]);
    o.emit(["set", d, VALUES, list]);
    return true;
  },
  "Object.create": (o, [from, all], d, said) => {
    if (said[0] === null || from === undefined) {
      o.emit(["obj", d, o.shape([BARE])]);
      o.relink(d, undefined);
    } else { o.emit(["obj", d]); below(o, d, from); }
    const copied = all === undefined ? undefined : o.copied();
    if (copied) {
      // (the values under any name, and the accessors each under its own)
      const plain = o.temp(), its = o.temp();
      o.emit(["obj", plain]);
      o.emit(["values", its, copied.from]);
      o.emit(["define", plain, "value", its]);
      o.emit(["define", plain, "enumerable", prim(o, "bool")]);
      defined(o, d, prim(o, "str"), undefined, plain);
      for (const k of copied.names) defined(o, d, prim(o, "str"), k, descriptor(o, copied.from, undefined, k));
    } else if (all !== undefined) defined(o, d, prim(o, "str"), undefined, owned(o, all));
    return true;
  },
  // (of a primitive it changes nothing, and gives that back)
  "Object.setPrototypeOf": (o, [v, by], d) => { o.relink(v ?? undef(o), by ?? undef(o)); o.emit(["copy", d, v ?? undef(o)]); return true; },
  "Reflect.setPrototypeOf": (o, [v, by], d) => { o.relink(v ?? undef(o), by ?? undef(o)); o.emit(["prim", d, "bool"]); return true; },
  "Error.isError": isIt, "Error.captureStackTrace": (o, [given], d) => { if (given !== undefined) { // (without an object it throws)
    const e = o.temp(); o.emit(["assume", e, given, ["typeof", "undefined"], false]); o.emit(["define", e, "stack", prim(o, "str")]); headed(o, e); } o.emit(["undef", d]); return true; },
  "Object.isFrozen": isIt, "Object.isSealed": isIt, "Object.isExtensible": isIt,
  "Object.hasOwn": (o, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "bool"]); return true; },
  // (the object is given back by Object's, and Reflect's say whether it went)
  // (what is not given is undefined, and the call throws: then it makes nothing)
  "Object.defineProperty": (o, [to, key, desc], d, _said, _more, keys) => { defined(o, to ?? undef(o), key ?? undef(o), keys?.[1] ?? (key === undefined ? "undefined" : undefined), desc ?? undef(o), 2); o.emit(["copy", d, to ?? undef(o)]); return true; },
  "Reflect.defineProperty": (o, [to, key, desc], d, _said, _more, keys) => { defined(o, to ?? undef(o), key ?? undef(o), keys?.[1] ?? (key === undefined ? "undefined" : undefined), desc ?? undef(o), 2); o.emit(["prim", d, "bool"]); return true; },
  // (each of what the second has itself is a descriptor, under a name that nobody here knows)
  "Object.defineProperties": (o, [to, all], d) => { defined(o, to ?? undef(o), all === undefined ? undef(o) : alsoSymbols(o, listed(o, all), all), undefined, owned(o, all ?? undef(o))); o.emit(["copy", d, to ?? undef(o)]); return true; },
  "Object.getOwnPropertyDescriptor": (o, [v, key], d, _said, _more, keys) => { if (v !== undefined) o.emit(["copy", d, descriptor(o, v, key, keys?.[1] ?? (key === undefined ? "undefined" : undefined))]); o.emit(["undef", d]); return true; },
  "Reflect.getOwnPropertyDescriptor": (o, [v, key], d, _said, _more, keys) => { if (v !== undefined) o.emit(["copy", d, descriptor(o, v, key, keys?.[1] ?? (key === undefined ? "undefined" : undefined))]); o.emit(["undef", d]); return true; },
  "Object.getOwnPropertyDescriptors": (o, [v], d) => { o.emit(["obj", d]); if (v !== undefined) { librarySymbols(o, v); o.emit(["setIndex", d, prim(o, "str"), descriptor(o, v, undefined, undefined)]); unmade(o, v, true, (k, there) => o.emit(["define", d, k, where(o, descriptor(o, v, undefined, k), there)])); } return true; },
  // (what the object inherits from: of an instance its class's prototype, of a prototype or a class the one above)
  "Object.getPrototypeOf": (o, [v], d) => { prototypeOf(o, d, v ?? undef(o)); return true; },
  "Reflect.getPrototypeOf": (o, [v], d) => { prototypeOf(o, d, v ?? undef(o)); return true; },
  "Object.getOwnPropertyNames": (o, [v], d) => { if (v === undefined) return false; o.emit(["copy", d, listOf(o, listed(o, v, true))]); return true; },
  "Object.getOwnPropertySymbols": (o, [v], d) => { if (v !== undefined) librarySymbols(o, v); o.emit(["copy", d, listOf(o, ownSymbolsOf(o, v))]); return true; },
  "Reflect.ownKeys": (o, [v], d) => { if (v === undefined) return false; librarySymbols(o, v); o.emit(["copy", d, listOf(o, copied(o, listed(o, v, true), ownSymbolsOf(o, v)))]); return true; },
  "Reflect.has": (o, args, d) => { coerce(o, args.slice(1, 2)); o.emit(["prim", d, "bool"]); return true; },
  // (with a receiver of its own a getter gets another `this`: that is left to what calls all that has gone out. But what is read may
  //  be one of the library's own things, which no such code hands on)
  "Reflect.get": (o, [v, key, ...rest], d, _said, _more, keys) => {
    if (v === undefined) return false;
    const k = keys?.[1];
    const x = o.temp();
    o.emit(k !== undefined ? ["get", x, v, k] : ["index", x, v, key ?? undef(o)]);
    o.emit(["copy", d, o.alsoPut(x, k)]);
    if (rest.length) forAnother(o, v, ARRAY_GETTERS);
    return !rest.length;
  },
  // (and with one of its own it is that which gets the property, whatever setter it has. The setters of the object are left to the same)
  "Reflect.set": (o, [v, key, value, ...rest], d, _said, _more, keys) => {
    if (v === undefined) return false;
    const k = keys?.[1], w = value ?? undef(o), [to] = rest;
    if (to === undefined) o.emit(k !== undefined ? ["set", v, k, w] : ["setIndex", v, key ?? undef(o), w]);
    else { const on = objectsOf(o, to); if (k !== undefined && namesElement(k)) { const lists = o.temp(); o.emit(["assume", lists, on, ["arr"], true]); o.holes(lists); } o.emit(k !== undefined ? ["define", on, k, w] : ["defineIndex", on, key ?? undef(o), w]); forAnother(o, v, ARRAY_SETTERS); }
    o.emit(["prim", d, "bool"]);
    return !rest.length;
  },
  // (what is deleted the lowering has been told of)
  "Reflect.deleteProperty": (o, args, d, _said, _more, keys) => { o.emit(["delete", args[0] ?? undef(o), keys?.[1] ?? null]); coerce(o, args.slice(1, 2)); o.emit(["prim", d, "bool"]); return true; },
  "Reflect.isExtensible": isIt, "Reflect.preventExtensions": isIt,
  "Array.from": (o, [from, f, self], d) => {
    if (from === undefined) return false;
    const x = elements(o, from);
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
  "Array.of": arrayOf,
  BigInt: toBigInt, "BigInt.asIntN": toBigInt, "BigInt.asUintN": toBigInt,
  Symbol: (o, args, d) => all(o, args, d, "sym"), "Symbol.for": (o, args, d) => all(o, args, d, "sym"),
  "Symbol.keyFor": (o, _args, d) => { o.emit(["prim", d, "str"]); o.emit(["undef", d]); return true; },
  "Date.UTC": toNumber, "Date.parse": toNumber, Date: (o, _args, d) => { o.emit(["prim", d, "str"]); return true; },
  encodeURIComponent: toString, decodeURIComponent: toString, encodeURI: toString, decodeURI: toString, atob: toString, btoa: toString,
  setTimeout: timer, setInterval: timer, clearTimeout: forgets, clearInterval: forgets,
  queueMicrotask: (o, [f], d) => { if (f !== undefined) later(o, f, []); o.emit(["undef", d]); return true; },
  // (an array of numbers is shared by threads, and each of these gives what it has had there; the typed array itself is never coerced)
  ...Object.fromEntries(["load", "store", "add", "sub", "and", "or", "xor", "exchange", "compareExchange", "notify"].map((k): [string, LibraryCall] => [`Atomics.${k}`, (o, args, d) => all(o, args.slice(1), d, "num")])),
  "Atomics.wait": (o, args, d) => all(o, args.slice(1), d, "str"), "Atomics.isLockFree": toBoolean,
  ...Object.fromEntries(ERRORS.map((k): [string, LibraryCall] => [k, (o, args, d) => { o.emit(["new", d, o.classOf(k), (OF_ERRORS.has(k) ? [0, 1, 2] : [0, 1]).map((i) => args[i] ?? undef(o))]); return true; }])),
  ...Object.fromEntries(NUMBERS.flatMap((k): [string, LibraryCall][] => [
    [`${k}.from`, (o, [from, f, self], d) => {
      if (from === undefined) return false;
      const x = numbers(o, from);
      if (f !== undefined) { const y = o.temp(); o.emit(["call", y, f, self ?? undef(o), [x, prim(o, "num")]]); o.emit(["coerce", y]); }
      makeNums(o, d, k);
      return true;
    }],
    [`${k}.of`, (o, args, d) => { coerce(o, args); makeNums(o, d, k); return true; }],
  ])),
} satisfies Record<string, LibraryCall>));

/** A wrapper keeps only the primitive. It is an object from outside, so asking it for a property is allowed,
 *  giving it one of the program's to keep is not. Boolean tests its argument without asking it for anything. */
const wrapped = (convert: boolean): LibraryCall => (o, [v], d) => {
  if (convert) coerce(o, [v]);
  o.emit(["assume", d, foreign(o), ["made", "outside"], true]);
  return true;
};
/** `RegExp(x)` without `new` gives back what it is given, where that is a pattern: it asks for the constructor. */
const regexp: LibraryCall = (o, [pattern, flags], d) => {
  o.emit(["new", d, o.classOf("RegExp"), [pattern ?? undef(o), flags ?? undef(o)]]);
  if (pattern !== undefined) {
    const object = o.temp();
    for (const t of ["object", "function"]) o.emit(["assume", object, pattern, ["typeof", t], true]);
    read(o, object, "constructor");
    o.emit(["copy", d, object]);
  }
  return true;
};

/** `Object(x)`, with `new` or without it: an object stays what it is, any other value gets a wrapper, and undefined and null give a new object. */
const asObject: LibraryCall = (o, [x], d) => {
  const v = x ?? undef(o), none = o.temp(), fresh = o.temp();
  o.emit(["copy", d, boxed(o, v)]);
  o.emit(["assume", none, v, ["typeof", "undefined"], true]);
  o.emit(["assume", none, v, ["same", nullVal(o)], true]);
  o.emit(["obj", fresh]);
  o.emit(["copy", d, where(o, fresh, none)]);
  return true;
};
/** Constructors that can be called without `new` too. Only by name: as a function in the IR, Array would say
 *  that no array is an instance of it. */
export const alsoCalled = new Map<string, LibraryCall>([["Array", array], ["RegExp", regexp], ["Object", asObject]]);

/** Fresh `ArrayBuffer` and `SharedArrayBuffer` instances (optionally gated on `gate` being inhabited). */
function freshBuffer(o: Out, name: "ArrayBuffer" | "SharedArrayBuffer", gate?: number): number {
  const b = o.temp();
  o.emit(["new", b, o.classOf(name, gate), []]);
  return b;
}
export const freshArrayBuffer = (o: Out, gate?: number): number => freshBuffer(o, "ArrayBuffer", gate);
export const freshSharedArrayBuffer = (o: Out, gate?: number): number => freshBuffer(o, "SharedArrayBuffer", gate);
/** A fresh TypedArray / Buffer backed by `buf` (defaults to a fresh `ArrayBuffer`). `of` says which kind of array it is, by its name or by a place
 *  that has the names. Returns the fresh temp holding it. */
export function makeNums(o: Out, d: number, of: string | number, buf: number = freshArrayBuffer(o)): number {
  const r = o.temp();
  o.emit(["nums", r]);
  o.emit(["define", r, OF, typeof of === "string" ? textual(o, of) : of]);
  o.emit(["define", r, "buffer", buf]);
  o.emit(["define", r, "parent", buf]);
  o.emit(["copy", d, r]);
  return r;
}
/** Buffer values that `new DataView(from)` accepts: `ArrayBuffer`, `SharedArrayBuffer`, or either from outside. */
function bufferOf(o: Out, from: number): number {
  const ab = o.temp(), sab = o.temp(), ext = o.temp();
  o.emit(["assume", ab, from, ["inst", o.classOf("ArrayBuffer")], true]);
  o.emit(["assume", sab, from, ["inst", o.classOf("SharedArrayBuffer")], true]);
  o.emit(["assume", ext, from, ["made", "outside"], true]);
  return copied(o, ab, sab, ext, freshArrayBuffer(o, ext), freshSharedArrayBuffer(o, ext));
}
/** A fresh TypedArray / Buffer constructed from `from`: preserves a `SharedArrayBuffer` or `ArrayBuffer` backing,
 *  allows both when `from` comes from outside, and allocates a fresh `ArrayBuffer` for lengths, iterables, and TypedArrays. */
export function numsFrom(o: Out, d: number, of: string, from: number | undefined, pooled?: number): number {
  if (from === undefined) return makeNums(o, d, of, pooled !== undefined ? copied(o, pooled, freshArrayBuffer(o)) : freshArrayBuffer(o));
  const r1 = o.temp(), r2 = o.temp(), r3 = o.temp();
  o.emit(["assume", r1, from, ["inst", o.classOf("ArrayBuffer")], false]);
  o.emit(["assume", r2, r1, ["inst", o.classOf("SharedArrayBuffer")], false]);
  o.emit(["assume", r3, r2, ["made", "outside"], false]);
  const fresh = pooled !== undefined ? copied(o, where(o, pooled, r2), freshArrayBuffer(o, r3)) : freshArrayBuffer(o, r3);
  return makeNums(o, d, of, copied(o, bufferOf(o, from), fresh));
}
const textual = (o: Out, k: string): number => { const d = o.temp(); o.emit(["const", d, "str", k]); return d; };
/** Which kind of array it is, and so is what `slice` makes of it; and what is made anew without asking the array's class: a `Uint8Array` where that
 *  is a `Buffer`. */
const kindOf = (o: Out, a: number): number => { const d = o.temp(); o.emit(["own", d, a, OF]); return d; };
function kindAnew(o: Out, a: number): number {
  const k = kindOf(o, a), buffer = textual(o, "Buffer"), d = o.temp(), is = o.temp();
  o.emit(["assume", d, k, ["same", buffer], false]);
  o.emit(["assume", is, k, ["same", buffer], true]);
  o.emit(["copy", d, where(o, textual(o, "Uint8Array"), is)]);
  return d;
}

/** `new X(...)` of the library's, besides its classes. */
export const libraryNews = new Map<string, LibraryCall>(Object.entries({
  Array: array, Object: asObject, Proxy: proxied,
  String: wrapped(true), Number: wrapped(true), Boolean: wrapped(false),
  // (from a number, from what can be iterated or has elements under their indices, or over a buffer; primitives only undergo ToIndex)
  ...Object.fromEntries(NUMBERS.map((k): [string, LibraryCall] => [k, (o, [from, ...args], d) => {
    if (from !== undefined) {
      const obj = o.temp(), nonAb = o.temp(), nonBuf = o.temp();
      for (const t of ["object", "function"]) o.emit(["assume", obj, from, ["typeof", t], true]);
      o.emit(["assume", nonAb, obj, ["inst", o.classOf("ArrayBuffer")], false]);
      o.emit(["assume", nonBuf, nonAb, ["inst", o.classOf("SharedArrayBuffer")], false]);
      numbers(o, nonBuf);
    }
    coerce(o, args);
    numsFrom(o, d, k, from);
    return true;
  }])),
} satisfies Record<string, LibraryCall>));

/** What stands under a name: a primitive of a kind, something from outside, or what is made once and is the same thing
 *  wherever it is named. */
export type Constant = PKind | "outside" | ((o: Out, d: number) => void);
export const libraryConstants = new Map<string, Constant>(Object.entries({
  NaN: "num", Infinity: "num", "performance.timeOrigin": "num",
  ...Object.fromEntries([...SYMBOLS.keys()].map((k): [string, Constant] => [`Symbol.${k}`, "sym"])),
  ...Object.fromEntries(NUMBERS.map((k): [string, Constant] => [`${k}.BYTES_PER_ELEMENT`, "num"])),
  ...Object.fromEntries(LEGACY.map((k): [string, Constant] => [`RegExp.${k}`, "str"])),
  "Math.PI": "num", "Math.E": "num", "Math.LN2": "num", "Math.LN10": "num", "Math.LOG2E": "num", "Math.LOG10E": "num",
  "Math.SQRT2": "num", "Math.SQRT1_2": "num",
  "Number.MAX_SAFE_INTEGER": "num", "Number.MIN_SAFE_INTEGER": "num", "Number.MAX_VALUE": "num", "Number.MIN_VALUE": "num",
  "Number.EPSILON": "num", "Number.POSITIVE_INFINITY": "num", "Number.NEGATIVE_INFINITY": "num", "Number.NaN": "num",
} satisfies Record<string, Constant>));

/** The array's methods that take any number of arguments, and from which on they are alike. */
export const alike = new Map([["push", 0], ["unshift", 0], ["concat", 0], ["splice", 2], ["toSpliced", 2]]);

/** The array's methods, `a` the array. */
// A borrowed method works on the elements read by index. Its callback sees the receiver itself.
interface ArrayOut extends Out { receiver?: number }
export type ArrayCall = (o: ArrayOut, a: number, args: number[], d: number) => void;

/** One of its elements, or undefined: there may be none. */
export const element = (o: Out, a: number): number => { const x = o.temp(); o.emit(["elem", x, a]); return x; };
/** Something stands there if the list may have a hole. (What a method of one from outside gives is something from outside anyway. A caller hands over
 *  none that has one, and where the program leaves one there is an undefined: `leave` in src/lower.ts.) */
function holesOf(o: Out, a: number): number {
  const all = o.temp(), typed = o.temp(), left = o.temp();
  o.emit(["assume", all, a, ["sparse"], true]);
  if (!o.called) return all;
  o.emit(["assume", typed, a, ["made", "typed"], true]);
  o.emit(["own", left, typed, "0"]);
  o.emit(["assume", all, left, ["typeof", "undefined"], true]);
  return all;
}
/** What is made of the list has a hole where that has one. (An undefined one that is there is none: a function is called with it.) */
function holey(o: Out, r: number, a: number): number {
  const holes = holesOf(o, a);
  o.holes(where(o, r, holes));
  return holes;
}
/** Its elements change places, and so do its holes: there may be one where something has been from the beginning. (Whether one is there nobody
 *  knows of a caller's list anyway.) */
const moves = (o: Out, a: number): void => { const sparse = o.temp(); o.emit(["putElem", a, element(o, a)]); o.emit(["assume", sparse, a, ["sparse"], true]); o.holes(sparse); };
export const prim = (o: Out, k: PKind): number => { const x = o.temp(); o.emit(["prim", x, k]); return x; };
/** What of the value is an object of any kind: undefined, null and a primitive have nothing, whether asked for a name or not. */
export const objectsOf = (o: Out, v: number): number => { const d = o.temp(); for (const b of [true, false]) o.emit(["assume", d, v, ["has", "toString"], b]); return d; };
/** What of the value is truthy (`Boolean(v)`). */
function holds(o: Out, v: number): number {
  const d = o.temp();
  o.emit(["assume", d, v, ["truthy"], true]);
  return d;
}
/** No rule where something stands at x: the library makes a function that says so, and calls it only then. */
export function refusedWhere(o: Out, x: number, why: string): void {
  const f = o.temp(), g = o.temp(), none = o.temp();
  o.emit(["fn", f, o.code(0, (o) => o.emit(["norule", why]))]);
  o.emit(["assume", g, f, ["there", x], true]);
  o.emit(["undef", none]);
  o.emit(["call", o.temp(), g, none, []]);
}
/** The program's arrays among these: `Array.prototype` keeps no accessor so (`ofArrays`). */
function arraysOf(o: Out, v: number): number {
  const lists = o.temp(), own = o.temp();
  o.emit(["assume", lists, v, ["arr"], true]);
  o.emit(["assume", own, lists, ["made", "shared"], false]);
  return own;
}
/** An array's accessor would run there for something else than the array. */
function forAnother(o: Out, v: number, which: string): void {
  if (!o.accessors.size) return;
  const f = o.temp(), some = o.temp();
  o.emit(["own", f, arraysOf(o, v), which]);
  o.emit(["assume", some, f, ["has", "toString"], true]);
  refusedWhere(o, some, "an array's accessor that runs for another `this`");
}
/** What has these at the front of its path calls nobody but what it is given. All else that the library has may call what it keeps:
 *  `console.log` asks a stream, whose listeners the program may have written. */
export const OF_THE_LANGUAGE = /^(?:Array|ArrayBuffer|Atomics|BigInt|BigInt64Array|BigUint64Array|Boolean|DataView|Date|Error|Float32Array|Float64Array|Function|Int16Array|Int32Array|Int8Array|Intl|Iterator|JSON|Map|Math|Number|Object|Promise|Proxy|Reflect|RegExp|Set|SharedArrayBuffer|String|Symbol|Uint16Array|Uint32Array|Uint8Array|Uint8ClampedArray|WeakMap|WeakRef|WeakSet|decodeURI|decodeURIComponent|encodeURI|encodeURIComponent|isFinite|isNaN|parseFloat|parseInt)(?:\.|$)/;
/** What the library has that nobody has written out here is taken to do with what it is given what code from outside may do, and
 *  to give what such code gives. These do more than that: they change what something inherits from, put an accessor or a number on
 *  whatever is their `this`, run a text that may see the program's own variables, hand out the library's own modules, or make a
 *  symbol that the library asks for. */
export const UNLIKE = /^(eval|(Object|Reflect)\.setPrototypeOf|Object\.prototype\.__define[GS]etter__|Buffer\.prototype\.(swap|write)\w+|node:diagnostics_channel\.Channel\.prototype\.(subscribe|bindStore)|process\.(getBuiltinModule|binding|_linkedBinding|dlopen|mainModule)|node:(util\.(inherits|_extend)|(module|vm|repl|inspector|test)\b.*))(\.(call|apply|bind))*$/;
/** What these do no code from outside is taken to do of itself: they give something another prototype, be it as they make it, or
 *  put a name on whatever it is. Where the program lets one get there (`f.call.call(Object.setPrototypeOf, Object, x, y)`), it is
 *  called with all that is there, like a function of the program's. */
export const DOING_MORE: ReadonlySet<string> = new Set(["Object.setPrototypeOf", "Reflect.setPrototypeOf", "Object.assign", "Object.defineProperty", "Object.defineProperties", "Reflect.defineProperty", "Reflect.set", "Reflect.construct"]);
export function unwritten(o: Out, path: string, args: readonly number[], d: number): void {
  // (nothing that the language itself has puts anything on its `this` but what is in the list above. Others do (`EventEmitter.call(x)`):
  //  it is as if something from outside were called for that. And `Function.prototype.call.bind(f)` calls whatever it is given)
  for (const q of (!OF_THE_LANGUAGE.test(path) || path.startsWith("Function.prototype.")) && /\.(call|apply|bind)$/.test(path) ? args.slice(0, 1) : []) {
    o.emit(["call", o.temp(), o.nobodys(), q, [...args]]);
  }
  o.stranger();
  o.emit(["lib", d, [...args]]);
}
/** These put the elements on what a constructor makes that is their `this`: as a value one may be called with any. */
export const FILLING = /^Array\.(from|of)/;
/** A function or a class of the library's, one of its prototypes, something from outside and an instance of some classes may have
 *  symbols of the library's as their own (`Symbol.species`). Who has got hold of one can put something of his own where the
 *  library looks, and read what nobody here knows: there is no rule for that. Those of the program it writes out. */
const librarySymbols = (o: Out, v: number): void => {
  const f = o.temp(), own = o.temp();
  // (what whoever calls the module hands over may have any of them: see `Told`)
  o.emit(["assume", own, v, ["made", "typed"], false]);
  for (const m of ["library", "outside", "theirs"] as const) o.emit(["assume", f, own, ["made", m], true]);
  for (const k of COUNTED) if (o.names(k)) builtBy(o, f, v, k);
  refusedWhere(o, f, "the symbols of something of the library's or from outside, the library's among them");
};
/** The symbols under which the thing has something itself. One of the library's that the program names may be any of them (`aliased` in
 *  lower.ts), and of those that a proxy's trap was told this says which they are. (What gives it an accessor under a name that is worked
 *  out gives it a value there, too: `defined`.) */
function ownSymbolsOf(o: Out, v: number | undefined): number {
  const all = prim(o, "sym");
  if (v !== undefined && o.proxies) for (const k of SYMBOLS.values()) {
    const own = o.temp(), symbol = o.temp();
    o.emit(["own", own, v, k]);
    o.emit(["const", symbol, "sym", k]);
    o.emit(["copy", all, where(o, symbol, own)]);
  }
  return all;
}
/** The library's classes on whose prototypes the members are counted, and whose instances have something of their own under
 *  symbols, which is counted too: who copies one gets that. */
const COUNTED = ["TextEncoder", "TextDecoder", "Blob", "AbortSignal"];
/** What of it that class has built, or one below it: not what only inherits from its prototype. */
function builtBy(o: Out, d: number, v: number, k: string): void {
  const built = o.temp();
  o.emit(["assume", built, v, ["made", "literal"], false]);
  o.emit(["assume", d, built, ["inst", o.classOf(k)], true]);
}
/** So copying has no rule where one of those may be what is copied. (The library itself reads what stands under a text.) */
export function copying(o: Out, from: number): void {
  const ks = COUNTED.filter((k) => o.names(k));
  if (!ks.length) return;
  // (of the prototypes of the library's it takes any: which one it is no test here tells)
  const x = o.temp();
  o.emit(["assume", x, from, ["made", "theirs"], true]);
  for (const k of ks) builtBy(o, x, from, k);
  refusedWhere(o, x, "copying what an object of the library's has itself");
}
/** What `Object.defineProperty(to, key, desc)` reads of the descriptor, by [[Get]] as the library does, so that its getters
 *  run, and what the object gets of it: a value of its own under the name, or an accessor of a function of the program's.
 *  A function from outside would be called with the program's object, which has no rule, and no more has an accessor under a
 *  name that is worked out where the program was not seen to give one. Whether the property can be written, counted or defined again takes nothing away
 *  from what may stand anywhere, and what a store into it throws is the engine's error, which every catch has. */
function defined(o: Out, to: number, key: number, k: string | undefined, desc: number, idx?: number): void {
  const counted = read(o, desc, "enumerable");
  read(o, desc, "configurable");
  const given = read(o, desc, "value");
  read(o, desc, "writable");
  const get = read(o, desc, "get"), set = read(o, desc, "set");
  // (where there is a getter the property has no value: one that is said as well is an error)
  const none = o.temp(), value = o.temp();
  o.emit(["assume", none, get, ["typeof", "function"], false]);
  o.emit(["assume", value, given, ["there", none], true]);
  let at = objectsOf(o, to);
  // (where the descriptor says nothing of a value, what is there already keeps what it has. Of what may not be there it is undefined)
  if (k !== undefined && idx !== undefined && o.leaves(idx, k)) { const lack = o.temp(); o.emit(["assume", lack, at, ["born", k], false]); at = lack; }
  // (the length of an array is there from the beginning: it becomes another number, and who gives it an accessor gets an error)
  if (k === "length") {
    const lists = o.temp(), others = o.temp();
    o.emit(["assume", lists, at, ["arr"], true]);
    o.emit(["set", lists, k, value]);
    o.emit(["assume", others, at, ["arr"], false]);
    at = others;
  }
  // (what an accessor of it may give is read anew where it has been tested: it is defined under the name as well)
  if (k !== undefined && namesElement(k)) {
    const lists = o.temp();
    o.emit(["assume", lists, at, ["arr"], true]);
    o.holes(lists);
  }
  o.emit(k === undefined ? ["defineIndex", at, key, value] : ["define", k === "__proto__" || k === "buffer" ? at : onNumbers(o, at, k, value, desc), k, value]);
  if (k === "buffer") {
    const numsAt = o.temp();
    o.emit(["assume", numsAt, at, ["made", "numbers"], true]);
    o.emit(["define", numsAt, "parent", value]);
  }
  for (const [f, which] of [[get, "getter"], [set, "setter"]] as const) {
    const fn = o.temp(), mine = o.temp(), theirs = o.temp(), given = o.temp(), asks = o.temp();
    o.emit(["assume", fn, f, ["typeof", "function"], true]);
    o.emit(["assume", mine, fn, ["made", "function"], true]);
    // (one from outside gets the object that it is asked for: what stands there is a function that hands that over. A class
    //  does nothing when it is asked. Whoever wants to know what stands there gets anything that has gone out)
    o.emit(["assume", theirs, fn, ["made", "function"], false]);
    o.emit(["assume", given, theirs, ["made", "outside"], false]);
    o.emit(["lib", o.temp(), [given]]);
    o.emit(["fn", asks, o.code(1, (o, args, d, self) => o.emit(["call", d, theirs, self, args]))]);
    o.emit(["define", asks, ASKS, asks]);
    o.emit(["copy", mine, where(o, asks, theirs)]);
    if (k === undefined && !o.describes) { refusedWhere(o, mine, "an accessor under a name that is worked out"); continue; }
    // (only where there is one: an object that cannot have an accessor of its own has no rule, even of no function. One of
    //  the library's classes may be read by the library itself, which asks no accessor of its own: a promise's
    //  `constructor`)
    // (whoever has something from outside gets the accessor)
    const on = o.temp(), its = o.temp(), known = o.temp(), list = o.temp();
    o.gives(mine, at);
    o.emit(["assume", list, at, ["there", mine], true]);
    ofArrays(o, on, list, key, k, mine, which);
    // (beside a setter stands the getter, or undefined as the value from above)
    o.emit(k === undefined ? ["accessorIndex", on, key, mine, which === "getter"] : which === "getter" ? ["getter", on, k, mine] : ["setter", on, k, mine, true]);
    o.emit(["assume", its, o.theirs(at), ["there", mine], true]);
    o.emit(["assume", known, its, ["made", "outside"], false]);
    refusedWhere(o, known, "an accessor of an object of the library's");
  }
  // (what a class has declared on its prototype is not counted, and stays what it is where the descriptor says nothing of
  //  that. If it says that it is counted, whoever copies the prototype gets it as well: as what the program has put there)
  const proto = o.temp(), yes = holds(o, counted), its = o.temp(), stays = o.temp();
  o.emit(["assume", proto, at, ["made", "prototype"], true]);
  o.emit(k === undefined ? ["values", its, proto] : ["own", its, proto, k]);
  o.emit(["assume", stays, its, ["there", yes], true]);
  o.emit(k === undefined ? ["defineIndex", proto, key, stays] : ["define", proto, k, stays]);
  for (const [get, which] of [[true, "getter"], [false, "setter"]] as const) {
    const g = o.temp(), f = o.temp(), on = o.temp();
    o.emit(["accessor", g, proto, k ?? null, get]);
    o.emit(["assume", f, g, ["there", yes], true]);
    if (k === undefined && !o.describes) { refusedWhere(o, f, "an accessor under a name that is worked out"); continue; }
    o.emit(["assume", on, proto, ["there", f], true]);
    o.emit(k === undefined ? ["accessorIndex", on, key, f, get] : [which, on, k, f]);
  }
  // (nor is what they have from the beginning: a class its name and its length, its prototype the `constructor`)
  const fn = o.temp();
  o.emit(["assume", fn, at, ["typeof", "function"], true]);
  for (const [of, b] of [[fn, "name"], [fn, "length"], [proto, "constructor"]] as const) if (k === undefined || k === b) {
    const v = where(o, b === "name" ? prim(o, "str") : b === "length" ? prim(o, "num") : read(o, proto, b), yes);
    o.emit(k === undefined ? ["defineIndex", of, key, v] : ["define", of, k, v]);
  }
}
/** What of an array of numbers a read takes for a number. */
export const SIZES: ReadonlySet<string> = new Set(["length", "byteLength", "byteOffset", "BYTES_PER_ELEMENT"]);
/** What an array of numbers gets under the name is there as if it were stored: a primitive, which becomes a number where the name is that of
 *  an element. The others are what it gives. Of its size, which it has from its prototype, a read knows that it is a number: there it can
 *  have no other, nor none, as where the descriptor has no `value`. */
function onNumbers(o: Out, at: number, k: string, value: number, desc: number): number {
  const numbers = o.temp(), others = o.temp();
  o.emit(["assume", numbers, at, ["made", "numbers"], true]);
  o.emit(["assume", others, at, ["made", "numbers"], false]);
  o.emit(["set", numbers, k, value]);
  if (SIZES.has(k)) {
    const own = o.temp(), no = o.temp();
    o.emit(["own", own, desc, "value"]);
    o.emit(["assume", no, own, ["typeof", "number"], false]);
    if (!o.sized) o.emit(["copy", no, at]);
    refusedWhere(o, where(o, prim(o, "num"), where(o, no, numbers)), `giving an array of numbers a property .${k} that may be no number`);
  }
  return others;
}
/** An array has no accessor in the kernel. What its getter gives it holds under the name, and what is stored there the setter is called
 *  with: whoever reads it, by a method, a loop or a spread, finds that, and in which order the two are done nobody says. The others are
 *  left at `on`. (That a getter may run wherever an element is read `effect` knows, and `named` in check.ts of an array from which others
 *  inherit, for which it has another `this`.) */
function ofArrays(o: Out, on: number, at: number, key: number, k: string | undefined, f: number, which: "getter" | "setter"): void {
  const some = o.temp(), arrays = o.temp(), v = o.temp();
  o.emit(["assume", on, at, ["arr"], false]);
  o.emit(["assume", some, at, ["arr"], true]);
  // (`Array.prototype` is one, too)
  o.emit(["assume", arrays, some, ["made", "shared"], false]);
  o.emit(["define", arrays, which === "getter" ? ARRAY_GETTERS : ARRAY_SETTERS, f]);
  if (which === "getter") {
    o.emit(["call", v, f, arrays, []]);
    o.emit(k === undefined ? ["defineIndex", arrays, key, v] : ["define", arrays, k, v]);
  } else {
    o.emit(k === undefined ? ["index", v, arrays, key] : ["own", v, arrays, k]);
    o.emit(["call", o.temp(), f, arrays, [v]]);
  }
}
/** A descriptor of what the value has under the name: its `value` as a read gives it, which is more than the property has
 *  itself, and its own accessors, or undefined. */
function descriptor(o: Out, v: number, key: number | undefined, k: string | undefined): number {
  const d = o.temp(), value = o.temp();
  o.emit(["obj", d]);
  // (a literal's object has none of what everything has from the library under names like `constructor` itself. A name that is worked out
  //  is one of them only where the program says so)
  const literal = o.temp(), others = o.temp(), asked = [...sharedNames].filter((n) => k === undefined ? key !== undefined && (n === "constructor" || o.unmade.has(n)) : n === k);
  let rest = key ?? prim(o, "str");
  if (asked.length) for (const [q, is] of [[literal, true], [others, false]] as const) o.emit(["assume", q, v, ["made", "literal"], is]);
  for (const n of asked) {
    const own = o.temp(), name = o.temp(), is = o.temp(), other = o.temp();
    o.emit(["own", own, literal, n]);
    if (k !== undefined) { o.emit(["copy", value, own]); continue; }
    o.emit(["const", name, "str", n]);
    o.emit(["assume", is, rest, ["same", name], true]);
    o.emit(["copy", value, where(o, own, is)]);
    o.emit(["assume", other, rest, ["same", name], false]);
    rest = other;
  }
  if (asked.length && k === undefined) o.emit(["index", value, literal, rest]);
  const from = asked.length ? others : v;
  o.emit(k !== undefined ? ["get", value, from, k] : ["index", value, from, key ?? prim(o, "str")]);
  o.emit(["define", d, "value", o.alsoPut(value, k)]);
  for (const a of ["writable", "enumerable", "configurable"]) o.emit(["define", d, a, prim(o, "bool")]);
  // (an accessor that the library has put on its own object, of a process or an error, is a function of its own)
  const theirs = o.temp();
  o.emit(["assume", theirs, v, ["made", "outside"], true]);
  o.emit(["copy", theirs, o.theirs(v)]);
  for (const [a, get] of [["get", true], ["set", false]] as const) {
    const f = o.temp();
    o.emit(["accessor", f, v, k ?? null, get]);
    if (o.accessors.size) o.emit(["own", f, arraysOf(o, v), get ? ARRAY_GETTERS : ARRAY_SETTERS]);
    o.emit(["undef", f]);
    o.emit(["copy", f, where(o, foreign(o), theirs)]);
    // (where one from outside stands, what was found is not that itself)
    const asks = o.temp(), all = o.temp();
    o.emit(["own", asks, f, ASKS]);
    o.emit(["lib", all, []]);
    o.emit(["copy", f, where(o, all, asks)]);
    // (and code that nobody knows gives whatever it has got hold of an accessor of its own, or one that it has been given)
    if (o.strangers) o.emit(["lib", f, []]);
    o.emit(["define", d, a, f]);
  }
  return d;
}
/** By this one tells the function that asks one from outside for what an accessor gives. */
const ASKS = "\ue001asks";
const undef = (o: Out): number => { const x = o.temp(); o.emit(["undef", x]); return x; };
const nullVal = (o: Out): number => { const x = o.temp(); o.emit(["null", x]); return x; };
const coerce = (o: Out, args: (number | undefined)[]): void => { for (const a of args) if (a !== undefined) o.emit(["coerce", a]); };
/** A new array, made by this call. */
const made = (o: Out, len = 0): number => { const r = o.temp(); o.emit(len > 0 ? ["arr", r, len] : ["arr", r]); return r; };
/** The callback is called with an element, its index and the array, and with `thisArg` for `this`. */
const callback = (o: ArrayOut, a: number, args: number[], x: number): number => {
  const r = o.temp();
  const f = args[0] ?? undef(o);
  o.emit(["call", r, f, args[1] ?? undef(o), [x, prim(o, "num"), o.receiver ?? a]]);
  return r;
};
const answers = (k: PKind): ArrayCall => (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["prim", d, k]); };
/** One of its elements, for a method that asks for each up to the length that there was in the beginning: what has gone meanwhile is undefined. (Most of
 *  the methods of an array leave out what is not there any more, and those of an array of numbers do not.) */
const inTurn = (o: Out, a: number): number => { const x = element(o, a); o.emit(["copy", x, where(o, undef(o), o.cut(a))]); return x; };
const looksFor: ArrayCall = (o, a, args, d) => { callback(o, a, args, inTurn(o, a)); o.emit(["prim", d, "num"]); };
const finds: ArrayCall = (o, a, args, d) => {
  const x = inTurn(o, a);
  // (or nothing is found: an array of numbers has no undefined among its elements)
  o.emit(["undef", d]);
  callback(o, a, args, x);
  o.emit(["copy", d, o.lets(x)]);
};
const puts: ArrayCall = (o, a, args, d) => { for (const v of args) o.emit(["putElem", a, v]); o.emit(["prim", d, "num"]); };
const takes: ArrayCall = (o, a, args, d) => { coerce(o, args); o.emit(["undef", d]); o.emit(["elem", d, a]); };
/** The same, and the others move. */
const moving = (f: ArrayCall): ArrayCall => (o, a, args, d) => { moves(o, a); f(o, a, args, d); };
/** The array's length may be reduced without creating holes. */
const shrinks = (f: ArrayCall): ArrayCall => (o, a, args, d) => { o.emit(["shrink", a]); f(o, a, args, d); };
/** Compared with ===; only the start index becomes a number. (The elements are read all the same, and one may have a getter.) */
const seeks = (k: PKind): ArrayCall => (o, a, args, d) => { coerce(o, args.slice(1)); if (o.accessors.size) element(o, a); o.emit(["prim", d, k]); };
const foldsBy = (one: (o: Out, a: number) => number): ArrayCall => (o, a, args, d) => {
  const x = one(o, a);
  o.emit(["copy", d, args[1] ?? x]);
  // (what a function as a value receives by its rest parameter may have no initial value)
  if (o.receiver !== undefined) o.emit(["copy", d, x]);
  const r = o.temp();
  o.emit(["call", r, args[0] ?? undef(o), undef(o), [d, x, prim(o, "num"), o.receiver ?? a]]);
  o.emit(["copy", d, r]);
};
const folds = foldsBy(element), foldsAll = foldsBy(inTurn), saying: ArrayCall = (o, a, args, d) => { callback(o, a, args, inTurn(o, a)); o.emit(["prim", d, "bool"]); };
const asks = (o: Out, a: number, args: number[]): void => {
  if (args[0] === undefined) { o.emit(["coerce", a]); return; }
  // (with undefined as comparator, elements are still coerced to strings; with a function comparator they are not)
  const none = o.temp();
  o.emit(["assume", none, args[0], ["typeof", "undefined"], true]);
  o.emit(["coerce", where(o, a, none)]);
  const x = element(o, a), r = o.temp();
  o.emit(["call", r, args[0], undef(o), [x, x]]);
  o.emit(["coerce", r]);                       // (what a comparator gives becomes a number)
};

/** `[a, b]` */
const pair = (o: Out, a: number, b: number): number => { const e = made(o, 2); o.emit(["define", e, "0", a]); o.emit(["define", e, "1", b]); return e; };
/** What goes through the values one by one goes to `d`. */
const through = (o: Out, values: number, d: number, by = EACH): void => { o.emit(["new", d, o.classOf(by), []]); o.emit(["set", d, VALUES, values]); };

/** One level of flat, flatMap or concat. Only arrays give their elements. */
function flatten(o: Out, v: number): number {
  const xs = o.temp(), one = o.temp();
  o.emit(["assume", xs, v, ["arr"], true]);
  o.emit(["assume", one, v, ["arr"], false]);
  o.emit(["elem", one, xs]);
  return one;
}
/** What `concat` adds of a value: an object that is no array may say by a symbol that it is to be spread. (An array may say that it is
 *  not: none here has anything under a symbol of the library's.) */
function added(o: Out, v: number): number {
  const one = flatten(o, v);
  if (!o.symbols.has(SPREADABLE)) return one;
  const mine = o.temp(), item = o.temp();
  o.emit(["assume", mine, objectsOf(o, v), ["arr"], false]);
  const spread = where(o, mine, holds(o, read(o, mine, SPREADABLE)));
  o.emit(["coerce", read(o, spread, "length")]);
  o.emit(["index", item, spread, prim(o, "num")]);
  o.emit(["copy", one, item]);
  return one;
}
/** Both methods keep elements of the old array and put the new ones into the copy alone. */
const changed = (start: number): ArrayCall => (o, a, args, d) => {
  coerce(o, args.slice(0, start));
  const r = listOf(o, element(o, a));
  for (const v of start === 1 ? [args[1] ?? undef(o)] : args.slice(2)) o.emit(["putElem", r, v]);
  o.emit(["copy", d, r]);
};
/** What an array has itself in place of the method is called, where the program gives any array something so. */
export function ownly(o: Out, a: number, k: string, [args, more]: Args, d: number): void {
  if (!o.owns) return;
  const f = o.temp();
  o.emit(["own", f, a, k]);
  o.emit(more === undefined ? ["call", d, f, a, args] : ["call", d, f, a, args, more]);
}
/** (The library's own `toString` gives what an array's own `join` gives.) */
const arrayText: ArrayCall = (o, a, _args, d) => { o.emit(["coerce", a]); o.emit(["prim", d, "str"]); ownly(o, a, "join", [[]], d); };
const localeText: ArrayCall = (o, a, args, d) => {
  // (the same two arguments go all the way down into arrays. Each other element gives what goes into
  //  the text by its own method, which can give something still to be turned into a text)
  const x = element(o, a), arrays = o.temp(), other = o.temp(), r = o.temp();
  o.emit(["assume", arrays, x, ["arr"], true]);
  o.emit(["elem", x, arrays]);
  ownly(o, arrays, "toLocaleString", [args.slice(0, 2)], r);
  o.emit(["assume", other, x, ["arr"], false]);
  o.emit(["callm", r, other, "toLocaleString", args.slice(0, 2)]);
  // (where the program has deleted that from what every array inherits from, they find what every object has, which asks for the array's text)
  if (o.deleted.has("toLocaleString") || o.deleted.has(undefined)) o.emit(["coerce", a]);
  o.emit(["coerce", r]);
  o.emit(["prim", d, "str"]);
};
const sameArray: ArrayCall = (o, a, _args, d) => o.emit(["copy", d, a]);
const saysYesOrNo: ArrayCall = (o, _a, _args, d) => o.emit(["prim", d, "bool"]);
const asksKey: ArrayCall = (o, _a, [key], d) => { coerce(o, [key]); o.emit(["prim", d, "bool"]); };

const keyMethods = { hasOwnProperty: asksKey, propertyIsEnumerable: asksKey, };
/** Only classes and their instances, and objects with a possible getter, still have to be asked by name.
 *  A literal can have its own function as well: that one gets the key as it was given. */
export function keyQuestion(o: Out, v: number, k: string, args: number[], d: number): number {
  const receiver = o.temp(), other = o.temp(), simple = o.temp(), object = o.temp(), left = o.temp(), fn = o.temp(), its = o.temp();
  for (const t of ["object", "function"]) o.emit(["assume", receiver, v, ["typeof", t], true]);
  o.emit(["assume", other, v, ["typeof", "object"], false]);
  o.emit(["assume", simple, other, ["typeof", "function"], false]);
  // (a function answers as the library does, or with what the program has put on it)
  o.emit(["assume", fn, receiver, ["made", "function"], true]);
  o.emit(["copy", simple, fn]);
  o.emit(["own", its, fn, k]);
  if (o.accessors.has(k)) { const g = o.temp(); o.emit(["accessor", g, fn, k, true]); o.emit(["call", its, g, fn, []]); }
  o.emit(["call", d, its, fn, args]);
  o.emit(["assume", object, receiver, ["made", "function"], false]);
  if (o.accessors.has(k) || o.relinks) o.emit(["copy", left, object]);
  else {
    const literal = o.temp(), f = o.temp();
    o.emit(["assume", literal, object, ["made", "literal"], true]);
    o.emit(["assume", left, object, ["made", "literal"], false]);
    o.emit(["own", f, literal, k]);
    o.emit(["call", d, f, literal, args]);
    o.emit(["copy", simple, literal]);
  }
  if (args[0] !== undefined) o.emit(["coerce", where(o, args[0], simple)]);
  o.emit(["copy", d, where(o, prim(o, "bool"), simple)]);
  return left;
}
export const arrayCalls = new Map<string, ArrayCall>(Object.entries({
  push: puts, unshift: moving(puts),
  // (the last is gone: what was tested of an element or of the length is not so any more)
  pop: shrinks(moving(takes)), shift: shrinks(moving(takes)), at: takes,
  map: (o, a, args, d) => {
    const r = made(o);
    o.emit(["putElem", r, callback(o, a, args, element(o, a))]);
    o.emit(["putElem", r, where(o, undef(o), holey(o, r, a))]);
    // (what is gone by the time that it is its turn leaves a hole, too)
    const gone = o.cut(a);
    o.holes(where(o, r, gone));
    o.emit(["putElem", r, where(o, undef(o), gone)]);
    o.emit(["copy", d, r]);
  },
  filter: (o, a, args, d) => { const r = made(o), x = element(o, a); callback(o, a, args, x); o.emit(["putElem", r, o.lets(x)]); o.emit(["copy", d, r]); },
  forEach: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["undef", d]); },
  some: answers("bool"), every: answers("bool"), findIndex: looksFor, findLastIndex: looksFor,
  find: finds, findLast: finds,
  reduce: folds, reduceRight: folds,
  keys: (o, _a, _args, d) => through(o, prim(o, "num"), d), values: (o, a, _args, d) => through(o, element(o, a), d), [ITERATOR]: (o, a, _args, d) => through(o, element(o, a), d),
  entries: (o, a, _args, d) => through(o, pair(o, prim(o, "num"), element(o, a)), d),
  slice: (o, a, args, d) => { coerce(o, args); const r = made(o); o.emit(args.length ? ["putElem", r, element(o, a)] : ["spread", r, a, 0, 0]); holey(o, r, a); o.emit(["copy", d, r]); },
  concat: (o, a, args, d) => {
    const r = made(o);
    o.emit(["spread", r, a, 0, 0]);
    for (const v of args) {
      const x = added(o, v), missing = o.temp();
      o.emit(["putElem", r, x]);
      // (what is spread and is no array may have nothing under a number)
      if (!o.symbols.has(SPREADABLE)) continue;
      o.emit(["assume", missing, x, ["typeof", "undefined"], true]);
      o.holes(where(o, r, missing));
    }
    for (const v of [a, ...args]) holey(o, r, v);
    o.emit(["copy", d, r]);
  },
  flatMap: (o, a, args, d) => {
    const x = callback(o, a, args, element(o, a));
    o.emit(["copy", d, listOf(o, flatten(o, x))]);
  },
  flat: (o, a, [depth], d) => {
    const x = element(o, a);
    // (where a depth is given, it may be zero, or enough to reach every array in the array)
    if (depth !== undefined) { o.emit(["coerce", depth]); o.emit(["copy", x, flatten(o, x)]); }
    o.emit(["copy", d, listOf(o, depth === undefined ? flatten(o, x) : x)]);
  },
  with: changed(1), toSpliced: changed(2),
  copyWithin: moving((o, a, args, d) => { coerce(o, args.slice(0, 3)); o.emit(["copy", d, a]); }),
  splice: (o, a, args, d) => {
    coerce(o, args.slice(0, 2));
    o.emit(["shrink", a]);
    moves(o, a);
    const r = made(o);
    o.emit(["putElem", r, element(o, a)]);
    holey(o, r, a);
    for (const v of args.slice(2)) o.emit(["putElem", a, v]);
    o.emit(["copy", d, r]);
  },
  fill: (o, a, args, d) => { coerce(o, args.slice(1)); o.emit(["putElem", a, args[0] ?? undef(o)]); o.emit(["copy", d, a]); },
  reverse: (o, a, _args, d) => { moves(o, a); o.emit(["copy", d, a]); },
  sort: (o, a, args, d) => { asks(o, a, args); moves(o, a); o.emit(["copy", d, a]); },
  toSorted: (o, a, args, d) => { asks(o, a, args); const r = made(o); o.emit(["putElem", r, element(o, a)]); o.emit(["copy", d, r]); },
  toReversed: (o, a, _args, d) => { const r = made(o); o.emit(["putElem", r, element(o, a)]); o.emit(["copy", d, r]); },
  toString: arrayText,
  toLocaleString: localeText,
  valueOf: sameArray,
  ...keyMethods,
  isPrototypeOf: saysYesOrNo,
  join: (o, a, args, d) => { coerce(o, [a, args[0]]); o.emit(["prim", d, "str"]); },
  indexOf: seeks("num"), lastIndexOf: seeks("num"), includes: seeks("bool"),
} satisfies Record<string, ArrayCall>));

const absent: ArrayCall = (o, _a, _args, d) => o.emit(["undef", d]);
/** Those of an array of numbers that may run code of the program, and a few that it lacks. */
export const numberCalls = new Map<string, ArrayCall>(Object.entries({
  // (none of these three is on a typed array, even a Buffer. A call through an array type throws:
  //  neither a callback nor an element of the program can get there)
  push: absent, pop: absent, concat: absent,
  ...keyMethods,
  // (set takes its source by index, even where it has an iterator)
  set: (o, _a, [from, offset], d) => {
    coerce(o, [offset]);
    if (from !== undefined) {
      const item = o.temp();
      o.emit(["coerce", read(o, from, "length")]);
      o.emit(["index", item, from, prim(o, "num")]);
      o.emit(["coerce", item]);
    }
    o.emit(["undef", d]);
  },
  subarray: (o, a, args, d) => {
    coerce(o, args.slice(0, 2));
    const r = makeNums(o, d, kindOf(o, a), read(o, a, "buffer")), mark = o.temp();
    o.emit(["own", mark, a, SHARED_SLICE]);
    o.emit(["define", r, SHARED_SLICE, mark]);
  },
  // (`Buffer.prototype.slice` shares the same buffer like `subarray`, while `TypedArray.prototype.slice` allocates a new `ArrayBuffer`)
  slice: (o, a, args, d) => {
    coerce(o, args.slice(0, 2));
    if (o.relinks) { makeNums(o, d, kindOf(o, a), copied(o, read(o, a, "buffer"), freshArrayBuffer(o, a))); return; }
    const mark = o.temp();
    o.emit(["own", mark, a, SHARED_SLICE]);
    const r = makeNums(o, d, kindOf(o, a), copied(o, where(o, read(o, a, "buffer"), mark), freshArrayBuffer(o, a)));
    o.emit(["define", r, SHARED_SLICE, mark]);
  },
  fill: (o, a, args, d) => { coerce(o, args.slice(0, 3)); o.emit(["copy", d, a]); },
  reverse: (o, a, _args, d) => { o.emit(["copy", d, a]); },
  copyWithin: (o, a, args, d) => { coerce(o, args.slice(0, 3)); o.emit(["copy", d, a]); },
  toReversed: (o, a, _args, d) => { makeNums(o, d, kindAnew(o, a), freshArrayBuffer(o, a)); },
  with: (o, a, args, d) => { coerce(o, args.slice(0, 2)); makeNums(o, d, kindAnew(o, a), freshArrayBuffer(o, a)); },
  map: (o, a, args, d) => { o.emit(["coerce", callback(o, a, args, inTurn(o, a))]); const r = makeNums(o, d, kindOf(o, a), freshArrayBuffer(o, a)), mark = o.temp(); o.emit(["own", mark, a, SHARED_SLICE]); o.emit(["define", r, SHARED_SLICE, mark]); },
  filter: (o, a, args, d) => { callback(o, a, args, inTurn(o, a)); const r = makeNums(o, d, kindOf(o, a), freshArrayBuffer(o, a)), mark = o.temp(); o.emit(["own", mark, a, SHARED_SLICE]); o.emit(["define", r, SHARED_SLICE, mark]); },
  forEach: (o, a, args, d) => { callback(o, a, args, inTurn(o, a)); o.emit(["undef", d]); },
  some: saying, every: saying, findIndex: looksFor, findLastIndex: looksFor,
  find: finds, findLast: finds,
  reduce: foldsAll, reduceRight: foldsAll,
  sort: (o, a, args, d) => { asks(o, a, args); o.emit(["copy", d, a]); },
  toSorted: (o, a, args, d) => { asks(o, a, args); makeNums(o, d, kindAnew(o, a), freshArrayBuffer(o, a)); },
} satisfies Record<string, ArrayCall>));

/** What is known of a pattern that is written out. */
export interface PatternInfo {
  /** How many groups it has. */
  groups: number | undefined;
  /** Which of them have a text in every match: no other way leads around them. */
  sure: ReadonlySet<number>;
  /** Which groups have a name (one name may be that of several). */
  names: ReadonlyMap<string, readonly number[]> | undefined;
  /** Has it the flags `g` and `d`? */
  global: boolean | undefined;
  indices: boolean | undefined;
}
const NOTHING: ReadonlySet<number> = new Set();
export const UNKNOWN_PATTERN: PatternInfo = { groups: undefined, sure: NOTHING, names: undefined, global: undefined, indices: undefined };
const PLAIN_EXEC: PatternInfo = { ...UNKNOWN_PATTERN, global: false };
const GROUPLESS_EXEC: PatternInfo = { groups: 0, sure: NOTHING, names: new Map(), global: false, indices: false };
const PLAIN_ALL: PatternInfo = { ...UNKNOWN_PATTERN, global: true };
const GROUPLESS_ALL: PatternInfo = { ...GROUPLESS_EXEC, global: true };
const MAX_GROUPS = 20;

/** Counts the groups of a pattern, and finds those that every match has. With the flag `v` classes stand inside of each other, which is not
 *  read here. */
export function analyzeRegex(source: string | undefined, flags: string | undefined): PatternInfo {
  const global = flags?.includes("g"), indices = flags?.includes("d");
  if (source === undefined || flags?.includes("v") || (flags === undefined && source.includes("["))) return { ...UNKNOWN_PATTERN, global, indices };
  const names = new Map<string, number[]>();
  let groups = 0, at = 0;
  /** What stands up to the end of the group: the groups in there that have a text whenever it matches. */
  const several = (): number[] => {
    let ways = 1;
    const found: number[] = [];
    while (at < source.length && source[at] !== ")") {
      const ch = source[at++];
      if (ch === "|") { ways++; continue; }
      if (ch === "\\") { at++; continue; }
      if (ch === "[") { while (at < source.length && source[at] !== "]") at += source[at] === "\\" ? 2 : 1; at++; continue; }
      if (ch !== "(") continue;
      const named = /^\?<([^=!][^>]*)>/.exec(source.slice(at)), not = /^\?<?!/.test(source.slice(at)), own = source[at] !== "?" || named ? ++groups : undefined;
      if (named) names.set(named[1]!, [...names.get(named[1]!) ?? [], own!]);
      const inside = several();
      at++;
      // (what may be left out, and what must not match, gives nothing)
      if (!not && !/^(?:[*?]|\{0*[,}])/.test(source.slice(at))) found.push(...inside, ...(own === undefined ? [] : [own]));
    }
    return ways === 1 ? found : [];
  };
  const sure = new Set(several());
  return { groups, sure, names, global, indices };
}

/** The object of the groups that have a name, or undefined where none has. `val`: what is there of a group, and `may` of one that need not be. */
function groupsOf(o: Out, info: PatternInfo, val: number, may: number): number {
  const names = info.names, g = o.temp();
  if (names?.size === 0) return undef(o);
  const known = names !== undefined && ![...names.keys()].some((k) => k.includes("\\") || k === "__proto__");
  o.emit(known ? ["obj", g, o.shape([...names.keys()])] : ["obj", g]);
  if (known) for (const [k, all] of names) o.emit(["define", g, k, all.some((n) => info.sure.has(n)) ? val : may]);
  else o.emit(["defineIndex", g, prim(o, "str"), may]);
  return names === undefined ? copied(o, g, undef(o)) : g;
}

function indicesArray(o: Out, info: PatternInfo): number {
  const span = pair(o, prim(o, "num"), prim(o, "num")), spanOrUndef = copied(o, span, undef(o));
  const exact = info.groups !== undefined && info.groups <= MAX_GROUPS;
  const r = o.temp();
  o.emit(["arr", r, exact ? info.groups! + 1 : 1, o.shape(["groups"])]);
  o.emit(["define", r, "0", span]);
  if (exact) for (let i = 1; i <= info.groups!; i++) o.emit(["define", r, String(i), info.sure.has(i) ? span : spanOrUndef]);
  else { o.emit(["putElem", r, span]); o.emit(["putElem", r, undef(o)]); }
  o.emit(["define", r, "groups", groupsOf(o, info, span, spanOrUndef)]);
  return r;
}

/** A fresh RegExpExecArray returned by built-in `RegExp.prototype.exec` (non-null case). */
export function execArray(o: Out, info: PatternInfo): number {
  const str = prim(o, "str"), strOrUndef = copied(o, str, undef(o));
  const exact = info.groups !== undefined && info.groups <= MAX_GROUPS;
  const sh = o.shape(info.indices === true ? ["index", "input", "groups", "indices"] : ["index", "input", "groups"]);
  const r = o.temp();
  o.emit(["arr", r, exact ? info.groups! + 1 : 1, sh]);
  o.emit(["define", r, "0", str]);
  if (exact) for (let i = 1; i <= info.groups!; i++) o.emit(["define", r, String(i), info.sure.has(i) ? str : strOrUndef]);
  else { o.emit(["putElem", r, str]); o.emit(["putElem", r, undef(o)]); }
  o.emit(["define", r, "index", prim(o, "num")]);
  o.emit(["define", r, "input", str]);
  o.emit(["define", r, "groups", groupsOf(o, info, str, strOrUndef)]);
  if (info.indices !== false) o.emit(["define", r, "indices", indicesArray(o, info)]);
  return r;
}

/** A fresh string array returned by `s.match(/.../g)`: non-empty array of strings, without `index`/`input`/`groups`/`indices`. */
function globalMatchArray(o: Out): number {
  const str = prim(o, "str"), r = made(o, 1);
  o.emit(["define", r, "0", str]);
  o.emit(["putElem", r, str]);
  return r;
}

export const patternExec = (o: Out, args: number[], d: number, info: PatternInfo): void => {
  coerce(o, [args[0]]);
  o.emit(["copy", d, execArray(o, info)]);
  o.emit(["null", d]);
};

export const matchWithPattern = (o: Out, info: PatternInfo, d: number): void => {
  o.emit(["null", d]);
  if (info.global !== true) o.emit(["copy", d, execArray(o, info)]);
  if (info.global !== false) o.emit(["copy", d, globalMatchArray(o)]);
};

export const matchAllWithPattern = (o: Out, info: PatternInfo, d: number): void => {
  through(o, execArray(o, info), d);
};

/** What a text's method is given to look for: the program's patterns, where it makes any; what comes from outside; and all else, which is taken
 *  for a text. */
function soughtBy(o: Out, what: number): { re: number | undefined; ext: number; text: number } {
  const ext = o.temp(), text = o.temp();
  o.emit(["assume", ext, what, ["made", "outside"], true]);
  if (!o.names("RegExp")) { o.emit(["assume", text, what, ["made", "outside"], false]); return { re: undefined, ext, text }; }
  const re = o.temp(), rest = o.temp(), is = o.classOf("RegExp");
  o.emit(["assume", re, what, ["inst", is], true]);
  o.emit(["assume", rest, what, ["inst", is], false]);
  o.emit(["assume", text, rest, ["made", "outside"], false]);
  return { re, ext, text };
}
/** Says of a pattern that it may have become another one than was written where it was made. */
const CHANGED = "\ue001changed";
/** Something stands at the first place where the pattern is still the one that was written, and at the other where it may be another one: one
 *  written anew, or one that says itself what its flags are. (Whoever uses it asks for them by name, and the program can store anything there.) */
function asWritten(o: Out, re: number, info: PatternInfo): [still: number | undefined, other: number] {
  if (info === UNKNOWN_PATTERN) return [undefined, re];
  const changed = read(o, re, CHANGED), other = o.temp(), still = o.temp(), flags = o.temp();
  o.emit(["own", flags, re, "flags"]);
  o.emit(["copy", other, where(o, re, flags)]);
  o.emit(["assume", other, changed, ["truthy"], true]);
  o.emit(["assume", still, changed, ["truthy"], false]);
  return [still, other];
}
/** What a match with the pattern is. */
function matchOf(o: Out, re: number, info: PatternInfo, any: PatternInfo = UNKNOWN_PATTERN): number {
  const [still, other] = asWritten(o, re, info), m = where(o, execArray(o, any), other);
  return still === undefined ? m : copied(o, m, where(o, execArray(o, info), still));
}
/** What the library's own `exec` finds, and what it does with the pattern's `lastIndex`. */
function matched(o: Out, re: number, info: PatternInfo): number {
  o.emit(["coerce", read(o, re, "lastIndex")]);
  o.emit(["set", re, "lastIndex", prim(o, "num")]);
  return matchOf(o, re, info);
}
/** Whoever uses a pattern calls its `exec`, which may be one that the program has given it: `mine`. Where that is no function it is the
 *  library's own. Gives the match. (`info`: of how the pattern was written, where that is known.) */
export function executed(o: Out, re: number, info: PatternInfo = UNKNOWN_PATTERN, text = prim(o, "str")): { m: number; mine: number } {
  const f = read(o, re, "exec"), fn = o.temp(), not = o.temp(), theirs = o.temp(), mine = o.temp(), r = o.temp(), m = o.temp();
  o.emit(["coerce", read(o, re, "flags")]);
  o.emit(["assume", fn, f, ["typeof", "function"], true]);
  o.emit(["assume", not, f, ["typeof", "function"], false]);
  o.emit(["assume", theirs, fn, ["made", "library"], true]);
  o.emit(["assume", mine, fn, ["made", "library"], false]);
  o.emit(["call", r, mine, re, [text]]);
  for (const t of ["object", "function"]) o.emit(["assume", m, r, ["typeof", t], true]);
  o.emit(["copy", m, where(o, matched(o, re, info), copied(o, theirs, not))]);
  return { m, mine };
}
/** `re.exec(text)`, where it is known how the pattern was written. */
export function execWritten(o: Out, re: number, args: number[], d: number, info: PatternInfo): void {
  coerce(o, [args[0]]);
  o.emit(["copy", d, executed(o, re, info, args[0] ?? undef(o)).m]);
  o.emit(["null", d]);
}
/** `split` and `matchAll` make another pattern of it, by the constructor that it has. */
function copiedPattern(o: Out, re: number): void {
  ownConstructor(o, re, PATTERN);
  read(o, re, "constructor");
  o.emit(["coerce", read(o, re, "flags")]);
  o.emit(["coerce", read(o, re, "lastIndex")]);
}

/** `s.match(what)`, where the pattern is not made there. (`info`: of a text that is, and `of`: how the pattern was written.) */
export const matchAny = (o: Out, s: number, args: number[], d: number, info: PatternInfo = PLAIN_EXEC, of: PatternInfo = UNKNOWN_PATTERN): void => {
  const [what] = args;
  if (what === undefined) { o.emit(["copy", d, execArray(o, GROUPLESS_EXEC)]); o.emit(["null", d]); return; }
  byItsSymbol(o, s, what, undefined, d);
  const { re, ext, text } = soughtBy(o, what);
  o.emit(["coerce", text]);
  o.emit(["copy", d, where(o, foreign(o), ext)]);
  o.emit(["copy", d, where(o, execArray(o, info), text)]);
  if (re !== undefined) {
    const { m, mine } = executed(o, re, of), [still, other] = asWritten(o, re, of), some = copied(o, other, ...(still !== undefined && of.global !== false ? [still] : []));
    o.emit(["copy", d, still !== undefined && of.global === true ? where(o, m, copied(o, other, mine)) : m]);
    o.emit(["copy", d, where(o, globalMatchArray(o), some)]);
  }
  o.emit(["null", d]);
};

/** `s.matchAll(what)`, where the pattern is not made there. */
export const matchAllAny = (o: Out, s: number, args: number[], d: number, info: PatternInfo = PLAIN_ALL, of: PatternInfo = UNKNOWN_PATTERN): void => {
  const [what] = args;
  if (what === undefined) { through(o, execArray(o, GROUPLESS_ALL), d); return; }
  byItsSymbol(o, s, what, undefined, d);
  const { re, ext, text } = soughtBy(o, what);
  o.emit(["coerce", text]);
  o.emit(["coerce", read(o, text, "flags")]);
  o.emit(["copy", d, where(o, foreign(o), ext)]);
  for (const [v, m] of [[text, execArray(o, info)], ...(re === undefined ? [] : [[re, matchOf(o, re, of, PLAIN_ALL)] as const])] as const) {
    const it = o.temp();
    through(o, m, it);
    o.emit(["copy", d, where(o, it, v)]);
  }
  if (re !== undefined) copiedPattern(o, re);
};

/** `s.search(what)`, where the pattern is not made there. */
export const searchAny = (o: Out, s: number, args: number[], d: number): void => {
  const [what] = args;
  o.emit(["prim", d, "num"]);
  if (what === undefined) return;
  byItsSymbol(o, s, what, undefined, d);
  const { re, ext, text } = soughtBy(o, what);
  o.emit(["coerce", text]);
  o.emit(["copy", d, where(o, foreign(o), ext)]);
  if (re !== undefined) o.emit(["copy", d, read(o, executed(o, re).m, "index")]);
};

/** A fresh pattern has the library's exec and test. Its lastIndex starts at zero. */
export const patternCalls = new Map<string, ArrayCall>([
  ["test", (o, _re, [text], d) => { coerce(o, [text]); o.emit(["prim", d, "bool"]); }],
  ["exec", (o, _re, args, d) => patternExec(o, args, d, UNKNOWN_PATTERN)],
]);
/** What an object that is given to `replace`, `replaceAll` or `split` gives by the method that it has under a symbol of the
 *  library's, called with the text and the other argument. (`Symbol("x").constructor.replace` is that symbol, and is
 *  something from outside here: what is stored under it is stored under a name that nobody knows.) */
const BY_A_SYMBOL = "\ue001by a symbol";
function byItsSymbol(o: Out, s: number, what: number, other: number | undefined, d: number): void {
  const object = o.temp(), mine = o.temp(), m = o.temp(), r = o.temp();
  // (a regular expression is something from outside, whose method is Node's: where all that comes from there is the library's)
  for (const t of ["object", "function"]) o.emit(["assume", object, what, ["typeof", t], true]);
  if (o.strangers) o.emit(["copy", mine, object]); else o.emit(["assume", mine, object, ["made", "outside"], false]);
  // (a symbol of the library's is no name of a class's member: it is stored under a name that nobody knows, which any name
  //  reads, also one that nobody has)
  o.emit(["get", m, mine, BY_A_SYMBOL]);
  // (and one that a test has said is a symbol is stored as any symbol is, under a number)
  o.emit(["index", m, mine, prim(o, "sym")]);
  o.emit(["call", r, m, mine, [s, other ?? undef(o)]]);
  o.emit(["copy", d, r]);
}
/** `replace` and `replaceAll`. (`info`: of a pattern that is made there, and `of`: how one that is not was written.) */
export const replaceAny = (o: Out, s: number, [what, by]: number[], d: number, info?: PatternInfo, of: PatternInfo = UNKNOWN_PATTERN): void => {
  o.emit(["prim", d, "str"]);
  const is = info === undefined && what !== undefined ? soughtBy(o, what) : undefined, f = o.temp();
  if (is) { byItsSymbol(o, s, what!, by, d); o.emit(["coerce", is.text]); }
  const run = is?.re === undefined ? undefined : executed(o, is.re, of), match = run?.m;
  if (match !== undefined) for (const x of [read(o, match, "length"), read(o, match, "index"), at(o, match)]) o.emit(["coerce", x]);
  if (by !== undefined) {
    const text = o.temp();
    o.emit(["assume", text, by, ["typeof", "function"], false]);
    o.emit(["coerce", text]);
    o.emit(["assume", f, by, ["typeof", "function"], true]);
    /** The function is told the match, its groups, where it stands, the whole text, and the groups by their names, if any has one. */
    const calls = (there: number | undefined, groups: readonly number[] | undefined, named: number | undefined): void => {
      const r = o.temp(), g = there === undefined ? f : where(o, f, there), str = prim(o, "str"), num = prim(o, "num");
      if (groups) o.emit(["call", r, g, undef(o), [str, ...groups, num, str, ...(named === undefined ? [] : [named])]]);
      else {
        const more = made(o);
        for (const x of [str, undef(o), num, named!]) o.emit(["putElem", more, x]);
        o.emit(["call", r, g, undef(o), [str], more]);
      }
      o.emit(["coerce", r]);
    };
    const told = (there: number | undefined, info: PatternInfo): void => {
      const str = prim(o, "str"), may = copied(o, str, undef(o)), exact = info.groups !== undefined && info.groups <= MAX_GROUPS;
      calls(there, exact ? Array.from({ length: info.groups! }, (_, i) => (info.sure.has(i + 1) ? str : may)) : undefined, exact && !info.names?.size ? undefined : groupsOf(o, info, str, may));
    };
    if (info) told(undefined, info);
    else {
      calls(is?.text, [], undefined);
      if (is) calls(is.ext, undefined, foreign(o));
    }
    if (match !== undefined) {
      const groups = read(o, match, "groups"), [still, other] = asWritten(o, is!.re!, of);
      if (still !== undefined) told(still, of);
      calls(copied(o, other, run!.mine), undefined, groups);
      // (a text names them, `$<name>`)
      const names = where(o, groups, text), x = o.temp();
      o.emit(["values", x, names]);
      o.emit(["coerce", x]);
    }
  }
};
/** What the match has under any number, as it stands there. */
const at = (o: Out, match: number): number => { const x = o.temp(); o.emit(["index", x, match, prim(o, "num")]); return x; };
/** `split`: between the parts stands what the groups have found, or undefined. (`some`: there is one at least.) */
export const splitAny = (o: Out, s: number, args: number[], d: number, of: PatternInfo = UNKNOWN_PATTERN, some = false): void => {
  const [what] = args, r = o.temp();
  o.emit(some ? ["arr", r, 1] : ["arr", r]);
  o.emit(["putElem", r, prim(o, "str")]);
  o.emit(["copy", d, r]);
  coerce(o, args.slice(1, 2));
  if (what === undefined) return;
  byItsSymbol(o, s, what, args[1], d);
  const { re, ext, text } = soughtBy(o, what);
  o.emit(["coerce", text]);
  const [still, other] = re === undefined ? [undefined, undefined] : asWritten(o, re, of);
  for (const v of [other, ext, of.groups === of.sure.size ? undefined : still]) if (v !== undefined) o.emit(["putElem", r, where(o, undef(o), v)]);
  if (re !== undefined) copiedPattern(o, re);
};
/** A position, a count, a text to look for or to put beside this one: each can run the program on its way to
 *  a primitive. A character or a code point can be missing. */
const converted = (kind: PKind, count: number, missing = false): ArrayCall => (o, _s, args, d) => {
  all(o, args.slice(0, count), d, kind);
  if (missing) o.emit(["undef", d]);
};
/** The radix or precision need not be a number yet. */
export const numericCalls = new Map<string, ArrayCall>(Object.entries({
  toString: converted("str", 1), toFixed: converted("str", 1), toPrecision: converted("str", 1), toExponential: converted("str", 1),
  ...keyMethods,
}));
/** A list of locales and options can have getters of their own. */
const localeCase: ArrayCall = (o, _s, args, d) => { data(o, args.slice(0, 1)); o.emit(["prim", d, "str"]); };
/** The methods of a string that do more than give a primitive for plain arguments. */
export const stringCalls = new Map<string, ArrayCall>(Object.entries({
  ...keyMethods,
  toLocaleLowerCase: localeCase, toLocaleUpperCase: localeCase,
  localeCompare: (o, _s, args, d) => { coerce(o, [args[0]]); data(o, args.slice(1, 3)); o.emit(["prim", d, "num"]); },
  [ITERATOR]: (o, _s, _args, d) => through(o, prim(o, "str"), d),
  trimLeft: converted("str", 0), trimRight: converted("str", 0),
  concat: converted("str", Infinity), repeat: converted("str", 1), normalize: converted("str", 1),
  slice: converted("str", 2), substr: converted("str", 2), substring: converted("str", 2),
  padStart: converted("str", 2), padEnd: converted("str", 2),
  at: converted("str", 1, true), charAt: converted("str", 1), charCodeAt: converted("num", 1), codePointAt: converted("num", 1, true),
  indexOf: converted("num", 2), lastIndexOf: converted("num", 2),
  includes: converted("bool", 2), startsWith: converted("bool", 2), endsWith: converted("bool", 2),
  // (a group that is not there is undefined among the parts)
  split: (o, s, args, d) => splitAny(o, s, args, d),
  match: (o, s, args, d) => matchAny(o, s, args, d), matchAll: (o, s, args, d) => matchAllAny(o, s, args, d), search: searchAny, replace: replaceAny,
  replaceAll: (o, s, args, d) => {
    if (args[0] !== undefined) o.emit(["coerce", read(o, args[0], "flags")]);
    replaceAny(o, s, args, d);
  },
} satisfies Record<string, ArrayCall>));

/** What something from outside is asked for and given more than plain things: a listener, a message, a callback. It may be an
 *  array, an array of numbers, an iterator or a collection. */
const listens: ArrayCall = (o, p, [event, f, ...rest], d) => { coerce(o, [event]); if (f !== undefined) listener(o, event!, f); if (rest.length) o.emit(["lib", o.temp(), rest]); o.emit(["copy", d, p]); };
const visited = (then: (o: Out, r: number, d: number, a: number) => void): ArrayCall => (o, a, args, d) => {
  const r = o.temp();
  o.emit(["call", r, args[0] ?? undef(o), args[1] ?? undef(o), [foreign(o), foreign(o), a]]);
  then(o, r, d, a);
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
  // (an array from outside, for instance the result of a match, takes the elements of an array into the result: they get
  //  there, and not the array)
  concat: (o, _a, args, d) => o.emit(["lib", d, args.map((v) => flatten(o, v))]),
  on: listens, once: listens, addListener: listens,
  postMessage: (o, _p, [message, ...options], d) => { if (message !== undefined) cloned(o, [message]); data(o, options); o.emit(["undef", d]); },
  map: visited((o, r, d, a) => { const it = o.temp(); through(o, r, it, HELPER); for (const x of [listOf(o, r), it]) o.emit(["copy", d, x]); o.emit(["coerce", r]); makeNums(o, d, foreign(o), freshArrayBuffer(o, a)); }),
  filter: chosen, forEach: found, some: found, every: found, find: found, findLast: found, findIndex: found, findLastIndex: found,
  reduce: folded, reduceRight: folded,
  // (that of URLSearchParams gives undefined)
  sort: (o, a, [f], d) => { const r = o.temp(); if (f !== undefined) { o.emit(["call", r, f, undef(o), [foreign(o), foreign(o)]]); o.emit(["coerce", r]); } o.emit(["copy", d, a]); o.emit(["undef", d]); },
} satisfies Record<string, ArrayCall>));

// ----- the classes -----

/** A function with so many parameters of interest, called with the instance at `self`. What it gives back goes to `d`. */
export type LibraryFunction = [params: number, body: (o: Out, self: number, args: number[], d: number, rest?: number) => void, rest?: true];
/** A class of the library's. `fields` runs for every instance before the constructor. A method can have several names: those
 *  of one function of Node's, the first of which comes first there. `statics`: what the class has itself, besides what every
 *  function has. `texts`: what stands on its prototype and is no method, and `tagged` that a `[Symbol.toStringTag]` does. `outside`: there are instances that the program did not
 *  make (a message of another thread may hold one). `hidden`: no program can name it, and its instances inherit from another
 *  object than its prototype. */
export interface LibraryClass { above?: string; fields?: LibraryFunction; ctor?: LibraryFunction; getters?: [name: string, f: LibraryFunction, set?: LibraryFunction][]; methods: [names: string[], f: LibraryFunction][]; statics?: string[]; texts?: string[]; born?: string[]; tagged?: true; outside?: true; hidden?: true }

/** The classes whose constructor hands what it makes to no code of the program's, or calls only this method of it: a class below one of them has
 *  its own fields before anybody can look for them. */
export const MADE_ALONE: ReadonlyMap<string, string | undefined> = new Map<string, string | undefined>([...[...ERRORS, "Date", ...STACKS].map((k) => [k, undefined] as const), ["Map", "set"], ["WeakMap", "set"], ["Set", "add"], ["WeakSet", "add"]]);

/** The properties that hold all the keys and all the values. (No text of a program has U+E001 in it.) */
export const KEYS = "\ue001keys", VALUES = "\ue001values", LESS = "\ue001less", BUFFER = "\ue001buffer", SHARED_SLICE = "\ue001slice", OF = "\ue001of", SEARCHED = "\ue001searched", HEADS = "\ue001heads", SIGNAL = "\ue001signal", HELD = "\ue001held";
/** Behind such a name: that undefined has been stored there. */
export const STORED = " is undefined";
/** The class of what `m.values()` gives, and that of what its `map` or `filter` gives. (They have no names that a program
 *  could use.) */
export const EACH = "(iterator)", HELPER = "(iterator helper)";
/** The class of what a generator function gives: what is yielded it keeps under VALUES, what is returned under RETURNED, what `next(v)` hands in
 *  under SENT, and under PASSED what the iterators that `yield*` goes through give, which it gives on as they are. */
export const GENERATOR = "(generator)", SENT = "\ue001sent", RETURNED = "\ue001returned", PASSED = "\ue001passed";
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
const textOrNull: LibraryFunction = [1, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "str"]); o.emit(["null", d]); }];
/** Of a list of pairs of texts: each is handed to a function, with the list, */
const eachPairOf = (value: (o: Out, self: number) => number): LibraryFunction => [2, (o, self, [f, t], d) => {
  const g = o.temp(), other = o.temp();
  o.emit(["assume", g, f!, ["typeof", "function"], true]);
  o.emit(["call", o.temp(), g, t!, [value(o, self), prim(o, "str"), self]]);
  // (what is no function the error is asked about that Node throws)
  o.emit(["assume", other, f!, ["typeof", "function"], false]);
  o.emit(["lib", o.temp(), [other]]);
  o.emit(["undef", d]);
}];
const eachPair = eachPairOf((o) => prim(o, "str"));
/** and it is gone through. */
const pairsGone: LibraryClass["methods"] = [[["keys"], each((o) => prim(o, "str"))], [["values"], each((o) => prim(o, "str"))], [["entries", ITERATOR], each((o) => pair(o, prim(o, "str"), prim(o, "str")))]];
const tells = (kind: PKind, names: string[]): [string, LibraryFunction][] => names.map((k) => [k, gives(kind)]);
/** Something new of one of these classes. */
const newOne = (o: Out, name: string): number => { const d = o.temp(); o.emit(["new", d, o.classOf(name), []]); return d; };
/** A request and a response have their headers, always the same ones, which Node makes with them. The body may be a stream that the program has
 *  given it. */
const withHeaders: Pick<LibraryClass, "born" | "fields" | "ctor"> = { born: [HEADS],
  fields: [0, (o, self) => has(o, self, HEADS, newOne(o, "Headers"))],
  ctor: [2, (o, _self, args) => data(o, args)] };
const ofSignal: LibraryFunction = [0, (o, self, _args, d) => o.emit(["own", d, self, SIGNAL])];
const ofHeaders: [string, LibraryFunction][] = [["headers", [0, (o, self, _args, d) => o.emit(["own", d, self, HEADS])]], ["body", [0, (o, _self, _args, d) => { opaque(o, d); o.emit(["null", d]); }]]];
/** What is read of a body comes later, and is new each time. */
const inTime = (what: (o: Out, d: number) => void): LibraryFunction => [0, (o, _self, _args, d) => { inPromise((o, _args, d) => { givenUp(o); what(o, d); return true; })(o, [], d, []); }];
const OF_A_BODY: LibraryClass["methods"] = [[["text"], inTime((o, d) => o.emit(["prim", d, "str"]))], [["json"], inTime((o, d) => o.emit(["copy", d, outOfJson(o, o.looked("json")).v]))], [["arrayBuffer"], inTime((o, d) => o.emit(["copy", d, freshArrayBuffer(o)]))],
  [["bytes"], inTime((o, d) => { makeNums(o, d, "Uint8Array"); })], [["blob"], inTime((o, d) => o.emit(["copy", d, newOne(o, "Blob")]))], [["formData"], inTime((o, d) => o.emit(["copy", d, newOne(o, "FormData")]))]];
const anew = (name: string): LibraryFunction => [0, (o, _self, _args, d) => o.emit(["copy", d, newOne(o, name)])];
/** What a form has under a name: a text, a file that the program has put there, or one that Node has made of what is no file. */
const inForm = (o: Out, self: number): number => copied(o, prim(o, "str"), newOne(o, "File"), slot(o, self, HELD));
const putInForm: LibraryFunction = [3, (o, self, [k, v, name], d) => {
  const file = o.temp(), other = o.temp();
  o.emit(["assume", file, v!, ["inst", o.classOf("File")], true]);
  o.emit(["set", self, HELD, file]);
  o.emit(["assume", other, v!, ["inst", o.classOf("Blob")], false]);
  coerce(o, [k!, name!]);
  // (it is made a text; with a name for it that is an error, which says what it was)
  o.emit(["lib", o.temp(), [other]]);
  o.emit(["undef", d]);
}];
/** What listens to a signal is called later, for the signal, or by its `handleEvent`, with an event that says which signal it is. */
function heard(o: Out, self: number, f: number): void {
  const g = o.temp(), other = o.temp(), event = o.temp();
  opaque(o, event);
  o.emit(["assume", g, f, ["typeof", "function"], true]);
  o.emit(["call", o.temp(), g, self, [event]]);
  o.emit(["assume", other, f, ["typeof", "function"], false]);
  o.emit(["callm", o.temp(), other, "handleEvent", [event]]);
  o.keep(g);
  o.keep(self);
}
const boolVal = (o: Out, v: boolean): number => { const x = o.temp(); o.emit(["const", x, "bool", String(v)]); return x; };
/** What `next()` gives: an object, a new one each time. */
const step = (value: (o: Out, self: number) => number, doneValue: (o: Out, self: number) => number = undef): LibraryFunction => [0, (o, self, _args, d) => {
  const sh = o.shape(["done", "value"]), a = o.temp(), b = o.temp();
  o.emit(["obj", a, sh]); o.emit(["set", a, "value", value(o, self)]); o.emit(["set", a, "done", boolVal(o, false)]);
  o.emit(["obj", b, sh]); o.emit(["set", b, "value", doneValue(o, self)]); o.emit(["set", b, "done", boolVal(o, true)]);
  o.emit(["copy", d, a]); o.emit(["copy", d, b]);
}];
const next = step((o, self) => slot(o, self, VALUES));
const genNext = step((o, self) => slot(o, self, VALUES), (o, self) => copied(o, read(o, self, RETURNED), undef(o)));
/** What a generator gives when it goes on: what it yields or returns, or what an iterator gives that its `yield*` goes through,
 *  which is an object (or `yield*` has thrown). */
const resumed = (o: Out, self: number, d: number): void => {
  // (what it makes is filled in apart from what it passes on)
  const made = o.temp();
  genNext[1](o, self, [], made);
  o.emit(["copy", d, made]);
  const passed = read(o, self, PASSED);
  for (const t of ["object", "function"]) o.emit(["assume", d, passed, ["typeof", t], true]);
};
/** What an async generator's `next` gives: a promise of what it yields or returns. */
/** Asks the iterator for its `return`, where it has one. */
const ended = (o: Out, self: number): number => { const some = o.temp(), r = o.temp(); o.emit(["assume", some, self, ["has", "return"], true]); o.emit(["callm", r, some, "return", []]); return r; };
const promisedStep = (o: Out, self: number, d: number): void => {
  const r = promised(o), made = o.temp();
  genNext[1](o, self, [], made);
  settle(o, r, made);
  o.emit(["copy", d, r.p]);
};
const sized: LibraryClass["getters"] = [["size", gives("num")]];
/** The constructor gives what it is given to the method that the instance has, which may be another class's. */
const keeps = (by: string, parts: (o: Out, x: number) => number[]): LibraryFunction => [1, (o, self, [from]) => o.emit(["callm", o.temp(), self, by, parts(o, iterate(o, from!))])];
const entry = (o: Out, x: number): number[] => [read(o, x, "0"), read(o, x, "1")];

/** A method that keeps something in what it is called on. An array, a function and what every program has are not what it is for, whatever
 *  `call` was given: it throws. */
const keeping = (params: number, then: (o: Out, self: number, args: number[], d: number) => void): LibraryFunction => [params, (o, self, args, d) => {
  let its = self;
  for (const t of [["arr"], ["typeof", "function"], ["made", "numbers"], ["made", "shared"]] as [["arr"], ["typeof", string], ["made", "numbers"], ["made", "shared"]]) { const x = o.temp(); o.emit(["assume", x, its, t, false]); its = x; }
  then(o, its, args, d);
}];
/** What takes an entry out of a collection. Nobody reads what is stored under the name: it says that something of it may be gone. */
const takesOut = (k: PKind | "undef"): LibraryFunction => keeping(0, (o, self, _args, d) => { o.emit(["set", self, LESS, self]); if (k === "undef") o.emit(["undef", d]); else o.emit(["prim", d, k]); });
const mapped: LibraryClass["methods"] = [
  [["get"], [0, (o, self, _args, d) => o.emit(["get", d, self, VALUES])]],
  [["set"], keeping(2, (o, self, [k, v], d) => { o.emit(["set", self, KEYS, k!]); o.emit(["set", self, VALUES, v!]); o.emit(["copy", d, self]); })],
  [["has"], gives("bool")], [["delete"], takesOut("bool")],
];
const held: LibraryClass["methods"] = [
  [["add"], keeping(1, (o, self, [v], d) => { o.emit(["set", self, VALUES, v!]); o.emit(["copy", d, self]); })],
  [["has"], gives("bool")], [["delete"], gives("bool")],
];
/** `a.union(b)` and the like. What stands at b may be anything with a size, a `has` and a `keys`: it is asked for each value that
 *  a has, or for its keys, which are gone through. What comes is one of the library's own sets, whatever a is, or a truth. */
const together = (gives: "ours" | "both" | "truth"): LibraryFunction => [1, (o, self, [b], d) => {
  const other = o.temp(), it = o.temp(), ours = slot(o, self, VALUES);
  o.emit(["assume", other, b!, ["has", "size"], true]);
  o.emit(["coerce", read(o, other, "size")]);
  o.emit(["callm", o.temp(), other, "has", [ours]]);
  o.emit(["callm", it, other, "keys", []]);
  const theirs = steps(o, it);
  if (gives === "truth") { o.emit(["prim", d, "bool"]); return; }
  const made = o.temp();
  o.emit(["new", made, o.classOf("Set"), []]);
  for (const v of gives === "both" ? [ours, theirs] : [ours]) o.emit(["set", made, VALUES, v]);
  o.emit(["copy", d, made]);
}];
/** `m.forEach(f, t)` */
const visits = (key: string): LibraryFunction => [2, (o, self, [f, t], d) => { o.emit(["call", o.temp(), f!, t!, [slot(o, self, VALUES), slot(o, self, key), self]]); o.emit(["undef", d]); }];

/** An error's own property, which no accessor of a class below sees being made. */
const has = (o: Out, e: number, k: string, v: number): void => o.emit(["define", e, k, v]);
/** What every error reads as a text. (Its `cause` may be none.) */
const OF_EVERY_ERROR = ["name", "message", "stack"];
/** What the constructor of every error does with a message and options. */
function failed(o: Out, self: number, message: number, options: number): void {
  const object = o.temp(), text = prim(o, "str");
  o.emit(["coerce", message]);
  for (const k of OF_EVERY_ERROR) has(o, self, k, text);
  // (its name stands on a prototype, and so does the message of one that is given none: what the program puts there is this one's)
  const all = o.temp(), up = o.temp();
  o.emit(["protoOf", all, self]);
  o.emit(["assume", up, all, ["made", "outside"], false]);
  o.emit(["protoOf", all, up]);
  for (const k of ["name", "message"]) { const put = o.temp(); o.emit(["own", put, up, k]); has(o, self, k, put); }
  for (const t of ["object", "function"]) o.emit(["assume", object, options, ["typeof", t], true]);
  has(o, self, "cause", read(o, object, "cause"));
  headed(o, self);
}
/** The first line of a stack is made when somebody reads it, of the name and the message that are there then, as the text of
 *  the error is: so they are asked for at any time from here on. */
function headed(o: Out, e: number): void { for (const k of ["name", "message"]) o.emit(["coerce", read(o, e, k)]); }

/** A view reads a number or a bigint and writes by conversion. The byte order is a truth test alone. */
const numbersOfView = ["Int8", "Uint8", "Int16", "Uint16", "Int32", "Uint32", "Float16", "Float32", "Float64"];
const bigintsOfView = ["BigInt64", "BigUint64"];
const viewMethods = (names: string[], kind: PKind): LibraryClass["methods"] => names.flatMap((k): LibraryClass["methods"] => [
  [["get" + k], [1, (o, _self, args, d) => all(o, args, d, kind)]],
  [["set" + k], [2, (o, _self, args, d) => { coerce(o, args); o.emit(["undef", d]); }]],
]);

/** What an iterator and an async generator have for their `constructor` is not the class here, but something of the library's:
 *  `Iterator`, and an object that is no function. */
const constructors: LibraryFunction = [0, (o, self) => { const c = o.temp(); theirOwn(o, c); o.emit(["set", self, "constructor", c]); }];

/** What a pattern is made of: a text, or another pattern, which is asked for its text and its flags. */
function givenPattern(o: Out, pattern: number, flags: number): void {
  const object = o.temp();
  coerce(o, [pattern, flags]);
  for (const t of ["object", "function"]) o.emit(["assume", object, pattern, ["typeof", t], true]);
  coerce(o, [read(o, object, "source"), read(o, object, "flags")]);
}

export const libraryClasses = new Map<string, LibraryClass>([
  // (its name is the class's in fact. The lowering refuses a program that stores a `prepareStackTrace`)
  ["Error", { outside: true, born: OF_EVERY_ERROR, statics: ["captureStackTrace", "isError", "stackTraceLimit", "prepareStackTrace"], texts: ["name", "message"],
    ctor: [2, (o, self, [message, options]) => failed(o, self, message!, options!)],
    methods: [[["toString"], [0, (o, self, _args, d) => { headed(o, self); o.emit(["prim", d, "str"]); }]]] }],
  // (one of several errors puts what it iterates into an array of its own)
  ...ERRORS.slice(1).map((k): [string, LibraryClass] => [k, { above: "Error", outside: true, born: [...OF_EVERY_ERROR, ...(k === "AggregateError" ? ["errors"] : k === "SuppressedError" ? ["error", "suppressed"] : [])], texts: ["name", "message"], methods: [],
    ...(k === "AggregateError" && { ctor: [3, (o: Out, self: number, [errors, message, options]: number[]) => { failed(o, self, message!, options!); has(o, self, "errors", listOf(o, iterate(o, errors!))); }] }),
    ...(k === "SuppressedError" && { ctor: [3, (o: Out, self: number, [error, suppressed, message]: number[]) => { failed(o, self, message!, undef(o)); has(o, self, "error", error!); has(o, self, "suppressed", suppressed!); }] }) }]),
  ["Map", { tagged: true, outside: true, statics: ["groupBy"], getters: sized, ctor: keeps("set", entry), methods: [...mapped, [["clear"], takesOut("undef")], [["forEach"], visits(KEYS)],
    [["keys"], each((o, self) => slot(o, self, KEYS))], [["values"], each((o, self) => slot(o, self, VALUES))],
    [["entries", ITERATOR], each((o, self) => pair(o, slot(o, self, KEYS), slot(o, self, VALUES)))]] }],
  ["Set", { tagged: true, outside: true, getters: sized, ctor: keeps("add", (_o, x) => [x]), methods: [...held, [["clear"], nothing], [["forEach"], visits(VALUES)],
    [["values", "keys", ITERATOR], each((o, self) => slot(o, self, VALUES))], [["entries"], each((o, self) => pair(o, slot(o, self, VALUES), slot(o, self, VALUES)))],
    [["union", "symmetricDifference"], together("both")], [["intersection", "difference"], together("ours")], [["isSubsetOf", "isSupersetOf", "isDisjointFrom"], together("truth")]] }],
  // (asked for its text of JSON it asks itself for its `toISOString`, and gives null where it is no time)
  ["Date", { outside: true, statics: ["now", "parse", "UTC"], ctor: [7, (o, _self, args) => coerce(o, args)], methods: [
    [["getDate", "getDay", "getFullYear", "getHours", "getMilliseconds", "getMinutes", "getMonth", "getSeconds", "getTime", "getTimezoneOffset", "getUTCDate", "getUTCDay", "getUTCFullYear", "getUTCHours", "getUTCMilliseconds", "getUTCMinutes", "getUTCMonth", "getUTCSeconds", "getYear"], gives("num")],
    [["valueOf"], gives("num")],
    [["setDate", "setFullYear", "setHours", "setMilliseconds", "setMinutes", "setMonth", "setSeconds", "setTime", "setUTCDate", "setUTCFullYear", "setUTCHours", "setUTCMilliseconds", "setUTCMinutes", "setUTCMonth", "setUTCSeconds", "setYear"], [4, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "num"]); }]],
    [["toString", "toDateString", "toTimeString", "toISOString", "toUTCString", "toGMTString"], gives("str")],
    [["toLocaleString", "toLocaleDateString", "toLocaleTimeString"], [2, (o, _self, args, d) => { data(o, args); o.emit(["prim", d, "str"]); }]],
    // (it asks whatever it is given for the two, until one gives a primitive)
    [[TO_PRIMITIVE], [1, (o, self, _args, d) => {
      const r = o.temp();
      for (const k of ["toString", "valueOf"]) o.emit(["callm", r, self, k, []]);
      for (const t of ["undefined", "string", "number", "boolean", "bigint", "symbol"]) o.emit(["assume", d, r, ["typeof", t], true]);
      o.emit(["assume", d, r, ["same", nullVal(o)], true]);
    }]],
    [["toJSON"], [0, (o, self, _args, d) => { o.emit(["coerce", self]); o.emit(["callm", d, self, "toISOString", []]); o.emit(["null", d]); }]],
  ] }],
  // (what the program has given it for an `exec` whoever uses it calls. Its flags are asked for one by one)
  ["RegExp", { outside: true, born: ["lastIndex", CHANGED], statics: ["escape", ...LEGACY], fields: [0, (o, self) => { has(o, self, "lastIndex", prim(o, "num")); has(o, self, CHANGED, boolVal(o, false)); }],
    ctor: [2, (o, _self, [pattern, flags]) => givenPattern(o, pattern!, flags!)],
    getters: [["source", gives("str")], ["flags", [0, (o, self, _args, d) => { for (const k of FLAGS) read(o, self, k); o.emit(["prim", d, "str"]); }]], ...FLAGS.map((k): [string, LibraryFunction] => [k, gives("bool")])],
    methods: [
      [["exec"], [1, (o, self, [text], d) => { o.emit(["coerce", text!]); o.emit(["copy", d, matched(o, self, UNKNOWN_PATTERN)]); o.emit(["null", d]); }]],
      [["test"], [1, (o, self, [text], d) => { o.emit(["coerce", text!]); executed(o, self); o.emit(["prim", d, "bool"]); }]],
      [["toString"], [0, (o, self, _args, d) => { for (const k of ["source", "flags"]) o.emit(["coerce", read(o, self, k)]); o.emit(["prim", d, "str"]); }]],
      [["compile"], [2, (o, self, [pattern, flags], d) => { givenPattern(o, pattern!, flags!); o.emit(["set", self, "lastIndex", prim(o, "num")]); o.emit(["set", self, CHANGED, boolVal(o, true)]); o.emit(["copy", d, self]); }]],
    ] }],
  // (only a buffer can stand behind a view, and the offset and length become numbers)
  ["DataView", { tagged: true, outside: true, born: [BUFFER],
    ctor: [3, (o, self, [buffer, offset, length]) => { coerce(o, [offset, length]); o.emit(["define", self, BUFFER, buffer === undefined ? undef(o) : bufferOf(o, buffer)]); }],
    getters: [["buffer", [0, (o, self, _args, d) => {
      const own = o.temp(), ext = o.temp();
      o.emit(["own", own, self, BUFFER]);
      o.emit(["copy", d, own]);
      o.emit(["assume", ext, self, ["made", "outside"], true]);
      o.emit(["copy", d, copied(o, freshArrayBuffer(o, ext), freshSharedArrayBuffer(o, ext), where(o, foreign(o), ext))]);
    }]], ["byteLength", gives("num")], ["byteOffset", gives("num")]],
    methods: [...viewMethods(numbersOfView, "num"), ...viewMethods(bigintsOfView, "big")] }],
  ["ArrayBuffer", { tagged: true, outside: true, statics: ["isView"],
    ctor: [2, (o, _self, [len, opts]) => { coerce(o, [len]); const obj = o.temp(); for (const t of ["object", "function"]) o.emit(["assume", obj, opts!, ["typeof", t], true]); coerce(o, [read(o, obj, "maxByteLength")]); }],
    getters: [["byteLength", gives("num")], ["maxByteLength", gives("num")], ["resizable", gives("bool")], ["detached", gives("bool")]],
    methods: [
      [["slice"], [2, (o, self, args, d) => { coerce(o, args); ownConstructor(o, self, "a buffer"); read(o, self, "constructor"); o.emit(["copy", d, freshArrayBuffer(o)]); }]],
      [["resize"], [1, (o, self, [len], d) => { coerce(o, [len]); o.emit(["shrink", self]); o.emit(["undef", d]); }]],
      [["transfer"], [1, (o, self, [len], d) => { coerce(o, [len]); o.emit(["shrink", self]); o.emit(["copy", d, freshArrayBuffer(o)]); }]],
      [["transferToFixedLength"], [1, (o, self, [len], d) => { coerce(o, [len]); o.emit(["shrink", self]); o.emit(["copy", d, freshArrayBuffer(o)]); }]],
    ] }],
  ["SharedArrayBuffer", { tagged: true, outside: true,
    ctor: [2, (o, _self, [len, opts]) => { coerce(o, [len]); const obj = o.temp(); for (const t of ["object", "function"]) o.emit(["assume", obj, opts!, ["typeof", t], true]); coerce(o, [read(o, obj, "maxByteLength")]); }],
    getters: [["byteLength", gives("num")], ["maxByteLength", gives("num")], ["growable", gives("bool")]],
    methods: [
      [["slice"], [2, (o, self, args, d) => { coerce(o, args); ownConstructor(o, self, "a buffer"); read(o, self, "constructor"); o.emit(["copy", d, freshSharedArrayBuffer(o)]); }]],
      [["grow"], [1, (o, _self, [len], d) => { coerce(o, [len]); o.emit(["undef", d]); }]],
    ] }],
  ["TextEncoder", { tagged: true, getters: [["encoding", gives("str")]], methods: [
    [["encode"], [1, (o, _self, [text], d) => { o.emit(["coerce", text!]); makeNums(o, d, "Uint8Array"); }]],
    [["encodeInto"], [2, (o, _self, [text, into], d) => { o.emit(["lib", o.temp(), [text!, into!]]); o.emit(["obj", d, o.shape(["read", "written"])]); o.emit(["set", d, "read", prim(o, "num")]); o.emit(["set", d, "written", prim(o, "num")]); }]],
  ] }],
  ["TextDecoder", { tagged: true, ctor: [2, (o, _self, [label, options]) => { o.emit(["coerce", label!]); data(o, [options!]); }], getters: [["encoding", gives("str")], ["fatal", gives("bool")], ["ignoreBOM", gives("bool")]], methods: [
    [["decode"], [2, (o, _self, [_input, options], d) => { data(o, [options!]); o.emit(["prim", d, "str"]); }]],
  ] }],
  // (what stands in it is one text of Node's. What is searched for is always the same object, which Node makes when somebody asks for it)
  ["URL", { tagged: true, outside: true, born: [SEARCHED], statics: ["canParse", "parse", "createObjectURL", "revokeObjectURL"],
    fields: [0, (o, self) => { const s = o.temp(); o.emit(["new", s, o.classOf("URLSearchParams"), []]); has(o, self, SEARCHED, s); }],
    ctor: [2, (o, _self, args) => coerce(o, args)],
    getters: [...URL_PARTS.map((k): [string, LibraryFunction, LibraryFunction] => [k, gives("str"), [1, (o, _self, args, d) => { coerce(o, args); o.emit(["undef", d]); }]]), ["origin", gives("str")],
      ["searchParams", [0, (o, self, _args, d) => o.emit(["own", d, self, SEARCHED])]]],
    methods: [[["toString"], gives("str")], [["toJSON"], gives("str")]] }],
  ["URLSearchParams", { tagged: true, outside: true, getters: sized, ctor: [1, (o, _self, [from]) => pairsOfTexts(o, from!, "URLSearchParams")], methods: [
    ...["append", "set", "delete"].map((k): [string[], LibraryFunction] => [[k], [2, (o, _self, args, d) => { coerce(o, args); o.emit(["undef", d]); }]]),
    [["get"], textOrNull],
    [["getAll"], [1, (o, _self, args, d) => { coerce(o, args); o.emit(["copy", d, listOf(o, prim(o, "str"))]); }]],
    [["has"], [2, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "bool"]); }]],
    [["sort"], nothing], [["toString"], gives("str")],
    [["forEach"], eachPair], ...pairsGone] }],
  ["Headers", { tagged: true, outside: true, ctor: [1, (o, _self, [from]) => pairsOfTexts(o, from!, "Headers")], methods: [
    ...["append", "set", "delete"].map((k): [string[], LibraryFunction] => [[k], [2, (o, _self, args, d) => { coerce(o, args); o.emit(["undef", d]); }]]),
    [["get"], textOrNull], [["has"], [1, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "bool"]); }]],
    [["getSetCookie"], [0, (o, _self, _args, d) => o.emit(["copy", d, listOf(o, prim(o, "str"))])]],
    [["forEach"], eachPair], ...pairsGone] }],
  ["Request", { tagged: true, outside: true, ...withHeaders, born: [HEADS, SIGNAL], fields: [0, (o, self) => { has(o, self, HEADS, newOne(o, "Headers")); has(o, self, SIGNAL, newOne(o, "AbortSignal")); }], getters: [...tells("str", REQUEST_TEXTS), ...tells("bool", REQUEST_BOOLS), ...ofHeaders, ["signal", ofSignal], ["attribute", [0, (o, _self, _args, d) => o.emit(["undef", d])]]],
    methods: [...OF_A_BODY, [["clone"], anew("Request")]] }],
  ["Response", { tagged: true, outside: true, ...withHeaders, statics: ["error", "json", "redirect"], getters: [["status", gives("num")], ...tells("str", RESPONSE_TEXTS), ...tells("bool", RESPONSE_BOOLS), ...ofHeaders],
    methods: [...OF_A_BODY, [["clone"], anew("Response")]] }],
  ["Blob", { tagged: true, outside: true, ctor: [2, (o, _self, args) => data(o, args)], getters: [["size", gives("num")], ["type", gives("str")]],
    methods: [...OF_A_BODY.filter(([[k]]) => ["text", "arrayBuffer", "bytes"].includes(k!)), [["slice"], [3, (o, _self, args, d) => { coerce(o, args); o.emit(["copy", d, newOne(o, "Blob")]); }]], [["stream"], [0, (o, _self, _args, d) => opaque(o, d)]]] }],
  ["File", { above: "Blob", tagged: true, outside: true, ctor: [3, (o, _self, args) => data(o, args)], getters: [["name", gives("str")], ["lastModified", gives("num")]], methods: [] }],
  // (it may be made of a form in a document, of which there are none here)
  ["FormData", { tagged: true, outside: true, ctor: [2, (o, _self, args) => data(o, args)], methods: [[["append"], putInForm], [["set"], putInForm], [["delete"], [1, (o, _self, args, d) => { coerce(o, args); o.emit(["undef", d]); }]],
    [["get"], [1, (o, self, args, d) => { coerce(o, args); o.emit(["copy", d, inForm(o, self)]); o.emit(["null", d]); }]], [["getAll"], [1, (o, self, args, d) => { coerce(o, args); o.emit(["copy", d, listOf(o, inForm(o, self))]); }]],
    [["has"], [1, (o, _self, args, d) => { coerce(o, args); o.emit(["prim", d, "bool"]); }]], [["forEach"], eachPairOf(inForm)],
    [["keys"], each((o) => prim(o, "str"))], [["values"], each((o, self) => inForm(o, self))], [["entries", ITERATOR], each((o, self) => pair(o, prim(o, "str"), inForm(o, self)))]] }],
  ["AbortController", { tagged: true, outside: true, born: [SIGNAL], fields: [0, (o, self) => has(o, self, SIGNAL, newOne(o, "AbortSignal"))], getters: [["signal", ofSignal]],
    methods: [[["abort"], [1, (o, _self, [why], d) => { told(o, why!); o.emit(["undef", d]); }]]] }],
  ["AbortSignal", { tagged: true, outside: true, statics: ["abort", "any", "timeout"], getters: [["aborted", gives("bool")], ["reason", [0, (o, _self, _args, d) => o.emit(["copy", d, anyKept(o)])]],
      ["onabort", [0, (o, _self, _args, d) => o.emit(["copy", d, anyKept(o)])], [1, (o, self, [f]) => heard(o, self, f!)]]],
    methods: [[["throwIfAborted"], [0, (o, _self, _args, d) => { givenUp(o); o.emit(["undef", d]); }]], [["addEventListener"], [3, (o, self, [type, f, options], d) => { coerce(o, [type!]); data(o, [options!]); heard(o, self, f!); o.emit(["undef", d]); }]],
      [["removeEventListener"], [3, (o, _self, [type, , options], d) => { coerce(o, [type!]); data(o, [options!]); o.emit(["undef", d]); }]], [["dispatchEvent"], [1, (o, _self, [event], d) => { data(o, [event!]); o.emit(["prim", d, "bool"]); }]]] }],
  ["WeakMap", { tagged: true, ctor: keeps("set", entry), methods: mapped }],
  ["WeakSet", { tagged: true, ctor: keeps("add", (_o, x) => [x]), methods: held }],
  // (the executor runs at once, with the functions that settle the promise: they are made for it. Every promise is made
  //  so, and Node may hand any of them to a listener)
  [PROMISE, { tagged: true, outside: true, born: [RESOLVE, REJECT], statics: ["resolve", "reject", "all", "allSettled", "race", "any", "withResolvers", "try"], ctor: [1, (o, self, [executor]) => {
    const resolve = o.temp(), reject = o.temp(), s: Settled = { p: self, resolve, reject };
    o.emit(["copy", o.promises(), self]);
    o.emit(["fn", resolve, o.code(1, (o, [v], d) => { settle(o, s, v!); o.emit(["undef", d]); }, true)]);
    o.emit(["fn", reject, o.code(1, (o, [e], d) => { o.emit(["throw", e!]); o.emit(["undef", d]); }, true)]);
    o.emit(["set", self, RESOLVE, resolve]);
    o.emit(["set", self, REJECT, reject]);
    calledBy(o, executor!, [resolve, reject]);
  }], methods: [
    [["then"], [2, (o, self, [f, g], d) => chained(o, self, f!, g!, d)]],
    // (`catch` and `finally` call the promise's `then`, which may be one that the program has given it)
    [["catch"], [1, (o, self, [g], d) => o.emit(["callm", d, self, "then", [undef(o), g!]])]],
    // (what the function gives is waited for, and then the value goes on)
    [["finally"], [1, (o, self, [f], d) => {
      // (of what is no promise it asks the constructor that that has, or finds, for a species, and hands its `then` what makes
      //  one of those. A promise is asked for its own by `then`)
      const object = o.temp(), other = o.temp(), thenable = o.temp();
      for (const t of ["object", "function"]) o.emit(["assume", object, self, ["typeof", t], true]);
      o.emit(["assume", other, object, ["inst", o.classOf(PROMISE)], false]);
      o.emit(["assume", thenable, other, ["has", "then"], true]);
      refusedWhere(o, thenable, "Promise.prototype.finally of something that is no promise");
      read(o, other, "constructor");
      // (what is no function is handed on as it is; around a function the library makes two that call it, wait for what it
      //  gives, and then give on the value or throw the reason)
      const fn = o.temp(), notFn = o.temp(), thenF = o.temp(), catchF = o.temp();
      o.emit(["assume", fn, f!, ["typeof", "function"], true]);
      o.emit(["assume", notFn, f!, ["typeof", "function"], false]);
      o.emit(["fn", thenF, o.code(1, (o, [v], r) => { awaited(o, calledBy(o, fn, [])); const p = promised(o); o.emit(["set", p.p, VALUES, v!]); o.emit(["copy", r, p.p]); })]);
      o.emit(["fn", catchF, o.code(1, (o, [e], r) => { awaited(o, calledBy(o, fn, [])); o.emit(["throw", e!]); o.emit(["undef", r]); })]);
      // (each where it is so)
      const withFn = o.temp(), withNone = o.temp();
      o.emit(["assume", withFn, self, ["there", fn], true]);
      o.emit(["assume", withNone, self, ["there", notFn], true]);
      o.emit(["callm", d, withFn, "then", [thenF, catchF]]);
      o.emit(["callm", d, withNone, "then", [notFn, notFn]]);
    }]],
  ] }],
  stackOf(STACKS[0]!, false), stackOf(STACKS[1]!, true),
  [EACH, { tagged: true, hidden: true, fields: constructors, methods: [
    [["next"], next], [[ITERATOR], itself], [[DISPOSE], [0, (o, self, _args, d) => { ended(o, self); o.emit(["undef", d]); }]],
    [["toArray"], [0, (o, self, _args, d) => { const r = made(o); o.emit(["putElem", r, steps(o, self)]); o.emit(["copy", d, r]); }]],
    [["take", "drop"], [1, (o, self, [n], d) => { o.emit(["coerce", n!]); through(o, steps(o, self), d, HELPER); }]],
    [["forEach"], asking(1, (o, _x, _r, d) => o.emit(["undef", d]))], [["some", "every"], asking(1, (o, _x, _r, d) => o.emit(["prim", d, "bool"]))],
    [["find"], asking(1, (o, x, _r, d) => { o.emit(["copy", d, x]); o.emit(["undef", d]); })], [["filter"], asking(1, (o, x, _r, d) => through(o, x, d, HELPER))],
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
  [HELPER, { hidden: true, above: EACH, methods: [[["next"], next], [["return"], step(undef)]] }],
  // (what `return(v)` gives is v, or what a `finally` yields or returns, and a `finally` that yields leaves v to a later
  //  `next`; `throw(e)` throws it where the generator stands, and what has been thrown anywhere is what any `catch` gets)
  [GENERATOR, { hidden: true, above: EACH, methods: [
    [["next"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); resumed(o, self, d); }]],
    [["return"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); o.emit(["set", self, RETURNED, v!]); resumed(o, self, d); }]],
    [["throw"], [1, (o, self, [e], d) => { o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); resumed(o, self, d); }]],
  ] }],
  // (`return(v)` waits for v first, and then hands it on where the generator stands, to a `yield*` too; its prototype's
  //  `[Symbol.asyncIterator]()` gives itself)
  [ASYNC_GENERATOR, { tagged: true, hidden: true, fields: constructors, methods: [
    [["next"], [1, (o, self, [v], d) => { o.emit(["set", self, SENT, v!]); promisedStep(o, self, d); }]],
    [["return"], [1, (o, self, [v], d) => {
      const w = awaited(o, v!), object = o.temp(), thenable = o.temp(), why = o.temp(), told = o.temp();
      o.emit(["set", self, SENT, w]);
      o.emit(["set", self, RETURNED, w]);
      // (only a thenable is rejected, with whatever may be thrown)
      for (const t of ["object", "function"]) o.emit(["assume", object, v!, ["typeof", t], true]);
      o.emit(["assume", thenable, object, ["has", "then"], true]);
      o.emit(["catch", why]);
      o.emit(["assume", told, why, ["there", thenable], true]);
      o.emit(["set", self, REJECTED, told]);
      promisedStep(o, self, d);
    }]],
    [["throw"], [1, (o, self, [e], d) => { o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); promisedStep(o, self, d); }]],
    [[ASYNC_ITERATOR], itself], [[ASYNC_DISPOSE], [0, (o, self, _args, d) => { awaited(o, ended(o, self)); const p = promised(o); o.emit(["set", p.p, VALUES, undef(o)]); o.emit(["copy", d, p.p]); }]],
  ] }],
]);

/** What `apply` hands over. An array gives each argument by its index. Anything else may run a
 *  getter at each step, even in saying how many there are. Its iterator has nothing to do with it. */
export function applied(o: Out, from: number): number {
  const args = made(o), arrays = o.temp(), other = o.temp(), item = o.temp();
  o.emit(["assume", arrays, from, ["arr"], true]);
  o.emit(["spread", args, arrays, 0, 0]);
  o.emit(["assume", other, from, ["arr"], false]);
  o.emit(["coerce", read(o, other, "length")]);
  o.emit(["index", item, other, prim(o, "num")]);
  o.emit(["putElem", args, item]);
  return args;
}

/** ToObject keeps every object, a function among them. A primitive gets a wrapper like one
 *  made with `new String`. For null and undefined the engine throws. */
function boxed(o: Out, v: number): number {
  const object = objectsOf(o, v), primitive = o.temp(), wrapper = o.temp();
  for (const t of ["string", "number", "boolean", "bigint", "symbol"]) o.emit(["assume", primitive, v, ["typeof", t], true]);
  opaque(o, wrapper);
  o.emit(["copy", object, where(o, wrapper, primitive)]);
  return object;
}

/** The method as a function, with the receiver the caller supplies. The recorder knows a
 *  class's method by its first name. The others are native functions without a name there. */
export const borrowed = new Map<string, { method: ArrayCall; name: string }>();
const borrow = (from: string, k: string, method: ArrayCall, name?: string): void => {
  borrowed.set(`${from}.prototype.${k}`, { method, name: name ?? MADE });
};
/** Object's toString asks for the text that names the object, which a getter may give. */
const asksTag = (o: Out, v: number): void => { if (o.accessors.has(TO_STRING_TAG)) read(o, v, TO_STRING_TAG); };
borrow("Object", "toString", (o, a, _args, d) => { asksTag(o, a); o.emit(["prim", d, "str"]); });
borrow("Object", "valueOf", (o, a, _args, d) => o.emit(["copy", d, boxed(o, a)]));
borrow("Object", "hasOwnProperty", asksKey);
borrow("Object", "propertyIsEnumerable", asksKey);
borrow("Object", "isPrototypeOf", saysYesOrNo);
// (the operations on collections ask for their internal slots, even on a subclass that
//  replaces a method. In particular a store on a collection from outside still has no rule.
//  A promise can choose another constructor or call another `then`, so is left out)
for (const name of ["Map", "Set", "WeakMap", "WeakSet", "Date", "RegExp", "DataView", "ArrayBuffer", "SharedArrayBuffer", "TextEncoder", "TextDecoder", "URL", "URLSearchParams", ...OF_THE_WEB]) {
  for (const [keys, [count, body]] of libraryClasses.get(name)!.methods) {
    for (const k of keys) borrow(name, k, (o, a, args, d) => {
      const self = o.temp();
      // (toJSON asks whatever it is given for its own toISOString, and what makes a primitive of a date that too)
      if (name === "Date" && (k === "toJSON" || k === TO_PRIMITIVE)) o.emit(["copy", self, a]);
      else o.emit(["assume", self, a, ["inst", o.classOf(name)], true]);
      body(o, self, args.slice(0, count), d);
    // (Date groups different methods with the same rule. Only the two names for UTC are aliases.)
    }, `${name}.${name !== "Date" ? keys[0] : k === "toGMTString" ? "toUTCString" : k}`);
  }
}
// (the two properties are asked of the receiver, even one that is no error)
for (const name of ERRORS) borrow(name, "toString", (o, a, _args, d) => { headed(o, a); o.emit(["prim", d, "str"]); }, "Error.toString");

// (only the unboxing methods require a string. The others ask for a text, but a method
//  found under a symbol gets the original receiver, even when it is an object)
for (const [k, method] of stringCalls) {
  if (Object.hasOwn(keyMethods, k)) continue;
  borrow("String", k, (o, a, args, d) => { o.emit(["coerce", a]); method(o, a, args, d); });
}
for (const k of ["toLowerCase", "toUpperCase", "trim", "trimStart", "trimEnd", "toWellFormed", "isWellFormed"]) {
  borrow("String", k, (o, a, _args, d) => { o.emit(["coerce", a]); o.emit(["prim", d, k === "isWellFormed" ? "bool" : "str"]); });
}
for (const [k, method] of numericCalls) if (!Object.hasOwn(keyMethods, k)) borrow("Number", k, method);
for (const [name, kind] of [["String", "str"], ["Boolean", "bool"], ["Number", "num"], ["BigInt", "big"], ["Symbol", "sym"]] as const) {
  borrow(name, "valueOf", (o, _a, _args, d) => o.emit(["prim", d, kind]));
  if (name !== "Number") borrow(name, "toString", converted("str", name === "BigInt" ? 1 : 0));
}

// (a typed array's sort, map and set run code too. A method borrowed from a view
//  still works on a different view. The three methods marked absent are no functions)
for (const name of NUMBERS) {
  for (const [k, method] of numberCalls) if (method !== absent && !Object.hasOwn(keyMethods, k)) borrow(name, k, (o, a, args, d) => method({ ...o, receiver: a }, a, args, d));
}

// Object's toLocaleString asks for toString. Array's toString asks for join, and falls
// back to Object's toString. Either method can be the program's and give anything.
const asksFor = (k: string): ArrayCall => (o, v, _args, d) => {
  const a = o.temp(), other = o.temp();
  o.emit(["assume", a, v, ["arr"], true]);
  o.emit(["assume", other, v, ["arr"], false]);
  o.emit(["coerce", a]);
  o.emit(["prim", d, "str"]);
  for (const own of new Set([k, "join"])) ownly(o, a, own, [[]], d);
  asksTag(o, other);
  o.emit(["callm", d, other, k, []]);
};
borrow("Object", "toLocaleString", asksFor("toString"));
borrow("Array", "toString", asksFor("join"));

/** ArraySpeciesCreate asks an array for its constructor. Arrays here cannot be given
 *  another constructor or an accessor, and no program here can give anything a
 *  Symbol.species. */
const species = new Set(["slice", "splice", "filter", "map", "concat", "flat", "flatMap"]);
const resize = new Set(["push", "pop", "shift", "unshift", "splice"]);
const inPlace = new Set(["reverse", "sort", "fill", "copyWithin"]);
/** What was at an index may be gone afterwards, which a prototype's instances see. */
const deleting = new Set(["pop", "shift", "unshift", "splice", "reverse", "sort", "copyWithin"]);
for (const [k, method] of arrayCalls) {
  if (k === "toString" || method === sameArray || method === asksKey || method === saysYesOrNo) continue;
  borrow("Array", k, (o, all, given, d) => {
    // (for an array it does what it does as the array's own, whatever that has under the name itself)
    const [list, r, v] = [o.temp(), o.temp(), o.temp()], args = given.map((x) => where(o, x, v));
    for (const m of ["outside", "numbers"] as const) {
      const of = o.temp();
      o.emit(["assume", of, all, ["made", m], true]);
      o.emit(["copy", v, of]);
    }
    const own = o.temp(), plain = o.temp();
    o.emit(["assume", own, all, ["made", "outside"], false]);
    o.emit(["assume", plain, own, ["made", "numbers"], false]);
    o.emit(["assume", list, plain, ["arr"], true]);
    o.emit(["assume", v, plain, ["arr"], false]);
    method({ ...o, receiver: list }, list, given.map((x) => where(o, x, list)), r);
    o.emit(["copy", d, where(o, r, list)]);
    const self = boxed(o, v);
    if (species.has(k)) {
      const arrays = o.temp();
      o.emit(["assume", arrays, self, ["arr"], true]);
      read(o, arrays, "constructor");
    }
    // (concat treats its receiver as the first argument, including a non-array as one item)
    if (k === "concat") { method(o, made(o), [self, ...args], d); return; }

    // The same method works on the elements of any receiver. Read them by index,
    // never by iteration. The length and indices may all be accessors. Keep the
    // receiver for the callback and for those methods that return it.
    o.emit(["coerce", read(o, v, "length")]);
    const index = prim(o, "num"), items = made(o);
    if (k !== "push" && k !== "fill" && k !== "keys") {
      const item = o.temp();
      o.emit(["index", item, v, index]);
      o.emit(["putElem", items, item]);
      // (what is undefined there may be missing)
      const missing = o.temp();
      o.emit(["assume", missing, item, ["typeof", "undefined"], true]);
      o.holes(where(o, items, missing));
    }
    const same = inPlace.has(k);
    method({ ...o, receiver: self }, items, args, same ? o.temp() : d);
    // (what moves or is added may go to any index, even one the receiver never had)
    if (same || (resize.has(k) && k !== "pop")) o.emit(["setIndex", self, index, element(o, items)]);
    if (deleting.has(k)) o.emit(["delete", self, null]);
    if (resize.has(k)) o.emit(["set", self, "length", prim(o, "num")]);
    if (same) o.emit(["copy", d, self]);
  });
}
const THEIR_NAMES: ReadonlySet<string> = new Set([...[...libraryClasses.values()].flatMap((c) => c.methods.flatMap(([ks]) => ks)), ...[...borrowed.keys(), ...libraryCalls.keys()].map((path) => path.slice(path.lastIndexOf(".") + 1))]);
