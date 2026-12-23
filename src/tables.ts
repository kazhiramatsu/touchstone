// What an operation on a value comes to, as kernel/Touchstone/Tables.lean has it. The prover works with this copy; if it
// says something else than the kernel's, the kernel refuses the certificate.
import { HAS_INSTANCE, ITERATOR, TO_PRIMITIVE, TO_STRING_TAG, type Answer, type AVal, type Bitwise, type Makes, type Member, type Numeric, type PKind, type Program } from "./ir.ts";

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
export const primMembers: Record<PKind, ReadonlySet<string>> = { str: stringMembers, num: new Set(["toExponential", "toFixed", "toPrecision"]), bool: new Set(), other: new Set(["description", TO_PRIMITIVE, TO_STRING_TAG]) };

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
export const numsToNums = new Set(["subarray", "slice", "fill", "reverse", "copyWithin", "toReversed", "with", "sort", "toSorted"]);
export const numsToPrim = new Set(["at", "indexOf", "lastIndexOf", "includes", "join", "toString", "toLocaleString", "set", "hasOwnProperty", "write"]);
/** May code from outside have put something under the name on an array of numbers? Not under one that the library has there. (Of
 *  those only some are known here: where one is missing, more is said than is true.) */
export const numsGiven = (k: string): boolean => !(k === "buffer" || objectMembers.has(k) || numsToNums.has(k) || numsToPrim.has(k));

/** May an array keep something under the name with its elements? */
export const namesElement = (k: string): boolean => (k.charCodeAt(0) >= 48 && k.charCodeAt(0) <= 57) || k.charCodeAt(0) === 45 || k === "NaN" || k === "Infinity" || k === "undefined" || k === "null";
/** Is it an element that the name stands for? */
export const isIndex = (k: string): boolean => /^(0|[1-9][0-9]*)$/.test(k);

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
export const maySpell = (w: PKind, k: string): boolean => (w === "num" || w === "other" ? namesElement(k) : w === "bool" || !(leadsToPrototype(k) || sharedNames.has(k)));
/** No text spells the name that is made as the program runs, and what is stored under such a text is not kept there. (An object
 *  that a literal has made can have it all the same, with what is copied from something from outside.) */
export const unspelled = (a: AVal, k: string): boolean => a[0] !== "obj" && (leadsToPrototype(k) || sharedNames.has(k));
/** The names under which an object is asked for the primitive that it becomes. */
export const coercers = ["toString", "valueOf", TO_PRIMITIVE];
/** And an array: its own `toString`, or that of every array, which asks for `join`. */
export const arrayCoercers = ["join", ...coercers];
/** Is it a private name of a class (`#m`)? */
const isPrivate = (k: string): boolean => k.startsWith("\ue001") && k !== ITERATOR;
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

export class Tables {
  private readonly p: Program;
  private readonly chains: number[][];
  /** For each class what its instances find under each name, and what they have from the beginning on. */
  private readonly found: Map<string, [c: number, m: Member]>[];
  private readonly born: ReadonlySet<string>[];

  constructor(p: Program) {
    this.p = p;
    this.chains = p.classes.map((_, c) => {
      const out: number[] = [];
      for (let q: number | null = c; q !== null && out.length < p.classes.length; q = p.classes[q]!.parent) out.push(q);
      return out;
    });
    this.born = p.classes.map((c) => new Set(c.born));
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

  read(a: AVal, k: string): "own" | "born" | "library" | "static" | "made" | "proto" | "size" | "absent" | "plain" | "throws" | "unknown" {
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return k === "__proto__" ? "unknown" : a[1] === "str" && k === "length" ? "size" : primMembers[a[1]].has(k) || objectMembers.has(k) || (a[1] === "str" && namesElement(k)) ? "plain" : "absent";
      case "inst": return this.member(a[1], k) !== undefined ? "own" : k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : this.born[a[1]]!.has(k) ? "born" : "own";
      // (a prototype has what its class has for the instances, and has no field of theirs)
      case "proto": return this.member(a[1], k) !== undefined ? "own" : k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      case "obj": return k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      case "arr": return k === "length" ? "size" : k === "__proto__" ? "unknown" : arrayMembers.has(k) || objectMembers.has(k) ? "static" : "own";
      case "cls": return k === "prototype" ? "proto" : leadsToPrototype(k) ? "unknown" : functionMembers.has(k) || objectMembers.has(k) ? "static" : "own";
      case "nums": return k === "__proto__" ? "unknown" : k === "prototype" ? "absent" : (isIndex(k) && k.length <= 15) || k === "length" || k === "byteLength" || k === "byteOffset" || k === "BYTES_PER_ELEMENT" ? "size" : "plain";
      // (one that makes objects has a prototype for them from the beginning on)
      case "fn": return k === "prototype" ? ({ objects: "born", nothing: "own", generators: "unknown", library: "unknown", unknown: "unknown" } as const)[this.makes(a[1])]
        : k === "__proto__" ? "unknown" : functionMembers.has(k) || objectMembers.has(k) || this.statics(a[1]).has(k) ? "static" : "own";
      case "outside": return k === "__proto__" ? "unknown" : "plain";
      // (nothing can be stored there, so its `prototype` may be told)
      case "shared": return k === "__proto__" ? "unknown" : "plain";
    }
  }
  /** May the read give one of the library's own things? */
  shared(a: AVal, k: string): boolean { const what = this.read(a, k); return (what === "library" || what === "static" || what === "plain") && (a[0] === "shared" || sharedNames.has(k)); }
  /** Does it look there for what it has not itself? */
  inherits(a: AVal, k: string): boolean { const what = this.read(a, k); return what === "own" || what === "made" || what === "library"; }
  store(a: AVal, k: string): "field" | "accessor" | "length" | "flat" | "out" | "throws" | "unknown" {
    switch (a[0]) {
      case "inst": return k === "__proto__" ? "unknown" : this.member(a[1], k)?.[1][1] === "accessor" ? "accessor" : "field";
      case "obj": return k === "__proto__" ? "unknown" : "field";
      case "arr": return arrayTakes(k) ? "field" : k === "length" ? "length" : "unknown";
      case "undef": case "const": case "prim": return "throws";
      case "cls": return leadsToPrototype(k) || this.p.classes[a[1]]!.outside || this.p.classes[a[1]]!.library ? "unknown" : "field";
      case "nums": return leadsToPrototype(k) ? "unknown" : "flat";
      // (the name and the length of a function and of a class cannot be stored, but what is said to be there then is more than
      //  there is. An arrow function that has got a `prototype` could stand behind `instanceof`)
      case "fn": return this.makes(a[1]) === "library" || k === "__proto__" || (k === "prototype" && this.makes(a[1]) !== "objects") ? "unknown" : "field";
      // (what others look into, a prototype of the library's, is one of its own things)
      case "outside": return k === "__proto__" ? "unknown" : "out";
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
    if (o[0] === "undef" || none(o) || none(s) || (o[0] === "obj" && s[0] === "undef")) return "nothing";
    if (o[0] !== "obj" && o[0] !== "inst" && o[0] !== "proto") return "unknown";
    if (s[0] === "proto" && s[1] === (o[0] === "inst" ? o[1] : o[0] === "proto" ? this.p.classes[o[1]]!.parent : null)) return "nothing";
    if (o[0] === "proto" && this.p.classes[o[1]]!.library) return "unknown";
    // (what one of the library's has is not told)
    if (s[0] === "cls") return this.p.classes[s[1]]!.library ? "unknown" : "links";
    if (s[0] === "fn") return this.makes(s[1]) === "library" ? "unknown" : "links";
    return s[0] === "undef" || s[0] === "obj" || s[0] === "inst" || s[0] === "proto" ? "links" : "unknown";
  }
  /** What comes of deleting the property (of whatever name, where there is none): nothing more than that there may be none, or
   *  a prototype loses what its class has declared, and who looks for it there finds what is here from then on. */
  loss(a: AVal, k: string | null): "nothing" | "unknown" | AVal {
    if (a[0] === "shared") return k === null || k === "__proto__" || k === "constructor" || k === "valueOf" || k === "then" ? "unknown" : "nothing";
    if (a[0] !== "proto") return "nothing";
    const { library, parent, members } = this.p.classes[a[1]]!;
    if (library) return "unknown";
    if (k !== null && k !== "constructor" && !members.some(([m]) => m === k)) return "nothing";
    return parent !== null ? ["proto", parent] : k === null || objectMembers.has(k) ? "unknown" : ["undef"];
  }
  /** May the object get a property of its own under the name, or an accessor? */
  defines(a: AVal, k: string): boolean { return a[0] === "arr" ? arrayTakes(k) : a[0] === "fn" ? this.store(a, k) === "field" : this.accessors(a, k); }
  accessors(a: AVal, k: string): boolean {
    switch (a[0]) {
      case "obj": case "inst": return k !== "__proto__";
      case "cls": return !leadsToPrototype(k) && !this.p.classes[a[1]]!.library;
      case "proto": return k !== "__proto__" && !this.p.classes[a[1]]!.library;
      // (`f.call(o)` is written out as the call that it makes, which asks nobody what stands there)
      case "fn": return this.makes(a[1]) !== "library" && !leadsToPrototype(k) && k !== "call" && k !== "apply" && k !== "bind";
      default: return false;
    }
  }
  /** May it get a property of its own under a name that nobody knows? (Not one of the library's functions or classes nor its
   *  prototype, which the library reads under some names itself.) */
  definesAny(a: AVal): boolean { return a[0] === "obj" || a[0] === "inst" || ((a[0] === "cls" || a[0] === "proto") && !this.p.classes[a[1]]!.library) || (a[0] === "fn" && this.makes(a[1]) !== "library"); }
  /** And an accessor? A function may not, which has `call`, `apply` and `bind`. */
  accessorsAny(a: AVal): boolean { return a[0] !== "fn" && this.definesAny(a); }
  index(o: AVal, i: AVal): "elem" | "key" | "char" | "number" | "flat" | "plain" | "throws" {
    const k = i[0] === "const" || i[0] === "prim" ? i[1] : i[0] === "undef" ? "undef" : "object";
    if (o[0] === "undef") return "throws";
    if (k === "str" || k === "object") return "key";          // (an object is asked for a text)
    switch (o[0]) {
      case "arr": return k === "bool" ? "key" : "elem";
      case "inst": case "proto": case "obj": case "cls": case "fn": case "shared": return "key";
      case "nums": return k === "num" ? "number" : k === "bool" ? "key" : "flat";
      case "const": case "prim": return k === "num" && o[1] === "str" ? "char" : "plain";
      case "outside": return "plain";
    }
  }
  iterate(a: AVal): "elems" | "chars" | "numbers" | "plain" | "library" | "throws" {
    switch (a[0]) {
      case "arr": return "elems";
      case "const": case "prim": return a[1] === "str" ? "chars" : "throws";
      case "nums": return "numbers";
      case "outside": return "plain";
      case "shared": return "library";
      case "undef": case "fn": case "cls": case "inst": case "proto": case "obj": return "throws";
    }
  }
  /** (What each that gives primitives gives `givenKinds` has. What puts an accessor on something, or gives one, has no rule.) */
  invoke(a: AVal, k: string): "throws" | "prim" | "self" | "nums" | "plain" | "out" | "unknown" {
    if (a[0] !== "undef" && sharedNames.has(k) && (k !== "constructor" || a[0] === "fn" || a[0] === "cls" || a[0] === "outside")) return "unknown";
    const object = k === "toString" || k === "hasOwnProperty" || k === "isPrototypeOf" || k === "propertyIsEnumerable" ? "prim"
      : k === "valueOf" ? "self" : objectMembers.has(k) ? "out" : "throws";
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return !(primMembers[a[1]].has(k) || objectMembers.has(k)) ? "throws" : primToPrim.has(k) ? "prim" : k === "valueOf" ? "plain" : "out";
      case "inst": case "proto": return this.member(a[1], k) !== undefined ? "throws" : object;
      case "obj": return object;
      case "fn": case "cls": return k === "toString" ? "prim" : k === "valueOf" ? "self" : functionMembers.has(k) || objectMembers.has(k) || (a[0] === "fn" && this.statics(a[1]).has(k)) ? "out" : "throws";
      case "arr": return arrayMembers.has(k) || objectMembers.has(k) || namesElement(k) ? "out" : "throws";
      case "nums": return k === "valueOf" ? "self" : numsToNums.has(k) ? "nums" : numsToPrim.has(k) ? "prim" : k === "keys" || k === "values" || k === "entries" || k === ITERATOR || k === "toJSON" ? "plain" : "out";
      case "outside": return "out";
      case "shared": return object === "prim" ? "prim" : k === "toJSON" || k === ITERATOR || k === "next" || k === "return" || k === "throw" ? "plain" : "unknown";
    }
  }
  callsLibrary(a: AVal): boolean { return a[0] === "outside" || a[0] === "shared" || (a[0] === "cls" && this.p.classes[a[1]]!.outside); }
  mayInst(v: AVal, e: AVal, truth: boolean): boolean {
    switch (e[0]) {
      // (a prototype is one of those above it: `Sub.prototype instanceof Base`, not `Base.prototype instanceof Base`)
      case "cls": return (v[0] === "inst" && this.isSub(v[1], e[1])) || (v[0] === "proto" && v[1] !== e[1] && this.isSub(v[1], e[1])) ? truth || !this.p.classes[e[1]]!.once : !truth || ((v[0] === "outside" || v[0] === "shared") && this.p.classes[e[1]]!.outside);
      // (what stands under a function's `prototype` when it is asked nobody follows, and where there can be nothing the question
      //  throws)
      case "fn": return !truth || v[0] === "outside" || v[0] === "shared" || (!noThing(v) && this.makes(e[1]) !== "nothing" && this.makes(e[1]) !== "library");
      case "outside": case "shared": return true;
      default: return false;
    }
  }
  mayHave(v: AVal, k: string, truth: boolean): boolean {
    switch (v[0]) {
      case "undef": case "const": case "prim": return false;
      case "inst": return this.member(v[1], k) !== undefined || objectMembers.has(k) ? truth || isPrivate(k) : !truth;
      case "obj": return objectMembers.has(k) || !truth;
      default: return true;
    }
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
const says = (n: number, t: Numeric): boolean => (t[0] === "bits" ? cut(n, t[1]) === t[2] : n >= t[1]);
/** May one number give both answers? */
function agree(t: Answer, u: Answer): boolean {
  if (t[1] === "bits" && u[1] === "bits") {
    if (t[0] && u[0]) return cut(t[3], u[2]) === cut(u[3], t[2]);
    const [yes, no] = t[0] ? [t, u] : [u, t];
    return !yes[0] || !(cut(yes[2], no[2]) === no[2] && cut(yes[3], no[2]) === no[3]);
  }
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
  if (!u) return ts.some((u) => same(t, u)) ? [...ts] : [...ts, t];
  return ts.with(i, t[1] === "bits" && u[1] === "bits" ? [true, "bits", (u[2] | t[2]) >>> 0, (u[3] | t[3]) >>> 0] : [t[0], "least", (t[0] ? Math.max : Math.min)(u[2], t[2])]) as Answer[];
}
/** The same number when it has given the answer. */
export function withAnswer(a: AVal, t: Answer): AVal {
  const ts = answers(a);
  return ts ? like(add(t, ts)) : a[0] === "prim" && a[1] === "num" ? like([t]) : a;
}
/** The bits that are known of what a bitwise operator makes of the value. */
function wordOf(a: AVal): [mask: number, is: number] {
  if (a[0] === "undef") return [0xffffffff, 0];
  const n = int(a), t = answers(a)?.find((t) => t[0] && t[1] === "bits") as [true, "bits", number, number] | undefined;
  return n !== undefined ? [0xffffffff, n >>> 0] : t ? [t[2], t[3]] : [0, 0];
}
/** The number that comes of the two. */
export function bitwise(op: Bitwise, a: AVal, b: AVal): AVal {
  const [m, i] = wordOf(a), [n, j] = wordOf(b), zeros = [(m ^ i) >>> 0, (n ^ j) >>> 0] as const;
  // (0 and anything is 0, 1 or anything is 1)
  const is = cut(op === "or" ? i | j : op === "and" ? i & j : i ^ j, op === "xor" ? m & n : 0xffffffff), mask = (op === "xor" ? m & n : is | (op === "or" ? zeros[0] & zeros[1] : zeros[0] | zeros[1])) >>> 0;
  return mask === 0 ? ["prim", "num"] : like([[true, "bits", mask, is]]);
}
/** What both numbers are: no more is said of either than holds of both. */
export function either(a: AVal, b: AVal): AVal {
  const out: Answer[] = [], x = wordOf(a), y = wordOf(b), mask = (x[0] & y[0] & ~(x[1] ^ y[1])) >>> 0;
  for (const [ts, of] of [[answers(a), b], [answers(b), a]] as const) for (const t of ts ?? []) if (!(t[0] && t[1] === "bits") && gives(of, t) && !out.some((u) => same(t, u))) out.push(t);
  if (mask !== 0) out.unshift([true, "bits", mask, cut(x[1], mask)]);
  return out.length ? like(out) : ["prim", "num"];
}
/** May the number come out of the test as `truth`? Undefined and null are 0 to `&`, and to `>=` undefined is no number and null
 *  is 0. */
export function mayNumber(a: AVal, t: Numeric, truth: boolean): boolean {
  if (a[0] === "undef") return t[0] === "bits" ? (t[2] === 0) === truth : !truth || t[1] <= 0;
  const n = int(a);
  return n !== undefined ? says(n, t) === truth : answers(a)?.every((u) => agree(u, [truth, ...t])) ?? true;
}
const KINDS: [kinds: PKind[], undef: boolean, names: string][] = [
  [["str"], false, "toString toLocaleString charAt concat normalize padEnd padStart repeat slice substr substring toWellFormed trim trimStart trimEnd toLowerCase toUpperCase toLocaleLowerCase toLocaleUpperCase toExponential toFixed toPrecision join"],
  [["num"], false, "charCodeAt indexOf lastIndexOf localeCompare search write"], [["bool"], false, "endsWith includes isWellFormed startsWith hasOwnProperty isPrototypeOf propertyIsEnumerable"], [["num"], true, "codePointAt"],
];
const given = new Map(KINDS.flatMap(([kinds, undef, names]) => names.split(" ").map((k): [string, { kinds: PKind[]; undef: boolean }] => [k, { kinds, undef }])));
/** The kinds of what a method gives that gives primitives, and whether that may be undefined. */
export const givenKinds = (k: string): { kinds: PKind[]; undef: boolean } => given.get(k) ?? { kinds: ["num", "str", "bool", "other"], undef: true };
/** May code from outside have it of itself? (Not a text that no program makes.) */
export const foreign = (a: AVal): boolean => a[0] === "undef" || a[0] === "prim" || a[0] === "outside" || (a[0] === "const" && maySpell(a[1], a[2]));
export const plain = (a: AVal): boolean => a[0] === "undef" || a[0] === "const" || a[0] === "prim" || a[0] === "outside" || a[0] === "nums" || a[0] === "shared";
/** The names that the value may spell as an index; undefined where that may be any. */
export function keysOf(i: AVal): string[] | undefined {
  if (i[0] === "undef") return ["undefined", "null"];
  if ((i[0] === "const" || i[0] === "prim") && i[1] === "bool") return ["true", "false"];
  return i[0] === "const" ? [i[2]] : undefined;
}
export const bag = (a: AVal): boolean => a[0] === "inst" || a[0] === "proto" || a[0] === "obj" || a[0] === "cls" || a[0] === "fn";
/** No object: undefined, null or a primitive. (What comes from outside may be one, or be an object.) */
export const noThing = (a: AVal): boolean => a[0] === "undef" || a[0] === "const" || a[0] === "prim";
/** May `super` be read there, and called, for another thing? */
export const upper = (a: AVal): boolean => bag(a) || a[0] === "undef";
/** Are they of one sort, functions of one text and instances of one class? */
export function alike(a: AVal, b: AVal): boolean {
  const sort = (v: AVal): unknown[] => { switch (v[0]) { case "const": case "prim": return ["prim", v[1]]; case "fn": case "cls": case "inst": case "proto": return [v[0], v[1]]; default: return [v[0]]; } };
  return sort(a).join() === sort(b).join();
}
export const mayArr = (v: AVal, truth: boolean): boolean => (v[0] === "arr" ? truth : v[0] === "outside" || v[0] === "shared" || !truth);
export function mayTypeof(v: AVal, t: string, truth: boolean): boolean {
  const sure = (is: string): boolean => (t === is) === truth, either = (...may: string[]): boolean => !truth || may.includes(t);
  switch (v[0]) {
    case "undef": return either("undefined", "object");
    case "const": case "prim": return v[1] === "num" ? sure("number") : v[1] === "str" ? sure("string") : v[1] === "bool" ? sure("boolean") : either("bigint", "symbol");
    case "fn": case "cls": return sure("function");
    case "inst": case "proto": case "obj": case "arr": case "nums": return sure("object");
    // (a primitive that came in is one like any other)
    case "outside": case "shared": return either("object", "function");
  }
}
export const mayBig = (a: AVal): boolean => !(a[0] === "undef" || a[0] === "nums" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "other"));
export const mayStr = (a: AVal): boolean => !(a[0] === "undef" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "str"));
/** May `a === b` come out as `truth`? */
export function mayEq(a: AVal, b: AVal, truth: boolean): boolean {
  const pa = a[0] === "const" || a[0] === "prim", pb = b[0] === "const" || b[0] === "prim";
  if (pa && pb) {
    if (a[0] === "const" && b[0] === "const") return a[1] === "other" && b[1] === "other" ? true : (a[1] === b[1] && a[2] === b[2] && !(a[1] === "num" && a[2] === "NaN")) === truth;
    // (what a test has said of the one number it says of the other, where they are to be equal)
    const said = answers(a) ?? answers(b), other = answers(a) ? b : a;
    if (said && other[0] === "const") return !truth || (other[1] === "num" && said.every(([b, ...t]) => mayNumber(other, t, b)));
    return a[1] === b[1] || !truth;
  }
  if (a[0] === "undef" && b[0] === "undef") return true;
  if (pa || pb || a[0] === "undef" || b[0] === "undef") return !truth;
  return true;
}
