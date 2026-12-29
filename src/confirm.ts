// Is what has been written with tests in it (write.ts) what the answer says? Two questions, asked of each text that is written, so
// that nobody has to believe the writer:
//
//  - Nothing else has changed. The tests are looked for in the text as TypeScript reads it, and without them it is the program's
//    own, letter for letter, and is read the same way. Each test stands around a whole expression of the program, where its value alone is asked for, and
//    each function that has been added gives back what it is given, or throws.
//  - The tests are enough. The text is checked again as any program is, with nothing taken for a test but what JavaScript does by itself
//    (`x!.k` throws where x is undefined), and no goal has come out worse than the answer had it.
//
// What a test costs is a look at the value: `x instanceof A`, or `x ?? ...`.
import ts from "typescript";
import type { GoalResult, Result } from "./check.ts";
import { isAround } from "./around.ts";
import { gives, writtenTarget } from "./lower.ts";

const K = ts.SyntaxKind;
/** What has to be known of an answer to compare another with it, by the places of the goals: the answer itself takes much memory. */
export type Kept = ReadonlyMap<string, number>;
/** How much of a goal is left open. (What is tested throws there, and in what is written it is proved.) */
const RANK: Record<GoalResult["verdict"], number> = { proved: 0, unreached: 0, tested: 0, throws: 0, "in part": 1, open: 2 };
const span = (from: number, to: number): string => `${from} ${to}`;
const note = (worst: Map<string, number>, k: string, rank: number): void => { if (rank > (worst.get(k) ?? -1)) worst.set(k, rank); };
/** (The call of a test stands for what it is given: a goal of that has another kind there. So each goal counts for its place as
 *  well, whatever it asks.) */
export function keep(r: Result): Kept {
  const worst = new Map<string, number>();
  for (const { place: { node, kind }, verdict } of r.goals) {
    const at = span(node.getStart(r.file), node.end);
    note(worst, `${kind} ${at}`, RANK[verdict]);
    note(worst, at, RANK[verdict]);
  }
  return worst;
}

/** A piece of the text that has been added. */
interface Cut { from: number; to: number }
/** The text without its tests: what stands at `starts[i]` in the text stands at `there[i]` in the program. */
export interface Undone { why: string | undefined; tests: number; starts: readonly number[]; there: readonly number[] }
/** Where something in the text stands in the program. */
function back({ starts, there }: Pick<Undone, "starts" | "there">, at: number): number {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid]! <= at) lo = mid; else hi = mid - 1; }
  const to = there[lo]! + at - starts[lo]!, next = there[lo + 1];
  return next === undefined ? to : Math.min(next, to);
}

/** Takes the tests out of the text and compares what is left with the program: the letters, and how TypeScript reads them (what
 *  has been added may part one statement in two). `names`: of the functions that have been added. */
export function undone(program: ts.SourceFile, file: ts.SourceFile, names: ReadonlySet<string>): Undone {
  const cuts: Cut[] = [], semis = new Set<number>(), met = new Set<string>();
  let why: string | undefined, tests = 0;
  const wrong = (n: ts.Node, what: string): void => { const { line, character } = file.getLineAndCharacterOfPosition(n.getStart(file)); why ??= `${line + 1}:${character + 1} ${what}`; };
  const isAdded = (n: ts.Node): n is ts.FunctionDeclaration => ts.isFunctionDeclaration(n) && n.name !== undefined && names.has(n.name.text);
  /** Is it a call of a function that has been added, with so many arguments? */
  const calls = (n: ts.Node, many: number): n is ts.CallExpression => ts.isCallExpression(n) && ts.isIdentifier(n.expression) && names.has(n.expression.text) && n.arguments.length === many && !n.questionDotToken && !n.typeArguments;
  /** What stands in the test, if it is one. */
  const inTest = (n: ts.Node): ts.Expression | undefined => calls(n, 1) ? n.arguments[0]
    : ts.isParenthesizedExpression(n) && ts.isBinaryExpression(n.expression) && n.expression.operatorToken.kind === K.QuestionQuestionToken && calls(n.expression.right, 0) ? n.expression.left : undefined;
  const added = (f: ts.FunctionDeclaration): void => {
    if (met.has(f.name!.text) || !(gives(f) || throws(f))) wrong(f, `${f.name!.text} is no test`);
    met.add(f.name!.text);
    cuts.push({ from: f.getStart(file) - 1, to: f.end + 1 });
    if (file.text[f.getStart(file) - 1] !== "\n" || file.text[f.end] !== "\n") wrong(f, "something stands beside a function that has been added");
  };
  const children = (n: ts.Node): ts.Node[] => { const all: ts.Node[] = []; ts.forEachChild(n, (c) => void all.push(c)); return all; };
  /** `n` in the program, and what is to be the same in the text. */
  const same = (n: ts.Node, w: ts.Node): void => {
    for (let x = inTest(w); x && why === undefined; x = inTest(w)) {
      const from = w.getStart(file);
      // (a line that begins with a parenthesis goes on with the one before it, but for a semicolon)
      if (file.text[from] === "(" && file.text[from - 1] === ";" && !semis.has(from - 1) && program.text[n.getStart(program) - 1] !== ";") semis.add(from - 1);
      cuts.push({ from, to: x.getStart(file) }, { from: x.end, to: w.end });
      if (!ts.isExpression(n) || !valued(n)) wrong(w, "the test is around no value of the program's");
      tests++;
      w = x;
    }
    if (why !== undefined) return;
    const of = children(n), are = children(w).filter((c) => { if (!isAdded(c)) return true; added(c); return false; });
    if (n.kind !== w.kind) return wrong(w, "it is read otherwise than in the program");
    let k = 0;
    for (const c of are) {
      if (ts.isEmptyStatement(c) && (k >= of.length || !ts.isEmptyStatement(of[k]!)) && file.text[c.end] === "(") continue;
      if (k >= of.length) return wrong(c, "it is not in the program");
      same(of[k++]!, c);
    }
    if (k < of.length) wrong(w, "something of the program's is missing");
  };
  if ((file as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length) why = "it is no TypeScript";
  same(program, file);
  for (const at of semis) cuts.push({ from: at, to: at + 1 });
  cuts.sort((a, b) => a.from - b.from || a.to - b.to);
  const starts: number[] = [0], there: number[] = [0];
  let left = "", from = 0;
  for (const c of cuts) {
    if (c.from < from) why ??= "two tests stand over one another";
    left += file.text.slice(from, c.from);
    from = c.to;
    starts.push(c.from, c.to);
    there.push(left.length, left.length);
  }
  left += file.text.slice(from);
  if (left !== program.text) { let i = 0; while (left[i] === program.text[i]) i++; const { line, character } = program.getLineAndCharacterOfPosition(Math.min(i, program.text.length)); why ??= `something besides the tests is not as it was at ${line + 1}:${character + 1}`; }
  return { why, tests, starts, there };
}
/** Is the expression there for its value alone? Not where something is stored or deleted, nor where a call takes its `this` from it or
 *  a chain goes on behind it. */
function valued(n: ts.Expression): boolean {
  let e: ts.Expression = n, of: ts.Expression = n;
  while (isAround(e.parent)) e = e.parent;
  while (isAround(of)) of = of.expression;
  const p = e.parent, member = ts.isPropertyAccessExpression(of) || ts.isElementAccessExpression(of);
  if ((ts.isCallExpression(p) && p.expression === e) || (ts.isTaggedTemplateExpression(p) && p.tag === e)) { if (member) return false; }
  let c: ts.Node = n;
  while (ts.isNonNullExpression(c.parent)) c = c.parent;
  if (ts.isOptionalChain(n) && ts.isOptionalChain(c.parent) && c.parent.expression === c) return false;
  if (writtenTarget(e)) return false;
  if (ts.isBinaryExpression(p) && p.left === e && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) return false;
  return !((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken)) && !ts.isDeleteExpression(p);
}
/** `function f(): never { while (true) (null as any).f; }`: reading something of null throws, always. */
function throws(f: ts.FunctionDeclaration): boolean {
  const s = f.body?.statements[0];
  if (f.parameters.length || f.asteriskToken || f.modifiers || f.body?.statements.length !== 1 || !s || !ts.isWhileStatement(s) || s.expression.kind !== K.TrueKeyword || !ts.isExpressionStatement(s.statement)) return false;
  let e: ts.Expression = s.statement.expression;
  if (!ts.isPropertyAccessExpression(e) || ts.isOptionalChain(e)) return false;
  for (e = e.expression; isAround(e);) e = e.expression;
  return e.kind === K.NullKeyword;
}

/** What has come out worse in the answer for the text, or `undefined`. */
export function worse(was: Kept, is: Result, how: Undone): string | undefined {
  if (is.fault || is.status === "cannot tell") return `it cannot tell what is written: ${is.fault ?? is.gaps[0]?.why}`;
  for (const { place: { node, kind, name }, verdict } of is.goals) {
    const rank = RANK[verdict];
    if (!rank) continue;
    // (what stands in a function that has been added has no place in the program: nothing may be open there)
    const at = span(back(how, node.getStart(is.file)), back(how, node.end)), before = was.get(`${kind} ${at}`) ?? was.get(at) ?? 0;
    if (rank > before) { const { line, character } = is.file.getLineAndCharacterOfPosition(node.getStart(is.file)); return `${line + 1}:${character + 1} the ${kind} \`${name.slice(0, 60)}\` is ${verdict} there, and was not`; }
  }
  return undefined;
}
