// From TypeScript's syntax tree to the type IR.
//
// This is trusted: the kernel's proof is about the program written here. Three things keep it honest.
//  - It believes no type. A declared type or a cast becomes a goal of the place it describes and changes no value.
//  - Every node it translates it takes (`take`). What is left untaken at the end is refused, so a modifier, a token or a
//    form nobody thought of stops the program instead of passing as if it were not there.
//  - The comparison with Node (observe.ts): `valueOf` says where every expression's value stands.
import ts from "typescript";
import { ITERATOR, spell, type Class, type Fn, type Instr, type PKind, type Program, type Test } from "./ir.ts";
import { arrayCalls, iterate, show, libraryCalls, libraryClasses, libraryConstants, libraryNews, type LibraryFunction, type Out } from "./library.ts";
import { readByNode } from "./translations.ts";

const K = ts.SyntaxKind;

/** `argument`: what a call is given, `stored`: what a class's field is given, where the type asks for a class there and the
 *  function or the class itself may ask for something else. */
export type PlaceKind = "this" | "parameter" | "variable" | "field" | "result" | "claim" | "receiver" | "argument" | "stored" | "value";

export interface Place {
  name: string;
  kind: PlaceKind;
  node: ts.Node;
  /** The classes one of which the declared type asks for (undefined and null are always let through). */
  goal: number[] | undefined;
  /** The function whose place it is: there is one in each call of it. */
  home: number;
}

export interface Lowered {
  program: Program;
  places: Place[];
  /** The node that each instruction comes from, by function and number. */
  at: ts.Node[][];
  /** The place of an expression's value. */
  valueOf: Map<ts.Node, number>;
  fnOf: Map<ts.Node, number>;
  classOf: Map<ts.Node, number>;
  /** The literals and the library calls that make an object or an array. */
  makers: Set<ts.Node>;
  /** The functions of the library's classes, which no text of the program is. */
  library: Set<number>;
  /** For a goal that names no class of the program, the type that asks for it. */
  unmet: Map<number[], string>;
}

/** What a path of tests says of a variable: every test on it came out as said. */
type Path = { test: Test; truth: boolean }[];
/** For a variable's place, the paths that lead here. A variable that is not in it may be anything. */
type Facts = Map<number, Path[]>;
/** What is known where one of the two holds: what both say something of. */
const either = (l: Facts, r: Facts): Facts => new Map([...l].flatMap(([q, a]): [number, Path[]][] => { const b = r.get(q); return b ? [[q, [...a, ...b]]] : []; }));

/** What a test let through of a variable: `copy` holds it, for reads that end before the position `until`. */
interface Refined { place: number; copy: number; until: number }

/** One part of a pattern: which property it takes (by its name, an index or an expression), or that it takes the rest from
 *  an index on; what stands in where that is undefined; and where it goes, with the types that it may have. */
interface Part { node: ts.Node; key: string | ts.Expression | { from: number }; initial: ts.Expression | undefined; to: (q: number, types: readonly ts.Type[], from: number) => void }

const HARMLESS = new Set([K.PublicKeyword, K.PrivateKeyword, K.ProtectedKeyword, K.ReadonlyKeyword, K.AbstractKeyword,
  K.DeclareKeyword, K.OverrideKeyword, K.ExportKeyword, K.DefaultKeyword, K.ConstKeyword]);

/** Does control never go on past the statement? */
function leaves(s: ts.Statement): boolean {
  if (ts.isReturnStatement(s) || ts.isThrowStatement(s) || ts.isBreakStatement(s) || ts.isContinueStatement(s)) return true;
  if (ts.isBlock(s)) { const last = s.statements[s.statements.length - 1]; return last !== undefined && leaves(last); }
  if (ts.isIfStatement(s)) return s.elseStatement !== undefined && leaves(s.thenStatement) && leaves(s.elseStatement);
  return false;
}

/** The instruction with its texts as the kernel reads them. */
function spelled(i: Instr): Instr {
  switch (i[0]) {
    case "const": return ["const", i[1], i[2], spell(i[3])];
    case "get": return ["get", i[1], i[2], spell(i[3])];
    case "set": return ["set", i[1], spell(i[2]), i[3]];
    case "callm": return ["callm", i[1], i[2], spell(i[3]), i[4]];
    case "assume": { const t = i[3]; return t[0] === "has" ? ["assume", i[1], i[2], ["has", spell(t[1])], i[4]] : t[0] === "tag" ? ["assume", i[1], i[2], ["tag", spell(t[1]), t[2]], i[4]] : i; }
    case "norule": return ["norule", spell(i[1])];
    default: return i;
  }
}

/** `x = e`, `x += e`, `x ??= e`: does the operator store what it gives on its left? */
const stores = (op: ts.SyntaxKind): boolean => op >= K.FirstAssignment && op <= K.LastAssignment;
/** `x++`, `--x`. */
const steps = (n: ts.Node): n is ts.PrefixUnaryExpression | ts.PostfixUnaryExpression =>
  (ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken);
/** The operators that never give a string. */
const NO_STRING = new Set([K.LessThanToken, K.LessThanEqualsToken, K.GreaterThanToken, K.GreaterThanEqualsToken, K.EqualsEqualsToken, K.ExclamationEqualsToken,
  K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken, K.InstanceOfKeyword, K.InKeyword, K.MinusToken, K.AsteriskToken, K.SlashToken, K.PercentToken]);

/** The pattern that an assignment may have on its left. */
const isPattern = (e: ts.Node): e is ts.ArrayLiteralExpression | ts.ObjectLiteralExpression => ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e);
/** `e = d` in a pattern: the target, and what stands in where there is nothing. */
const withInitial = (e: ts.Expression): [target: ts.Expression, initial: ts.Expression | undefined] => (ts.isBinaryExpression(e) && e.operatorToken.kind === K.EqualsToken ? [e.left, e.right] : [e, undefined]);
/** The names that a declaration binds. */
const namesIn = (n: ts.BindingName): ts.Identifier[] => (ts.isIdentifier(n) ? [n] : n.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : namesIn(e.name))));
/** Has the node been evaluated before a pattern that stands to its left is taken apart? */
const beforePattern = (n: ts.Node): boolean => {
  const p = n.parent;
  return ts.isBinaryExpression(p) ? p.right === n && p.operatorToken.kind === K.EqualsToken && isPattern(bare(p.left))
    : (ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isBindingElement(p)) && p.initializer === n && !ts.isIdentifier(p.name);
};

function push<K, V>(m: Map<K, V[]>, k: K, v: V): void { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); }

const modified = (n: ts.Node, by: ts.SyntaxKind): boolean => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === by) === true;
/** Only declared (`declare const x: T`, or in a `declare global { }`): whatever it is, it is not in the program. */
const ambient = (d: ts.Node): boolean => ts.findAncestor(d, (n) => modified(n, K.DeclareKeyword)) !== undefined;

/** A signature's `this`, which is not among its parameters. */
const thisOf = (s: ts.Signature | undefined): ts.Symbol | undefined => (s as unknown as { thisParameter?: ts.Symbol } | undefined)?.thisParameter;

const inside = (n: ts.Node, of: ts.Node): boolean => n.pos >= of.pos && n.end <= of.end;

/** (A signature is one without a body.) */
const isFunction = (n: ts.Node): n is ts.FunctionLikeDeclaration => ts.isFunctionLike(n);

/** What leaves nothing at run time around the expression in it: parentheses and casts. */
const isAround = (e: ts.Node): e is ts.ParenthesizedExpression | ts.AsExpression | ts.TypeAssertion | ts.NonNullExpression | ts.SatisfiesExpression =>
  ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isTypeAssertionExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e);
/** The expression in them. */
const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; };

/** The kind of node, for people. (Some kinds have a second name, `LastStatement`, and the number gives that one back.) */
const kind = (n: ts.Node): string => Object.keys(K).find((k) => K[k as keyof typeof K] === n.kind)!;

/** What a name is known by here: its first declaration. (Not its symbol, for which the checker may put another object in
 *  the place while it answers.) */
const key = (s: ts.Symbol): ts.Declaration | undefined => s.valueDeclaration ?? s.declarations?.[0];

export function lower(program: ts.Program, file: ts.SourceFile): Lowered {
  return new Lowering(program, file).run();
}

class Lowering {
  private readonly checker: ts.TypeChecker;
  private readonly program: ts.Program;
  private readonly file: ts.SourceFile;
  private readonly fns: Fn[] = [];
  private readonly classes: Class[] = [];
  private readonly places: Place[] = [];
  private readonly at: ts.Node[][] = [];
  private readonly valueOf = new Map<ts.Node, number>();
  private readonly fnOf = new Map<ts.Node, number>();
  private readonly classOf = new Map<ts.Node, number>();
  private readonly makers = new Set<ts.Node>();
  private readonly library = new Set<number>();
  /** The place and the number of each class of the library's that the program names. */
  private readonly libraryPlaces = new Map<string, number>();
  private readonly libraryIds = new Map<string, number>();
  /** The library's classes that the program names anywhere. */
  private readonly libraryNames = new Set<string>();
  private readonly unmet = new Map<number[], string>();
  /** The object and the index of a member access that has been read: what `x.n += 1` stores goes to the same. */
  private readonly parts = new Map<ts.Node, { object: number; index?: number }>();
  // (these are kept by `key`)
  private readonly classIds = new Map<ts.Declaration | undefined, number>();
  /** The class that each extends, as the text names it: only what a type asks for is found by it. */
  private readonly extended = new Map<number, number>();
  private readonly variables = new Map<ts.Declaration | undefined, number>();
  /** The other way round: what stands at a variable's place. */
  private readonly declaredAt = new Map<number, ts.Declaration>();
  /** Where each variable is assigned after its declaration. */
  private readonly assigned = new Map<ts.Declaration | undefined, ts.Node[]>();
  /** How many variables, functions, classes and enums the file declares by each name. */
  private readonly names = new Map<string, number>();
  private readonly enumsAsValues = new Set<ts.Declaration | undefined>();
  private readonly enums = new Map<ts.Declaration | undefined, Map<string, string | number> | undefined>();
  private readonly seen = new Set<ts.Node>();
  /** Does Node run the program only with its own translation of enums and parameter properties, and is it a module by its
   *  text? */
  private transformed!: boolean;
  private isModule!: boolean;
  // where the code is being written
  private fn = 0;
  private self = 0;
  /** The class whose constructor it is. */
  private making: number | undefined;
  /** The refined copies in force, innermost last, and how many of them were where the block began. */
  private refined: Refined[] = [];
  private known = 0;

  constructor(program: ts.Program, file: ts.SourceFile) {
    this.program = program;
    this.checker = program.getTypeChecker();
    this.file = file;
  }

  run(): Lowered {
    this.prepare();
    this.take(this.file, this.file.endOfFileToken);
    this.self = this.place("this", "this", this.file);
    this.fns.push({ name: "(module)", self: this.self, params: [], ret: this.place("result", "result", this.file), code: [] });
    this.at.push([]);
    this.emit(["undef", this.self], this.file);
    this.refuseMisread();
    this.block(this.file.statements);
    this.refuseTheRest();
    return { program: { fns: this.fns, classes: this.classes, home: this.places.map((p) => p.home) }, places: this.places, at: this.at, valueOf: this.valueOf,
      fnOf: this.fnOf, classOf: this.classOf, makers: this.makers, library: this.library, unmet: this.unmet };
  }

  /** The classes get their numbers, assignments and the enums used as values are found, before anything is written. */
  private prepare(): void {
    const decls: ts.ClassLikeDeclaration[] = [];
    const assign = (target: ts.Node): void => {
      if (ts.isIdentifier(target)) {
        const s = this.symbol(target);
        if (s) push(this.assigned, key(s), target);
      } else if (isAround(target) || ts.isSpreadElement(target) || ts.isSpreadAssignment(target)) assign(target.expression);
      else if (ts.isArrayLiteralExpression(target)) target.elements.forEach(assign);
      else if (ts.isObjectLiteralExpression(target)) target.properties.forEach(assign);
      else if (ts.isPropertyAssignment(target)) assign(target.initializer);
      else if (ts.isShorthandPropertyAssignment(target)) assign(target.name);
      else if (ts.isBinaryExpression(target)) assign(target.left);                  // (with what stands in for nothing)
    };
    const walk = (n: ts.Node): void => {
      if (ts.isClassLike(n) && !ambient(n)) decls.push(n);
      if (ts.isBinaryExpression(n) && stores(n.operatorToken.kind)) assign(n.left);
      if (steps(n)) assign(n.operand);
      if ((ts.isForOfStatement(n) || ts.isForInStatement(n)) && !ts.isVariableDeclarationList(n.initializer)) assign(n.initializer);
      // (a `var` is one variable however often its declaration runs: a closure made in a loop sees the last value)
      if (ts.isVariableDeclarationList(n) && !(n.flags & ts.NodeFlags.BlockScoped)) for (const d of n.declarations) namesIn(d.name).forEach(assign);
      if (ts.isIdentifier(n) && libraryClasses.has(n.text) && this.libraryName(n)) this.libraryNames.add(n.text);
      if (ts.isIdentifier(n)) {
        const s = this.checker.getSymbolAtLocation(n);
        if (s && s.flags & ts.SymbolFlags.Enum && !this.readsEnumMember(n) && !ts.isEnumDeclaration(n.parent) && !ts.isTypeNode(n.parent) && !ts.isQualifiedName(n.parent)) this.enumsAsValues.add(key(s));
      }
      ts.forEachChild(n, walk);
    };
    walk(this.file);
    for (const d of decls) {
      const s = d.name && this.checker.getSymbolAtLocation(d.name);
      const id = this.classes.length;
      this.classes.push({ name: d.name?.text ?? "(class)", parent: null, methods: [], init: null, ctor: null, once: ts.isSourceFile(d.parent) });
      this.classOf.set(d, id);
      this.classIds.set(s ? key(s) : d, id);
    }
    for (const d of decls) for (const h of d.heritageClauses ?? []) if (h.token === K.ExtendsKeyword) for (const t of h.types) {
      const s = ts.isIdentifier(t.expression) ? this.symbol(t.expression) : undefined, p = s && this.classIds.get(key(s));
      if (p !== undefined) this.extended.set(this.classOf.get(d)!, p);
    }
  }
  /** Is it the enum in `E.A` or `E["A"]`? (To assign there, or to delete it, is refused where it stands.) */
  private readsEnumMember(n: ts.Identifier): boolean {
    const p = n.parent;
    return ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p) && ts.isStringLiteralLike(p.argumentExpression);
  }

  /** What the parser and the binder report is about the text and its names: two declarations that TypeScript keeps apart
   *  may be one variable of JavaScript's, or one member that the later takes over. (What the type checker reports is
   *  about types, which nothing here believes. These two lists are read as they are: `@ts-ignore` takes nothing off.) */
  private refuseMisread(): void {
    const { parseDiagnostics, bindDiagnostics } = this.file as unknown as Record<string, ts.Diagnostic[] | undefined>;
    if (!parseDiagnostics || !bindDiagnostics) throw new Error("this TypeScript does not say what its parser and its binder report");
    const walk = (n: ts.Node): void => {
      const name = (n as ts.NamedDeclaration).name;
      // (TypeScript opens no scope for the body of such a constructor: an enum in it is taken for one outside of its name)
      if (ts.isEnumDeclaration(n) && n.parent.parent && ts.isConstructorDeclaration(n.parent.parent) && n.parent.parent.parameters.some((p) => ts.isParameterPropertyDeclaration(p, p.parent))) this.emit(["norule", "an enum in a constructor with a parameter property"], n);
      if (ts.isStringLiteralLike(n) && n.text.includes("\ue001")) this.emit(["norule", "a text with U+E001, which names something here"], n);
      if (name && ts.isIdentifier(name) && (ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n) || ts.isFunctionLike(n) && !ts.isMethodDeclaration(n) || ts.isClassLike(n) || ts.isEnumDeclaration(n))) {
        this.names.set(name.text, (this.names.get(name.text) ?? 0) + 1);
        // (Node's own translation, for one, gives a module's `const Infinity` another name and leaves its uses as they are)
        if (/^(undefined|NaN|Infinity)$/.test(name.text)) this.emit(["norule", `a declaration of ${name.text}, which is not the same variable in everything that makes JavaScript of TypeScript`], name);
        // (`var x; export var x;` is one variable, and two symbols)
        const s = this.checker.getSymbolAtLocation(name);
        if (s && key(this.checker.getExportSymbolOfSymbol(s)) !== key(s)) this.emit(["norule", `${name.text}, which only some of its declarations export`], name);
      }
      ts.forEachChild(n, walk);
    };
    walk(this.file);
    const { otherwise, transformed = false } = readByNode(this.file);
    if (otherwise !== undefined) this.emit(["norule", "what Node reads otherwise than TypeScript: without its types the text goes on from the line before"], this.nodeAt(otherwise));
    this.transformed = transformed;
    // (an `import` and `export = ` are refused as they are)
    this.isModule = this.file.statements.some((s) => ts.isExportDeclaration(s) || modified(s, K.ExportKeyword));
    // (what starts the module waits for it, and so calls a `then` that it exports, with the exports for `this`)
    const exported = this.checker.getSymbolAtLocation(this.file)?.exports?.get(ts.escapeLeadingUnderscores("then"));
    if (exported) this.emit(["norule", "an export with the name `then`"], exported.declarations?.[0] ?? this.file);
    for (const d of [...parseDiagnostics, ...bindDiagnostics]) this.emit(["norule", `what TypeScript calls an error: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`], this.nodeAt(d.start ?? 0));
  }
  /** The smallest node that has the position. */
  private nodeAt(pos: number): ts.Node {
    let n: ts.Node = this.file;
    for (let next: ts.Node | undefined = n; next; next = ts.forEachChild(n, (c) => (c.getStart(this.file) <= pos && pos < c.end ? c : undefined))) n = next;
    return n;
  }
  /** Does Node's translation of enums and parameter properties take the name for another variable than JavaScript does? It
   *  gives an inner variable another name where an outer one has the same, and misses a use in three places: in a `switch`
   *  above the clause that declares the name and in what a case asks for, in the default value of a parameter before the
   *  parameter property of the name, and, when nothing in the file makes it a module, of a function that a block declares. */
  private namedOtherwise(e: ts.Identifier, s: ts.Symbol): boolean {
    const of = key(s), d = of && ts.isBindingElement(of) ? ts.walkUpBindingElementsAndPatterns(of) : of;
    if (!this.transformed || !d) return false;
    const clause = ts.isCaseOrDefaultClause(d.parent) ? d.parent : ts.isVariableDeclarationList(d.parent) && d.parent.flags & ts.NodeFlags.BlockScoped && ts.isCaseOrDefaultClause(d.parent.parent.parent) ? d.parent.parent.parent : undefined;
    if (clause) {
      const own = ts.findAncestor(e, (n) => n.parent === clause.parent);
      if (own && (own.pos < clause.pos || ts.isCaseClause(own) && ts.findAncestor(e, (n) => n === own.expression))) return true;
    }
    if (ts.isParameterPropertyDeclaration(d, d.parent) && e.pos < d.pos) return true;
    return !this.isModule && ts.isFunctionDeclaration(d) && ts.isBlock(d.parent) && !isFunction(d.parent.parent) && (this.names.get(e.text) ?? 0) > 1;
  }

  // ----- what has been looked at -----

  private take(...ns: (ts.Node | undefined)[]): void { for (const n of ns) if (n) this.seen.add(n); }
  private takeAll(n: ts.Node): void { this.seen.add(n); ts.forEachChild(n, (c) => this.takeAll(c)); }
  private takeModifiers(n: ts.Node): void {
    for (const m of ts.canHaveModifiers(n) ? ts.getModifiers(n) ?? [] : []) if (HARMLESS.has(m.kind)) this.take(m);
  }
  /** Whatever no method took: nobody knows when it runs (a method's decorator runs with the class, not with the method), so
   *  the program is refused as a whole. */
  private refuseTheRest(): void {
    const walk = (n: ts.Node): void => {
      if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n) || ts.isTypeParameterDeclaration(n)) return;
      if (this.seen.has(n)) { ts.forEachChild(n, walk); return; }
      this.fn = 0;
      this.emit(["norule", `${kind(n)}, which the lowering did not look at`], n);
    };
    walk(this.file);
  }
  /** There is no translation for the node. Its value is not said either, so nothing may read it as if it were. */
  private refuse(n: ts.Node, what: string): number {
    this.takeAll(n);
    this.emit(["norule", what], n);
    const d = this.temp(n);
    this.emit(["outside", d], n);
    return d;
  }

  // ----- writing -----

  private place(name: string, kind: PlaceKind, node: ts.Node, goal?: number[], home = this.fn): number {
    this.places.push({ name, kind, node, goal, home });
    return this.places.length - 1;
  }
  private temp(node: ts.Node): number { return this.place("", "value", node); }
  /** The text of the node on one line. */
  private textOf(n: ts.Node): string { return n.getText(this.file).replace(/\s+/g, " "); }
  private emit(i: Instr, node: ts.Node): void { this.fns[this.fn]!.code.push(spelled(i)); this.at[this.fn]!.push(node); }
  private prim(k: PKind, n: ts.Node): number { const d = this.temp(n); this.emit(["prim", d, k], n); return d; }
  private undef(n: ts.Node): number { const d = this.temp(n); this.emit(["undef", d], n); return d; }
  private constant(k: PKind, text: string, n: ts.Node): number { const d = this.temp(n); this.emit(["const", d, k, text], n); return d; }
  private coerce(q: number, n: ts.Node): void { this.emit(["coerce", q], n); }
  private out(n: ts.Node): Out {
    return { temp: () => this.temp(n), classOf: (name) => this.libraryClass(name), names: (name) => this.libraryNames.has(name), emit: (i) => {
      if (i[0] === "arr") this.makers.add(n);
      this.emit(i, n);
    } };
  }
  /** The place of a class of the library's. It is written when it is first named, as if the module began with its
   *  statement. */
  private libraryClass(name: string): number {
    const known = this.libraryPlaces.get(name);
    if (known !== undefined) return known;
    const { above, fields, ctor, methods } = libraryClasses.get(name)!, sup = above === undefined ? null : this.libraryClass(above);
    const n = this.file, q = this.place(name, "value", n, undefined, 0), outer = this.fn;
    const cls: Class = { name, parent: above === undefined ? null : this.libraryIds.get(above)!, methods: [], init: null, ctor: null, once: true };
    this.libraryPlaces.set(name, q);
    this.libraryIds.set(name, this.classes.push(cls) - 1);
    const write = (what: string, [params, body]: LibraryFunction): number => {
      const f = this.fns.length, place = (): number => this.place("", "value", n, undefined, f);
      const fn: Fn = { name: `${name}.${what}`, self: place(), params: Array.from({ length: params }, place), ret: place(), code: [] };
      this.fns.push(fn);
      this.at.push([]);
      this.library.add(f);
      this.fn = f;
      body(this.out(n), fn.self, fn.params, fn.ret);
      this.fn = outer;
      return f;
    };
    if (fields) cls.init = write("(fields)", fields);
    if (ctor) cls.ctor = write("constructor", ctor);
    for (const [names, f] of methods) { const m = write(names[0]!, f); for (const k of names) cls.methods.push([k, m]); }
    this.fn = 0;
    this.emit(["cls", q, this.libraryIds.get(name)!, sup], n);
    this.fn = outer;
    return q;
  }

  // ----- names and types -----

  private symbol(id: ts.Identifier): ts.Symbol | undefined {
    return ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id ? this.checker.getShorthandAssignmentValueSymbol(id.parent) : this.checker.getSymbolAtLocation(id);
  }
  /** Is the name the program's at run time too? What is only declared is not there, nor is a function's signature that no
   *  body follows: JavaScript then finds another variable by the name, of an outer function or the library's. */
  private inProgram(s: ts.Symbol): boolean {
    return s.declarations?.some((d) => d.getSourceFile() === this.file && !ambient(d) && (ts.isVariableDeclaration(d) || ts.isBindingElement(d) || ts.isParameter(d) || ts.isClassDeclaration(d) ||
      ts.isFunctionExpression(d) || ts.isEnumDeclaration(d) || (ts.isFunctionDeclaration(d) && d.body !== undefined))) === true;
  }
  /** Is the name declared in the body of a function in whose parameters it is used? JavaScript does not look there. */
  private unseen(e: ts.Identifier, s: ts.Symbol): boolean {
    for (let p: ts.Node = e; !ts.isSourceFile(p); p = p.parent) {
      const f = p.parent;
      if (ts.isParameter(p) && isFunction(f) && f.body && s.declarations?.some((d) => inside(d, f.body!))) return true;
    }
    return false;
  }
  /** The name of a global the library declares. */
  private libraryName(e: ts.Expression): string | undefined {
    if (!ts.isIdentifier(e)) return undefined;
    const d = this.symbol(e)?.valueDeclaration;
    return d && this.program.isSourceFileDefaultLibrary(d.getSourceFile()) ? e.text : undefined;
  }
  /** The place of a variable, a parameter, a function or a class the program declares. */
  private variable(s: ts.Symbol): number {
    const d = key(s)!;
    let q = this.variables.get(d);
    if (q === undefined) {
      const f = ts.findAncestor(d.parent, isFunction);      // (whose variable it is, wherever it is used first)
      q = this.place(s.name, "variable", d, ts.isVariableDeclaration(d) || ts.isBindingElement(d) ? this.goalOf(this.typeOf(d)) : undefined, f ? this.fnOf.get(f)! : 0);
      this.bind(d, q);
    }
    return q;
  }
  private bind(d: ts.Declaration, q: number): void { this.variables.set(d, q); this.declaredAt.set(q, d); }
  /** Where the variable of the place is assigned after its declaration. (`this` never is.) */
  private assignments(q: number): ts.Node[] { const d = this.declaredAt.get(q); return (d && this.assigned.get(d)) ?? []; }
  /** The classes of the program that a class's type names: one, or none for a class that is only declared (`declare class`)
   *  or stands in another file, of which nothing here makes an instance. Undefined for a type that is no class's. */
  private classesOf(t: ts.Type): number[] | undefined {
    const s = t.getSymbol(), f = (t as ts.ObjectType).objectFlags ?? 0;
    if (!s || !(s.flags & ts.SymbolFlags.Class) || !(f & (ts.ObjectFlags.Class | ts.ObjectFlags.Reference))) return undefined;
    const c = this.classIds.get(key(s));
    return c === undefined ? [] : [c];
  }
  /** What a declared type asks for: classes of the program, one of which the value has to be an instance of. Undefined
   *  where the type lets anything else in; none at all for a class that the program does not have, or for two at once that
   *  no class is. (With several types, where any of them will do.) */
  private goalOf(...us: readonly ts.Type[]): number[] | undefined {
    const asks = this.oneOf(us), goal = typeof asks === "string" ? undefined : [...new Set(asks)].sort((a, b) => a - b);
    if (goal?.length === 0) this.unmet.set(goal, us.map((t) => this.checker.typeToString(t)).join(" | "));
    return goal;
  }
  private oneOf(us: readonly ts.Type[]): number[] | "nothing" | "anything" {
    const parts = us.map((u) => this.asks(u));
    return parts.includes("anything") ? "anything" : parts.every((p) => p === "nothing") ? "nothing" : parts.flatMap((p) => (typeof p === "string" ? [] : p));
  }
  /** The classes a type asks for, or that it lets in `nothing` (but undefined and null), or `anything` else. */
  private asks(t: ts.Type): number[] | "nothing" | "anything" {
    if (t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Void | ts.TypeFlags.Never)) return "nothing";
    // (what a type parameter, or a type that has to be worked out, is in any case)
    const worked = (): number[] | "nothing" | "anything" => { const c = this.checker.getBaseConstraintOfType(t); return c && c !== t ? this.asks(c) : "anything"; };
    // (two things at once: the classes that are both. `T & object` says nothing part by part, but as a whole)
    const both = (us: readonly ts.Type[]): number[] | "anything" => {
      const classes = us.map((u) => this.asks(u)).filter((p) => typeof p !== "string");
      return classes.length === 0 ? "anything" : this.common(classes);
    };
    if (t.flags & ts.TypeFlags.Instantiable) return worked();
    if (t.isUnion()) return this.oneOf(t.types);
    if (t.isIntersection()) { const asks = both(t.types); return asks === "anything" ? worked() : asks; }
    const own = this.classesOf(t);
    if (own) return own;
    // (`interface I extends A { x }` is `A & { x }` by another name)
    const of = (t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? (t as ts.TypeReference).target : t;
    return (of as ts.ObjectType).objectFlags & ts.ObjectFlags.Interface ? both(this.checker.getBaseTypes(of as ts.InterfaceType)) : "anything";
  }
  /** The classes that are one of each of these, without those that extend another of them. */
  private common(of: readonly number[][]): number[] {
    const all = [...this.classes.keys()].filter((k) => of.every((p) => p.some((c) => this.isBelow(k, c))));
    return all.filter((k) => !all.some((c) => this.isBelow(k, c) && !this.isBelow(c, k)));
  }
  private typeOf(n: ts.Node): ts.Type { return this.checker.getTypeAtLocation(n); }
  /** Is the class the other one, or does it extend it, as the text names them? */
  private isBelow(c: number, of: number): boolean {
    const met = new Set<number>();                   // (two can extend each other)
    for (let q: number | undefined = c; q !== undefined && !met.has(q); q = this.extended.get(q)) { if (q === of) return true; met.add(q); }
    return false;
  }

  /** The signatures by which the type of the place where a function stands declares it: `const f: (this: A) => B = ...`.
   *  There are several where the type has overloads, or lets in one function or another. */
  private declaredAs(n: ts.FunctionLikeDeclaration): readonly ts.Signature[] {
    // (TypeScript's own look-up of a member knows index signatures, and which part of a union the object's others leave)
    const members = this.checker as unknown as { getContextualTypeForObjectLiteralElement(n: ts.ObjectLiteralElementLike): ts.Type | undefined };
    const t = ts.isFunctionExpression(n) || ts.isArrowFunction(n) ? this.checker.getContextualType(n)
      : ts.isMethodDeclaration(n) && ts.isObjectLiteralExpression(n.parent) ? members.getContextualTypeForObjectLiteralElement(n) : undefined;
    return t ? this.callsOf(t) : [];
  }
  private callsOf(t: ts.Type): readonly ts.Signature[] { return t.isUnion() ? t.types.flatMap((u) => this.callsOf(u)) : this.checker.getApparentType(t).getCallSignatures(); }
  /** What a member of a class gives that does not say it itself: what the class and the interfaces say that its class names
   *  behind `extends` and `implements`, all of them; and those above, where these do not say it themselves either. */
  private givenAbove(n: ts.FunctionLikeDeclaration): number[] | undefined {
    const goals: number[][] = [], names = new Set<string>();
    const ask = (d: ts.Declaration): void => {
      const s = (d as ts.NamedDeclaration).name && this.checker.getSymbolAtLocation((d as ts.NamedDeclaration).name!);
      if (!s || !ts.isClassLike(d.parent)) return;
      for (const t of d.parent.heritageClauses?.flatMap((h) => [...h.types]) ?? []) {
        const p = this.checker.getPropertiesOfType(this.typeOf(t)).find((p) => p.escapedName === s.escapedName), up = p && key(p);
        const gives = p ? this.callsOf(this.checker.getTypeOfSymbolAtLocation(p, n)).map((c) => c.getReturnType()) : [], goal = this.goalOf(...gives);
        if (goal) { goals.push(goal); names.add(gives.map((g) => this.checker.typeToString(g)).join(" | ")); }
        if (up && ts.isMethodDeclaration(up) && !up.type) ask(up);
      }
    };
    ask(n);
    const all = goals.length ? this.common(goals) : undefined;
    if (all?.length === 0) this.unmet.set(all, [...names].join(" & "));
    return all;
  }
  /** The types that the `j`-th of the `n` arguments for a rest parameter of type `t` may have. What stands behind the open
   *  part of a tuple (`[...number[], A]`) is counted from its end. */
  private restOf(t: ts.Type, j: number, n: number): ts.Type[] {
    if (t.isUnion()) return t.types.flatMap((u) => this.restOf(u, j, n));
    let one = t.getNumberIndexType();
    if (this.checker.isTupleType(t)) {
      const { elementFlags: of } = (t as ts.TupleTypeReference).target, open = of.findIndex((f) => f & ts.ElementFlags.Variable), fromEnd = of.length - (n - j);
      const i = open < 0 || j < open ? j : Math.max(open, fromEnd);
      one = this.checker.getTypeArguments(t as ts.TupleTypeReference)[i];
      if (one && of[i]! & ts.ElementFlags.Variadic) one = one.getNumberIndexType();
    }
    return one ? [one] : [];
  }

  // ----- tests and what they say -----

  /** The place whose value an expression reads without changing it: a variable or `this`. */
  private refinable(e: ts.Expression): number | undefined {
    e = bare(e);
    if (e.kind === K.ThisKeyword) return this.self;
    if (!ts.isIdentifier(e)) return undefined;
    const s = this.symbol(e);
    return s && this.inProgram(s) ? this.variables.get(key(s)) : undefined;
  }
  /** What it says of the variables in `c`, whose value has been lowered, that it came out as `truth`. */
  private facts(c: ts.Expression, truth: boolean): Facts {
    c = bare(c);
    const one = (e: ts.Expression, test: Test, t: boolean): Facts => {
      const q = this.refinable(e);
      return q === undefined ? new Map() : new Map([[q, [[{ test, truth: t }]]]]);
    };
    if (ts.isPrefixUnaryExpression(c) && c.operator === K.ExclamationToken) return this.facts(c.operand, !truth);
    const called = ts.isCallExpression(c) && c.arguments.length === 1 ? bare(c.expression) : undefined;
    if (called && ts.isPropertyAccessExpression(called) && called.name.text === "isArray" && this.libraryName(called.expression) === "Array") return one((c as ts.CallExpression).arguments[0]!, ["arr"], truth);
    if (!ts.isBinaryExpression(c)) return new Map();
    const op = c.operatorToken.kind;
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) {
      const l = this.facts(c.left, truth), r = this.facts(c.right, truth), out: Facts = new Map();
      if ((op === K.AmpersandAmpersandToken) !== truth) return either(l, r);      // one of them came out as `truth`
      for (const q of new Set([...l.keys(), ...r.keys()])) {                      // both did
        const a = l.get(q) ?? [[]], b = r.get(q) ?? [[]];
        if (a.length * b.length <= 16) out.set(q, a.flatMap((x) => b.map((y) => [...x, ...y])));
      }
      return out;
    }
    if (op === K.InstanceOfKeyword) { const e = this.written(c.right); return e === undefined ? new Map() : one(c.left, ["inst", e], truth); }
    if (op === K.InKeyword && ts.isStringLiteralLike(c.left)) return one(c.right, ["has", c.left.text], truth);
    const same = op === K.EqualsEqualsEqualsToken || op === K.EqualsEqualsToken;
    if (same || op === K.ExclamationEqualsEqualsToken || op === K.ExclamationEqualsToken) {
      const l = bare(c.left), r = bare(c.right), [of, type] = ts.isTypeOfExpression(l) ? [l, r] : [r, l];
      if (ts.isTypeOfExpression(of) && ts.isStringLiteralLike(type)) return one(of.expression, ["typeof", type.text], same === truth);
    }
    if (op === (truth ? K.EqualsEqualsEqualsToken : K.ExclamationEqualsEqualsToken)) { const l = this.tag(c.left, c.right); return l.size > 0 ? l : this.tag(c.right, c.left); }
    return new Map();
  }
  /** `x.k === v` came out true. (That it came out false says nothing: the object may not have its tag yet.) */
  private tag(a: ts.Expression, v: ts.Expression): Facts {
    a = bare(a);
    if (ts.isTypeOfExpression(a)) {                                               // (what a `switch` asks for)
      const q = this.refinable(a.expression), t = bare(v);
      return q !== undefined && ts.isStringLiteralLike(t) ? new Map([[q, [[{ test: ["typeof", t.text], truth: true }]]]]) : new Map();
    }
    const e = this.written(v);
    if (e === undefined || ts.isOptionalChain(a)) return new Map();
    const k = ts.isPropertyAccessExpression(a) && ts.isIdentifier(a.name) ? a.name.text
      : ts.isElementAccessExpression(a) && ts.isStringLiteralLike(a.argumentExpression) ? a.argumentExpression.text : undefined;
    if (k === undefined || !(ts.isPropertyAccessExpression(a) || ts.isElementAccessExpression(a))) return new Map();
    const q = this.refinable(a.expression);
    return q === undefined ? new Map() : new Map([[q, [[{ test: ["tag", k, e], truth: true }]]]]);
  }
  /** How far into `region`, which runs after `tests` in the order it is written, the variable holds what was tested: to
   *  where it is first assigned. Undefined when that cannot be said. Where the text stands says something only of one run
   *  of it: a variable from outside the function is also assigned by the next call, which may come in between. */
  private holds(q: number, tests: readonly ts.Node[], region: readonly ts.Node[]): number | undefined {
    const sets = this.assignments(q);
    if (!sets.length) return Infinity;
    // (a field's initializer runs at every `new`, not where it stands)
    const owner = (n: ts.Node): ts.Node | undefined => ts.findAncestor(n.parent, (p) => isFunction(p) || ts.isClassElement(p) || ts.isSourceFile(p));
    const here = region[0] && owner(region[0]);
    if (!here || (!ts.isSourceFile(here) && owner(this.declaredAt.get(q)!) !== here)) return undefined;
    let until = Infinity;
    for (const a of sets) {
      if (owner(a) !== here) return undefined;             // (a closure may assign it at any call)
      if (tests.some((x) => inside(a, x))) return undefined;       // (after the test: `x instanceof A && (x = y)`)
      const r = region.find((x) => inside(a, x));
      if (!r) continue;
      // the assignment happens when all of it has been evaluated (`(x) = x.next`), or the part of a pattern (`[x, y = x] = [v]`);
      // a loop runs what is before it again
      let whole: ts.Node = a;
      while (isAround(whole.parent)) whole = whole.parent;
      if (!ts.isArrayLiteralExpression(whole.parent)) whole = whole.parent;
      until = Math.min(until, whole.end);
      for (let p: ts.Node = a; p !== r.parent; p = p.parent) {
        if (ts.isIterationStatement(p, false)) until = Math.min(until, p.pos);
        // (every case is asked before a `default` runs, wherever that stands)
        if (ts.isCaseClause(p.parent) && p.parent.expression === p) until = Math.min(until, p.parent.parent.pos);
        if (beforePattern(p)) until = Math.min(until, p.parent.pos);
      }
    }
    return until;
  }
  /** From here on the variables of `facts` are read as what the tests let through, as far as `region` goes. The caller
   *  takes the copies off `refined` again. */
  private refine(facts: Facts, tests: readonly ts.Node[], region: readonly ts.Node[]): void {
    const n = tests[0]!;
    for (const [q, paths] of facts) {
      const until = this.holds(q, tests, region);
      if (until === undefined) continue;
      const copy = this.temp(n), from = this.read(q, n);
      for (const path of paths) {
        let s = from;
        for (const { test, truth } of path) { const d = this.temp(n); this.emit(["assume", d, s, test, truth], n); s = d; }
        this.emit(["copy", copy, s], n);
      }
      this.refined.push({ place: q, copy, until });
    }
  }
  /** Writes `body`, which is `region`, where the facts hold. */
  private under(facts: Facts, tests: readonly ts.Node[], region: readonly ts.Node[], body: () => void): void {
    const depth = this.refined.length;
    this.refine(facts, tests, region);
    body();
    this.refined.length = depth;
  }
  /** The place to read the variable from at the node. */
  private read(q: number, at: ts.Node): number {
    for (let i = this.refined.length - 1; i >= 0; i--) { const r = this.refined[i]!; if (r.place === q && at.end <= r.until) return r.copy; }
    return q;
  }

  // ----- expressions -----

  /** Writes the expression and gives the place of its value. */
  private expr(e: ts.Expression): number {
    this.take(e);
    const q = this.value(e);
    this.valueOf.set(e, q);
    return q;
  }
  /** The arguments of a call. One is asked for what the parameter's type is for this call, unless the function asks the same
   *  itself: in `new Box<A>(x)` the parameter is a `T`, an overload's signature is not the function that runs, and behind a
   *  method or a function's type any function may stand. */
  private given(e: ts.CallExpression | ts.NewExpression): number[] {
    const ps = this.checker.getResolvedSignature(e)?.getParameters() ?? [], last = ps.length - 1;
    const isRest = (p: ts.Symbol | undefined): boolean => { const d = p?.valueDeclaration; return d !== undefined && ts.isParameter(d) && d.dotDotDotToken !== undefined; };
    return (e.arguments ?? []).map((a, i) => {
      const q = this.expr(a), rest = i >= last && isRest(ps[last]), p = rest ? ps[last] : ps[i];
      if (!p) return q;
      const t = this.checker.getTypeOfSymbolAtLocation(p, e), goal = this.goalOf(...(rest ? this.restOf(t, i - last, e.arguments!.length - last) : [t])), of = p.valueDeclaration;
      if (!goal || goal.join() === this.places[q]!.goal?.join()) return q;
      if (!rest && of && ts.isParameter(of) && this.runs(of.parent, e) && goal.join() === this.goalOf(this.typeOf(of))?.join()) return q;
      const d = this.place(p.name, "argument", a, goal);
      this.emit(["copy", d, q], a);
      return d;
    });
  }
  /** The object before the dot, at `o`, is given to the call as well: it is asked for what the signature's `this` is. */
  private givenThis(e: ts.CallExpression, object: ts.Expression, o: number): number {
    const p = thisOf(this.checker.getResolvedSignature(e)), goal = p && this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, e));
    if (!goal || goal.join() === this.places[o]!.goal?.join()) return o;
    const d = this.place("this", "argument", object, goal);
    this.emit(["copy", d, o], object);
    return d;
  }
  /** Is the function that the checker finds for the call the one that runs? (Else its parameters say nothing of this call:
   *  a method can be another class's, a variable can have another function, and what is a `typeof C` another class.) */
  private runs(f: ts.Node, e: ts.CallExpression | ts.NewExpression): boolean {
    if (!isFunction(f) || !f.body) return false;
    let c: ts.Expression = e.expression;
    while (ts.isParenthesizedExpression(c)) c = c.expression;
    const s = ts.isIdentifier(c) ? this.symbol(c) : undefined, d = s && key(s);
    if (c === f || c.kind === K.SuperKeyword) return true;      // (what `extends` names is a class of the program)
    return d !== undefined && !this.assigned.get(d)?.length && (d === f || (ts.isVariableDeclaration(d) ? d.initializer === f : ts.isClassDeclaration(d)));
  }
  private claim(e: ts.Expression, goal: number[]): number { return this.place(this.textOf(e), "claim", e, goal); }
  /** The place of an expression that has just been written. */
  private written(e: ts.Node): number | undefined { return this.valueOf.get(e); }

  private value(e: ts.Expression): number {
    switch (e.kind) {
      case K.ParenthesizedExpression: return this.expr((e as ts.ParenthesizedExpression).expression);
      case K.NonNullExpression: return this.expr((e as ts.NonNullExpression).expression);
      case K.AsExpression: case K.TypeAssertionExpression: case K.SatisfiesExpression: {
        const c = e as ts.AsExpression | ts.TypeAssertion | ts.SatisfiesExpression;       // (`satisfies` says it too)
        const s = this.expr(c.expression), goal = this.goalOf(this.checker.getTypeFromTypeNode(c.type));
        if (!goal) return s;
        const d = this.claim(e, goal);
        this.emit(["copy", d, s], e);
        return d;
      }
      case K.NumericLiteral: return this.constant("num", String(Number((e as ts.NumericLiteral).text)), e);
      case K.BigIntLiteral: return this.prim("other", e);
      case K.StringLiteral: case K.NoSubstitutionTemplateLiteral: return this.constant("str", (e as ts.StringLiteralLike).text, e);
      case K.TrueKeyword: return this.constant("bool", "true", e);
      case K.FalseKeyword: return this.constant("bool", "false", e);
      case K.NullKeyword: return this.undef(e);
      case K.RegularExpressionLiteral: { const d = this.temp(e); this.emit(["outside", d], e); return d; }
      case K.TemplateExpression: {
        const t = e as ts.TemplateExpression;
        this.take(t.head);
        for (const s of t.templateSpans) { this.take(s, s.literal); this.coerce(this.expr(s.expression), s); }
        return this.prim("str", e);
      }
      case K.ThisKeyword: return this.read(this.self, e);
      case K.Identifier: return this.identifier(e as ts.Identifier);
      case K.FunctionExpression: case K.ArrowFunction: {
        const f = this.lowerFunction(e as ts.FunctionExpression | ts.ArrowFunction);
        const d = this.temp(e);
        this.emit(["fn", d, f], e);
        const name = (e as ts.FunctionExpression).name;
        if (name) { const s = this.symbol(name); this.take(name); if (s) this.emit(["copy", this.variable(s), d], e); }
        return d;
      }
      case K.ObjectLiteralExpression: return this.object(e as ts.ObjectLiteralExpression);
      case K.ArrayLiteralExpression: {
        const d = this.temp(e);
        this.makers.add(e);
        this.emit(["arr", d], e);
        let open = false;                        // (behind a spread nobody knows the index)
        for (const [i, x] of (e as ts.ArrayLiteralExpression).elements.entries()) {
          if (ts.isOmittedExpression(x)) this.take(x);
          else if (ts.isSpreadElement(x)) { open = true; this.take(x); this.emit(["putElem", d, this.each(x.expression, x)], x); }
          else this.emit(open ? ["putElem", d, this.expr(x)] : ["set", d, String(i), this.expr(x)], x);
        }
        return d;
      }
      case K.PropertyAccessExpression: return this.property(e as ts.PropertyAccessExpression);
      case K.ElementAccessExpression: return this.element(e as ts.ElementAccessExpression);
      case K.CallExpression: return this.call(e as ts.CallExpression);
      case K.NewExpression: {
        const c = e as ts.NewExpression;
        const lib = this.libraryName(c.expression);
        if (c.arguments?.some(ts.isSpreadElement)) return this.refuse(e, "new with a spread");
        if (lib !== undefined && !libraryClasses.has(lib)) {
          if (!libraryNews.has(lib)) return this.refuse(e, `new ${lib}`);
          this.take(c.expression);
          const d = this.temp(e);
          this.emit(["lib", d, this.given(c)], e);
          return d;
        }
        const f = this.expr(c.expression);
        const d = this.temp(e);
        this.emit(["new", d, f, this.given(c)], e);
        return d;
      }
      case K.PrefixUnaryExpression: case K.PostfixUnaryExpression: return this.unary(e as ts.PrefixUnaryExpression | ts.PostfixUnaryExpression);
      case K.TypeOfExpression: this.expr((e as ts.TypeOfExpression).expression); return this.prim("str", e);
      case K.VoidExpression: this.expr((e as ts.VoidExpression).expression); return this.undef(e);
      case K.BinaryExpression: return this.binary(e as ts.BinaryExpression);
      case K.ConditionalExpression: {
        const c = e as ts.ConditionalExpression;
        this.take(c.questionToken, c.colonToken);
        this.expr(c.condition);
        const d = this.temp(e);
        this.under(this.facts(c.condition, true), [c.condition], [c.whenTrue], () => this.emit(["copy", d, this.expr(c.whenTrue)], c.whenTrue));
        this.under(this.facts(c.condition, false), [c.condition], [c.whenFalse], () => this.emit(["copy", d, this.expr(c.whenFalse)], c.whenFalse));
        return d;
      }
      default: return this.refuse(e, kind(e));
    }
  }

  /** The global `undefined`. (A parameter may have the name too.) */
  private isUndefined(e: ts.Expression): boolean { return ts.isIdentifier(e) && e.text === "undefined" && !this.symbol(e)?.declarations?.length; }
  private identifier(e: ts.Identifier): number {
    const s = this.symbol(e);
    if (this.isUndefined(e)) return this.undef(e);
    const lib = this.libraryName(e);
    if (lib !== undefined && libraryClasses.has(lib)) return this.libraryClass(lib);
    if (lib !== undefined) { const k = libraryConstants.get(lib); return k ? this.prim(k, e) : this.refuse(e, `the library's ${lib} as a value`); }
    const why = this.strange(e, s);
    return s && !why ? this.read(this.variable(s), e) : this.refuse(e, `${e.text}, ${why}`);
  }
  /** Why the name cannot be read or assigned as a variable, a function or a class of the program's. */
  private strange(e: ts.Identifier, s: ts.Symbol | undefined): string | undefined {
    return !s || !this.inProgram(s) ? "which the program does not declare" : this.unseen(e, s) ? "which a parameter's default value does not see"
      : this.namedOtherwise(e, s) ? "which is not the same variable in everything that makes JavaScript of TypeScript"
      : s.flags & ts.SymbolFlags.Enum ? "an enum that is a value, or whose members may read as something else than what is written" : undefined;
  }

  private object(e: ts.ObjectLiteralExpression): number {
    const d = this.temp(e);
    this.makers.add(e);
    this.emit(["obj", d], e);
    for (const p of e.properties) {
      this.take(p);
      const key = p.name && this.key(p.name);
      if (key === undefined) { this.refuse(p, `${kind(p)} in an object literal`); continue; }
      if (ts.isPropertyAssignment(p)) this.emit(["set", d, key, this.expr(p.initializer)], p);
      else if (ts.isShorthandPropertyAssignment(p)) {
        const q = this.identifier(p.name);
        this.emit(["set", d, key, q], p);
      } else if (ts.isMethodDeclaration(p)) {
        const t = this.temp(p);
        this.emit(["fn", t, this.lowerFunction(p)], p);
        this.emit(["set", d, key, t], p);
      } else this.refuse(p, `${kind(p)} in an object literal`);
    }
    return d;
  }
  /** The name a property is declared under, where it is written out. */
  private key(n: ts.PropertyName): string | undefined {
    if (ts.isIdentifier(n) || ts.isStringLiteralLike(n)) { this.take(n); return n.text; }
    if (ts.isNumericLiteral(n)) { this.take(n); return String(Number(n.text)); }
    if (ts.isBigIntLiteral(n)) { this.take(n); return String(BigInt(n.text.slice(0, -1))); }
    const k = ts.isComputedPropertyName(n) ? this.named(n.expression) : undefined;
    if (k !== undefined) this.takeAll(n);
    return k;
  }
  /** The name of the property that an index writes out. */
  private named(e: ts.Expression): string | undefined {
    if (ts.isStringLiteralLike(e)) return e.text;
    return ts.isPropertyAccessExpression(e) && e.name.text === "iterator" && this.libraryName(e.expression) === "Symbol" ? ITERATOR : undefined;
  }

  /** The object of a member access, at a place that its declared class is asked of. (`this` has been asked where the
   *  function begins; again only where its type has become another since, behind a type guard.) */
  private receiver(e: ts.Expression, member: string): number {
    if (e.kind === K.SuperKeyword) return this.refuse(e, "super's property");
    return this.relied(e, this.expr(e), [this.typeOf(e)], member);
  }
  /** The value at `o`, whose property is read because of its type, which is one of these. */
  private relied(e: ts.Node, o: number, types: readonly ts.Type[], member: string): number {
    const goal = this.goalOf(...types);
    if (!goal || (e.kind === K.ThisKeyword && this.places[this.self]!.goal?.join() === goal.join())) return o;
    const d = this.place(member, "receiver", e, goal);
    this.emit(["copy", d, o], e);
    return d;
  }
  /** What iterating over the expression gives. (That is a call of its `[Symbol.iterator]()`, and of the `next()` of what that
   *  gives.) */
  private each(e: ts.Expression, at: ts.Node): number { return this.iterated(this.receiver(e, "[Symbol.iterator]()"), [this.typeOf(e)], e, at); }
  private iterated(o: number, types: readonly ts.Type[], e: ts.Node, at: ts.Node): number {
    const { iterators, results } = this.iteration(types);
    return iterate(this.out(at), o, (q, what) => (what === "iterator" ? this.relied(e, q, iterators, ".next()") : this.relied(e, q, results, ".value")));
  }
  /** `E.A` or `E["A"]`: the enum itself, not another object that has its type, and the member by the name that is written. */
  private enumMember(e: ts.PropertyAccessExpression | ts.ElementAccessExpression): number | undefined {
    const of = ts.isIdentifier(e.expression) ? this.symbol(e.expression) : undefined;
    const k = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression.text : undefined;
    const v = of && of.flags & ts.SymbolFlags.Enum && k !== undefined ? this.enumValues(of)?.get(k) : undefined;
    if (v === undefined) return undefined;
    this.takeAll(e);
    const d = this.constant(typeof v === "number" ? "num" : "str", String(v), e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);      // (before its statement has run the enum is undefined)
    return d;
  }
  /** What the members of an enum read as, where that is sure; undefined where it is not. An enum is an object that its
   *  statement fills in: a second declaration adds its members later, and another name for it can write to it. */
  private enumValues(s: ts.Symbol): Map<string, string | number> | undefined {
    if (!this.enums.has(key(s))) {
      const d = s.declarations?.length === 1 ? s.declarations[0]! : undefined;
      this.enums.set(key(s), d && ts.isEnumDeclaration(d) && d.getSourceFile() === this.file && !ambient(d) && !this.enumsAsValues.has(key(s)) ? this.enumMembers(d) : undefined);
    }
    return this.enums.get(key(s));
  }
  /** The members of an enum's declaration and their values, where all of them are written out; undefined where one is not.
   *  A number's member is stored under the number too: that can be another member's name, and it turns the value into a
   *  text. A name from outside the enum, what comes to NaN or Infinity, and a power are not the same in everything that
   *  makes JavaScript of TypeScript. */
  private enumMembers(d: ts.EnumDeclaration): Map<string, string | number> | undefined {
    const out = new Map<string, string | number>(), isIt = (s: ts.Symbol | undefined): boolean => s !== undefined && key(s) === d;
    const number = (e: ts.Expression): boolean => ts.isNumericLiteral(e) || (ts.isParenthesizedExpression(e) && number(e.expression)) ||
      (ts.isPrefixUnaryExpression(e) && number(e.operand)) ||
      (ts.isBinaryExpression(e) && e.operatorToken.kind !== K.AsteriskAsteriskToken && number(e.left) && number(e.right)) ||
      (ts.isIdentifier(e) && typeof out.get(e.text) === "number") ||                                // (inside the enum that is its member)
      (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && isIt(this.symbol(e.expression)) && typeof out.get(e.name.text) === "number");
    for (const m of d.members) {
      const k = ts.isIdentifier(m.name) || ts.isStringLiteralLike(m.name) ? m.name.text : "__proto__", v = this.checker.getConstantValue(m), by = m.initializer;
      if (k === "__proto__" || String(Number(k)) === k || v === undefined || !(typeof v === "string" ? by && ts.isStringLiteralLike(by) : Number.isFinite(v) && (!by || number(by)))) return undefined;
      out.set(k, v);
    }
    return out;
  }
  private property(e: ts.PropertyAccessExpression): number {
    const c = this.enumMember(e);
    if (c !== undefined) return c;
    const lib = this.libraryName(e.expression);
    if (lib !== undefined) {
      const k = libraryConstants.get(`${lib}.${e.name.text}`);
      if (!k) return this.refuse(e, `${lib}.${e.name.text}`);
      this.takeAll(e);
      return this.prim(k, e);
    }
    if (!ts.isIdentifier(e.name)) return this.refuse(e, "a private name");
    this.take(e.name, e.questionDotToken);
    const o = this.receiver(e.expression, `.${e.name.text}`);
    this.parts.set(e, { object: o });
    const d = this.temp(e);
    this.emit(["get", d, o, e.name.text], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }
  private element(e: ts.ElementAccessExpression): number {
    const c = this.enumMember(e);
    if (c !== undefined) return c;
    this.take(e.questionDotToken);
    const o = this.receiver(e.expression, "[...]"), k = this.named(e.argumentExpression);
    const d = this.temp(e), i = this.index(e.argumentExpression);
    this.parts.set(e, { object: o, index: i });
    this.emit(k !== undefined ? ["get", d, o, k] : ["index", d, o, i], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }
  /** What stands between the brackets. (A symbol is no value here, only the name that it is written as.) */
  private index(e: ts.Expression): number {
    if (this.named(e) !== ITERATOR) return this.expr(e);
    this.takeAll(e);
    return this.prim("other", e);
  }

  private call(e: ts.CallExpression): number {
    if (e.arguments.some(ts.isSpreadElement)) return this.refuse(e, "a call with a spread");
    let c: ts.Expression = e.expression;
    // (`(a.b)()`, `(a.b as F)()` and `a.b!()` call b with a for `this`; `(0, a.b)()` does not)
    while (isAround(c)) {
      if ("type" in c && this.goalOf(this.checker.getTypeFromTypeNode(c.type))) return this.refuse(e, "a call of what is cast to a class");
      this.take(c);
      c = c.expression;
    }
    if (c.kind === K.SuperKeyword) {
      this.take(c);
      if (this.making === undefined) return this.refuse(e, "super(...) outside a constructor");
      const args = this.given(e), above = this.classes[this.making]!.parent;
      if (above !== null) this.emit(["super", this.self, above, args], e);
      return this.self;                          // (the value of `super(...)` is `this`)
    }
    this.take(e.questionDotToken);
    const member = ts.isPropertyAccessExpression(c) ? this.libraryName(c.expression) : undefined;
    const lib = member !== undefined ? `${member}.${(c as ts.PropertyAccessExpression).name.text}` : this.libraryName(c);
    if (lib !== undefined) {
      const f = libraryCalls.get(lib);
      if (!f) return this.refuse(e, lib);
      this.takeAll(c);
      const d = this.temp(e);
      return f(this.out(e), this.given(e), d, e.arguments[0] && this.said(e.arguments[0])) ? d : this.refuse(e, `this use of ${lib}`);
    }
    const by = ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.name) ? c.name : ts.isElementAccessExpression(c) ? c.argumentExpression : undefined;
    const of = c as ts.PropertyAccessExpression | ts.ElementAccessExpression;
    if (by) {                                               // `a.b(...)` and `a[b](...)`: a is `this`
      const k = by === (c as ts.PropertyAccessExpression).name ? (by as ts.Identifier).text : this.named(by as ts.Expression);
      this.take(of, of.questionDotToken);
      let o = this.receiver(of.expression, k === undefined ? "[...]()" : k === ITERATOR ? "[Symbol.iterator]()" : `.${k}()`), f: number | undefined;
      if (k === undefined) { f = this.temp(of); this.emit(["index", f, o, this.expr(by as ts.Expression)], of); } else this.takeAll(by);
      o = this.givenThis(e, of.expression, o);
      const args = this.given(e);
      const d = this.temp(e), ofArray = k === undefined ? undefined : arrayCalls.get(k);
      if (ofArray) {                                              // what is an array runs the array's method, the rest its own
        const a = this.temp(e), rest = this.temp(e), r = this.temp(e);
        // (where no array comes nothing of it happens: `x.length !== a` is true of every x, if there is an a)
        const there = (q: number): number => { const t = this.temp(e); this.emit(["assume", t, q, ["tag", "length", a], false], e); this.emit(["undef", t], e); return t; };
        this.emit(["assume", a, o, ["arr"], true], e);
        ofArray(this.out(e), a, args.map(there), r);
        this.emit(["copy", d, there(r)], e);
        this.emit(["assume", rest, o, ["arr"], false], e);
        o = rest;
      }
      this.emit(k === undefined ? ["call", d, f!, o, args] : ["callm", d, o, k, args], e);
      if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
      return d;
    }
    const f = this.expr(c);
    const args = this.given(e);
    const d = this.temp(e);
    this.emit(["call", d, f, this.undef(e), args], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }

  /** The text of a string that is written out, "" for what is no string in any case; undefined when it may be any. */
  private said(e: ts.Expression): string | undefined {
    e = bare(e);
    if (ts.isStringLiteralLike(e)) return e.text;
    if (ts.isNumericLiteral(e) || e.kind === K.TrueKeyword || e.kind === K.FalseKeyword || e.kind === K.NullKeyword || ts.isTypeOfExpression(e) || ts.isVoidExpression(e) ||
      ts.isPrefixUnaryExpression(e) || ts.isPostfixUnaryExpression(e) || ts.isObjectLiteralExpression(e) || ts.isArrayLiteralExpression(e) || ts.isNewExpression(e)) return "";
    return ts.isBinaryExpression(e) && NO_STRING.has(e.operatorToken.kind) ? "" : undefined;
  }

  private unary(e: ts.PrefixUnaryExpression | ts.PostfixUnaryExpression): number {
    if (e.operator === K.ExclamationToken) { this.expr(e.operand); return this.prim("bool", e); }
    const s = this.expr(e.operand);
    this.coerce(s, e);
    const d = this.temp(e);
    this.emit(["op", d, [s], false], e);
    if (steps(e)) this.target(e.operand, () => d);
    return d;
  }

  private binary(e: ts.BinaryExpression): number {
    const op = e.operatorToken.kind;
    this.take(e.operatorToken);
    if (op === K.EqualsToken) return this.target(e.left, () => this.expr(e.right), [this.typeOf(e.right)]);
    if (op === K.CommaToken) { this.expr(e.left); return this.expr(e.right); }
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken || op === K.QuestionQuestionToken) {
      const l = this.expr(e.left), d = this.temp(e);
      this.emit(["copy", d, l], e.left);
      // (where `??` goes on the left side came out no more true than where `||` does)
      this.under(this.facts(e.left, op === K.AmpersandAmpersandToken), [e.left], [e.right], () => this.emit(["copy", d, this.expr(e.right)], e.right));
      return d;
    }
    if (op === K.AmpersandAmpersandEqualsToken || op === K.BarBarEqualsToken || op === K.QuestionQuestionEqualsToken) {
      const l = this.expr(e.left), r = this.expr(e.right), d = this.temp(e);
      this.emit(["copy", d, l], e.left);
      this.emit(["copy", d, r], e.right);
      this.target(e.left, () => r);
      return d;
    }
    if (op === K.InstanceOfKeyword) {
      this.expr(e.left);
      const lib = this.libraryName(e.right);
      if (lib === undefined || libraryClasses.has(lib)) this.expr(e.right);
      else { this.take(e.right); const q = this.temp(e.right); this.emit(["outside", q], e.right); this.valueOf.set(e.right, q); }
      return this.prim("bool", e);
    }
    if (op === K.InKeyword) {
      this.coerce(this.expr(e.left), e.left);
      this.expr(e.right);
      return this.prim("bool", e);
    }
    const l = this.expr(e.left), r = this.expr(e.right);
    if (op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken) return this.prim("bool", e);
    const nullish = (x: ts.Expression): boolean => x.kind === K.NullKeyword || this.isUndefined(x);
    if ((op === K.EqualsEqualsToken || op === K.ExclamationEqualsToken) && (nullish(e.left) || nullish(e.right))) return this.prim("bool", e);
    this.coerce(l, e.left);
    this.coerce(r, e.right);
    switch (op) {
      case K.EqualsEqualsToken: case K.ExclamationEqualsToken:
      case K.LessThanToken: case K.LessThanEqualsToken: case K.GreaterThanToken: case K.GreaterThanEqualsToken:
        return this.prim("bool", e);
      case K.PlusToken: case K.PlusEqualsToken: case K.MinusToken: case K.MinusEqualsToken:
      case K.AsteriskToken: case K.AsteriskEqualsToken: case K.SlashToken: case K.SlashEqualsToken:
      case K.PercentToken: case K.PercentEqualsToken: case K.AsteriskAsteriskToken: case K.AsteriskAsteriskEqualsToken:
      case K.AmpersandToken: case K.AmpersandEqualsToken: case K.BarToken: case K.BarEqualsToken:
      case K.CaretToken: case K.CaretEqualsToken: case K.LessThanLessThanToken: case K.LessThanLessThanEqualsToken:
      case K.GreaterThanGreaterThanToken: case K.GreaterThanGreaterThanEqualsToken:
      case K.GreaterThanGreaterThanGreaterThanToken: case K.GreaterThanGreaterThanGreaterThanEqualsToken: {
        const d = this.temp(e);
        this.emit(["op", d, [l, r], op === K.PlusToken || op === K.PlusEqualsToken], e);
        if (stores(op)) this.target(e.left, () => d);
        return d;
      }
      default: return this.refuse(e, `the operator ${ts.tokenToString(op) ?? K[op]}`);
    }
  }

  /** `t = v`: the target's own parts are evaluated first, then the value. (Those of `x.n += 1`, `x.n++` and `x.n ??= v` have
   *  been, when the target was read.) `types`: those that the value may have, for a pattern. */
  private target(t: ts.Expression, value: () => number, types: readonly ts.Type[] = [], from = 0): number {
    this.take(t);
    if (isAround(t)) {
      // (a cast says here what may be stored; where it has been read, it is asked once for both)
      const goal = "type" in t ? this.goalOf(this.checker.getTypeFromTypeNode(t.type)) : undefined;
      return this.target(t.expression, !goal ? value : () => { const v = value(); this.emit(["copy", this.written(t) ?? this.claim(t, goal), v], t); return v; }, types, from);
    }
    if (isPattern(t)) { const v = value(); this.takeApart(t, v, types, this.partsOf(t), from); return v; }
    if (ts.isIdentifier(t)) {
      const s = this.symbol(t);
      const v = value(), why = this.strange(t, s);
      if (s && !why) this.emit(["copy", this.variable(s), v], t); else this.refuse(t, `an assignment to ${t.text}, ${why}`);
      return v;
    }
    const parts = this.parts.get(t);
    if (ts.isPropertyAccessExpression(t) && ts.isIdentifier(t.name)) {
      this.take(t.name);
      const o = parts?.object ?? this.receiver(t.expression, `.${t.name.text} =`), v = value();
      this.emit(["set", o, t.name.text, this.stored(t, v)], t);
      return v;
    }
    if (ts.isElementAccessExpression(t)) {
      const o = parts?.object ?? this.receiver(t.expression, "[...] ="), i = parts?.index ?? this.index(t.argumentExpression), v = value(), s = this.stored(t, v), k = this.named(t.argumentExpression);
      this.emit(k !== undefined ? ["set", o, k, s] : ["setIndex", o, i, s], t);
      return v;
    }
    this.refuse(t, `an assignment to ${kind(t)}`);
    return value();
  }
  /** What is stored in a class's field. It is asked for what the field's type is for this object, where the class itself asks
   *  for something else: the `v` of a `Box<A>` is an A, that of a `Box` can be anything. And for what the type of an object
   *  of a class says of a name that the class does not have: by an index signature, or `C & { x: A }`. */
  private stored(t: ts.PropertyAccessExpression | ts.ElementAccessExpression, v: number): number {
    // (what stands in the brackets has a declaration too, which is not the field's, where it is not the name itself)
    const name = ts.isPropertyAccessExpression(t) ? t.name : ts.isStringLiteralLike(t.argumentExpression) ? t.argumentExpression : undefined;
    const d = name && this.checker.getSymbolAtLocation(name)?.valueDeclaration, field = d && this.isField(d) ? d : undefined;
    const goal = field || this.goalOf(this.typeOf(t.expression)) ? this.goalOf(this.typeOf(t)) : undefined;
    if (!goal || (field && goal.join() === this.goalOf(this.typeOf(field))?.join()) || goal.join() === this.places[v]!.goal?.join()) return v;
    const q = this.place(this.textOf(t), "stored", t, goal);
    this.emit(["copy", q, v], t);
    return q;
  }

  // ----- patterns -----

  /** Takes the value at `v`, which has one of the types, apart as a pattern says: reads each part and hands it on. An array
   *  gives what it has at each index, anything else what its iterator gives. `from`: with the elements from there on. */
  private takeApart(p: ts.Node, v: number, types: readonly ts.Type[], parts: readonly Part[], from = 0): void {
    const array = ts.isArrayBindingPattern(p) || ts.isArrayLiteralExpression(p);
    // (a parameter has been asked for what it is, and the rest of an array has been made here)
    const o = ts.isParameter(p.parent) || ts.isSpreadElement(p.parent) ? v : this.relied(p, v, types, this.textOf(p));
    let there = o, other: number | undefined;
    if (array) {
      const rest = this.temp(p);
      there = this.temp(p);
      this.emit(["assume", there, o, ["arr"], true], p);
      this.emit(["assume", rest, o, ["arr"], false], p);
      other = this.iterated(rest, types, p, p);
    }
    for (const { node, key, initial, to } of parts) {
      const q = this.temp(node);
      if (typeof key === "object" && "from" in key) {
        if (other === undefined) { this.refuse(node, "the rest of an object"); continue; }
        const x = this.temp(node);
        this.emit(["arr", q], node);
        this.emit(["elem", x, there], node);
        this.emit(["putElem", q, x], node);
        this.emit(["putElem", q, other], node);
        to(q, types, from + key.from);
        continue;
      }
      if (typeof key === "string") this.emit(["get", q, there, key], node); else this.emit(["index", q, there, this.expr(key)], node);
      if (other !== undefined) { this.emit(["copy", q, other], node); this.emit(["undef", q], node); }
      if (initial) this.emit(["copy", q, this.expr(initial)], node);
      to(q, [...this.partTypes(types, array, typeof key === "string" ? key : this.typeOf(key), from), ...(initial ? [this.typeOf(initial)] : [])], 0);
    }
  }
  /** The parts of the pattern on the left of an assignment. */
  private partsOf(t: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression): Part[] {
    const part = (node: ts.Node, key: Part["key"], e: ts.Expression): Part => {
      const [target, initial] = withInitial(e);
      this.take(e, (e as Partial<ts.BinaryExpression>).operatorToken);
      return { node, key, initial, to: (q, types, from) => void this.target(target, () => q, types, from) };
    };
    if (ts.isArrayLiteralExpression(t)) return t.elements.flatMap((x, i): Part[] => {
      this.take(x);
      return ts.isOmittedExpression(x) ? [] : ts.isSpreadElement(x) ? [part(x, { from: i }, x.expression)] : [part(x, String(i), x)];
    });
    return t.properties.flatMap((x): Part[] => {
      this.take(x);
      if (ts.isShorthandPropertyAssignment(x)) { this.take(x.equalsToken); return [{ node: x, key: x.name.text, initial: x.objectAssignmentInitializer, to: (q) => void this.target(x.name, () => q) }]; }
      if (ts.isPropertyAssignment(x)) return [part(x, this.keyed(x.name), x.initializer)];
      if (ts.isSpreadAssignment(x)) return [part(x, { from: 0 }, x.expression)];
      this.refuse(x, `${kind(x)} in a pattern`);
      return [];
    });
  }
  /** The name that a pattern takes, or the expression for it. */
  private keyed(n: ts.PropertyName): string | ts.Expression {
    this.take(n);
    return this.key(n) ?? (n as ts.ComputedPropertyName).expression;
  }
  /** The types that one part of a value with one of the types may have. (For a declaration TypeScript says it itself.) `key`:
   *  a name, or the type of one that is computed. */
  private partTypes(types: readonly ts.Type[], array: boolean, key: string | ts.Type, from: number): ts.Type[] {
    const names = typeof key === "string" ? [key] : (key.isUnion() ? key.types : [key]).map((k) => (k.isStringLiteral() || k.isNumberLiteral() ? String(k.value) : ""));
    return names.flatMap((name) => this.apart(types).flatMap((t) => {
      // (what stands behind the front of a tuple has no name of its own)
      if (array && this.checker.isTupleType(t)) return this.restOf(t, Number(name) + from, Infinity);
      const own = this.memberTypes([t], (k) => k === (array ? String(Number(name) + from) : name));
      return own.length ? own : array ? this.eachTypes([t]) : [(/^\d+$/.test(name) ? t.getNumberIndexType() : undefined) ?? t.getStringIndexType() ?? []].flat();
    }));
  }
  /** Those of what iterating over the value gives. */
  private eachTypes(types: readonly ts.Type[]): ts.Type[] { return this.apart(types).flatMap((t) => t.getNumberIndexType() ?? this.iteration([t]).values); }
  /** The types one by one, where a value may have one or another: for a type parameter what it is in any case. */
  private apart(types: readonly ts.Type[]): ts.Type[] { return types.flatMap((t) => (t.isUnion() ? this.apart(t.types) : [this.checker.getApparentType(t)])); }
  private memberTypes(types: readonly ts.Type[], is: (name: string) => boolean): ts.Type[] {
    return this.apart(types).flatMap((t) => (t.flags & ts.TypeFlags.Any ? [t] : this.checker.getPropertiesOfType(t).filter((p) => is(p.name)).map((p) => this.checker.getTypeOfSymbolAtLocation(p, this.file))));
  }
  /** What iterating over a value with one of the types goes through: the types of the iterators, of what their `next()` gives,
   *  and of the values in that. */
  private iteration(types: readonly ts.Type[]): { iterators: ts.Type[]; results: ts.Type[]; values: ts.Type[] } {
    const gives = (from: readonly ts.Type[], is: (name: string) => boolean): ts.Type[] => this.apart(this.memberTypes(from, is)).flatMap((t) => (t.flags & ts.TypeFlags.Any ? [t] : t.getCallSignatures().map((s) => s.getReturnType())));
    const iterators = gives(types, (k) => k.startsWith("__@iterator")), results = gives(iterators, (k) => k === "next");
    // (what stands with `done: true` is none of them)
    const going = this.apart(results).filter((t) => !this.memberTypes([t], (k) => k === "done").some((d) => this.checker.typeToString(d) === "true"));
    return { iterators, results, values: this.memberTypes(going, (k) => k === "value") };
  }

  /** Is it a field of a class, also by a declaration in an interface of the class's name? */
  private isField(d: ts.Declaration): boolean {
    return ts.isPropertyDeclaration(d) || ts.isParameter(d) || (ts.isPropertySignature(d) && ts.isInterfaceDeclaration(d.parent) && ((this.checker.getSymbolAtLocation(d.parent.name)?.flags ?? 0) & ts.SymbolFlags.Class) !== 0);
  }

  // ----- functions and classes -----

  /** What the place where a function stands asks of its `this`: the body's first mention of it has that type, and where it
   *  has none, the signatures there (`as`) may still have one. */
  private thisAt(n: ts.FunctionLikeDeclaration, as: readonly ts.Signature[]): number[] | undefined {
    const mention = (x: ts.Node): ts.Node | undefined => (x.kind === K.ThisKeyword ? x : isFunction(x) && !ts.isArrowFunction(x) || ts.isClassLike(x) ? undefined : ts.forEachChild(x, mention));
    const own = n.body && mention(n.body), by = as.flatMap((s) => thisOf(s) ?? []);
    if (own) return this.goalOf(this.typeOf(own));
    return by.length === as.length ? this.goalOf(...by.map((s) => this.checker.getTypeOfSymbolAtLocation(s, n))) : undefined;
  }

  /** The function's number; its code is written where nothing else of the current function is. */
  private lowerFunction(n: ts.FunctionLikeDeclaration, cls?: number): number {
    const id = this.fns.length, arrow = ts.isArrowFunction(n);
    const thisParam = n.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this"), as = this.declaredAs(n);
    const name = (n.name ? n.name.getText(this.file) : ts.isConstructorDeclaration(n) ? "constructor" : "(function)");
    const self = this.place("this", "this", thisParam ?? n, thisParam ? this.goalOf(this.typeOf(thisParam)) : cls !== undefined ? [cls] : arrow ? undefined : this.thisAt(n, as), id);
    const ret = this.place("result", "result", n, n.type ? this.goalOf(this.checker.getTypeFromTypeNode(n.type)) : as.length ? this.goalOf(...as.map((s) => s.getReturnType())) : this.givenAbove(n), id);
    const fn: Fn = { name: cls !== undefined ? `${this.classes[cls]!.name}.${name}` : name, self, params: [], ret, code: [] };
    this.fns.push(fn);
    this.at.push([]);
    this.fnOf.set(n, id);
    const outer = { fn: this.fn, self: this.self, refined: this.refined, known: this.known, making: this.making };
    this.fn = id;
    if (!arrow) { this.self = self; this.making = ts.isConstructorDeclaration(n) ? cls : undefined; }
    this.refined = this.constants();
    this.takeModifiers(n);
    if (arrow) this.take(n.equalsGreaterThanToken);
    const given: [ts.ParameterDeclaration, number][] = [];
    for (const p of n.parameters) {
      this.take(p);
      this.takeModifiers(p);
      if (p === thisParam) { this.take(p.name); continue; }
      if (p.dotDotDotToken) { this.refuse(p, "a rest parameter"); continue; }
      if (!ts.isIdentifier(p.name) && ts.isParameterPropertyDeclaration(p, n)) { this.refuse(p, "a parameter property that is a pattern"); continue; }
      this.take(p.name, p.questionToken);
      const q = this.place(this.textOf(p.name), "parameter", p, this.goalOf(this.typeOf(p)));
      fn.params.push(q);
      given.push([p, q]);
      this.bind(p, q);
    }
    // (when all have their places: a function in a default value may use a later parameter)
    for (const [p, q] of given) {
      if (p.initializer) this.emit(["copy", q, this.expr(p.initializer)], p);
      if (!ts.isIdentifier(p.name)) this.bindName(p.name, q, p);
      else if (ts.isParameterPropertyDeclaration(p, n)) this.emit(["set", self, p.name.text, q], p);
    }
    if (n.asteriskToken || modified(n, K.AsyncKeyword)) {
      this.take(n.asteriskToken, ...(ts.getModifiers(n) ?? []));
      this.emit(["norule", n.asteriskToken ? "a generator" : "an async function"], n);
    }
    const body = n.body;
    if (!body) this.emit(["norule", "a function without a body"], n);
    else if (ts.isBlock(body)) { this.take(body); this.block(body.statements); this.emit(["undef", ret], body); }
    else this.emit(["copy", ret, this.expr(body)], body);
    ({ fn: this.fn, self: this.self, refined: this.refined, known: this.known, making: this.making } = outer);
    return id;
  }

  /** What was tested and holds in a function written here, whenever that runs: of the variables that are never assigned. */
  private constants(): Refined[] { return this.refined.filter((r) => !this.assignments(r.place).length); }

  private classDeclaration(n: ts.ClassDeclaration): void {
    const id = this.classOf.get(n)!, cls = this.classes[id]!;
    this.takeModifiers(n);
    let sup: number | null = null;
    for (const h of n.heritageClauses ?? []) {
      if (h.token === K.ImplementsKeyword) { this.takeAll(h); continue; }
      this.take(h);
      for (const t of h.types) {
        this.take(t);
        const s = ts.isIdentifier(t.expression) ? this.symbol(t.expression) : undefined, lib = this.libraryName(t.expression);
        if (lib !== undefined && libraryClasses.has(lib)) this.libraryClass(lib);
        const p = lib !== undefined ? this.libraryIds.get(lib) : s && this.classIds.get(key(s));
        if (p === undefined) { this.refuse(t.expression, "extends something that is no class of the program"); continue; }
        if (this.isBelow(p, id)) { this.refuse(t.expression, "a class that extends itself"); continue; }
        cls.parent = p;
        sup = this.expr(t.expression);
      }
    }
    cls.init = this.fns.length;
    const self = this.place("this", "this", n, [id], cls.init);
    const init: Fn = { name: `${cls.name}.(fields)`, self, params: [], ret: this.place("result", "result", n, undefined, cls.init), code: [] };
    this.fns.push(init);
    this.at.push([]);
    const inInit = (body: () => void): void => {
      const outer = { fn: this.fn, self: this.self, refined: this.refined, making: this.making };
      this.fn = cls.init!;
      this.self = self;
      this.refined = this.constants();
      this.making = undefined;
      body();
      ({ fn: this.fn, self: this.self, refined: this.refined, making: this.making } = outer);
    };
    for (const m of n.members) {
      this.take(m);
      const fixed = modified(m, K.StaticKeyword);
      if (ts.isSemicolonClassElement(m)) continue;
      if (ts.isIndexSignatureDeclaration(m)) { this.takeAll(m); continue; }
      if (ts.isConstructorDeclaration(m)) {
        if (!m.body) { this.takeAll(m); continue; }
        if (cls.ctor !== null) { this.refuse(m, "a constructor written twice"); continue; }
        cls.ctor = this.lowerFunction(m, id);
        for (const p of m.parameters) if (ts.isParameterPropertyDeclaration(p, m) && ts.isIdentifier(p.name)) {
          const k = p.name.text;
          inInit(() => this.emit(["set", self, k, this.undef(p)], p));      // (there, and undefined, before the argument comes)
        }
        continue;
      }
      const k = m.name && !fixed ? this.key(m.name) : undefined;
      if (k === undefined || !(ts.isMethodDeclaration(m) || ts.isPropertyDeclaration(m))) { this.refuse(m, `${fixed ? "a static member" : kind(m)} in a class`); continue; }
      if (ts.isMethodDeclaration(m)) {
        this.take(m.questionToken);
        if (!m.body) { this.takeAll(m); continue; }
        if (cls.methods.some(([name]) => name === spell(k))) { this.refuse(m, "a method written twice"); continue; }
        cls.methods.push([spell(k), this.lowerFunction(m, id)]);
        continue;
      }
      this.takeModifiers(m);
      this.take(m.questionToken, m.exclamationToken);
      inInit(() => this.emit(["set", self, k, m.initializer ? this.expr(m.initializer) : this.undef(m)], m));
    }
    const s = n.name && this.checker.getSymbolAtLocation(n.name);
    inInit(() => this.fields(n, cls, self));
    this.take(n.name);
    const d = s ? this.variable(s) : this.temp(n);
    this.emit(["cls", d, id, sup], n);
  }

  /** Asks for what the class's fields hold: those that it writes, those that an interface of its name declares or inherits,
   *  and a base class's where they have another type here (`class Names extends Box<Name>`). What the base class has been
   *  asked itself holds for this one's instances too. A field that is declared twice is asked for both. */
  private fields(n: ts.ClassDeclaration, cls: Class, self: number): void {
    const base = n.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0]?.expression, s = base && ts.isIdentifier(base) ? this.symbol(base) : undefined;
    const above = s && this.checker.getDeclaredTypeOfSymbol(s);      // (as the base class knows itself: not `Box<Name>`)
    const asks = (p: ts.Symbol): number[] | undefined => this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, n));
    for (const p of this.checker.getPropertiesOfType(this.typeOf(n))) {
      const d = key(p) ?? n;                                         // (`Record<"a", A>` declares none)
      const goal = asks(p), same = above?.getProperty(p.name), own = d.parent === n || d.parent.parent === n;      // (or its constructor's)
      const ask = (by: ts.Declaration, goal: number[]): void => this.emit(["get", this.place(`${cls.name}.${p.name}`, "field", by, goal), self, p.name], by);
      if (goal && (own || goal.join() !== (same && asks(same))?.join())) ask(d, goal);
      for (const by of same ? [] : p.declarations ?? []) {
        const said = by !== d && this.isField(by) ? (by as ts.PropertyDeclaration).type : undefined, also = said && this.goalOf(this.checker.getTypeFromTypeNode(said));
        if (also) ask(by, also);
      }
    }
  }

  // ----- statements -----

  /** `known`: how much of `refined` holds where the block begins. A function declared in it can be called from there on,
   *  before any test that stands above its text. */
  private block(ss: readonly ts.Statement[], known = this.refined.length): void {
    const depth = this.refined.length, outer = this.known;
    this.known = known;
    ss.forEach((s, i) => {
      this.statement(s);
      if (!ts.isIfStatement(s)) return;
      // after `if (test) return`, the rest runs where the test came out false
      const then = leaves(s.thenStatement), otherwise = s.elseStatement !== undefined && leaves(s.elseStatement);
      if (then === otherwise) return;
      const ran = then ? s.elseStatement : s.thenStatement, rest = ss.slice(i + 1);
      this.refine(this.facts(s.expression, !then), [s.expression], ran ? [ran, ...rest] : rest);
    });
    this.refined.length = depth;
    this.known = outer;
  }

  private statement(s: ts.Statement): void {
    this.take(s);
    if (ambient(s)) { this.takeAll(s); return; }           // (nothing runs; a use of the name is refused)
    switch (s.kind) {
      case K.InterfaceDeclaration: case K.TypeAliasDeclaration: this.takeAll(s); return;
      case K.EmptyStatement: return;
      case K.EnumDeclaration: {
        const e = s as ts.EnumDeclaration;
        if (!this.enumMembers(e)) { this.refuse(s, "an enum with a member that may come to something else than is written, or run something"); return; }
        this.takeAll(s);
        return;
      }
      case K.ExportDeclaration: {
        const e = s as ts.ExportDeclaration;
        if (e.moduleSpecifier) this.refuse(s, "an export from another module"); else this.takeAll(s);
        return;
      }
      case K.ClassDeclaration: this.classDeclaration(s as ts.ClassDeclaration); return;
      case K.FunctionDeclaration: {
        const f = s as ts.FunctionDeclaration;
        if (!f.body) { this.takeAll(s); return; }        // an overload's signature: a type
        const sym = f.name && this.checker.getSymbolAtLocation(f.name);
        this.take(f.name);
        const d = sym ? this.variable(sym) : this.temp(s), refined = this.refined;
        this.refined = refined.slice(0, this.known);
        this.emit(["fn", d, this.lowerFunction(f)], s);
        this.refined = refined;
        return;
      }
      case K.VariableStatement: this.takeModifiers(s); this.declarations((s as ts.VariableStatement).declarationList); return;
      case K.ExpressionStatement: this.expr((s as ts.ExpressionStatement).expression); return;
      case K.Block: this.block((s as ts.Block).statements); return;
      case K.IfStatement: {
        const c = s as ts.IfStatement;
        this.expr(c.expression);
        this.under(this.facts(c.expression, true), [c.expression], [c.thenStatement], () => this.statement(c.thenStatement));
        const e = c.elseStatement;
        if (e) this.under(this.facts(c.expression, false), [c.expression], [e], () => this.statement(e));
        return;
      }
      case K.ForStatement: {
        const f = s as ts.ForStatement;
        if (f.initializer) { if (ts.isVariableDeclarationList(f.initializer)) this.declarations(f.initializer); else this.expr(f.initializer); }
        if (f.condition) this.expr(f.condition);
        const facts: Facts = f.condition ? this.facts(f.condition, true) : new Map(), tests = [f.condition ?? s];
        this.under(facts, tests, [f.statement], () => this.statement(f.statement));
        const i = f.incrementor;
        // (it runs after the body, whose assignments end what was tested)
        if (i) this.under(new Map([...facts].filter(([q]) => this.holds(q, tests, [f.statement]) === Infinity)), tests, [i], () => this.expr(i));
        return;
      }
      case K.WhileStatement: {
        const w = s as ts.WhileStatement;
        this.expr(w.expression);
        this.under(this.facts(w.expression, true), [w.expression], [w.statement], () => this.statement(w.statement));
        return;
      }
      case K.DoStatement: this.statement((s as ts.DoStatement).statement); this.expr((s as ts.DoStatement).expression); return;
      case K.ForOfStatement: {
        const f = s as ts.ForOfStatement;
        if (f.awaitModifier) { this.refuse(s, "for await"); return; }
        const x = this.each(f.expression, s), l = f.initializer;
        if (ts.isVariableDeclarationList(l)) {
          if (l.flags & ts.NodeFlags.Using) { this.refuse(s, "using"); return; }
          const d = l.declarations[0];
          if (!d) { this.refuse(s, "a loop without a variable"); return; }
          if (this.caught(l, d)) { this.refuse(s, "a var with the name of a caught value"); return; }
          this.take(l, d);
          this.bindName(d.name, x, l);
          if (!(l.flags & ts.NodeFlags.BlockScoped)) for (const n of namesIn(d.name)) this.bindName(n, this.undef(d), d);
        } else this.target(l, () => x, this.eachTypes([this.typeOf(f.expression)]));
        this.statement(f.statement);
        return;
      }
      case K.ReturnStatement: {
        const r = s as ts.ReturnStatement;
        const f = ts.findAncestor(s, isFunction);
        if (r.expression && f && ts.isConstructorDeclaration(f)) { this.refuse(s, "a constructor that returns a value"); return; }
        this.emit(["copy", this.fns[this.fn]!.ret, r.expression ? this.expr(r.expression) : this.undef(s)], s);
        return;
      }
      case K.ThrowStatement: {
        const v = this.expr((s as ts.ThrowStatement).expression);
        // (whoever reports what nobody catches shows it, and may ask for its text: Node does, outside an ES module)
        this.coerce(v, s);
        show(this.out(s), [v]);
        this.emit(["throw", v], s);
        return;
      }
      case K.TryStatement: {
        const t = s as ts.TryStatement;
        this.statement(t.tryBlock);
        const c = t.catchClause;
        if (c) {
          this.take(c);
          if (c.variableDeclaration) {
            const q = this.temp(c);
            this.take(c.variableDeclaration);
            this.emit(["catch", q], c);
            this.bindName(c.variableDeclaration.name, q, c);
          }
          this.statement(c.block);
        }
        if (t.finallyBlock) this.statement(t.finallyBlock);
        return;
      }
      case K.SwitchStatement: this.switch(s as ts.SwitchStatement); return;
      case K.BreakStatement: case K.ContinueStatement: this.take((s as ts.BreakStatement).label); return;
      case K.LabeledStatement: this.take((s as ts.LabeledStatement).label); this.statement((s as ts.LabeledStatement).statement); return;
      default: this.refuse(s, kind(s));
    }
  }

  private declarations(l: ts.VariableDeclarationList): void {
    this.take(l);
    if (l.flags & ts.NodeFlags.Using) { this.refuse(l, "using"); return; }
    for (const d of l.declarations) {
      if (this.caught(l, d)) { this.refuse(d, "a var with the name of a caught value"); continue; }
      this.take(d, d.exclamationToken);
      const v = d.initializer ? this.expr(d.initializer) : this.undef(d);
      this.bindName(d.name, v, d);
      // (a `var` is undefined before its declaration has run)
      if (!(l.flags & ts.NodeFlags.BlockScoped)) for (const n of namesIn(d.name)) this.bindName(n, this.undef(d), d);
      this.askedAgain(d);
    }
  }
  /** `var x: any; var x: A;` is one variable, and each of its declarations asks for what it says. */
  private askedAgain(d: ts.VariableDeclaration): void {
    const s = this.checker.getSymbolAtLocation(d.name), goal = d.type && this.goalOf(this.checker.getTypeFromTypeNode(d.type));
    if (s && goal && key(s) !== d) this.emit(["copy", this.place(s.name, "variable", d, goal), this.variable(s)], d);
  }
  /** `catch (e) { var e = 1; }` declares a variable of the function and assigns the clause's. (With a pattern in the clause
   *  it is no program.) */
  private caught(l: ts.VariableDeclarationList, d: ts.VariableDeclaration): boolean {
    const names = l.flags & ts.NodeFlags.BlockScoped ? [] : namesIn(d.name).map((n) => n.text);
    for (let p: ts.Node = l.parent; !isFunction(p) && !ts.isSourceFile(p); p = p.parent) {
      const e = ts.isCatchClause(p) ? p.variableDeclaration?.name : undefined;
      if (e && ts.isIdentifier(e) && names.includes(e.text)) return true;
    }
    return false;
  }
  /** Gives the value at `v` to the name, or to each name of the pattern its part. */
  private bindName(n: ts.BindingName, v: number, at: ts.Node): void {
    if (ts.isIdentifier(n)) {
      const s = this.checker.getSymbolAtLocation(n);
      this.take(n);
      if (s) this.emit(["copy", this.variable(s), v], at);          // (a name that is missing is an error of the parser's)
      return;
    }
    this.take(n);
    const array = ts.isArrayBindingPattern(n);
    this.takeApart(n, v, [this.typeOf(n)], n.elements.flatMap((e, i): Part[] => {
      this.take(e);
      if (ts.isOmittedExpression(e)) return [];
      this.take(e.dotDotDotToken);
      const s = this.checker.getSymbolAtLocation(e.name);
      // (a name that has been declared before has that declaration's type, and what this one says is not asked)
      if (s && key(s) !== e) { this.refuse(e, "a pattern with a name that is declared before"); return []; }
      const name = e.propertyName ?? (e.name as ts.Identifier);
      return [{ node: e, key: e.dotDotDotToken ? { from: i } : array ? String(i) : this.keyed(name), initial: e.initializer, to: (q) => this.bindName(e.name, q, e) }];
    }));
  }

  private switch(s: ts.SwitchStatement): void {
    this.take(s.caseBlock);
    this.expr(s.expression);
    const clauses = s.caseBlock.clauses, cases = clauses.filter(ts.isCaseClause);
    for (const c of clauses) { this.take(c); if (ts.isCaseClause(c)) this.expr(c.expression); }
    let before: Facts | undefined;                        // what is known where the clause before goes on into this one
    const known = this.refined.length;                    // (the clauses are one block: a function of one is there in all)
    for (const c of clauses) {
      const own: Facts = ts.isCaseClause(c) ? this.tag(s.expression, c.expression) : new Map(), facts = before ? either(before, own) : own;
      this.under(facts, [s.expression, ...cases.map((x) => x.expression)], clauses.flatMap((x) => [...x.statements]), () => this.block(c.statements, known));
      const last = c.statements[c.statements.length - 1];
      before = last && leaves(last) ? undefined : facts;
    }
  }
}
