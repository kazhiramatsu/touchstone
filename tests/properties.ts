// What has to hold of every program, whatever it does.    node tests/properties.ts [COUNT] [SEED] [PROGRAMS OF THE IR]
//
// tests/fuzz.ts holds random programs to Node, and sees what one run shows. These hold the checker to itself, over every
// path at once:
//  - Types are never evidence: with `any` for every type each expression can have the same values.
//  - More program never takes a value away: what can stand at an expression can stand there with more statements after it.
//    (Where no calls are told apart: how many are depends on how much there is to tell apart.)
//  - Writing the same thing in another way changes nothing: other names, parentheses, `x["k"]` for `x.k`, `!!t` for `t`,
//    `"a" === x.k` for `x.k === "a"`.
//  - Telling calls apart only takes values away, and the kernel accepts what comes of not doing it as well.
//  - The search and the kernel agree (on random programs of the IR, which reach what no lowering writes): the kernel accepts
//    the certificate exactly where the search has no gap, and no longer when any one value is taken out of it. So it has
//    all that the rules ask for and nothing more, and the two copies of the tables say the same.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { load, mistaken, named } from "../src/check.ts";
import { ANY_NAME, HAS_INSTANCE, NUMBERED, OTHER, TO_PRIMITIVE, TO_STRING_TAG, spell, type Args, type AVal, type Cert, type Instr, type Makes, type Member, type Numeric, type PKind, type Program, type Test, type Ty } from "../src/ir.ts";
import { ask, echo, type Goal } from "../src/kernel.ts";
import { lower, type Meant } from "../src/lower.ts";
import { prove, type Proof } from "../src/prove.ts";
import { answers, covers, leadsToPrototype, namesElement, unspelled } from "../src/tables.ts";
import { Maker, Random } from "./programs.ts";
import "./sparing.ts";

const K = ts.SyntaxKind, dir = mkdtempSync(join(tmpdir(), "touchstone-properties-")), file = join(dir, "program.ts");
let failures = 0;
function fail(what: string, text: string): void {
  if (++failures <= 3) console.log(`\nFAIL  ${what}\n${text}\n`);
}

// ----- programs -----

/** The expressions that the lowering has written, in the order of the text, and what can stand at each; and all nodes. */
interface Answer { seen: ts.Node[]; at: Map<ts.Node, Set<string>>; nodes: ts.Node[]; as: Meant; way: number }
const around = (n: ts.Node): boolean => ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isTypeAssertionExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression(n);
const literal = (n: ts.Node): boolean => ts.isStringLiteralLike(n) || ts.isNumericLiteral(n) || n.kind === K.TrueKeyword || n.kind === K.FalseKeyword;
const isNot = (n: ts.Node): boolean => ts.isPrefixUnaryExpression(n) && n.operator === K.ExclamationToken;

/** What can stand at every expression, or undefined where something has no rule. What other ways to write a program add or
 *  move (parentheses, casts, literals, `!`) is left out of `seen`, types are nowhere. (`as`: how it is translated, which is
 *  how the checker does it where nothing is said.) */
function values(text: string, room = Infinity, as: Meant = {}): Answer | undefined {
  writeFileSync(file, text);
  const { program, source } = load(file);
  if ((source as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length) throw new Error(`it does not parse:\n${text}`);
  const l = lower(program, source, as), proof = prove(l.program, { ...l, room });
  const again = mistaken(l, proof);
  if (again) return values(text, room, { ...as, ...again });
  if (proof.gaps.length || named(l, proof, source).length) return undefined;
  const order = new Map<ts.Node, number>(), seen: ts.Node[] = [], nodes: ts.Node[] = [];
  const walk = (n: ts.Node): void => {
    if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n)) return;
    nodes.push(n);
    if (ts.isFunctionLike(n) || ts.isObjectLiteralExpression(n) || ts.isArrayLiteralExpression(n) || ts.isCallExpression(n)) order.set(n, order.size);
    if (!around(n) && !literal(n) && !isNot(n) && l.valueOf.has(n)) seen.push(n);
    ts.forEachChild(n, walk);
  };
  walk(source);
  // (a function, an object and an array are known by which of them they are in the text: a call makes arrays too. The
  //  library's classes and functions are known by their names, for their numbers depend on when they are first named)
  const fns = new Map<number, ts.Node>(), own = new Set(l.classOf.values());
  for (const [n, f] of l.fnOf) fns.set(f, n);
  const ofClass = (c: number): string => (own.has(c) ? String(c) : l.program.classes[c]!.name);
  const name = (v: AVal): string => (v[0] === "fn" ? `fn ${fns.has(v[1]) ? order.get(fns.get(v[1])!) : l.program.fns[v[1]]!.name}` : v[0] === "cls" ? `cls ${ofClass(v[1])}` : v[0] === "obj" || v[0] === "arr" || v[0] === "nums" ? `${v[0]} ${order.get(madeAt(v[1]))}` : v[0] === "inst" || v[0] === "proto" ? `${v[0]} ${ofClass(v[1])}` : v.join(" ")), madeAt = (s: number): ts.Node => { const { f, n } = proof.madeAt(s); return l.at[f]![n]!; };
  // (in a function that never runs nothing stands anywhere, though the place of a variable from outside it is not empty)
  const runs = (n: ts.Node): boolean => { const f = ts.findAncestor(n.parent, (p) => l.fnOf.has(p) || ts.isPropertyDeclaration(p)); return proof.runs(!f ? 0 : ts.isPropertyDeclaration(f) ? l.program.classes[l.classOf.get(f.parent)!]!.init! : l.fnOf.get(f)!); };
  return { seen, nodes, way: proof.way, as: { meets: l.meets, strangers: l.strangers, puts: l.puts }, at: new Map([...l.valueOf].map(([n, q]) => [n, new Set(runs(n) ? proof.at(q).map((h) => name(h.value)) : [])])) };
}
/** Where `b` lacks a value that `a` has at the same one of the two lists of expressions; with `same`, also the other way
 *  round. (Any text has each in it, and it depends on which came first whether both are told.) */
function lacks(a: Answer, b: Answer, of: "seen" | "nodes", same: boolean): string | undefined {
  if (same && a[of].length !== b[of].length) return `${a[of].length} expressions and ${b[of].length}`;
  for (const [i, n] of a[of].entries()) {
    const without = (x: Set<string>, y: Set<string>): string[] => [...x].filter((v) => !y.has(v) && !y.has(v.replace(/^const (\w+) [^]*$/, "prim $1")));
    const x = a.at.get(n) ?? new Set(), y = b.at.get(b[of][i]!) ?? new Set(), gone = without(x, y), more = same ? without(y, x) : [];
    if (gone.length || more.length) return `\`${n.getText().slice(0, 60)}\`${gone.length ? ` no longer has ${gone.join(", ")}` : ""}${more.length ? ` also has ${more.join(", ")}` : ""}`;
  }
  return undefined;
}

const parse = (text: string): ts.SourceFile => ts.createSourceFile("program.ts", text, ts.ScriptTarget.ES2022, true);
const printed = (f: ts.SourceFile, t: ts.TransformerFactory<ts.SourceFile>): string => ts.createPrinter().printFile(ts.transform(f, [t]).transformed[0]!);
/** The program with `any` for every type. (Of a function that gets its arguments by a spread it still says how many it takes: these are read one by one then, and the
 *  others as any of the list. That is no evidence of what stands there.) */
const erased = (text: string): string => printed(parse(text), (ctx) => (root) => {
  const visit = (n: ts.Node): ts.Node => {
    if (!ts.isTypeNode(n) || ts.isExpressionWithTypeArguments(n)) return ts.visitEachChild(n, visit, ctx);
    let as = n.parent, of: ts.Node = n;
    while (ts.isParenthesizedTypeNode(as)) as = as.parent;
    while (ts.isParenthesizedTypeNode(of)) of = of.type;
    let by: ts.Node = as;
    while (around(by) && around(by.parent)) by = by.parent;
    const call = by.parent;
    if (ts.isFunctionTypeNode(of) && ts.isAsExpression(as) && ts.isCallExpression(call) && call.expression === by && call.arguments.some(ts.isSpreadElement)) return ts.visitEachChild(n, visit, ctx);
    return ctx.factory.createKeywordTypeNode(K.AnyKeyword);
  };
  return ts.visitNode(root, visit) as ts.SourceFile;
});
/** Is it a pattern on the left of an assignment, or a part of one? (Parentheses may stand there around a name only.) */
function inPattern(n: ts.Node): boolean {
  const p = n.parent;
  if (p === undefined) return false;
  if (ts.isBinaryExpression(p) && p.left === n) return p.operatorToken.kind === K.EqualsToken;
  return (ts.isForOfStatement(p) && p.initializer === n) || ((ts.isArrayLiteralExpression(p) || ts.isObjectLiteralExpression(p) || ts.isSpreadElement(p) || (ts.isPropertyAssignment(p) && p.initializer === n)) && inPattern(p));
}
/** The program written in another way that means the same. */
function rewritten(text: string, r: Random): string {
  const other = text.replace(/\b([vpgCxekh])(\d+)\b/g, "$1_$2");
  return printed(parse(other), (ctx) => (root) => {
    const f = ctx.factory;
    const visit = (o: ts.Node): ts.Node => {
      if (ts.isTypeNode(o) && !ts.isExpressionWithTypeArguments(o)) return o;
      let n = ts.visitEachChild(o, visit, ctx);
      const p = o.parent, chain = ts.isOptionalChain(o) && (p as { expression?: ts.Node }).expression === o;
      if (ts.isPropertyAccessExpression(n) && ts.isPropertyAccessExpression(o) && !ts.isOptionalChain(o) && ts.isIdentifier(o.name) && !/^(console|Array|Object|Reflect)$/.test(o.expression.getText()) && r.chance(0.3)) n = f.createElementAccessExpression(n.expression, f.createStringLiteral(o.name.text));
      if (ts.isBinaryExpression(n) && (n.operatorToken.kind === K.EqualsEqualsEqualsToken || n.operatorToken.kind === K.ExclamationEqualsEqualsToken) && ts.isStringLiteral(n.right) && r.chance(0.5)) n = f.createBinaryExpression(n.right, n.operatorToken, n.left);
      const isTest = (ts.isIfStatement(p ?? root) || ts.isWhileStatement(p ?? root)) && (p as ts.IfStatement).expression === o;
      if (isTest && r.chance(0.4)) return f.createPrefixUnaryExpression(K.ExclamationToken, f.createPrefixUnaryExpression(K.ExclamationToken, f.createParenthesizedExpression(n as ts.Expression)));
      // (around what has a value of its own: not a name in a declaration, a property's name, `{ 0: x }` too, a library's,
      //  `super` or a directive)
      const plain = ts.isExpression(o) && !(inPattern(o) && (ts.isArrayLiteralExpression(o) || ts.isObjectLiteralExpression(o) || ts.isBinaryExpression(o))) && !ts.isSpreadElement(o) && !ts.isOmittedExpression(o) && o.kind !== K.SuperKeyword && !chain && !ts.isExpressionWithTypeArguments(o) && !ts.isStringLiteral(o) &&
        !(p !== undefined && "name" in p && p.name === o) &&
        !ts.isPrivateIdentifier(o) && !(ts.isIdentifier(o) && (!/_\d+$/.test(o.text) || ts.isPropertyAccessExpression(p) && p.name === o || "name" in p && p.name === o || ts.isExpressionWithTypeArguments(p)));
      return plain && r.chance(0.15) ? f.createParenthesizedExpression(n as ts.Expression) : n;
    };
    return ts.visitNode(root, visit) as ts.SourceFile;
  });
}
const tally = { programs: 0, answered: 0, expressions: 0 };
function ofPrograms(seed: number): void {
  const r = new Random(seed * 7 + 3), text = new Maker(new Random(seed)).program();
  tally.programs++;
  const plain = printed(parse(text), () => (root) => root), all = values(plain);
  // (a program with a gap says nothing of the first and the last; its beginning may still be answered for)
  if (all) {
    tally.answered++;
    tally.expressions += all.seen.length;
    // (one of the two may just have had room to tell its calls apart, and the other not: then none are told apart in either. Nor
    //  where the types say which are, as they do when there was no room for the first way)
    const alike = (it: string, of: "seen" | "nodes"): string | undefined => {
      const b = values(it), held = (x: Answer | undefined, y: Answer | undefined): string | undefined => (x && y ? lacks(x, y, of, true) : "something has no rule"), coarse = (): string | undefined => held(values(plain, 0, { allApart: true }), values(it, 0, { allApart: true }));
      // (whose choices are followed is a matter of what the types leave open: here those of all)
      // (what a type asks is read once more, and how many calls are told apart depends on how much a function does: if the two are alike where
      //  none are, that is all there is to it)
      return !b || (b.way === all.way && b.way !== 2) ? held(all, b) && coarse() : coarse();
    };
    const e = alike(erased(text), "nodes");
    if (e) fail(`seed ${seed}: with \`any\` for every type ${e}`, plain);
    const other = rewritten(text, r), w = alike(other, "seen");
    if (w) fail(`seed ${seed}: written in another way ${w}`, `${plain}\n// ----- and the other way:\n${other}`);
    const lines = text.split("\n"), first = lines.slice(0, 3 + r.below(lines.length - 3)).concat("export {};").join("\n"), more = values(plain, 0, { meets: true }), less = values(first, 0, more?.as ?? { meets: true }), m = !more ? undefined : less ? lacks(less, more, "seen", false) : "something has no rule";
    if (m) fail(`seed ${seed}: with more statements after it ${m}`, `${first}\n// ----- and then:\n${lines.slice(first.split("\n").length - 1).join("\n")}`);
  }
}

// ----- the IR -----

const KEYS = ["k", "m", "toString", "valueOf", "length", "constructor", "0", "__proto__", "prototype", "push", "at", "hasOwnProperty", "-1", "", "\ud800", "\ue000", "none", "\ue0010#p", TO_PRIMITIVE, TO_STRING_TAG, HAS_INSTANCE].map(spell);
const KINDS: PKind[] = ["num", "str", "bool", "big", "sym"], MAKES: Makes[] = ["objects", "objects", "objects", "nothing", "generators", "library", "unknown"];
function ir(r: Random): { program: Program; places: number } {
  const classes = r.below(4), fns = 1 + r.below(6), per = 5, places = fns * per + 4;
  // (functions and classes stand inside of each other as in a text: what a function makes is never around it)
  const around = Array.from({ length: fns }, (_, f) => (f === 0 ? -1 : r.below(f))), of = Array.from({ length: classes }, () => r.below(fns));
  const inside = (f: number): number[] => around.flatMap((a, g) => (a === f ? [g] : []));
  const home = Array.from({ length: places }, (_, q) => (q < fns * per && r.chance(0.9) ? Math.floor(q / per) : r.below(fns))), modules = home.flatMap((f, q) => (f === 0 ? [q] : []));
  if (!modules.length) { home[0] = 0; modules.push(0); }
  const types: Ty[] = [
    ["any"], ["undef"], ["null"], ["never"], ["object"],
    ["prim", "num"], ["prim", "str"], ["prim", "bool"], ["lit", "num", "1"], ["lit", "str", "k"],
    ["arr", 5], ["tuple", [5, 6], null], ["tuple", [5], 6],
    ["obj", [["k", false, 5], ["m", true, 6]], null], ["obj", [], 5],
    ["union", [5, 1]], r.chance(0.3) ? ["fn", 0, [5], null, 6] : ["fn", 0, [5], null, 6, Array.from({ length: 1 + r.below(3) }, () => r.pick(modules))], ["inter", [13, 14]],
    ...(classes ? Array.from({ length: classes }, (_, c): Ty => ["cls", [c]]) : []),
    ["like", [[true, "bits", 6, 0], [true, "whole"]]], ["like", [[r.chance(0.5), "least", 1]]],
  ];
  const program: Program = { fns: [], classes: [], hint: r.chance(0.7) ? [r.pick(modules)] : [], out: r.pick(modules), kept: r.pick(modules), given: r.pick(modules), home, shapes: [[], [r.pick(KEYS)], [r.pick(KEYS), r.pick(KEYS)]], types };
  for (let c = 0; c < classes; c++) {
    const own = inside(of[c]!), maybe = (): number | null => (own.length && r.chance(0.6) ? r.pick(own) : null);
    program.classes.push({ name: `C${c}`, parent: c > 0 && r.chance(0.6) ? r.below(c) : null, once: r.chance(0.6), outside: r.chance(0.3), born: r.chance(0.3) ? [r.pick(KEYS)] : [], ...(r.chance(0.3) ? { statics: [r.pick(KEYS)] } : {}), ...(r.chance(0.2) ? { library: true as const } : {}),
      members: own.length ? [...new Set(Array.from({ length: r.below(4) }, () => r.pick(KEYS)))].map((k): Member => (r.chance(0.6) ? [k, "method", r.pick(own)] : [k, "accessor", maybe(), maybe()])) : [], init: maybe(), ctor: maybe() });
  }
  for (let f = 0; f < fns; f++) {
    const made = inside(f), evaluated = of.flatMap((g, c) => (g === f ? [c] : []));
    // (a function's places are its own for the most part, and now and then any)
    const q = (): number => (r.chance(0.75) ? f * per + r.below(per) : r.below(places)), qs = (): number[] => Array.from({ length: r.below(3) }, q), k = (): string => r.pick(KEYS);
    // (what a call hands over as an array, and where the rest of it goes, has to be one that the program makes)
    const list = f * per + r.below(per), given = (): Args => (r.chance(0.2) ? [qs(), list] : [qs()]), bag = f * per + r.below(per), small = (): number => r.below(3);
    const numeric = (): Numeric => { const mask = 1 + r.below(7); return r.chance(0.2) ? ["whole"] : r.chance(0.5) ? ["least", r.below(4) - 1] : ["bits", mask, mask & r.below(8)]; };
    const test = (): Test => r.pick<() => Test>([() => ["value", ...numeric()], () => ["number", k(), ...numeric()], () => ["inst", q()], () => ["has", k()], () => ["tag", k(), q()], () => ["same", q()], () => ["there", q()], () => ["arr"], () => ["truthy"], () => ["unsaid", k()], () => ["isa", r.below(types.length)], () => ["born", r.pick(KEYS)], () => ["body", r.below(fns)], () => ["typeof", r.pick(["undefined", "object", "number", "string", "boolean", "bigint", "symbol", "function"])], () => ["prop", k(), r.pick([["truthy"], ["arr"], ["typeof", r.pick(["undefined", "object", "number", "string", "boolean", "bigint", "symbol", "function"])], ["inst", q()]])]])();
    const text = (kind: PKind): string => (kind === "num" ? r.pick(["0", "1", "5", "2.5", "NaN"]) : kind === "bool" ? r.pick(["true", "false"]) : kind === "str" ? k() : kind === "big" ? r.pick(["0", "1", "-1"]) : "s");
    const make = (): Instr => r.pick<() => Instr>([
      () => ["prim", q(), r.pick(KINDS)], () => { const kind = r.pick(KINDS); return ["const", q(), kind, text(kind)]; }, () => ["undef", q()], () => ["null", q()], () => ["op", q(), qs(), r.chance(0.5)],
      ...made.flatMap((g) => [(): Instr => ["fn", q(), g], (): Instr => ["fn", q(), g]]), () => ["obj", q()], () => ["obj", q(), 1 + r.below(2)], () => ["arr", q()], () => ["outside", q()], () => ["typed", q(), r.below(types.length)], () => ["lib", q(), qs()],
      ...evaluated.flatMap((c) => [(): Instr => ["cls", q(), c, program.classes[c]!.parent === null ? null : q()], (): Instr => ["cls", q(), c, null]]),
      ...(classes ? [(): Instr => ["new", q(), q(), ...given()], (): Instr => ["new", q(), q(), ...given()], (): Instr => ["super", q(), r.below(classes), ...given()], (): Instr => ["home", q(), r.below(classes)], (): Instr => ["home", q(), r.below(classes)]] : []),
      () => ["getSuper", q(), q(), q(), k()], () => ["callSuper", q(), q(), q(), k(), ...given()], () => ["relink", q(), q()], () => ["relink", q(), q()], () => ["protoOf", q(), q()], () => ["target", q(), q()],
      () => ["accessor", q(), q(), r.chance(0.3) ? null : k(), r.chance(0.5)], () => ["accessor", q(), q(), r.chance(0.3) ? null : k(), r.chance(0.5), true], () => ["delete", q(), r.chance(0.3) ? null : k()],
      () => ["bitwise", q(), q(), q(), r.pick(["or", "and", "xor"])], () => ["bitwise", q(), q(), q(), r.pick(["or", "and", "xor"])], () => ["update", q(), q(), k(), q(), r.pick(["or", "and", "xor"])],
      () => ["copy", q(), q()], () => ["copy", q(), q()], () => ["copy", q(), q()], () => ["assume", q(), q(), test(), r.chance(0.5)], () => ["assume", q(), q(), test(), r.chance(0.5)],
      () => ["get", q(), q(), k()], () => ["get", q(), q(), k()], () => ["set", q(), k(), q()], () => ["set", q(), k(), q()], () => ["define", q(), k(), q()], () => ["own", q(), q(), k()], () => ["getter", q(), k(), q()], () => ["setter", q(), k(), q()], () => ["index", q(), q(), q()], () => ["setIndex", q(), q(), q()], () => ["setIndex", q(), q(), q(), false, r.chance(0.7) ? [k()] : [k(), k()]], () => ["defineIndex", q(), q(), q()], () => ["accessorIndex", q(), q(), q(), r.chance(0.5)], () => ["accessorIndex", q(), q(), q(), r.chance(0.5)], () => ["elem", q(), q()], () => ["putElem", q(), q()], () => ["putNamed", q(), q()], () => ["values", q(), q()],
      () => ["spread", list, q(), small(), small()], () => ["assign", bag, q(), r.chance(0.5) ? [k()] : []], () => ["assign", r.chance(0.8) ? bag : q(), q(), []],
      () => ["coerce", q()], () => ["call", q(), q(), q(), ...given()], () => ["call", q(), q(), q(), ...given()], () => ["callm", q(), q(), k(), ...given()], () => ["callm", q(), q(), k(), ...given()], () => ["throw", q()], () => ["catch", q()],
    ])();
    // (in half of the programs there is code that nobody knows, with what stands at `out`: what the module does from there on is
    //  taken for its doing)
    const all = program.out, out: Instr[] = f === 0 && r.chance(0.5) ? [["outside", all], ...made.map((g): Instr => (r.chance(0.6) ? ["fn", all, g] : ["copy", all, q()])), ["call", all, all, all, [all]], ...Array.from({ length: r.below(4) }, make)] : [];
    program.fns.push({ name: `f${f}`, self: q(), params: Array.from({ length: r.below(3) }, q), rest: r.chance(0.3) ? list : null, ret: q(), makes: r.pick(MAKES), ...(r.chance(0.3) ? { born: [r.pick(KEYS)] } : {}), code: [["arr", list], ["obj", bag], ...Array.from({ length: 3 + r.below(9) }, make), ...out] });
  }
  return { program, places };
}
/** The certificate without one of its values: what it was, and the rest. (A literal is not missed at a place that has any
 *  primitive of its kind, nor at one index of an array or under one name of an object what may stand at any. Nor does the
 *  kernel miss what is kept as somebody's `prototype` where it is read by a text that was made: the rules take it that no
 *  program makes that text. One that goes through the names of an object may, and the search has the value for it.) */
function* without(c: Cert): Generator<[string, Cert]> {
  const cut = (xs: number[], i: number): number[] => xs.filter((_, j) => j !== i), is = (i: number): string => c.vals[i]!.join(" "), of = (s: number): number[] => c.sets[s]!;
  /** With one more set, which only one entry has: that without the value. */
  const less = (s: number, i: number, entry: (set: number) => Partial<Cert>): Cert => ({ ...c, sets: [...c.sets, cut(of(s), i)], ...entry(c.sets.length) });
  const spare = (vs: number[], i: number): boolean => { const v = c.vals[vs[i]!]!; return (v[0] === "const" || answers(v) !== undefined) && vs.some((j, n) => { const w = c.vals[j]!; return n !== i && w[0] === "prim" && w[1] === v[1] && covers(w, v); }); };
  const kept = new Set(c.field.flatMap(([, k, s]) => (leadsToPrototype(k) ? of(s) : [])));
  for (const [n, [x, q, s]] of c.place.entries()) for (const i of of(s).keys()) if (!spare(of(s), i) && !kept.has(of(s)[i]!)) yield [`${is(of(s)[i]!)} at ${q} in context ${x}`, less(s, i, (t) => ({ place: c.place.with(n, [x, q, t]) }))];
  // (an object has under a number's name what it may have under any, or under any number's, and under each but those that are listed what
  //  it may have under the others; under some names not even that)
  const anywhere = (o: number, k = ""): number[] => unspelled(c.vals[o]!, k) ? [] : [c.elems.find(([v]) => v === o)?.[1], c.vals[o]![0] !== "arr" && namesElement(k) && k !== NUMBERED ? c.field.find(([v, l]) => v === o && l === NUMBERED)?.[2] : undefined,
    k !== OTHER && c.apart.some(([v, ks]) => v === o && !ks.includes(k)) ? c.field.find(([v, l]) => v === o && l === OTHER)?.[2] : undefined].flatMap((s) => (s === undefined ? [] : of(s)));
  for (const [n, [o, k, s]] of c.field.entries()) for (const [i, v] of of(s).entries()) if (!spare(of(s), i) && !anywhere(o, k).includes(v) && !spare([...anywhere(o, k), v], anywhere(o, k).length)) yield [`${is(v)} in .${k} of ${is(o)}`, less(s, i, (t) => ({ field: c.field.with(n, [o, k, t]) }))];
  for (const [n, [o, s]] of c.anys.entries()) for (const i of of(s).keys()) if (!spare(of(s), i) && !kept.has(of(s)[i]!)) yield [`${is(of(s)[i]!)} under any name of ${is(o)}`, less(s, i, (t) => ({ anys: c.anys.with(n, [o, t]) }))];
  for (const [n, [o, s]] of c.elems.entries()) for (const i of of(s).keys()) if (!spare(of(s), i)) yield [`${is(of(s)[i]!)} in ${is(o)}`, less(s, i, (t) => ({ elems: c.elems.with(n, [o, t]) }))];
  // (and under a name what it may have under any)
  const under = (list: "getters" | "setters", o: number, k: string): number[] => c[list].flatMap(([v, l, s]) => (v === o && l !== k && (l === ANY_NAME || l === NUMBERED && namesElement(k)) ? of(s) : []));
  for (const list of ["getters", "setters"] as const) for (const [n, [o, k, s]] of c[list].entries()) for (const [i, v] of of(s).entries()) if (!under(list, o, k).includes(v)) yield [`${is(of(s)[i]!)} of the ${list} .${k} of ${is(o)}`, less(s, i, (t) => ({ [list]: c[list].with(n, [o, k, t]) }))];
  for (const list of ["links", "finds"] as const) for (const [n, [o, s]] of c[list].entries()) for (const i of of(s).keys()) yield [`${is(of(s)[i]!)} among the ${list} of ${is(o)}`, less(s, i, (t) => ({ [list]: c[list].with(n, [o, t]) }))];
  for (const i of of(c.thrown).keys()) if (!spare(of(c.thrown), i)) yield [`thrown ${is(of(c.thrown)[i]!)}`, less(c.thrown, i, (thrown) => ({ thrown }))];
  for (const i of of(c.coerced).keys()) yield [`coerced ${is(of(c.coerced)[i]!)}`, less(c.coerced, i, (coerced) => ({ coerced }))];
  // (which context a call enters is the certificate's choice, and without a word it is the one that code from outside enters: as good where that has the same)
  const made = new Map(c.site.map(([x, n, s]) => [s, `made at ${c.ctxs[x]![0]} ${n}`])), has = (y: number): string => c.place.filter(([x]) => x === y).map(([, q, s]) => `${q}: ${of(s).map((i) => { const v = c.vals[i]!; return (v[0] === "obj" || v[0] === "arr" ? [v[0], made.get(v[1]), ...v.slice(2)] : v).join(" "); }).sort().join()}`).sort().join("; ");
  const asOuter = ([, , f, e, , y]: Cert["enter"][number]): boolean => { const to = c.outer.find((o) => o[0] === f && o[1] === e)?.[2]; return to !== undefined && has(to) === has(y); };
  for (const [n, e] of c.enter.entries()) if (!asOuter(e)) yield [`the context of the call ${e.join(" ")}`, { ...c, enter: c.enter.toSpliced(n, 1) }];
  for (const [n, [f, e]] of c.outer.entries()) yield [`the context in which code from outside enters ${f}, made in ${e}`, { ...c, outer: c.outer.toSpliced(n, 1) }];
  for (const [n, [q, xs]] of c.evals.entries()) for (const i of xs.keys()) yield [`that context ${xs[i]} evaluates class ${q}`, { ...c, evals: c.evals.with(n, [q, cut(xs, i)]) }];
}
const kernel = { programs: 0, accepted: 0, coarse: 0, taken: 0 };
function ofTheIr(seed: number, r = new Random(seed * 13 + 5), { program, places } = ir(r)): void {
  const proof = prove(program), text = (): string => JSON.stringify(program);
  kernel.programs++;
  const sorted = (x: unknown): string => JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
  if (sorted(echo(program)) !== sorted(program)) fail(`seed ${seed}: the kernel reads another program`, text());
  const goals: Goal[] = Array.from({ length: places }, (_, q) => [q, r.below(program.types.length)]), v = ask(program, goals, proof.certFor(goals));
  const gaps = new Set(proof.gaps.map((g) => `${g.f}:${g.n}`)), unknown = v.refused.find(([f, n]) => !gaps.has(`${f}:${n}`));
  if (v.accepted !== (gaps.size === 0) || unknown) { fail(`seed ${seed}: the search has ${gaps.size} gaps, the kernel ${v.accepted ? "accepts" : `refuses ${JSON.stringify(v.refused)}`}${unknown ? `, of which the search knows nothing of ${unknown.join(":")}` : ""}`, text()); return; }
  // (with no room for more, the search tells nothing apart)
  const coarse = prove(program, { room: 0 }), answers = coarse.gaps.length === 0;
  // (one name may stand for what several instructions make: where an instruction makes an object and an instance of a class with many of them, both
  //  have the name of the class's. So it is named by each of them, and one is enough)
  const names = (of: Proof): ((q: number) => string[][]) => {
    const by = new Map<number, string[]>();
    for (const [x, n, s] of of.cert.site) by.set(s, [...(by.get(s) ?? []), `${of.cert.ctxs[x]![0]} ${n}`]);
    return (q) => of.at(q).map(({ value: x }) => (x[0] === "fn" || x[0] === "inst" ? [`${x[0]} ${x[1]}`] : x[0] === "obj" || x[0] === "arr" ? by.get(x[1])!.map((at) => `${x[0]} ${at}`) : [x.join(" ")]));
  }, told = names(proof), untold = names(coarse);
  for (let q = 0; q < places; q++) {
    const all = new Set(untold(q).flat()), more = told(q).find((xs) => !xs.some((x) => all.has(x) || all.has(x.replace(/^const (\w+) [^]*$/, "prim $1"))));
    if (more) { fail(`seed ${seed}: only with calls told apart place ${q} has ${more.join(", ")}`, text()); break; }
  }
  if (answers !== ask(program, [], coarse.cert).accepted || (answers && gaps.size > 0)) fail(`seed ${seed}: with no calls told apart the search has ${coarse.gaps.length} gaps, with them ${gaps.size}, and the kernel ${answers ? "refuses" : "accepts"}`, text());
  if (answers) kernel.coarse++;
  if (!v.accepted) return;
  kernel.accepted++;
  for (const [j, [q, tid]] of goals.entries()) {
    const right = proof.at(q).every(({ id }) => proof.satisfies(id, tid));
    if (v.proved[j] !== right) fail(`seed ${seed}: the goal ${JSON.stringify(goals[j])} is ${v.proved[j] ? "proved" : "open"} with ${proof.at(q).map((h) => h.value.join(" ")).join(", ")}`, text());
  }
  const all = [...without(proof.cert)], tries = Math.min(all.length, 12);
  for (let i = 0; i < tries; i++) {
    const [what, less] = all.splice(r.below(all.length), 1)[0]!;
    kernel.taken++;
    if (ask(program, [], less).accepted) fail(`seed ${seed}: the kernel does not need ${what}`, text());
  }
}

const count = Number(process.argv[2] ?? 100), begin = Number(process.argv[3] ?? 1), small = Number(process.argv[4] ?? 2 * count);
try {
  for (let seed = begin; seed < begin + count; seed++) ofPrograms(seed);
  // (a constant that is put where a number like it is already is still there by itself: hardly any random program does so)
  const code: Instr[] = [["const", 0, "num", "3"], ["prim", 1, "num"], ["bitwise", 2, 0, 1, "and"], ["const", 2, "num", "1"]];
  ofTheIr(0, undefined, { program: { fns: [{ name: "f0", self: 0, params: [], rest: null, ret: 0, makes: "nothing", code }], classes: [], home: [0, 0, 0, 0], hint: [3], out: 3, kept: 3, given: 3, shapes: [[]], types: [["prim", "num"], ["prim", "str"]] }, places: 3 });
  for (let seed = begin; seed < begin + small; seed++) ofTheIr(seed);
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${tally.programs} programs, ${tally.answered} answered for, ${tally.expressions} expressions: without their types, with less after them, written in another way`);
console.log(`${kernel.programs} programs of the IR, ${kernel.accepted} accepted by the search and the kernel (${kernel.coarse} with no calls told apart); ${kernel.taken} values taken out of their certificates, each of them missed`);
if (failures) console.log(`${failures} failures`);
process.exitCode = failures ? 1 : 0;
