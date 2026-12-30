// Between which numbers an index lies. One function is gone through as it runs, with what is known of its whole numbers at each place: how much
// larger than another one, or than a list is long, each of them may be (`x <= y + c`). From that `xs[mid]` in a binary search is there, `xs[j]` where j
// goes down to i, `xs[i % xs.length]`, and so on. What src/lower.ts finds by the shape of a test it finds without this.
//
// Nothing is known here of what the program does to a list elsewhere. A fact on a length holds for as long as nobody makes the list shorter: with
// each index come the places that its facts are from (`why`), and whoever asks has to see to it that nothing between those and the index does so. That a
// list becomes longer takes nothing away, and so nothing is ever said of how long it is at most.
import ts from "typescript";
import { isAround } from "./around.ts";

const K = ts.SyntaxKind;

/** A list: what it is called by, and the variables that say which one that is, and the properties that it stands in (`.k`). */
export interface List { key: string; on: readonly string[] }
export interface Host {
  /** The variable that stands there, if this function alone assigns it. */
  variable(e: ts.Identifier): string | undefined;
  /** Those of them that hold numbers, by their types. (That they do is asked of whoever asks: `why`.) */
  counts(e: ts.Identifier): boolean;
  list(e: ts.Expression): List | undefined;
  /** Is it a whole number that is not below 0 whenever the function is called? */
  startsAsIndex(p: ts.ParameterDeclaration): boolean;
  /** `Math.floor` */
  library(e: ts.Expression): string | undefined;
  /** What it always is: `const LAST = 5`. */
  constant(e: ts.Expression): number | undefined;
  /** Is a method of that name what the library has made it? */
  kept(method: string): boolean;
}
/** Where a fact is from: `xs.length`, a call of a method of a list, a list that is written out, a loop that it has been carried around (true: from there on
 *  nothing may make the list shorter). And what has to be what it is taken for: a variable that has to hold a number, a list whose length does (false). */
export type Why = ReadonlyMap<ts.Node, boolean>;
/** What an index is known to be: one of the list's own (`read`), or that or the next one (`write`). */
export interface Known { read?: Why; write?: Why }

/** No list has more elements than that, if none of them is missing: V8 has no room for more in one. */
const LONGEST = 2 ** 30;
/** (more than that nobody counts: past 2^53 one more is no other number) */
const FAR = 2 ** 40;
const NOTHING: Why = new Map();
/** (a itself if there is nothing more in b) */
const both = (a: Why, b: Why): Why => {
  let out: Map<ts.Node, boolean> | undefined;
  if (!a.size) return b;
  for (const [n, rests] of b) if (rests ? !a.get(n) : !a.has(n)) (out ??= new Map(a)).set(n, rests);
  return out ?? a;
};
const from = (n: ts.Node): Why => new Map([[n, true]]);
const rests = (why: Why): ts.Node[] => [...why].flatMap(([n, rests]) => (rests ? [n] : []));
/** For what holds of the numbers themselves, whatever becomes of the list. */
const asItWas = (why: Why): Why => (rests(why).length ? new Map([...why.keys()].map((n) => [n, false])) : why);

/** `x <= y + c`, for the x and the y that it stands under. */
interface Fact { c: number; why: Why }
/** A whole number, or one that is whole unless it is infinite or no number at all: which of them a comparison leaves out that has come out true. */
interface Kind { is: "whole" | "rounded"; why: Why }
/** `at + off` */
interface Term { at: string; off: number; why: Why; needs?: ts.Identifier }

/** Is that from places nearer to where it is asked for, or from fewer of them? */
const later = (a: Why, b: Why): boolean => { const [p, q] = [a, b].map((w) => Math.min(...rests(w).map((n) => n.pos))) as [number, number]; return p > q || p === q && a.size < b.size; };

const ZERO = "0";
const isLength = (at: string): boolean => at.startsWith("#");

class State {
  /** (whatever follows from two of them is among them. None says of a length what it is at most) */
  facts = new Map<string, Map<string, Fact>>();
  kinds = new Map<string, Kind>();

  copy(): State {
    const s = new State();
    for (const [x, ys] of this.facts) s.facts.set(x, new Map(ys));
    s.kinds = new Map(this.kinds);
    return s;
  }
  /** How much larger x may be than y. */
  fact(x: string, y: string): Fact | undefined {
    if (x === y) return { c: 0, why: NOTHING };
    const ys = this.facts.get(x), f = ys?.get(y);
    if (!isLength(y)) return f;
    // (no list is shorter than 0)
    const g = x === ZERO ? { c: 0, why: NOTHING } : ys?.get(ZERO);
    return f && (!g || f.c <= g.c) ? f : g;
  }
  private put(x: string, y: string, f: Fact): void {
    if (x === y || isLength(x) || Math.abs(f.c) > FAR) return;
    const old = this.facts.get(x)?.get(y);
    if (old && (old.c < f.c || old.c === f.c && !later(f.why, old.why))) return;
    const ys = this.facts.get(x);
    if (ys) ys.set(y, f); else this.facts.set(x, new Map([[y, f]]));
  }
  add(x: string, y: string, f: Fact): void {
    if (x === y || isLength(x)) return;
    const above: [string, Fact][] = [[y, f]], below: [string, Fact][] = [[x, f]];
    for (const [z, g] of this.facts.get(y) ?? []) if (z !== x) above.push([z, { c: f.c + g.c, why: both(f.why, g.why) }]);
    for (const [z, zs] of this.facts) { const g = z === y ? undefined : zs.get(x); if (g) below.push([z, { c: g.c + f.c, why: both(g.why, f.why) }]); }
    for (const [z, g] of below) this.put(z, y, g);
    for (const [z, g] of above) this.put(x, z, g);
    for (const [a, g] of below) if (a !== x) for (const [b, h] of above) if (b !== y) this.put(a, b, { c: g.c + h.c - f.c, why: both(g.why, h.why) });
  }
  forget(x: string): void {
    this.facts.delete(x);
    for (const [z, ys] of this.facts) if (ys.delete(x) && !ys.size) this.facts.delete(z);
    this.kinds.delete(x);
  }
  /** x is another one from now on: larger than it was by k. */
  shift(x: string, k: number): void {
    const ys = this.facts.get(x);
    if (ys) this.facts.set(x, new Map([...ys].map(([y, f]) => [y, { c: f.c + k, why: f.why }])));
    for (const [z, ys] of this.facts) { const f = z === x ? undefined : ys.get(x); if (f) ys.set(x, { c: f.c - k, why: f.why }); }
  }
  join(o: State | undefined): State {
    if (!o) return this;
    const s = new State();
    for (const x of new Set([...this.facts.keys(), ...o.facts.keys()])) {
      const out = new Map<string, Fact>();
      for (const y of new Set([...this.facts.get(x)?.keys() ?? [], ...o.facts.get(x)?.keys() ?? []])) { const f = this.fact(x, y), g = o.fact(x, y); if (f && g) out.set(y, { c: Math.max(f.c, g.c), why: both(f.why, g.why) }); }
      if (out.size) s.facts.set(x, out);
    }
    for (const [x, k] of this.kinds) { const l = o.kinds.get(x); if (l) s.kinds.set(x, { is: k.is === l.is ? k.is : "rounded", why: both(k.why, l.why) }); }
    return s;
  }
}
const joined = (a: State | undefined, b: State | undefined): State | undefined => (a ? a.join(b) : b);

/** (a function with more variables than that is not gone through) */
const MANY = 40;
/** (after so many rounds what is not so yet is given up) */
const ROUNDS = 8;
/** (and after so many statements all of it is) */
const LONG = 20_000;
const GIVEN_UP = new Error("too much for the ranges");

const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; };
const isFunction = (n: ts.Node): boolean => ts.isFunctionLike(n);
const assigns = (op: ts.SyntaxKind): boolean => op >= K.FirstAssignment && op <= K.LastAssignment;
/** What takes something out of a list, or may leave it another length. */
const SHORTER: ReadonlySet<string> = new Set(["pop", "shift", "splice"]);
/** Whatever stands in these is worked out once, one after the other. */
const IN_ORDER: ReadonlySet<ts.SyntaxKind> = new Set([K.PropertyAccessExpression, K.ElementAccessExpression, K.CallExpression, K.NewExpression, K.ArrayLiteralExpression, K.TemplateExpression, K.TemplateSpan, K.TypeOfExpression,
  K.VoidExpression, K.AwaitExpression, K.SpreadElement, K.ParenthesizedExpression, K.AsExpression, K.NonNullExpression, K.SatisfiesExpression, K.TypeAssertionExpression, K.PrefixUnaryExpression, K.DeleteExpression,
  K.ObjectLiteralExpression, K.PropertyAssignment, K.SpreadAssignment, K.ComputedPropertyName]);

/** Does nothing but read? (A list that is asked how long it is may be longer then, once what stands behind that has been worked out.) */
const isPlain = (e: ts.Expression): boolean => {
  e = bare(e);
  return ts.isIdentifier(e) || ts.isLiteralExpression(e) || e.kind === K.ThisKeyword || ts.isPropertyAccessExpression(e) && isPlain(e.expression) || ts.isPrefixUnaryExpression(e) && e.operator !== K.PlusPlusToken && e.operator !== K.MinusMinusToken && isPlain(e.operand)
    || ts.isBinaryExpression(e) && [K.PlusToken, K.MinusToken, K.AsteriskToken, K.SlashToken, K.PercentToken].includes(e.operatorToken.kind) && isPlain(e.left) && isPlain(e.right);
};

interface Way { label: readonly string[]; loop: boolean; out: State | undefined; again: State | undefined }

/** What each index in the function (`of`: that, or a module) is known to be: by `xs[i]`. And by `xs.length` what is given to that. */
export function ranges(of: ts.Node, host: Host): ReadonlyMap<ts.Expression, Known> {
  const known = new Map<ts.Expression, Known>();
  try { new Ranges(host, known).run(of); } catch (e) { if (e !== GIVEN_UP) throw e; return new Map(); }
  return known;
}

/** Where nothing may make a list shorter, if what is known of an index that stands there is from these: from the first of them to the index, all of it. */
export function span(at: ts.Node, why: Why): readonly ts.Node[] {
  const all = [...rests(why), at], first = Math.min(...all.map((n) => n.pos)), last = Math.max(...all.map((n) => n.end));
  let of = at;
  while (of.pos > first || of.end < last || ts.isExpression(of)) of = of.parent;
  const list = ts.isBlock(of) || ts.isSourceFile(of) || ts.isCaseOrDefaultClause(of) || ts.isModuleBlock(of) ? of.statements : undefined;
  return list?.some((s) => s.pos <= first) && !why.get(of) ? list.filter((s) => s.end > first && s.pos < last) : [of];
}

class Ranges {
  private readonly host: Host;
  private readonly known: Map<ts.Expression, Known>;
  /** (none: nothing gets there) */
  private s: State | undefined = new State();
  private temps = 0;
  private gone = 0;
  private readonly ways: Way[] = [];
  /** What is assigned, in the order in which it stands: variables, and those that say which list something is. */
  private readonly moved: { n: ts.Node; what: string }[] = [];
  private readonly lists = new Map<string, List>();
  /** `a - b`, by what stands for it. */
  private readonly apart = new Map<string, readonly [Term, Term]>();
  constructor(host: Host, known: Map<ts.Expression, Known>) { this.host = host; this.known = known; }

  run(of: ts.Node): void {
    const seen = new Set<string>(), target = (n: ts.Node, at: ts.Node): void => {
      if (ts.isIdentifier(n)) { const v = this.host.variable(n); if (v !== undefined) { this.moved.push({ n: at, what: v }); if (this.host.counts(n)) seen.add(v); } }
      else if (ts.isExpression(n) && isAround(n)) target(n.expression, at);
      else if (ts.isBinaryExpression(n)) target(n.left, at);
      else if (ts.isArrayBindingPattern(n) || ts.isObjectBindingPattern(n) || ts.isArrayLiteralExpression(n) || ts.isObjectLiteralExpression(n)) n.forEachChild((c) => target(c, at));
      else if (ts.isBindingElement(n) || ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) target(ts.isPropertyAssignment(n) ? n.initializer : n.name, at);
      else if (ts.isSpreadElement(n) || ts.isSpreadAssignment(n)) target(n.expression, at);
    };
    const walk = (n: ts.Node): void => {
      if (ts.isVariableDeclaration(n) || ts.isParameter(n)) target(n.name, n);
      else if (ts.isBinaryExpression(n) && assigns(n.operatorToken.kind)) target(n.left, n);
      else if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken)) target(n.operand, n);
      else if ((ts.isForInStatement(n) || ts.isForOfStatement(n)) && ts.isExpression(n.initializer)) target(n.initializer, n);
      if (n !== of && isFunction(n)) return;
      if (n.kind === K.WithStatement) throw GIVEN_UP;
      ts.forEachChild(n, walk);
    };
    ts.forEachChild(of, walk);
    if (seen.size > MANY) throw GIVEN_UP;
    if (isFunction(of)) for (const p of (of as ts.SignatureDeclaration).parameters) {
      const v = ts.isIdentifier(p.name) && this.host.startsAsIndex(p) ? this.host.variable(p.name) : undefined;
      if (v !== undefined) { this.s!.kinds.set(v, { is: "whole", why: NOTHING }); this.below(this.number(0), this.standing(v), 0); }
    }
    const body = ts.isSourceFile(of) ? of : (of as ts.FunctionLikeDeclaration).body ?? (ts.isPropertyDeclaration(of) ? of.initializer : undefined);
    if (!body) return;
    if (ts.isSourceFile(body)) this.all(body.statements);
    else if (ts.isBlock(body)) this.all(body.statements);
    else this.value(body as ts.Expression);
  }

  // ----- what is known of a value -----

  private kind(t: Term): Kind | undefined { return t.at === ZERO ? { is: "whole", why: NOTHING } : isLength(t.at) ? { is: "whole", why: asItWas(t.why) } : this.s!.kinds.get(t.at); }
  private isWhole(t: Term): boolean { return this.kind(t)?.is === "whole"; }
  /** How much larger a may be than b. */
  private over(a: Term, b: Term): Fact | undefined {
    const f = this.s!.fact(a.at, b.at);
    return f && { c: f.c + a.off - b.off, why: both(both(a.why, b.why), f.why) };
  }
  /** a <= b + c, from now on. */
  private below(a: Term, b: Term, c: number, why: Why = NOTHING): void {
    const all = both(both(a.why, b.why), why), needs = [a.needs, b.needs].filter((n) => n !== undefined);
    this.s!.add(a.at, b.at, { c: b.off + c - a.off, why: needs.length ? both(all, new Map(needs.map((n) => [n, false]))) : all });
  }
  /** (what it has to be for that comes along with whatever is said of it) */
  private standing(v: string): Term { return { at: v, off: 0, why: this.s!.kinds.get(v)?.why ?? NOTHING }; }
  private number(k: number): Term { return { at: ZERO, off: k, why: NOTHING }; }
  private temp(is?: Kind): Term {
    const t = { at: `$${this.temps++}`, off: 0, why: is?.why ?? NOTHING };
    if (is) this.s!.kinds.set(t.at, is);
    return t;
  }
  private dropTemps(): void {
    const s = this.s;
    if (!s) return;
    for (const x of new Set([...s.facts.keys(), ...s.kinds.keys(), ...[...s.facts.values()].flatMap((ys) => [...ys.keys()])])) if (x.startsWith("$")) s.forget(x);
  }
  /** The smallest number that it may be, and the largest. */
  private least(t: Term): Fact | undefined { const f = this.over(this.number(0), t); return f && { c: -f.c, why: f.why }; }
  private most(t: Term): Fact | undefined {
    const f = this.over(t, this.number(0));
    if (f) return f;
    let out: Fact | undefined;
    if (isLength(t.at)) return { c: LONGEST + t.off, why: t.why };
    for (const [y, g] of this.s!.facts.get(t.at) ?? []) if (isLength(y) && (!out || g.c + LONGEST + t.off < out.c)) out = { c: g.c + LONGEST + t.off, why: both(t.why, g.why) };
    return out;
  }
  /** x is what stands there now. */
  private assign(x: string, t: Term | undefined): void {
    const s = this.s!, k = t && this.kind(t);
    if (!t || !k) { s.forget(x); return; }
    if (t.at === x) { if (t.off) s.shift(x, t.off); return; }
    s.forget(x);
    this.same({ at: x, off: 0, why: NOTHING }, t);
    s.kinds.set(x, k);
  }
  private same(x: Term, t: Term): void {
    // (what is below the length of the list now is below the number that says how long it is now)
    if (isLength(t.at)) {
      const under = [...this.s!.facts].flatMap(([z, ys]) => { const f = z === x.at ? undefined : ys.get(t.at); return f ? [[z, f] as const] : []; });
      const was = asItWas(t.why);
      this.below(this.number(0), x, -t.off, was);
      for (const [z, f] of under) this.below({ at: z, off: 0, why: f.why }, x, f.c - t.off, was);
    } else this.below(t, x, 0);
    this.below(x, t, 0);
  }
  /** The value stays what it is, though its variable gets another. */
  private hold(t: Term | undefined): Term | undefined {
    const k = t && this.kind(t);
    if (!t || t.at === ZERO) return t;
    if (!k) return undefined;
    const to = this.temp(k);
    this.same(to, t);
    return to;
  }
  private movedIn(n: ts.Node | undefined): readonly string[] { return n ? this.moved.filter((m) => m.n.pos >= n.pos && m.n.end <= n.end).map((m) => m.what) : []; }
  /** Nothing is known of these any more, nor of a list that one of them says. */
  private lose(what: readonly string[]): void {
    if (!this.s) return;
    for (const w of new Set(what)) {
      this.s.forget(w);
      for (const l of this.lists.values()) if (l.on.includes(w)) this.s.forget(`#${l.key}`);
    }
  }
  /** Is another list called that once these have been worked out? */
  private other(l: string, by: readonly ts.Node[]): boolean { const { on } = this.lists.get(l.slice(1))!; return by.some((n) => this.movedIn(n).some((w) => on.includes(w))); }
  private list(e: ts.Expression): string | undefined {
    const l = this.host.list(e);
    if (!l) return undefined;
    this.lists.set(l.key, l);
    return `#${l.key}`;
  }

  // ----- expressions -----

  /** Works it out, and says what comes of it if that is a number of which something may be known. */
  private value(e: ts.Expression): Term | undefined {
    e = bare(e);
    if (!this.s) return undefined;
    const always = ts.isNumericLiteral(e) ? Number(e.text) : ts.isIdentifier(e) || ts.isPropertyAccessExpression(e) ? this.host.constant(e) : undefined;
    if (always !== undefined) return Number.isInteger(always) && Math.abs(always) < 2 ** 32 ? this.number(always) : undefined;
    if (ts.isIdentifier(e)) {
      const v = this.host.counts(e) ? this.host.variable(e) : undefined;
      return v === undefined ? undefined : { ...this.standing(v), ...(this.s.kinds.has(v) ? {} : { needs: e }) };
    }
    if (ts.isPrefixUnaryExpression(e)) {
      if (e.operator === K.PlusPlusToken || e.operator === K.MinusMinusToken) return this.step(e.operand, e.operator === K.PlusPlusToken ? 1 : -1, true);
      const t = this.value(e.operand);
      if (!t || !this.s || !this.isWhole(t) || e.operator !== K.PlusToken && e.operator !== K.MinusToken) return undefined;
      if (e.operator === K.PlusToken) return t;
      if (t.at === ZERO) return this.number(-t.off);
      const to = this.temp(this.kind(t)), l = this.least(t), m = this.most(t);
      if (l) this.below(to, this.number(-l.c), 0, l.why);
      if (m) this.below(this.number(-m.c), to, 0, m.why);
      return to;
    }
    if (ts.isPostfixUnaryExpression(e)) return this.step(e.operand, e.operator === K.PlusPlusToken ? 1 : -1, false);
    if (ts.isBinaryExpression(e)) return this.binary(e);
    if (ts.isConditionalExpression(e)) return this.either(e);
    if (ts.isElementAccessExpression(e) && !ts.isOptionalChain(e)) { this.index(e); return undefined; }
    if (ts.isPropertyAccessExpression(e) && !ts.isOptionalChain(e)) {
      const l = ts.isIdentifier(e.name) && e.name.text === "length" ? this.list(e.expression) : undefined;
      if (l !== undefined) { this.value(e.expression); return { at: l, off: 0, why: from(e) }; }
    }
    if (ts.isCallExpression(e) && !ts.isOptionalChain(e)) return this.call(e);
    if (isFunction(e)) return undefined;
    this.inside(e);
    return undefined;
  }
  /** What stands in it, of which nothing is said here. */
  private inside(e: ts.Node): void {
    const inOrder = IN_ORDER.has(e.kind) && !ts.isOptionalChain(e), one = (c: ts.Node): void => { if (ts.isExpression(c)) this.value(c); else if (!isFunction(c) && !ts.isClassElement(c) && !ts.isTypeNode(c)) this.inside(c); };
    // (in whatever order)
    if (!inOrder) this.lose(this.movedIn(e));
    ts.forEachChild(e, (c) => { if (inOrder) one(c); else this.maybe(() => one(c)); });
  }
  /** What may be left out: `xs.push(v)` in `o?.f(xs.push(v))`. Behind it nothing is known but what is so either way (and nothing of a variable that is
   *  lost in front of it, whatever is put into that here). */
  private maybe(run: () => void): void { const before = this.s?.copy(); run(); this.s = joined(before, this.s); }
  /** One after the other: what the first has given stays though a later one assigns something. */
  private each(es: readonly ts.Expression[]): (Term | undefined)[] {
    const out: (Term | undefined)[] = [];
    es.forEach((e, i) => { const t = this.value(e); out.push(this.s && t && es.slice(i + 1).some((x) => !isPlain(x)) ? this.hold(t) : t); });
    return out;
  }
  /** `i++` */
  private step(to: ts.Expression, by: number, now: boolean): Term | undefined {
    to = bare(to);
    const v = ts.isIdentifier(to) ? this.host.variable(to) : undefined;
    if (v === undefined) { this.target(to); return undefined; }
    const t = this.standing(v);
    if (!this.host.counts(to as ts.Identifier) || !this.kind(t)) { this.lose([v]); return undefined; }
    this.loseLists(v);
    this.s!.shift(v, by);
    return now ? t : { ...t, off: -by };
  }
  /** Something is put there. */
  private target(to: ts.Expression): void {
    to = bare(to);
    if (ts.isElementAccessExpression(to) && !ts.isOptionalChain(to)) this.index(to);
    else if (ts.isPropertyAccessExpression(to)) {
      this.value(to.expression);
      const l = to.name.text === "length" ? this.list(to.expression) : undefined;
      if (l !== undefined) this.s?.forget(l);
      this.loseLists(`.${to.name.text}`);
    } else if (!ts.isIdentifier(to)) this.inside(to);
  }
  private index(e: ts.ElementAccessExpression): void {
    this.known.delete(e);
    const [, i] = this.each([e.expression, e.argumentExpression]), l = this.s && this.list(e.expression);
    if (l !== undefined && !this.other(l!, [e.argumentExpression])) this.within(e, i, l!);
  }
  private within(e: ts.Expression, i: Term | undefined, l: string): void {
    const k = i && this.kind(i), least = k && this.over(this.number(0), i), most = k && this.over(i, { at: l, off: 0, why: NOTHING });
    if (!k || !least || !most || least.c > 0 || most.c > 0) return;
    const why = both(both(least.why, most.why), k.why);
    this.known.set(e, { write: why, ...(most.c < 0 ? { read: why } : {}) });
  }
  private either(e: ts.ConditionalExpression): Term | undefined {
    const [yes, no] = this.test(e.condition), to = `$${this.temps++}`;
    const one = (s: State | undefined, e: ts.Expression): boolean => { this.s = s; const t = this.value(e); if (!this.s) return true; if (!t || !this.kind(t)) return false; this.assign(to, t); return true; };
    const l = one(yes, e.whenTrue), a = this.s, r = one(no, e.whenFalse);
    this.s = joined(a, this.s);
    return l && r && this.s ? this.standing(to) : undefined;
  }

  private binary(e: ts.BinaryExpression): Term | undefined {
    const op = e.operatorToken.kind;
    if (op === K.CommaToken) { this.value(e.left); return this.value(e.right); }
    if (assigns(op)) return this.assignment(e, op);
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) { const [t, f] = this.test(e); this.s = joined(t, f); return undefined; }
    if (op === K.QuestionQuestionToken) { this.value(e.left); this.maybe(() => this.value(e.right)); return undefined; }
    const half = this.halved(e);
    if (half) return half === "nothing" ? undefined : half;
    // (`low + ((high - low) >> 1)`)
    if (op === K.PlusToken) {
      const by = bare(e.left), parts = ts.isIdentifier(by) ? this.halvedOf(e.right) : undefined, sub = parts && bare(parts.of);
      if (parts && sub && ts.isBinaryExpression(sub) && sub.operatorToken.kind === K.MinusToken && ts.isIdentifier(bare(sub.right)) && this.host.variable(by as ts.Identifier) !== undefined
        && this.host.variable(bare(sub.right) as ts.Identifier) === this.host.variable(by as ts.Identifier) && !this.movedIn(e).length) {
        const [a, b] = this.each([by, sub.left]);
        return this.s && a && b ? this.middle(a, b, parts.by, true, parts.how) : undefined;
      }
    }
    const [l, r] = this.each([e.left, e.right]);
    return this.s ? this.worked(op, l, r) : undefined;
  }
  /** What comes of two numbers. */
  private worked(op: ts.SyntaxKind, l: Term | undefined, r: Term | undefined): Term | undefined {
    const k = l && this.kind(l), m = r && this.kind(r), why = both(k?.why ?? NOTHING, m?.why ?? NOTHING);
    if (op === K.BarToken || op === K.AmpersandToken || op === K.GreaterThanGreaterThanToken || op === K.GreaterThanGreaterThanGreaterThanToken || op === K.LessThanLessThanToken || op === K.CaretToken) {
      // (one of them is a number: so the other is, or this throws)
      if (!k && !m) return undefined;
      const to = this.temp({ is: "whole", why }), low = r && r.at === ZERO ? r.off : undefined;
      if (op === K.GreaterThanGreaterThanGreaterThanToken) this.below(this.number(0), to, 0);
      else if (op === K.AmpersandToken) for (const t of [l, r]) {
        const at = t && this.isWhole(t) ? this.least(t) : undefined, up = at && this.most(t!);
        if (at && at.c >= 0 && up && up.c < 2 ** 31) { const why = both(at.why, up.why); this.below(this.number(0), to, 0, why); this.below(to, t!, 0, why); }
      }
      // (`x | 0` and `x >> 0` leave a whole number of 32 bits as it is)
      else if (l && low === 0 && (op === K.BarToken || op === K.GreaterThanGreaterThanToken) && this.isWhole(l)) { const a = this.least(l), b = this.most(l); if (a && b && a.c >= -(2 ** 31) && b.c < 2 ** 31) { const why = both(a.why, b.why); this.below(l, to, 0, why); this.below(to, l, 0, why); } }
      return to;
    }
    // (`n + 1`, if n is a number: how much larger it is than n is known of any)
    if (l?.needs && !k && r?.at === ZERO && (op === K.PlusToken || op === K.MinusToken)) return { ...l, off: l.off + (op === K.PlusToken ? r.off : -r.off) };
    if (!l || !r || !k || !m) return undefined;
    const whole = k.is === "whole" && m.is === "whole";
    if (op === K.PlusToken || op === K.MinusToken) {
      const minus = op === K.MinusToken;
      if (r.at === ZERO) return { ...l, off: l.off + (minus ? -r.off : r.off) };
      if (l.at === ZERO && !minus) return { ...r, off: r.off + l.off };
      if (m.is !== "whole") return undefined;
      const lr = this.least(r), mr = this.most(r), ll = this.least(l), ml = this.most(l), far = [lr, mr, ll, ml].some((f) => !f || Math.abs(f.c) > FAR), to = this.temp({ is: whole && !far ? "whole" : "rounded", why });
      const add = (a: Term, b: Term, f: Fact | undefined, by: number): void => { if (f) this.below(a, b, by * f.c, f.why); };
      if (minus) {
        add(to, l, lr, -1); add(l, to, mr, 1);
        // (how much larger the one is than the other)
        if (whole) { add(to, this.number(0), this.over(l, r), 1); add(this.number(0), to, this.over(r, l), 1); if (!far) this.apart.set(to.at, [l, r]); }
      } else { add(to, l, mr, 1); add(l, to, lr, -1); if (whole) { add(to, r, ml, 1); add(r, to, ll, -1); } }
      return to;
    }
    if (op === K.AsteriskToken && whole) {
      const lr = this.least(r), mr = this.most(r), ll = this.least(l), ml = this.most(l), at = [lr, mr, ll, ml];
      const far = at.some((f) => !f) || Math.max(Math.abs(ll!.c), Math.abs(ml!.c)) * Math.max(Math.abs(lr!.c), Math.abs(mr!.c)) > 2 ** 53, to = this.temp({ is: far ? "rounded" : "whole", why });
      if (ll && lr && ll.c >= 0 && lr.c >= 0) {
        const why = both(ll.why, lr.why);
        this.below(this.number(0), to, 0, why);
        if (lr.c >= 1) this.below(l, to, 0, why);
        if (ll.c >= 1) this.below(r, to, 0, why);
      }
      return to;
    }
    if (op === K.PercentToken && whole) {
      const by = this.least(r), of = this.least(l);
      if (!by || by.c < 1) return undefined;
      const to = this.temp({ is: "whole", why: both(why, by.why) });
      this.below(to, r, -1, by.why);
      if (of && of.c >= 0) { this.below(this.number(0), to, 0, of.why); this.below(to, l, 0, of.why); }
      return to;
    }
    return undefined;
  }
  /** `Math.floor(x / k)`, `x >> n`: x, and by how much. */
  private halvedOf(e: ts.Expression): { of: ts.Expression; by: number; how: "floor" | "trunc" | ">>" | ">>>" } | undefined {
    e = bare(e);
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind, r = bare(e.right), n = ts.isNumericLiteral(r) ? Number(r.text) : undefined;
      if ((op === K.GreaterThanGreaterThanToken || op === K.GreaterThanGreaterThanGreaterThanToken) && n !== undefined && Number.isInteger(n) && n > 0 && n < 31) return { of: e.left, by: 2 ** n, how: op === K.GreaterThanGreaterThanToken ? ">>" : ">>>" };
      const l = bare(e.left);
      if ((op === K.BarToken || op === K.GreaterThanGreaterThanToken) && n === 0 && ts.isBinaryExpression(l) && l.operatorToken.kind === K.SlashToken) { const by = this.divisor(l); return by === undefined ? undefined : { of: l.left, by, how: ">>" }; }
      return undefined;
    }
    if (!ts.isCallExpression(e) || ts.isOptionalChain(e) || e.arguments.length !== 1) return undefined;
    const name = this.host.library(bare(e.expression)), x = bare(e.arguments[0]!);
    if (name !== "Math.floor" && name !== "Math.trunc" || !ts.isBinaryExpression(x) || x.operatorToken.kind !== K.SlashToken) return undefined;
    const by = this.divisor(x);
    return by === undefined ? undefined : { of: x.left, by, how: name === "Math.floor" ? "floor" : "trunc" };
  }
  private divisor(e: ts.BinaryExpression): number | undefined { const r = bare(e.right), n = ts.isNumericLiteral(r) ? Number(r.text) : NaN; return Number.isInteger(n) && n > 0 && n < FAR ? n : undefined; }
  private halved(e: ts.Expression): Term | "nothing" | undefined {
    const parts = this.halvedOf(e);
    if (!parts) return undefined;
    const sum = bare(parts.of);
    if (parts.by === 2 && ts.isBinaryExpression(sum) && sum.operatorToken.kind === K.PlusToken) {
      const [a, b] = this.each([sum.left, sum.right]);
      return this.s && a && b && this.middle(a, b, parts.by, false, parts.how) || "nothing";
    }
    const x = this.value(parts.of), k = x && this.s && this.kind(x);
    if (!this.s || !x || !k || k.is !== "whole") return "nothing";
    const l = this.least(x), m = this.most(x), to = this.temp(k);
    // (one of 32 bits: whatever is larger comes out as another number)
    const fits = parts.how === "floor" || parts.how === "trunc" || l && m && l.c >= -(2 ** 31) && m.c < 2 ** 31;
    if (!l || l.c < 0 || !fits) { if (parts.how === ">>>") this.below(this.number(0), to, 0); return to; }
    const why = both(l.why, m && parts.how !== "floor" && parts.how !== "trunc" ? m.why : NOTHING);
    this.below(this.number(Math.floor(l.c / parts.by)), to, 0, why);
    // (half of what is not 0 is less than that)
    this.below(to, x, l.c >= 1 && parts.by >= 2 ? -1 : 0, why);
    return to;
  }
  /** `Math.floor((a + b) / 2)`, or the same worked out as `a + Math.floor((b - a) / 2)`. */
  private middle(a: Term, b: Term, by: number, apart: boolean, how: "floor" | "trunc" | ">>" | ">>>"): Term | undefined {
    const k = this.kind(a), m = this.kind(b);
    if (by !== 2 || k?.is !== "whole" || m?.is !== "whole") return undefined;
    const la = this.least(a), lb = this.least(b), ma = this.most(a), mb = this.most(b), order = apart ? this.over(a, b) : undefined;
    let why = both(k.why, m.why);
    const to = this.temp({ is: "whole", why }), kept = (...fs: Fact[]): void => { why = fs.reduce((w, f) => both(w, f.why), why); };
    if (how === ">>>" && !apart) this.below(this.number(0), to, 0);
    // (what is cut towards 0, or taken for a number without a sign, is another one below 0)
    if (how === "trunc" || how === ">>>") {
      if (apart ? !order || order.c > 0 : !la || !lb || la.c + lb.c < 0) return to;
      if (apart) kept(order!); else kept(la!, lb!);
    }
    // (and so is what has more than 32 bits, but for `/`)
    if (how === ">>" || how === ">>>") {
      if (!la || !lb || !ma || !mb) return to;
      const [low, high] = apart ? [lb.c - ma.c, mb.c - la.c] : [la.c + lb.c, ma.c + mb.c];
      if (low < -(2 ** 31) || high >= 2 ** 31) return to;
      kept(la, lb, ma, mb);
    }
    for (const [x, y] of [[a, b], [b, a]] as const) {
      const f = this.over(x, y);
      if (f) { this.below(to, y, Math.floor(f.c / 2), both(why, f.why)); this.below(x, to, Math.ceil(f.c / 2), both(why, f.why)); }
    }
    if (la && lb) this.below(this.number(Math.floor((la.c + lb.c) / 2)), to, 0, both(why, both(la.why, lb.why)));
    return to;
  }

  private assignment(e: ts.BinaryExpression, op: ts.SyntaxKind): Term | undefined {
    const to = bare(e.left), v = ts.isIdentifier(to) ? this.host.variable(to) : undefined;
    if (op === K.EqualsToken && ts.isIdentifier(to)) {
      const t = this.value(e.right);
      if (!this.s) return undefined;
      if (v === undefined) return t;
      const kept = t && this.host.counts(to) ? t : undefined;
      this.loseLists(v);
      this.assign(v, kept);
      return this.s.kinds.has(v) ? this.standing(v) : undefined;
    }
    if (op === K.EqualsToken && (ts.isArrayLiteralExpression(to) || ts.isObjectLiteralExpression(to))) { this.value(e.right); this.lose(this.movedIn(e)); this.pattern(to); this.lose(this.movedIn(e)); return undefined; }
    if (op === K.EqualsToken) {
      const l = ts.isPropertyAccessExpression(to) && !ts.isOptionalChain(to) && ts.isIdentifier(to.name) && to.name.text === "length" ? this.list(to.expression) : undefined;
      if (l === undefined || this.other(l, [e.right])) { this.target(to); return this.value(e.right); }
      this.value((to as ts.PropertyAccessExpression).expression);
      const t = this.value(e.right);
      if (!this.s) return undefined;
      this.known.delete(to);
      this.within(to, t, l);
      this.s.forget(l);
      // (what is no whole number throws)
      if (t && this.kind(t) && !isLength(t.at)) this.below(t, { at: l, off: 0, why: from(to) }, 0);
      return t;
    }
    if (op === K.QuestionQuestionEqualsToken || op === K.BarBarEqualsToken || op === K.AmpersandAmpersandEqualsToken) {
      this.target(to);
      this.lose(this.movedIn(e));
      this.maybe(() => this.value(e.right));
      return undefined;
    }
    if (v === undefined) { this.target(to); this.value(e.right); return undefined; }
    const [l, r] = this.each([to, e.right]);
    if (!this.s) return undefined;
    const by = op === K.PlusEqualsToken ? K.PlusToken : op === K.MinusEqualsToken ? K.MinusToken : op === K.AsteriskEqualsToken ? K.AsteriskToken : op === K.PercentEqualsToken ? K.PercentToken : op === K.BarEqualsToken ? K.BarToken
      : op === K.AmpersandEqualsToken ? K.AmpersandToken : op === K.GreaterThanGreaterThanEqualsToken ? K.GreaterThanGreaterThanToken : op === K.GreaterThanGreaterThanGreaterThanEqualsToken ? K.GreaterThanGreaterThanGreaterThanToken : undefined;
    const t = by !== undefined && this.host.counts(to as ts.Identifier) ? this.worked(by, l, r) : undefined;
    this.loseLists(v);
    this.assign(v, t);
    return this.s.kinds.has(v) ? this.standing(v) : undefined;
  }
  private loseLists(v: string): void { for (const l of this.lists.values()) if (l.on.includes(v)) this.s?.forget(`#${l.key}`); }
  /** What a pattern puts something into: the variables are lost already. */
  private pattern(to: ts.Expression): void {
    to = bare(to);
    if (ts.isArrayLiteralExpression(to)) for (const x of to.elements) this.pattern(ts.isSpreadElement(x) ? x.expression : x);
    else if (ts.isObjectLiteralExpression(to)) for (const p of to.properties) { if (p.name && ts.isComputedPropertyName(p.name)) this.value(p.name.expression); if (ts.isPropertyAssignment(p)) this.pattern(p.initializer); else if (ts.isSpreadAssignment(p)) this.pattern(p.expression); else if (ts.isShorthandPropertyAssignment(p) && p.objectAssignmentInitializer) this.maybe(() => this.value(p.objectAssignmentInitializer!)); }
    else if (ts.isBinaryExpression(to) && to.operatorToken.kind === K.EqualsToken) { this.pattern(to.left); this.maybe(() => this.value(to.right)); }
    else if (!ts.isOmittedExpression(to)) this.target(to);
  }

  /** (a whole number that is not above t is not above it either once it is rounded, nor is one below that has not been) */
  private rounded(t: Term, to: Term, name: string): void {
    const isWhole = (z: string): boolean => z === ZERO || isLength(z) || this.s!.kinds.get(z)?.is === "whole", as = (z: string): Term => (z === ZERO || isLength(z) ? { at: z, off: 0, why: NOTHING } : this.standing(z));
    this.below(to, t, name === "Math.floor" ? 0 : 1);
    this.below(t, to, name === "Math.ceil" ? 0 : 1);
    for (const [z, ys] of [...this.s!.facts]) { const f = isWhole(z) ? ys.get(t.at) : undefined; if (f) this.below(as(z), to, f.c - t.off, both(f.why, t.why)); }
    for (const [z, f] of [...this.s!.facts.get(t.at) ?? []]) if (isWhole(z)) this.below(to, as(z), f.c + t.off, both(f.why, t.why));
  }
  private call(e: ts.CallExpression): Term | undefined {
    const half = this.halved(e);
    if (half) return half === "nothing" ? undefined : half;
    const f = bare(e.expression), name = this.host.library(f), args = e.arguments, plain = !args.some(ts.isSpreadElement);
    if (name?.startsWith("Math.") && plain) {
      const x = args.length === 1 ? bare(args[0]!) : undefined, rounds = name === "Math.floor" || name === "Math.trunc";
      // `Math.floor(Math.random() * n)`
      if (x && rounds && ts.isBinaryExpression(x) && x.operatorToken.kind === K.AsteriskToken) {
        const isRandom = (r: ts.Expression): boolean => { r = bare(r); return ts.isCallExpression(r) && !ts.isOptionalChain(r) && !r.arguments.length && this.host.library(bare(r.expression)) === "Math.random"; };
        const n = isRandom(x.left) ? x.right : isRandom(x.right) ? x.left : undefined;
        if (n) {
          const t = this.value(n), k = t && this.s && this.kind(t), l = k && k.is === "whole" ? this.least(t!) : undefined;
          if (!t || !this.s || !k || !l || l.c < 0) return undefined;
          const to = this.temp(k);
          this.below(this.number(0), to, 0, l.why);
          this.below(to, t, l.c >= 1 ? -1 : 0, l.why);
          return to;
        }
      }
      const all = this.each(args);
      if (!this.s) return undefined;
      if (all.length === 1 && (rounds || name === "Math.ceil" || name === "Math.round")) {
        const t = all[0];
        if (t && this.kind(t)) return t;
        const to = this.temp({ is: "rounded", why: NOTHING });
        if (t) this.rounded(t, to, name);
        return to;
      }
      if ((name === "Math.min" || name === "Math.max") && all.length && all.every((t) => t && this.isWhole(t))) {
        const ts_ = all as Term[], low = name === "Math.min", why = ts_.map((t) => this.kind(t)!.why).reduce(both), to = this.temp({ is: "whole", why });
        for (const t of ts_) if (low) this.below(to, t, 0); else this.below(t, to, 0);
        // (and what is below all of them is below the least)
        const others = new Set([ZERO, ...this.s.facts.keys(), ...[...this.s.facts.values()].flatMap((ys) => [...ys.keys()])]);
        for (const x of others) {
          if (x === to.at) continue;
          const o: Term = { at: x, off: 0, why: NOTHING }, fs = ts_.map((t) => (low ? this.over(o, t) : this.over(t, o)));
          if (fs.every((f) => f)) { const c = Math.max(...fs.map((f) => f!.c)), why = fs.map((f) => f!.why).reduce(both); if (low) this.below(o, to, c, why); else this.below(to, o, c, why); }
        }
        return to;
      }
      if (name === "Math.abs" && all.length === 1 && all[0] && this.isWhole(all[0])) { const l = this.least(all[0]); if (l && l.c >= 0) return all[0]; const to = this.temp(this.kind(all[0])); this.below(this.number(0), to, 0); return to; }
      return undefined;
    }
    if (ts.isPropertyAccessExpression(f) && ts.isIdentifier(f.name) && !ts.isOptionalChain(f)) {
      const l = this.list(f.expression), method = f.name.text;
      if (l !== undefined) {
        this.value(f.expression);
        for (const a of args) this.value(ts.isSpreadElement(a) ? a.expression : a);
        if (!this.s || this.other(l, args)) return undefined;
        if (method === "push" || method === "unshift") {
          const more = args.filter((a) => !ts.isSpreadElement(a)).length, here = from(e);
          const it: Term = { at: l, off: 0, why: here };
          if (more) {
            const under = [...this.s.facts].flatMap(([z, ys]) => { const f = ys.get(l); return f ? [[z, f] as const] : []; });
            if (!this.s.facts.get(ZERO)?.has(l)) under.push([ZERO, { c: 0, why: NOTHING }]);
            for (const [z, f] of under) this.below({ at: z, off: 0, why: f.why }, it, f.c - more);
          }
          return it;
        }
        if (SHORTER.has(method)) this.s.forget(l);
        else if (method === "indexOf" || method === "lastIndexOf" || method === "findIndex" || method === "findLastIndex") {
          const to = this.temp({ is: "whole", why: asItWas(from(e)) });
          this.below(this.number(-1), to, 0);
          this.below(to, { at: l, off: 0, why: from(e) }, -1);
          return to;
        }
        return undefined;
      }
    }
    this.inside(e);
    return undefined;
  }

  // ----- conditions -----

  /** a <= b + c. And `x - y <= 5` says it of x and y as well. */
  private compared(a: Term, b: Term, c: number, why: Why): void {
    this.below(a, b, c, why);
    const p = b.at === ZERO ? this.apart.get(a.at) : undefined, q = a.at === ZERO ? this.apart.get(b.at) : undefined;
    if (p) this.below(p[0], p[1], b.off + c - a.off, why);
    if (q) this.below(q[1], q[0], b.off + c - a.off, why);
  }
  /** What is known where it has come out true, and where false. */
  /** What is so where they are the same, and where they are not. */
  private equal(l: Term | undefined, r: Term | undefined, strict: boolean): [is: State | undefined, isNot: State | undefined] {
    const isNot = this.s, is = isNot?.copy();
    if (!isNot || !is || !l || !r) return [is, isNot];
    const kl = this.kind(l), kr = this.kind(r);
    if (kl || kr) {
      this.s = is;
      this.below(l, r, 0); this.below(r, l, 0);
      if (strict) for (const [t, k, m] of [[l, kl, kr], [r, kr, kl]] as const) if (m?.is === "whole" && k?.is !== "whole" && !isLength(t.at) && t.at !== ZERO && !t.off) is.kinds.set(t.at, { is: "whole", why: both(m.why, k?.why ?? NOTHING) });
      this.s = isNot;
    }
    if (kl?.is === "whole" && kr?.is === "whole") for (const [a, b] of [[l, r], [r, l]] as const) { const f = this.over(a, b); if (f && f.c === 0) this.below(a, b, -1, both(both(kl.why, kr.why), f.why)); }
    return [is, isNot];
  }
  private test(e: ts.Expression): [State | undefined, State | undefined] {
    e = bare(e);
    if (!this.s) return [undefined, undefined];
    if (e.kind === K.TrueKeyword) return [this.s, undefined];
    if (e.kind === K.FalseKeyword) return [undefined, this.s];
    if (ts.isPrefixUnaryExpression(e) && e.operator === K.ExclamationToken) { const [t, f] = this.test(e.operand); return [f, t]; }
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      if (op === K.AmpersandAmpersandToken) { const [t, f] = this.test(e.left); this.s = t; const [u, g] = this.test(e.right); return [u, joined(f, g)]; }
      if (op === K.BarBarToken) { const [t, f] = this.test(e.left); this.s = f; const [u, g] = this.test(e.right); return [joined(t, u), g]; }
      if (op === K.CommaToken) { this.value(e.left); return this.test(e.right); }
      const compares = op === K.LessThanToken || op === K.LessThanEqualsToken || op === K.GreaterThanToken || op === K.GreaterThanEqualsToken;
      const same = op === K.EqualsEqualsEqualsToken || op === K.EqualsEqualsToken, other = op === K.ExclamationEqualsEqualsToken || op === K.ExclamationEqualsToken;
      if (compares || same || other) {
        const [l, r] = this.each([e.left, e.right]);
        if (!this.s) return [undefined, undefined];
        if (!compares) { const [is, isNot] = this.equal(l, r, op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken); return same ? [is, isNot] : [isNot, is]; }
        const yes = this.s, no = yes.copy();
        if (!l || !r) return [yes, no];
        const on = (s: State, f: () => void): void => { const was = this.s; this.s = s; f(); this.s = was; };
        const kl = this.kind(l), kr = this.kind(r), rounded = kl !== undefined && kr !== undefined, whole = kl?.is === "whole" && kr?.is === "whole", why = both(kl?.why ?? NOTHING, kr?.why ?? NOTHING);
        // (two that are no numbers are compared as texts)
        const less = op === K.LessThanToken || op === K.LessThanEqualsToken, or = op === K.LessThanEqualsToken || op === K.GreaterThanEqualsToken, [a, b] = less ? [l, r] : [r, l];
        on(yes, () => this.compared(a, b, !or && rounded ? -1 : 0, !or && rounded ? why : NOTHING));
        if (whole) on(no, () => this.compared(b, a, or ? -1 : 0, why));
        return [yes, no];
      }
    }
    if (ts.isCallExpression(e) && !ts.isOptionalChain(e) && e.arguments.length === 1) {
      const name = this.host.library(bare(e.expression)), x = bare(e.arguments[0]!), v = (name === "Number.isInteger" || name === "Number.isSafeInteger") && ts.isIdentifier(x) && this.host.counts(x) ? this.host.variable(x) : undefined;
      if (v !== undefined) { const no = this.s.copy(); this.s.kinds.set(v, { is: "whole", why: NOTHING }); return [this.s, no]; }
    }
    // (a number is true unless it is 0)
    const t = this.value(e);
    if (!this.s) return [undefined, undefined];
    const yes = this.s, no = yes.copy(), k = t && this.kind(t);
    if (t && k?.is === "whole") {
      const zero = this.number(0), over = this.over(zero, t), under = this.over(t, zero);
      if (over && over.c === 0) this.below(zero, t, -1, both(k.why, over.why));
      if (under && under.c === 0) this.below(t, zero, -1, both(k.why, under.why));
      this.s = no; this.below(t, zero, 0, k.why); this.below(zero, t, 0, k.why); this.s = yes;
    }
    return [yes, no];
  }

  // ----- statements -----

  private all(ss: readonly ts.Statement[]): void { for (const s of ss) this.statement(s); }
  private statement(n: ts.Statement, label: readonly string[] = []): void {
    if (!this.s) return;
    if (++this.gone > LONG) throw GIVEN_UP;
    this.run1(n, label);
    this.dropTemps();
  }
  /** `new Array(n)`, `new Array(n).fill(x)`, `Array.from({ length: n }, f)`: n. */
  private sizeOf(e: ts.Expression): ts.Expression | undefined {
    if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.text === "fill" && !ts.isOptionalChain(e) && this.host.kept("fill")) e = bare(e.expression.expression);
    if (!ts.isCallExpression(e) && !ts.isNewExpression(e) || ts.isOptionalChain(e)) return undefined;
    const name = this.host.library(bare(e.expression)), first = e.arguments?.[0] && bare(e.arguments[0]);
    if (!first || ts.isSpreadElement(first)) return undefined;
    if (name === "Array") return e.arguments!.length === 1 ? first : undefined;
    const p = name === "Array.from" && ts.isCallExpression(e) && ts.isObjectLiteralExpression(first) && first.properties.length === 1 ? first.properties[0]! : undefined;
    return p && ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "length" ? p.initializer : p && ts.isShorthandPropertyAssignment(p) && p.name.text === "length" ? p.name : undefined;
  }
  /** Calls nothing but `Math.floor` and its like. */
  private onlyAsks(e: ts.Node): boolean { return !(ts.isCallExpression(e) && !this.host.library(bare(e.expression))?.startsWith("Math.")) && !ts.forEachChild(e, (c) => !this.onlyAsks(c)); }
  private declared(d: ts.VariableDeclaration): void {
    if (!ts.isIdentifier(d.name)) { if (d.initializer) this.value(d.initializer); this.lose(this.movedIn(d)); this.inside(d.name); return; }
    const v = this.host.variable(d.name);
    // (`let i;` in a loop: nothing is known of it in front of the loop)
    if (!d.initializer) return;
    const t = this.value(d.initializer);
    if (v === undefined || !this.s) return;
    this.loseLists(v);
    if (this.host.counts(d.name)) { this.assign(v, t); return; }
    // (what stands in a list that is written out is there)
    const made = bare(d.initializer), l = ts.isArrayLiteralExpression(made) ? this.list(d.name) : undefined, many = l === undefined ? 0 : (made as ts.ArrayLiteralExpression).elements.filter((x) => !ts.isSpreadElement(x)).length;
    if (many) this.below(this.number(0), { at: l!, off: 0, why: from(made) }, -many);
    // (the length that it is given is worked out once more here: `new Array(xs.push(v))` puts something there once)
    const size = this.sizeOf(made), of = size && this.list(d.name), n = of === undefined || this.movedIn(d.initializer).length || !this.onlyAsks(size!) ? undefined : this.value(size!);
    if (n && !isLength(n.at)) this.below(n, { at: of!, off: 0, why: from(made) }, 0);
  }
  private run1(n: ts.Statement, label: readonly string[]): void {
    if (ts.isBlock(n)) { if (label.length) this.way(label, false, () => this.all(n.statements)); else this.all(n.statements); }
    else if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) { this.declared(d); if (!this.s) return; }
    else if (ts.isExpressionStatement(n)) this.value(n.expression);
    else if (ts.isIfStatement(n)) {
      const run = (): void => {
        const [yes, no] = this.test(n.expression);
        this.s = yes; this.statement(n.thenStatement);
        const a = this.s;
        this.s = no; if (n.elseStatement) this.statement(n.elseStatement);
        this.s = joined(a, this.s);
      };
      if (label.length) this.way(label, false, run); else run();
    } else if (ts.isWhileStatement(n)) this.loop(n, label, n.expression, n.statement);
    else if (ts.isDoStatement(n)) this.loop(n, label, n.expression, n.statement, undefined, true);
    else if (ts.isForStatement(n)) {
      if (n.initializer && ts.isVariableDeclarationList(n.initializer)) for (const d of n.initializer.declarations) this.declared(d); else if (n.initializer) this.value(n.initializer);
      this.loop(n, label, n.condition, n.statement, n.incrementor);
    } else if (ts.isForOfStatement(n) || ts.isForInStatement(n)) {
      this.value(n.expression);
      this.loop(n, label, undefined, n.statement, undefined, false, n.initializer);
    } else if (ts.isReturnStatement(n) || ts.isThrowStatement(n)) { if (n.expression) this.value(n.expression); this.s = undefined; }
    else if (ts.isBreakStatement(n) || ts.isContinueStatement(n)) {
      const again = ts.isContinueStatement(n), to = this.ways.findLast((w) => (n.label ? w.label.includes(n.label.text) : w.loop || !again && w.label.includes(SWITCH)));
      this.dropTemps();
      if (to) { if (again) to.again = joined(to.again, this.s); else to.out = joined(to.out, this.s); }
      this.s = undefined;
    } else if (ts.isLabeledStatement(n)) { const inner = n.statement; if (ts.isIterationStatement(inner, false) || ts.isBlock(inner) || ts.isIfStatement(inner) || ts.isSwitchStatement(inner) || ts.isLabeledStatement(inner) || ts.isTryStatement(inner)) this.statement(inner, [...label, n.label.text]); else this.way([...label, n.label.text], false, () => this.statement(inner)); }
    else if (ts.isSwitchStatement(n)) this.way([...label, SWITCH], false, () => {
      const t = this.value(n.expression), at = new Map<ts.CaseOrDefaultClause, State | undefined>(), { clauses } = n.caseBlock, still = clauses.every((c) => !ts.isCaseClause(c) || isPlain(c.expression)) ? t : undefined;
      // (one is asked after the other, until it is that. Nobody gets to `default` who has not been asked all of them)
      for (const c of clauses) if (ts.isCaseClause(c)) {
        const [is, isNot] = this.equal(still, this.value(c.expression), true);
        this.s = is; this.dropTemps(); at.set(c, this.s);
        this.s = isNot;
      }
      this.dropTemps();
      const none = this.s;
      this.s = undefined;
      for (const c of clauses) { this.s = joined(ts.isCaseClause(c) ? at.get(c) : none?.copy(), this.s); this.all(c.statements); }
      if (!clauses.some(ts.isDefaultClause)) this.s = joined(none, this.s);
    });
    else if (ts.isTryStatement(n)) {
      const run = (): void => {
        const moved = this.movedIn(n.tryBlock), before = this.s!.copy();
        this.statement(n.tryBlock);
        const done = this.s;
        this.s = before; this.lose(moved);
        const thrown = this.s.copy();
        if (n.catchClause) { if (n.catchClause.variableDeclaration) this.lose(this.movedIn(n.catchClause.variableDeclaration)); this.statement(n.catchClause.block); } else this.s = undefined;
        this.s = joined(done, this.s);
        if (n.finallyBlock) {
          // (what a `break` or a `return` leaves behind comes here too)
          const goes = this.s !== undefined;
          this.s = thrown; if (n.catchClause) this.lose(this.movedIn(n.catchClause));
          this.statement(n.finallyBlock);
          // (and the ways out of it that have been taken above did not know what is assigned here)
          const again = this.movedIn(n.finallyBlock);
          for (const w of this.ways) for (const s of [w.out, w.again]) if (s && again.length) { const was: State | undefined = this.s; this.s = s; this.lose(again); this.s = was; }
          if (!goes) this.s = undefined;
        }
      };
      if (label.length) this.way(label, false, run); else run();
    } else if (ts.isFunctionDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isEmptyStatement(n)) return;
    else this.inside(n);
  }
  private way(label: readonly string[], loop: boolean, run: () => void): Way {
    const w: Way = { label, loop, out: undefined, again: undefined };
    this.ways.push(w);
    run();
    this.ways.pop();
    if (!loop) { this.dropTemps(); this.s = joined(this.s, w.out); }
    return w;
  }
  private loop(n: ts.Statement, label: readonly string[], test: ts.Expression | undefined, body: ts.Statement, then?: ts.Expression, first = false, each?: ts.ForInitializer): void {
    this.dropTemps();
    if (!this.s) return;
    let head = this.s;
    for (let round = 0; ; round++) {
      let out: State | undefined;
      this.s = head.copy();
      if (each) {
        out = this.s.copy();
        const moved = this.movedIn(each), list = ts.isVariableDeclarationList(each) ? undefined : bare(each);
        this.lose(moved);
        if (list) { if (ts.isIdentifier(list)) { const v = this.host.variable(list); if (v !== undefined) this.lose([v]); } else if (ts.isArrayLiteralExpression(list) || ts.isObjectLiteralExpression(list)) { this.lose(this.movedIn(n)); this.pattern(list); this.lose(moved); } else this.target(list); }
        else for (const d of (each as ts.VariableDeclarationList).declarations) if (!ts.isIdentifier(d.name)) this.inside(d.name);
      } else if (test && !first) { const [yes, no] = this.test(test); this.s = yes; out = no; }
      const w = this.way(label, true, () => this.statement(body));
      this.s = joined(this.s, w.again);
      if (this.s && then) this.value(then);
      if (this.s && test && first) { const [yes, no] = this.test(test); this.s = yes; out = no; }
      this.dropTemps();
      const next = widened(head, this.s, n, round >= ROUNDS);
      if (!next) { this.s = joined(out, w.out); this.dropTemps(); return; }
      head = next;
    }
  }
}
const SWITCH = "\ue001switch";
/** What is so at the start of each round, if that is what was taken for it, or less: none if it was so. (What has been found out in a round before is from
 *  anywhere in the loop. What was so in front of it is from there on, all of the loop with it.) */
function widened(head: State, back: State | undefined, loop: ts.Node, giveUp: boolean): State | undefined {
  if (!back) return undefined;
  const o = new State(), of = from(loop);
  let less = false;
  for (const [x, ys] of head.facts) {
    const out = new Map<string, Fact>();
    for (const y of new Set([...ys.keys(), ...[...back.facts.get(x)?.keys() ?? []].filter(isLength)])) {
      const f = head.fact(x, y), g = back.fact(x, y);
      if (!f) continue;
      if (!g) { less = true; continue; }
      const c = g.c <= f.c ? f.c : giveUp ? undefined : [-1, 0, 1].find((c) => c >= g.c);
      if (c === undefined) { less = true; continue; }
      const why = both(f.why, rests(g.why).length ? both(g.why, of) : g.why);
      if (ys.has(y) && (c !== f.c || why !== f.why)) less = true;
      out.set(y, { c, why });
    }
    if (out.size) o.facts.set(x, out);
  }
  for (const [x, k] of head.kinds) {
    const l = back.kinds.get(x);
    if (!l) { less = true; continue; }
    const why = both(k.why, l.why), is = k.is === l.is ? k.is : "rounded";
    if (is !== k.is || why !== k.why) less = true;
    o.kinds.set(x, { is, why });
  }
  return less ? o : undefined;
}
