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
import { isBuiltin } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSource, load, position, type Result } from "../src/check.ts";
import { keeper } from "./kept.ts";
import { shared } from "./share.ts";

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
  // (a function that is only declared can have the name too, and stand first)
  const d = s?.declarations?.find(ts.isClassLike);
  if (s && d && s.flags & ts.SymbolFlags.Class && !itself(c, t)) return { classes: [[d]], primitives: [] };
  return undefined;
}
/** Is it the type of the class itself, `typeof A`, which has the same symbol as that of its instances? (One that extends DataView,
 *  whose constructor has a type parameter, has no signature.) */
const itself = (c: ts.TypeChecker, t: ts.Type): boolean => t.symbol && (t.symbol.flags & ts.SymbolFlags.Class) !== 0 && (t === c.getTypeOfSymbol(t.symbol) || c.getSignaturesOfType(t, ts.SignatureKind.Construct).length > 0);

const RECORDER = `
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const protos = new Map(), lies = new Map(), file = process.argv[2], proto = Object.getPrototypeOf, req = createRequire(import.meta.url);
const fields = new Map(), fixed = new Map(), made = new Map();
export function $K(n, c, fs, own) { if (!protos.has(n)) protos.set(n, new Set()); protos.get(n).add(c.prototype); fields.set(n, fs); fixed.set(c, own); }
export function $E(n, mod, name) {
  const m = mod ? req(mod) : globalThis, c = m?.[name] ?? (m?.name === name ? m : undefined);
  if (typeof c === "function" && c.prototype) { if (!protos.has(n)) protos.set(n, new Set()); protos.get(n).add(c.prototype); }
}
export function $I(n, o) { if (made.has(o)) made.get(o).push(n); else if (made.size < 20000) made.set(o, [n]); }
function say(v) {
  if (typeof v === "function") return "a function";
  if (typeof v !== "object") return typeof v;
  const p = proto(v), own = (o, k) => Object.getOwnPropertyDescriptor(o, k)?.value;
  if (Array.isArray(v) || p === null || p === Object.prototype) return Array.isArray(v) ? "an array" : "an object";
  // (a class may have an accessor for its name)
  const c = own(p, "constructor"), name = typeof c === "function" ? own(c, "name") : undefined;
  return "a " + (typeof name === "string" ? name : "?");
}
// (from what it inherits from: a class's prototype is no instance of the class)
function is(v, n) { for (let o = typeof v === "object" ? proto(v) : null; o !== null; o = proto(o)) if (protos.get(n)?.has(o)) return true; return false; }
export const $G = (vs, looks, others) => vs.map((v, k) => (k < looks.length ? looks[k] : others)?.(v) ?? v);
export function $W(v, iterator, result) {
  if (v === undefined || v === null || Array.isArray(v) || typeof v[Symbol.iterator] !== "function") return v;
  return { [Symbol.iterator]() { const it = iterator(v[Symbol.iterator]()); return { next: (...as) => result(it.next(...as)), get return() { const f = it.return; return f && ((...as) => f.apply(it, as)); } }; } };
}
export function $L(id, classes, prims, v) {
  if (v === undefined || v === null || prims.includes(typeof v) || classes.some((all) => all.every((n) => is(v, n)))) return v;
  if (!lies.has(id)) lies.set(id, say(v));
  return v;
}
process.on("exit", () => {
  // what every instance has in its fields at the end, by the type that each of its classes gives them: of those it was made of,
  // for by now it may inherit from another
  for (const [v, ns] of made) for (const n of ns) for (const [k, id, classes, prims] of fields.get(n) ?? []) if (Object.hasOwn(v, k)) $L(id, classes, prims, v[k]);
  for (const [c, own] of fixed) for (const [k, id, classes, prims] of own) if (Object.hasOwn(c, k)) $L(id, classes, prims, c[k]);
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
      return d && (ts.isVariableDeclaration(d) || ts.isBindingElement(d) || ts.isParameter(d)) ? { kind: ts.isParameter(d) ? "parameter" : "variable", node: d, type: typeOf(d) } : undefined;
    };
    const named = (n: ts.Identifier): ts.Expression | undefined => { const d = declared(n); return d && look(d.kind, d.node, d.type, f.createIdentifier(n.text)); };
    let temps = 0;
    const temp = (): ts.Identifier => f.createIdentifier(`$t${temps++}`);
    /** `const { a: { b } } = v` as `const { a: t } = v, { b } = t`, with a look at v, at t and at b. */
    const opened = (p: ts.BindingPattern, v: ts.Expression): ts.VariableDeclaration[] => {
      const inner: [ts.BindingPattern, ts.Identifier][] = [], names: ts.Expression[] = [];
      const element = (e: ts.BindingElement): ts.BindingElement => {
        const n = e.name, t = ts.isIdentifier(n) ? n : temp();
        if (ts.isIdentifier(n)) names.push(...[named(n)].filter((x) => x !== undefined)); else inner.push([n, t]);
        return f.updateBindingElement(e, e.dotDotDotToken, e.propertyName && (ts.visitNode(e.propertyName, visit) as ts.PropertyName), t, e.initializer && (ts.visitNode(e.initializer, visit) as ts.Expression));
      };
      const q = ts.isObjectBindingPattern(p) ? f.updateObjectBindingPattern(p, p.elements.map(element)) : f.updateArrayBindingPattern(p, p.elements.map((e) => (ts.isOmittedExpression(e) ? e : element(e))));
      const declare = (n: ts.BindingName, v: ts.Expression): ts.VariableDeclaration => f.createVariableDeclaration(n, undefined, undefined, v);
      return [declare(q, wrap("receiver", p, typeOf(p), v)), ...inner.flatMap(([n, t]) => opened(n, t)), ...(names.length ? [declare(temp(), f.createArrayLiteralExpression(names))] : [])];
    };
    const opening = (p: ts.BindingPattern, v: ts.Expression, flags: ts.NodeFlags): ts.Statement => f.createVariableStatement(undefined, f.createVariableDeclarationList(opened(p, v), flags));
    /** The names of parameters that are patterns: what is given can be looked at as a whole where no default value needs a
     *  name of the pattern's. */
    const given = new Map<ts.ParameterDeclaration, ts.Identifier>();
    const whole = (p: ts.ParameterDeclaration): ts.Identifier | undefined => {
      if (ts.isIdentifier(p.name) || p.parent.parameters.some((q) => q.initializer)) return undefined;
      if (!given.has(p)) given.set(p, temp());
      return given.get(p);
    };
    /** What the targets of an assignment's pattern have been given, where looking again runs nothing. */
    const stored = (t: ts.Expression): ts.Expression[] => {
      const whole = t;
      t = through(t);
      if ((ts.isPropertyAccessExpression(t) || (ts.isElementAccessExpression(t) && ts.isStringLiteralLike(t.argumentExpression))) && (ts.isIdentifier(t.expression) || t.expression.kind === K.ThisKeyword)) {
        const name = ts.isPropertyAccessExpression(t) ? t.name : t.argumentExpression, v = f.createElementAccessExpression(t.expression, f.createStringLiteral((name as ts.Identifier).text));
        return [wrap("stored", t, typeOf(t), v)];
      }
      if (whole !== t && ts.isIdentifier(t)) return [throughCasts(whole, f.createIdentifier(t.text)), ...stored(t)];
      if (ts.isBinaryExpression(t) && t.operatorToken.kind === K.EqualsToken) return stored(t.left);
      if (ts.isArrayLiteralExpression(t)) return t.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : stored(ts.isSpreadElement(e) ? e.expression : e)));
      if (ts.isObjectLiteralExpression(t)) return t.properties.flatMap((p) => (ts.isPropertyAssignment(p) ? stored(p.initializer) : ts.isShorthandPropertyAssignment(p) ? stored(p.name) : []));
      const s = ts.isIdentifier(t) && ts.isShorthandPropertyAssignment(t.parent) ? c.getShorthandAssignmentValueSymbol(t.parent)?.valueDeclaration : undefined;
      const e = s && (ts.isVariableDeclaration(s) || ts.isBindingElement(s) || ts.isParameter(s)) ? look(ts.isParameter(s) ? "parameter" : "variable", s, typeOf(s), f.createIdentifier((t as ts.Identifier).text)) : ts.isIdentifier(t) ? named(t) : undefined;
      return e ? [e] : [];
    };
    const isPattern = (e: ts.Expression): e is ts.ArrayLiteralExpression | ts.ObjectLiteralExpression => ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e);
    type Piece = (k: number | string) => (ts.Type | undefined)[];
    /** What the parts of a value with one of the types are: by an index or by a name. Undefined stands for anything. */
    const pieces = (types: readonly (ts.Type | undefined)[]): Piece => (k) => types.flatMap((t) => (t ? parts(t) : [t])).flatMap((t): (ts.Type | undefined)[] => {
      const of = t && (c.getBaseConstraintOfType(t) ?? t);
      if (!of) return [undefined];
      if (of.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) return [];
      if (of.isUnion()) return pieces([of])(k);
      if (typeof k === "number" && c.isTupleType(of)) return [laidOut(of, 1000)[k]];
      const p = c.getPropertyOfType(of, String(k)), number = /^\d+$/.test(String(k)) ? c.getIndexTypeOfType(of, ts.IndexKind.Number) : undefined;
      return [p ? c.getTypeOfSymbolAtLocation(p, file) : number ?? c.getIndexTypeOfType(of, ts.IndexKind.String)];
    });
    /** `({ a: { b } } = v)` as `({ a: t } = v); ({ b } = t);`, with a look at v and at t, and then at what was stored. */
    const unfolded = (p: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression, types: readonly (ts.Type | undefined)[], piece: Piece, v: ts.Expression): ts.Statement[] => {
      const inner: [ts.ArrayLiteralExpression | ts.ObjectLiteralExpression, (ts.Type | undefined)[], Piece, ts.Identifier][] = [];
      const target = (t: ts.Expression, own: (ts.Type | undefined)[], of: Piece): ts.Expression => {
        const [e, initial] = ts.isBinaryExpression(t) && t.operatorToken.kind === K.EqualsToken ? [t.left, t.right] : [t, undefined], b = through(e);
        if (!isPattern(b)) return ts.visitNode(t, visit) as ts.Expression;
        const x = temp();
        inner.push([b, initial ? [...own, typeOf(initial)] : own, initial ? pieces([...own, typeOf(initial)]) : of, x]);
        return initial ? f.createAssignment(x, ts.visitNode(initial, visit) as ts.Expression) : x;
      };
      const keyOf = (n: ts.PropertyName): (ts.Type | undefined)[] => {
        const names = ts.isComputedPropertyName(n) ? parts(typeOf(n.expression)).map((k) => (k.isStringLiteral() || k.isNumberLiteral() ? String(k.value) : undefined)) : [(n as ts.Identifier).text];
        return names.flatMap((k) => (k === undefined ? piece("a name that nobody knows") : piece(k)));
      };
      const q = ts.isArrayLiteralExpression(p)
        ? f.createArrayLiteralExpression(p.elements.map((e, i) => (ts.isOmittedExpression(e) ? e : ts.isSpreadElement(e) ? f.createSpreadElement(target(e.expression, [], (k) => piece(i + Number(k)))) : target(e, piece(i), pieces(piece(i))))))
        : f.createObjectLiteralExpression(p.properties.map((x) => { if (!ts.isPropertyAssignment(x)) return ts.visitNode(x, visit) as ts.ObjectLiteralElementLike; const own = keyOf(x.name); return f.createPropertyAssignment(ts.visitNode(x.name, visit) as ts.PropertyName, target(x.initializer, own, pieces(own))); }));
      const say = (e: ts.Expression): ts.Statement => f.createExpressionStatement(f.createParenthesizedExpression(e)), declared = inner.map(([, , , x]) => f.createVariableDeclaration(x));
      return [...(declared.length ? [f.createVariableStatement(undefined, f.createVariableDeclarationList(declared, ts.NodeFlags.Let))] : []),
        say(f.createAssignment(q, anyOf("receiver", p, types, v) ?? v)), ...inner.flatMap(([b, own, of, x]) => unfolded(b, own, of, x)), say(f.createArrayLiteralExpression(flat(p).flatMap(stored)))];
    };
    /** The targets of a pattern that are no patterns. */
    const flat = (p: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression): ts.Expression[] => (ts.isArrayLiteralExpression(p) ? p.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : [ts.isSpreadElement(e) ? e.expression : e]))
      : p.properties.flatMap((x) => (ts.isPropertyAssignment(x) ? [x.initializer] : ts.isShorthandPropertyAssignment(x) ? [x.name] : []))).filter((e) => !isPattern(through(ts.isBinaryExpression(e) ? e.left : e)));
    /** What is iterated, with a look at its iterator and at what that gives, where their types are classes. */
    const iterated = (node: ts.Node, t: ts.Type, v: ts.Expression): ts.Expression => {
      const gives = (us: ts.Type[], is: (p: ts.Symbol) => boolean): ts.Type[] => us.flatMap(parts).flatMap((u) => (c.getBaseConstraintOfType(u) ?? u).getProperties().filter(is)).flatMap((p) => c.getSignaturesOfType(c.getTypeOfSymbolAtLocation(p, file), ts.SignatureKind.Call).map((s) => s.getReturnType()));
      const iterators = gives([t], (p) => p.name.startsWith("__@iterator")), results = gives(iterators, (p) => p.name === "next");
      const at = (us: ts.Type[]): ts.Expression | undefined => { const x = temp(), l = us.length ? anyOf("receiver", node, us, x) : undefined; return l && f.createArrowFunction(undefined, undefined, [f.createParameterDeclaration(undefined, undefined, x)], undefined, undefined, l); };
      const it = at(iterators), r = at(results), same = (): ts.Expression => { const x = temp(); return f.createArrowFunction(undefined, undefined, [f.createParameterDeclaration(undefined, undefined, x)], undefined, undefined, x); };
      return it || r ? run("$W", v, it ?? same(), r ?? same()) : v;
    };
    /** Is the expression what an assignment stores into? */
    const isTarget = (n: ts.Node): boolean => {
      const p = n.parent;
      if (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isNonNullExpression(p) || ts.isSatisfiesExpression(p) || ts.isTypeAssertionExpression(p)) return isTarget(p);
      // (a part of a pattern is one, with or without a value for where there is nothing)
      if (ts.isSpreadElement(p) || ts.isArrayLiteralExpression(p) || ts.isObjectLiteralExpression(p) || ts.isShorthandPropertyAssignment(p) || (ts.isPropertyAssignment(p) && p.initializer === n)) return isTarget(p);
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
      const whole = ts.isFunctionExpression(o) || ts.isArrowFunction(o) ? c.getContextualType(o) : undefined;
      return [...(whole ? [whole] : []), ...(ts.isMethodDeclaration(o) ? member(o) : [])].flatMap(parts).flatMap((t) => c.getSignaturesOfType(t, ts.SignatureKind.Call));
    };
    /** What the place where an object literal stands says of one of its methods or accessors. */
    const member = (o: ts.MethodDeclaration | ts.AccessorDeclaration): ts.Type[] => {
      const object = ts.isObjectLiteralExpression(o.parent) ? c.getContextualType(o.parent) : undefined, name = o.name.getText(file);
      return (object ? parts(object) : []).flatMap((t) => { const p = t.getProperties().find((p) => p.name === name), i = c.getIndexInfosOfType(t)[0]; return p ? [c.getTypeOfSymbolAtLocation(p, o)] : i ? [i.type] : []; });
    };
    /** What a value is that any of the types lets in. Undefined where there is none, or one that lets in anything. */
    const anyOf = (kind: Kind, node: ts.Node, types: readonly (ts.Type | undefined)[], v: ts.Expression): ts.Expression | undefined => {
      const as = types.map((t) => t && asked(c, t)), classes = as.flatMap((a) => a?.classes ?? []), primitives = as.flatMap((a) => a?.primitives ?? []);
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
      const open: ts.Statement[] = [];
      const names = (p: ts.BindingPattern): ts.Identifier[] => p.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : ts.isIdentifier(e.name) ? [e.name] : names(e.name)));
      for (const p of o.parameters) {
        const placed = ts.isSetAccessor(o) && !p.type ? member(o) : [];
        if (ts.isIdentifier(p.name)) { if (p.name.text !== "this" && !p.dotDotDotToken) es.push(anyOf("parameter", p, placed.length ? placed : [typeOf(p)], f.createIdentifier(p.name.text))); continue; }
        const v = whole(p);
        if (v) open.push(opening(p.name, wrap("parameter", p, typeOf(p), v), ts.NodeFlags.None)); else es.push(...names(p.name).map(named));
      }
      if (!ts.isArrowFunction(o) && !ts.isConstructorDeclaration(o)) {
        const own = o.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this");
        const first = (n: ts.Node): ts.Node | undefined => (n.kind === K.ThisKeyword ? n : (ts.isFunctionLike(n) && !ts.isArrowFunction(n)) || ts.isClassLike(n) ? undefined : ts.forEachChild(n, first));
        const of = own ?? (o.body && first(o.body)), there = of ? [] : declaring(o).map((s) => (s as unknown as { thisParameter?: ts.Symbol }).thisParameter);
        if (of) es.push(look("this", own ?? o, typeOf(of), f.createThis()));
        if (!there.includes(undefined)) es.push(anyOf("this", o, there.map((s) => c.getTypeOfSymbolAtLocation(s!, o)), f.createThis()));
      }
      return [...open, ...es.filter((e) => e !== undefined).map((e) => f.createExpressionStatement(e))];
    };
    const result = (o: ts.FunctionLikeDeclaration, e: ts.Expression): ts.Expression => {
      if (ts.isConstructorDeclaration(o) || o.asteriskToken || ts.getCombinedModifierFlags(o) & ts.ModifierFlags.Async) return e;
      // (of a pair of accessors one says for both what the property is)
      const pair = ts.isGetAccessor(o) && !o.type ? c.getSymbolAtLocation(o.name) : undefined;
      if (pair?.declarations?.some((d) => ts.isSetAccessor(d) && d.parameters[0]?.type)) return wrap("result", o, c.getTypeOfSymbolAtLocation(pair, o), e);
      // (a method of a class that does not say it: each class and interface behind its `extends` and `implements` does)
      const met = new Set<ts.Declaration>();
      const up = (d: ts.Declaration | undefined): ts.Symbol[] => {
        if (!d || met.has(d) || !met.add(d) || (d as ts.MethodDeclaration).type || !ts.isClassLike(d.parent) || ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Static) return [];
        const ps = (d.parent.heritageClauses ?? []).flatMap((h) => h.types.map((t) => c.getPropertyOfType(typeOf(t), o.name!.getText(file)))).filter((p) => p !== undefined);
        return [...ps, ...ps.flatMap((p) => up(p.valueDeclaration))];
      };
      if (ts.isGetAccessor(o) && !o.type && member(o).length) return anyOf("result", o, member(o), e) ?? e;
      for (const p of up(o)) { const is = c.getTypeOfSymbolAtLocation(p, o); e = anyOf("result", o, ts.isGetAccessor(o) ? [is] : c.getSignaturesOfType(is, ts.SignatureKind.Call).map((s) => s.getReturnType()), e) ?? e; }
      return (o.type ? look("result", o, c.getTypeFromTypeNode(o.type), e) : anyOf("result", o, declaring(o).map((s) => s.getReturnType()), e)) ?? e;
    };
    const classes = (ss: readonly ts.Statement[]): ts.Statement[] => ss.map((s) => ts.visitNode(s, visit) as ts.Statement);
    /** The class, which says from within what its instances and itself should have in their fields, before anything else in
     *  it runs. Every instance tells each of its classes of itself, in a field that only that class sees. */
    const telling = (o: ts.ClassLikeDeclaration, m: ts.ClassLikeDeclaration): ts.Node => {
      // (what extends a `T` is of its own type and of the T's: `{ new (...) } & T`)
      const own = typeOf(o), of = own.getSymbol() ?? (own.isIntersection() ? own.types.find((t) => t.symbol?.declarations?.includes(o))?.symbol : undefined), holds = (x: ts.Node): x is ts.PropertyDeclaration => ts.isPropertyDeclaration(x) || ts.isPropertySignature(x) || ts.isParameter(x);
      // (one for what the class says of it, and one for each declaration by itself. The classes above ask for themselves)
      const looks = (t: ts.Type, own: (d: ts.Declaration) => boolean): ts.Expression => f.createArrayLiteralExpression(c.getPropertiesOfType(t).flatMap((p) => {
        const d = p.valueDeclaration ?? p.declarations?.[0];
        if (d && !own(d)) return [];
        const as = [d && holds(d) ? taken("field", d, c.getTypeOfSymbolAtLocation(p, o)) : undefined, ...(p.declarations ?? []).map((x) => (x !== d && holds(x) && x.type ? taken("field", x, c.getTypeFromTypeNode(x.type)) : undefined))];
        return as.flatMap((a) => (a ? [f.createArrayLiteralExpression([f.createStringLiteral(p.name), ...a])] : []));
      }));
      const isStatic = (d: ts.Declaration): boolean => (ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Static) !== 0;
      const say = !of ? [] : [f.createClassStaticBlockDeclaration(f.createBlock([f.createExpressionStatement(run("$K", num(id(o)), f.createThis(), looks(c.getDeclaredTypeOfSymbol(of), () => true), looks(c.getTypeOfSymbolAtLocation(of, o), (d) => d.parent === o && isStatic(d))))]))];
      const members = [...say, f.createPropertyDeclaration(undefined, f.createPrivateIdentifier("#touchstone"), undefined, undefined, run("$I", num(id(o)), f.createThis())), ...m.members];
      return ts.isClassDeclaration(m) ? f.updateClassDeclaration(m, m.modifiers, m.name, m.typeParameters, m.heritageClauses, members) : f.updateClassExpression(m as ts.ClassExpression, m.modifiers, m.name, m.typeParameters, m.heritageClauses, members);
    };
    const visit = (o: ts.Node): ts.Node => {
      if (ts.isTypeNode(o) && !ts.isExpressionWithTypeArguments(o) || ts.isIndexSignatureDeclaration(o)) return o;
      // (as in src/observe.ts)
      if (ts.isBigIntLiteral(o) && (ts.isBindingElement(o.parent) ? o.parent.propertyName : (o.parent as ts.NamedDeclaration).name) === o) return f.createStringLiteral(String(BigInt(o.text.slice(0, -1))));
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
      const decl = ts.isForOfStatement(o) && ts.isVariableDeclarationList(o.initializer) ? o.initializer.declarations[0]!.name : undefined;
      if (ts.isForOfStatement(o) && decl && !ts.isIdentifier(decl)) {
        const l = o.initializer as ts.VariableDeclarationList, t = temp();
        return f.updateForOfStatement(o, o.awaitModifier, f.createVariableDeclarationList([f.createVariableDeclaration(t)], ts.NodeFlags.Const), iterated(o.expression, typeOf(o.expression), wrap("receiver", o.expression, typeOf(o.expression), ts.visitNode(o.expression, visit) as ts.Expression)),
          f.createBlock([opening(decl, t, l.flags & ts.NodeFlags.BlockScoped), ts.visitNode(o.statement, visit) as ts.Statement]));
      }
      if (ts.isVariableDeclarationList(o) && o.declarations.some((d) => !ts.isIdentifier(d.name)))
        return f.updateVariableDeclarationList(o, o.declarations.flatMap((d) => (ts.isIdentifier(d.name) ? [ts.visitNode(d, visit) as ts.VariableDeclaration] : opened(d.name, ts.visitNode(d.initializer!, visit) as ts.Expression))));
      if (ts.isCatchClause(o) && o.variableDeclaration && !ts.isIdentifier(o.variableDeclaration.name)) {
        const t = temp();
        return f.updateCatchClause(o, f.createVariableDeclaration(t), f.createBlock([opening(o.variableDeclaration.name, t, ts.NodeFlags.Let), ts.visitNode(o.block, visit) as ts.Block]));
      }
      if (ts.isParameter(o)) { const v = whole(o); if (v) return f.updateParameterDeclaration(o, undefined, o.dotDotDotToken, v, undefined, o.type, undefined); }
      if (ts.isForOfStatement(o)) {
        const l = o.initializer, n = ts.visitEachChild(o, visit, ctx), over = iterated(o.expression, typeOf(o.expression), wrap("receiver", o.expression, typeOf(o.expression), n.expression));
        const p = ts.isVariableDeclarationList(l) ? undefined : through(l);
        if (p && isPattern(p)) {
          const t = temp(), of = parts(typeOf(o.expression)).map((u) => c.getIndexTypeOfType(u, ts.IndexKind.Number));
          return f.updateForOfStatement(n, n.awaitModifier, f.createVariableDeclarationList([f.createVariableDeclaration(t)], ts.NodeFlags.Const), over, f.createBlock([f.createBlock(unfolded(p, of, pieces(of), t)), n.statement]));
        }
        const target = ts.isVariableDeclarationList(l) ? l.declarations[0]!.name : through(l);
        const d = ts.isIdentifier(target) ? declared(target) : undefined, itself = (): ts.Expression => f.createIdentifier((target as ts.Identifier).text);
        const cast = ts.isIdentifier(target) && !ts.isVariableDeclarationList(l) ? throughCasts(l, itself()) : undefined, e = (d && look(d.kind, d.node, d.type, cast ?? itself())) ?? (cast && ts.isCallExpression(cast) ? cast : undefined);
        return f.updateForOfStatement(n, n.awaitModifier, n.initializer, over, e ? f.createBlock([f.createExpressionStatement(e), n.statement]) : n.statement);
      }
      const n = ts.visitEachChild(o, visit, ctx);
      if (ts.isClassLike(o)) return telling(o, n as ts.ClassLikeDeclaration);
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
      if (ts.isSpreadAssignment(o) && !isTarget(o)) return f.updateSpreadAssignment(n as ts.SpreadAssignment, wrap("receiver", o.expression, typeOf(o.expression), (n as ts.SpreadAssignment).expression));
      if (!ts.isExpression(o)) return n;
      if (ts.isSpreadElement(o) && !isTarget(o)) return f.updateSpreadElement(n as ts.SpreadElement, iterated(o.expression, typeOf(o.expression), wrap("receiver", o.expression, typeOf(o.expression), (n as ts.SpreadElement).expression)));
      const taken = ts.isBinaryExpression(o) && o.operatorToken.kind === K.EqualsToken && !isTarget(o) ? through(o.left) : undefined;
      if (taken && isPattern(taken)) {
        const t = temp(), v = (n as ts.BinaryExpression).right, of = typeOf((o as ts.BinaryExpression).right);
        return f.createCallExpression(f.createParenthesizedExpression(f.createArrowFunction(undefined, undefined, [f.createParameterDeclaration(undefined, undefined, t)], undefined, undefined, f.createBlock([...unfolded(taken, [of], pieces([of]), t), f.createReturnStatement(t)]))), undefined, [v]);
      }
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
          const by = s?.valueDeclaration ?? s?.declarations?.[0], d = by && ts.isIndexSignatureDeclaration(by) ? undefined : by;
          // (a class below gets a property of its own by it)
          if (d && ts.isPropertyDeclaration(d) && ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Static) return f.updateBinaryExpression(m, m.left, m.operatorToken, wrap("stored", t, typeOf(t), m.right));
          if (d && (ts.isPropertyDeclaration(d) || (ts.isParameter(d) && ts.isParameterPropertyDeclaration(d, d.parent)) || (ts.isPropertySignature(d) && ts.isInterfaceDeclaration(d.parent) && (c.getSymbolAtLocation(d.parent.name)?.flags ?? 0) & ts.SymbolFlags.Class))) {
            // (where an accessor has the name too, the field may not be what gets it)
            const setter = (x: ts.Node): boolean => (ts.isSetAccessor(x) && c.getSymbolAtLocation(x.name)?.name === s!.name) || (ts.forEachChild(x, setter) ?? false);
            return f.updateBinaryExpression(m, m.left, m.operatorToken, (setter(file) ? undefined : look("field", d, typeOf(d), m.right)) ?? wrap("stored", t, typeOf(t), m.right));
          }
          // (under an index signature of the class there is no field of that name, nor under one that a type adds to the class's.
          //  The object may be the class itself)
          const of = typeOf(t.expression), own = [of, ...(of.isUnionOrIntersection() ? of.types : [])].some((u) => itself(c, u));
          if ((d && ts.isAccessor(d)) || ((!d || ts.isPropertySignature(d)) && (own || asked(c, of)?.classes.length))) return f.updateBinaryExpression(m, m.left, m.operatorToken, wrap("stored", t, typeOf(t), m.right));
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
        const ps = c.getResolvedSignature(o)?.getParameters() ?? [], m = n as ts.CallExpression | ts.NewExpression, first = o.arguments.findIndex(ts.isSpreadElement);
        // (how many arguments there are, where each spread is of a tuple that says it)
        const each = o.arguments.map((a) => { const t = ts.isSpreadElement(a) ? typeOf(a.expression) : undefined; return !t ? 1 : c.isTupleType(t) && !(t as ts.TupleTypeReference).target.hasRestElement && (t as ts.TupleTypeReference).target.minLength === (t as ts.TupleTypeReference).target.fixedLength ? (t as ts.TupleTypeReference).target.fixedLength : undefined; });
        const count = each.includes(undefined) ? undefined : each.reduce((x: number, y) => x + y!, 0);
        // (from a spread on an argument has its number when the program runs: the looks are laid out for each, and one for all
        //  that come after those)
        const behind = (): ts.Expression => {
          const end = ps[ps.length - 1], d = end?.valueDeclaration, rest = d && ts.isParameter(d) && d.dotDotDotToken ? parts(c.getTypeOfSymbolAtLocation(end!, o)) : [], own = rest.length ? ps.length - 1 : ps.length, at = o.arguments![first]!;
          const front = Math.max(0, ...rest.map((t) => (c.isTupleType(t) ? (t as ts.TupleTypeReference).target.fixedLength : 0)));
          const by = (types: (ts.Type | undefined)[]): ts.Expression => { const x = temp(), l = types.length ? anyOf("argument", at, types, x) : undefined; return l ? f.createArrowFunction(undefined, undefined, [f.createParameterDeclaration(undefined, undefined, x)], undefined, undefined, l) : f.createIdentifier("undefined"); };
          const looks = Array.from({ length: Math.max(0, own + front - first) }, (_, j) => { const k = first + j; return by(k < own ? [c.getTypeOfSymbolAtLocation(ps[k]!, o)] : rest.flatMap((t) => laidOut(t, 1000)[k - own] ?? [])); });
          const others = rest.flatMap((t) => (c.isTupleType(t) ? c.getTypeArguments(t as ts.TypeReference).slice(front).map((u, j) => ((t as ts.TupleTypeReference).target.elementFlags[front + j]! & ts.ElementFlags.Variadic ? c.getIndexTypeOfType(u, ts.IndexKind.Number) : u)) : [c.getIndexTypeOfType(t, ts.IndexKind.Number)]));
          return f.createSpreadElement(run("$G", f.createArrayLiteralExpression(m.arguments!.slice(first)), f.createArrayLiteralExpression(looks), by(others)));
        };
        const args = (first < 0 ? [...m.arguments!] : m.arguments!.slice(0, first)).map((a, i) => {
          const from = o.arguments![i]!;
          const last = ps[ps.length - 1], rest = last?.valueDeclaration && ts.isParameter(last.valueDeclaration) && last.valueDeclaration.dotDotDotToken && i >= ps.length - 1;
          const p = rest ? last : ps[i];
          if (!p) return a;
          const t = c.getTypeOfSymbolAtLocation(p, o);
          return !rest ? wrap("argument", from, t, a) : count === undefined && parts(t).some((u) => c.isTupleType(u) && laidOut(u, 1000)[i - ps.length + 1] !== laidOut(u, 1000)[999]) ? a
            : anyOf("argument", from, parts(t).flatMap((u) => laidOut(u, (count ?? 1000) - ps.length + 1)[i - ps.length + 1] ?? []), a) ?? a;
        });
        if (first >= 0) args.push(behind());
        if (ts.isNewExpression(o)) return f.updateNewExpression(m as ts.NewExpression, (m as ts.NewExpression).expression, m.typeArguments, args);
        return ts.isCallChain(o) ? f.updateCallChain(m as ts.CallChain, (m as ts.CallChain).expression, o.questionDotToken, m.typeArguments, args) : f.updateCallExpression(m as ts.CallExpression, (m as ts.CallExpression).expression, m.typeArguments, args);
      }
      return n;
    };
    return f.updateSourceFile(root, classes(root.statements));
  }]);
  const js = ts.transpileModule(ts.createPrinter().printFile(out.transformed[0]!), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  const external = [...ids].flatMap(([d, n]) => {
    if (!d.getSourceFile().isDeclarationFile || !ts.isClassDeclaration(d) || !d.name) return [];
    let mod = "";
    for (let p: ts.Node | undefined = d.parent; p; p = p.parent)
      if (ts.isModuleDeclaration(p) && ts.isStringLiteral(p.name)) { mod = p.name.text; break; }
    if (mod && !isBuiltin(mod)) return [];
    return [`$E(${n}, ${JSON.stringify(mod)}, ${JSON.stringify(d.name.text)});`];
  }).join("\n");
  return { text: `import { $G, $W, $L, $K, $E, $I } from "./lies.mjs";\n${external ? `${external}\n` : ""}${js.replace(/^#!.*/, "")}`, looks };
}

/** What the program's types say falsely when it runs: the places with the look's kind, and what stood there. */
export function lies(program: ts.Program, file: ts.SourceFile): { lies: Lie[]; looks: number; error: string | undefined; out: string } {
  const { text, looks } = instrument(program, file), { found, error, out } = keeper([RECORDER, text], () => ran(text), (made) => made.out !== undefined);
  return { lies: found.map(([i, seen]) => ({ ...looks[i]!, seen })), looks: looks.length, error, out };
}
function ran(text: string): { found: [number, string][]; error: string | undefined; out: string } {
  const dir = mkdtempSync(join(tmpdir(), "touchstone-lies-"));
  try {
    const record = join(dir, "lies.json");
    writeFileSync(join(dir, "lies.mjs"), RECORDER);
    writeFileSync(join(dir, "program.mjs"), text);
    const p = spawnSync(process.execPath, ["--no-warnings", join(dir, "program.mjs"), record], { encoding: "utf8", timeout: 20_000, maxBuffer: 1 << 28 });
    const error = p.status === 0 ? undefined : (/^\w*Error.*/m.exec(p.stderr)?.[0] ?? `status ${p.status}`);
    return { found: existsSync(record) ? (JSON.parse(readFileSync(record, "utf8")) as [number, string][]) : [], error, out: p.stdout };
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
    // (a variable that a namespace exports is a property of its object)
    if (at(l.kind, l.node) || (l.kind === "variable" && at("field", l.node))) return false;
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
      const ps = d && "parameters" in d ? (d as ts.SignatureDeclaration).parameters.filter((q) => !(ts.isIdentifier(q.name) && q.name.text === "this")) : [];
      return !(ts.isSpreadElement(n) ? ps.slice(i) : ps.slice(i, i + 1)).some((p) => at("parameter", p)) && !before(n as ts.Expression);
    }
    // what is taken apart where it is given has been asked there
    if (l.kind === "receiver" && ts.isParameter(n.parent) && n.parent.name === n) return !at("parameter", n.parent);
    // (a field of a class of the program's has been asked itself)
    if (l.kind === "stored") {
      const a = ts.findAncestor(n, ts.isBinaryExpression), d = c.getSymbolAtLocation(ts.isPropertyAccessExpression(n) ? n.name : (n as ts.ElementAccessExpression).argumentExpression)?.valueDeclaration;
      const set = d && c.getSymbolAtLocation((d as ts.NamedDeclaration).name!)?.declarations?.find(ts.isSetAccessor);
      return !(a && before(a.right)) && !(d && at("field", d)) && !(set?.parameters[0] && at("parameter", set.parameters[0]));
    }
    return true;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2).filter((a) => !a.startsWith("--")).flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".ts")).sort().map((f) => join(p, f)) : [p]));
  let answered = 0, looked = 0, told = 0, bad = 0, others = 0;
  await shared(files.length, (k) => {
    const file = files[k]!, name = `${basename(dirname(file))}/${basename(file)}`;
    try {
      const { program, source } = load(file), r = checkSource(program, source);
      if (r.status === "cannot tell") return { says: [] };
      const o = lies(program, source), quiet = silent(r, o.lies, program), others = quiet.filter((l) => l.others).length;
      return { answered: 1, looks: o.looks, told: o.lies.length - quiet.length, others, bad: quiet.length - others, says: quiet.map((l) => `${l.others ? "silent, with primitives let in" : "SILENT"}  ${name} ${position(l.node)}  ${l.kind} \`${l.text}\` was ${l.seen}${o.error ? `   (ended: ${o.error.slice(0, 60)})` : ""}`) };
    } catch (e) { return { says: [`stopped  ${name}: ${(e as Error).message.split("\n")[0]!.slice(0, 140)}`] }; }
  }, (m: { says: string[]; answered?: number; looks?: number; told?: number; others?: number; bad?: number }) => { for (const s of m.says) console.log(s); answered += m.answered ?? 0; looked += m.looks ?? 0; told += m.told ?? 0; others += m.others ?? 0; bad += m.bad ?? 0; });
  console.log(`\n${files.length} programs, ${answered} answered, ${looked} looks; of what the types said falsely ${told} reported, ${bad} not, ${others} where the type lets primitives in too`);
  process.exitCode = bad ? 1 : 0;
}
