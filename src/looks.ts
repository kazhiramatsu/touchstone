// What a program looks for in a value of which it knows nothing: what `JSON.parse` gives, say, which a function then asks for the kinds of what it
// has under some names. The library makes such values apart by that (`ways`), so that a test tells one of them from another.
import ts from "typescript";

const K = ts.SyntaxKind;

/** What may stand under a name. (`other`: an object in which something that is looked for is not as it is wanted, `parts`.) */
export type Kind = "absent" | "null" | "string" | "number" | "boolean" | "array" | "object" | "other" | "undefined" | "function" | "bigint" | "symbol";
const ALL: readonly Kind[] = ["absent", "null", "string", "number", "boolean", "array", "object", "other"];
/** What stands under a name in what somebody hands over may be more than a text of JSON can say. (`undefined`: it is there, and undefined.) */
export const OF_ANY: readonly Kind[] = [...ALL, "undefined", "function", "bigint", "symbol"];
const NOTHING: ReadonlySet<Kind> = new Set(["null", "absent", "undefined"]);
/** What one variable is asked, or what stands there: for which kinds, by an `===` (1) or by its opposite (2), and what is asked of its parts, and
 *  of its elements. `also`: what others ask who are given it, each by itself. */
export interface Looked { readonly kinds: Map<Kind, number>; readonly parts: Map<string, Looked>; each?: Looked; readonly also: Set<Looked> }
const nothing = (): Looked => ({ kinds: new Map(), parts: new Map(), also: new Set() });
const EQUAL = 1, UNEQUAL = 2;
const note = (l: Looked, k: Kind, how: number): void => { l.kinds.set(k, (l.kinds.get(k) ?? 0) | how); };
const part = (l: Looked, k: string): Looked => { let p = l.parts.get(k); if (!p) l.parts.set(k, p = nothing()); return p; };
/** It, and all that are given it. */
function everyone(ls: readonly Looked[]): Looked[] { const all = new Set(ls); for (const l of all) for (const x of l.also) all.add(x); return [...all]; }

/** What stands under a name where it is as the program wants it, if that is asked for anything. A test for null or undefined counts as one that lets
 *  it pass where it goes the same way as the one for the kind: `x === null || typeof x === "string"`, `x !== null && typeof x !== "string"`. */
function fits(p: Looked, of: readonly Kind[], deep = 0): Set<Kind> | undefined {
  const all = everyone([p]), kinds = new Map<Kind, number>();
  for (const l of all) for (const [k, how] of l.kinds) kinds.set(k, (kinds.get(k) ?? 0) | how);
  const parts = deep < DEEP && all.some((l) => [...l.parts.values()].some((x) => fits(x, of, deep + 1)));
  if (!kinds.size && !parts) return undefined;
  const real = [...kinds].filter(([k]) => !NOTHING.has(k)), how = real.reduce((n, [, h]) => n | h, 0), out = new Set(real.map(([k]) => k));
  if (parts) { out.delete("other"); out.delete("array"); out.add("object"); }
  if (!out.size) for (const k of of) if (!kinds.has(k)) out.add(k);
  for (const k of NOTHING) if ((kinds.get(k) ?? 0) & how) out.add(k);
  return out;
}

/** One way in which an object may be: what of each name stands there. Of all other names nothing is said. */
export type Way = ReadonlyMap<string, ReadonlySet<Kind>>;
const MOST = 32, FEW = 3, FAR = 60;
/** So deep are the parts of parts looked at. */
export const DEEP = 3;
/** Every object is as one of these says. For each of those who look into them there is one where all is as they want it, and one for each name
 *  under which something is not. (Of a few names it is said together which are and which are not: a test may want one or another. Where all that comes to more than MOST, the last
 *  who look are left out.) */
export function ways(sites: readonly Looked[], deep = 0, of = ALL): Way[] {
  let all: Way[] = [new Map()];
  const told = new Set<string>();
  for (const { parts } of everyone(sites)) {
    const wanted = [...parts].flatMap(([k, p]): [string, Set<Kind>][] => { const s = new Set([...fits(p, of, deep + 1) ?? []].filter((x) => of.includes(x))); return s.size ? [[k, s]] : []; }), text = JSON.stringify(wanted.map(([k, s]) => [k, [...s].sort()]).sort());
    if (!wanted.length || told.has(text)) continue;
    told.add(text);
    const apart = wanted.map(([k, s]): Way[] => [new Map([[k, s]]), new Map([[k, new Set(of.filter((x) => !s.has(x)))]])]);
    for (const more of [...(wanted.length <= FEW ? [apart.reduce(crossed)] : []), [new Map(wanted), ...apart.map(([, not]) => not!)]]) {
      const next = crossed(all, more);
      if (next.length <= MOST) { all = next; break; }
    }
  }
  return all;
}
/** As one of the first says and as one of the others, where that can be. */
function crossed(all: readonly Way[], more: readonly Way[]): Way[] {
  return all.flatMap((a) => more.map((b): Way => new Map([...a, ...[...b].map(([k, s]): [string, ReadonlySet<Kind>] => { const has = a.get(k); return [k, has ? new Set([...s].filter((x) => has.has(x))) : s]; })])))
    .filter((w) => [...w.values()].every((s) => s.size));
}
/** What is looked for in what stands under the name, by whom ever. */
export function under(sites: readonly Looked[], k: string): Looked[] { return everyone(sites).flatMap(({ parts }) => parts.get(k) ?? []); }
/** What is looked for in the elements of any of the lists that are in there. */
export function inLists(sites: readonly Looked[]): Looked[] {
  const all = new Set(sites), out: Looked[] = [];
  for (const l of all) { for (const x of [...l.also, ...l.parts.values(), ...(l.each ? [l.each] : [])]) all.add(x); if (l.each) out.push(l.each); }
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
  /** In all that is read under a name, and in the elements that are read by an index or that a method hands on, where their types say nothing of them.
   *  (What a loop or a pattern of a list reads comes to stand in a variable.) */
  everywhere(): { names: ReadonlyMap<string, readonly Looked[]>; elements: readonly Looked[] } {
    const names = new Map<string, Looked[]>(), elements: Looked[] = [];
    const vague = (n: ts.Node): boolean => (this.checker.getTypeAtLocation(n).flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
    const under = (k: string, l: Looked): void => { const all = names.get(k); if (all) all.push(l); else names.set(k, [l]); };
    const visit = (n: ts.Node): void => {
      if (ts.isPropertyAccessExpression(n)) { if (vague(n)) under(n.name.text, this.of(n)); }
      else if (ts.isElementAccessExpression(n)) { if (vague(n)) { const k = n.argumentExpression; if (ts.isStringLiteralLike(k)) under(k.text, this.of(n)); else elements.push(this.of(n)); } }
      else if (ts.isBindingElement(n)) {
        const k = n.propertyName ?? n.name;
        if (ts.isObjectBindingPattern(n.parent) && !n.dotDotDotToken && vague(n.name) && (ts.isIdentifier(k) || ts.isStringLiteralLike(k))) under(k.text, this.ofVariable(n));
      }
      else if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && EACH.test(n.expression.name.text)) { const p = n.arguments[0] && this.handedEach(n.arguments[0]); if (p && vague(p.name)) elements.push(this.ofVariable(p)); }
      ts.forEachChild(n, visit);
    };
    visit(this.file);
    return { names, elements };
  }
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
  /** The expression gives the value that `l` is about: what is asked of it there? */
  private see(e: ts.Expression, l: Looked): void {
    e = outer(e);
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
        if (ts.isStringLiteralLike(c.other)) note(l, "string", c.how);
        if (ts.isNumericLiteral(c.other)) note(l, "number", c.how);
        if (c.other.kind === K.TrueKeyword || c.other.kind === K.FalseKeyword) note(l, "boolean", c.how);
      }
      const key = inner(up.left);
      // (`"k" in x`: it is not absent)
      if (o === K.InKeyword && up.right === e && ts.isStringLiteralLike(key)) note(part(l, key.text), "absent", ts.isPrefixUnaryExpression(outer(up).parent) ? EQUAL : UNEQUAL);
      if (o === K.EqualsToken && up.right === e && ts.isIdentifier(up.left)) this.given(this.checker.getSymbolAtLocation(up.left)?.valueDeclaration, l);
    } else if ((ts.isPropertyAccessExpression(up) || ts.isElementAccessExpression(up)) && up.expression === e) {
      const k = ts.isPropertyAccessExpression(up) ? up.name.text : ts.isStringLiteralLike(up.argumentExpression) ? up.argumentExpression.text : undefined, by = up.parent;
      if (k === undefined) this.see(up, l.each ??= nothing());
      else if (ts.isCallExpression(by) && by.expression === up && by.arguments.length > 0 && EACH.test(k)) this.givenEach(by.arguments[0]!, l);
      // (a list has a length too)
      else if (k !== "length" && k !== "__proto__") this.see(up, part(l, k));
    } else if (ts.isCallExpression(up) && up.arguments.includes(e)) {
      const i = up.arguments.indexOf(e), of = inner(up.expression);
      if (ts.isPropertyAccessExpression(of) && ts.isIdentifier(of.expression) && of.expression.text === "Array" && of.name.text === "isArray") note(l, "array", EQUAL);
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
  private handedEach(f: ts.Expression): ts.ParameterDeclaration | undefined {
    const e = inner(f), s = ts.isIdentifier(e) ? this.checker.getSymbolAtLocation(e) : undefined, by = s?.valueDeclaration, d = by && ts.isVariableDeclaration(by) && by.initializer ? inner(by.initializer) : by ?? e;
    return makes(d) ? d.parameters[0] : undefined;
  }
  /** The value comes to stand in the variable or the parameter. */
  private given(d: ts.Declaration | undefined, l: Looked): void {
    if (!d || !(ts.isVariableDeclaration(d) || ts.isBindingElement(d) || (ts.isParameter(d) && !d.dotDotDotToken))) return;
    l.also.add(this.known(d, (l) => {
      const { name } = d;
      if (ts.isObjectBindingPattern(name)) for (const x of name.elements) { const k = x.propertyName ?? x.name; if (!x.dotDotDotToken && (ts.isIdentifier(k) || ts.isStringLiteralLike(k))) this.given(x, part(l, k.text)); }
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
