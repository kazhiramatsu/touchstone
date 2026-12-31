// The type IR as the kernel reads it (kernel/Touchstone/Program.lean has the same thing, with what each part means).

export type PKind = "num" | "str" | "bool" | "big" | "sym";

/** What a number is asked: `(x & mask) === is`, as 32 bits, `x >= least`, and `(x | 0) === x`: is it a whole number of 32 bits? */
export type Numeric = ["bits", mask: number, is: number] | ["least", n: number] | ["whole"];
/** What a number was asked, and what came out. */
export type Answer = [truth: boolean, ...Numeric];
/** An operator that goes bit by bit. (`~x` is `x ^ -1`.) */
export type Bitwise = "or" | "and" | "xor";
export type PropTest = ["truthy"] | ["typeof", string] | ["arr"] | ["inst", number];
export type Test = ["inst", number] | ["has", string] | ["tag", string, number] | ["same", number] | ["there", number] | ["value", ...Numeric] | ["number", string, ...Numeric] | ["prop", string, PropTest] | ["arr"] | ["sparse"] | ["typeof", string] | ["truthy"] | ["made", Made] | ["unsaid", string] | ["isa", number] | ["born", string] | ["body", number];
export type Made = "outside" | "literal" | "function" | "numbers" | "prototype" | "theirs" | "library" | "maker" | "bound" | "shared" | "typed";

/** What a call hands over: the places of the arguments, and behind them that of the array whose elements follow. */
export type Args = [fixed: number[], more?: number | undefined];

/** What a declared TypeScript type asks of a value.
 *  Types live in `Program.types`, referenced by TypeId so recursive interfaces are finite graphs. */
export type Ty =
  | ["any"]
  | ["never"]
  | ["undef"]
  | ["null"]
  | ["object"]
  | ["prim", PKind]
  | ["lit", PKind, string]
  /** a number that gives all of these answers */
  | ["like", Answer[]]
  | ["cls", number[], number?]
  | ["arr", number]
  | ["tuple", number[], number | null]
  | ["obj", [string, boolean, number][], number | null]
  // (`this`, the arguments, those behind them and what it gives; and where there are any, the places of the module's own to which goes
  //  what such a function from outside is handed: `this`, each argument, and the last all behind them)
  | ["fn", number, number[], number | null, number, number[]?]
  // (what has been made so: what stands for a type of the library's where nothing says more of the value)
  | ["made", Made]
  // (one of these classes itself: `typeof C`)
  | ["ctor", number[]]
  | ["union", number[]]
  | ["inter", number[]];

export type Instr =
  | ["prim", number, PKind]
  | ["const", number, PKind, string]
  | ["undef", number]
  | ["null", number]
  | ["op", number, number[], boolean]
  | ["bitwise", number, number, number, Bitwise]
  // (`o.k |= y`: what one object has is read, and what comes of it stored in the same one)
  | ["update", number, number, string, number, Bitwise]
  | ["fn", number, number]
  | ["cls", number, number, number | null]
  | ["obj", number, number?]
  | ["arr", number, number?, number?]
  | ["outside", number]
  | ["typed", number, number]
  | ["nums", number]
  | ["lib", number, number[]]
  | ["copy", number, number]
  | ["assume", number, number, Test, boolean]
  | ["get", number, number, string]
  | ["set", number, string, number]
  | ["own", number, number, string]
  /** the function of the object's own accessor, its getter (`true`) or its setter, under the name or under any (`null`); with `true` at the end also of those that
   *  a lookup finds further up */
  | ["accessor", number, number, string | null, boolean, true?]
  /** what the object inherits from: `Object.getPrototypeOf(o)`, `o.__proto__` */
  | ["protoOf", number, number]
  /** `Object.setPrototypeOf(o, s)`, `Object.create(s)`, `{ __proto__: s }`: what stands at `i[2]` is made the prototype of `i[1]` */
  | ["relink", number, number]
  /** the prototype of the class `i[2]`, in whose methods `super` stands */
  | ["home", number, number]
  /** `new.target`, with `this` at `i[2]`: the class of the instance, or the function whose `this` it is */
  | ["target", number, number]
  /** `delete o.k`, of whatever name where there is none: the object's own property goes */
  | ["delete", number, string | null]
  /** `pop`, `shift`, `splice`: the array's length may have been reduced without creating holes */
  | ["shrink", number]
  | ["define", number, string, number]
  // (what the library has given one of its classes before the program runs: the program's own definitions there have no rule)
  | ["preset", number, string, number]
  | ["getter", number, string, number]
  /** (`true`: what a read gives there is given with it, a getter or undefined as a value, and nothing else in between) */
  | ["setter", number, string, number, boolean?]
  /** `super.k`, with `this` at `i[2]`: what the thing at `i[3]` has, from which the home of the method inherits; and the call */
  | ["getSuper", number, number, number, string]
  | ["callSuper", number, number, number, string, ...Args]
  | ["index", number, number, number, boolean?]
  /** (`i[5]`: under none of these names) */
  | ["setIndex", number, number, number, boolean?, string[]?]
  | ["defineIndex", number, number, number]
  /** the object gets an accessor of its own under such a name: the function at `i[3]` is its getter (`true`), or its setter */
  | ["accessorIndex", number, number, number, boolean]
  | ["elem", number, number]
  | ["putElem", number, number]
  /** an array gets something under any name that is none of an element's and hides nothing of the library's */
  | ["putNamed", number, number]
  | ["spread", number, number, number, number]
  | ["assign", number, number, string[]]
  | ["values", number, number]
  | ["coerce", number]
  | ["call", number, number, number, ...Args]
  | ["callm", number, number, string, ...Args]
  | ["new", number, number, ...Args]
  | ["super", number, number, ...Args]
  | ["throw", number]
  | ["catch", number]
  | ["norule", string];

/** What `new` makes of a function, and what stands under its `prototype`: an object that inherits from what stands there, as
 *  of any `function`; nothing at all, since an arrow function and a method are no constructors; nor of a generator, but what
 *  stands there nobody follows; one of the library's, which it may look into itself; and what `bind` gives, which has none of its
 *  own and makes what the other makes (`construct` in src/library.ts). "unknown" is what nobody has said. */
export type Makes = "objects" | "nothing" | "generators" | "library" | "bound" | "unknown";

export interface Fn {
  name: string;
  self: number;
  params: number[];
  /** The place of the array for what a call hands over beyond the parameters. */
  rest: number | null;
  ret: number;
  code: Instr[];
  makes: Makes;
  /** The properties that each function made of it has got before any code can look at it, besides those that the language gives it. */
  born?: string[];
}

/** What a class has for its instances under a name. */
export type Member = [name: string, kind: "method", f: number] | [name: string, kind: "accessor", get: number | null, set: number | null];

export interface Class {
  name: string;
  parent: number | null;
  members: Member[];
  init: number | null;
  ctor: number | null;
  once: boolean;
  /** One of the library's of which there are instances that the program did not make. */
  outside: boolean;
  /** The properties that each instance has got before any code can look at it. */
  born: string[];
  /** And those that the class itself has by then. (Those of the classes above it are not among them.) */
  statics?: string[];
  /** One of the library's, written here: its prototype is the library's object, with what the library has put there. (Only
   *  there is it said, so that a kernel that knows of none reads what it is sent.) */
  library?: true;
  /** And one that no program can name: its instances inherit from other objects (a generator from its function's `prototype`),
   *  which nobody follows. */
  hidden?: true;
}

export interface Program {
  fns: Fn[];
  classes: Class[];
  /** The function that each place belongs to. */
  home: number[];
  /** The place of the module's own with the texts that say what primitive is wanted, one of which `[Symbol.toPrimitive]` is
   *  given: where there is any. */
  hint: number[];
  /** The place of the module's own where all stands that code from outside has got hold of. What it may do with that is written
   *  out in the module's code. */
  out: number;
  /** And one of what the library keeps where the program can find it again (`setTimeout(f)._onTimeout`): it comes from outside
   *  too, but nobody has got hold of it there who would do anything with it. */
  kept: number;
  /** And one of what the program stores in something from outside of which a type is known: whoever has that does with it what the type
   *  says. (It is `out` where nobody says so of them.) */
  given: number;
  /** Shapes of object literals: property names each object literal is born with (shape 0 is empty). */
  shapes: string[][];
  /** Declared types table, referenced by TypeId in goals and `typed` instructions. */
  types: Ty[];
}

/** The place of what the instruction puts something on, where it may do that with a thing from outside. (`spread`, `assign` and `relink`
 *  have no rule for one.) */
export function putsOn(i: Instr): number | undefined {
  switch (i[0]) {
    case "set": case "define": case "getter": case "setter": case "setIndex": case "defineIndex": case "accessorIndex": case "putElem": return i[1];
    case "update": return i[2];
    default: return undefined;
  }
}

/** The place of what the instruction calls something for, as the program or a rule has it (`f.call(x)`, `xs.map(f, x)`): its `this`.
 *  (Where the things of a spread begin with it, `beginsWithSpread` says so.) */
export function calledFor(i: Instr): number | undefined {
  return i[0] === "call" ? i[3] : i[0] === "callm" && receives(i[3]) ? i[4][0] : undefined;
}
export const beginsWithSpread = (i: Instr): boolean => i[0] === "callm" && receives(i[3]) && !i[4].length && i[5] !== undefined;
/** What the instruction hands to something that it calls, or stores in something. */
export function handsOn(i: Instr): readonly number[] {
  const given = (fixed: readonly number[], more: number | undefined): number[] => (more === undefined ? [...fixed] : [...fixed, more]);
  switch (i[0]) {
    case "call": case "callm": return given(i[4], i[5]);
    case "callSuper": return given(i[5], i[6]);
    case "new": case "super": return given(i[3], i[4]);
    case "lib": return i[2];
    case "set": case "define": case "preset": case "setIndex": case "defineIndex": return [i[3]];
    case "putElem": case "putNamed": return [i[2]];
    default: return [];
  }
}
export const receives = (k: string): boolean => /^(call|apply|bind)$/.test(k);

/** A value as a certificate names it: a function with the context that made it, an instance, an object and an array with
 *  the certificate's name for what made them. */
export type AVal =
  | ["undef"]
  | ["null"]
  | ["const", PKind, string]
  | ["prim", PKind]
  // (a number that gives all of these answers)
  | ["prim", "num", Answer, ...Answer[]]
  | ["fn", number, number]
  | ["cls", number]
  | ["inst", number, number]
  /** the prototype of a class's instances */
  | ["proto", number]
  | ["obj", number, number?]
  | ["arr", number, number?, number?]
  | ["nums", number]
  | ["outside"]
  | ["typed", number]
  /** one of the library's own things, into which others look: `Object.prototype`, `Array`, `Math` */
  | ["shared"];

/** Values are told by their numbers in `vals`, contexts by theirs in `ctxs`, and sets of values by theirs in `sets`: what
 *  goes on from place to place is one set at all of them. (That of a large program has a set for a million places, and
 *  thirty thousand different ones.) */
export interface Cert {
  vals: AVal[];
  sets: number[][];
  /** Of each context its function and the context around it. The first is the module's own run. */
  ctxs: [f: number, around: number][];
  /** Which context is entered when instruction `n` of context `x` calls function `f` made in context `e` with `self`. */
  enter: [x: number, n: number | null, f: number, e: number, self: number, y: number][];
  /** And which one where that says nothing: the one in which code from outside runs what it has got hold of. */
  outer: [f: number, e: number, y: number][];
  /** What the certificate calls the things that instruction `n` of context `x` makes. */
  site: [x: number, n: number, name: number][];
  place: [x: number, q: number, set: number][];
  /** What an object keeps under a name, and an array at an index that is known. */
  field: [number, string, set: number][];
  /** What may stand at any index of an array, or under any name of an object. */
  elems: [number, set: number][];
  /** All that reading an object under any name gives, but for what its getters do and what it finds, where that is asked. */
  anys: [number, set: number][];
  /** The accessors that an object or a class has itself. */
  getters: [number, string, set: number][];
  setters: [number, string, set: number][];
  /** What the program has made the prototype of a thing; that, and all that is found from there. */
  links: [number, set: number][];
  finds: [number, set: number][];
  /** Two sets as well. */
  thrown: number;
  coerced: number;
  /** The contexts in which each class statement is evaluated. */
  evals: [c: number, xs: number[]][];
  /** The properties an object may have lost by deletion, setter replacement, or escape (`null`: any property). */
  deleted: [v: number, ks: (string | null)[]][];
  /** The arrays whose length may have been reduced (`pop`, `shift`, `splice`, `.length = 0`). */
  shrunk: number;
  /** The names under which an object has none of what it may have under others (`OTHER`). */
  apart: [v: number, ks: string[]][];
  /** Types of which the one is below the other, each pair by the others of these; and those of which it is not, each because of those
   *  with a lower number. */
  below: [a: number, b: number][];
  apartTypes: [a: number, b: number, n: number][];
}

/** The name that stands for `[Symbol.iterator]`. (The lowering refuses a program with U+E001 in a text.) */
export const ITERATOR = "\ue001iterator";
/** And `[Symbol.asyncIterator]`, which the kernel takes for a private name: who asks whether something has it is told that it
 *  may not, of every class. */
export const ASYNC_ITERATOR = "\ue001asyncIterator";
/** So does the method that says what primitive an object is, the text that names an object where it becomes one, what
 *  `instanceof` asks, and what `concat` does. */
export const TO_PRIMITIVE = "\ue001toPrimitive";
export const TO_STRING_TAG = "\ue001toStringTag";
export const HAS_INSTANCE = "\ue001hasInstance";
export const SPREADABLE = "\ue001isConcatSpreadable";
/** What `using` calls at the end, and `await using` before that. */
export const DISPOSE = "\ue001dispose";
export const ASYNC_DISPOSE = "\ue001asyncDispose";
/** And the one of Node's under which it asks what it shows how to do that, `inspect.custom`. */
export const CUSTOM = "\ue001custom";
/** Where something from outside keeps what the program has put above it. */
export const ABOVE = "\ue001above";
/** Where a class keeps what its constructor has returned. */
export const RETURNS = "\ue001returns";
/** What `new` does with a constructor that a caller hands over: a function by its type. */
export const MAKES = "\ue001makes";
/** What only an object has that the lowering hands over for `this` where what `bind` gives is called with `new`. */
export const ANEW = "\ue001anew";
/** And what it has besides where code from outside does that. */
export const ANEW_THERE = "\ue001anew there";
/** What a proxy stands for, and whom it asks (src/proxies.ts). */
export const BEHIND = "\ue001behind";
export const ASKS = "\ue001asks";
/** What the instances of the library's classes find, and nothing else. */
export const THEIRS = "\ue001theirs";
/** The library's symbols that are names here, by how the library calls them. */
export const SYMBOLS: ReadonlyMap<string, string> = new Map([["iterator", ITERATOR], ["asyncIterator", ASYNC_ITERATOR], ["toPrimitive", TO_PRIMITIVE], ["toStringTag", TO_STRING_TAG], ["hasInstance", HAS_INSTANCE], ["isConcatSpreadable", SPREADABLE], ["dispose", DISPOSE], ["asyncDispose", ASYNC_DISPOSE]]);
/** Where a certificate keeps what has been stored on an object under a number that nobody knows, and its accessors under such
 *  a name; and where the accessors under a name of which nothing is known. (No property has one of these names.) */
export const NUMBERED = "\ue001#";
/** Where an array keeps the functions that it was given for accessors, whatever name those have. (No property has one of these names.) */
export const ARRAY_GETTERS = "\ue0010get", ARRAY_SETTERS = "\ue0010set";
export const ANY_NAME = "\ue001*";
/** What an array has lost that may have holes behind what it has had from its beginning on, and none in there. (No property has this name.) */
export const HOLES = "\ue001holes";
/** And where what the program has stored on an array under a text of which nothing is known, for the names that an array has from the
 *  library. (Under any other it is among those: `arrayKeeps`.) */
export const TAKEN = "\ue001+";
/** And where an object keeps what it may have under every name but those that `apart` lists. */
export const OTHER = "\ue001-";

/** A text as the kernel is given it. Lean's strings hold no lone surrogate: two texts that differ in one would be read as
 *  one text. Those are spelled out behind U+E000, which spells itself out too, so different texts stay different. */
export const spell = (s: string): string => s.replace(/[\ue000\p{Surrogate}]/gu, (c) => `\ue000${c.charCodeAt(0).toString(16)}`);

/** The place that each instruction writes, if it writes one. */
export function target(i: Instr): number | undefined {
  switch (i[0]) {
    case "set": case "define": case "preset": case "getter": case "setter": case "setIndex": case "defineIndex": case "accessorIndex": case "putElem": case "putNamed": case "spread": case "assign": case "coerce": case "super": case "throw": case "norule": case "relink": case "delete": case "shrink":
      return undefined;
    case "prim": case "const": case "undef": case "null": case "op": case "bitwise": case "update": case "fn": case "cls": case "obj": case "arr": case "outside": case "typed": case "nums": case "lib": case "copy": case "assume": case "get": case "own": case "accessor": case "protoOf": case "home": case "target": case "getSuper": case "index": case "elem": case "values": case "call": case "callm": case "callSuper": case "new": case "catch":
      return i[1];
  }
}

/** Is it the type of a proxy of an instance? (Beside that of the instance it is what a class asks for in a program that follows its proxies.) */
const standsForOne = (t: Ty): boolean => t[0] === "obj" && t[1].some(([k]) => k === BEHIND);
/** The name by which the type of an instance says which class it is of, where that class is written elsewhere: none here makes one. */
export const ELSEWHERE = "\ue001class ";
/** What an instance of a class below one from elsewhere has from there under names of which the declaration of that says nothing. */
export const UNSAID = " \ue001unsaid";
export const isElsewhere = (t: Ty | undefined): boolean => t?.[0] === "obj" && t[1].some(([k]) => k.startsWith(ELSEWHERE));
/** Extract the class IDs when `tid` is a pure class or nullable class union (used by `--tested-casts`). */
export function classGoals(p: Pick<Program, "types">, tid: number): number[] | undefined {
  const t = p.types[tid];
  if (!t) return undefined;
  if (t[0] === "cls") return t[1];
  // (an instance whose fields the type says more of)
  if (t[0] === "inter") { const [c, ...more] = t[1].map((u) => p.types[u]!); return c?.[0] !== "cls" || more.some((u) => u[0] !== "obj") ? undefined : more.some(isElsewhere) ? [] : c[1]; }
  if (t[0] === "union") {
    const cs: number[] = [];
    for (const u of t[1]) {
      const ut = p.types[u];
      if (!ut) return undefined;
      if (ut[0] === "undef" || ut[0] === "null" || standsForOne(ut)) continue;
      const its = ut[0] === "cls" || ut[0] === "inter" ? classGoals(p, u) : undefined;
      if (its === undefined) return undefined;
      cs.push(...its);
    }
    return cs.length ? [...new Set(cs)].sort((a, b) => a - b) : undefined;
  }
  return undefined;
}

/** Does `tid` accept `undefined` / `null`? */
export function tyAcceptsNullish(p: Pick<Program, "types">, tid: number, kind: "undef" | "null", seen = new Set<number>()): boolean {
  if (seen.has(tid)) return false;
  seen.add(tid);
  const t = p.types[tid];
  if (!t) return true;
  if (t[0] === "any" || t[0] === kind) return true;
  if (t[0] === "union") return t[1].some((u) => tyAcceptsNullish(p, u, kind, seen));
  if (t[0] === "inter") return t[1].every((u) => tyAcceptsNullish(p, u, kind, seen));
  return false;
}

/** What a type of `objectsOfAny` (src/lower.ts) is known by, one of what may be an array, and one of what is none. */
export const WHATEVER = "\ue001whatever", NO_LIST = "\ue001nolist";
/** The text of a type without what stands in brackets. */
function outermost(s: string): string { for (let was = ""; was !== s;) { was = s; s = s.replace(/\([^()]*\)|\{[^{}]*\}|\[[^[\]]*\]/g, ""); } return s; }
/** Human-readable formatting of a lowered TypeId. (`deep`: so many objects at most in one another. There may be a lot more to tell than there are types.) */
export function formatTy(p: Program, tid: number, names?: ReadonlyMap<number, string>, copies?: ReadonlyMap<number, number>, deep = 4, seen: ReadonlySet<number> = new Set()): string {
  const t = p.types[tid];
  if (!t) return "any";
  if (t[0] === "cls") {
    const uniq = [...new Set(t[1].map((c) => copies?.get(c) ?? c))].map((c) => p.classes[c]!.name);
    if (uniq.length) return uniq.join(" or ");
    const named = names?.get(tid);
    return named ? `\`${named}\`, which nothing in the program is` : "never";
  }
  const named = names?.get(tid);
  // (one of the program's classes may stand below such a one)
  const ofNone = (u: Ty): boolean => u[0] !== "cls" || (u[1].length === 1 && p.classes[u[1][0]!]!.name === ELSEWHERE);
  if (named) return t[0] === "inter" && t[1].length === 2 && isElsewhere(p.types[t[1][1]!]) && ofNone(p.types[t[1][0]!]!) ? `\`${named}\`, which nothing in the program is` : named;
  if (seen.has(tid)) return "...";
  const around = new Set([...seen, tid]), of = (id: number): string => formatTy(p, id, names, copies, deep, around);
  switch (t[0]) {
    case "any": return "any";
    case "never": return "never";
    case "undef": return "undefined";
    case "null": return "null";
    case "object": return "object";
    case "prim": return { num: "number", str: "string", bool: "boolean", big: "bigint", sym: "symbol" }[t[1]];
    case "lit": return t[1] === "str" ? JSON.stringify(t[2]) : t[1] === "big" ? `${t[2]}n` : t[2];
    case "like": return "number";
    case "arr": { const its = of(t[1]); return `${/ [|&] |=>/.test(outermost(its)) ? `(${its})` : its}[]`; }
    case "tuple": return `[${[...t[1].map(of), ...(t[2] !== null ? [`...${of(t[2])}[]`] : [])].join(", ")}]`;
    case "obj": {
      if ([...seen].filter((id) => p.types[id]![0] === "obj").length >= deep) return "{ ... }";
      // (what stands for something of which nothing is said has a sign of that among its names: `partsOfAny` in src/lower.ts)
      const signed = t[1].some(([k]) => k === WHATEVER || k === NO_LIST), ps = t[1].filter(([k]) => !signed || !([WHATEVER, NO_LIST, "call"].includes(k) || k.startsWith("\ue002"))).map(([k, opt, pt]) => `${k}${opt ? "?" : ""}: ${of(pt)}`);
      if (t[2] !== null) ps.push(`[key: string]: ${of(t[2])}`);
      return ps.length ? `{ ${ps.join("; ")} }` : "{}";
    }
    case "fn": {
      const ps = t[2].map((pt, i) => `p${i}: ${of(pt)}`);
      if (t[3] !== null) ps.push(`...rest: ${of(t[3])}[]`);
      return `(${ps.join(", ")}) => ${of(t[4])}`;
    }
    case "made": return t[1] === "outside" ? "something from outside" : `made as ${t[1]}`;
    case "ctor": return t[1].length ? t[1].map((c) => `typeof ${p.classes[c]!.name}`).join(" | ") : "never";
    case "union": return [...new Set(t[1].map(of))].join(" | ");
    case "inter": {
      // (that it has nothing under some names says nothing to people: `lacking` in src/lower.ts)
      const says = t[1].filter((u) => { const o = p.types[u]!; return o[0] !== "obj" || o[2] !== null || !o[1].length || o[1].some(([, opt, pt]) => !opt || p.types[pt]![0] !== "never"); });
      return (says.length ? says : t[1]).map(of).join(" & ");
    }
  }
}
/** That in a text that people may read: as deep as it takes no more than a few lines. */
export function shortTy(p: Program, tid: number, names?: ReadonlyMap<number, string>, copies?: ReadonlyMap<number, number>): string {
  let text = formatTy(p, tid, names, copies, 1);
  for (let deep = 2; deep <= 4; deep++) { const more = formatTy(p, tid, names, copies, deep); if (more.length > 600) break; text = more; }
  return text;
}

/** The places that each instruction reads. */
export function sources(i: Instr): number[] {
  const given = (...[fixed, more]: Args): number[] => (more === undefined ? fixed : [...fixed, more]);
  switch (i[0]) {
    case "prim": case "const": case "undef": case "null": case "fn": case "obj": case "arr": case "outside": case "typed": case "nums": case "catch": case "norule": case "home":
      return [];
    case "op": case "lib": return i[2];
    case "bitwise": return [i[2], i[3]];
    case "update": return [i[2], i[4]];
    case "cls": return i[3] === null ? [] : [i[3]];
    case "copy": return [i[2]];
    case "assume": return i[3][0] === "inst" || i[3][0] === "same" || i[3][0] === "there" ? [i[2], i[3][1]] : i[3][0] === "tag" ? [i[2], i[3][2]] : i[3][0] === "prop" && i[3][2][0] === "inst" ? [i[2], i[3][2][1]] : [i[2]];
    case "get": case "own": case "accessor": case "protoOf": case "target": return [i[2]];
    case "getSuper": return [i[2], i[3]];
    case "set": case "define": case "preset": case "getter": case "setter": return [i[1], i[3]];
    case "index": return [i[2], i[3]];
    case "setIndex": case "defineIndex": case "accessorIndex": return [i[1], i[2], i[3]];
    case "elem": case "values": return [i[2]];
    case "putElem": case "putNamed": case "spread": case "assign": case "relink": return [i[1], i[2]];
    case "coerce": case "throw": case "delete": case "shrink": return [i[1]];
    case "call": return [i[2], i[3], ...given(i[4], i[5])];
    case "callm": return [i[2], ...given(i[4], i[5])];
    case "callSuper": return [i[2], i[3], ...given(i[5], i[6])];
    case "new": return [i[2], ...given(i[3], i[4])];
    case "super": return [i[1], ...given(i[3], i[4])];
  }
}
