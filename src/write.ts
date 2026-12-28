// The program with the tests in it that its casts stand for (`check --tested-casts --write=OUT`).
//
//     return held as Name;       return $isName(held) as Name;
//
//     function $isName<T>(x: T | {} | null | undefined): T { if (x === undefined || x === null || x instanceof Name) return x as any; throw new TypeError("no Name"); }
//
// (From that type TypeScript still knows what the function gives, and nobody has claimed yet that it was given a Name.) Where
// the cast may run before the class is made, the test catches what `instanceof` throws there, a ReferenceError, and throws
// its TypeError: nothing is a Name yet.
// Only the casts that the answer lists get one; the others are proved. Nothing here has to be believed: what is written needs
// no option any more and is asked as it stands, and nothing in it is open that was not open before (confirm.ts).
import ts from "typescript";
import { isTest, type Result } from "./check.ts";
import { classGoals, tyAcceptsNullish } from "./ir.ts";
import { isAround } from "./around.ts";
import { canTestNonNull, inPattern, type Lowered, type Place } from "./lower.ts";
import { refers, runsAsMade } from "./bundle.ts";

/** The text with its tests, how many they are, and the casts where none can be put: so long as there are any, the text is no
 *  program of which the answer holds. `names`: of the functions that have been added. */
export interface Written { text: string; tests: number; without: { node: ts.Node; why: string }[]; names: ReadonlySet<string> }
/** Why no test can be put there. */
class NoPlace extends Error { }

const K = ts.SyntaxKind;

/** The expression whose value has to be tested for the goal at `n`: what is cast, or the call that gives a T. */
function tested(n: ts.Expression, l: Lowered): ts.Expression {
  const of = isAround(n) ? n.expression : n;
  let e: ts.Expression = n, c = of;
  while (isAround(e.parent)) e = e.parent;
  while (isAround(c)) c = c.expression;
  const p = e.parent;
  // (`(x.y as A) = v` is asked for v; in a pattern that is assigned to, v is a default, and what is stored is the element)
  if (ts.isBinaryExpression(p) && p.left === e && p.operatorToken.kind === K.EqualsToken) { if (inPattern(p)) throw new NoPlace("it is a pattern's target, with a default"); return p.right; }
  const stored = (ts.isBinaryExpression(p) && p.left === e && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) || ts.isPostfixUnaryExpression(p) ||
    (ts.isPrefixUnaryExpression(p) && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken));
  if (stored || ts.isDeleteExpression(p) || !l.valueOf.has(n)) throw new NoPlace("something is stored there");
  if (ts.isCallExpression(p) && p.expression === e && (ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c))) throw new NoPlace("it is called with its object there");
  if (of === n && ts.isOptionalChain(n) && ts.isOptionalChain(n.parent) && n.parent.expression === n) throw new NoPlace("a chain goes on behind it");
  return of;
}

/** Does inserting `(` at `n.getStart(file)` need a leading `;` to prevent ASI from merging with the previous statement? */
function needsSemi(n: ts.Node, file: ts.SourceFile): boolean {
  const start = n.getStart(file);
  let cur: ts.Node = n;
  while (cur.parent && cur.parent.getStart(file) === start && !ts.isStatement(cur)) cur = cur.parent;
  if (!ts.isExpressionStatement(cur)) return false;
  const p = cur.parent;
  if (!ts.isBlock(p) && !ts.isSourceFile(p) && !ts.isModuleBlock(p) && !ts.isCaseOrDefaultClause(p)) return false;
  return p.statements.indexOf(cur) > 0;
}
/** Does the class run code of the program's as it is made? Then an instance of it may be asked for while its name is not
 *  there yet, the name of a declaration as well: that stands for the class once the class is made. */
const runs = (d: ts.Node | undefined): boolean => d !== undefined && ts.isClassLike(d) && runsAsMade(d);

/** Where a function declaration's name is called or read, if nothing else has its name: the function runs only from there. */
type Calls = (f: ts.FunctionDeclaration) => ts.Identifier[] | undefined;
/** Does the code at `n` run only once the class has been made, so that its name stands for it there? What a function declaration
 *  holds runs where its name is called or read (it is made where its block begins); what any other function holds runs once the
 *  function is made, where it stands; the rest of a statement of the class's block runs where the statement does. A member of
 *  the class itself runs once the class has been made, but for what the class runs as it is made, where its name does not
 *  stand for it yet. (`seen`: the functions asked for already, whose calls from outside are being asked.) */
function after(n: ts.Node, c: Named, calls: Calls, seen = new Set<ts.Node>()): boolean {
  for (let m = n; m.parent; m = m.parent) {
    if (ts.isFunctionDeclaration(m)) {
      if (seen.has(m)) return true;
      seen.add(m);
      const by = calls(m);
      return by !== undefined && by.every((r) => inside(r, m) || after(r, c, calls, seen));
    }
    if (m.parent === c.cls) return later(n, m, c.cls);
    // (in the class's own statement, `const Named = class { }, n = x as Named`, what is declared after it runs after it)
    if (m.parent === c.block) return m === c.by ? ts.isVariableStatement(m) && m.declarationList.declarations.some((d) => d.pos >= c.cls.parent.end && inside(n, d)) : m.pos >= c.by.end;
  }
  return false;
}
/** Is the code at `n`, in the part `m` of the class `d`, run after the class is made: in a method, an accessor, the constructor or
 *  a field of an instance, and not in what is made with the class (a static member, a computed name, a decorator)? Unless the
 *  class runs code of the program's as it is made, or has a decorator, which is given its methods. */
function later(n: ts.Node, m: ts.Node, d: ts.ClassLikeDeclaration): boolean {
  if (!ts.isClassElement(m) || ts.isClassStaticBlockDeclaration(m) || (ts.canHaveModifiers(m) && ts.getModifiers(m)?.some((x) => x.kind === K.StaticKeyword))) return false;
  if (m.name && ts.isComputedPropertyName(m.name) && inside(n, m.name)) return false;
  return !runs(d) && !ts.getDecorators(d) && !d.members.some((x) => ts.canHaveDecorators(x) && ts.getDecorators(x));
}

/** Where the class can be named, and how: the statement that declares it stands in a block. */
interface Named { name: string; by: ts.Node; block: ts.Node; cls: ts.ClassLikeDeclaration }
function named(d: ts.Node | undefined): Named {
  const v = d && ts.isClassExpression(d) && ts.isVariableDeclaration(d.parent) && ts.isVariableStatement(d.parent.parent.parent) && d.parent.parent.flags & ts.NodeFlags.Const ? d.parent : undefined;
  const name = (v ?? (d && ts.isClassDeclaration(d) ? d : undefined))?.name;
  if (!name || !ts.isIdentifier(name)) throw new NoPlace("its class has no name");
  const by = v ? v.parent.parent : d!;
  return { name: name.text, by, block: ts.isCaseOrDefaultClause(by.parent) ? by.parent.parent : by.parent, cls: d as ts.ClassLikeDeclaration };
}

/** What gives a name to a value. */
const DECLARES = new Set([K.VariableDeclaration, K.Parameter, K.BindingElement, K.FunctionDeclaration, K.FunctionExpression, K.ClassDeclaration, K.ClassExpression, K.EnumDeclaration, K.ModuleDeclaration,
  K.ImportClause, K.ImportSpecifier, K.NamespaceImport, K.ImportEqualsDeclaration]);

/** The program's text with a test for each cast that has to have one. */
export function withTests(r: Result): Written {
  const { file, lowered: l } = r, { classes } = l.program, decls = new Map([...l.classOf].map(([n, c]) => [c, n]));
  // how often each name is declared for a value, and that none here begins like those that are added
  const declared = new Map<string, number>(), assigned = new Set<string>(), names = new Map<string, ts.Identifier[]>();
  let $ = "$";
  // (the names that something is stored into, also in a pattern)
  const into = (t: ts.Node): void => {
    while (isAround(t)) t = t.expression;
    if (ts.isIdentifier(t)) assigned.add(t.text);
    else if (ts.isArrayLiteralExpression(t)) t.elements.forEach(into);
    else if (ts.isObjectLiteralExpression(t)) for (const p of t.properties) into(ts.isPropertyAssignment(p) ? p.initializer : ts.isShorthandPropertyAssignment(p) ? p.name : ts.isSpreadAssignment(p) ? p.expression : p);
    else if (ts.isSpreadElement(t)) into(t.expression);
    else if (ts.isBinaryExpression(t) && t.operatorToken.kind === K.EqualsToken) into(t.left);
  };
  const look = (n: ts.Node): void => {
    if (ts.isIdentifier(n)) {
      while (n.text.startsWith(`${$}is`)) $ += "$";
      if (refers(n) && !ts.isPartOfTypeNode(n)) names.set(n.text, [...(names.get(n.text) ?? []), n]);
    }
    const name = DECLARES.has(n.kind) ? (n as ts.NamedDeclaration).name : undefined;
    if (name && ts.isIdentifier(name)) declared.set(name.text, (declared.get(name.text) ?? 0) + 1);
    if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) into(n.left);
    if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken)) into(n.operand);
    if ((ts.isForOfStatement(n) || ts.isForInStatement(n)) && !ts.isVariableDeclarationList(n.initializer)) into(n.initializer);
    ts.forEachChild(n, look);
  };
  look(file);
  // (its name stands for it in its block alone, and in a case of a `switch` in all of them; where something else in there has the
  //  name too, its names are asked as well. An overloaded function is declared by each of its signatures)
  const calls: Calls = (f) => {
    const scope = ts.isCaseOrDefaultClause(f.parent) ? f.parent.parent : f.parent, name = f.name;
    return name && (names.get(name.text) ?? []).filter((r) => inside(r, scope) && !(ts.isFunctionDeclaration(r.parent) && r.parent.name === r && r.parent.parent === f.parent));
  };
  const below = (c: number, goal: readonly number[]): boolean => { for (let q = classes[c]!.parent; q !== null; q = classes[q]!.parent) if (goal.includes(q)) return true; return false; };
  const tests = new Map<string, string>(), put: { at: number; kind: 0 | 1 | 2; start: number; end: number; outerEnd: number; text: string; semi?: boolean }[] = [];
  const without: Written["without"] = [];
  let many = 0;
  const around = (cast: ts.Node, of: ts.Expression, f: string): void => {
    const start = of.getStart(file);
    put.push({ at: start, kind: 2, start, end: of.end, outerEnd: cast.end, text: `${f}(` }, { at: of.end, kind: 0, start, end: of.end, outerEnd: cast.end, text: ")" });
    many++;
  };
  // (a test throws the library's TypeError, by its name)
  const itsName = (): void => { if (declared.has("TypeError") || assigned.has("TypeError")) throw new NoPlace("something else has the name TypeError"); };
  const one = (place: Place): void => {
    if (place.kind === "nonnull") {
      const nn = place.node as ts.NonNullExpression;
      if (!canTestNonNull(nn)) throw new NoPlace("no non-null test can be put there");
      const key = "!nonnull";
      let f = tests.get(key);
      if (f === undefined) {
        f = `${$}isNonNull`;
        while ([...tests.values()].includes(f)) f += "_";
        tests.set(key, f);
        put.push({ at: file.end, kind: 1, start: file.end, end: file.end, outerEnd: file.end, text: `\nfunction ${f}(): never { while (true) (null as any).${f}; }\n` });
      }
      const of = nn.expression, start = of.getStart(file);
      put.push({ at: start, kind: 2, start, end: of.end, outerEnd: nn.end, text: "(", semi: needsSemi(nn, file) }, { at: of.end, kind: 0, start, end: of.end, outerEnd: nn.end, text: ` ?? ${f}())` });
      many++;
      return;
    }
    // (the classes are asked for in the order of their numbers, which is that of the statements that make them: where an
    //  instance of one is asked for, those before it have been made)
    const of = tested(place.node as ts.Expression, l);
    if (place.numbers) {
      const { members, flags, ranges, undef, null: nil } = place.numbers, key = JSON.stringify(place.numbers), what = (l.typeNames.get(place.goal!) ?? "").match(/[A-Za-z_]\w*/g)?.filter((k) => k !== "undefined" && k !== "null").slice(0, 3) ?? ["Number"];
      itsName();
      let f = tests.get(key);
      if (f === undefined) {
        f = `${$}is${what.join("Or")}`;
        while ([...tests.values()].includes(f)) f += "_";
        tests.set(key, f);
        const asked = [...(undef ? ["x === undefined"] : []), ...(nil ? ["x === null"] : []), ...members.map((k) => `x === ${k}`), ...flags.flatMap((b) => [...new Set([0, ~b])].map((is) => `typeof x === "number" && (x | 0) === x && (x & ${~b}) === ${is}`)), ...ranges.map(([a, b]) => `typeof x === "number" && (x | 0) === x && x >= ${a} && x <= ${b}`)];
        const text = `function ${f}<T>(x: T | {} | undefined | null): T${undef ? " | undefined" : ""}${nil ? " | null" : ""} { if (${asked.join(" || ")}) return x as any; throw new TypeError("no ${what.join(" or ")}"); }`;
        put.push({ at: file.end, kind: 1, start: file.end, end: file.end, outerEnd: file.end, text: `\n${text}\n` });
      }
      around(place.node, of, f);
      return;
    }
    const cls = place.goal !== undefined ? classGoals(l.program, place.goal) : undefined;
    if (!cls) throw new NoPlace("its type is not a class");
    const goal = [...new Set(cls.filter((c) => !below(c, cls)).map((c) => l.copies.get(c) ?? c))], all = goal.map((c) => named(decls.get(c)));
    // (the function stands where all of them can be named, and has to be seen from here)
    const inner = all.filter((c) => c.block !== file).sort((a, b) => (a.block.end - a.block.pos) - (b.block.end - b.block.pos))[0], block = inner?.block ?? file;
    if (inner && all.some((c) => declared.get(c.name) !== 1)) throw new NoPlace("something else has the name of its class");
    if (all.some((c) => !inside(block, c.block))) throw new NoPlace("its classes cannot be named in one place");
    if (!inside(place.node, block)) throw new NoPlace("its class cannot be named there");
    // (`instanceof` asks the class that the name stands for there and then: an instance of a class that is made again, at
    //  another call, is not one of it; a class in a case may not be made yet where another case is; and a name may be given
    //  something else)
    if (goal.some((c) => !classes[c]!.once)) throw new NoPlace("its class is made again where it stands");
    if (goal.some((c) => runs(decls.get(c)))) throw new NoPlace("its class runs code as it is made, before its name stands for it");
    if (all.some((c) => ts.isCaseBlock(c.block))) throw new NoPlace("its class stands in a case");
    if (all.some((c) => assigned.has(c.name))) throw new NoPlace("the name of its class is assigned");
    // (where a class has not been made yet, its name throws a ReferenceError: nothing is an instance of it yet, and the test
    //  throws its TypeError there as well)
    const u = tyAcceptsNullish(l.program, place.goal!, "undef"), nu = tyAcceptsNullish(l.program, place.goal!, "null");
    const early = all.some((c) => !after(place.node, c, calls)), key = goal.join(" ") + (early ? " early" : "") + (u ? " u" : "") + (nu ? " n" : "");
    itsName();
    let f = tests.get(key);
    if (f === undefined) {
      const names = all.map((c) => c.name);
      f = `${$}is${names.slice(0, 3).join("Or")}`;
      while ([...tests.values()].includes(f)) f += "_";
      tests.set(key, f);
      const of = names.map((c) => `x instanceof ${c}`).join(" || "), no = `throw new TypeError("no ${names.join(" or ") || "such thing"}");`;
      const nullish = [...(u ? ["x === undefined"] : []), ...(nu ? ["x === null"] : [])];
      // (what may be given to it is anything: `answer` in src/lower.ts asks nothing of a call that stands there)
      const param = "T | {} | undefined | null", gives = `T${u ? " | undefined" : ""}${nu ? " | null" : ""}`;
      // (a type that no value has asks for no class: then nothing is let through)
      const letIn = (asked: string): string => (asked && `if (${asked}) return x as any; `);
      const text = early ? `function ${f}<T>(x: ${param}): ${gives} { ${letIn(nullish.join(" || "))}try { ${letIn(of)}} catch { } ${no} }`
        : `function ${f}<T>(x: ${param}): ${gives} { ${letIn([...nullish, of].filter((t) => t).join(" || "))}${no} }`;
      const pos = inner ? inner.by.end : file.end;
      put.push({ at: pos, kind: 1, start: pos, end: pos, outerEnd: pos, text: `\n${text}\n` });
    }
    around(place.node, of, f);
  };
  for (const { verdict, place } of r.goals) if (verdict === "tested" || (verdict === "open" && isTest(place, l.program))) try { one(place); } catch (e) { if (!(e instanceof NoPlace)) throw e; without.push({ node: place.node, why: e.message }); }
  // closes before standalone defs before opens; among closes inner first; among opens outer first
  put.sort((a, b) => a.at - b.at || a.kind - b.kind || (a.kind === 0 ? (b.start - a.start || a.outerEnd - b.outerEnd) : a.kind === 2 ? (b.end - a.end || b.outerEnd - a.outerEnd) : 0));
  for (let i = 0; i < put.length; i++) {
    const x = put[i]!;
    if (x.kind === 2 && x.semi && x.text.startsWith("(") && (i === 0 || put[i - 1]!.at !== x.at || put[i - 1]!.kind !== 2)) x.text = `;${x.text}`;
  }
  let text = "", from = 0;
  for (const x of put) { text += file.text.slice(from, x.at) + x.text; from = x.at; }
  return { text: text + file.text.slice(from), tests: many, without, names: new Set(tests.values()) };
}
const inside = (n: ts.Node, p: ts.Node): boolean => p.pos <= n.pos && n.end <= p.end;
