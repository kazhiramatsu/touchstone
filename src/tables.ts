// What an operation on a value comes to, as kernel/Touchstone/Tables.lean has it. The prover works with this copy; if it
// says something else than the kernel's, the kernel refuses the certificate.
import { ITERATOR, type AVal, type Member, type Program } from "./ir.ts";

export const objectMembers = new Set(["constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty",
  "__lookupGetter__", "__lookupSetter__", "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__",
  "toLocaleString"]);

export const primMembers = new Set(["length", "anchor", "at", "big", "blink", "bold", "charAt", "charCodeAt", "codePointAt",
  "concat", "endsWith", "fontcolor", "fontsize", "fixed", "includes", "indexOf", "isWellFormed", "italics", "lastIndexOf",
  "link", "localeCompare", "match", "matchAll", "normalize", "padEnd", "padStart", "repeat", "replace", "replaceAll",
  "search", "slice", "small", "split", "strike", "sub", "substr", "substring", "sup", "startsWith", "toWellFormed", "trim",
  "trimStart", "trimLeft", "trimEnd", "trimRight", "toLocaleLowerCase", "toLocaleUpperCase", "toLowerCase", "toUpperCase",
  "toExponential", "toFixed", "toPrecision", "description", ITERATOR]);

export const arrayMembers = new Set(["length", "at", "concat", "copyWithin", "fill", "find", "findIndex", "findLast",
  "findLastIndex", "lastIndexOf", "pop", "push", "reverse", "shift", "unshift", "slice", "sort", "splice", "includes",
  "indexOf", "join", "keys", "entries", "values", "forEach", "filter", "flat", "flatMap", "map", "every", "some", "reduce",
  "reduceRight", "toReversed", "toSorted", "toSpliced", "with", ITERATOR]);
export const functionMembers = new Set(["length", "name", "arguments", "caller", "apply", "bind", "call", "prototype", "groupBy"]);

export const primToPrim = new Set(["toString", "valueOf", "toLocaleString", "at", "charAt", "charCodeAt", "codePointAt",
  "concat", "endsWith", "includes", "indexOf", "isWellFormed", "lastIndexOf", "localeCompare", "normalize", "padEnd",
  "padStart", "repeat", "search", "slice", "substr", "substring", "startsWith", "toWellFormed", "trim", "trimStart",
  "trimEnd", "toLowerCase", "toUpperCase", "toLocaleLowerCase", "toLocaleUpperCase", "toExponential", "toFixed",
  "toPrecision"]);

export const dataMethods = new Set([...primToPrim, "hasOwnProperty", "push", "pop", "shift", "unshift", "reverse", "splice",
  "fill", "copyWithin", "join", "keys", "values", "entries", "flat", "toReversed", "toSpliced", "with", "test", "exec", ITERATOR, "next", "return"]);

/** May an array keep something under the name with its elements? */
export const namesElement = (k: string): boolean => /^[0-9-]/.test(k) || k === "NaN" || k === "Infinity" || k === "undefined" || k === "null";
/** Is it an element that the name stands for? */
export const isIndex = (k: string): boolean => /^(0|[1-9][0-9]*)$/.test(k);

export const leadsToPrototype = (k: string): boolean => k === "prototype" || k === "__proto__";
/** Is it a private name of a class (`#m`)? */
const isPrivate = (k: string): boolean => k.startsWith("\ue001") && k !== ITERATOR;

export class Tables {
  private readonly p: Program;
  private readonly chains: number[][];

  constructor(p: Program) {
    this.p = p;
    this.chains = p.classes.map((_, c) => {
      const out: number[] = [];
      for (let q: number | null = c; q !== null && out.length < p.classes.length; q = p.classes[q]!.parent) out.push(q);
      return out;
    });
  }
  /** The class and its ancestors, nearest first. */
  chain(c: number): number[] { return this.chains[c] ?? []; }
  isSub(c: number, of: number): boolean { return this.chain(c).includes(of); }
  /** What an instance finds under the name, behind the class that declares it. */
  member(c: number, k: string): [c: number, m: Member] | undefined {
    for (const q of k === "constructor" ? [c] : this.chain(c)) { const m = this.p.classes[q]!.members.find(([n]) => n === k); if (m) return [q, m]; }
    return undefined;
  }
  method(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "method" ? [m[0], m[1][2]] : undefined; }
  /** The function that reading the property calls, or storing it. */
  getter(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "accessor" && m[1][2] !== null ? [m[0], m[1][2]] : undefined; }
  setter(c: number, k: string): [c: number, f: number] | undefined { const m = this.member(c, k); return m?.[1][1] === "accessor" && m[1][3] !== null ? [m[0], m[1][3]] : undefined; }
  /** The constructor that makes an instance, behind the class that has written it. */
  ctor(c: number): [c: number, f: number] | undefined {
    for (const q of this.chain(c)) { const f = this.p.classes[q]!.ctor; if (f !== null) return [q, f]; }
    return undefined;
  }

  read(a: AVal, k: string): "own" | "library" | "static" | "made" | "size" | "absent" | "plain" | "throws" | "unknown" {
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return k === "length" ? "size" : leadsToPrototype(k) ? "unknown" : primMembers.has(k) || objectMembers.has(k) || namesElement(k) ? "plain" : "absent";
      case "inst": return this.member(a[1], k) !== undefined ? "own" : k === "constructor" ? "made" : k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      case "obj": return k === "__proto__" ? "unknown" : objectMembers.has(k) ? "library" : "own";
      case "arr": return isIndex(k) ? "own" : namesElement(k) ? "unknown" : k === "length" ? "size" : leadsToPrototype(k) ? "unknown" : arrayMembers.has(k) || objectMembers.has(k) ? "plain" : "absent";
      case "cls": return leadsToPrototype(k) ? "unknown" : functionMembers.has(k) || objectMembers.has(k) ? "static" : "own";
      case "fn": case "outside": return leadsToPrototype(k) ? "unknown" : "plain";
    }
  }
  store(a: AVal, k: string): "field" | "accessor" | "length" | "throws" | "unknown" {
    switch (a[0]) {
      case "inst": return k === "__proto__" ? "unknown" : this.member(a[1], k)?.[1][1] === "accessor" ? "accessor" : "field";
      case "obj": return k === "__proto__" ? "unknown" : "field";
      case "arr": return isIndex(k) ? "field" : k === "length" ? "length" : "unknown";
      case "undef": case "const": case "prim": return "throws";
      case "cls": return leadsToPrototype(k) || functionMembers.has(k) ? "unknown" : "field";
      case "fn": case "outside": return "unknown";
    }
  }
  /** May the object get a property of its own under the name, or an accessor? */
  defines(a: AVal, k: string): boolean { return a[0] === "inst" || a[0] === "obj" ? k !== "__proto__" : a[0] === "arr" ? isIndex(k) : a[0] === "cls" && !leadsToPrototype(k); }
  accessors(a: AVal, k: string): boolean { return a[0] === "obj" ? k !== "__proto__" : a[0] === "cls" && !leadsToPrototype(k); }
  index(o: AVal, i: AVal): "elem" | "key" | "char" | "plain" | "throws" | "unknown" {
    const k = i[0] === "const" || i[0] === "prim" ? i[1] : undefined;
    switch (o[0]) {
      case "undef": return "throws";
      case "arr": return k === "num" || i[0] === "undef" ? "elem" : "unknown";
      case "inst": case "obj": case "cls": return k === "num" || k === "str" ? "key" : "unknown";
      case "const": case "prim": return k === "num" ? (o[1] === "str" ? "char" : "plain") : k === "str" ? "key" : "unknown";
      case "outside": return k === "num" ? "plain" : k === "str" ? "key" : "unknown";
      default: return "unknown";
    }
  }
  iterate(a: AVal): "elems" | "chars" | "plain" | "throws" | "unknown" {
    switch (a[0]) {
      case "arr": return "elems";
      case "const": case "prim": return a[1] === "str" ? "chars" : "throws";
      case "outside": return "plain";
      case "undef": case "fn": case "cls": case "inst": case "obj": return "throws";
    }
  }
  invoke(a: AVal, k: string): "throws" | "prim" | "self" | "plain" | "unknown" {
    const object = k === "toString" || k === "hasOwnProperty" || k === "isPrototypeOf" || k === "propertyIsEnumerable" ? "prim"
      : k === "valueOf" ? "self" : objectMembers.has(k) ? "unknown" : "throws";
    switch (a[0]) {
      case "undef": return "throws";
      case "const": case "prim": return primToPrim.has(k) ? "prim" : primMembers.has(k) || objectMembers.has(k) ? "unknown" : "throws";
      case "inst": return this.member(a[1], k) !== undefined ? "throws" : object;
      case "obj": return object;
      case "fn": case "cls": return k === "toString" ? "prim" : k === "valueOf" ? "self" : functionMembers.has(k) || objectMembers.has(k) ? "unknown" : "throws";
      case "arr": return arrayMembers.has(k) || objectMembers.has(k) || namesElement(k) ? "unknown" : "throws";
      case "outside": return dataMethods.has(k) ? "plain" : "unknown";
    }
  }
  mayInst(v: AVal, e: AVal, truth: boolean): boolean {
    switch (e[0]) {
      case "cls": return v[0] === "inst" && this.isSub(v[1], e[1]) ? truth || !this.p.classes[e[1]]!.once : !truth;
      case "fn": return !truth;
      case "outside": return true;
      default: return false;
    }
  }
  mayHave(v: AVal, k: string, truth: boolean): boolean {
    switch (v[0]) {
      case "undef": case "const": case "prim": return false;
      case "inst": return this.member(v[1], k) !== undefined || objectMembers.has(k) ? truth || isPrivate(k) : !truth;
      case "obj": return objectMembers.has(k) ? truth : !truth;
      default: return true;
    }
  }
}

export const plain = (a: AVal): boolean => a[0] === "undef" || a[0] === "const" || a[0] === "prim" || a[0] === "outside";
export const bag = (a: AVal): boolean => a[0] === "inst" || a[0] === "obj" || a[0] === "cls";
export const mayArr = (v: AVal, truth: boolean): boolean => (v[0] === "arr" ? truth : v[0] === "outside" ? true : !truth);
export function mayTypeof(v: AVal, t: string, truth: boolean): boolean {
  const sure = (is: string): boolean => (t === is) === truth, either = (...may: string[]): boolean => !truth || may.includes(t);
  switch (v[0]) {
    case "undef": return either("undefined", "object");
    case "const": case "prim": return v[1] === "num" ? sure("number") : v[1] === "str" ? sure("string") : v[1] === "bool" ? sure("boolean") : either("bigint", "symbol");
    case "fn": case "cls": return sure("function");
    case "inst": case "obj": case "arr": return sure("object");
    case "outside": return true;
  }
}
export const mayBig = (a: AVal): boolean => !(a[0] === "undef" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "other"));
export const mayStr = (a: AVal): boolean => !(a[0] === "undef" || ((a[0] === "const" || a[0] === "prim") && a[1] !== "str"));
/** May `a === b` come out as `truth`? */
export function mayEq(a: AVal, b: AVal, truth: boolean): boolean {
  const pa = a[0] === "const" || a[0] === "prim", pb = b[0] === "const" || b[0] === "prim";
  if (pa && pb) {
    if (a[0] === "const" && b[0] === "const") return a[1] === "other" && b[1] === "other" ? true : (a[1] === b[1] && a[2] === b[2] && !(a[1] === "num" && a[2] === "NaN")) === truth;
    return a[1] === b[1] || !truth;
  }
  if (a[0] === "undef" && b[0] === "undef") return true;
  if (pa || pb || a[0] === "undef" || b[0] === "undef") return !truth;
  return true;
}
