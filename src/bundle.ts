// A program of several modules as one text, which is what the checker reads.
//
// The modules that the entry needs stand one behind the other, in the order in which they run. What one imports from
// another is the other's own name here, so `import` and `export` go; types and casts stay, for they are what is asked.
// Nothing is printed anew: the text is the modules' own but for the names that had to change, and each part of it knows
// where it came from. A name changes only where two would meet, as a class and a function are asked for theirs.
// (An element of JSX is written as the call that it stands for: jsx.ts.)
//
// What this cannot say as one module it leaves as it is (a namespace that is used as a value, an `import()`), and the
// lowering has no rule for it.
import ts from "typescript";
import { dirname, relative, resolve } from "node:path";
import { isAround } from "./around.ts";
import { callOf, isElement, jsxOptions, pathsOf, replaced, typeText, unsaid, write as writeCall, type Path } from "./jsx.ts";

const K = ts.SyntaxKind;

/** A module as it was before: its name, its text and its lines. (No more of it is kept: its tree, with the program and the
 *  checker that the tree belongs to, takes as much memory as those of the text that all have become.) */
export type Module = Pick<ts.SourceFile, "fileName" | "text" | "getLineStarts" | "getLineAndCharacterOfPosition">;
function plainly(f: ts.SourceFile): Module {
  const { fileName, text } = f, starts = f.getLineStarts();
  return { fileName, text, getLineStarts: () => starts, getLineAndCharacterOfPosition: (pos) => { const line = Math.max(0, starts.findLastIndex((s) => s <= pos)); return { line, character: pos - starts[line]! }; } };
}
/** Where a place of the joined text comes from, and what its names were. */
export interface Joined {
  text: string;
  /** The modules in the order in which they run, the entry last. */
  files: readonly Module[];
  /** Those of them that only types are taken from: they would not run. */
  still: ReadonlySet<Module>;
  /** The file and the position there. (`last`: of something that was written instead, its last character.) */
  origin(pos: number, last?: boolean): { file: Module; pos: number };
  /** The other way: where that position stands in the joined text. */
  position(file: Module, pos: number): number | undefined;
  /** The names that were given here, with those that the modules have. */
  names: ReadonlyMap<string, string>;
  /** Where the text has what the entry exports as `then`, if it does: whoever imports the entry calls that. (The text itself
   *  exports nothing.) */
  then: number | undefined;
  /** What the entry exports, by the names that the text has for it. */
  exported: ReadonlySet<string>;
  /** What a module that is not read may import from the program's (`besides`), by those names. */
  open: ReadonlySet<string>;
  /** Is there an import that has no rule, which the text says in its place? */
  unsaid: boolean;
  /** Where the imports begin that are left in the text though the module is one of the program's: of a namespace that is used
   *  as a value. */
  spaces: ReadonlySet<number>;
  /** Is there an element in it that stands for no call (jsx.ts)? */
  elements: boolean;
  /** The parameters in elements that have their types from where they stand: where each is, what that was, and in which element. */
  given: readonly { at: number; type: string; element: string }[];
  /** By which function TypeScript's translation of the modules calls the others. */
  options: ts.CompilerOptions;
}

type Naming = ts.ImportDeclaration | ts.ExportDeclaration | ts.ImportEqualsDeclaration;
const isNaming = (s: ts.Node): s is Naming => fromOf(s) !== undefined || ts.isExportDeclaration(s);
/** The statements of the module that do something else where the modules run each other by `require`, as they do where one of them says
 *  `export =`, than as one text: there each runs where the statement stands, and not first; what is handed over is one value, which
 *  takes the place of the module; and `this`, `module` and `exports` are there. */
function asRequired(f: ts.SourceFile, runs: ReadonlySet<ts.Statement>, local: (e: ts.Expression | undefined) => ts.SourceFile | undefined, assignedBy: (f: ts.SourceFile) => ts.Symbol | undefined, above: (s: ts.Statement) => Read, checker: ts.TypeChecker): ts.Statement[] {
  let run = false;
  const theirs = (n: ts.Node, own = false): boolean => {
    if (n.kind === K.ThisKeyword) return !own;
    if (ts.isIdentifier(n) && (n.text === "module" || n.text === "exports" || n.text === "require") && refers(n)) {
      const s = ts.isShorthandPropertyAssignment(n.parent) ? checker.getShorthandAssignmentValueSymbol(n.parent) : checker.getSymbolAtLocation(n);
      return !s?.declarations?.some((d) => d.getSourceFile() === f && !ts.findAncestor(d, (p) => modified(p, K.DeclareKeyword) !== undefined));
    }
    const its = (ts.isFunctionLike(n) && !ts.isArrowFunction(n)) || ts.isClassStaticBlockDeclaration(n) || ts.isPropertyDeclaration(n);
    return !ts.isTypeNode(n) && (ts.forEachChild(n, (c) => theirs(c, own || (its && !ts.isDecorator(c) && !ts.isComputedPropertyName(c)))) ?? false);
  };
  return f.statements.filter((s, i) => {
    const m = local(fromOf(s)), before = run;
    run ||= !inert(s, above(s));
    if (theirs(s)) return true;
    if (m) return modified(s, K.ExportKeyword) !== undefined || (runs.has(s) && (before || ts.isImportEqualsDeclaration(s) !== (assignedBy(m) !== undefined)));
    // (TypeScript assigns when all else has run, wherever that is written)
    return ts.isExportAssignment(s) && s.isExportEquals && f.statements.slice(i + 1).some((t) => !(ts.isFunctionDeclaration(t) || ts.isInterfaceDeclaration(t) || ts.isTypeAliasDeclaration(t)));
  });
}
/** What the checker can do besides what its declarations say. */
interface Resolver extends ts.TypeChecker { getImmediateAliasedSymbol(s: ts.Symbol): ts.Symbol | undefined }
/** Something that a module outside of the program exports: its text between the quotes, and `default`, `*` or the name. */
interface Outside { module: string; name: string; type: boolean }

const modified = (n: ts.Node, kind: ts.SyntaxKind): ts.Modifier | undefined => (ts.canHaveModifiers(n) ? ts.getModifiers(n)?.find((m) => m.kind === kind) : undefined);
const isGlobal = (n: ts.Node): boolean => ts.isModuleDeclaration(n) && (n.flags & ts.NodeFlags.GlobalAugmentation) !== 0;
const namesIn = (n: ts.BindingName): ts.Identifier[] => (ts.isIdentifier(n) ? [n] : n.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : namesIn(e.name))));
/** The names that a statement declares in its module: a `var` does wherever it stands in it. */
export function declared(s: ts.Statement): ts.Identifier[] {
  if (ts.isVariableStatement(s)) return s.declarationList.declarations.flatMap((d) => namesIn(d.name));
  const inner: ts.Identifier[] = [], look = (n: ts.Node): void => {
    if (ts.isFunctionLike(n) || ts.isClassLike(n) || ts.isModuleDeclaration(n)) return;
    if (ts.isVariableDeclarationList(n) && !(n.flags & ts.NodeFlags.BlockScoped)) inner.push(...n.declarations.flatMap((d) => namesIn(d.name)));
    ts.forEachChild(n, look);
  };
  look(s);
  if (inner.length) return inner;
  const n = (ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isEnumDeclaration(s) || ts.isModuleDeclaration(s) || ts.isImportEqualsDeclaration(s)) && !isGlobal(s) ? s.name : undefined;
  return n && ts.isIdentifier(n) ? [n] : [];
}
/** What the statement names a module by, if it does: `import … from "./x"`, `export … from "./x"`, `import x = require("./x")`. */
const fromOf = (s: ts.Node): ts.Expression | undefined => (ts.isImportDeclaration(s) || ts.isExportDeclaration(s) ? s.moduleSpecifier
  : ts.isImportEqualsDeclaration(s) && ts.isExternalModuleReference(s.moduleReference) ? s.moduleReference.expression : undefined);
/** Does the module export something that has a name only once it is joined: `export default 1`, `export default class { }`? */
export const isNameless = (f: ts.SourceFile): boolean => f.statements.some((s) => ts.isExportAssignment(s) || ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && !s.name));
/** Has the module a statement that the lowering has no rule for, as joining leaves none of them? */
export const isJoined = (f: ts.SourceFile): boolean => isNameless(f) || f.statements.some((s) => fromOf(s) !== undefined);
/** May the name be read there? */
type Read = (n: ts.Identifier) => boolean;
/** Does nothing run where the expression is evaluated, that anyone could see? */
function quiet(e: ts.Expression, read: Read): boolean {
  while (isAround(e)) e = e.expression;
  if (ts.isIdentifier(e)) return read(e);
  if (ts.isLiteralExpression(e) || ts.isArrowFunction(e) || ts.isFunctionExpression(e) || [K.TrueKeyword, K.FalseKeyword, K.NullKeyword, K.ThisKeyword].includes(e.kind)) return true;
  if (ts.isPrefixUnaryExpression(e)) return (e.operator === K.MinusToken || e.operator === K.PlusToken) && ts.isNumericLiteral(e.operand);
  if (ts.isArrayLiteralExpression(e)) return e.elements.every((x) => ts.isOmittedExpression(x) || (!ts.isSpreadElement(x) && quiet(x, read)));
  return ts.isObjectLiteralExpression(e) && e.properties.every((p) => !(p.name && ts.isComputedPropertyName(p.name)) && (ts.isPropertyAssignment(p) ? quiet(p.initializer, read) : ts.isShorthandPropertyAssignment(p) ? read(p.name) : !ts.isSpreadAssignment(p)));
}
/** Does the class run code of the program's as it is made: in a static field or block? (A name that is read there is read
 *  by the program itself, unless `read` says otherwise.) */
export const runsAsMade = (d: ts.ClassLikeDeclaration, read: Read = () => true): boolean => d.members.some((m) => ts.isClassStaticBlockDeclaration(m) ||
  (ts.isPropertyDeclaration(m) && m.initializer !== undefined && modified(m, K.StaticKeyword) !== undefined && !quiet(m.initializer, read)));
const OPERATORS = new Set([K.PlusToken, K.MinusToken, K.AsteriskToken, K.SlashToken, K.PercentToken, K.AsteriskAsteriskToken, K.BarToken, K.AmpersandToken, K.CaretToken,
  K.LessThanLessThanToken, K.GreaterThanGreaterThanToken, K.GreaterThanGreaterThanGreaterThanToken]);
/** Is the value of an enum's member made of what is written and of the enum's own members alone? */
function constant(e: ts.Expression, d: ts.EnumDeclaration): boolean {
  while (ts.isParenthesizedExpression(e)) e = e.expression;
  const own = (n: ts.Identifier): boolean => d.members.some((m) => ts.isIdentifier(m.name) && m.name.text === n.text);
  if (ts.isNumericLiteral(e) || ts.isStringLiteralLike(e)) return true;
  if (ts.isPrefixUnaryExpression(e)) return (e.operator === K.MinusToken || e.operator === K.PlusToken || e.operator === K.TildeToken) && constant(e.operand, d);
  if (ts.isBinaryExpression(e)) return OPERATORS.has(e.operatorToken.kind) && constant(e.left, d) && constant(e.right, d);
  if (ts.isPropertyAccessExpression(e)) return ts.isIdentifier(e.expression) && e.expression.text === d.name.text && own(e.name as ts.Identifier);
  return ts.isIdentifier(e) && own(e);
}
/** Does nothing run as the statement does, that anyone could see? (Declarations and types; an enum of what is written; a
 *  class, but for what it runs as it is made: a computed name, a decorator, what it extends, unless that is a class above it
 *  in its module. A name is read where `read` says that it is there.) */
export function inert(s: ts.Statement, read: Read): boolean {
  if (isNaming(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isFunctionDeclaration(s) || ts.isEmptyStatement(s) || modified(s, K.DeclareKeyword)) return true;
  if (ts.isEnumDeclaration(s)) return s.members.every((m) => !m.initializer || constant(m.initializer, s));
  if (ts.isVariableStatement(s)) return !(s.declarationList.flags & ts.NodeFlags.Using) && s.declarationList.declarations.every((d) => ts.isIdentifier(d.name) && (!d.initializer || quiet(d.initializer, read)));
  if (ts.isExportAssignment(s)) return quiet(s.expression, read);
  if (ts.isModuleDeclaration(s)) return s.body !== undefined && ts.isModuleBlock(s.body) && s.body.statements.every((t) => inert(t, read));
  if (!ts.isClassDeclaration(s) || ts.getDecorators(s) || runsAsMade(s, read) || s.members.some((m) => (m.name && ts.isComputedPropertyName(m.name)) || (ts.canHaveDecorators(m) && ts.getDecorators(m)))) return false;
  const up = s.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0]?.expression;
  return !up || (ts.isIdentifier(up) && s.getSourceFile().statements.some((t) => t.end <= s.pos && ts.isClassDeclaration(t) && t.name?.text === up.text));
}
/** The options of TypeScript's own translation, by which a module is run: each by itself (src/modules.mjs has them too). */
const TRANSLATION: ts.CompilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext };
/** Is the identifier a name that stands for something by its scope? (`x` in `x.y` and in `{ x }`, not `y`, nor a label.) */
export function refers(n: ts.Identifier): boolean {
  const p = n.parent;
  if (ts.isPropertyAccessExpression(p) || ts.isMetaProperty(p) || ts.isJsxAttribute(p) || ts.isNamedTupleMember(p) || ts.isEnumMember(p) || ts.isPropertyAssignment(p)) return p.name !== n;
  if (ts.isQualifiedName(p)) return p.right !== n;
  if (ts.isClassElement(p) || ts.isTypeElement(p) || ts.isObjectLiteralElementLike(p)) return (p as ts.NamedDeclaration).name !== n || ts.isShorthandPropertyAssignment(p);
  if (ts.isBindingElement(p)) return p.propertyName !== n;
  if (ts.isImportTypeNode(p)) return p.qualifier !== n;
  return !(ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p) || ts.isImportAttribute(p) || ts.isJsxNamespacedName(p));
}

/** The names in the module that are not in a type and are not what an import binds, by their texts. */
export function readIn(f: ts.SourceFile): Map<string, ts.Identifier[]> {
  const read = new Map<string, ts.Identifier[]>();
  const walk = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) || (ts.isImportEqualsDeclaration(n) && fromOf(n)) || (ts.isHeritageClause(n) && n.token === ts.SyntaxKind.ImplementsKeyword) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n))) return;
    if (ts.isIdentifier(n) && refers(n)) { const all = read.get(n.text); if (all) all.push(n); else read.set(n.text, [n]); }
    ts.forEachChild(n, walk);
  };
  walk(f);
  return read;
}
/** Does the module name what Node gives a CommonJS module to load others with? What it loads so is not read, and may import the program's modules. */
export function requires(f: ts.SourceFile, checker: ts.TypeChecker): boolean {
  if (!/\b(?:require|module)\b/.test(f.text)) return false;
  const read = readIn(f), theirs = (n: ts.Identifier): boolean => (n.parent as ts.NamedDeclaration).name !== n && !checker.getSymbolAtLocation(n)?.declarations?.some((d) => !(ts.getCombinedModifierFlags(d as ts.Declaration) & ts.ModifierFlags.Ambient) && !d.getSourceFile().isDeclarationFile);
  return ["require", "module"].some((k) => read.get(k)?.some(theirs));
}
/** Does the name stand where only a value is read, in code that runs? */
function plainlyRead(n: ts.Identifier): boolean {
  const p = n.parent;
  return (ts.isCallExpression(p) || ts.isNewExpression(p) || ts.isBinaryExpression(p) || ts.isConditionalExpression(p) || ts.isReturnStatement(p) || ts.isArrayLiteralExpression(p) || ts.isElementAccessExpression(p) ||
    ts.isPrefixUnaryExpression(p) || ts.isSpreadElement(p) || ts.isTemplateSpan(p) || ts.isIfStatement(p) || ts.isCaseClause(p) || ts.isNonNullExpression(p) || (ts.isPropertyAccessExpression(p) && p.expression === n) ||
    ((ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p)) && p.initializer === n) || (ts.isAsExpression(p) && p.expression === n) || ts.isExpressionWithTypeArguments(p)) &&
    !ts.findAncestor(p, (a) => (ts.canHaveModifiers(a) && (ts.getModifiers(a) ?? []).some((m) => m.kind === ts.SyntaxKind.DeclareKeyword)));
}

/** Is there a file by that name, whether it is read or not? (Asked of a relative one: where others are looked for depends on who runs the program.) */
function isThere(program: ts.Program, e: ts.Expression): boolean {
  const name = (e as ts.StringLiteral).text, from = e.getSourceFile().fileName;
  return !/^\.{0,2}\//.test(name) || program.getTypeChecker().getSymbolAtLocation(e) !== undefined || ts.sys.fileExists(resolve(dirname(from), name)) || ts.resolveModuleName(name, from, program.getCompilerOptions(), ts.sys).resolvedModule !== undefined;
}
/** Is `o`, of the translation, what is left of `s`: of its module, and with what it binds among what `s` binds as values?
 *  (Without a clause, `import "./x"`, it is kept as it is, as is `export *`.) */
function same(s: ts.ImportDeclaration | ts.ExportDeclaration, o: ts.ImportDeclaration | ts.ExportDeclaration): boolean {
  if (!s.moduleSpecifier || !ts.isStringLiteralLike(s.moduleSpecifier) || (o.moduleSpecifier as ts.StringLiteral).text !== s.moduleSpecifier.text || ts.isImportDeclaration(s) !== ts.isImportDeclaration(o)) return false;
  const binds = (d: ts.ImportDeclaration | ts.ExportDeclaration): string[] | undefined => {
    if (ts.isExportDeclaration(d)) return d.isTypeOnly ? [] : !d.exportClause ? undefined : ts.isNamespaceExport(d.exportClause) ? [`* as ${d.exportClause.name.text}`] : d.exportClause.elements.filter((e) => !e.isTypeOnly).map((e) => e.name.text);
    const c = d.importClause, b = c?.namedBindings;
    if (!c) return undefined;
    if (c.isTypeOnly) return [];
    return [...(c.name ? [c.name.text] : []), ...(!b ? [] : ts.isNamespaceImport(b) ? [b.name.text] : b.elements.filter((e) => !e.isTypeOnly).map((e) => e.name.text))];
  };
  const mine = binds(s), theirs = binds(o);
  return mine === undefined || theirs === undefined ? mine === theirs : theirs.length > 0 && theirs.every((x) => mine.includes(x));
}
/** The statements that TypeScript's translation keeps of those that name a module. It leaves out what takes only types,
 *  and an import of which nothing is used as a value, `import {}` too. */
export function kept(f: ts.SourceFile, options: ts.CompilerOptions = {}): Set<ts.Statement> {
  const js = ts.transpileModule(f.text, { fileName: f.fileName, compilerOptions: { ...TRANSLATION, ...jsxOptions(options) } }).outputText, k = new Set<ts.Statement>();
  const left = ts.createSourceFile("kept.js", js, ts.ScriptTarget.ESNext, false, ts.ScriptKind.JS).statements.filter((s): s is ts.ImportDeclaration | ts.ExportDeclaration => (ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier !== undefined && ts.isStringLiteral(s.moduleSpecifier));
  // (one that names the same module may have been left out before it: `import type { T } from "./b"`, `import { unused } from "./b"`)
  for (const s of f.statements) if ((ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && left[0] && same(s, left[0])) { k.add(s); left.shift(); }
  return k;
}
/** The same where it is plain to see, for the translation of a whole module takes long. Undefined where it is not.
 *  (`reads`: `readIn` of the module.) */
export function clearly(s: ts.ImportDeclaration | ts.ExportDeclaration | ts.ImportEqualsDeclaration, checker: ts.TypeChecker, reads: () => ReadonlyMap<string, readonly ts.Identifier[]>): boolean | undefined {
  if (ts.isExportDeclaration(s)) return s.isTypeOnly ? false : !s.exportClause || ts.isNamespaceExport(s.exportClause) || (s.exportClause.elements.length > 0 && s.exportClause.elements.every((e) => !e.isTypeOnly)) || undefined;
  const c = ts.isImportDeclaration(s) ? s.importClause : undefined, b = c?.namedBindings;
  if (ts.isImportDeclaration(s) && !c) return true;
  if (c?.isTypeOnly || (ts.isImportEqualsDeclaration(s) && s.isTypeOnly)) return false;
  const read = reads();
  const names = !c ? [(s as ts.ImportEqualsDeclaration).name] : [...(c.name ? [c.name] : []), ...(!b ? [] : ts.isNamespaceImport(b) ? [b.name] : b.elements.filter((e) => !e.isTypeOnly).map((e) => e.name))];
  // (what `{ x }` or `export { x }` names is asked for in another way)
  const uses = names.map((n) => { const is = checker.getSymbolAtLocation(n), us = read.get(n.text) ?? []; return us.map((u) => (!is || ts.isShorthandPropertyAssignment(u.parent) || ts.isExportSpecifier(u.parent) ? undefined : checker.getSymbolAtLocation(u) !== is ? false : plainlyRead(u) || undefined)); }).flat();
  // (an element is a use of the function that it stands for, and that name is not there)
  return uses.includes(true) || (uses.includes(undefined) || s.getSourceFile().languageVariant === ts.LanguageVariant.JSX ? undefined : false);
}

/** What a module calls a thing that it knows through a namespace: no name that another could have there. */
const THROUGH = "a namespace's";

/** The joined text's file, by which its places are known. */
const joins = new WeakMap<ts.SourceFile, Joined>();
export const joinOf = (f: ts.SourceFile): Joined | undefined => joins.get(f);
export const tell = (f: ts.SourceFile, j: Joined): void => { joins.set(f, j); };
/** Those files that are the whole program, and of which a module that is not read may import what they export. */
const opened = new WeakSet<ts.SourceFile>();
export const isOpen = (f: ts.SourceFile): boolean => opened.has(f);
export const tellOpen = (f: ts.SourceFile): void => { opened.add(f); };

/** Does the text between the quotes name a module beside the program that is not read: JavaScript, of which there are only the types, or
 *  something that is not there? Such a one may import the program's modules in its turn. (That a package does not is taken for granted.) */
function besides(program: ts.Program, e: ts.Expression | undefined): boolean {
  if (!e || !ts.isStringLiteralLike(e) || e.text.endsWith(".json")) return false;
  const d = program.getTypeChecker().getSymbolAtLocation(e)?.valueDeclaration, types = d && ts.isSourceFile(d) && d.isDeclarationFile && !program.isSourceFileFromExternalLibrary(d) ? /^(.*)\.d\.([cm]?)ts$/.exec(d.fileName) : undefined;
  if (d && ts.isSourceFile(d) && !types) return false;
  return /^(\.{0,2}\/|\.{1,2}$|file:|#)/.test(e.text) || (types !== undefined && types !== null && !types[1]!.includes("/node_modules/") && ts.sys.fileExists(`${types[1]}.${types[2]}js`));
}

/** A part of the joined text, and where it is from. (`end`: of a part that stands for something else in its module, where that
 *  ends.) */
interface Piece { at: number; file: Module; pos: number; end?: number }
/** (Outside of `joined`: a function made in there would keep all that `joined` has seen.) */
function places(pieces: readonly Piece[], length: number): Pick<Joined, "origin" | "position"> {
  return {
    origin: (pos, last = false) => {
      let lo = 0, hi = pieces.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pieces[mid]!.at <= pos) lo = mid; else hi = mid - 1; }
      const p = pieces[lo]!;
      return { file: p.file, pos: p.end === undefined ? p.pos + pos - p.at : last && p.end > p.pos ? p.end - 1 : p.pos };
    },
    position: (file, pos) => {
      const i = pieces.findIndex((p, i) => p.file === file && p.end === undefined && p.pos <= pos && pos < p.pos + (pieces[i + 1]?.at ?? length) - p.at);
      return i < 0 ? undefined : pieces[i]!.at + pos - pieces[i]!.pos;
    },
  };
}
/** What stands for an `export default x` that is not what x is later: nothing has the name, so whoever asks for it has no rule. */
export const NOT_YET = "default_of_what_is_not_there_yet_or_is_declared_again";

/** (`leave`: the elements that stay as they are, by what `given` calls them. `alone`: the entry by itself, to which the others are what packages are.) */
export function joined(program: ts.Program, entry: ts.SourceFile, leave: ReadonlySet<string> = new Set(), alone = false): Joined {
  const checker = program.getTypeChecker() as Resolver, options = program.getCompilerOptions();

  // ----- the modules -----

  /** The module of the program that the text between the quotes names. */
  const local = (e: ts.Expression | undefined): ts.SourceFile | undefined => {
    const d = e && !alone && ts.isStringLiteralLike(e) ? checker.getSymbolAtLocation(e)?.valueDeclaration : undefined;
    return d && ts.isSourceFile(d) && !d.isDeclarationFile && !d.fileName.endsWith(".json") && !program.isSourceFileFromExternalLibrary(d) ? d : undefined;
  };
  const isType = (n: ts.Identifier | ts.ModuleExportName): boolean => {
    let s = checker.getSymbolAtLocation(n);
    if (s && s.flags & ts.SymbolFlags.Alias) s = checker.getAliasedSymbol(s);
    return s !== undefined && !(s.flags & ts.SymbolFlags.Value) && s.declarations !== undefined;
  };
  /** Does the statement take only types from the module it names? Then the module does not run for it. */
  const onlyTypes = (s: ts.ImportDeclaration | ts.ExportDeclaration): boolean => {
    if (ts.isExportDeclaration(s)) return s.isTypeOnly || (s.exportClause !== undefined && ts.isNamedExports(s.exportClause) && s.exportClause.elements.length > 0 && s.exportClause.elements.every((e) => e.isTypeOnly || isType(e.name)));
    const c = s.importClause, b = c?.namedBindings;
    if (!c || c.isTypeOnly) return c !== undefined;
    return (c.name !== undefined || (b !== undefined && ts.isNamedImports(b) && b.elements.length > 0)) && (!c.name || isType(c.name)) && (!b || (ts.isNamedImports(b) && b.elements.every((e) => e.isTypeOnly || isType(e.name))));
  };
  /** What a statement of a module that runs first can read: what its module has declared above it, a function of it, and
   *  undefined. (Another module's name may not be there yet.) */
  const above = (s: ts.Statement): Read => (n) => {
    const d = checker.getSymbolAtLocation(n)?.valueDeclaration;
    return n.text === "undefined" || (d !== undefined && d.getSourceFile() === s.getSourceFile() && (ts.isFunctionDeclaration(d) || d.end <= s.pos))
      // (`export =` of a type is nothing at run time)
      || (ts.isExportAssignment(s) && s.isExportEquals === true && isType(n));
  };
  /** Node's own translation leaves out `import type` and `export type` alone. */
  const nodeRuns = (s: Naming): boolean => !(ts.isImportDeclaration(s) ? s.importClause?.isTypeOnly : s.isTypeOnly);
  /** Does nothing run as the module and those that it would run first do? (`seen`: those that are not to be asked.) */
  const quietly = (m: ts.SourceFile, seen: Set<ts.SourceFile>): boolean => {
    if (seen.has(m)) return true;
    seen.add(m);
    return m.statements.every((s) => inert(s, above(s)) && (!isNaming(s) || !nodeRuns(s) || !local(fromOf(s)) || quietly(local(fromOf(s))!, seen)));
  };
  // (where Node runs a module that TypeScript's translation does not run there, either may be what runs the program: that has
  //  no rule, but where nothing runs in it that anyone could see)
  const files: ts.SourceFile[] = [], met = new Set<ts.SourceFile>(), otherwise = new Map<ts.Statement, string>(), running = new Set<ts.SourceFile>(), back = new Set<ts.Statement>(), ran = new Set<ts.Statement>();
  let unread = false;
  const enter = (f: ts.SourceFile): void => {
    if (met.has(f)) return;
    met.add(f);
    running.add(f);
    if (requires(f, checker)) unread = true;
    let left: Set<ts.Statement> | undefined, read: Map<string, ts.Identifier[]> | undefined;
    for (const s of f.statements) {
      const m = isNaming(s) && local(fromOf(s));
      if (!isNaming(s) || !(m || besides(program, fromOf(s)))) continue;
      const runs = clearly(s, checker, () => (read ??= readIn(f))) ?? (ts.isImportEqualsDeclaration(s) || (left ??= kept(f, options)).has(s));
      if (!m) { if (runs) unread = true; if (runs && !isThere(program, fromOf(s)!)) otherwise.set(s, "a_module_that_is_not_there"); continue; }
      if (runs && running.has(m)) back.add(s);
      if (runs) { ran.add(s); enter(m); } else if (nodeRuns(s) && !quietly(m, new Set(met))) otherwise.set(s, "what_node_runs_here_and_typescript_does_not");
    }
    running.delete(f);
    files.push(f);
  };
  enter(entry);
  const opens = unread;
  /** What the module is for whoever says `require` to it, where it has an `export =`. */
  const assignedBy = (f: ts.SourceFile): ts.Symbol | undefined => checker.getSymbolAtLocation(f)?.exports?.get(ts.InternalSymbolName.ExportEquals);
  // (and one that is required while it runs itself gives what it has so far)
  if (files.some((f) => assignedBy(f) || f.statements.some((s) => ts.isImportEqualsDeclaration(s) && fromOf(s)))) for (const s of [...back, ...files.flatMap((f) => asRequired(f, ran, local, assignedBy, above, checker))]) otherwise.set(s, "what_a_module_that_another_requires_does_otherwise");
  // (and what is named for its types alone, before all that runs)
  const still = new Set<ts.SourceFile>();
  for (const todo = [...files]; todo.length;) {
    const look = (n: ts.Node): void => {
      const m = fromOf(n) ? local(fromOf(n)) : ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) ? local(n.argument.literal as ts.Expression) : undefined;
      if (m && !met.has(m)) { const before = files.length; enter(m); const more = files.splice(before); for (const f of more) still.add(f); files.unshift(...more); todo.push(...more); }
      ts.forEachChild(n, look);
    };
    look(todo.pop()!);
  }

  // ----- what the names stand for -----

  const tops = new Map<ts.Symbol, { file: ts.SourceFile; text: string; ambient: boolean }>(), copies = new Map<ts.Symbol, ts.ExportAssignment>(), unthere = new Set<ts.ExportAssignment>();
  /** The symbol as the rest of its module and the others know it. */
  const one = (s: ts.Symbol): ts.Symbol => checker.getExportSymbolOfSymbol(s);
  /** Is the variable assigned anywhere after its declaration? */
  const assigned = new Set<ts.Symbol>();
  for (const f of files) {
    const look = (n: ts.Node): void => {
      if (ts.isIdentifier(n) && refers(n) && isWritten(n)) { const s = ts.isShorthandPropertyAssignment(n.parent) ? checker.getShorthandAssignmentValueSymbol(n.parent) : checker.getSymbolAtLocation(n); if (s) assigned.add(one(s)); }
      ts.forEachChild(n, look);
    };
    look(f);
    for (const s of f.statements) {
      if (!local(fromOf(s))) for (const n of declared(s)) { const t = checker.getSymbolAtLocation(n); if (t && !tops.has(one(t))) tops.set(one(t), { file: f, text: n.text, ambient: modified(s, K.DeclareKeyword) !== undefined && !ts.isInterfaceDeclaration(s) && !ts.isTypeAliasDeclaration(s) }); }
      if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && !s.name) { const t = checker.getSymbolAtLocation(f)?.exports?.get(ts.InternalSymbolName.Default); if (t) tops.set(t, { file: f, text: "default", ambient: false }); }
    }
  }
  for (const f of files) for (const s of f.statements) {
    const t = ts.isExportAssignment(s) ? exportOf(s) : undefined;
    if (!t) continue;
    // (`export default x` is another name for x, but where x changes: then it is the value of that time. A `var` changes by
    //  a declaration of it further down as well, and what is declared below the export is not there yet: that has no rule,
    //  by a name that nothing declares. TypeScript gives the name the type of x, which the value of that time would not have)
    const of = ts.isIdentifier((s as ts.ExportAssignment).expression) ? checker.getSymbolAtLocation((s as ts.ExportAssignment).expression) : undefined, e = of && ended(of);
    // (and counted by the name: TypeScript makes two symbols of a `var` that is exported once and declared again. A module
    //  has run before the one that imports it, but not in a cycle: then it is the order of `files`. A function is there
    //  before anything runs, and what is a type alone is no value of any time)
    const once = (x: ts.Symbol): boolean => {
      if (!(x.flags & ts.SymbolFlags.Value)) return true;
      // (a namespace adds to what has the name, and has to have done so)
      // (nor does it matter what is put on a function later, which TypeScript counts among its declarations: `f.version = 1`)
      const all = (x.declarations ?? []).filter((d) => !ts.isExpression(d)), g = all[0]?.getSourceFile();
      if (!g || g.statements.flatMap((t) => declared(t)).filter((n) => n.text === x.name).length !== all.length) return false;
      const before = (d: ts.Declaration): boolean => (g === f ? d.end <= s.pos : files.indexOf(g) < files.indexOf(f));
      return all.every((d) => ts.isFunctionDeclaration(d) || ts.isInterfaceDeclaration(d) || (before(d) && (ts.isClassDeclaration(d) || ts.isModuleDeclaration(d) || (ts.isVariableDeclaration(d) && all.length === 1))));
    };
    if (e && tops.has(e) && !assigned.has(e) && once(e)) continue;
    // (that has no rule: the name is used where the export stands, so that a program that names it as a type alone is
    //  refused too)
    if (e && tops.has(e) && !assigned.has(e)) { tops.set(t, { file: f, text: NOT_YET, ambient: false }); unthere.add(s as ts.ExportAssignment); continue; }
    copies.set(t, s as ts.ExportAssignment);
    tops.set(t, { file: f, text: "default", ambient: false });
  }
  /** What the name of an `import x = require("./m")` stands for next is what `./m` assigns, and not yet what that is another name for. */
  function next(t: ts.Symbol): ts.Symbol | undefined {
    const d = t.declarations?.[0], m = d && ts.isImportEqualsDeclaration(d) ? local(fromOf(d)) : undefined;
    return m ? assignedBy(m) : checker.getImmediateAliasedSymbol(t);
  }
  /** The name under which its module has what the statement exports. */
  function exportOf(s: ts.ExportAssignment): ts.Symbol | undefined {
    return checker.getSymbolAtLocation(s.getSourceFile())?.exports?.get(s.isExportEquals ? ts.InternalSymbolName.ExportEquals : ts.InternalSymbolName.Default);
  }
  /** Follows a name through the modules that hand it on: to what one of them declares, or out of the program. */
  function ended(s: ts.Symbol): ts.Symbol | undefined {
    for (let t: ts.Symbol | undefined = one(s), n = 0; t && n < 1000; t = next(t), n++) { if (tops.has(one(t))) return one(t); if (!(t.flags & ts.SymbolFlags.Alias)) return undefined; }
    return undefined;
  }
  /** What a name comes to outside of the program. */
  function outside(s: ts.Symbol): Outside | undefined {
    for (let t: ts.Symbol | undefined = s, n = 0; t && t.flags & ts.SymbolFlags.Alias && n < 1000; t = next(t), n++) {
      const d = t.declarations?.[0], by = d && ts.findAncestor(d, (p) => ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) as ts.ImportDeclaration | ts.ExportDeclaration | undefined, m = by?.moduleSpecifier;
      if (!d || !m || !ts.isStringLiteralLike(m) || local(m)) continue;
      const type = (ts.isImportDeclaration(by!) ? by.importClause?.isTypeOnly : by!.isTypeOnly) === true || ((ts.isImportSpecifier(d) || ts.isExportSpecifier(d)) && d.isTypeOnly);
      return { module: m.text, name: ts.isNamespaceImport(d) || ts.isNamespaceExport(d) ? "*" : ts.isImportClause(d) ? "default" : (d as ts.ImportSpecifier).propertyName?.text ?? (d as ts.ImportSpecifier).name.text, type };
    }
    return undefined;
  }
  /** The module of the program that the name stands for (`import * as ns`). */
  const spaceOf = (n: ts.Node): ts.SourceFile | undefined => moduleAt(ts.isIdentifier(n) ? meant(n) : checker.getSymbolAtLocation(n));
  const moduleAt = (s: ts.Symbol | undefined): ts.SourceFile | undefined => {
    const d = s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s).valueDeclaration : undefined;
    return d && ts.isSourceFile(d) && files.includes(d) ? d : undefined;
  };
  /** And that a path of names stands for: `ns.inner`, where the module of `ns` says `export * as inner from "./m"`. */
  const spaceAt = (n: ts.Node): ts.SourceFile | undefined => {
    if (ts.isIdentifier(n)) return spaceOf(n);
    const [end, part, from] = ts.isPropertyAccessExpression(n) || ts.isQualifiedName(n) ? partOf(n) : [];
    return end && part && from && moduleAt(member(from, part.text));
  };
  /** `ns.x`, as a value or a type, or `import("./m").x`: the node that stands for it, the x, and the module. */
  const partOf = (n: ts.Node): [end: ts.Node, part: ts.Identifier, from: ts.SourceFile] | [] => {
    const [space, part] = ts.isPropertyAccessExpression(n) ? [n.expression, n.name] : ts.isQualifiedName(n) ? [n.left, n.right] : [];
    if (space && part && ts.isIdentifier(part)) { const m = spaceAt(space); return m ? [n, part, m] : []; }
    const m = ts.isImportTypeNode(n) && !n.isTypeOf && n.qualifier && ts.isLiteralTypeNode(n.argument) ? local(n.argument.literal as ts.Expression) : undefined;
    if (!m) return [];
    let first = (n as ts.ImportTypeNode).qualifier!;
    while (ts.isQualifiedName(first)) first = first.left;
    return [first, first, m];
  };
  const member = (f: ts.SourceFile, name: string): ts.Symbol | undefined => checker.getExportsOfModule(checker.getSymbolAtLocation(f)!).find((s) => s.name === name);
  /** Does the name come by an `import type` or through an `export type`? As a value there is then nothing of the program's
   *  under it: JavaScript takes it for a global. */
  const typeOnly = (s: ts.Symbol): boolean => {
    for (let t: ts.Symbol | undefined = s, n = 0; t && t.flags & ts.SymbolFlags.Alias && n < 1000; t = next(t), n++) for (let d: ts.Node | undefined = t.declarations?.[0]; d && !ts.isSourceFile(d); d = d.parent) {
      if ((ts.isImportClause(d) || ts.isImportSpecifier(d) || ts.isExportSpecifier(d) || ts.isExportDeclaration(d) || ts.isImportEqualsDeclaration(d)) && d.isTypeOnly) return true;
    }
    return false;
  };
  /** Is the function of the program called in this way: with a namespace for `this`, which it looks at? (Any other value may.) */
  const asksThis = (n: ts.Node, y: ts.Symbol | undefined): boolean => {
    let c = n;
    while (isAround(c.parent)) c = c.parent;
    if (!((ts.isCallExpression(c.parent) && c.parent.expression === c) || (ts.isTaggedTemplateExpression(c.parent) && c.parent.tag === c))) return false;
    return looksAtThis(y, c.parent as ts.CallLikeExpression);
  };
  const looksAtThis = (y: ts.Symbol | undefined, call?: ts.CallLikeExpression): boolean => {
    if (!y || assigned.has(y)) return true;
    // (a `this` that a signature of it declares is asked for, where it is not written in the function itself: its type is
    //  written beside it, `const f: (this: A) => void = function () { }`, or an overload declares it)
    if ((call && checker.getResolvedSignature(call)?.thisParameter) || checker.getSignaturesOfType(checker.getTypeOfSymbol(y), ts.SignatureKind.Call).some((g) => g.thisParameter)) return true;
    const d = y.declarations?.find((d) => ts.isFunctionDeclaration(d) ? d.body : ts.isClassDeclaration(d) || ts.isVariableDeclaration(d));
    const f = d && ts.isVariableDeclaration(d) ? d.initializer : d;
    // (a `this` parameter is asked for what it is given; a class's `extends`, its computed names and decorators run where
    //  it is made, as do a method's computed name in an object, with the `this` of that place)
    const outer = (n: ts.Node): ts.Node[] => [...(ts.canHaveDecorators(n) ? ts.getDecorators(n) ?? [] : []), ...((n as ts.NamedDeclaration).name && ts.isComputedPropertyName((n as ts.NamedDeclaration).name!) ? [(n as ts.NamedDeclaration).name!] : [])];
    const look = (n: ts.Node): boolean => n.kind === K.ThisKeyword
      || (ts.isClassLike(n) ? [...(n.heritageClauses ?? []), ...outer(n), ...n.members.flatMap(outer)].some(look)
        : ts.isFunctionLike(n) && !ts.isArrowFunction(n) ? outer(n).some(look)
        : ts.forEachChild(n, look) ?? false);
    const asked = (f: ts.SignatureDeclaration): boolean => f.parameters.some((p) => ts.isIdentifier(p.name) && p.name.text === "this") || (ts.forEachChild(f, look) ?? false);
    return !f || !(ts.isClassDeclaration(f) || ts.isArrowFunction(f) || (ts.isFunctionLike(f) && !asked(f)));
  };
  /** The names of modules in such a path. */
  const along = (n: ts.Expression): ts.Symbol[] => {
    const [, part, from] = ts.isPropertyAccessExpression(n) ? partOf(n) : [], s = from && part ? member(from, part.text) : checker.getSymbolAtLocation(n);
    return [...(s ? [s] : []), ...(ts.isPropertyAccessExpression(n) ? along(n.expression) : [])];
  };
  /** What stands for `ns.x` where it is replaced, if another name can. */
  const partly = (n: ts.Node): [end: ts.Node, x: ts.Symbol] | [] => {
    const [end, part, from] = partOf(n), x = from && part && member(from, part.text);
    if (!end || !x) return [];
    if (ts.isPropertyAccessExpression(n)) {
      if (isWritten(n) || ts.isDeleteExpression(n.parent) || asksThis(n, ended(x)) || (!isOfType(n) && [x, ...along(n.expression)].some(typeOnly))) return [];
    }
    return [end, x];
  };

  // ----- the names -----

  const taken = new Set<string>(), texts = new Set<string>(), inner = new Map<ts.SourceFile, Set<string>>(), by = new Map<ts.Symbol, Map<ts.SourceFile, Set<string>>>();
  /** The call that an element stands for, if it does. (A name that comes by an `import type` is no function's.) */
  const elementOf = (n: ts.Node): ReturnType<typeof callOf> => {
    const c = isElement(n) ? callOf(n, checker, options) : undefined;
    return c && pathsOf(c).every(({ first: s }) => !s || !typeOnly(s)) ? replaced(c, (p, called) => {
      const s = p.first, d = s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s).valueDeclaration : undefined;
      if (!d || !ts.isSourceFile(d) || !files.includes(d)) return p;
      const [, name, ...more] = p.names, x = name === undefined ? undefined : member(d, name);
      return x && !typeOnly(x) && ended(x) && !(called && !more.length && looksAtThis(ended(x))) ? { names: [THROUGH, ...more], first: x } : undefined;
    }) : undefined;
  };
  const pathsOfElement = (n: ts.Node): Path[] => { const c = elementOf(n); return c ? pathsOf(c) : []; };
  /** The bindings for what comes from outside, each once. */
  const imports = new Map<string, Outside & { text: string }>(), keyOf = (o: Outside): string => `${o.module}\n${o.name}`;
  const uses = (s: ts.Symbol, f: ts.SourceFile, as: string): void => { const m = by.get(s) ?? new Map<ts.SourceFile, Set<string>>(); by.set(s, m.set(f, (m.get(f) ?? new Set<string>()).add(as))); };
  const meant = (n: ts.Identifier): ts.Symbol | undefined => (ts.isShorthandPropertyAssignment(n.parent) && n.parent.name === n ? checker.getShorthandAssignmentValueSymbol(n.parent) : checker.getSymbolAtLocation(n));
  for (const f of files) {
    const own = new Set<string>();
    inner.set(f, own);
    const know = (text: string, s: ts.Symbol | undefined, n: ts.Node): void => {
      const e = s && ended(s), o = s && !e ? outside(s) : undefined;
      if (e) uses(e, f, text); else if (o) {
        const k = keyOf(o), was = imports.get(k);
        imports.set(k, { ...o, type: o.type && was?.type !== false, text: was?.text ?? (o.name === "*" || o.name === "default" ? text : o.name) });
      // (a name of an inner scope, or one that nobody here declares: no other may come to be called so)
      } else if (s?.declarations?.some((d) => d.getSourceFile() === f) && !ts.findAncestor(n, isGlobal)) own.add(text); else taken.add(text);
    };
    const look = (n: ts.Node): void => {
      if (fromOf(n) || ts.isExportDeclaration(n)) return;
      const [, x] = partly(n), y = x && ended(x);
      if (y) uses(y, f, THROUGH);
      // (an enum's members are names within it)
      if (ts.isEnumMember(n) && (ts.isIdentifier(n.name) || ts.isStringLiteralLike(n.name))) own.add(n.name.text);
      if (ts.isIdentifier(n)) {
        texts.add(n.text);
        if (refers(n)) know(n.text, meant(n), n);
      }
      if (isElement(n)) for (const { names: [text], first } of pathsOfElement(n)) { texts.add(text!); if (first) know(text!, first, n); else taken.add(text!); }
      ts.forEachChild(n, look);
    };
    look(f);
  }
  // (what a namespace gives is another name for it as well)
  const named = new Map<ts.Symbol, string>(), names = new Map<string, string>(), outer = new Map<string, string>();
  const fresh = (text: string): string => { let n = 1, t = `${text}$${n}`; while (texts.has(t) || taken.has(t)) t = `${text}$${++n}`; taken.add(t); return t; };
  /** A name that nothing declares, by which the lowering says that what stands there has no rule. */
  const nobodys = new Map<string, string>(), noRule = (text: string): string => nobodys.get(text) ?? nobodys.set(text, texts.has(text) || taken.has(text) ? fresh(text) : (taken.add(text), text)).get(text)!;
  for (const [s, { text, ambient }] of tops) if (ambient) { taken.add(text); named.set(s, text); }       // (that is the name it has where it runs)
  for (const f of [entry, ...files.filter((f) => f !== entry)]) for (const [s, { file, text }] of tops) {
    if (file !== f || named.has(s)) continue;
    // where a module knows it by another name, or through a namespace, this one may mean something else there
    const meets = [...(by.get(s) ?? [])].some(([g, as]) => inner.get(g)!.has(text) && (as.size > 1 || !as.has(text)));
    const free = !taken.has(text) && !meets && text !== "default";
    const name = free ? text : fresh(text);
    taken.add(name);
    named.set(s, name);
    if (name !== text) names.set(name, text);
  }
  for (const [k, o] of imports) {
    const free = !taken.has(o.text) && !files.some((g) => inner.get(g)!.has(o.text)), name = free ? o.text : fresh(o.text);
    taken.add(name);
    outer.set(k, name);
    if (name !== o.text) names.set(name, o.text);
  }
  /** What the name is called in the joined text. */
  const called = (s: ts.Symbol): string | undefined => { const e = ended(s); if (e) return named.get(e); const o = outside(s); return o && outer.get(keyOf(o)); };

  // ----- the text -----

  const out: string[] = [], pieces: Piece[] = [], plain = new Map(files.map((f): [ts.SourceFile, Module] => [f, plainly(f)]));
  let length = 0;
  const spaces: ts.ImportDeclaration[] = [];
  const write = (text: string, file: ts.SourceFile, pos: number, end?: number): void => { if (text) { pieces.push({ at: length, file: plain.get(file)!, pos, ...(end !== undefined && { end }) }); out.push(text); length += text.length; } };
  const bindings = new Map<string, Outside[]>();
  for (const o of imports.values()) bindings.set(o.module, [...(bindings.get(o.module) ?? []), o]);
  // (a module that is only run is there once, whoever asks for it)
  const only = new Set(files.flatMap((f) => f.statements).flatMap((s) => (ts.isImportDeclaration(s) && !local(s.moduleSpecifier) && !onlyTypes(s) ? [(s.moduleSpecifier as ts.StringLiteral).text] : [])));
  for (const m of new Set([...only, ...bindings.keys()])) {
    const all = bindings.get(m) ?? [], q = JSON.stringify(m), line = (what: string): void => write(`import ${what}${q};\n`, entry, 0, 0);
    if (!all.length) line("");
    const some = all.filter((o) => o.name !== "*");
    for (const o of all) if (o.name === "*") line(`${o.type ? "type " : ""}* as ${outer.get(keyOf(o))} from `);
    if (some.length) line(`${some.every((o) => o.type) ? "type " : ""}{ ${some.map((o) => `${o.type && !some.every((x) => x.type) ? "type " : ""}${o.name === outer.get(keyOf(o)) ? o.name : `${/^[\w$]+$/.test(o.name) ? o.name : JSON.stringify(o.name)} as ${outer.get(keyOf(o))}`}`).join(", ")} } from `);
  }
  const told = new Set<string>();
  let elements = false, within = false, around = "";
  const given: { file: ts.SourceFile; pos: number; type: string; element: string }[] = [];
  for (const f of files) {
    const patches: { start: number; end: number; text: string }[] = [], patch = (start: number, end: number, text: string): void => { patches.push({ start, end, text }); };
    const visit = (n: ts.Node): void => {
      if (isElement(n) && !within) {
        const was = around, c = leave.has(around ||= `${f.fileName}:${n.getStart(f)}`) ? undefined : elementOf(n);
        if (c && !was) for (const p of unsaid(n)) given.push({ file: f, pos: p.getStart(f), type: typeText(checker, p), element: around });
        if (c) writeCall(n, c, patch, visit, ({ names: [text, ...more], first }) => [(first && called(first)) ?? text, ...more].join("."));
        around = was;
        if (c) return;
        // (a call has no place between the braces of an element that stays)
        elements = within = true;
        ts.forEachChild(n, visit);
        within = false;
        return;
      }
      const [end, x] = partly(n), y = x && called(x);
      if (end && y) { patch(n.getStart(f), end.getEnd(), y); if (ts.isImportTypeNode(n)) n.typeArguments?.forEach(visit); return; }
      if (ts.isIdentifier(n)) {
        const s = refers(n) ? meant(n) : undefined;
        // (`import a = b.c` within a namespace stays there, by its name)
        if (s?.declarations?.some((d) => ts.isImportEqualsDeclaration(d) && !ts.isSourceFile(d.parent))) return;
        const space = spaceOf(n), alias = s !== undefined && (s.flags & ts.SymbolFlags.Alias) !== 0 && !space;
        let t = s && called(s);
        if (space && !isOfType(n) && typeOnly(s!)) t = fresh(n.text);
        if (alias && t === undefined && checker.getAliasedSymbol(s).declarations && ![...otherwise.keys()].some((o) => s.declarations!.some((d) => d.pos >= o.pos && d.end <= o.end && d.getSourceFile() === f))) throw new Error(`the ${n.text} at ${relative(dirname(entry.fileName), f.fileName)}:${f.getLineAndCharacterOfPosition(n.getStart(f)).line + 1} is lost where the modules become one text`);
        // (what no module gives is nobody's here either, and so is what is imported and assigned: the lowering says it)
        if (alias && (t === undefined || isWritten(n) || (!isOfType(n) && typeOnly(s)))) t = fresh(n.text);
        if (t === undefined || t === n.text) return;
        const p = n.parent, short = (ts.isShorthandPropertyAssignment(p) && p.name === n) || (ts.isBindingElement(p) && p.name === n && !p.propertyName && !p.dotDotDotToken && ts.isObjectBindingPattern(p.parent));
        patch(n.getStart(f), n.getEnd(), short ? `${n.text}: ${t}` : t);
        return;
      }
      ts.forEachChild(n, visit);
    };
    const unmodified = (s: ts.Node): void => { for (const k of [K.ExportKeyword, K.DefaultKeyword]) { const m = modified(s, k); if (m) patch(m.getStart(f), m.getEnd() + (/[ \t]/.test(f.text[m.getEnd()] ?? "") ? 1 : 0), ""); } };
    const shebang = ts.getShebang(f.text);
    if (shebang) patch(0, shebang.length, "");
    for (const s of f.statements) {
      // (two modules can tell of the same global)
      if (modified(s, K.DeclareKeyword) && declared(s).length) { const text = s.getText(f).replace(/^export\s+/, "").replace(/\s+/g, " "); if (told.has(text)) { patch(s.getStart(f), s.getEnd(), ";"); continue; } told.add(text); }
      // (a `;` is left: the line above may have ended here without one. What has no rule is said by a name that nothing declares)
      const why = otherwise.get(s);
      if (why !== undefined) { const gone = isNaming(s); patch(s.getStart(f), gone ? s.getEnd() : s.getStart(f), `void ${noRule(why)}; `); if (gone) continue; }
      if (ts.isImportDeclaration(s)) { if (spacesAsValues(s)) spaces.push(s); else patch(s.getStart(f), s.getEnd(), ";"); continue; }
      if (ts.isExportDeclaration(s) || local(fromOf(s))) { patch(s.getStart(f), s.getEnd(), ";"); continue; }
      // (of a module that only types are taken from nothing runs: the text has its declarations for their types)
      if (still.has(f) && !inert(s, above(s))) patch(s.getStart(f), s.getStart(f), `void ${noRule("what_does_not_run_as_only_types_are_taken_from_its_module")}; `);
      if (ts.isExportAssignment(s)) {
        const t = exportOf(s);
        if (t && copies.get(t) === s) { patch(s.getStart(f), s.expression.getStart(f), `const ${named.get(t)} = `); visit(s.expression); } else patch(s.getStart(f), s.getEnd(), t && unthere.has(s) ? `void ${named.get(t)};` : ";");
        continue;
      }
      if (ts.isModuleDeclaration(s) && ts.isStringLiteral(s.name) && local(s.name) && s.body && ts.isModuleBlock(s.body)) {
        // `declare module "./x" { interface I { } }` adds to the I of that module, and so does an I beside it
        patch(s.getStart(f), s.body.getStart(f) + 1, "");
        for (const t of s.body.statements) { unmodified(t); if (!ts.isInterfaceDeclaration(t) && !ts.isTypeAliasDeclaration(t) && !modified(t, K.DeclareKeyword)) patch(t.getStart(f), t.getStart(f), "declare "); visit(t); }
        patch(s.body.getEnd() - 1, s.getEnd(), "");
        continue;
      }
      unmodified(s);
      const anonymous = (ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && !s.name ? checker.getSymbolAtLocation(f)?.exports?.get(ts.InternalSymbolName.Default) : undefined;
      if (anonymous) {
        const word = s.getChildren(f).find((c) => c.kind === K.FunctionKeyword || c.kind === K.ClassKeyword)!, star = (s as ts.FunctionDeclaration).asteriskToken;
        patch((star ?? word).getEnd(), (star ?? word).getEnd(), ` ${named.get(anonymous)}`);
      }
      visit(s);
    }
    patches.sort((a, b) => a.start - b.start || a.end - b.end);
    write(`// ${relative(dirname(entry.fileName), f.fileName)}\n`, f, 0, 0);
    let pos = 0;
    for (const p of patches) { write(f.text.slice(pos, p.start), f, pos); write(p.text, f, p.start, p.end); pos = p.end; }
    write(f.text.slice(pos), f, pos);
    // (what one module ends with does not go on in the next)
    write("\n;\n", f, f.text.length, f.text.length);
  }
  write("export { };\n", entry, entry.text.length, entry.text.length);
  const where = places(pieces, length), s = member(entry, "then"), d = s && ended(s)?.declarations?.[0], n = d && ((d as ts.NamedDeclaration).name ?? d);
  // (what another module exports under the entry's names, all of it or as a thing of its own, whoever imports the entry gets as well)
  const exported = new Set<string>(), open = new Set<string>();
  const hands = (f: ts.SourceFile, to: Set<string>, handed: Set<ts.SourceFile>): void => {
    if (handed.has(f)) return;
    handed.add(f);
    const all = assignedBy(f);
    for (const sym of all ? [all] : checker.getExportsOfModule(checker.getSymbolAtLocation(f)!)) {
      const space = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym).valueDeclaration : undefined;
      if (space && ts.isSourceFile(space)) { if (plain.has(space)) hands(space, to, handed); continue; }
      const e = ended(sym), name = e && named.get(e);
      if (name !== undefined) to.add(name);
    }
  };
  hands(entry, exported, new Set());
  if (opens) for (const f of files) hands(f, open, new Set());
  return { text: out.join(""), files: [...plain.values()], still: new Set([...still].map((f) => plain.get(f)!)), ...where, names, then: s && ((n && where.position(plain.get(n.getSourceFile())!, n.getStart())) ?? 0),
    exported, open, unsaid: otherwise.size > 0, elements, given: given.map(({ file, pos, ...g }) => ({ at: where.position(plain.get(file)!, pos) ?? -1, ...g })), options: jsxOptions(options), spaces: new Set(spaces.map((s) => where.position(plain.get(s.getSourceFile())!, s.getStart())!)) };

  /** Is the statement kept, as a namespace of the program's is used there as more than `ns.x`? */
  function spacesAsValues(s: ts.ImportDeclaration): boolean {
    const c = s.importClause, b = c?.namedBindings, f = s.getSourceFile();
    const spaces = [...(c?.name ? [c.name] : []), ...(!b ? [] : ts.isNamespaceImport(b) ? [b.name] : b.elements.map((e) => e.name))];
    const is = new Set(spaces.filter((n) => spaceOf(n)).map((n) => checker.getSymbolAtLocation(n)));
    if (!is.size) return false;
    const look = (n: ts.Node): boolean => {
      if (ts.isImportDeclaration(n)) return false;
      if (ts.isIdentifier(n) && refers(n) && is.has(meant(n)!)) {
        let whole = n.parent;
        while (spaceAt(whole)) whole = whole.parent;
        const [, x] = partly(whole);
        if (!x || !called(x)) return !(typeOnly(meant(n)!) && !isOfType(n));
      }
      return ts.forEachChild(n, look) ?? false;
    };
    return look(f);
  }
}

/** Does the name stand where TypeScript reads a type? */
const isOfType = (n: ts.Node): boolean => {
  // (`Kind.A` in a type is one, and so is the `Kind`: TypeScript says it only of the whole)
  let whole = n;
  while ((ts.isQualifiedName(whole.parent) && whole.parent.left === whole) || (ts.isPropertyAccessExpression(whole.parent) && whole.parent.expression === whole)) whole = whole.parent;
  return ts.isPartOfTypeNode(whole) || ts.findAncestor(n, (p) => ts.isTypeQueryNode(p) || (ts.isExpression(p) && !ts.isPropertyAccessExpression(p) && !ts.isIdentifier(p) ? "quit" : false)) !== undefined;
};
/** Is the name on the left of an assignment, or in a pattern there? */
export function isWritten(n: ts.Expression): boolean {
  const p = n.parent;
  if (isAround(p) || ts.isSpreadElement(p) || ts.isArrayLiteralExpression(p)) return isWritten(p);
  if (ts.isShorthandPropertyAssignment(p) || (ts.isPropertyAssignment(p) && p.initializer === n) || ts.isSpreadAssignment(p)) return isWritten(p.parent as ts.Expression);
  if (ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) return p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken;
  if (ts.isForOfStatement(p) || ts.isForInStatement(p)) return p.initializer === n;
  return ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment;
}
