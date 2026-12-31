// What an operation on a value comes to, as kernel/Touchstone/Tables.lean has it. The prover works with this copy; if it
// says something else than the kernel's, the kernel refuses the certificate.
import { HAS_INSTANCE, ITERATOR, NO_LIST, TO_PRIMITIVE, TO_STRING_TAG, type Answer, type AVal, type Bitwise, type Cert, type Makes, type Member, type Numeric, type PKind, type Program, type Ty } from "./ir.ts";

export const objectMembers = new Set(["constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty",
  "__lookupGetter__", "__lookupSetter__", "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__",
  "toLocaleString"]);

export const stringMembers = new Set(["length", "anchor", "at", "big", "blink", "bold", "charAt", "charCodeAt", "codePointAt",
  "concat", "endsWith", "fontcolor", "fontsize", "fixed", "includes", "indexOf", "isWellFormed", "italics", "lastIndexOf",
  "link", "localeCompare", "match", "matchAll", "normalize", "padEnd", "padStart", "repeat", "replace", "replaceAll",
  "search", "slice", "small", "split", "strike", "sub", "substr", "substring", "sup", "startsWith", "toWellFormed", "trim",
  "trimStart", "trimLeft", "trimEnd", "trimRight", "toLocaleLowerCase", "toLocaleUpperCase", "toLowerCase", "toUpperCase",
  ITERATOR]);
/** The members of each kind of primitive besides the objects'. */
export const primMembers: Record<PKind, ReadonlySet<string>> = { str: stringMembers, num: new Set(["toExponential", "toFixed", "toPrecision"]), bool: new Set(), big: new Set([TO_STRING_TAG]), sym: new Set(["description", TO_PRIMITIVE, TO_STRING_TAG]) };

export const arrayMembers = new Set(["length", "at", "concat", "copyWithin", "fill", "find", "findIndex", "findLast",
  "findLastIndex", "lastIndexOf", "pop", "push", "reverse", "shift", "unshift", "slice", "sort", "splice", "includes",
  "indexOf", "join", "keys", "entries", "values", "forEach", "filter", "flat", "flatMap", "map", "every", "some", "reduce",
  "reduceRight", "toReversed", "toSorted", "toSpliced", "with", ITERATOR]);
export const functionMembers = new Set(["length", "name", "arguments", "caller", "apply", "bind", "call", "prototype", "groupBy", HAS_INSTANCE]);
export const libraryStatics = new Set(["fromCharCode", "fromCodePoint", "raw", "isFinite", "isInteger", "isNaN", "isSafeInteger", "parseFloat", "parseInt", "asUintN", "asIntN", "for", "keyFor"]);

/** One that is async or a generator, which `new` makes nothing of, has a tag. */
const NONE: ReadonlySet<string> = new Set(), TAG: ReadonlySet<string> = new Set([TO_STRING_TAG]), LIBRARYS: ReadonlySet<string> = new Set([...TAG, ...libraryStatics]);

export const primToPrim = new Set(["toString", "toLocaleString", "at", "charAt", "charCodeAt", "codePointAt",
  "concat", "endsWith", "includes", "indexOf", "isWellFormed", "lastIndexOf", "localeCompare", "normalize", "padEnd",
  "padStart", "repeat", "slice", "substr", "substring", "startsWith", "toWellFormed", "trim", "trimStart",
  "trimEnd", "toLowerCase", "toUpperCase", "toLocaleLowerCase", "toLocaleUpperCase", "toExponential", "toFixed",
  "toPrecision"]);

/** What an array of numbers of the library's has that gives another, and what gives a primitive. */
export const numsToNums = new Set(["subarray", "slice", "fill", "reverse", "copyWithin", "sort"]);
export const numsToPrim = new Set(["at", "indexOf", "lastIndexOf", "includes", "join", "toString", "toLocaleString", "set", "hasOwnProperty", "write"]);
/** May code from outside have put something under the name on an array of numbers? Not under one that the library has there. (Of
 *  those only some are known here: where one is missing, more is said than is true.) */
export const numsGiven = (k: string): boolean => !(k === "buffer" || k === "parent" || objectMembers.has(k) || numsToNums.has(k) || numsToPrim.has(k));

/** May an array keep something under the name with its elements? */
export const namesElement = (k: string): boolean => (k.charCodeAt(0) >= 48 && k.charCodeAt(0) <= 57) || k.charCodeAt(0) === 45 || k === "NaN" || k === "Infinity" || k === "undefined" || k === "null";
/** Is it an element that the name stands for? */
export const isIndex = (k: string): boolean => /^(0|[1-9][0-9]*)$/.test(k);
/** Is `k` an array element index strictly below `len`? */
export const isIndexBelow = (k: string, len: number): boolean => isIndex(k) && Number(k) < len;
/** Does indexing array `a` by constant numeric index `j` definitely hit an initial element `k < len`? */
export const arrHit = (a: AVal, j: AVal): string | undefined => (a[0] === "arr" && j[0] === "const" && j[1] === "num" && isIndexBelow(j[2], a[2] ?? 0) ? j[2] : undefined);

/** What the library asks objects for under symbols of its own. Who has `Symbol` as a value has them by these names, and the
 *  library's functions are things from outside: a program that asks one of those for such a name, with the text written out
 *  somewhere, has no rule. (That none gets one of the symbols in another way is assumed: the kernel knows nothing of it. Those
 *  that `replace` and `split` ask an object for can be had through the constructor of a symbol: see `byItsSymbol`.) */
export const ownSymbols = new Set(["toPrimitive", "hasInstance", "isConcatSpreadable", "toStringTag", "unscopables", "asyncIterator", "asyncDispose", "species"]);
/** And the names under which something from outside has one of them: `Symbol` reached through a symbol's `constructor` has
 *  `iterator` too, which a program may write as a name of its own. */
export const symbolNames = new Set([...ownSymbols, "iterator"]);

export const leadsToPrototype = (k: string): boolean => k === "prototype" || k === "__proto__";
/** The names under which everything has one of the library's own things, or a function that gives one. */
export const sharedNames: ReadonlySet<string> = new Set(["constructor", "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"]);
/** The names that no text spells which is made as the program runs (`maySpell`), but for `__proto__`, which no rule lets anything
 *  have itself. */
export const unmadeNames: ReadonlySet<string> = new Set(["prototype", ...sharedNames]);
/** May a primitive of the kind, made as the program runs, have this text? (That none is one of those is assumed: see
 *  Tables.lean.) */
export const maySpell = (w: PKind, k: string): boolean => (w === "num" || w === "big" || w === "sym" ? namesElement(k) : w === "bool" || !(leadsToPrototype(k) || sharedNames.has(k)));
/** No text spells the name that is made as the program runs, and what is stored under such a text is not kept there. (An object
 *  that a literal has made can have it all the same, with what is copied from something from outside.) */
export const unspelled = (a: AVal, k: string): boolean => a[0] !== "obj" && (leadsToPrototype(k) || sharedNames.has(k));
/** The names under which an object is asked for the primitive that it becomes. */
export const coercers = ["toString", "valueOf", TO_PRIMITIVE];
/** And an array: its own `toString`, or that of every array, which asks for `join`. */
export const arrayCoercers = ["join", ...coercers];
/** Is it a private name of a class (`#m`)? */
const isPrivate = (k: string): boolean => k.startsWith("\ue001") && k !== ITERATOR;
/** `#x`, a name that only one class of the program has: what has none throws when it is asked for it, and none is ever deleted. (No other name
 *  of the checker's own has a `#` in it but the one for all numbers.) */
export const isSharp = (k: string): boolean => k.startsWith("\ue001") && k !== "\ue001#" && k.includes("#");
/** May an array keep something of its own under the name, as an object does? Not under one of those that it has from the
 *  library: what its methods do, how it is gone through and what it becomes as a primitive is written out where it is used, and
 *  nobody asks the array whether it has something else there. */
export const arrayKeeps = (k: string): boolean => namesElement(k) || !(arrayMembers.has(k) || objectMembers.has(k) || isPrivate(k));
/** May the program give it something there? Under every name but its length and those that lead to what is the library's own. (A read
 *  finds that. That the methods and whoever makes a text of it find it too the lowering sees to, `Meant.owns`.) */
export const arrayTakes = (k: string): boolean => k !== "length" && k !== "__proto__" && !sharedNames.has(k);
/** Is it one that an array has from the library, or that the library asks an array for? What stands in place of a method the lowering
 *  knows to call where it is told of it; for one of the language's symbols there is no rule. */
export const asksArrays = (k: string): "member" | "symbol" | undefined => (k === "length" ? undefined : k === ITERATOR || /^\ue001\D/.test(k) ? "symbol" : arrayMembers.has(k) || objectMembers.has(k) ? "member" : undefined);

type Named = readonly (readonly [string, boolean, number])[];
const byName = new WeakMap<Named, Map<string, Named[number]>>();
/** What an object's type says of the name. (Some of the library's have hundreds, and are held against each other.) */
const named = (all: Named, k: string): Named[number] | undefined => {
  if (all.length < 9) return all.find(([k1]) => k1 === k);
  let by = byName.get(all);
  if (by === undefined) { by = new Map(); for (const one of all) if (!by.has(one[0])) by.set(one[0], one); byName.set(all, by); }
  return by.get(k);
};
/** Two types as one number: the first this many times, and the second. */
const PAIR = 2 ** 26;

export class Tables {
  private readonly p: Program;
  private readonly chains: number[][];
  /** For each class what its instances find under each name, and what they have from the beginning on. */
  private readonly found: Map<string, [c: number, m: Member]>[];
  private readonly born: ReadonlySet<string>[];
  private readonly own: ReadonlySet<string>[];
  private readonly shapes: ReadonlySet<string>[];

  /** Which types are below which, as far as that has been asked: only where the types of the program change no more. */
  private readonly below: Map<number, boolean> | undefined;
  /** And what of that the kernel has to be told, each pair by its key: for an answer, or for a test that cannot come out so. */
  private readonly told = { below: new Set<number>(), apart: new Set<number>() };

  constructor(p: Program, settled = false) {
    this.p = p;
    this.below = settled ? new Map() : undefined;
    this.chains = p.classes.map((_, c) => {
      const out: number[] = [];
      for (let q: number | null = c; q !== null && out.length < p.classes.length; q = p.classes[q]!.parent) out.push(q);
      return out;
    });
    this.born = p.classes.map((c) => new Set(c.born));
    this.own = p.classes.map((c) => new Set(c.statics));
    this.shapes = p.shapes.map((ks) => new Set(ks));
    // (every class has a `constructor` of its own: one that a class above writes as a method is not found)
    this.found = p.classes.map((_, c) => new Map(this.chain(c).toReversed().flatMap((q) => p.classes[q]!.members.toReversed().filter(([k]) => k !== "constructor" || q === c).map((m): [string, [number, Member]] => [m[0], [q, m]]))));
  }
  /** The class and its ancestors, nearest first. */
  chain(c: number): number[] { return this.chains[c] ?? []; }
  isSub(c: number, of: number): boolean { return this.chain(c).includes(of); }
  /** What an instance finds under the name, behind the class that declares it. */
  member(c: number, k: string): [c: number, m: Member] | undefined { return this.found[c]!.get(k); }
  /** What `new` makes of the function. */
  makes(f: number): Makes { return this.p.fns[f]!.makes; }
  /** What a function has besides what every function has. */
  statics(f: number): ReadonlySet<string> { return this.makes(f) === "library" ? LIBRARYS : this.makes(f) === "objects" ? NONE : TAG; }
  /** The names of the members that a class and those above it have for their instances, and those of accessors. */
  members(c: number): string[] { return [...new Set(this.chain(c).flatMap((q) => this.p.classes[q]!.members.map(([k]) => k)))]; }
  accessorsOf(c: number): string[] { return this.members(c).filter((k) => this.member(c, k)?.[1][1] === "accessor"); }
  method(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "method" ? [m[0], m[1][2]] : undefined; }
  /** The function that reading the property calls, or storing it. */
  getter(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "accessor" && m[1][2] !== null ? [m[0], m[1][2]] : undefined; }
  setter(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "accessor" && m[1][3] !== null ? [m[0], m[1][3]] : undefined; }
  /** The constructor that makes an instance, behind the class that has written it. */
  ctor(c: number): [c: number, f: number] | undefined {
    for (const q of this.chain(c)) { const f = this.p.classes[q]!.ctor; if (f !== null) return [q, f]; }
    return undefined;
  }

  read(a: AVal, k: string): "own" | "member" | "born" | "library" | "static" | "made" | "proto" | "num" | "size" | "absent" | "plain" | "typedRead" | "throws" | "unknown" {
    switch (a[0]) {
      case "undef": case "null": return "throws";
      case "const": case "prim": return k === "__proto__" ? "unknown" : a[1] === "str" && k === "length" ? "num" : primMembers[a[1]].has(k) || objectMembers.has(k) || (a[1] === "str" && namesElement(k)) ? "plain" : "absent";
      case "inst": {
        const m = this.member(a[1], k);
        if (m !== undefined) return m[1][1] === "method" || m[1][2] !== null ? "member" : "own";
        return k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : this.born[a[1]]!.has(k) ? "born" : "own";
      }
      // (a prototype has what its class has for the instances, and has no field of theirs)
      case "proto": {
        const m = this.member(a[1], k);
        if (m !== undefined) return m[1][1] === "method" || m[1][2] !== null ? "member" : "own";
        return k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      }
      case "obj": return k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : this.shapes[a[2] ?? 0]?.has(k) ? "born" : "own";
      case "arr": return k === "length" ? "num" : k === "__proto__" ? "unknown" : arrayMembers.has(k) || objectMembers.has(k) ? "static" : isIndexBelow(k, a[2] ?? 0) || this.shapes[a[3] ?? 0]?.has(k) ? "born" : "own";
      // (what one above it has from its beginning on it finds there, unless that is deleted, or it is given another prototype)
      case "cls": return k === "prototype" ? "proto" : leadsToPrototype(k) ? "unknown" : functionMembers.has(k) || objectMembers.has(k) ? "static" : this.own[a[1]]!.has(k) ? "born" : this.chain(a[1]).some((c) => this.own[c]!.has(k)) ? "member" : "own";
      case "nums": return k === "__proto__" ? "unknown" : k === "prototype" ? "absent" : k === "length" || k === "byteLength" || k === "byteOffset" || k === "BYTES_PER_ELEMENT" ? "num" : (isIndex(k) && k.length <= 15) ? "size" : k === "buffer" || k === "\ue001of" ? "born" : k === "parent" || k === "\ue001slice" ? "own" : "plain";
      // (one that makes objects has a prototype for them from the beginning on)
      case "fn": return k === "prototype" ? ({ objects: "born", nothing: "own", generators: "unknown", library: "unknown", bound: "own", unknown: "unknown" } as const)[this.makes(a[1])]
        : k === "__proto__" ? "unknown" : functionMembers.has(k) || objectMembers.has(k) || this.statics(a[1]).has(k) ? "static" : this.p.fns[a[1]]!.born?.includes(k) ? "born" : "own";
      case "outside": return k === "__proto__" ? "unknown" : "plain";
      case "typed": return k === "__proto__" ? "unknown" : "typedRead";
      // (nothing can be stored there, so its `prototype` may be told)
      case "shared": return k === "__proto__" ? "unknown" : "plain";
    }
  }
  /** May the read give one of the library's own things? */
  shared(a: AVal, k: string): boolean { const what = this.read(a, k); return (what === "library" || what === "static" || what === "plain" || what === "typedRead") && (a[0] === "shared" || sharedNames.has(k)); }
  /** Does it look there for what it has not itself? */
  inherits(a: AVal, k: string): boolean { const what = this.read(a, k); return what === "own" || what === "member" || what === "made" || what === "library"; }
  store(a: AVal, k: string): "field" | "accessor" | "length" | "flat" | "out" | "typedStore" | "throws" | "unknown" {
    switch (a[0]) {
      case "inst": return k === "__proto__" ? "unknown" : this.member(a[1], k)?.[1][1] === "accessor" ? "accessor" : "field";
      case "obj": return k === "__proto__" ? "unknown" : "field";
      case "arr": return arrayTakes(k) ? "field" : k === "length" ? "length" : "unknown";
      case "undef": case "null": case "const": case "prim": return "throws";
      case "cls": return leadsToPrototype(k) || this.p.classes[a[1]]!.outside || this.p.classes[a[1]]!.library ? "unknown" : "field";
      case "nums": return leadsToPrototype(k) ? "unknown" : k === "parent" ? "field" : "flat";
      // (the name and the length of a function and of a class cannot be stored, but what is said to be there then is more than
      //  there is. An arrow function that has got a `prototype` could stand behind `instanceof`)
      case "fn": return this.makes(a[1]) === "library" || k === "__proto__" || (k === "prototype" && this.makes(a[1]) !== "objects" && this.makes(a[1]) !== "bound") ? "unknown" : "field";
      // (what others look into, a prototype of the library's, is one of its own things)
      case "outside": return k === "__proto__" ? "unknown" : "out";
      case "typed": return k === "__proto__" ? "unknown" : "typedStore";
      // (it would show in every object, or in what the library does)
      case "shared": return "unknown";
      // (what is stored there every instance of the class finds, and every one of a class below it. In what the library has put
      //  on one of its own it looks itself)
      case "proto": return k === "__proto__" || this.p.classes[a[1]]!.library ? "unknown" : this.member(a[1], k)?.[1][1] === "accessor" ? "accessor" : "field";
    }
  }
  /** What comes of making the one the prototype of the other: from then on it finds what that has, or it has done so before (or
   *  the call throws, or does nothing). */
  relink(o: AVal, s: AVal): "links" | "nothing" | "unknown" {
    const none = (a: AVal): boolean => a[0] === "const" || a[0] === "prim";
    if (o[0] === "undef" || o[0] === "null" || none(o) || s[0] === "undef" || none(s) || (o[0] === "obj" && s[0] === "null")) return "nothing";
    if (o[0] !== "obj" && o[0] !== "inst" && o[0] !== "proto") return "unknown";
    if (s[0] === "proto" && s[1] === (o[0] === "inst" ? o[1] : o[0] === "proto" ? this.p.classes[o[1]]!.parent : null)) return "nothing";
    if (o[0] === "proto" && this.p.classes[o[1]]!.library) return "unknown";
    // (what one of the library's has is not told)
    if (s[0] === "cls") return this.p.classes[s[1]]!.library ? "unknown" : "links";
    if (s[0] === "fn") return this.makes(s[1]) === "library" ? "unknown" : "links";
    return s[0] === "null" || s[0] === "obj" || s[0] === "inst" || s[0] === "proto" ? "links" : "unknown";
  }
  /** What comes of deleting the property (of whatever name, where there is none): nothing more than that there may be none, or
   *  a prototype loses what its class has declared, and who looks for it there finds what is here from then on. */
  loss(a: AVal, k: string | null): "nothing" | "unknown" | AVal {
    if (a[0] === "shared") return k === null || k === "__proto__" || k === "constructor" || k === "valueOf" || k === "then" ? "unknown" : "nothing";
    if (a[0] !== "proto") return "nothing";
    const { library, parent, members } = this.p.classes[a[1]]!;
    if (library) return "unknown";
    if (k !== null && k !== "constructor" && !members.some(([m]) => m === k)) return "nothing";
    return parent !== null ? ["proto", parent] : k === null || objectMembers.has(k) ? "unknown" : ["null"];
  }
  /** May the object get a property of its own under the name, or an accessor? */
  defines(a: AVal, k: string): boolean { return a[0] === "arr" ? arrayTakes(k) : a[0] === "nums" ? k === "buffer" || k === "parent" || k === "\ue001slice" || k === "\ue001of" : a[0] === "fn" ? this.store(a, k) === "field" : this.accessors(a, k); }
  accessors(a: AVal, k: string): boolean {
    switch (a[0]) {
      case "obj": case "inst": return k !== "__proto__";
      case "cls": return !leadsToPrototype(k) && !this.p.classes[a[1]]!.library;
      case "proto": return k !== "__proto__" && !this.p.classes[a[1]]!.library;
      // (`f.call(o)` is written out as the call that it makes, which asks nobody what stands there)
      case "fn": return this.makes(a[1]) !== "library" && (!leadsToPrototype(k) || (k === "prototype" && this.makes(a[1]) === "bound")) && k !== "call" && k !== "apply" && k !== "bind";
      default: return false;
    }
  }
  /** May it get a property of its own under a name that nobody knows? (Not one of the library's functions or classes nor its
   *  prototype, which the library reads under some names itself.) */
  definesAny(a: AVal): boolean { return a[0] === "obj" || a[0] === "inst" || ((a[0] === "cls" || a[0] === "proto") && !this.p.classes[a[1]]!.library) || (a[0] === "fn" && this.makes(a[1]) !== "library"); }
  /** And an accessor? A function may not, which has `call`, `apply` and `bind`. */
  accessorsAny(a: AVal): boolean { return a[0] !== "fn" && this.definesAny(a); }
  index(o: AVal, i: AVal): "elem" | "key" | "char" | "number" | "flat" | "plain" | "throws" {
    const k = i[0] === "const" || i[0] === "prim" ? i[1] : i[0] === "undef" || i[0] === "null" ? i[0] : "object";
    if (o[0] === "undef" || o[0] === "null") return "throws";
    if (k === "str" || k === "object") return "key";          // (an object is asked for a text)
    switch (o[0]) {
      case "arr": return k === "bool" ? "key" : "elem";
      case "inst": case "proto": case "obj": case "cls": case "fn": case "shared": case "typed": return "key";
      case "nums": return k === "num" ? "number" : k === "bool" ? "key" : "flat";
      case "const": case "prim": return k === "num" && o[1] === "str" ? "char" : "plain";
      case "outside": return "plain";
    }
  }
  iterate(a: AVal): "elems" | "chars" | "numbers" | "plain" | "typedIter" | "library" | "throws" {
    switch (a[0]) {
      case "arr": return "elems";
      case "const": case "prim": return a[1] === "str" ? "chars" : "throws";
      case "nums": return "numbers";
      case "outside": return "plain";
      case "typed": return "typedIter";
      case "shared": return "library";
      case "undef": case "null": case "fn": case "cls": case "inst": case "proto": case "obj": return "throws";
    }
  }
  /** (What each that gives primitives gives `givenKinds` has. What puts an accessor on something, or gives one, has no rule.) */
  invoke(a: AVal, k: string): "throws" | "prim" | "self" | "nums" | "plain" | "out" | "typedCall" | "unknown" {
    if (a[0] !== "undef" && a[0] !== "null" && sharedNames.has(k) && (k !== "constructor" || a[0] === "fn" || a[0] === "cls" || a[0] === "outside" || a[0] === "typed")) return "unknown";
    const object = k === "toString" || k === "hasOwnProperty" || k === "isPrototypeOf" || k === "propertyIsEnumerable" ? "prim"
      : k === "valueOf" ? "self" : objectMembers.has(k) ? "out" : "throws";
    switch (a[0]) {
      case "undef": case "null": return "throws";
      case "const": case "prim": return !(primMembers[a[1]].has(k) || objectMembers.has(k)) ? "throws" : primToPrim.has(k) ? "prim" : k === "valueOf" ? "plain" : "out";
      case "inst": case "proto": return this.member(a[1], k) !== undefined ? "throws" : object;
      case "obj": return object;
      case "fn": case "cls": return k === "toString" ? "prim" : k === "valueOf" ? "self" : functionMembers.has(k) || objectMembers.has(k) || (a[0] === "fn" && this.statics(a[1]).has(k)) ? "out" : "throws";
      case "arr": return arrayMembers.has(k) || objectMembers.has(k) || namesElement(k) ? "out" : "throws";
      case "nums": return k === "valueOf" ? "self" : numsToNums.has(k) ? "nums" : numsToPrim.has(k) ? "prim" : k === "keys" || k === "values" || k === "entries" || k === ITERATOR || k === "toJSON" || k === "toReversed" || k === "toSorted" || k === "with" ? "plain" : "out";
      case "outside": return "out";
      case "typed": return "typedCall";
      case "shared": return object === "prim" ? "prim" : k === "toJSON" || k === ITERATOR || k === "next" || k === "return" || k === "throw" ? "plain" : "unknown";
    }
  }
  callsLibrary(a: AVal): boolean { return a[0] === "outside" || a[0] === "shared" || a[0] === "typed" || (a[0] === "cls" && this.p.classes[a[1]]!.outside); }

  tyOf(tid: number): Ty { return this.p.types[tid] ?? ["any"]; }

  inhabitOf(tid: number): { hasAny: boolean; vals: AVal[] } {
    const go = (fuel: number, id: number): { hasAny: boolean; vals: AVal[] } => {
      if (fuel === 0) return { hasAny: true, vals: [] };
      const t = this.tyOf(id);
      switch (t[0]) {
        case "any": return { hasAny: true, vals: [] };
        case "never": return { hasAny: false, vals: [] };
        case "undef": return { hasAny: false, vals: [["undef"]] };
        case "null": return { hasAny: false, vals: [["null"]] };
        case "prim": return { hasAny: false, vals: [["prim", t[1]]] };
        case "like": return { hasAny: false, vals: [["prim", "num"]] };
        case "lit": return { hasAny: false, vals: [t[1] === "sym" ? ["prim", "sym"] : ["const", t[1], t[2]]] };
        case "union": {
          let hasAny = false;
          const vals: AVal[] = [];
          for (const u of t[1]) {
            const r = go(fuel - 1, u);
            hasAny ||= r.hasAny;
            vals.push(...r.vals);
          }
          return { hasAny, vals };
        }
        default: return { hasAny: false, vals: [["typed", id]] };
      }
    };
    return go(this.p.types.length + 1, tid);
  }

  propRead(tid: number, k: string): { kind: "known"; opt: boolean; ty: number } | { kind: "num" | "size" | "absent" | "any" } {
    const go = (fuel: number, id: number): { kind: "known"; opt: boolean; ty: number } | { kind: "num" | "size" | "absent" | "any" } => {
      if (fuel === 0) return { kind: "any" };
      const t = this.tyOf(id);
      switch (t[0]) {
        case "arr": return k === "length" ? { kind: "num" } : namesElement(k) ? { kind: "known", opt: true, ty: t[1] } : { kind: "any" };
        case "tuple": {
          if (k === "length") return { kind: "num" };
          if (isIndex(k)) {
            const i = Number(k);
            if (i < t[1].length) return { kind: "known", opt: false, ty: t[1][i]! };
            return t[2] !== null ? { kind: "known", opt: true, ty: t[2] } : { kind: "absent" };
          }
          return namesElement(k) ? { kind: "absent" } : { kind: "any" };
        }
        case "obj": {
          const found = t[1].find(([name]) => name === k);
          if (found) return { kind: "known", opt: found[1], ty: found[2] };
          return t[2] !== null ? { kind: "known", opt: true, ty: t[2] } : { kind: "any" };
        }
        case "cls": return t[2] !== undefined ? go(fuel - 1, t[2]) : { kind: "any" };
        case "inter": {
          for (const u of t[1]) {
            const r = go(fuel - 1, u);
            if (r.kind !== "any") return r;
          }
          return { kind: "any" };
        }
        default: return { kind: "any" };
      }
    };
    return go(this.p.types.length + 1, tid);
  }

  /** The names that the type tells of one by one. */
  declared(tid: number): readonly string[] {
    const go = (fuel: number, id: number): readonly string[] => {
      const t = this.tyOf(id);
      return fuel === 0 ? [] : t[0] === "obj" ? t[1].map(([k]) => k) : t[0] === "cls" && t[2] !== undefined ? go(fuel - 1, t[2])
        : t[0] === "inter" ? t[1].flatMap((u) => go(fuel - 1, u)) : [];
    };
    return go(this.p.types.length + 1, tid).filter((k) => this.read(["typed", tid], k) === "typedRead");
  }
  /** What it says of every other name, if it says something. */
  indexed(tid: number): number | undefined {
    const go = (fuel: number, id: number): number | undefined => {
      const t = this.tyOf(id);
      if (fuel === 0) return undefined;
      if (t[0] === "inter") { for (const u of t[1]) { const i = go(fuel - 1, u); if (i !== undefined) return i; } return undefined; }
      return t[0] === "obj" ? t[2] ?? undefined : t[0] === "cls" && t[2] !== undefined ? go(fuel - 1, t[2]) : undefined;
    };
    return go(this.p.types.length + 1, tid);
  }

  /** What each signature of such a function gives, and the places to which goes what it is handed (`undefined`: nobody knows). */
  private signatures(tid: number): ([number, readonly number[]] | undefined)[] {
    const known = this.signed.get(tid);
    if (known) return known;
    const go = (fuel: number, id: number): ([number, readonly number[]] | undefined)[] => {
      if (fuel === 0) return [undefined];
      const t = this.tyOf(id);
      if (t[0] === "fn") return [[t[4], t[5] ?? []]];
      if (t[0] === "inter") return t[1].flatMap((u) => go(fuel - 1, u));
      // (where it is undefined or null there is nothing to call, and nothing comes of it)
      if (t[0] === "union") { const called = t[1].filter((u) => this.tyOf(u)[0] !== "undef" && this.tyOf(u)[0] !== "null"); return called.length === 1 ? go(fuel - 1, called[0]!) : [undefined]; }
      return [];
    }, all = go(this.p.types.length + 1, tid);
    this.signed.set(tid, all);
    return all;
  }
  private readonly signed = new Map<number, ([number, readonly number[]] | undefined)[]>();
  /** What a function of this type gives, where all its signatures say the same: which of them a call is by is not known here. */
  callRet(tid: number): number | undefined {
    const all = this.signatures(tid), one = all[0]?.[0];
    return all.every((s) => s !== undefined && s[0] === one) ? one : undefined;
  }

  /** Is it something from outside whose type says nothing of what stands there under the name? */
  unsaid(a: AVal, k: string): boolean {
    return a[0] === "typed" && this.propRead(a[1], k).kind === "any";
  }
  /** Is it an object whose literal gives it something under the name from the start? */
  bornWith(a: AVal, k: string): boolean { return (a[0] === "obj" || a[0] === "arr" || a[0] === "inst" || a[0] === "cls" || a[0] === "fn") && this.read(a, k) === "born"; }
  /** The places to which goes what a function of this type is handed. (One that has two such types may do with it what either says: that is
   *  any code from outside.) */
  callTo(a: AVal): readonly number[] {
    // (where it has several signatures they all have the same places: the kernel looks at each)
    return (a[0] === "typed" ? this.signatures(a[1]) : [])[0]?.[1] ?? [];
  }
  /** The one of these that comes at `i`, or the last. */
  takesAt(to: readonly number[], i: number): number { return to[i] ?? to.at(-1) ?? this.p.out; }

  methodTo(tid: number, k: string): readonly number[] {
    const r = this.propRead(tid, k);
    return r.kind === "known" && this.callRet(r.ty) !== undefined ? this.callTo(["typed", r.ty]) : [];
  }

  methodRet(tid: number, k: string): number | undefined {
    const r = this.propRead(tid, k);
    return r.kind === "known" ? this.callRet(r.ty) : undefined;
  }

  /** What its own iterator gives one by one, by what the type says of `[Symbol.iterator]().next()`. (The last answer, the one that is
   *  `done: true` by its type, gives nothing more.) */
  private stepsOf(tid: number): number[] | undefined {
    const it = this.methodRet(tid, ITERATOR), r = it === undefined ? undefined : this.methodRet(it, "next");
    if (r === undefined) return undefined;
    const { hasAny, vals } = this.inhabitOf(r), out: number[] = [];
    if (hasAny) return undefined;
    for (const v of vals) {
      if (v[0] !== "typed") return undefined;
      const done = this.propRead(v[1], "done"), d = done.kind === "known" && !done.opt ? this.tyOf(done.ty) : undefined;
      if (d?.[0] === "lit" && d[1] === "bool" && d[2] === "true") continue;
      const value = this.propRead(v[1], "value");
      if (value.kind !== "known" || value.opt) return undefined;
      out.push(value.ty);
    }
    return out;
  }
  iterElem(tid: number): number[] | undefined {
    const go = (fuel: number, id: number): number[] | undefined => {
      if (fuel === 0) return undefined;
      const t = this.tyOf(id);
      if (t[0] === "arr") return [t[1]];
      if (t[0] === "tuple") return t[2] !== null ? [...t[1], t[2]] : [...t[1]];
      if (t[0] === "obj") return this.stepsOf(id);
      if (t[0] === "inter") { for (const u of t[1]) { const r = go(fuel - 1, u); if (r !== undefined) return r; } }
      return undefined;
    };
    return go(this.p.types.length + 1, tid);
  }

  anyRead(tid: number, w: PKind): number[] | undefined {
    const go = (fuel: number, id: number): number[] | undefined => {
      if (fuel === 0) return undefined;
      const t = this.tyOf(id);
      if (t[0] === "arr") return w === "num" || w === "big" || w === "sym" ? [t[1]] : undefined;
      if (t[0] === "tuple") return w === "num" || w === "big" || w === "sym" ? (t[2] !== null ? [...t[1], t[2]] : [...t[1]]) : undefined;
      if (t[0] === "obj" && t[2] !== null) return [t[2], ...t[1].map((e) => e[2])];
      if (t[0] === "cls" && t[2] !== undefined) return go(fuel - 1, t[2]);
      // (what the first of them says of a name is what reading there gives: `propRead`)
      if (t[0] === "inter" && t[1].length) return go(fuel - 1, t[1][0]!);
      return undefined;
    };
    return go(this.p.types.length + 1, tid);
  }

  allPropTys(tid: number): number[] {
    const go = (fuel: number, id: number): number[] => {
      if (fuel === 0) return [];
      const t = this.tyOf(id);
      switch (t[0]) {
        case "arr": return [t[1]];
        case "tuple": return t[2] !== null ? [...t[1], t[2]] : [...t[1]];
        case "obj": return [...t[1].map((e) => e[2]), ...(t[2] !== null ? [t[2]] : [])];
        case "cls": return t[2] !== undefined ? go(fuel - 1, t[2]) : [];
        case "inter": return t[1].flatMap((u) => go(fuel - 1, u));
        default: return [];
      }
    };
    return go(this.p.types.length + 1, tid);
  }

  acceptsUndef(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "any" || t[0] === "undef") return true;
      if (t[0] === "union") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "inter") return t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  /** Is every number one of the type? */
  private takesNum(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      return t[0] === "any" || (t[0] === "prim" && t[1] === "num") || (t[0] === "union" && t[1].some((u) => go(fuel - 1, u))) || (t[0] === "inter" && t[1].every((u) => go(fuel - 1, u)));
    };
    return go(this.p.types.length + 1, tid);
  }

  /** Is the one type below the other? It is where nothing speaks against it (types name each other in circles). */
  subTy(a: number, b: number): boolean {
    // (what is being asked holds for as long as nothing speaks against it: `asked`, each with its depth. `first`: the outermost of these on which
    // the answer rests. `held`: those that are so if one further out is, in the order in which they were found, and on which that rests)
    const known = this.below ?? new Map<number, boolean>(), asked = new Map<number, number>(), rests = new Map<number, number>(), held: number[] = [];
    let first = Infinity;
    const sub = (x: number, y: number): boolean => {
      if (x === y) return true;
      const key = x * PAIR + y, at = asked.get(key) ?? rests.get(key), had = known.get(key);
      if (at !== undefined) { first = Math.min(first, at); return true; }
      if (had !== undefined) return had;
      const deep = asked.size, before = first, from = held.length;
      first = Infinity;
      asked.set(key, deep);
      const is = this.belowStep(x, y, sub);
      asked.delete(key);
      if (is && first < deep) { rests.set(key, first); held.push(key); first = Math.min(first, before); return true; }
      for (const k of held.splice(from)) { rests.delete(k); if (is) known.set(k, true); }
      known.set(key, is);
      first = before;
      return is;
    };
    return sub(a, b);
  }

  /** The same, for the kernel to be told of where it is. */
  isBelow(a: number, b: number): boolean {
    const is = this.subTy(a, b);
    if (is) this.told.below.add(a * PAIR + b);
    return is;
  }

  /** May it come out as `truth` that the one is below the other? (The kernel takes it that it may, unless it is told that it cannot.) */
  mayBelow(a: number, b: number, truth: boolean): boolean {
    const is = this.subTy(a, b);
    if (is !== truth) this.told[is ? "below" : "apart"].add(a * PAIR + b);
    return is === truth;
  }

  /** What the kernel is told of the types: which are below which, and which are not, with all that this rests on. */
  compared(): Pick<Cert, "below" | "apartTypes"> {
    if (this.told.below.size + this.told.apart.size === 0) return { below: [], apartTypes: [] };
    const none = [...this.below ?? []].filter(([, is]) => !is), order = new Map(none.map(([key], n) => [key, n]));
    const reached = (from: Iterable<number>, sub: (key: number, of: number) => boolean, truth: boolean): number[] => {
      const out = new Set<number>(from);
      for (const key of out) this.belowStep(Math.floor(key / PAIR), key % PAIR, (x, y) => {
        const is = x === y || sub(x * PAIR + y, key);
        if (is === truth && x !== y) out.add(x * PAIR + y);
        return is;
      });
      return [...out].filter((key) => Math.floor(key / PAIR) !== key % PAIR);
    };
    const pair = (key: number): [number, number] => [Math.floor(key / PAIR), key % PAIR];
    return {
      below: reached(this.told.below, (key) => this.subTy(...pair(key)), true).map(pair),
      // (each was found not to be so by what had been found before it)
      apartTypes: reached(this.told.apart, (key, of) => !((order.get(key) ?? Infinity) < order.get(of)!), false).map((key) => [...pair(key), order.get(key)!]),
    };
  }

  /** Is `x` below `y` as far as the two themselves say, where `sub` says it of the types that they name? (`belowStep`) */
  private belowStep(x: number, y: number, sub: (x: number, y: number) => boolean): boolean {
    // (what may stand under the other names: of `Record<string, unknown>` every object is one)
    const saysNothing = (idx: number | null): boolean => idx === null || this.tyOf(idx)[0] === "any";
    // (`{ name?: unknown }`: everything that has properties has that)
    const asksNothing = (opt: boolean, t: number): boolean => opt && this.tyOf(t)[0] === "any";
    const tx = this.tyOf(x), ty = this.tyOf(y);
    if (ty[0] === "any" || tx[0] === "never") return true;
    if (tx[0] === "union") return tx[1].every((u) => sub(u, y));
    if (ty[0] === "inter") return ty[1].every((v) => sub(x, v));
    if (ty[0] === "union") return ty[1].some((v) => sub(x, v));
    if (tx[0] === "inter") return tx[1].some((u) => sub(u, y));
    if (tx[0] === "undef" && ty[0] === "undef") return true;
    if (tx[0] === "null" && ty[0] === "null") return true;
    if (tx[0] === "prim" && ty[0] === "prim") return tx[1] === ty[1];
    if (tx[0] === "lit" && ty[0] === "prim") return tx[1] === ty[1];
    if (tx[0] === "like" && ty[0] === "prim") return ty[1] === "num";
    if (tx[0] === "lit" && ty[0] === "lit") return tx[1] === ty[1] && tx[2] === ty[2] && tx[1] !== "sym";
    if (tx[0] === "made" && ty[0] === "made") return tx[1] === ty[1];
    if (ty[0] === "object") return tx[0] === "object" || tx[0] === "cls" || tx[0] === "arr" || tx[0] === "tuple" || tx[0] === "obj" || tx[0] === "fn";
    if (tx[0] === "cls" && ty[0] === "cls") return tx[1].every((c) => ty[1].some((d) => this.isSub(c, d)));
    if (tx[0] === "cls" && tx[2] !== undefined && ty[0] === "obj") return sub(tx[2], y);
    if (tx[0] === "arr" && ty[0] === "arr") return sub(tx[1], ty[1]);
    if (tx[0] === "tuple" && ty[0] === "arr") return tx[1].every((e) => sub(e, ty[1])) && (tx[2] === null || sub(tx[2], ty[1]));
    if (tx[0] === "tuple" && ty[0] === "tuple") {
      if (tx[1].length < ty[1].length) return false;
      if (!ty[1].every((t2, i) => sub(tx[1][i]!, t2))) return false;
      if (ty[2] !== null) return tx[1].slice(ty[1].length).every((t1) => sub(t1, ty[2]!)) && (tx[2] === null || sub(tx[2], ty[2]));
      return tx[1].length === ty[1].length && tx[2] === null;
    }
    if (tx[0] === "obj" && ty[0] === "obj") {
      const ps1 = tx[1], idx1 = tx[2], ps2 = ty[1], idx2 = ty[2];
      const propsOk = ps2.every(([k, opt2, t2]) => {
        const found = named(ps1, k);
        if (found) return (!found[1] || opt2) && sub(found[2], t2);
        return asksNothing(opt2, t2) || idx1 !== null && opt2 && sub(idx1, t2);
      });
      if (!propsOk) return false;
      if (saysNothing(idx2)) return true;
      return idx1 !== null && idx2 !== null && sub(idx1, idx2) && ps1.every(([, , t1]) => sub(t1, idx2));
    }
    // (of what an array has besides its elements nothing is said here but its length, and of the others nothing)
    if (ty[0] === "obj" && saysNothing(ty[2])) {
      if (tx[0] === "arr" || tx[0] === "tuple") return ty[1].every(([k, opt, t]) => (k === "length" && this.takesNum(t)) || asksNothing(opt, t));
      if (tx[0] === "object" || (tx[0] === "cls" && tx[2] === undefined) || tx[0] === "fn") return ty[1].every(([, opt, t]) => asksNothing(opt, t));
    }
    if (tx[0] === "fn" && ty[0] === "fn") {
      const [th1, ps1, r1, ret1] = [tx[1], tx[2], tx[3], tx[4]], [th2, ps2, r2, ret2] = [ty[1], ty[2], ty[3], ty[4]];
      if (!sub(th2, th1) || !sub(ret1, ret2)) return false;
      const paramsOk = ps1.every((t1, i) => {
        if (i < ps2.length) return sub(ps2[i]!, t1);
        return r2 !== null ? sub(r2, t1) : this.acceptsUndef(t1);
      });
      if (!paramsOk) return false;
      if (r1 === null) return true;
      return ps2.slice(ps1.length).every((t2) => sub(t2, r1)) && (r2 === null || sub(r2, r1));
    }
    return false;
  }

  private typedIsSub(tid: number, c: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "cls") return t[1].length > 0 && t[1].every((d) => this.isSub(d, c));
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  private typedDisjoint(tid: number, c: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "cls") return t[1].length > 0 && t[1].every((d) => !this.isSub(d, c) && !this.isSub(c, d));
      if (t[0] === "arr" || t[0] === "tuple" || t[0] === "fn") return true;
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  private isArrTy(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "arr" || t[0] === "tuple") return true;
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  private isNotArrTy(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "fn" || t[0] === "cls") return true;
      if (t[0] === "obj") return t[1].some(([k]) => k === NO_LIST);
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  private isFnTy(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "fn") return true;
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  private isNonFnObjTy(tid: number): boolean {
    const go = (fuel: number, id: number): boolean => {
      if (fuel === 0) return false;
      const t = this.tyOf(id);
      if (t[0] === "arr" || t[0] === "tuple" || t[0] === "cls") return true;
      // (whatever can be called has a `call`)
      if (t[0] === "obj") return t[1].some(([k, , u]) => k === "call" && this.tyOf(u)[0] === "never");
      if (t[0] === "inter") return t[1].some((u) => go(fuel - 1, u));
      if (t[0] === "union") return t[1].length > 0 && t[1].every((u) => go(fuel - 1, u));
      return false;
    };
    return go(this.p.types.length + 1, tid);
  }

  mayInst(v: AVal, e: AVal, truth: boolean): boolean {
    switch (e[0]) {
      // (a prototype is one of those above it: `Sub.prototype instanceof Base`, not `Base.prototype instanceof Base`)
      case "cls":
        if (v[0] === "typed") {
          if (this.typedIsSub(v[1], e[1])) return truth || !this.p.classes[e[1]]!.once;
          if (this.typedDisjoint(v[1], e[1])) return !truth || this.p.classes[e[1]]!.outside;
          return true;
        }
        return (v[0] === "inst" && this.isSub(v[1], e[1])) || (v[0] === "proto" && v[1] !== e[1] && this.isSub(v[1], e[1])) ? truth || !this.p.classes[e[1]]!.once : !truth || ((v[0] === "outside" || v[0] === "shared") && this.p.classes[e[1]]!.outside);
      // (what stands under a function's `prototype` when it is asked nobody follows, and where there can be nothing the question
      //  throws)
      case "fn": return !truth || v[0] === "outside" || v[0] === "shared" || v[0] === "typed" || (!noThing(v) && this.makes(e[1]) !== "nothing" && this.makes(e[1]) !== "library");
      case "outside": case "shared": case "typed": return true;
      default: return false;
    }
  }
  /** May `instanceof` say this of a thing that finds `w`, which the program has made its prototype, or that of what is its prototype? */
  mayFindInst(w: AVal, e: AVal, truth: boolean): boolean {
    return !truth || e[0] !== "cls" || (w[0] === "inst" || w[0] === "proto" ? this.isSub(w[1], e[1]) : w[0] !== "obj" && w[0] !== "null");
  }
  mayHave(v: AVal, k: string, truth: boolean): boolean {
    switch (v[0]) {
      case "undef": case "null": case "const": case "prim": return false;
      case "inst": return this.member(v[1], k) !== undefined || objectMembers.has(k) ? truth || isPrivate(k) : !truth && (isPrivate(k) || this.read(v, k) !== "born");
      case "obj": return objectMembers.has(k) || (!truth && this.read(v, k) !== "born");
      case "arr": return arrayMembers.has(k) || objectMembers.has(k) || (!truth && this.read(v, k) !== "born");
      // (`{ k?: never }`: there is none, but for what every object has. And what gives something other than undefined is there)
      case "typed": {
        const r = this.propRead(v[1], k);
        return truth ? objectMembers.has(k) || !(r.kind === "known" && r.opt && this.tyOf(r.ty)[0] === "never") : namesElement(k) || isPrivate(k) || !(r.kind === "known" && !r.opt) || this.acceptsUndef(r.ty);
      }
      default: return true;
    }
  }
  mayArr(v: AVal, truth: boolean): boolean {
    if (v[0] === "arr") return truth;
    if (v[0] === "typed") {
      if (this.isArrTy(v[1])) return truth;
      if (this.isNotArrTy(v[1])) return !truth;
      return true;
    }
    return v[0] === "outside" || v[0] === "shared" || !truth;
  }
  mayTypeof(v: AVal, t: string, truth: boolean): boolean {
    if (v[0] === "typed") {
      if (this.isFnTy(v[1])) return (t === "function") === truth;
      if (this.isNonFnObjTy(v[1])) return (t === "object") === truth;
      return !truth || t === "object" || t === "function";
    }
    return mayTypeof(v, t, truth);
  }
}

// What is known of a number: the kernel's own account of it is in Kernel.lean, from `agree` to `bitwise`, and proved there.
/** The answers that the number gives, where that is all that is known of it. */
export const answers = (a: AVal): readonly Answer[] | undefined => (a[0] === "prim" && a.length > 2 ? (a.slice(2) as unknown as Answer[]) : undefined);
const like = (ts: readonly Answer[]): AVal => ["prim", "num", ...ts] as unknown as AVal;
const same = (t: Answer, u: Answer): boolean => t.length === u.length && t.every((x, i) => x === u[i]);
/** The bits of `m` that the mask has. */
const cut = (m: number, mask: number): number => (m & mask) >>> 0;
const int = (a: AVal): number | undefined => (a[0] === "const" && a[1] === "num" && /^-?\d+$/.test(a[2]) && Number.isSafeInteger(Number(a[2])) ? Number(a[2]) : undefined);
/** Does the number itself give the answer? */
export const says = (n: number, t: Numeric): boolean => (t[0] === "bits" ? cut(n, t[1]) === t[2] : t[0] === "least" ? n >= t[1] : (n | 0) === n);
/** May one number give both answers? */
function agree(t: Answer, u: Answer): boolean {
  if (t[1] === "bits" && u[1] === "bits") {
    if (t[0] && u[0]) return cut(t[3], u[2]) === cut(u[3], t[2]);
    const [yes, no] = t[0] ? [t, u] : [u, t];
    return !yes[0] || !(cut(yes[2], no[2]) === no[2] && cut(yes[3], no[2]) === no[3]);
  }
  if (t[1] === "whole" && u[1] === "whole") return t[0] === u[0];
  return !(t[1] === "least" && u[1] === "least" && t[0] !== u[0]) || (t[0] ? t[2] < u[2] : u[2] < t[2]);
}
/** Does a number that gives the first answer give the second? */
function implies(t: Answer, u: Answer): boolean {
  if (t[1] === "bits" && u[1] === "bits" && t[0]) return cut(t[2], u[2]) === u[2] ? (cut(t[3], u[2]) === u[3]) === u[0] : !u[0] && cut(t[3], u[2]) !== cut(u[3], t[2]);
  if (t[1] === "least" && u[1] === "least" && t[0] === u[0]) return t[0] ? u[2] <= t[2] : t[2] <= u[2];
  return same(t, u);
}
/** Does the number give the answer, whichever of those it is that are called so? */
function gives(a: AVal, t: Answer): boolean {
  const n = int(a), [truth, ...test] = t;
  return n !== undefined ? says(n, test) === truth : answers(a)?.some((u) => implies(u, t)) ?? false;
}
/** Is every number called `a` among those called `by`? */
export const covers = (by: AVal, a: AVal): boolean => (answers(by) ?? []).every((t) => gives(a, t));
/** One answer more: what is known of the bits goes together, and of two bounds the nearer one stays. */
function add(t: Answer, ts: readonly Answer[]): Answer[] {
  const i = ts.findIndex((u) => t[0] === u[0] && t[1] === u[1] && (t[0] || t[1] === "least")), u = ts[i];
  if (t[1] === "bits" && u?.[1] === "bits") return ts.with(i, [true, "bits", (u[2] | t[2]) >>> 0, (u[3] | t[3]) >>> 0]);
  if (t[1] === "least" && u?.[1] === "least") return ts.with(i, [t[0], "least", (t[0] ? Math.max : Math.min)(u[2], t[2])]);
  return ts.some((u) => same(t, u)) ? [...ts] : [...ts, t];
}
/** The same number when it has given the answer. */
export function withAnswer(a: AVal, t: Answer): AVal {
  const ts = answers(a);
  return ts ? like(add(t, ts)) : a[0] === "prim" && a[1] === "num" ? like([t]) : a;
}
/** The bits that are known of what a bitwise operator makes of the value. */
function wordOf(a: AVal): [mask: number, is: number] {
  if (a[0] === "undef" || a[0] === "null") return [0xffffffff, 0];
  const n = int(a), t = answers(a)?.find((t) => t[0] && t[1] === "bits") as [true, "bits", number, number] | undefined;
  return n !== undefined ? [0xffffffff, n >>> 0] : t ? [t[2], t[3]] : [0, 0];
}
/** The highest of its 32 bits, where that is known. */
export function highest(a: AVal): boolean | undefined { const [mask, is] = wordOf(a); return mask >>> 31 === 0 ? undefined : is >>> 31 === 1; }
const WHOLE: Answer = [true, "whole"];
/** The number that comes of the two: that one where all of its bits are known, and the one of the two where it is whole and stays as it
 *  is. */
export function bitwise(op: Bitwise, a: AVal, b: AVal): AVal {
  const [m, i] = wordOf(a), [n, j] = wordOf(b), zeros = [(m ^ i) >>> 0, (n ^ j) >>> 0] as const;
  // (0 and anything is 0, 1 or anything is 1)
  const is = cut(op === "or" ? i | j : op === "and" ? i & j : i ^ j, op === "xor" ? m & n : 0xffffffff), mask = (op === "xor" ? m & n : is | (op === "or" ? zeros[0] & zeros[1] : zeros[0] | zeros[1])) >>> 0;
  if (mask === 0xffffffff) return ["const", "num", String(is | 0)];
  // (`x | 0` is x where x is whole)
  const nothing = op === "and" ? 0xffffffff : 0;
  for (const [x, w, by] of [[a, n, j], [b, m, i]] as const) if (w === 0xffffffff && by === nothing && answers(x)?.some((t) => same(t, WHOLE))) return x;
  return like([...(mask === 0 ? [] : [[true, "bits", mask, is] as Answer]), [true, "whole"]]);
}
/** What both numbers are: no more is said of either than holds of both. */
export function either(a: AVal, b: AVal): AVal {
  const out: Answer[] = [], x = wordOf(a), y = wordOf(b), mask = (x[0] & y[0] & ~(x[1] ^ y[1])) >>> 0;
  for (const [ts, of] of [[answers(a), b], [answers(b), a]] as const) for (const t of ts ?? []) if (!(t[0] && t[1] === "bits") && gives(of, t) && !out.some((u) => same(t, u))) out.push(t);
  if (mask !== 0) out.unshift([true, "bits", mask, cut(x[1], mask)]);
  if (gives(a, WHOLE) && gives(b, WHOLE) && !out.some((t) => same(t, WHOLE))) out.push(WHOLE);
  return out.length ? like(out) : ["prim", "num"];
}
/** May the number come out of the test as `truth`? Undefined and null are 0 to `&`, and to `>=` undefined is no number and null
 *  is 0. */
export function mayNumber(a: AVal, t: Numeric, truth: boolean): boolean {
  if (a[0] === "undef") return t[0] === "bits" ? (t[2] === 0) === truth : !truth;
  if (a[0] === "null") return t[0] === "bits" ? (t[2] === 0) === truth : t[0] === "least" ? (t[1] <= 0) === truth : !truth;
  const n = int(a);
  return n !== undefined ? says(n, t) === truth : answers(a)?.every((u) => agree(u, [truth, ...t])) ?? true;
}
const KINDS: [kinds: PKind[], undef: boolean, names: string][] = [
  [["str"], false, "toString toLocaleString charAt concat normalize padEnd padStart repeat slice substr substring toWellFormed trim trimStart trimEnd toLowerCase toUpperCase toLocaleLowerCase toLocaleUpperCase toExponential toFixed toPrecision join"],
  [["num"], false, "charCodeAt indexOf lastIndexOf localeCompare search write"], [["bool"], false, "endsWith includes isWellFormed startsWith hasOwnProperty isPrototypeOf propertyIsEnumerable"], [["num"], true, "codePointAt"],
];
const given = new Map(KINDS.flatMap(([kinds, undef, names]) => names.split(" ").map((k): [string, { kinds: PKind[]; undef: boolean }] => [k, { kinds, undef }])));
/** The kinds of what a method gives that gives primitives, and whether that may be undefined. */
export const givenKinds = (k: string): { kinds: PKind[]; undef: boolean } => given.get(k) ?? { kinds: ["num", "str", "bool", "big", "sym"], undef: true };
/** May code from outside have it of itself? (Not a text that no program makes.) */
export const foreign = (a: AVal): boolean => a[0] === "undef" || a[0] === "null" || a[0] === "prim" || a[0] === "outside" || (a[0] === "const" && maySpell(a[1], a[2]));
export const plain = (a: AVal): boolean => a[0] === "undef" || a[0] === "null" || a[0] === "const" || a[0] === "prim" || a[0] === "outside" || a[0] === "nums" || a[0] === "shared";
/** The names that the value may spell as an index; undefined where that may be any. */
export function keysOf(i: AVal): string[] | undefined {
  if (i[0] === "undef") return ["undefined"];
  if (i[0] === "null") return ["null"];
  if ((i[0] === "const" || i[0] === "prim") && i[1] === "bool") return ["true", "false"];
  return i[0] === "const" ? [i[2]] : undefined;
}
export const bag = (a: AVal): boolean => a[0] === "inst" || a[0] === "proto" || a[0] === "obj" || a[0] === "cls" || a[0] === "fn";
/** Is all that stands under its own names told of it? Not of what comes from outside, of the library's own, nor of an array of numbers. */
export const told = (a: AVal): boolean => bag(a) || a[0] === "arr" || a[0] === "typed";
/** No object: undefined, null or a primitive. (What comes from outside may be one, or be an object.) */
export const noThing = (a: AVal): boolean => a[0] === "undef" || a[0] === "null" || a[0] === "const" || a[0] === "prim";
/** May `super` be read there, and called, for another thing? */
export const upper = (a: AVal): boolean => bag(a) || a[0] === "null";
/** Are they of one sort, functions of one text and instances of one class? */
export function alike(a: AVal, b: AVal): boolean {
  const sort = (v: AVal): unknown[] => { switch (v[0]) { case "const": case "prim": return ["prim", v[1]]; case "fn": case "cls": case "inst": case "proto": case "typed": return [v[0], v[1]]; case "obj": return ["obj", v[2] ?? 0]; default: return [v[0]]; } };
  return sort(a).join() === sort(b).join();
}
export const isOutside = (a: AVal): boolean => a[0] === "outside" || a[0] === "typed";
export const mayArr = (v: AVal, truth: boolean): boolean => (v[0] === "arr" ? truth : v[0] === "outside" || v[0] === "shared" || v[0] === "typed" || !truth);
export function mayTypeof(v: AVal, t: string, truth: boolean): boolean {
  const sure = (is: string): boolean => (t === is) === truth, either = (...may: string[]): boolean => !truth || may.includes(t);
  switch (v[0]) {
    case "undef": return sure("undefined");
    case "null": return sure("object");
    case "const": case "prim": return v[1] === "num" ? sure("number") : v[1] === "str" ? sure("string") : v[1] === "bool" ? sure("boolean") : v[1] === "big" ? sure("bigint") : sure("symbol");
    case "fn": case "cls": return sure("function");
    case "inst": case "proto": case "obj": case "arr": case "nums": return sure("object");
    // (a primitive that came in is one like any other)
    case "outside": case "shared": case "typed": return either("object", "function");
  }
}
/** The value that has come out as `truth` where a truth value is asked for: a truth value is that, and a text that is none is empty. */
export const settled = (v: AVal, truth: boolean): AVal => (v[0] !== "prim" ? v : v[1] === "bool" ? ["const", "bool", String(truth)] : v[1] === "str" && !truth ? ["const", "str", ""] : v);
/** A truth value that is not the other is the one that is left. */
export const unlike = (v: AVal, e: AVal): AVal => (v[0] === "prim" && v[1] === "bool" && e[0] === "const" && e[1] === "bool" ? ["const", "bool", String(e[2] !== "true")] : v);
export function mayTruthy(v: AVal, truth: boolean): boolean {
  switch (v[0]) {
    case "undef": case "null": return !truth;
    case "const": {
      const ok = v[1] === "bool" ? v[2] === "true" : v[1] === "str" ? v[2] !== "" : v[1] === "num" ? v[2] !== "0" && v[2] !== "-0" && v[2] !== "NaN" : v[1] === "big" ? v[2] !== "0" && v[2] !== "-0" : true;
      return ok === truth;
    }
    case "prim": return v[1] === "sym" ? truth : true;
    case "outside": return true;
    default: return truth;
  }
}
/** Is it one, whatever else is known of it? */
export const isBig = (a: AVal): boolean => (a[0] === "const" || a[0] === "prim") && a[1] === "big";
export const mayBig = (a: AVal): boolean => !(a[0] === "undef" || a[0] === "null" || a[0] === "nums" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "big"));
export const mayStr = (a: AVal): boolean => !(a[0] === "undef" || a[0] === "null" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "str"));
/** May `a === b` come out as `truth`? */
export function mayEq(a: AVal, b: AVal, truth: boolean): boolean {
  const pa = a[0] === "const" || a[0] === "prim", pb = b[0] === "const" || b[0] === "prim";
  if (pa && pb) {
    if (a[0] === "const" && b[0] === "const") return a[1] === "sym" && b[1] === "sym" ? true : (a[1] === b[1] && a[2] === b[2] && !(a[1] === "num" && a[2] === "NaN")) === truth;
    // (what a test has said of the one number it says of the other, where they are to be equal)
    const said = answers(a) ?? answers(b), other = answers(a) ? b : a;
    if (said && other[0] === "const") return !truth || (other[1] === "num" && said.every(([b, ...t]) => mayNumber(other, t, b)));
    return a[1] === b[1] || !truth;
  }
  if ((a[0] === "undef" && b[0] === "undef") || (a[0] === "null" && b[0] === "null")) return truth;
  if (pa || pb || a[0] === "undef" || b[0] === "undef" || a[0] === "null" || b[0] === "null") return !truth;
  return true;
}
export const isLiteral = (a: AVal): boolean => a[0] === "obj" || a[0] === "arr";
export const isMade = (a: AVal): boolean => isLiteral(a) || a[0] === "inst" || a[0] === "cls" || a[0] === "fn";
/** The same where an object or an array that the program has made is no other one, no instance, no class and no function. */
export const maySame = (a: AVal, b: AVal, truth: boolean): boolean =>
  mayEq(a, b, truth) && (!truth || !(isLiteral(a) && isMade(b) || isMade(a) && isLiteral(b)) || (a.length === b.length && a.every((x, i) => x === b[i])));
