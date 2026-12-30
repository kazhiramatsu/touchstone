// What a program looks for in a value of which it knows nothing: what `JSON.parse` gives, say, which a function then asks for the kinds of what it
// has under some names. The library makes such values apart by that (`ways`), so that a test tells one of them from another.
import ts from "typescript";

const K = ts.SyntaxKind;

/** A text, a number or a truth value that is written out in the program and compared with what stands somewhere. */
export type Written = `=${"str" | "num" | "bool"}:${string}`;
/** A list of which a function says of each element that it is as it is wanted, `xs.every(isText)`, and which function that is (`Looks.said`). */
export type Every = `*${number}`;
/** What may stand under a name. (`other`: an object in which something that is looked for is not as it is wanted, `parts`. A `string` is one of those that are written out nowhere here,
 *  where some are.) */
export type Kind = "absent" | "null" | "string" | "number" | "boolean" | "array" | "object" | "other" | "undefined" | "function" | "bigint" | "symbol" | Written | Every;
const isWritten = (k: Kind): k is Written => k.startsWith("=");
export const isEvery = (k: Kind): k is Every => k.startsWith("*");
const kindOf = (k: Written | Every): Kind => (isEvery(k) ? "array" : k.startsWith("=str") ? "string" : k.startsWith("=num") ? "number" : "boolean");
/** `type: "add"` as the program has it: of which kind it is, and which one. */
export const valueOf = (k: Written): [kind: "str" | "num" | "bool", value: string] => { const at = k.indexOf(":"); return [k.slice(1, at) as "str", k.slice(at + 1)]; };
/** The name that something does not have where what stands under k is not that. (No program has such a name.) */
export const toldBy = (k: string, w: Written | Every): string => `\ue002${k}${w}`;
/** And the one that something does not have where undefined stands under k: `!("k" in x)` says that nothing does. */
export const missing = (k: string): string => `\ue002${k}-`;
/** The name with which an object out of JSON is made where what stands under k is not that. (A copy has not got it, and nothing takes it away. With a `#` it would be
 *  the name of a private member.) */
export const lacks = (k: string, w: Written | Every): string => `\ue001lacks${`${k}${w}`.replace(/[#\ue003]/g, (c) => (c === "#" ? "\ue0030" : "\ue0031"))}`;
/** The name with which all is made that comes out of JSON, where callers may hand it back. (No program has it, and no copy.) */
export const OUT_OF_JSON = "\ue001json";
const ALL: readonly Kind[] = ["absent", "null", "string", "number", "boolean", "array", "object", "other"];
/** What stands under a name in what somebody hands over may be more than a text of JSON can say. (`undefined`: it is there, and undefined.) */
export const OF_ANY: readonly Kind[] = [...ALL, "undefined", "function", "bigint", "symbol"];
const NOTHING: ReadonlySet<Kind> = new Set(["null", "absent", "undefined"]);
/** What one variable is asked, or what stands there: for which kinds, by an `===` (1) or by its opposite (2), and what is asked of its parts, and
 *  of its elements. `also`: what others ask who are given it, each by itself. `cases`: what is asked of it only where that stands under the name,
 *  `x.type === "add" && typeof x.n === "number"`. */
export interface Looked { readonly kinds: Map<Kind, number>; readonly parts: Map<string, Looked>; each?: Looked; readonly also: Set<Looked>; readonly cases: Map<string, Map<Written, Looked>> }
const nothing = (): Looked => ({ kinds: new Map(), parts: new Map(), also: new Set(), cases: new Map() });
const EQUAL = 1, UNEQUAL = 2, LIST = 4;
const note = (l: Looked, k: Kind, how: number): void => { l.kinds.set(k, (l.kinds.get(k) ?? 0) | how); };
const part = (l: Looked, k: string): Looked => { let p = l.parts.get(k); if (!p) l.parts.set(k, p = nothing()); return p; };
const inCase = (l: Looked, k: string, w: Written): Looked => { let by = l.cases.get(k); if (!by) l.cases.set(k, by = new Map()); let c = by.get(w); if (!c) by.set(w, c = nothing()); return c; };
const casesOf = (l: Looked): Looked[] => [...l.cases.values()].flatMap((by) => [...by.values()]);
/** It, and all that are given it. (`cases`: and what is asked in one of them.) */
export function everyone(ls: readonly Looked[], cases = false): Looked[] { const all = new Set(ls); for (const l of all) for (const x of [...l.also, ...(cases ? casesOf(l) : [])]) all.add(x); return [...all]; }

/** Does one of these ask in one of those places? */
export const askedThere = (ls: readonly Looked[], places: readonly Looked[]): boolean => everyone(ls, true).some((l) => places.includes(l));

/** Is something asked by an `===` or by its opposite, of these or of their parts? */
const asks = (ls: readonly Looked[], deep = 0): number => everyone(ls, true).reduce((n, l) => [...l.kinds].reduce((n, [k, how]) => (NOTHING.has(k) ? n : n | how), deep < DEEP ? n | [...l.parts.values()].reduce((n, x) => n | asks([x], deep + 1), 0) : n), 0);
/** What stands under a name where it is as the program wants it, if that is asked for anything. A test for null or undefined counts as one that lets
 *  it pass where it goes the same way as the one for the kind: `x === null || typeof x === "string"`, `x !== null && typeof x !== "string"`. */
function fits(p: Looked, of: readonly Kind[], deep = 0): Set<Kind> | undefined {
  const all = everyone([p], true), kinds = new Map<Kind, number>();
  for (const l of all) for (const [k, how] of l.kinds) kinds.set(k, (kinds.get(k) ?? 0) | how);
  const parts = deep < DEEP && all.some((l) => [...l.parts.values()].some((x) => fits(x, of, deep + 1)));
  if (!kinds.size && !parts) return undefined;
  const real = [...kinds].filter(([k]) => !NOTHING.has(k)), how = real.length ? real.reduce((n, [, h]) => n | h, 0) : asks(all), out = new Set(real.map(([k]) => k));
  if (parts) { out.delete("other"); out.delete("array"); out.add("object"); }
  if (!out.size) for (const k of of) if (!kinds.has(k)) out.add(k);
  for (const k of NOTHING) if ((kinds.get(k) ?? 0) & how) out.add(k);
  // (a list of which something is asked is no other list)
  if ([...out].some(isEvery)) out.delete("array");
  return out;
}

/** One way in which an object may be: what of each name stands there. Of all other names nothing is said. */
export type Way = ReadonlyMap<string, ReadonlySet<Kind>>;
const MOST = 32, FEW = 3, FAR = 60;
/** So deep are the parts of parts looked at to find what somebody wants. */
const DEEP = 4;
/** Every object is as one of these says. For each of those who look into them there is one where all is as they want it, and one for each name
 *  under which something is not. (Of a few names it is said together which are and which are not: a test may want one or another. Where all that comes to more than MOST, the last
 *  who look are left out.) */
export function ways(sites: readonly Looked[], of = ALL): Way[] {
  // (what is written out for a name counts for all who look there)
  const out = new Map<string, (Written | Every)[]>();
  for (const k of new Set(everyone(sites, true).flatMap(({ parts }) => [...parts.keys()]))) out.set(k, besides(sites, k));
  const there = (k: string): Kind[] => { const ws = out.get(k)!, both = ws.some((w) => kindOf(w) === "boolean"); return [...of.filter((x) => x !== "boolean" || !both), ...ws]; };
  const whole = (k: string, s: ReadonlySet<Kind>): Set<Kind> => new Set(there(k).filter((x) => s.has(x) || ((isWritten(x) || isEvery(x)) && s.has(kindOf(x)))));
  // (in a case it is said already what stands under the name that makes it)
  const told = (sites: readonly Looked[], said: readonly string[] = []): Way[] => {
    let all: Way[] = [new Map()];
    const before = new Set<string>();
    for (const l of everyone(sites)) {
      const wanted = [...l.parts].flatMap(([k, p]): [string, Set<Kind>][] => { const s = whole(k, fits(p, of) ?? new Set()); return s.size && !said.includes(k) ? [[k, s]] : []; }), text = JSON.stringify([wanted.map(([k, s]) => [k, [...s].sort()]).sort(), l.cases.size ? before.size : 0]);
      if (!wanted.length || before.has(text)) continue;
      before.add(text);
      // (a list of whose elements it is not so is a list all the same: who looks whether it is one is told that, whatever becomes of the rest)
      const not = wanted.map(([k, s]): Way[] => {
        const rest = there(k).filter((x) => !s.has(x)), list = [...s].some(isEvery) && rest.includes("array");
        return (list ? [["array" as const], rest.filter((x) => x !== "array")] : [rest]).map((xs) => new Map([[k, new Set(xs)]]));
      });
      // (`joined`: together, where the same is asked in each of the cases)
      const wants = ([k, s]: [string, Set<Kind>], joined: boolean): Way[] => {
        const by = new Map<string, { as: Set<Kind>; ways: Way[] }>();
        for (const w of s) {
          const c = isWritten(w) ? l.cases.get(k)?.get(w) : undefined, its = c ? told([c], [...said, k]) : [new Map()], text = !isWritten(w) || joined ? JSON.stringify(its.map((way) => [...way].map(([k, s]) => [k, [...s]]))) : w, has = by.get(text);
          if (has) has.as.add(w); else by.set(text, { as: new Set([w]), ways: its });
        }
        return [...by.values()].flatMap(({ as, ways }) => crossed([new Map([[k, as]])], ways));
      };
      const together = (all: Way[][]): Way[] | undefined => all.reduce<Way[] | undefined>((a, b) => (a && a.length * b.length <= MOST * MOST ? crossed(a, b) : undefined), [new Map()]);
      const apart = (joined: boolean): Way[] | undefined => together(wanted.map((w, n) => [...wants(w, joined), ...not[n]!])), only = together(wanted.map((w) => wants(w, true)));
      for (const more of [...(wanted.length <= FEW ? [apart(false), apart(true)] : []), only && [...only, ...not.flat()], [new Map(wanted), ...not.flat()]]) {
        const next = more && together([all, more]);
        if (next && next.length <= MOST) { all = next; break; }
      }
    }
    return all;
  };
  return told(sites);
}
/** What is written out in the program for what stands under the name. */
export const writtenThere = (sites: readonly Looked[], k: string): Written[] => writtenOf(under(sites, k));
/** What is written out in the program for one of these. */
export function writtenOf(sites: readonly Looked[]): Written[] {
  const all = new Set(everyone(sites, true).flatMap(({ kinds }) => [...kinds.keys()].filter(isWritten)));
  if ([...all].some((w) => kindOf(w) === "boolean")) for (const x of ["=bool:true", "=bool:false"] as const) all.add(x);
  return [...all];
}
/** That, and the lists that are told apart by what is asked of each of their elements. */
export const besides = (sites: readonly Looked[], k: string): (Written | Every)[] => { const every = everyOf(under(sites, k)); return [...writtenThere(sites, k), ...(every ? [every] : [])]; };
/** The first function that is asked of each element of one of these. (An empty list is as each of them wants it, so there are not two sorts of such lists.) */
export function everyOf(sites: readonly Looked[]): Every | undefined { for (const l of everyone(sites, true)) for (const k of l.kinds.keys()) if (isEvery(k)) return k; return undefined; }
/** What is looked for in the elements of one of these. */
export const eachOf = (sites: readonly Looked[]): Looked[] => everyone(sites, true).flatMap(({ each }) => (each ? [each] : []));
/** As one of the first says and as one of the others, where that can be. */
function crossed(all: readonly Way[], more: readonly Way[]): Way[] {
  return all.flatMap((a) => more.map((b): Way => new Map([...a, ...[...b].map(([k, s]): [string, ReadonlySet<Kind>] => { const has = a.get(k); return [k, has ? new Set([...s].filter((x) => has.has(x))) : s]; })])))
    .filter((w) => [...w.values()].every((s) => s.size));
}
/** What is asked of each of the things in which one stands, the outermost first. */
export type Above = readonly ReadonlySet<Looked>[];
/** So deep are things told apart by what is asked of them. */
const DEEPEST = 8;
/** Is that asked within itself, or deeper than anybody asks? (A guard of a tree asks itself what the branches are: there is no end to the parts of its parts.) */
export function endless(sites: readonly Looked[], above: Above): boolean {
  return above.length >= DEEPEST || everyone(sites, true).some((l) => (l.parts.size > 0 || l.each !== undefined) && above.some((ls) => ls.has(l)));
}
/** What is looked for in what stands under the name, by whom ever. */
export function under(sites: readonly Looked[], k: string): Looked[] { return everyone(sites, true).flatMap(({ parts }) => parts.get(k) ?? []); }
/** Does anybody ask whether that is an array? (`typeof x === "object"` does not tell one from another object.) */
export function arraysAsked(sites: readonly Looked[]): boolean { return everyone(sites, true).some((l) => [...l.kinds].some(([k, how]) => (k === "array" && (how & LIST) !== 0) || isEvery(k))); }
/** Does anybody ask whether that is a function, or one of the others that are no primitives? */
export function functionsAsked(sites: readonly Looked[]): boolean { return everyone(sites, true).some(({ kinds }) => kinds.has("function") || kinds.has("object")); }
/** What is looked for in the elements of any of the lists that are in there. */
export function inLists(sites: readonly Looked[]): Looked[] {
  const all = new Set(sites), out: Looked[] = [];
  for (const l of all) { for (const x of [...l.also, ...casesOf(l), ...l.parts.values(), ...(l.each ? [l.each] : [])]) all.add(x); if (l.each) out.push(l.each); }
  return out;
}

/** The kind that `typeof` says, or a literal is of. */
const SAID: Readonly<Record<string, Kind[]>> = { string: ["string"], number: ["number"], boolean: ["boolean"], undefined: ["absent", "undefined"], object: ["array", "object", "other"], function: ["function"], bigint: ["bigint"], symbol: ["symbol"] };
const strict = (o: ts.SyntaxKind): number | undefined => (o === K.EqualsEqualsEqualsToken || o === K.EqualsEqualsToken ? EQUAL : o === K.ExclamationEqualsEqualsToken || o === K.ExclamationEqualsToken ? UNEQUAL : undefined);
const wrapped = (n: ts.Node): n is ts.Expression & { expression: ts.Expression } => ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression(n) || ts.isTypeAssertionExpression(n) || ts.isAwaitExpression(n);
const inner = (e: ts.Expression): ts.Expression => { while (wrapped(e) && !ts.isAwaitExpression(e)) e = e.expression; return e; };
const outer = (e: ts.Expression): ts.Expression => { while (wrapped(e.parent)) e = e.parent; return e; };
/** With what is that compared, if with anything, and how? */
function comparedWith(e: ts.Expression): { other: ts.Expression; how: number } | undefined {
  e = outer(e);
  const up = e.parent, how = ts.isBinaryExpression(up) ? strict(up.operatorToken.kind) : undefined;
  return how === undefined ? undefined : { other: inner((up as ts.BinaryExpression).left === e ? (up as ts.BinaryExpression).right : (up as ts.BinaryExpression).left), how };
}
/** The text, the number or the truth value that is written out there. */
function writtenOut(e: ts.Expression): Written | undefined {
  return ts.isStringLiteralLike(e) ? (e.text.isWellFormed() ? `=str:${e.text}` : undefined) : ts.isNumericLiteral(e) ? `=num:${Number(e.text)}` : e.kind === K.TrueKeyword ? "=bool:true" : e.kind === K.FalseKeyword ? "=bool:false" : undefined;
}
/** Under the name stands one of these, or none of them. */
interface Case { k: string; ws: readonly Written[]; not?: boolean }
/** The names by which the expression tells of something. */
function named(e: ts.Expression): string | undefined {
  e = inner(e);
  if (ts.isIdentifier(e)) return e.text;
  const of = ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) ? named(e.expression) : undefined, k = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isElementAccessExpression(e) && ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression.text : undefined;
  return of !== undefined && k !== undefined ? `${of}.${k}` : undefined;
}
/** What the condition says of a property of `of`, where it has come out so: `x.type === "add"`. */
function saysOf(c: ts.Expression, truth: boolean, of: string): Case[] {
  c = inner(c);
  if (ts.isPrefixUnaryExpression(c) && c.operator === K.ExclamationToken) return saysOf(c.operand, !truth, of);
  if (!ts.isBinaryExpression(c)) return [];
  const o = c.operatorToken.kind, how = strict(o);
  if (o === K.AmpersandAmpersandToken || o === K.BarBarToken) {
    const a = saysOf(c.left, truth, of), b = saysOf(c.right, truth, of);
    // (where one of the two says enough, what both tell of is one of all that they say)
    return (o === K.AmpersandAmpersandToken) === truth ? [...a, ...b] : a.flatMap((x) => b.filter((y) => y.k === x.k && !x.not && !y.not).map((y) => ({ k: x.k, ws: [...x.ws, ...y.ws] })));
  }
  return how === undefined ? [] : [...caseOf(c.left, c.right, of), ...caseOf(c.right, c.left, of)].map((x) => ({ ...x, not: (how === EQUAL) !== truth }));
}
function caseOf(a: ts.Expression, b: ts.Expression, of: string): Case[] {
  const w = writtenOut(inner(b)), at = w ? named(a) : undefined;
  return w && at?.startsWith(`${of}.`) && !at.slice(of.length + 1).includes(".") ? [{ k: at.slice(of.length + 1), ws: [w] }] : [];
}
const ends = (s: ts.Statement): boolean => ts.isReturnStatement(s) || ts.isThrowStatement(s) || ts.isBreakOrContinueStatement(s) || (ts.isBlock(s) && s.statements.length > 0 && ends(s.statements.at(-1)!));
/** The clause, and those that go on into it. */
function fallingInto(c: ts.CaseOrDefaultClause): ts.CaseOrDefaultClause[] {
  const all = c.parent.clauses, before = all[all.indexOf(c) - 1];
  return before && !(before.statements.length && ends(before.statements.at(-1)!)) ? [...fallingInto(before), c] : [c];
}
/** What has been found to stand under names of the thing that the expression tells of, where the expression is: the outermost test first. */
function casesAround(e: ts.Expression): [k: string, ws: readonly Written[]][] {
  const of = named(e), out: Case[][] = [];
  if (of === undefined) return [];
  for (let n: ts.Node = e, up = n.parent; up && !ts.isFunctionLike(n); n = up, up = up.parent) {
    if (ts.isBinaryExpression(up) && up.right === n) { const o = up.operatorToken.kind; if (o === K.AmpersandAmpersandToken || o === K.BarBarToken) out.push(saysOf(up.left, o === K.AmpersandAmpersandToken, of)); }
    else if (ts.isConditionalExpression(up) && n !== up.condition) out.push(saysOf(up.condition, n === up.whenTrue, of));
    else if (ts.isIfStatement(up) && n !== up.expression) out.push(saysOf(up.expression, n === up.thenStatement, of));
    else if (ts.isCaseClause(up) && n !== up.expression) {
      const by = up.parent.parent.expression, all = fallingInto(up).map((c) => (ts.isCaseClause(c) ? caseOf(by, c.expression, of) : []));
      if (all.every((x) => x.length)) out.push([{ k: all[0]![0]!.k, ws: all.flatMap(([x]) => x!.ws) }]);
    }
    else if (ts.isBlock(up) || ts.isSourceFile(up)) out.push(up.statements.slice(0, up.statements.indexOf(n as ts.Statement)).flatMap((s) => (ts.isIfStatement(s) && !s.elseStatement && ends(s.thenStatement) ? saysOf(s.expression, false, of) : [])));
  }
  const found = new Map<string, readonly Written[]>();
  for (const { k, ws, not } of out.reverse().flat()) {
    const had = found.get(k), left = had?.filter((w) => ws.includes(w) !== (not ?? false)) ?? (not ? [] : ws);
    if (left.length) found.set(k, left);
  }
  return [...found];
}
type Makes = ts.FunctionDeclaration | ts.FunctionExpression | ts.ArrowFunction | ts.MethodDeclaration;
const makes = (n: ts.Node | undefined): n is Makes => n !== undefined && (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n));
/** The methods of an array that hand each element over to a function, as its first argument. */
const EACH = /^(every|some|filter|find|findLast|findIndex|forEach|map|flatMap)$/;

/** Finds that out by the text alone. Whatever it finds, nothing rests on it but how much is proved. */
export class Looks {
  private readonly at = new Map<ts.Node, Looked>();
  private readonly checker: ts.TypeChecker;
  private readonly file: ts.SourceFile;
  /** Through how many variables and functions a value is being followed. */
  private within = 0;
  /** The calls by the last name of what they call. */
  private calls: Map<string, ts.CallExpression[]> | undefined;
  constructor(checker: ts.TypeChecker, file: ts.SourceFile) { this.checker = checker; this.file = file; }
  /** What is looked for in what this gives. */
  of(e: ts.Expression): Looked { const l = nothing(); this.see(e, l); return l; }
  /** In what comes to stand in the variable or the parameter. */
  ofVariable(d: ts.Declaration): Looked { const l = nothing(); this.given(d, l); return l; }
  /** What is asked in just that variable or parameter, or of what stands there under these names, and not where it is handed on; or anywhere of what is read under the last of these names. */
  asked(d: ts.Declaration | undefined, names: readonly string[]): readonly Looked[] {
    const whole = (ls: readonly Looked[]): Looked[] => ls.flatMap((l) => [l, ...whole(casesOf(l))]), below = (ls: readonly Looked[], ks: readonly string[]): Looked[] => ks.reduce((all, k) => whole(all.flatMap((l) => l.parts.get(k) ?? [])), whole(ls));
    if (d) this.ofVariable(d);
    return [...below([(d && this.at.get(d)) ?? []].flat(), names), ...names.flatMap((k, i) => below(this.everywhere().names.get(k) ?? [], names.slice(i + 1)))];
  }
  /** In all that is read under a name, and in the elements that are read by an index or that a method hands on, where their types say nothing of them.
   *  (What a loop or a pattern of a list reads comes to stand in a variable.) */
  everywhere(): { names: ReadonlyMap<string, readonly Looked[]>; elements: readonly Looked[] } {
    if (this.all) return this.all;
    const names = new Map<string, Looked[]>(), elements: Looked[] = [];
    const vague = (n: ts.Node): boolean => (this.checker.getTypeAtLocation(n).flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
    const under = (k: string, l: Looked): void => { const all = names.get(k); if (all) all.push(l); else names.set(k, [l]); };
    const visit = (n: ts.Node): void => {
      if (ts.isPropertyAccessExpression(n)) { if (vague(n)) under(n.name.text, this.of(n)); }
      else if (ts.isElementAccessExpression(n)) { if (vague(n)) { const k = n.argumentExpression; if (ts.isStringLiteralLike(k)) under(k.text, this.of(n)); else elements.push(this.of(n)); } }
      else if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && EACH.test(n.expression.name.text)) { const p = n.arguments[0] && this.handedEach(n.arguments[0]); if (p && vague(p.name)) elements.push(this.ofVariable(p)); }
      ts.forEachChild(n, visit);
    };
    visit(this.file);
    return this.all = { names, elements };
  }
  private all: { names: ReadonlyMap<string, readonly Looked[]>; elements: readonly Looked[] } | undefined;
  /** The value as it is written out somewhere to be compared with what stands under the name, if it is. */
  written(k: string, value: string | number | boolean): Written | undefined {
    if (!this.told) {
      const all = this.told = new Set<string>(), visit = (n: ts.Node): void => {
        const at = (a: ts.Expression, b: ts.Expression): void => {
          const w = writtenOut(inner(b)), x = w ? inner(a) : undefined, k = x && (ts.isPropertyAccessExpression(x) ? x.name.text : ts.isElementAccessExpression(x) && ts.isStringLiteralLike(x.argumentExpression) ? x.argumentExpression.text : undefined);
          // (a variable may be a parameter for what stands under any name)
          if (k !== undefined) all.add(toldBy(k, w!)); else if (x && ts.isIdentifier(x)) all.add(w!);
        };
        if (ts.isBinaryExpression(n) && strict(n.operatorToken.kind)) { at(n.left, n.right); at(n.right, n.left); }
        if (ts.isSwitchStatement(n)) for (const c of n.caseBlock.clauses) if (ts.isCaseClause(c)) at(n.expression, c.expression);
        ts.forEachChild(n, visit);
      };
      visit(this.file);
    }
    const w: Written = `=${typeof value === "string" ? "str" : typeof value === "number" ? "num" : "bool"}:${value}`;
    return this.told.has(toldBy(k, w)) || this.told.has(w) ? w : undefined;
  }
  private told: Set<string> | undefined;
  /** Where the name stands, but for where it is known to be that of something else. */
  usesOf(name: ts.Identifier): readonly ts.Identifier[] {
    if (!this.uses) {
      const uses = this.uses = new Map<string, ts.Identifier[]>(), visit = (n: ts.Node): void => { if (ts.isIdentifier(n)) { const all = uses.get(n.text); if (all) all.push(n); else uses.set(n.text, [n]); } ts.forEachChild(n, visit); };
      visit(this.file);
    }
    const all = this.uses.get(name.text)!;
    return all.filter((n) => {
      const at = ts.isShorthandPropertyAssignment(n.parent) ? this.checker.getShorthandAssignmentValueSymbol(n.parent) : ts.isExportSpecifier(n.parent) ? this.checker.getExportSpecifierLocalTargetSymbol(n.parent) : this.checker.getSymbolAtLocation(n);
      const s = at && at.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(at) : at;
      // (`x.f` is a variable's only where x is a namespace, or the global object of a script)
      return s?.declarations?.length ? s.declarations.includes(name.parent as ts.Declaration) : !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n && ts.isExternalModule(this.file));
    });
  }
  private uses: Map<string, ts.Identifier[]> | undefined;
  /** Does it read JSON anywhere? */
  get reads(): boolean { return this.callsOf("parse").length + this.callsOf("json").length > 0; }
  /** The function by which lists are told apart. (Two of the same text say the same of what they are given, or either may be meant.) */
  every(f: ts.Node): Every { const text = f.getText(this.file); let n = this.said.indexOf(text); if (n < 0) n = this.said.push(text) - 1; return `*${n}`; }
  private readonly said: string[] = [];
  /** In what all calls of methods by that name give. */
  ofAll(name: string): Looked[] { return this.callsOf(name).filter((c) => ts.isPropertyAccessExpression(c.expression)).map((c) => this.of(c)); }

  private callsOf(name: string): readonly ts.CallExpression[] {
    if (!this.calls) {
      const calls = this.calls = new Map();
      const visit = (n: ts.Node): void => {
        const by = ts.isCallExpression(n) ? n.expression : undefined, k = by && (ts.isIdentifier(by) ? by.text : ts.isPropertyAccessExpression(by) ? by.name.text : undefined), all = calls.get(k);
        if (all) all.push(n); else if (k !== undefined) calls.set(k, [n]);
        ts.forEachChild(n, visit);
      };
      visit(this.file);
    }
    return this.calls.get(name) ?? [];
  }
  private readonly seen = new Map<ts.Node, Looked[]>();
  /** For what a part of what stands in a variable is looked at there, `x.a.b`: the expression, or what stands under the name in it. */
  partOf(e: ts.Node, name?: string): readonly Looked[] {
    let x = e, by = e;
    while (ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x)) { if (ts.isPropertyAccessExpression(x) && x.name.text === name) by = x; x = inner(x.expression); }
    const d = x !== e && ts.isIdentifier(x) ? this.checker.getSymbolAtLocation(x)?.valueDeclaration : undefined;
    if (d) this.ofVariable(d);
    return (d && this.seen.get(by)) ?? [];
  }
  /** The expression gives the value that `l` is about: what is asked of it there? */
  private see(e: ts.Expression, l: Looked): void {
    const by = this.seen.get(e);
    if (by) by.push(l); else this.seen.set(e, [l]);
    e = outer(e);
    let ls = [l];
    for (const [k, ws] of casesAround(e)) ls = ls.flatMap((l) => ws.map((w) => inCase(l, k, w)));
    for (const l of ls) this.seeThere(e, l);
  }
  private seeThere(e: ts.Expression, l: Looked): void {
    const up = e.parent;
    if (ts.isTypeOfExpression(up)) {
      const c = comparedWith(up), whole = outer(up).parent;
      if (c && ts.isStringLiteralLike(c.other)) for (const k of SAID[c.other.text] ?? []) note(l, k, c.how);
      if (ts.isSwitchStatement(whole)) for (const { expression: x } of whole.caseBlock.clauses.filter(ts.isCaseClause)) if (ts.isStringLiteralLike(x)) for (const k of SAID[x.text] ?? []) note(l, k, EQUAL);
    } else if (ts.isBinaryExpression(up)) {
      const c = comparedWith(e), o = up.operatorToken.kind;
      if (c) {
        const nullish = o === K.EqualsEqualsToken || o === K.ExclamationEqualsToken, none = ts.isIdentifier(c.other) && c.other.text === "undefined";
        if (c.other.kind === K.NullKeyword || (nullish && none)) note(l, "null", c.how);
        if (none || (nullish && c.other.kind === K.NullKeyword)) for (const k of ["absent", "undefined"] as const) note(l, k, c.how);
        const w = writtenOut(c.other);
        if (w) note(l, w, c.how);
      }
      const key = inner(up.left);
      // (`"k" in x`: it is not absent)
      if (o === K.InKeyword && up.right === e && ts.isStringLiteralLike(key)) note(part(l, key.text), "absent", ts.isPrefixUnaryExpression(outer(up).parent) ? EQUAL : UNEQUAL);
      if (o === K.EqualsToken && up.right === e && ts.isIdentifier(up.left)) this.given(this.checker.getSymbolAtLocation(up.left)?.valueDeclaration, l);
      // (`JSON.parse(s) ?? {}` is that as well)
      if (o === K.QuestionQuestionToken || o === K.BarBarToken || (o === K.AmpersandAmpersandToken && up.right === e)) this.see(up, l);
    } else if (ts.isConditionalExpression(up) && up.condition !== e) this.see(up, l);
    else if (ts.isSwitchStatement(up) && up.expression === e) {
      for (const { expression: x } of up.caseBlock.clauses.filter(ts.isCaseClause)) { const w = writtenOut(inner(x)); if (w) note(l, w, EQUAL); }
    } else if ((ts.isPropertyAccessExpression(up) || ts.isElementAccessExpression(up)) && up.expression === e) {
      const k = ts.isPropertyAccessExpression(up) ? up.name.text : ts.isStringLiteralLike(up.argumentExpression) ? up.argumentExpression.text : undefined, by = up.parent;
      if (k === undefined) this.see(up, l.each ??= nothing());
      else if (ts.isCallExpression(by) && by.expression === up && by.arguments.length > 0 && EACH.test(k)) {
        this.givenEach(by.arguments[0]!, l);
        const f = k === "every" ? this.handedEach(by.arguments[0]!)?.parent : undefined;
        if (f) note(l, this.every(f), EQUAL);
      }
      // (a list has a length too)
      else if (k !== "length" && k !== "__proto__") this.see(up, part(l, k));
    } else if (ts.isCallExpression(up) && up.arguments.includes(e)) {
      const i = up.arguments.indexOf(e), of = inner(up.expression);
      if (ts.isPropertyAccessExpression(of) && ts.isIdentifier(of.expression) && of.expression.text === "Array" && of.name.text === "isArray") note(l, "array", EQUAL | LIST);
      if (ts.isPropertyAccessExpression(of) && ts.isIdentifier(of.expression) && of.expression.text === "Number" && of.name.text.startsWith("is")) note(l, "number", EQUAL);
      const by = this.checker.getResolvedSignature(up)?.declaration;
      if (by && !ts.isJSDocSignature(by) && !by.getSourceFile().isDeclarationFile) this.given(by.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this"))[i], l);
    } else if (ts.isVariableDeclaration(up) && up.initializer === e) this.given(up, l);
    else if (ts.isForOfStatement(up) && up.expression === e && ts.isVariableDeclarationList(up.initializer)) this.given(up.initializer.declarations[0], l.each ??= nothing());
    else if (ts.isReturnStatement(up) || (ts.isArrowFunction(up) && up.body === e)) {
      const f = ts.isArrowFunction(up) ? up : ts.findAncestor(up, ts.isFunctionLike), name = makes(f) ? f.name ?? (ts.isVariableDeclaration(f.parent) || ts.isPropertyDeclaration(f.parent) ? f.parent.name : undefined) : undefined, s = name && this.checker.getSymbolAtLocation(name);
      if (s) l.also.add(this.known(f!, (l) => {
        for (const c of this.callsOf((name as ts.Identifier).text)) { const by = c.expression, at = this.checker.getSymbolAtLocation(ts.isPropertyAccessExpression(by) ? by.name : by); if (at === s || (at && at.flags & ts.SymbolFlags.Alias && this.checker.getAliasedSymbol(at) === s)) l.also.add(this.of(c)); }
      }));
    }
  }
  /** The function is handed each element of the list. */
  private givenEach(f: ts.Expression, l: Looked): void { const p = this.handedEach(f); if (p) this.given(p, l.each ??= nothing()); }
  handedEach(f: ts.Expression): ts.ParameterDeclaration | undefined {
    const e = inner(f), s = ts.isIdentifier(e) ? this.checker.getSymbolAtLocation(e) : undefined, by = s?.valueDeclaration, d = by && ts.isVariableDeclaration(by) && by.initializer ? inner(by.initializer) : by ?? e;
    return makes(d) ? d.parameters[0] : undefined;
  }
  /** The value comes to stand in the variable or the parameter. */
  private given(d: ts.Declaration | undefined, l: Looked): void {
    if (!d || !(ts.isVariableDeclaration(d) || ts.isBindingElement(d) || (ts.isParameter(d) && !d.dotDotDotToken))) return;
    l.also.add(this.known(d, (l) => {
      const { name } = d;
      if (ts.isObjectBindingPattern(name)) for (const x of name.elements) { const k = x.propertyName ?? x.name; if (!x.dotDotDotToken && (ts.isIdentifier(k) || ts.isStringLiteralLike(k))) this.given(x, part(l, k.text)); }
      if (ts.isArrayBindingPattern(name)) for (const x of name.elements) if (ts.isBindingElement(x) && !x.dotDotDotToken) this.given(x, l.each ??= nothing());
      const s = ts.isIdentifier(name) ? this.checker.getSymbolAtLocation(name) : undefined;
      if (!s) return;
      let home: ts.Node = d;
      while (home.parent && !ts.isBlock(home) && !ts.isSourceFile(home) && !ts.isFunctionLike(home) && !ts.isModuleBlock(home) && !ts.isForOfStatement(home)) home = home.parent;
      const visit = (n: ts.Node): void => { if (ts.isIdentifier(n) && n !== name && n.text === (name as ts.Identifier).text && ts.isExpression(n) && this.checker.getSymbolAtLocation(n) === s) this.see(n, l); ts.forEachChild(n, visit); };
      visit(home);
    }));
  }
  private known(n: ts.Node, find: (l: Looked) => void): Looked {
    let l = this.at.get(n);
    if (!l) { this.at.set(n, l = nothing()); if (this.within++ < FAR) find(l); this.within--; }
    return l;
  }
}
