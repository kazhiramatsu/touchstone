// What an operation on a value comes to, as kernel/Touchstone/Tables.lean has it. The prover works with this copy; if it
// says something else than the kernel's, the kernel refuses the certificate.
import { ITERATOR, type AVal, type Member, type Numeric, type PKind, type Program } from "./ir.ts";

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
export const primMembers: Record<PKind, ReadonlySet<string>> = { str: stringMembers, num: new Set(["toExponential", "toFixed", "toPrecision"]), bool: new Set(), other: new Set(["description"]) };

export const arrayMembers = new Set(["length", "at", "concat", "copyWithin", "fill", "find", "findIndex", "findLast",
  "findLastIndex", "lastIndexOf", "pop", "push", "reverse", "shift", "unshift", "slice", "sort", "splice", "includes",
  "indexOf", "join", "keys", "entries", "values", "forEach", "filter", "flat", "flatMap", "map", "every", "some", "reduce",
  "reduceRight", "toReversed", "toSorted", "toSpliced", "with", ITERATOR]);
export const functionMembers = new Set(["length", "name", "arguments", "caller", "apply", "bind", "call", "prototype", "groupBy"]);
export const libraryStatics = new Set(["fromCharCode", "fromCodePoint", "raw", "isFinite", "isInteger", "isNaN", "isSafeInteger", "parseFloat", "parseInt", "asUintN", "asIntN", "for", "keyFor"]);

export const primToPrim = new Set(["toString", "valueOf", "toLocaleString", "at", "charAt", "charCodeAt", "codePointAt",
  "concat", "endsWith", "includes", "indexOf", "isWellFormed", "lastIndexOf", "localeCompare", "normalize", "padEnd",
  "padStart", "repeat", "search", "slice", "substr", "substring", "startsWith", "toWellFormed", "trim", "trimStart",
  "trimEnd", "toLowerCase", "toUpperCase", "toLocaleLowerCase", "toLocaleUpperCase", "toExponential", "toFixed",
  "toPrecision"]);

export const dataMethods = new Set([...primToPrim, "hasOwnProperty", "push", "pop", "shift", "unshift", "reverse", "splice",
  "fill", "copyWithin", "join", "keys", "values", "entries", "flat", "toReversed", "toSpliced", "with", "test", "exec", ITERATOR, "next", "return",
  "split", "match", "matchAll", "replace", "replaceAll", "getTime", "toISOString", "toJSON", "isDirectory", "isFile", "isSymbolicLink", "write", "end",
  "close", "kill", "ref", "unref", "postMessage", "terminate"]);

/** What an array of numbers of the library's has that gives another, and what gives a primitive. */
export const numsToNums = new Set(["subarray", "slice", "fill", "reverse", "copyWithin", "toReversed", "with", "sort", "toSorted"]);
export const numsToPrim = new Set(["at", "indexOf", "lastIndexOf", "includes", "join", "toString", "toLocaleString", "set", "hasOwnProperty", "write"]);

/** May an array keep something under the name with its elements? */
export const namesElement = (k: string): boolean => (k.charCodeAt(0) >= 48 && k.charCodeAt(0) <= 57) || k.charCodeAt(0) === 45 || k === "NaN" || k === "Infinity" || k === "undefined" || k === "null";
/** Is it an element that the name stands for? */
export const isIndex = (k: string): boolean => /^(0|[1-9][0-9]*)$/.test(k);

/** What the library asks objects for under symbols of its own. Who has `Symbol` as a value has them by these names, and the
 *  library's functions are things from outside: a program that asks one of those for such a name, with the text written out
 *  somewhere, has no rule. (That none gets one of the symbols in another way is assumed: the kernel knows nothing of it.) */
export const ownSymbols = new Set(["toPrimitive", "hasInstance", "isConcatSpreadable", "toStringTag", "unscopables", "asyncIterator", "asyncDispose"]);

export const leadsToPrototype = (k: string): boolean => k === "prototype" || k === "__proto__";
/** May a primitive of the kind, made as the program runs, have this text? (That none is one of those two is assumed: see
 *  Tables.lean.) */
export const maySpell = (w: PKind, k: string): boolean => (w === "num" || w === "other" ? namesElement(k) : w === "bool" || !leadsToPrototype(k));
/** Is it a private name of a class (`#m`)? */
const isPrivate = (k: string): boolean => k.startsWith("\ue001") && k !== ITERATOR;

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

  read(a: AVal, k: string): "own" | "born" | "library" | "static" | "made" | "size" | "absent" | "plain" | "throws" | "unknown" {
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return leadsToPrototype(k) ? "unknown" : a[1] === "str" && k === "length" ? "size" : primMembers[a[1]].has(k) || objectMembers.has(k) || (a[1] === "str" && namesElement(k)) ? "plain" : "absent";
      case "inst": return this.member(a[1], k) !== undefined ? "own" : k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : this.born[a[1]]!.has(k) ? "born" : "own";
      case "obj": return k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      case "arr": return namesElement(k) ? "own" : k === "length" ? "size" : leadsToPrototype(k) ? "unknown" : arrayMembers.has(k) || objectMembers.has(k) ? "plain" : "absent";
      case "cls": return leadsToPrototype(k) ? "unknown" : functionMembers.has(k) || objectMembers.has(k) ? "static" : "own";
      case "nums": return leadsToPrototype(k) ? "unknown" : (isIndex(k) && k.length <= 15) || k === "length" || k === "byteLength" || k === "byteOffset" || k === "BYTES_PER_ELEMENT" ? "size" : "plain";
      case "fn": case "outside": return leadsToPrototype(k) ? "unknown" : "plain";
    }
  }
  store(a: AVal, k: string): "field" | "accessor" | "length" | "flat" | "throws" | "unknown" {
    switch (a[0]) {
      case "inst": return k === "__proto__" ? "unknown" : this.member(a[1], k)?.[1][1] === "accessor" ? "accessor" : "field";
      case "obj": return k === "__proto__" ? "unknown" : "field";
      case "arr": return isIndex(k) ? "field" : k === "length" ? "length" : "unknown";
      case "undef": case "const": case "prim": return "throws";
      case "cls": return leadsToPrototype(k) || functionMembers.has(k) || this.p.classes[a[1]]!.outside ? "unknown" : "field";
      case "nums": return leadsToPrototype(k) ? "unknown" : "flat";
      case "fn": case "outside": return "unknown";
    }
  }
  /** May the object get a property of its own under the name, or an accessor? */
  defines(a: AVal, k: string): boolean { return a[0] === "inst" || a[0] === "obj" ? k !== "__proto__" : a[0] === "arr" ? isIndex(k) : a[0] === "cls" && !leadsToPrototype(k); }
  accessors(a: AVal, k: string): boolean { return a[0] === "obj" ? k !== "__proto__" : a[0] === "cls" && !leadsToPrototype(k); }
  index(o: AVal, i: AVal): "elem" | "key" | "char" | "number" | "flat" | "plain" | "throws" {
    const k = i[0] === "const" || i[0] === "prim" ? i[1] : i[0] === "undef" ? "undef" : "object";
    if (o[0] === "undef") return "throws";
    if (k === "str" || k === "object") return "key";          // (an object is asked for a text)
    switch (o[0]) {
      case "arr": return k === "bool" ? "key" : "elem";
      case "inst": case "obj": case "cls": case "fn": return "key";
      case "nums": return k === "num" ? "number" : k === "bool" ? "key" : "flat";
      case "const": case "prim": return k === "num" && o[1] === "str" ? "char" : "plain";
      case "outside": return "plain";
    }
  }
  iterate(a: AVal): "elems" | "chars" | "numbers" | "plain" | "throws" | "unknown" {
    switch (a[0]) {
      case "arr": return "elems";
      case "const": case "prim": return a[1] === "str" ? "chars" : "throws";
      case "nums": return "numbers";
      case "outside": return "plain";
      case "undef": case "fn": case "cls": case "inst": case "obj": return "throws";
    }
  }
  /** (What each that gives primitives gives `givenKinds` has.) */
  invoke(a: AVal, k: string): "throws" | "prim" | "self" | "nums" | "plain" | "unknown" {
    const object = k === "toString" || k === "hasOwnProperty" || k === "isPrototypeOf" || k === "propertyIsEnumerable" ? "prim"
      : k === "valueOf" ? "self" : objectMembers.has(k) ? "unknown" : "throws";
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return !(primMembers[a[1]].has(k) || objectMembers.has(k)) ? "throws" : primToPrim.has(k) ? "prim" : "unknown";
      case "inst": return this.member(a[1], k) !== undefined ? "throws" : object;
      case "obj": return object;
      case "fn": case "cls": return k === "toString" ? "prim" : k === "valueOf" ? "self" : functionMembers.has(k) || objectMembers.has(k) || (a[0] === "fn" && libraryStatics.has(k)) ? "unknown" : "throws";
      case "arr": return arrayMembers.has(k) || objectMembers.has(k) || namesElement(k) ? "unknown" : "throws";
      case "nums": return k === "valueOf" ? "self" : numsToNums.has(k) ? "nums" : numsToPrim.has(k) ? "prim" : k === "keys" || k === "values" || k === "entries" || k === ITERATOR || k === "toJSON" ? "plain" : "unknown";
      case "outside": return dataMethods.has(k) ? "plain" : "unknown";
    }
  }
  callsLibrary(a: AVal): boolean { return a[0] === "outside" || (a[0] === "cls" && this.p.classes[a[1]]!.outside); }
  mayInst(v: AVal, e: AVal, truth: boolean): boolean {
    switch (e[0]) {
      case "cls": return v[0] === "inst" && this.isSub(v[1], e[1]) ? truth || !this.p.classes[e[1]]!.once : !truth || (v[0] === "outside" && this.p.classes[e[1]]!.outside);
      case "fn": return !truth || v[0] === "outside";
      case "outside": return true;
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

/** May the number come out of the test as `truth`? (It is said of whole numbers, as far as they are told apart, and of undefined
 *  and null.) */
/** What a test has said of the number, where that is all that is known. */
export const asked = (a: AVal): { truth: boolean; test: Numeric } | undefined => (a[0] === "prim" && a.length > 2 ? { truth: a[2] as boolean, test: a.slice(3) as unknown as Numeric } : undefined);
export function mayNumber(a: AVal, [by, n, is]: Numeric, truth: boolean): boolean {
  if (a[0] === "undef") return by === "bits" ? (is === 0) === truth : !truth || n <= 0;
  if (a[0] !== "const" || a[1] !== "num" || !/^-?\d+$/.test(a[2]) || !Number.isSafeInteger(Number(a[2]))) return true;
  return (by === "bits" ? ((Number(a[2]) & n) >>> 0) === is : Number(a[2]) >= n) === truth;
}
const KINDS: [kinds: PKind[], undef: boolean, names: string][] = [
  [["str"], false, "toString toLocaleString charAt concat normalize padEnd padStart repeat slice substr substring toWellFormed trim trimStart trimEnd toLowerCase toUpperCase toLocaleLowerCase toLocaleUpperCase toExponential toFixed toPrecision join"],
  [["num"], false, "charCodeAt indexOf lastIndexOf localeCompare search write"], [["bool"], false, "endsWith includes isWellFormed startsWith hasOwnProperty isPrototypeOf propertyIsEnumerable"], [["num"], true, "codePointAt"],
];
const given = new Map(KINDS.flatMap(([kinds, undef, names]) => names.split(" ").map((k): [string, { kinds: PKind[]; undef: boolean }] => [k, { kinds, undef }])));
/** The kinds of what a method gives that gives primitives, and whether that may be undefined. */
export const givenKinds = (k: string): { kinds: PKind[]; undef: boolean } => given.get(k) ?? { kinds: ["num", "str", "bool", "other"], undef: true };
export const plain = (a: AVal): boolean => a[0] === "undef" || a[0] === "const" || a[0] === "prim" || a[0] === "outside" || a[0] === "nums";
/** The names that the value may spell as an index; undefined where that may be any. */
export function keysOf(i: AVal): string[] | undefined {
  if (i[0] === "undef") return ["undefined", "null"];
  if ((i[0] === "const" || i[0] === "prim") && i[1] === "bool") return ["true", "false"];
  return i[0] === "const" ? [i[2]] : undefined;
}
export const bag = (a: AVal): boolean => a[0] === "inst" || a[0] === "obj" || a[0] === "cls";
export const mayArr = (v: AVal, truth: boolean): boolean => (v[0] === "arr" ? truth : v[0] === "outside" ? true : !truth);
export function mayTypeof(v: AVal, t: string, truth: boolean): boolean {
  const sure = (is: string): boolean => (t === is) === truth, either = (...may: string[]): boolean => !truth || may.includes(t);
  switch (v[0]) {
    case "undef": return either("undefined", "object");
    case "const": case "prim": return v[1] === "num" ? sure("number") : v[1] === "str" ? sure("string") : v[1] === "bool" ? sure("boolean") : either("bigint", "symbol");
    case "fn": case "cls": return sure("function");
    case "inst": case "obj": case "arr": case "nums": return sure("object");
    // (a primitive that came in is one like any other)
    case "outside": return either("object", "function");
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
    const said = asked(a) ?? asked(b), other = asked(a) ? b : a;
    if (said && other[0] === "const") return !truth || (other[1] === "num" && mayNumber(other, said.test, said.truth));
    return a[1] === b[1] || !truth;
  }
  if (a[0] === "undef" && b[0] === "undef") return true;
  if (pa || pb || a[0] === "undef" || b[0] === "undef") return !truth;
  return true;
}
