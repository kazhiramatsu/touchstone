// What Node makes of a program's text, beside what TypeScript makes of it.
//
// The lowering takes a program as TypeScript translates it. Node blanks the types out and runs what is left, and where a
// line then goes on that had ended before, it runs another program:
//
//     const current: Cart = cart          const current       = cart
//     type Key = keyof Cart
//     ;["items"].map(f)                    ["items"].map(f)          // cart["items"].map(f)
//
// So the two texts are read as JavaScript and held against each other, node by node.
import { stripTypeScriptTypes } from "node:module";
import process from "node:process";
import ts from "typescript";

const K = ts.SyntaxKind;

/** TypeScript's own translation. `asWritten`: with the imports that nothing uses, which Node keeps. */
export const javascript = (text: string, target = ts.ScriptTarget.ES2022, asWritten = false): string => ts.transpileModule(text, { compilerOptions: { target, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: asWritten } }).outputText;

/** Node's. `strip`: the text without its types. `transform`: for what types alone do not explain (an enum, a parameter
 *  property), which Node runs only when it is told to. Undefined where Node does not run the program in this way. */
export function nodes(text: string, mode: "strip" | "transform"): string | undefined {
  const warn = process.emitWarning;
  process.emitWarning = () => { };             // (that the function is an experiment is said once for every process)
  try { return stripTypeScriptTypes(text, { mode }); } catch { return undefined; } finally { process.emitWarning = warn; }
}

const empty = (n: ts.Node): boolean => n.kind === K.EmptyStatement || n.kind === K.SemicolonClassElement ||
  (ts.isExportDeclaration(n) && !n.moduleSpecifier && n.exportClause !== undefined && ts.isNamedExports(n.exportClause) && n.exportClause.elements.length === 0);
/** The nodes directly in the node, without what changes nothing: parentheses, lone semicolons, `export {}`. */
function parts(n: ts.Node): ts.Node[] {
  const out: ts.Node[] = [];
  ts.forEachChild(n, (c) => { if (!empty(c)) { while (ts.isParenthesizedExpression(c)) c = c.expression; out.push(c); } });
  return out;
}
/** The first node of `a` that is another in `b`. */
export function unlike(a: ts.Node, b: ts.Node): ts.Node | undefined {
  const text = (n: ts.Node): string | undefined => (ts.isIdentifier(n) || ts.isPrivateIdentifier(n) || ts.isLiteralExpression(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n) ? n.text : undefined);
  const operator = (n: ts.Node): number => (ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n) ? n.operator : n.flags & ts.NodeFlags.BlockScoped);      // (`let`, `const`)
  if (a.kind !== b.kind || text(a) !== text(b) || operator(a) !== operator(b)) return a;
  const x = parts(a), y = parts(b);
  for (const [i, n] of x.entries()) { const d = y[i] ? unlike(n, y[i]) : n; if (d) return d; }
  return x.length < y.length ? a : undefined;
}

/** Where Node reads something else than TypeScript, by the position in the file. `transformed`: Node does not run the
 *  program with its types blanked out, but may do with `--experimental-transform-types`, and then goes its own way with
 *  names (see `Lowering.namedOtherwise`). */
export function readByNode(file: ts.SourceFile): { otherwise?: number; transformed?: boolean } {
  const stripped = nodes(file.text, "strip");
  if (stripped === undefined) return { transformed: true };
  const read = (text: string): ts.SourceFile => ts.createSourceFile("read.js", text, ts.ScriptTarget.ES2022, undefined, ts.ScriptKind.JS);
  const a = read(stripped), d = unlike(a, read(javascript(file.text, ts.ScriptTarget.ESNext, true)));      // (nothing of JavaScript's is written in an older way)
  if (!d) return {};
  // (what Node blanks out leaves every line and column where it was)
  const { line, character } = a.getLineAndCharacterOfPosition(d.getStart(a)), starts = file.getLineStarts();
  return { otherwise: Math.min((starts[line] ?? 0) + character, file.end) };
}
