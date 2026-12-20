// The type IR as the kernel reads it (kernel/Touchstone/Program.lean has the same thing, with what each part means).

export type PKind = "num" | "str" | "bool" | "other";

export type Test = ["inst", number] | ["has", string] | ["tag", string, number] | ["arr"] | ["typeof", string];

export type Instr =
  | ["prim", number, PKind]
  | ["const", number, PKind, string]
  | ["undef", number]
  | ["op", number, number[], boolean]
  | ["fn", number, number]
  | ["cls", number, number, number | null]
  | ["obj", number]
  | ["arr", number]
  | ["outside", number]
  | ["lib", number, number[]]
  | ["copy", number, number]
  | ["assume", number, number, Test, boolean]
  | ["get", number, number, string]
  | ["set", number, string, number]
  | ["index", number, number, number]
  | ["setIndex", number, number, number]
  | ["elem", number, number]
  | ["putElem", number, number]
  | ["values", number, number]
  | ["coerce", number]
  | ["call", number, number, number, number[]]
  | ["callm", number, number, string, number[]]
  | ["new", number, number, number[]]
  | ["super", number, number, number[]]
  | ["throw", number]
  | ["catch", number]
  | ["norule", string];

export interface Fn {
  name: string;
  self: number;
  params: number[];
  ret: number;
  code: Instr[];
}

export interface Class {
  name: string;
  parent: number | null;
  methods: [string, number][];
  init: number | null;
  ctor: number | null;
  once: boolean;
}

export interface Program {
  fns: Fn[];
  classes: Class[];
  /** The function that each place belongs to. */
  home: number[];
}

/** A value as a certificate names it: a function with the context that made it, an instance, an object and an array with
 *  the certificate's name for what made them. */
export type AVal =
  | ["undef"]
  | ["const", PKind, string]
  | ["prim", PKind]
  | ["fn", number, number]
  | ["cls", number]
  | ["inst", number, number]
  | ["obj", number]
  | ["arr", number]
  | ["outside"];

/** Values are told by their numbers in `vals`, contexts by theirs in `ctxs`. */
export interface Cert {
  vals: AVal[];
  /** Of each context its function and the context around it. The first is the module's own run. */
  ctxs: [f: number, around: number][];
  /** Which context is entered when instruction `n` of context `x` calls function `f` made in context `e` with `self`. */
  enter: [x: number, n: number | null, f: number, e: number, self: number, y: number][];
  /** What the certificate calls the things that instruction `n` of context `x` makes. */
  site: [x: number, n: number, name: number][];
  place: [x: number, q: number, values: number[]][];
  /** What an object keeps under a name, and an array at an index that is known. */
  field: [number, string, number[]][];
  /** What may stand at any index of an array. */
  elems: [number, number[]][];
  thrown: number[];
  coerced: number[];
  /** The contexts in which each class statement is evaluated. */
  evals: [c: number, xs: number[]][];
}

/** The name that stands for `[Symbol.iterator]`. (The lowering refuses a program with U+E001 in a text.) */
export const ITERATOR = "\ue001iterator";

/** A text as the kernel is given it. Lean's strings hold no lone surrogate: two texts that differ in one would be read as
 *  one text. Those are spelled out behind U+E000, which spells itself out too, so different texts stay different. */
export const spell = (s: string): string => s.replace(/[\ue000\p{Surrogate}]/gu, (c) => `\ue000${c.charCodeAt(0).toString(16)}`);

/** The place that each instruction writes, if it writes one. */
export function target(i: Instr): number | undefined {
  switch (i[0]) {
    case "set": case "setIndex": case "putElem": case "coerce": case "super": case "throw": case "norule":
      return undefined;
    case "prim": case "const": case "undef": case "op": case "fn": case "cls": case "obj": case "arr": case "outside": case "lib": case "copy": case "assume": case "get": case "index": case "elem": case "values": case "call": case "callm": case "new": case "catch":
      return i[1];
  }
}

/** The places that each instruction reads. */
export function sources(i: Instr): number[] {
  switch (i[0]) {
    case "prim": case "const": case "undef": case "fn": case "obj": case "arr": case "outside": case "catch": case "norule":
      return [];
    case "op": case "lib": return i[2];
    case "cls": return i[3] === null ? [] : [i[3]];
    case "copy": return [i[2]];
    case "assume": return i[3][0] === "inst" ? [i[2], i[3][1]] : i[3][0] === "tag" ? [i[2], i[3][2]] : [i[2]];
    case "get": return [i[2]];
    case "set": return [i[1], i[3]];
    case "index": return [i[2], i[3]];
    case "setIndex": return [i[1], i[2], i[3]];
    case "elem": case "values": return [i[2]];
    case "putElem": return [i[1], i[2]];
    case "coerce": case "throw": return [i[1]];
    case "call": return [i[2], i[3], ...i[4]];
    case "callm": return [i[2], ...i[4]];
    case "new": return [i[2], ...i[3]];
    case "super": return [i[1], ...i[3]];
  }
}
