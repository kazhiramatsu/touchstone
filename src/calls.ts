// From where each function of the program is called.
//
// A tool that proves something of a function under a condition (`y` is not 0) has to show the condition at every call. TypeScript finds
// the calls that name the function. It does not find those of a function that went through a variable, a property or a
// callback, and says nothing of whether there are others. Here each function has all places from which it can be called, and
// where code that nobody knows can call it as well, that is said.
//
// That the list is all of them is the kernel's word: it checks that every call in every run enters a function as the certificate says
// (`enter`, `outer`). How the function is called there, by the expression itself or by which function of the library, is what
// the lowering has written down.
import ts from "typescript";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import { joinOf, type Module } from "./bundle.ts";
import type { Result } from "./check.ts";
import { SYMBOLS, type AVal, type Instr } from "./ir.ts";
import { bare } from "./lower.ts";
import { isOutside } from "./tables.ts";

/** What the program calls the function: by its own name, or that of the variable or the property that it is written for. */
export function nameOf(n: ts.Node, name: string): { name: string; at: ts.Node } {
  const own = ts.getNameOfDeclaration(n as ts.Declaration);
  if (own && own.parent === n) return { name, at: own };
  let up = n.parent;
  while (ts.isParenthesizedExpression(up) || ts.isAsExpression(up) || ts.isSatisfiesExpression(up)) up = up.parent;
  const by = (ts.isVariableDeclaration(up) || ts.isPropertyAssignment(up) || ts.isPropertyDeclaration(up)) && up.name;
  return by ? { name: by.getText(), at: by } : { name, at: n };
}

/** An instruction of a context. */
export interface Entry { x: number; n: number }

/** Who enters which function, by the certificate. */
export class Entries {
  /** The functions that somebody has written, by their numbers. */
  readonly text: ReadonlyMap<number, ts.Node>;
  /** The contexts that each function runs in. */
  readonly contexts = new Map<number, number[]>();
  /** The instructions that enter each context; and the contexts that code from outside enters. */
  readonly entered = new Map<number, { x: number; n: number | null }[]>();
  readonly outer: ReadonlySet<number>;
  private readonly slots = new Map<number, Map<number, number>>();
  private readonly r: Result;
  constructor(r: Result) {
    this.r = r;
    const { cert } = r.proof;
    this.text = new Map([...r.lowered.fnOf].map(([n, f]) => [f, n]));
    for (const [x, q, s] of cert.place) { let of = this.slots.get(x); if (!of) this.slots.set(x, (of = new Map())); of.set(q, s); }
    for (const [x, n, , , , y] of cert.enter) { const all = this.entered.get(y); if (all) all.push({ x, n }); else this.entered.set(y, [{ x, n }]); }
    for (const [y, [f]] of cert.ctxs.entries()) if (y > 0) { const all = this.contexts.get(f); if (all) all.push(y); else this.contexts.set(f, [y]); }
    this.outer = new Set(cert.outer.map(([, , y]) => y));
  }
  /** The values at a place in a context. */
  at(x: number, q: number): readonly number[] { const s = this.slots.get(x)?.get(q); return s === undefined ? [] : this.r.proof.cert.sets[s]!; }
  /** The instruction, with the one before it. */
  instr({ x, n }: Entry): Instr { return this.r.lowered.program.fns[this.r.proof.cert.ctxs[x]![0]]!.code[n]!; }
  node({ x, n }: Entry): ts.Node { return this.r.lowered.at[this.r.proof.cert.ctxs[x]![0]]![n]!; }
  /** Where in the program's text the call is made. Where the library makes it, from where the program has come to that, each with
   *  the instructions on the way there, the last one first. (None: code from outside has.) */
  *from(x: number, n: number | null, way: readonly Entry[] = [], seen = new Set<number>()): Generator<readonly Entry[]> {
    if (n === null) return;
    way = [...way, { x, n }];
    if (!this.r.lowered.library.has(this.r.proof.cert.ctxs[x]![0])) { yield way; return; }
    if (seen.has(x)) return;
    seen.add(x);
    for (const e of this.entered.get(x) ?? []) yield* this.from(e.x, e.n, way, seen);
  }
}

/** How a function is called at a place: by the expression there, with the arguments that are written in it ("call", "new", "super"); by
 *  reading a property, or by storing something in one ("get", "set"); or by something else that the expression does ("library"): a
 *  function of the library's that has got it, a loop, or what makes a text of an object. */
export type How = "call" | "new" | "super" | "get" | "set" | "library";
export interface Reached {
  at: ts.Node;
  how: How;
  /** Of "library", where that is known: the function that calls it; what that is a method of; and as which of the arguments that are written
   *  there the function can stand, from 0. */
  by?: string;
  receiver?: ts.Node;
  arguments?: number[];
}
export interface Called {
  node: ts.Node;
  name: string;
  /** Where that stands. */
  named: ts.Node;
  /** May code that nobody knows call it too? Of that no place is told. */
  outside: boolean;
  calls: Reached[];
}
export interface Calls {
  /** Each function of the program, in the order of the text. */
  functions: Called[];
  /** Where something may be called of which nothing is known, whatever else is called there. */
  unknown: Reached[];
}

const reads = (n: ts.Node): boolean => ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n) || ts.isBindingElement(n) || ts.isIdentifier(n);
/** The name under which a method is called that is no function of the program's but the library's, as `o.toString()` calls it: that reads a getter,
 *  which nobody calls by name. */
const libraryName = (i: Instr, node: ts.Node | undefined): string | undefined => {
  if (!node || !ts.isGetAccessor(node) || (i[0] !== "callm" && i[0] !== "callSuper")) return undefined;
  const k = i[0] === "callm" ? i[3] : i[4], { name } = node, of = ts.isComputedPropertyName(name) ? name.expression : name;
  return (ts.isPropertyAccessExpression(of) ? SYMBOLS.get(of.name.text) : (of as ts.Identifier | ts.StringLiteral).text) === k ? undefined : k;
};
/** (Of a program that has an answer.) */
export function calls(r: Result): Calls {
  const e = new Entries(r), { lowered: l, proof: { cert, callsOut } } = r;
  const how = (node: ts.Node | undefined, way: readonly Entry[]): How => {
    const i = e.instr(way[0]!), at = e.node(way[0]!);
    if (way.length > 1 || !l.direct.has(i) || libraryName(i, node) !== undefined) return "library";
    switch (i[0]) {
      case "get": case "getSuper": case "index": return reads(at) ? "get" : "library";
      case "set": case "setIndex": return "set";
      case "update": return node && ts.isGetAccessor(node) ? "get" : node && ts.isSetAccessor(node) ? "set" : "library";
      case "callSuper": return node && ts.isGetAccessor(node) ? "get" : "call";
      case "new": return "new";
      default: return ts.isCallExpression(at) && at.expression.kind === ts.SyntaxKind.SuperKeyword ? "super" : ts.isNewExpression(at) ? "new" : "call";
    }
  };
  /** What is known of a call that the library makes, of something that `is` so. */
  const about = (is: (v: AVal) => boolean, way: readonly Entry[], node: ts.Node | undefined): Partial<Reached> => {
    // (of several functions of the library's that call each other, as `catch` calls `then`, the one that is written there)
    const { x, n } = way.at(-1)!, at = e.node({ x, n }), by = way.map((w) => l.libraryBy.get(e.instr(w))).findLast((s) => s !== undefined) ?? libraryName(e.instr(way[0]!), node);
    if (!ts.isCallExpression(at) && !ts.isNewExpression(at)) return { ...(by !== undefined && { by }) };
    const callee = bare(at.expression), args = at.arguments ?? [], end = args.findIndex(ts.isSpreadElement), stands = (a: ts.Expression): boolean => {
      const q = l.valueOf.get(bare(a));
      return q !== undefined && e.at(x, q).some((v) => is(cert.vals[v]!));
    };
    return { ...(by !== undefined && { by }), ...((ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) && { receiver: callee.expression }),
      arguments: args.slice(0, end < 0 ? undefined : end).flatMap((a, j) => (stands(a) ? [j] : [])) };
  };
  /** Puts the places among these from which the program comes to the instruction. Does code from outside come there as well? */
  const reached = (all: Map<string, Reached>, x: number, n: number | null, node: ts.Node | undefined, is: (v: AVal) => boolean): boolean => {
    let some = false, outside = false;
    for (const way of e.from(x, n)) {
      some = true;
      // (whoever calls the module stands nowhere in it, nor does what the library does by itself at any time)
      if (l.byCallers.has(e.instr(way[0]!)) || ts.isSourceFile(e.node(way.at(-1)!))) { outside = true; continue; }
      const at = e.node(way.at(-1)!), as = how(node, way), more = as === "library" ? about(is, way, node) : {}, key = `${at.pos} ${at.end} ${as} ${more.by ?? ""}`, was = all.get(key);
      if (!was) all.set(key, { at, how: as, ...more });
      else if (more.arguments) was.arguments = [...new Set([...was.arguments ?? [], ...more.arguments])].sort((a, b) => a - b);
    }
    // (the library runs it when code from outside has come to that)
    return outside || !some;
  };
  const inOrder = (all: Map<string, Reached>): Reached[] => [...all.values()].sort((a, b) => a.at.getStart(r.file) - b.at.getStart(r.file) || a.at.getEnd() - b.at.getEnd());
  const functions = [...e.text].sort(([, a], [, b]) => a.getStart(r.file) - b.getStart(r.file) || b.getEnd() - a.getEnd()).map(([f, node]): Called => {
    const all = new Map<string, Reached>();
    let outside = false;
    for (const y of e.contexts.get(f) ?? []) {
      if (e.outer.has(y)) { outside = true; continue; }
      for (const { x, n } of e.entered.get(y) ?? []) if (reached(all, x, n, node, (v) => v[0] === "fn" && v[1] === f)) outside = true;
    }
    const { name, at: named } = nameOf(node, l.program.fns[f]!.name);
    return { node, name, named, outside, calls: inOrder(all) };
  });
  const unknown = new Map<string, Reached>();
  for (const [x, n] of callsOut) reached(unknown, x, n, undefined, isOutside);
  return { functions, unknown: inOrder(unknown) };
}

/** Where something stands in its file: from its first byte to the one behind its last, the file's first being 0; and the line and the column of the
 *  first as an editor counts them, from 1. */
export interface Span { file: string; start: number; end: number; line: number; column: number }
/** The files of a program, and where things stand in them. */
export class Files {
  private readonly r: Result;
  private readonly known = new Map<Module, { bytes: number[]; before: number }>();
  constructor(r: Result) { this.r = r; }
  private name(f: Module): string { return relative(dirname(this.r.file.fileName), f.fileName) || f.fileName; }
  /** Of each its name, seen from the first one's folder, and what stood in it when it was read. */
  list(): { file: string; bytes: number; sha256: string }[] {
    return (joinOf(this.r.file)?.files ?? [this.r.file]).map((f) => { const raw = this.raw(f); return { file: this.name(f), bytes: raw.length, sha256: createHash("sha256").update(raw).digest("hex") }; });
  }
  /** (TypeScript leaves out the mark that a file may begin with, and takes what is no UTF-8 for something.) */
  private raw(f: Module): Buffer {
    const text = Buffer.from(f.text), there = existsSync(f.fileName) ? readFileSync(f.fileName) : text, marked = there.length === text.length + 3 && there.subarray(3).equals(text);
    if (!marked && !there.equals(text)) throw new Error(`${this.name(f)} is not in UTF-8, or has changed since it was read`);
    return there;
  }
  /** (A declaration without its `export` and its `default`: of several modules the text that they have become has none.) */
  span(n: ts.Node): Span {
    const own = n.getSourceFile(), join = joinOf(own), after = (ts.canHaveModifiers(n) ? ts.getModifiers(n) ?? [] : []).findLast((m) => m.kind === ts.SyntaxKind.ExportKeyword || m.kind === ts.SyntaxKind.DefaultKeyword);
    const from = after ? n.getChildren(own).flatMap((c) => (c.kind === ts.SyntaxKind.SyntaxList ? c.getChildren(own) : [c])).find((c) => c.pos >= after.end)!.getStart(own) : n.getStart(own), to = n.getEnd() - 1, a = join?.origin(from) ?? { file: own, pos: from }, b = join?.origin(to, true) ?? { file: own, pos: to };
    const { line, character } = a.file.getLineAndCharacterOfPosition(a.pos);
    return { file: this.name(a.file), start: this.byte(a.file, a.pos), end: this.byte(b.file, b.pos + 1), line: line + 1, column: character + 1 };
  }
  private byte(f: Module, pos: number): number {
    let k = this.known.get(f);
    if (!k) {
      const bytes = [0], starts = f.getLineStarts();
      for (let i = 1; i < starts.length; i++) bytes.push(bytes[i - 1]! + Buffer.byteLength(f.text.slice(starts[i - 1], starts[i])));
      this.known.set(f, (k = { bytes, before: this.raw(f).length - Buffer.byteLength(f.text) }));
    }
    const { line } = f.getLineAndCharacterOfPosition(pos);
    return k.before + k.bytes[line]! + Buffer.byteLength(f.text.slice(f.getLineStarts()[line], pos));
  }
}
