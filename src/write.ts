// The program with the tests in it that its casts stand for (`check --tested-casts --write=OUT`).
//
//     return held as Name;       return $isName(held) as Name;
//
//     function $isName<T>(x: T | {} | null | undefined): T { if (x === undefined || x === null || x instanceof Name) return x as any; throw new TypeError("no Name"); }
//
// (From that type TypeScript still knows what the function gives, and nobody has claimed yet that it was given a Name.)
// Only the casts that the answer lists get one; the others are proved. Nothing here has to be believed: what is written needs
// no option any more and is asked as it stands, and nothing in it is open that was not open before. (tests/held.ts asks that
// of every program, and so holds the option to what it says.)
import ts from "typescript";
import type { Result } from "./check.ts";
import type { Lowered, Place } from "./lower.ts";
import { runsAsMade } from "./bundle.ts";

/** The text with its tests, how many they are, and the casts where none can be put: so long as there are any, the text is no
 *  program of which the answer holds. */
export interface Written { text: string; tests: number; without: { node: ts.Node; why: string }[] }
/** Why no test can be put there. */
class NoPlace extends Error { }

const K = ts.SyntaxKind;
const isAround = (p: ts.Node): p is ts.ParenthesizedExpression | ts.AsExpression | ts.NonNullExpression | ts.SatisfiesExpression | ts.TypeAssertion =>
  ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isNonNullExpression(p) || ts.isSatisfiesExpression(p) || ts.isTypeAssertionExpression(p);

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

/** Is it the left of `=`, or a target in a pattern there or in `for..of`? */
function written(n: ts.Node): boolean {
  const p = n.parent;
  return (ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind === K.EqualsToken) || ((ts.isForOfStatement(p) || ts.isForInStatement(p)) && p.initializer === n) || inPattern(n);
}
/** Does it stand in a pattern that is assigned to? */
function inPattern(n: ts.Node): boolean {
  const p = n.parent;
  if (ts.isArrayLiteralExpression(p) || ts.isSpreadElement(p) || isAround(p)) return written(p);
  return ((ts.isPropertyAssignment(p) && p.initializer === n) || ts.isShorthandPropertyAssignment(p) || ts.isSpreadAssignment(p)) && written(p.parent);
}
/** Does the class run code of the program's as it is made? Then an instance of it may be asked for while its name is not
 *  there yet, the name of a declaration as well: that stands for the class once the class is made. */
const runs = (d: ts.Node | undefined): boolean => d !== undefined && ts.isClassLike(d) && runsAsMade(d);

/** Where the class can be named, and how: the statement that declares it stands in a block. */
interface Named { name: string; by: ts.Node; block: ts.Node }
function named(d: ts.Node | undefined): Named {
  const v = d && ts.isClassExpression(d) && ts.isVariableDeclaration(d.parent) && ts.isVariableStatement(d.parent.parent.parent) && d.parent.parent.flags & ts.NodeFlags.Const ? d.parent : undefined;
  const name = (v ?? (d && ts.isClassDeclaration(d) ? d : undefined))?.name;
  if (!name || !ts.isIdentifier(name)) throw new NoPlace("its class has no name");
  const by = v ? v.parent.parent : d!;
  return { name: name.text, by, block: ts.isCaseOrDefaultClause(by.parent) ? by.parent.parent : by.parent };
}

/** What gives a name to a value. */
const DECLARES = new Set([K.VariableDeclaration, K.Parameter, K.BindingElement, K.FunctionDeclaration, K.FunctionExpression, K.ClassDeclaration, K.ClassExpression, K.EnumDeclaration, K.ModuleDeclaration,
  K.ImportClause, K.ImportSpecifier, K.NamespaceImport, K.ImportEqualsDeclaration]);

/** The program's text with a test for each cast that has to have one. */
export function withTests(r: Result): Written {
  const { file, lowered: l } = r, { classes } = l.program, decls = new Map([...l.classOf].map(([n, c]) => [c, n]));
  // how often each name is declared for a value, and that none here begins like those that are added
  const declared = new Map<string, number>(), assigned = new Set<string>();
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
    if (ts.isIdentifier(n)) while (n.text.startsWith(`${$}is`)) $ += "$";
    const name = DECLARES.has(n.kind) ? (n as ts.NamedDeclaration).name : undefined;
    if (name && ts.isIdentifier(name)) declared.set(name.text, (declared.get(name.text) ?? 0) + 1);
    if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) into(n.left);
    if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken)) into(n.operand);
    if ((ts.isForOfStatement(n) || ts.isForInStatement(n)) && !ts.isVariableDeclarationList(n.initializer)) into(n.initializer);
    ts.forEachChild(n, look);
  };
  look(file);
  const below = (c: number, goal: readonly number[]): boolean => { for (let q = classes[c]!.parent; q !== null; q = classes[q]!.parent) if (goal.includes(q)) return true; return false; };
  const tests = new Map<string, string>(), put: { at: number; end: number; text: string }[] = [];        // (`end`: of what it opens; 0 for what stands by itself)
  const without: Written["without"] = [];
  let many = 0;
  const one = (place: Place): void => {
    // (the classes are asked for in the order of their numbers, which is that of the statements that make them: where an
    //  instance of one is asked for, those before it have been made)
    const of = tested(place.node as ts.Expression, l), goal = place.goal!.filter((c) => !below(c, place.goal!)), all = goal.map((c) => named(decls.get(c))), key = goal.join(" ");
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
    let f = tests.get(key);
    if (f === undefined) {
      const names = all.map((c) => c.name);
      f = `${$}is${names.slice(0, 3).join("Or")}`;
      while ([...tests.values()].includes(f)) f += "_";
      tests.set(key, f);
      const text = `function ${f}<T>(x: T | {} | null | undefined): T { if (${["x === undefined", "x === null", ...names.map((c) => `x instanceof ${c}`)].join(" || ")}) return x as any; throw new TypeError("no ${names.join(" or ") || "such thing"}"); }`;
      put.push({ at: inner ? inner.by.end : file.end, end: 0, text: `\n${text}\n` });
    }
    put.push({ at: of.getStart(file), end: of.end, text: `${f}(` }, { at: of.end, end: 0, text: ")" });
    many++;
  };
  for (const { verdict, place } of r.goals) if (verdict === "tested") try { one(place); } catch (e) { if (!(e instanceof NoPlace)) throw e; without.push({ node: place.node, why: e.message }); }
  // what ends comes before what begins at the same place, and of what begins there the longest first
  put.sort((a, b) => a.at - b.at || (a.end === 0 ? -1 : b.end === 0 ? 1 : b.end - a.end));
  let text = "", from = 0;
  for (const x of put) { text += file.text.slice(from, x.at) + x.text; from = x.at; }
  return { text: text + file.text.slice(from), tests: many, without };
}
const inside = (n: ts.Node, p: ts.Node): boolean => p.pos <= n.pos && n.end <= p.end;
