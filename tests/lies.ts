// Where does a type say something false at run time, and the checker says nothing?    node tests/lies.ts FILE|DIR...
//
// The comparison with Node (src/observe.ts) asks whether the certificate has every value that stood at a place. A place
// that nobody asks about passes it. This asks the other way round, with nothing of the checker's: the program runs with a
// look at every value whose type, by TypeScript's checker, is a class, and each time the value is no instance of it the
// place has to be among the open goals. What a type asks for and which places there are is written here a second time, on
// purpose: do not take it from src/lower.ts.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSource, load, position, type Result } from "../src/check.ts";

const K = ts.SyntaxKind;
type Kind = "this" | "parameter" | "variable" | "field" | "result" | "claim" | "receiver" | "argument" | "stored";
/** One look: what kind of place, at which node, and what its type lets in. */
interface Look { kind: Kind; node: ts.Node; text: string; others: boolean }
export type Lie = Look & { seen: string };
/** The same without the node, to be kept and looked at with another version of the checker. */
export interface Kept { kind: Kind; pos: number; end: number; syntax: ts.SyntaxKind; text: string; others: boolean; seen: string }

/** What a type lets in, where that is classes and primitives only: an instance of every class in one of `classes`, or a
 *  primitive of one of the kinds. Undefined where it is something else too. (A class is known by its declaration: the
 *  checker may put another symbol in a symbol's place.) */
interface Asked { classes: ts.Declaration[][]; primitives: string[] }
function asked(c: ts.TypeChecker, t: ts.Type, depth = 0): Asked | undefined {
  if (depth > 8) return undefined;
  const F = ts.TypeFlags;
  if (t.flags & (F.Undefined | F.Null | F.Void | F.Never)) return { classes: [], primitives: [] };
  if (t.flags & F.StringLike) return { classes: [], primitives: ["string"] };
  if (t.flags & F.NumberLike) return { classes: [], primitives: ["number"] };
  if (t.flags & F.BooleanLike) return { classes: [], primitives: ["boolean"] };
  if (t.flags & F.BigIntLike) return { classes: [], primitives: ["bigint"] };
  if (t.flags & F.ESSymbolLike) return { classes: [], primitives: ["symbol"] };
  if (t.isUnion()) {
    const ps = t.types.map((u) => asked(c, u, depth + 1));
    return ps.includes(undefined) ? undefined : { classes: ps.flatMap((p) => p!.classes), primitives: ps.flatMap((p) => p!.primitives) };
  }
  if (t.isIntersection()) {        // (an instance of one class of every part that has any)
    const ps = t.types.map((u) => asked(c, u, depth + 1)).filter((p) => p !== undefined && p.classes.length > 0);
    return ps.length === 0 ? undefined : { classes: ps.reduce<ts.Declaration[][]>((all, p) => all.flatMap((a) => p!.classes.map((b) => [...a, ...b])), [[]]), primitives: [] };
  }
  if (t.flags & (F.Instantiable | F.Substitution)) { const b = c.getBaseConstraintOfType(t); return b && b !== t ? asked(c, b, depth + 1) : undefined; }
  // an interface that extends classes asks for what they do
  const of = (t as ts.TypeReference).target ?? t, bases = of.isClassOrInterface() && !of.isClass() ? c.getBaseTypes(of).map((b) => asked(c, b, depth + 1)).filter((p) => p !== undefined && p.classes.length > 0) : [];
  if (bases.length) return { classes: bases.reduce<ts.Declaration[][]>((all, p) => all.flatMap((a) => p!.classes.map((b) => [...a, ...b])), [[]]), primitives: [] };
  const s = t.getSymbol();
  // (the class itself, `typeof A`, has the same symbol: its declared type does not. A function that is only declared can
  //  have the name too, and stand first)
  const d = s?.declarations?.find(ts.isClassLike);
  if (s && d && s.flags & ts.SymbolFlags.Class && !c.getSignaturesOfType(t, ts.SignatureKind.Construct).length) return { classes: [[d]], primitives: [] };
  return undefined;
}

const RECORDER = `
import { writeFileSync } from "node:fs";
const protos = new Map(), lies = new Map(), file = process.argv[2], proto = Object.getPrototypeOf;
const fields = new Map(), made = new Set();
export function $K(n, c, fs) { if (!protos.has(n)) protos.set(n, new Set()); protos.get(n).add(c.prototype); fields.set(c.prototype, fs); }
export function $I(o) { if (made.size < 20000) made.add(o); }
function say(v) {
  if (typeof v === "function") return "a function";
  if (typeof v !== "object") return typeof v;
  const p = proto(v);
  return Array.isArray(v) ? "an array" : p === null || p === Object.prototype ? "an object" : "a " + (p.constructor?.name ?? "?");
}
function is(v, n) { for (let o = typeof v === "object" ? v : null; o !== null; o = proto(o)) if (protos.get(n)?.has(o)) return true; return false; }
export function $L(id, classes, prims, v) {
  if (v === undefined || v === null || prims.includes(typeof v) || classes.some((all) => all.every((n) => is(v, n)))) return v;
  if (!lies.has(id)) lies.set(id, say(v));
  return v;
}
process.on("exit", () => {
  // what every instance has in its fields at the end, by the type that each of its classes gives them
  for (const v of made) for (let o = proto(v); o !== null; o = proto(o)) for (const [k, id, classes, prims] of fields.get(o) ?? []) if (Object.hasOwn(v, k)) $L(id, classes, prims, v[k]);
  writeFileSync(file, JSON.stringify([...lies]));
});
`;

/** The program with a look at every place, and what each look was at. */
function instrument(program: ts.Program, file: ts.SourceFile): { text: string; looks: Look[] } {
  const c = program.getTypeChecker(), looks: Look[] = [], ids = new Map<ts.Declaration, number>();
  const id = (d: ts.Declaration): number => { let n = ids.get(d); if (n === undefined) ids.set(d, (n = ids.size)); return n; };
  const out = ts.transform(file, [(ctx) => (root) => {
    const f = ctx.factory, num = (n: number): ts.Expression => f.createNumericLiteral(n);
    const run = (name: string, ...args: ts.Expression[]): ts.Expression => f.createCallExpression(f.createIdentifier(name), undefined, args);
    /** A new look: its number, and what its type lets in. */
    const taken = (kind: Kind, node: ts.Node, t: ts.Type | Asked): ts.Expression[] | undefined => {
      const a = "classes" in t ? t : asked(c, t);
      if (!a || a.classes.length === 0) return undefined;
      looks.push({ kind, node, text: node.getText(file).replace(/\s+/g, " ").slice(0, 50), others: a.primitives.length > 0 });
      return [num(looks.length - 1), f.createArrayLiteralExpression(a.classes.map((all) => f.createArrayLiteralExpression(all.map((d) => num(id(d)))))), f.createArrayLiteralExpression(a.primitives.map((p) => f.createStringLiteral(p)))];
    };
    const look = (kind: Kind, node: ts.Node, t: ts.Type | Asked, v: ts.Expression): ts.Expression | undefined => { const a = taken(kind, node, t); return a && run("$L", ...a, v); };
    const wrap = (kind: Kind, node: ts.Node, t: ts.Type, v: ts.Expression): ts.Expression => look(kind, node, t, v) ?? v;
    const typeOf = (n: ts.Node): ts.Type => c.getTypeAtLocation(n);
    /** The declaration that a name's variable or parameter has, and its declared type. */
    const declared = (n: ts.Identifier): { kind: Kind; node: ts.Declaration; type: ts.Type } | undefined => {
      const d = c.getSymbolAtLocation(n)?.valueDeclaration;
      return d && (ts.isVariableDeclaration(d) || ts.isParameter(d)) ? { kind: ts.isParameter(d) ? "parameter" : "variable", node: d, type: typeOf(d) } : undefined;
    };
    /** Is the expression what an assignment stores into? */
    const isTarget = (n: ts.Node): boolean => {
      const p = n.parent;
      if (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isNonNullExpression(p) || ts.isSatisfiesExpression(p) || ts.isTypeAssertionExpression(p)) return isTarget(p);
      return (ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) || (ts.isForOfStatement(p) && p.initializer === n);
    };
    /** What is stored through the casts on the left of an assignment. */
    const throughCasts = (n: ts.Expression, v: ts.Expression): ts.Expression => {
      for (; ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression(n) || ts.isTypeAssertionExpression(n); n = n.expression)
        if ("type" in n && !ts.isConstTypeReference(n.type)) v = wrap("claim", n, c.getTypeFromTypeNode(n.type), v);
      return v;
    };
    const through = (n: ts.Expression): ts.Expression => { while (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression(n) || ts.isTypeAssertionExpression(n)) n = n.expression; return n; };
    /** The parts of a type of which a value has one. */
    const parts = (t: ts.Type): ts.Type[] => (t.isUnion() ? t.types.flatMap(parts) : [t]);
    /** How the type of the place where a function stands declares it: each way to call something that the place lets in. */
    const declaring = (o: ts.FunctionLikeDeclaration): ts.Signature[] => {
      const name = o.name?.getText(file) ?? "", whole = ts.isFunctionExpression(o) || ts.isArrowFunction(o) ? c.getContextualType(o) : undefined;
      const object = ts.isMethodDeclaration(o) && ts.isObjectLiteralExpression(o.parent) ? c.getContextualType(o.parent) : undefined;
      const member = (t: ts.Type): ts.Type[] => { const p = t.getProperties().find((p) => p.name === name), i = c.getIndexInfosOfType(t)[0]; return p ? [c.getTypeOfSymbolAtLocation(p, o)] : i ? [i.type] : []; };
      return [...(whole ? [whole] : []), ...(object ? parts(object).flatMap(member) : [])].flatMap(parts).flatMap((t) => c.getSignaturesOfType(t, ts.SignatureKind.Call));
    };
    /** What a value is that any of the types lets in. Undefined where there is none, or one that lets in anything. */
    const anyOf = (kind: Kind, node: ts.Node, types: ts.Type[], v: ts.Expression): ts.Expression | undefined => {
      const as = types.map((t) => asked(c, t)), classes = as.flatMap((a) => a?.classes ?? []), primitives = as.flatMap((a) => a?.primitives ?? []);
      return as.includes(undefined) || classes.length === 0 ? undefined : look(kind, node, { classes, primitives }, v);
    };
    /** The types of `n` arguments for a rest parameter of the type, one by one. */
    const laidOut = (t: ts.Type, n: number): (ts.Type | undefined)[] => {
      const all = c.getIndexTypeOfType(t, ts.IndexKind.Number), front: (ts.Type | undefined)[] = [], back: (ts.Type | undefined)[] = [];
      let middle: ts.Type | undefined = all;
      if (c.isTupleType(t)) {
        middle = undefined;
        let met = false;
        c.getTypeArguments(t as ts.TypeReference).forEach((one, i) => {
          const how = (t as ts.TupleTypeReference).target.elementFlags[i]!;
          if (how & (ts.ElementFlags.Rest | ts.ElementFlags.Variadic)) { met = true; middle = how & ts.ElementFlags.Variadic ? c.getIndexTypeOfType(one, ts.IndexKind.Number) : one; } else (met ? back : front).push(one);
        });
      }
      const between = Math.max(0, n - front.length - back.length);
      return [...front, ...Array<ts.Type | undefined>(between).fill(middle), ...back];
    };
    const entry = (o: ts.FunctionLikeDeclaration): ts.Statement[] => {
      const es: (ts.Expression | undefined)[] = [];
      for (const p of o.parameters) if (ts.isIdentifier(p.name) && p.name.text !== "this" && !p.dotDotDotToken) es.push(look("parameter", p, typeOf(p), f.createIdentifier(p.name.text)));
      if (!ts.isArrowFunction(o) && !ts.isConstructorDeclaration(o)) {
        const own = o.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this");
        const first = (n: ts.Node): ts.Node | undefined => (n.kind === K.ThisKeyword ? n : (ts.isFunctionLike(n) && !ts.isArrowFunction(n)) || ts.isClassLike(n) ? undefined : ts.forEachChild(n, first));
        const of = own ?? (o.body && first(o.body)), there = of ? [] : declaring(o).map((s) => (s as unknown as { thisParameter?: ts.Symbol }).thisParameter);
        if (of) es.push(look("this", own ?? o, typeOf(of), f.createThis()));
        if (!there.includes(undefined)) es.push(anyOf("this", o, there.map((s) => c.getTypeOfSymbolAtLocation(s!, o)), f.createThis()));
      }
      return es.filter((e) => e !== undefined).map((e) => f.createExpressionStatement(e));
    };
    const result = (o: ts.FunctionLikeDeclaration, e: ts.Expression): ts.Expression => {
      if (ts.isConstructorDeclaration(o) || o.asteriskToken || ts.getCombinedModifierFlags(o) & ts.ModifierFlags.Async) return e;
      return (o.type ? look("result", o, c.getTypeFromTypeNode(o.type), e) : anyOf("result", o, declaring(o).map((s) => s.getReturnType()), e)) ?? e;
    };
    const classes = (ss: readonly ts.Statement[]): ts.Statement[] => ss.flatMap((s): ts.Statement[] => {
      const v = ts.visitNode(s, visit) as ts.Statement;
      if (!ts.isClassDeclaration(s) || !s.name || ts.getCombinedModifierFlags(s) & ts.ModifierFlags.Ambient) return [v];
      // (an instance of a class is one of each class above it, by its prototypes)
      const fields = c.getPropertiesOfType(typeOf(s)).flatMap((p) => {
        const d = p.valueDeclaration ?? p.declarations?.[0], holds = (x: ts.Node): x is ts.PropertyDeclaration => ts.isPropertyDeclaration(x) || ts.isPropertySignature(x) || ts.isParameter(x);
        // (one for what the class says of it, and one for each declaration by itself)
        const as = [d && holds(d) ? taken("field", d, c.getTypeOfSymbolAtLocation(p, s)) : undefined, ...(p.declarations ?? []).map((x) => (x !== d && holds(x) && x.type ? taken("field", x, c.getTypeFromTypeNode(x.type)) : undefined))];
        return as.flatMap((a) => (a ? [f.createArrayLiteralExpression([f.createStringLiteral(p.name), ...a])] : []));
      });
      return [v, f.createExpressionStatement(run("$K", num(id(s)), f.createIdentifier(s.name.text), f.createArrayLiteralExpression(fields)))];
    });
    const visit = (o: ts.Node): ts.Node => {
      if (ts.isTypeNode(o) && !ts.isExpressionWithTypeArguments(o) || ts.isIndexSignatureDeclaration(o)) return o;
      if (ts.canHaveModifiers(o) && ts.getModifiers(o)?.some((m) => m.kind === K.DeclareKeyword)) return o;
      if (ts.isBlock(o)) {
        const p = o.parent, start = ts.isFunctionLike(p) && "body" in p ? entry(p as ts.FunctionLikeDeclaration) : [];
        return f.updateBlock(o, [...start, ...classes(o.statements)]);
      }
      if (ts.isCaseOrDefaultClause(o)) { const ss = classes(o.statements); return ts.isCaseClause(o) ? f.updateCaseClause(o, ts.visitNode(o.expression, visit) as ts.Expression, ss) : f.updateDefaultClause(o, ss); }
      if (ts.isArrowFunction(o) && !ts.isBlock(o.body)) {
        const e = result(o, ts.visitNode(o.body, visit) as ts.Expression);
        return f.updateArrowFunction(o, o.modifiers, o.typeParameters, ts.visitNodes(o.parameters, visit) as ts.NodeArray<ts.ParameterDeclaration>, o.type, o.equalsGreaterThanToken, f.createBlock([...entry(o), f.createReturnStatement(e)]));
      }
      if (ts.isForOfStatement(o)) {
        const l = o.initializer, n = ts.visitEachChild(o, visit, ctx);
        const target = ts.isVariableDeclarationList(l) ? l.declarations[0]!.name : through(l);
        const d = ts.isIdentifier(target) ? declared(target) : undefined, named = (): ts.Expression => f.createIdentifier((target as ts.Identifier).text);
        const cast = ts.isIdentifier(target) && !ts.isVariableDeclarationList(l) ? throughCasts(l, named()) : undefined, e = (d && look(d.kind, d.node, d.type, cast ?? named())) ?? (cast && ts.isCallExpression(cast) ? cast : undefined);
        return e ? f.updateForOfStatement(n, n.awaitModifier, n.initializer, n.expression, f.createBlock([f.createExpressionStatement(e), n.statement])) : n;
      }
      const n = ts.visitEachChild(o, visit, ctx);
      // (every instance tells of itself, in a field that only its class sees)
      if (ts.isClassDeclaration(o)) { const m = n as ts.ClassDeclaration; return f.updateClassDeclaration(m, m.modifiers, m.name, m.typeParameters, m.heritageClauses, [f.createPropertyDeclaration(undefined, f.createPrivateIdentifier("#touchstone"), undefined, undefined, run("$I", f.createThis())), ...m.members]); }
      if (ts.isReturnStatement(o) && o.expression) {
        const of = ts.findAncestor(o, (p): p is ts.FunctionLikeDeclaration => ts.isFunctionLike(p) && "body" in p);
        return of ? f.updateReturnStatement(n as ts.ReturnStatement, result(of, (n as ts.ReturnStatement).expression!)) : n;
      }
      if (ts.isVariableDeclaration(o) && ts.isIdentifier(o.name) && (o.initializer || o.type)) {
        const d = declared(o.name), m = n as ts.VariableDeclaration;
        let v = m.initializer && d ? wrap(d.kind, d.node, d.type, m.initializer) : m.initializer;
        // (of a name that has another declaration too, and may hold something already)
        if (d && d.node !== o && o.type && !(o.parent.flags & ts.NodeFlags.BlockScoped)) v = look("variable", o, c.getTypeFromTypeNode(o.type), v ?? f.createIdentifier(o.name.text)) ?? v;
        return f.updateVariableDeclaration(m, m.name, m.exclamationToken, m.type, v);
      }
      if (ts.isPropertyDeclaration(o) && o.initializer) {
        const m = n as ts.PropertyDeclaration;
        return f.updatePropertyDeclaration(m, m.modifiers, m.name, m.questionToken ?? m.exclamationToken, m.type, wrap("field", o, typeOf(o), m.initializer!));
      }
      if (!ts.isExpression(o)) return n;
      if (ts.isBinaryExpression(o) && (o.operatorToken.kind === K.EqualsToken || (o.operatorToken.kind >= K.BarBarEqualsToken && o.operatorToken.kind <= K.QuestionQuestionEqualsToken))) {
        const t = through(o.left);
        let m = n as ts.BinaryExpression;
        const cast = throughCasts(o.left, m.right);
        if (cast !== m.right) m = f.updateBinaryExpression(m, m.left, m.operatorToken, cast);
        if (ts.isIdentifier(t)) { const d = declared(t); return d ? f.updateBinaryExpression(m, m.left, m.operatorToken, wrap(d.kind, d.node, d.type, m.right)) : m; }
        // what is stored in a field that a class declares
        if (ts.isPropertyAccessExpression(t) || ts.isElementAccessExpression(t)) {
          // (what is computed between the brackets has a symbol too, and it is not the field's)
          const s = ts.isPropertyAccessExpression(t) ? c.getSymbolAtLocation(t.name) : ts.isStringLiteralLike(t.argumentExpression) ? c.getSymbolAtLocation(t.argumentExpression) : undefined;
          const d = s?.valueDeclaration ?? s?.declarations?.[0];
          if (d && (ts.isPropertyDeclaration(d) || (ts.isParameter(d) && ts.isParameterPropertyDeclaration(d, d.parent)) || (ts.isPropertySignature(d) && ts.isInterfaceDeclaration(d.parent) && (c.getSymbolAtLocation(d.parent.name)?.flags ?? 0) & ts.SymbolFlags.Class))) return f.updateBinaryExpression(m, m.left, m.operatorToken, look("field", d, typeOf(d), m.right) ?? wrap("stored", t, typeOf(t), m.right));
          // (under an index signature of the class there is no field of that name, nor under one that a type adds to the class's)
          if ((!d || ts.isPropertySignature(d)) && asked(c, typeOf(t.expression))?.classes.length) return f.updateBinaryExpression(m, m.left, m.operatorToken, wrap("stored", t, typeOf(t), m.right));
        }
        return m;
      }
      if (ts.isAsExpression(o) || ts.isTypeAssertionExpression(o) || ts.isSatisfiesExpression(o)) return ts.isConstTypeReference(o.type) || isTarget(o) ? n : wrap("claim", o, c.getTypeFromTypeNode(o.type), n as ts.Expression);
      if (ts.isPropertyAccessExpression(o) || ts.isElementAccessExpression(o)) {
        const e = o.expression;
        // (`a?.b.c`: a call around `a?.b` would keep it from ending the whole chain)
        if (e.kind === K.SuperKeyword || (ts.isOptionalChain(e) && !o.questionDotToken)) return n;
        // (what a function gets for `this` is given to its call as the arguments are)
        let of: ts.Expression = o;
        while (ts.isParenthesizedExpression(of.parent) || ts.isNonNullExpression(of.parent)) of = of.parent;
        const own = ts.isCallExpression(of.parent) && of.parent.expression === of ? (c.getResolvedSignature(of.parent) as { thisParameter?: ts.Symbol } | undefined)?.thisParameter : undefined;
        const r = wrap("receiver", e, typeOf(e), (n as ts.PropertyAccessExpression).expression), v = own ? wrap("argument", e, c.getTypeOfSymbolAtLocation(own, of.parent), r) : r;
        if (v === (n as ts.PropertyAccessExpression).expression) return n;
        if (ts.isPropertyAccessExpression(o)) return ts.isPropertyAccessChain(o) ? f.updatePropertyAccessChain(n as ts.PropertyAccessChain, v, o.questionDotToken, (n as ts.PropertyAccessChain).name) : f.updatePropertyAccessExpression(n as ts.PropertyAccessExpression, v as ts.LeftHandSideExpression, (n as ts.PropertyAccessExpression).name);
        return ts.isElementAccessChain(o) ? f.updateElementAccessChain(n as ts.ElementAccessChain, v, o.questionDotToken, (n as ts.ElementAccessChain).argumentExpression) : f.updateElementAccessExpression(n as ts.ElementAccessExpression, v as ts.LeftHandSideExpression, (n as ts.ElementAccessExpression).argumentExpression);
      }
      if ((ts.isCallExpression(o) || ts.isNewExpression(o)) && o.arguments?.length) {
        const ps = c.getResolvedSignature(o)?.getParameters() ?? [], m = n as ts.CallExpression | ts.NewExpression;
        const args = m.arguments!.map((a, i) => {
          const from = o.arguments![i]!;
          if (ts.isSpreadElement(from)) return a;
          const last = ps[ps.length - 1], rest = last?.valueDeclaration && ts.isParameter(last.valueDeclaration) && last.valueDeclaration.dotDotDotToken && i >= ps.length - 1;
          const p = rest ? last : ps[i];
          if (!p) return a;
          const t = c.getTypeOfSymbolAtLocation(p, o);
          return rest ? anyOf("argument", from, parts(t).flatMap((u) => laidOut(u, o.arguments!.length - ps.length + 1)[i - ps.length + 1] ?? []), a) ?? a : wrap("argument", from, t, a);
        });
        if (ts.isNewExpression(o)) return f.updateNewExpression(m as ts.NewExpression, (m as ts.NewExpression).expression, m.typeArguments, args);
        return ts.isCallChain(o) ? f.updateCallChain(m as ts.CallChain, (m as ts.CallChain).expression, o.questionDotToken, m.typeArguments, args) : f.updateCallExpression(m as ts.CallExpression, (m as ts.CallExpression).expression, m.typeArguments, args);
      }
      return n;
    };
    return f.updateSourceFile(root, classes(root.statements));
  }]);
  const js = ts.transpileModule(ts.createPrinter().printFile(out.transformed[0]!), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return { text: `import { $L, $K, $I } from "./lies.mjs";\n${js.replace(/^#!.*/, "")}`, looks };
}

/** What the program's types say falsely when it runs: the places with the look's kind, and what stood there. */
export function lies(program: ts.Program, file: ts.SourceFile): { lies: Lie[]; looks: number; error: string | undefined; out: string } {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-lies-"));
  try {
    const { text, looks } = instrument(program, file), record = join(dir, "lies.json");
    writeFileSync(join(dir, "lies.mjs"), RECORDER);
    writeFileSync(join(dir, "program.mjs"), text);
    const p = spawnSync(process.execPath, ["--no-warnings", join(dir, "program.mjs"), record], { encoding: "utf8", timeout: 20_000, maxBuffer: 1 << 28 });
    const error = p.status === 0 ? undefined : (/^\w*Error.*/m.exec(p.stderr)?.[0] ?? `status ${p.status}`);
    const found = existsSync(record) ? (JSON.parse(readFileSync(record, "utf8")) as [number, string][]) : [];
    return { lies: found.map(([i, seen]) => ({ ...looks[i]!, seen })), looks: looks.length, error, out: p.stdout };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export const kept = ({ node, ...l }: Lie): Kept => ({ ...l, pos: node.pos, end: node.end, syntax: node.kind });
export function revived(file: ts.SourceFile, ls: Kept[]): Lie[] {
  const at = (n: ts.Node, l: Kept): ts.Node | undefined => (n.pos === l.pos && n.end === l.end && n.kind === l.syntax ? n : n.pos <= l.pos && l.end <= n.end ? ts.forEachChild(n, (c) => at(c, l)) : undefined);
  return ls.map(({ pos, end, syntax, ...l }) => ({ ...l, node: at(file, { pos, end, syntax, ...l })! }));
}

/** The lies that the checker's answer says nothing of. */
export function silent(r: Result, found: Lie[], program: ts.Program): Lie[] {
  const open = new Set(r.goals.filter((g) => g.verdict === "open").map((g) => `${g.place.kind} ${g.place.node.pos} ${g.place.node.end}`));
  const at = (kind: Kind, n: ts.Node): boolean => open.has(`${kind} ${n.pos} ${n.end}`), c = program.getTypeChecker();
  /** Has what the expression gives been asked for the same already, by a cast or where its variable stands? */
  const before = (e: ts.Expression): boolean => {
    if (at("claim", e)) return true;
    if (ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e)) return before(e.expression);
    const v = ts.isIdentifier(e) ? c.getSymbolAtLocation(e)?.valueDeclaration : undefined;
    return v !== undefined && (at("variable", v) || at("parameter", v));
  };
  return found.filter((l) => {
    if (at(l.kind, l.node)) return false;
    const n = l.node;
    // the object `this` has been asked where its function begins
    if (l.kind === "receiver" && n.kind === K.ThisKeyword) {
      const of = ts.findAncestor(n, (p) => (ts.isFunctionLike(p) && !ts.isArrowFunction(p) && "body" in p) || ts.isPropertyDeclaration(p));
      const own = of && ts.isFunctionLike(of) ? of.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this") : undefined;
      return !(of && at("this", own ?? (ts.isPropertyDeclaration(of) ? of.parent : of)));
    }
    // an argument: the function's own parameter, or what the expression is, is asked for the same
    if (l.kind === "argument") {
      if (ts.isPropertyAccessExpression(n.parent) || ts.isElementAccessExpression(n.parent)) return !at("receiver", n) && !before(n as ts.Expression);      // (a call's `this`)
      const call = n.parent as ts.CallExpression | ts.NewExpression, i = call.arguments!.indexOf(n as ts.Expression), d = c.getResolvedSignature(call)?.declaration;
      const p = d && "parameters" in d ? (d as ts.SignatureDeclaration).parameters.filter((q) => !(ts.isIdentifier(q.name) && q.name.text === "this"))[i] : undefined;
      return !(p && at("parameter", p)) && !before(n as ts.Expression);
    }
    if (l.kind === "stored") { const a = ts.findAncestor(n, ts.isBinaryExpression); return !(a && before(a.right)); }
    return true;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2).filter((a) => !a.startsWith("--")).flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".ts")).sort().map((f) => join(p, f)) : [p]));
  let answered = 0, looked = 0, told = 0, bad = 0, others = 0;
  for (const file of files) {
    const name = `${basename(dirname(file))}/${basename(file)}`;
    try {
      const { program, source } = load(file), r = checkSource(program, source);
      if (r.status === "cannot tell") continue;
      answered++;
      const o = lies(program, source);
      looked += o.looks;
      const quiet = silent(r, o.lies, program);
      told += o.lies.length - quiet.length;
      for (const l of quiet) {
        if (l.others) others++; else bad++;
        console.log(`${l.others ? "silent, with primitives let in" : "SILENT"}  ${name} ${position(l.node)}  ${l.kind} \`${l.text}\` was ${l.seen}${o.error ? `   (ended: ${o.error.slice(0, 60)})` : ""}`);
      }
    } catch (e) { console.log(`stopped  ${name}: ${(e as Error).message.split("\n")[0]!.slice(0, 140)}`); }
  }
  console.log(`\n${files.length} programs, ${answered} answered, ${looked} looks; of what the types said falsely ${told} reported, ${bad} not, ${others} where the type lets primitives in too`);
  process.exitCode = bad ? 1 : 0;
}
