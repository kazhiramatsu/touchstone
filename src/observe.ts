// The comparison with Node: the program runs with the value of every expression, parameter and `this` recorded, and each
// has to be among the values the certificate has for its place. So does, at the end, everything that the arrays, objects
// and instances hold that the program made.
//
// What the kernel proves is proved of the type IR. This is the test of the two steps no proof covers: that the lowering
// says what the program says, and that the rules are JavaScript's. The program also runs as it is, and prints the same:
// a recorder that changed it could make the same mistake as the lowering, and neither would show. And it runs as Node
// itself translates it, for which the answer holds only if the two translations do the same.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spell, type AVal, type PKind } from "./ir.ts";
import type { Result } from "./check.ts";
import { describe, position } from "./check.ts";
import { javascript, nodes } from "./translations.ts";

export interface Miss { place: number; seen: string; at: string; where: string }
export interface Observation {
  values: number;
  misses: Miss[];
  /** It did not run at all. */
  failed: string | undefined;
  /** It ran, and an error ended it: what comes after was not seen. */
  ended: string | undefined;
  /** With its values recorded the program printed something else. */
  changed: boolean;
  /** In Node's own translation it did: what is checked is the program as TypeScript translates it. */
  otherwise: boolean;
}

/** The recorder, a module of its own: the program may call its functions and variables what it likes, and may put other
 *  methods on the library's prototypes. `$S(place, value)` records; `$F`, `$C` and `$M` name functions, classes and what
 *  literals and library calls make. */
const RECORDER = `
import { writeFileSync } from "node:fs";
import process from "node:process";
const call = Function.prototype.call, bound = (f) => call.bind(f);
const getOf = bound(WeakMap.prototype.get), setOf = bound(WeakMap.prototype.set), hasOf = bound(WeakMap.prototype.has);
const fns = new WeakMap(), classes = new WeakMap(), protos = new WeakMap(), made = new WeakMap();
const proto = Object.getPrototypeOf, own = Object.getOwnPropertyDescriptor, define = Object.defineProperty;
const isArray = Array.isArray, json = JSON.stringify, text = String, keys = Object.keys;
const seen = Object.create(null), many = Object.create(null), file = process.argv[2];
const kept = [], known = new WeakSet(), knownTo = bound(WeakSet.prototype.has), know = bound(WeakSet.prototype.add);
function keep(v) { if (kept.length < 20000 && !knownTo(known, v)) { know(known, v); kept[kept.length] = v; } }
function name(v) {
  if (v === undefined || v === null) return ["undef"];
  switch (typeof v) {
    case "number": return ["const", "num", text(v)];
    case "string": return v.length > 100 ? ["prim", "str"] : ["const", "str", v];
    case "boolean": return ["const", "bool", text(v)];
    case "bigint": case "symbol": return ["prim", "other"];
    case "function": return hasOf(classes, v) ? ["cls", getOf(classes, v)] : hasOf(fns, v) ? ["fn", getOf(fns, v)] : ["outside"];
  }
  if (hasOf(made, v)) return getOf(made, v);
  const p = proto(v);
  return p !== null && hasOf(protos, p) ? ["inst", getOf(protos, p)] : ["outside"];
}
export function $S(q, v) {
  let d = name(v);
  if (d[0] === "inst") keep(v);
  if (d[0] === "const") {                    // (of a place that takes a thousand different numbers the kind is enough)
    const k = q + d[1], n = many[k] ?? 0;
    if (n > 1000) d = ["prim", d[1]]; else many[k] = n + 1;
  }
  seen[q + " " + json(d)] = 1;
  return v;
}
export function $F(f, v, name) { setOf(fns, v, f); if (name !== undefined && v.name === "") define(v, "name", { value: name, configurable: true }); return v; }
export function $C(c, v, ms) { setOf(classes, v, c); setOf(protos, v.prototype, c); for (let i = 0; i < ms.length; i++) setOf(fns, own(v.prototype, ms[i][0]).value, ms[i][1]); }
export function $M(kind, f, n, v, ms) {
  if (v !== null && typeof v === "object" && !hasOf(made, v) && (kind === "obj" || isArray(v))) { setOf(made, v, [kind, f, n]); keep(v); }
  // (of two members of one name the later is there)
  if (ms) for (let i = ms.length - 1; i >= 0; i--) { const m = own(v, ms[i][0]).value; if (typeof m === "function" && !hasOf(fns, m)) setOf(fns, m, ms[i][1]); }
  return v;
}
/** What the things that were made hold when the program ends: \`[holder, key or null, value]\`. */
function contents() {
  const out = Object.create(null);
  for (let i = 0; i < kept.length; i++) {
    const o = kept[i], d = name(o), ks = keys(o);
    for (let j = 0; j < ks.length && j < 300; j++) {
      const p = own(o, ks[j]);
      if (p !== undefined && "value" in p) out[json([d, d[0] === "arr" ? null : ks[j], name(p.value)])] = 1;
    }
  }
  return keys(out);
}
process.on("exit", () => writeFileSync(file, json([keys(seen), contents()])));
`;
const PRELUDE = `import { $S, $F, $C, $M } from "./recorder.mjs";\n`;

function instrument(r: Result): string {
  const { valueOf, fnOf, classOf, madeBy, places, program } = r.lowered;
  const K = ts.SyntaxKind;
  const transform: ts.TransformerFactory<ts.SourceFile> = (ctx) => (file) => {
    const f = ctx.factory;
    const num = (n: number): ts.Expression => f.createNumericLiteral(n);
    const run = (name: string, ...args: ts.Expression[]): ts.Expression => f.createCallExpression(f.createIdentifier(name), undefined, args);
    const pairs = (ms: [string, number][]): ts.Expression => f.createArrayLiteralExpression(ms.map(([k, g]) => f.createArrayLiteralExpression([f.createStringLiteral(k), num(g)])));
    const through = (p: ts.Node): p is ts.ParenthesizedExpression | ts.AsExpression | ts.NonNullExpression | ts.SatisfiesExpression | ts.TypeAssertion =>
      ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isNonNullExpression(p) || ts.isSatisfiesExpression(p) || ts.isTypeAssertionExpression(p);
    /** May the expression stand inside a call without changing what the program does? */
    const wraps = (o: ts.Expression): boolean => {
      const p = o.parent;
      if (through(p)) return wraps(p);
      // `a.b()`, `a[b]()` and `(a.b)()` hand a over as `this`
      if (ts.isCallExpression(p) && p.expression === o) { let c = o; while (through(c)) c = c.expression; if (ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c)) return false; }
      if (ts.isBinaryExpression(p) && p.left === o && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) return false;
      if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken)) return false;
      if (ts.isExpressionStatement(p) && ts.isStringLiteral(o)) return false;                  // a directive
      if (ts.isExpressionStatement(p) && ts.isCallExpression(o) && o.expression.kind === K.SuperKeyword) return false;      // (TypeScript has to know it, see `statements`)
      if (ts.isOptionalChain(o) && (p as { expression?: ts.Node }).expression === o && ts.isOptionalChain(p)) return false;
      return true;
    };
    const inferred = (o: ts.Node): string | undefined => {
      const p = o.parent;
      if ((ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) || ts.isParameter(p)) && p.initializer === o && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) return p.name.text;
      if (ts.isBinaryExpression(p) && p.operatorToken.kind === K.EqualsToken && p.right === o && ts.isIdentifier(p.left)) return p.left.text;
      return undefined;
    };
    const nameOf = (n: ts.PropertyName): string | undefined => (ts.isComputedPropertyName(n) ? (ts.isStringLiteralLike(n.expression) ? n.expression.text : undefined) : ts.isNumericLiteral(n) ? String(Number(n.text)) : n.text);
    const methods = (c: number): [string, number][] => program.classes[c]!.methods;
    /** At the start of a function: what it was given. */
    const entry = (o: ts.FunctionLikeDeclaration, fn: number): ts.Statement[] => {
      // (the copies of a constructor share their text: the first one's places stand for them all)
      const g = program.fns[fn]!, out: ts.Expression[] = [];
      if (!ts.isArrowFunction(o)) out.push(run("$S", num(g.self), f.createThis()));
      o.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this")).forEach((p, j) => {
        if (ts.isIdentifier(p.name) && !p.dotDotDotToken) out.push(run("$S", num(g.params[j]!), f.createIdentifier(p.name.text)));
      });
      return out.map((e) => f.createExpressionStatement(e));
    };
    /** Functions and classes a list of statements declares get their names where the list begins, or after the class.
     *  `block`: the statements that share its scope (the clauses of a `switch` are one block). `entry` goes to the
     *  start, or after a derived constructor's `super(...)`: there is no `this` before it, and TypeScript stores the
     *  parameter properties there only when nothing stands in front. */
    const statements = (ss: readonly ts.Statement[], block = ss, entry: ts.Statement[] = []): ts.Statement[] => {
      const first: ts.Statement[] = [], rest: ts.Statement[] = [];
      const c = ss[0]?.parent.parent, derived = c && ts.isConstructorDeclaration(c) && c.parent.heritageClauses?.some((h) => h.token === K.ExtendsKeyword);
      const made = derived ? ss.find((s) => ts.isExpressionStatement(s) && ts.isCallExpression(s.expression) && s.expression.expression.kind === K.SuperKeyword) : undefined;
      if (!derived) rest.push(...entry);
      for (const s of block) {
        const fn = fnOf.get(s)?.[0];
        if (ts.isFunctionDeclaration(s) && s.name && fn !== undefined) first.push(f.createExpressionStatement(run("$F", num(fn), f.createIdentifier(s.name.text))));
      }
      for (const s of ss) {
        const v = ts.visitNode(s, visit) as ts.Statement;
        rest.push(v);
        if (s === made) rest.push(...entry);
        const c = classOf.get(s);
        if (ts.isClassDeclaration(s) && s.name && c !== undefined) rest.push(f.createExpressionStatement(run("$C", num(c), f.createIdentifier(s.name.text), pairs(methods(c)))));
      }
      return [...first, ...rest];
    };
    const visit = (o: ts.Node): ts.Node => {
      if (ts.isTypeNode(o) && !ts.isExpressionWithTypeArguments(o) || ts.isIndexSignatureDeclaration(o)) return o;
      if (ts.isBlock(o)) {
        const g = o.parent && ts.isFunctionLike(o.parent) ? fnOf.get(o.parent)?.[0] : undefined;
        return f.updateBlock(o, statements(o.statements, o.statements, g !== undefined ? entry(o.parent as ts.FunctionLikeDeclaration, g) : []));
      }
      if (ts.isCaseOrDefaultClause(o)) {
        const ss = statements(o.statements, o.parent.clauses.flatMap((c) => [...c.statements]));
        return ts.isCaseClause(o) ? f.updateCaseClause(o, ts.visitNode(o.expression, visit) as ts.Expression, ss) : f.updateDefaultClause(o, ss);
      }
      if (ts.isArrowFunction(o) && !ts.isBlock(o.body) && fnOf.has(o)) {      // `(x) => e` becomes `(x) => { ...; return e; }`
        const body = f.createBlock([...entry(o, fnOf.get(o)![0]!), f.createReturnStatement(ts.visitNode(o.body, visit) as ts.Expression)]);
        return named(o, f.updateArrowFunction(o, o.modifiers, o.typeParameters, ts.visitNodes(o.parameters, visit) as ts.NodeArray<ts.ParameterDeclaration>, o.type, o.equalsGreaterThanToken, body));
      }
      const n = ts.visitEachChild(o, visit, ctx);
      if (ts.isFunctionExpression(o) || ts.isArrowFunction(o)) return named(o, n as ts.Expression);
      if (!ts.isExpression(o)) return n;
      let e = n as ts.Expression;
      if (!wraps(o)) return e;
      const m = madeBy.get(o)?.[0];
      if (m) e = run("$M", f.createStringLiteral(ts.isObjectLiteralExpression(o) ? "obj" : "arr"), num(m[0]), num(m[1]), e,
        ...(ts.isObjectLiteralExpression(o) ? [pairs(o.properties.flatMap((p): [string, number][] => { const g = fnOf.get(p)?.[0], k = p.name && nameOf(p.name); return ts.isMethodDeclaration(p) && g !== undefined && k !== undefined ? [[k, g]] : []; }))] : []));
      const q = valueOf.get(o)?.[0];
      return q === undefined ? e : run("$S", num(q), e);
    };
    const named = (o: ts.Expression, e: ts.Expression): ts.Expression => {
      const g = fnOf.get(o)?.[0], name = inferred(o);
      return g === undefined ? e : run("$F", num(g), e, ...(name === undefined ? [] : [f.createStringLiteral(name)]));
    };
    return f.updateSourceFile(file, statements(file.statements));
  };
  void places;
  const out = ts.transform(r.file, [transform]);
  const text = ts.createPrinter().printFile(out.transformed[0]!);
  return PRELUDE + javascript(text).replace(/^#!.*/, "");       // (a `#!` is one only on the first line)
}

/** The program as it is, the program that records, and the recorder it imports. */
export const texts = (r: Result): { plain: string; recorded: string; recorder: string } => ({ plain: javascript(r.file.text), recorded: instrument(r), recorder: RECORDER });

/** The places that stand for one place of the source (a constructor has a copy for every class that runs it), and the
 *  values' names with the copies' functions and instructions taken for the first copy's. */
function copies(r: Result): { places: Map<number, number[]>; value: (v: AVal) => AVal } {
  const { valueOf, fnOf, madeBy, program } = r.lowered, places = new Map<number, number[]>(), fn = new Map<number, number>(), site = new Map<string, AVal>();
  for (const qs of valueOf.values()) if (qs.length > 1) places.set(qs[0]!, qs);
  for (const fs of fnOf.values()) if (fs.length > 1) {
    const all = fs.map((f) => program.fns[f]!), first = all[0]!;
    places.set(first.self, all.map((f) => f.self));
    first.params.forEach((q, j) => places.set(q, all.map((f) => f.params[j]!)));
    for (const f of fs) fn.set(f, fs[0]!);
  }
  for (const ms of madeBy.values()) for (const m of ms) site.set(`${m[0]} ${m[1]}`, ["obj", ...ms[0]!]);
  return { places, value: (v) => {
    if (v[0] === "fn") return ["fn", fn.get(v[1]) ?? v[1]];
    if (v[0] === "obj" || v[0] === "arr") { const s = site.get(`${v[1]} ${v[2]}`); return s ? [v[0], s[1] as number, s[2] as number] : v; }
    return v;
  } };
}

/** A recorded value, its text spelled as the certificate has it. */
const told = (v: AVal): AVal => (v[0] === "const" ? ["const", v[1], spell(v[2])] : v);

/** Is the value one that the certificate names at the place? */
function named(v: AVal, at: AVal[]): boolean {
  const same = (a: AVal): boolean => a.length === v.length && a.every((x, i) => x === v[i]);
  if (v[0] === "const") return at.some((a) => same(a) || (a[0] === "prim" && a[1] === v[1]));
  if (v[0] === "prim") return at.some((a) => (a[0] === "prim" || a[0] === "const") && a[1] === (v[1] as PKind));
  return at.some(same);
}

export function observe(r: Result, timeout = 20_000): Observation {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-"));
  try {
    const file = join(dir, "program.mjs"), record = join(dir, "seen.json");
    const { plain: text, recorded, recorder } = texts(r);
    writeFileSync(join(dir, "recorder.mjs"), recorder);
    writeFileSync(file, recorded);
    writeFileSync(join(dir, "plain.mjs"), text);
    const run = (...args: string[]): ReturnType<typeof spawnSync> => spawnSync(process.execPath, ["--no-warnings", ...args], { encoding: "utf8", timeout, maxBuffer: 1 << 30 });
    const p = run(file, record);
    const error = String(p.stderr ?? "").split("\n").find((l) => /^(Uncaught )?\w*Error\b|^Thrown/.test(l)) ?? `exit status ${p.status}`;
    if (!existsSync(record)) return { values: 0, misses: [], failed: error, ended: undefined, changed: false, otherwise: false };
    const plain = run(join(dir, "plain.mjs"), record), own = nodes(r.file.text, "strip") ?? nodes(r.file.text, "transform");
    if (own !== undefined) writeFileSync(join(dir, "own.mjs"), own);
    const self = own === undefined ? plain : run(join(dir, "own.mjs"), record);
    const [stood, held] = JSON.parse(readFileSync(record, "utf8")) as [string[], string[]];
    const seen = stood.map((s): [number, AVal] => { const i = s.indexOf(" "); return [Number(s.slice(0, i)), told(JSON.parse(s.slice(i + 1)) as AVal)]; });
    const { cert } = r.proof, { places: same, value } = copies(r);
    const misses = seen.filter(([q, v]) => !named(value(v), (same.get(q) ?? [q]).flatMap((c) => cert.place[c]!.map((i) => value(cert.vals[i]!))))).map(([q, v]): Miss => {
      const pl = r.lowered.places[q]!;
      return { place: q, seen: describe(v, r.lowered), at: position(pl.node), where: pl.kind === "value" ? `\`${pl.node.getText(r.file).replace(/\s+/g, " ").slice(0, 60)}\`` : `${pl.kind} \`${pl.name}\`` };
    });
    // what is in the things it made
    const inside = new Map<string, AVal[]>();
    const put = (holder: AVal, key: string | null, vs: number[]): void => { const k = JSON.stringify([value(holder), key]), a = inside.get(k) ?? []; a.push(...vs.map((i) => value(cert.vals[i]!))); inside.set(k, a); };
    for (const [h, k, vs] of cert.field) put(cert.vals[h]!, k, vs);
    for (const [h, vs] of cert.elems) put(cert.vals[h]!, null, vs);
    for (const s of held) {
      const [h, k, v] = JSON.parse(s) as [AVal, string | null, AVal], holder = value(h), x = value(told(v));
      if (!named(x, inside.get(JSON.stringify([holder, k === null ? null : spell(k)])) ?? [])) misses.push({ place: -1, seen: describe(x, r.lowered), at: h[0] === "inst" ? "-" : describe(h, r.lowered).replace(/.* at /, ""), where: k === null ? `an element of ${describe(h, r.lowered)}` : `\`.${k}\` of ${describe(h, r.lowered)}` });
    }
    return { values: seen.length + held.length, misses, failed: undefined, ended: p.status === 0 ? undefined : error, changed: plain.stdout !== p.stdout || plain.status !== p.status, otherwise: plain.stdout !== self.stdout || plain.status !== self.status };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
