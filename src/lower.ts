// From TypeScript's syntax tree to the type IR.
//
// This is trusted: the kernel's proof is about the program written here. Three things keep it honest.
//  - It believes no type. A declared type or a cast becomes a goal of the place it describes and changes no value.
//  - Every node it translates it takes (`take`). What is left untaken at the end is refused, so a modifier, a token or a
//    form nobody thought of stops the program instead of passing as if it were not there.
//  - The comparison with Node (observe.ts): `valueOf` says where every expression's value stands.
import ts from "typescript";
import { spell, type Class, type Fn, type Instr, type PKind, type Program, type Test } from "./ir.ts";
import { arrayCalls, libraryCalls, libraryConstants, libraryNews, type Out } from "./library.ts";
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
}

export interface Lowered {
  program: Program;
  places: Place[];
  /** The node that each instruction comes from, by function and number. */
  at: ts.Node[][];
  /** The places of an expression's value. (A constructor is written once for every class that runs it, so what stands
   *  in one has a place in each copy; the same holds of the two below.) */
  valueOf: Map<ts.Node, number[]>;
  fnOf: Map<ts.Node, number[]>;
  classOf: Map<ts.Node, number>;
  /** The instructions that make the object or the array of a literal, or of a library call. */
  madeBy: Map<ts.Node, [number, number][]>;
  /** For a goal that names no class of the program, the type that asks for it. */
  unmet: Map<number[], string>;
}

/** What a path of tests says of a variable: every test on it came out as said. */
type Path = { test: Test; truth: boolean }[];
/** For a variable's place, the paths that lead here. A variable that is not in it may be anything. */
type Facts = Map<number, Path[]>;

/** What a test let through of a variable: `copy` holds it, for reads that end before the position `until`. */
interface Refined { place: number; copy: number; until: number }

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

/** Does the node, once evaluated, leave another value in what it has on its left or as its operand? */
const assigns = (n: ts.Node): boolean => ts.isVariableDeclaration(n) ||
  (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) ||
  ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken));

function push<K, V>(m: Map<K, V[]>, k: K, v: V): void { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); }

/** Only declared (`declare const x: T`, or in a `declare global { }`): whatever it is, it is not in the program. */
const ambient = (d: ts.Node): boolean => ts.findAncestor(d, (n) => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === K.DeclareKeyword) === true) !== undefined;

const isFunction = (n: ts.Node): n is ts.FunctionLikeDeclaration => ts.isFunctionLike(n) && "body" in n;

/** What leaves nothing at run time around the expression in it: parentheses and casts. */
const isAround = (e: ts.Node): e is ts.ParenthesizedExpression | ts.AsExpression | ts.TypeAssertion | ts.NonNullExpression | ts.SatisfiesExpression =>
  ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isTypeAssertionExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e);
/** The expression in them. */
const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; };

/** The kind of node, for people. (Some kinds have a second name, `LastStatement`, and the number gives that one back.) */
const kind = (n: ts.Node): string => Object.keys(K).find((k) => K[k as keyof typeof K] === n.kind && !/^(First|Last)/.test(k)) ?? K[n.kind];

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
  private readonly valueOf = new Map<ts.Node, number[]>();
  private readonly fnOf = new Map<ts.Node, number[]>();
  private readonly classOf = new Map<ts.Node, number>();
  private readonly madeBy = new Map<ts.Node, [number, number][]>();
  private readonly unmet = new Map<number[], string>();
  /** The object and the index of a member access that has just been read. */
  private readonly parts = new Map<ts.Node, { object: number; index?: number }>();
  /** The constructors the program writes, by class, with what was known where the class stands. */
  private readonly ctors = new Map<number, { node: ts.ConstructorDeclaration; refined: Refined[] }>();
  /** Their copies, by the class that has written the constructor and the one it is run for. */
  private readonly copies = new Map<string, number>();
  /** The constructor being written: class `of`'s, in its copy for class `made`. */
  private copying: { of: number; made: number } | undefined;
  // (these are kept by `key`)
  private readonly classIds = new Map<ts.Declaration | undefined, number>();
  /** The class that each extends, as the text names it: only what a type asks for is found by it. */
  private readonly extended = new Map<number, number>();
  private readonly variables = new Map<ts.Declaration | undefined, number>();
  /** The other way round: what stands at a variable's place. */
  private readonly declaredAt = new Map<number, ts.Declaration[]>();
  /** Where each variable is assigned after its declaration. */
  private readonly assigned = new Map<ts.Declaration | undefined, ts.Node[]>();
  /** How many variables, functions, classes and enums the file declares by each name. */
  private readonly names = new Map<string, number>();
  private readonly enumsAsValues = new Set<ts.Declaration | undefined>();
  private readonly enums = new Map<ts.Declaration | undefined, Map<string, string | number> | undefined>();
  private readonly seen = new Set<ts.Node>();
  /** Does Node run the program only with its own translation of enums and parameter properties, and is it a module by its
   *  text? */
  private transformed = false;
  private isModule = false;
  // where the code is being written
  private fn = 0;
  private self = 0;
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
    this.fnOf.set(this.file, [0]);
    this.emit(["undef", this.self], this.file);
    this.refuseMisread();
    this.block(this.file.statements);
    this.classes.forEach((c, id) => { c.ctor = this.constructorFor(id, id) ?? null; });
    this.refuseTheRest();
    return { program: { fns: this.fns, classes: this.classes }, places: this.places, at: this.at, valueOf: this.valueOf,
      fnOf: this.fnOf, classOf: this.classOf, madeBy: this.madeBy, unmet: this.unmet };
  }

  /** The classes get their numbers, assignments and the enums used as values are found, before anything is written. */
  private prepare(): void {
    const decls: ts.ClassLikeDeclaration[] = [];
    const assign = (target: ts.Node): void => {
      if (ts.isIdentifier(target)) {
        const s = this.symbol(target);
        if (s) push(this.assigned, key(s), target);
      } else if (!ts.isPropertyAccessExpression(target) && !ts.isElementAccessExpression(target)) ts.forEachChild(target, assign);
    };
    const walk = (n: ts.Node): void => {
      if (ts.isClassLike(n) && !ambient(n)) decls.push(n);
      if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) assign(n.left);
      if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken)) assign(n.operand);
      if ((ts.isForOfStatement(n) || ts.isForInStatement(n)) && !ts.isVariableDeclarationList(n.initializer)) assign(n.initializer);
      // (a `var` is one variable however often its declaration runs: a closure made in a loop sees the last value)
      if (ts.isVariableDeclarationList(n) && !(n.flags & ts.NodeFlags.BlockScoped)) for (const d of n.declarations) assign(d.name);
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
  private readsEnumMember(n: ts.Identifier): boolean {
    const p = n.parent;
    if (!(ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p) && ts.isStringLiteralLike(p.argumentExpression)) || p.expression !== n) return false;
    const q = p.parent;
    return !(ts.isBinaryExpression(q) && q.left === p && q.operatorToken.kind >= K.FirstAssignment && q.operatorToken.kind <= K.LastAssignment) &&
      !ts.isDeleteExpression(q) && !ts.isPrefixUnaryExpression(q) && !ts.isPostfixUnaryExpression(q);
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
    const { otherwise, transformed } = readByNode(this.file);
    if (otherwise !== undefined) this.emit(["norule", "what Node reads otherwise than TypeScript: without its types the text goes on from the line before"], this.nodeAt(otherwise));
    this.transformed = transformed;
    this.isModule = this.file.statements.some((s) => ts.isExportDeclaration(s) || ts.isExportAssignment(s) || ts.isImportDeclaration(s) || (ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === K.ExportKeyword)));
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
    const d = key(s);
    if (!this.transformed || !d || d === e.parent) return false;
    const clause = ts.isCaseOrDefaultClause(d.parent) ? d.parent : ts.isVariableDeclarationList(d.parent) && d.parent.flags & ts.NodeFlags.BlockScoped && ts.isCaseOrDefaultClause(d.parent.parent.parent) ? d.parent.parent.parent : undefined;
    if (clause) {
      const own = ts.findAncestor(e, (n) => n.parent === clause.parent);
      if (own && (own.pos < clause.pos || ts.isCaseClause(own) && ts.findAncestor(e, (n) => n === own.expression))) return true;
    }
    if (ts.isParameter(d) && ts.isParameterPropertyDeclaration(d, d.parent) && e.pos < d.pos && e.pos >= d.parent.parameters.pos) return true;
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

  /** The next instruction makes the node's object or array. */
  private makes(n: ts.Node): void { push(this.madeBy, n, [this.fn, this.fns[this.fn]!.code.length]); }
  private place(name: string, kind: PlaceKind, node: ts.Node, goal?: number[]): number {
    this.places.push({ name, kind, node, goal });
    return this.places.length - 1;
  }
  private temp(node: ts.Node): number { return this.place("", "value", node); }
  private emit(i: Instr, node: ts.Node): void { this.fns[this.fn]!.code.push(spelled(i)); this.at[this.fn]!.push(node); }
  private prim(k: PKind, n: ts.Node): number { const d = this.temp(n); this.emit(["prim", d, k], n); return d; }
  private undef(n: ts.Node): number { const d = this.temp(n); this.emit(["undef", d], n); return d; }
  private constant(k: PKind, text: string, n: ts.Node): number { const d = this.temp(n); this.emit(["const", d, k, text], n); return d; }
  private coerce(q: number, n: ts.Node): void { this.emit(["coerce", q], n); }
  private out(n: ts.Node): Out {
    return { temp: () => this.temp(n), emit: (i) => {
      if (i[0] === "arr") this.makes(n);
      this.emit(i, n);
    } };
  }

  // ----- names and types -----

  private symbol(id: ts.Identifier): ts.Symbol | undefined {
    if (ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id) return this.checker.getShorthandAssignmentValueSymbol(id.parent);
    return this.checker.getSymbolAtLocation(id);
  }
  /** Is the name the program's at run time too? What is only declared is not there, nor is a function's signature that no
   *  body follows: JavaScript then finds another variable by the name, of an outer function or the library's. */
  private inProgram(s: ts.Symbol): boolean {
    const here = (s.declarations ?? []).filter((d) => d.getSourceFile() === this.file && !ts.isInterfaceDeclaration(d) && !ts.isTypeAliasDeclaration(d));
    const there = (d: ts.Declaration): boolean => ts.isVariableDeclaration(d) || ts.isParameter(d) || ts.isClassDeclaration(d) || ts.isFunctionExpression(d) || ts.isEnumDeclaration(d) ||
      (ts.isFunctionDeclaration(d) && d.body !== undefined);
    return here.some(there) && !here.some(ambient);
  }
  /** Is the name declared in the body of a function in whose parameters it is used? JavaScript does not look there. */
  private unseen(e: ts.Identifier, s: ts.Symbol): boolean {
    for (let p: ts.Node = e; !ts.isSourceFile(p); p = p.parent) {
      const f = p.parent;
      if (ts.isParameter(p) && isFunction(f) && f.body && s.declarations?.some((d) => d.pos >= f.body!.pos && d.end <= f.body!.end)) return true;
    }
    return false;
  }
  /** The name of a global the library declares. */
  private libraryName(e: ts.Expression): string | undefined {
    if (!ts.isIdentifier(e)) return undefined;
    const s = this.symbol(e);
    return s && s.declarations?.length && s.declarations.every((d) => this.program.isSourceFileDefaultLibrary(d.getSourceFile())) ? e.text : undefined;
  }
  /** The place of a variable, a parameter, a function or a class the program declares. */
  private variable(s: ts.Symbol, n: ts.Node): number {
    let q = this.variables.get(key(s));
    if (q === undefined) {
      const d = s.valueDeclaration ?? s.declarations?.[0] ?? n;
      q = this.place(s.name, "variable", d, ts.isVariableDeclaration(d) ? this.goalOf(this.checker.getTypeAtLocation(d)) : undefined);
      this.bind(s, q);
    }
    return q;
  }
  private bind(s: ts.Symbol, q: number): void { const d = key(s); this.variables.set(d, q); if (d) push(this.declaredAt, q, d); }
  /** Where the variable of the place is assigned after its declaration. Undefined for what is no variable: `this`. */
  private assignments(q: number): ts.Node[] | undefined { return this.declaredAt.get(q)?.flatMap((d) => this.assigned.get(d) ?? []); }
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
   *  no class is. */
  private goalOf(t: ts.Type): number[] | undefined {
    const asks = this.asks(t, 0), goal = typeof asks === "string" ? undefined : [...new Set(asks)].sort((a, b) => a - b);
    if (goal?.length === 0) this.unmet.set(goal, this.checker.typeToString(t));
    return goal;
  }
  /** The classes a type asks for, or that it lets in `nothing` (but undefined and null), or `anything` else. */
  private asks(t: ts.Type, depth: number): number[] | "nothing" | "anything" {
    if (t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.Void | ts.TypeFlags.Never)) return "nothing";
    if (depth > 20) return "anything";
    // (what a type parameter, or a type that has to be worked out, is in any case)
    const worked = (): number[] | "nothing" | "anything" => { const c = this.checker.getBaseConstraintOfType(t); return c && c !== t ? this.asks(c, depth + 1) : "anything"; };
    // (two things at once: the classes that are both. `T & object` says nothing part by part, but as a whole)
    const both = (us: readonly ts.Type[]): number[] | "nothing" | "anything" => {
      const parts = us.map((u) => this.asks(u, depth + 1));
      if (parts.includes("nothing")) return "nothing";
      const classes = parts.filter((p) => typeof p !== "string");
      return classes.length === 0 ? "anything" : classes.length === 1 ? classes[0]! : [...this.classes.keys()].filter((k) => classes.every((p) => p.some((c) => this.isBelow(k, c))));
    };
    if (t.flags & ts.TypeFlags.Instantiable) return worked();
    if (t.isUnion()) {
      const parts = t.types.map((u) => this.asks(u, depth + 1));
      return parts.includes("anything") ? "anything" : parts.every((p) => p === "nothing") ? "nothing" : parts.flatMap((p) => (typeof p === "string" ? [] : p));
    }
    if (t.isIntersection()) { const asks = both(t.types); return asks === "anything" ? worked() : asks; }
    const own = this.classesOf(t);
    if (own) return own;
    // (`interface I extends A { x }` is `A & { x }` by another name)
    const of = (t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? (t as ts.TypeReference).target : t;
    return (of as ts.ObjectType).objectFlags & ts.ObjectFlags.Interface ? both(this.checker.getBaseTypes(of as ts.InterfaceType)) : "anything";
  }
  private typeOf(n: ts.Node): ts.Type { return this.checker.getTypeAtLocation(n); }
  /** Is the class the other one, or does it extend it, as the text names them? */
  private isBelow(c: number, of: number): boolean {
    for (let q: number | undefined = c, n = 0; q !== undefined && n <= this.classes.length; q = this.extended.get(q), n++) if (q === of) return true;
    return false;
  }

  /** The signature by which the type of the place where a function stands declares it: `const f: (this: A) => B = ...`. */
  private declaredAs(n: ts.FunctionLikeDeclaration): ts.Signature | undefined {
    let t = ts.isFunctionExpression(n) || ts.isArrowFunction(n) ? this.checker.getContextualType(n) : undefined;
    if (ts.isMethodDeclaration(n) && ts.isObjectLiteralExpression(n.parent)) {
      const s = this.checker.getSymbolAtLocation(n.name), p = s && this.checker.getContextualType(n.parent)?.getProperty(s.name);
      t = p && this.checker.getTypeOfSymbolAtLocation(p, n);
    }
    const all = t ? this.checker.getNonNullableType(t).getCallSignatures() : [];
    return all.length === 1 ? all[0] : undefined;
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
      if ((op === K.AmpersandAmpersandToken) === truth) {       // both sides came out as `truth`
        for (const q of new Set([...l.keys(), ...r.keys()])) {
          const a = l.get(q) ?? [[]], b = r.get(q) ?? [[]];
          if (a.length * b.length <= 16) out.set(q, a.flatMap((x) => b.map((y) => [...x, ...y])));
        }
      } else for (const [q, a] of l) { const b = r.get(q); if (b) out.set(q, [...a, ...b]); }      // one of them did
      return out;
    }
    if (op === K.InstanceOfKeyword) { const e = this.written(c.right); return e === undefined ? new Map() : one(c.left, ["inst", e], truth); }
    if (op === K.InKeyword && ts.isStringLiteralLike(c.left)) return one(c.right, ["has", c.left.text], truth);
    if (op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken) {
      const t = (op === K.EqualsEqualsEqualsToken) === truth;
      for (const [a, b] of [[c.left, c.right], [c.right, c.left]] as const) {
        const f = this.tag(a, b, t);
        if (f.size > 0) return f;
      }
    }
    return new Map();
  }
  /** `x.k === v` came out as `truth`. */
  private tag(a: ts.Expression, v: ts.Expression, truth: boolean): Facts {
    a = bare(a);
    const e = this.written(v);
    if (e === undefined || ts.isOptionalChain(a)) return new Map();
    const k = ts.isPropertyAccessExpression(a) && ts.isIdentifier(a.name) ? a.name.text
      : ts.isElementAccessExpression(a) && ts.isStringLiteralLike(a.argumentExpression) ? a.argumentExpression.text : undefined;
    if (k === undefined || !(ts.isPropertyAccessExpression(a) || ts.isElementAccessExpression(a))) return new Map();
    const q = this.refinable(a.expression);
    return q === undefined ? new Map() : new Map([[q, [[{ test: ["tag", k, e], truth }]]]]);
  }
  /** How far into `region`, which runs after `tests` in the order it is written, the variable holds what was tested: to
   *  where it is first assigned. Undefined when that cannot be said. Where the text stands says something only of one run
   *  of it: a variable from outside the function is also assigned by the next call, which may come in between. */
  private holds(q: number, tests: readonly ts.Node[], region: readonly ts.Node[]): number | undefined {
    const sets = this.assignments(q);
    if (!sets?.length) return Infinity;
    // (a field's initializer runs at every `new`, not where it stands)
    const owner = (n: ts.Node): ts.Node | undefined => ts.findAncestor(n.parent, (p) => isFunction(p) || ts.isClassElement(p) || ts.isSourceFile(p));
    const here = region[0] && owner(region[0]);
    if (!here || (!ts.isSourceFile(here) && this.declaredAt.get(q)!.some((d) => owner(d) !== here))) return undefined;
    const within = (ns: readonly ts.Node[], a: ts.Node): ts.Node | undefined => ns.find((x) => a.pos >= x.pos && a.end <= x.end);
    let until = Infinity;
    for (const a of sets) {
      if (owner(a) !== here) return undefined;             // (a closure may assign it at any call)
      if (within(tests, a)) return undefined;              // (after the test: `x instanceof A && (x = y)`)
      const r = within(region, a);
      if (!r) continue;
      // the assignment happens when its whole expression has been evaluated; a loop runs what is before it again
      let whole: ts.Node = a;
      while (whole !== r && !ts.isStatement(whole.parent) && !ts.isVariableDeclarationList(whole.parent)) { whole = whole.parent; if (assigns(whole)) break; }
      until = Math.min(until, whole.end);
      for (let p: ts.Node = a; p !== r.parent; p = p.parent) {
        if (ts.isIterationStatement(p, false)) until = Math.min(until, p.pos);
        // (every case is asked before a `default` runs, wherever that stands)
        if (ts.isCaseClause(p.parent) && p.parent.expression === p) until = Math.min(until, p.parent.parent.pos);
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
    push(this.valueOf, e, q);
    return q;
  }
  /** The arguments of a call. One is asked for what the parameter's type is for this call, unless the function asks the same
   *  itself: in `new Box<A>(x)` the parameter is a `T`, an overload's signature is not the function that runs, and behind a
   *  method or a function's type any function may stand. */
  private given(e: ts.CallExpression | ts.NewExpression): number[] {
    const ps = e.arguments?.length ? this.checker.getResolvedSignature(e)?.getParameters() ?? [] : [], last = ps.length - 1;
    const isRest = (p: ts.Symbol | undefined): boolean => { const d = p?.valueDeclaration; return d !== undefined && ts.isParameter(d) && d.dotDotDotToken !== undefined; };
    return (e.arguments ?? []).map((a, i) => {
      const q = this.expr(a), rest = i >= last && isRest(ps[last]), p = rest ? ps[last] : ps[i];
      if (!p) return q;
      let t: ts.Type | undefined = this.checker.getTypeOfSymbolAtLocation(p, e);
      if (rest) { const one = t.getProperty(String(i - last)); t = one ? this.checker.getTypeOfSymbolAtLocation(one, e) : t.getNumberIndexType(); }
      const goal = t && this.goalOf(t), of = p.valueDeclaration;
      if (!goal || goal.join() === this.places[q]!.goal?.join()) return q;
      if (!rest && of && ts.isParameter(of) && this.runs(of.parent, e) && goal.join() === this.goalOf(this.typeOf(of))?.join()) return q;
      const d = this.place(p.name, "argument", a, goal);
      this.emit(["copy", d, q], a);
      return d;
    });
  }
  /** Is the function that the checker finds for the call the one that runs? (Else its parameters say nothing of this call:
   *  a method can be another class's, a variable can have another function.) */
  private runs(f: ts.Node, e: ts.CallExpression | ts.NewExpression): boolean {
    if (!isFunction(f) || !f.body) return false;
    if (ts.isConstructorDeclaration(f)) return true;
    let c: ts.Expression = e.expression;
    while (ts.isParenthesizedExpression(c)) c = c.expression;
    const s = ts.isIdentifier(c) ? this.symbol(c) : undefined, d = s && key(s);
    return c === f || (d !== undefined && !this.assigned.get(d)?.length && (d === f || (ts.isVariableDeclaration(d) && d.initializer === f)));
  }
  private claim(e: ts.Expression, goal: number[]): number { return this.place(e.getText(this.file).replace(/\s+/g, " "), "claim", e, goal); }
  /** The place of an expression that has just been written. */
  private written(e: ts.Node): number | undefined { return this.valueOf.get(e)?.at(-1); }

  private value(e: ts.Expression): number {
    switch (e.kind) {
      case K.ParenthesizedExpression: return this.expr((e as ts.ParenthesizedExpression).expression);
      case K.NonNullExpression: return this.expr((e as ts.NonNullExpression).expression);
      case K.AsExpression: case K.TypeAssertionExpression: case K.SatisfiesExpression: {
        const c = e as ts.AsExpression | ts.TypeAssertion | ts.SatisfiesExpression;       // (`satisfies` says it too)
        const s = this.expr(c.expression);
        const goal = ts.isConstTypeReference(c.type) ? undefined : this.goalOf(this.checker.getTypeFromTypeNode(c.type));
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
        if (name) { const s = this.symbol(name); this.take(name); if (s) this.emit(["copy", this.variable(s, name), d], e); }
        return d;
      }
      case K.ObjectLiteralExpression: return this.object(e as ts.ObjectLiteralExpression);
      case K.ArrayLiteralExpression: {
        const d = this.temp(e);
        this.makes(e);
        this.emit(["arr", d], e);
        for (const x of (e as ts.ArrayLiteralExpression).elements) {
          if (ts.isOmittedExpression(x)) this.take(x);
          else if (ts.isSpreadElement(x)) { this.take(x); const t = this.temp(x); this.emit(["elem", t, this.expr(x.expression)], x); this.emit(["putElem", d, t], x); }
          else this.emit(["putElem", d, this.expr(x)], x);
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
        if (lib !== undefined) {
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
    if (lib !== undefined) {
      const k = Object.hasOwn(libraryConstants, lib) ? libraryConstants[lib] : undefined;
      return k ? this.prim(k, e) : this.refuse(e, `the library's ${lib} as a value`);
    }
    if (!s || !this.inProgram(s)) return this.refuse(e, `${e.text}, which the program does not declare`);
    if (this.unseen(e, s)) return this.refuse(e, `${e.text}, which a parameter's default value does not see`);
    if (this.namedOtherwise(e, s)) return this.refuse(e, `${e.text}, which is not the same variable in everything that makes JavaScript of TypeScript`);
    if (s.flags & ts.SymbolFlags.Enum) return this.refuse(e, this.enumsAsValues.has(key(s)) ? "an enum as a value" : "an enum whose members may read as something else than what is written");
    if (!(s.flags & (ts.SymbolFlags.Variable | ts.SymbolFlags.Function | ts.SymbolFlags.Class))) return this.refuse(e, `${e.text}, which is no variable`);
    return this.read(this.variable(s, e), e);
  }

  private object(e: ts.ObjectLiteralExpression): number {
    const d = this.temp(e);
    this.makes(e);
    this.emit(["obj", d], e);
    for (const p of e.properties) {
      this.take(p);
      const key = p.name && this.key(p.name);
      if (key === undefined || (key === "__proto__" && ts.isPropertyAssignment(p))) { this.refuse(p, `${kind(p)} in an object literal`); continue; }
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
    if (ts.isComputedPropertyName(n) && ts.isStringLiteralLike(n.expression)) { this.take(n, n.expression); return n.expression.text; }
    return undefined;
  }

  /** The object of a member access, at a place that its declared class is asked of. (`this` has been asked where the
   *  function begins; again only where its type has become another since, behind a type guard.) */
  private receiver(e: ts.LeftHandSideExpression, member: string): number {
    const o = this.expr(e);
    const goal = this.goalOf(this.typeOf(e));
    if (!goal || (e.kind === K.ThisKeyword && this.places[this.self]!.goal?.join() === goal.join())) return o;
    const d = this.place(member, "receiver", e, goal);
    this.emit(["copy", d, o], e);
    return d;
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
      (ts.isIdentifier(e) && typeof out.get(e.text) === "number" && ((this.symbol(e)?.flags ?? 0) & ts.SymbolFlags.EnumMember) !== 0) ||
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
      const k = libraryConstants[`${lib}.${e.name.text}`];
      if (!k) return this.refuse(e, `${lib}.${e.name.text}`);
      this.takeAll(e);
      return this.prim(k, e);
    }
    if (!ts.isIdentifier(e.name) || e.expression.kind === K.SuperKeyword) return this.refuse(e, ts.isIdentifier(e.name) ? "super's property" : "a private name");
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
    if (this.libraryName(e.expression) !== undefined || e.expression.kind === K.SuperKeyword) return this.refuse(e, "a computed member of the library or of super");
    this.take(e.questionDotToken);
    const o = this.receiver(e.expression, "[...]");
    const d = this.temp(e), i = this.expr(e.argumentExpression);
    this.parts.set(e, { object: o, index: i });
    if (ts.isStringLiteralLike(e.argumentExpression)) this.emit(["get", d, o, e.argumentExpression.text], e); else this.emit(["index", d, o, i], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }

  private call(e: ts.CallExpression): number {
    if (e.arguments.some(ts.isSpreadElement)) return this.refuse(e, "a call with a spread");
    let c: ts.Expression = e.expression;
    // (`(a.b)()`, `(a.b as F)()` and `a.b!()` call b with a for `this`; `(0, a.b)()` does not)
    while (isAround(c)) {
      if ("type" in c && !ts.isConstTypeReference(c.type) && this.goalOf(this.checker.getTypeFromTypeNode(c.type))) return this.refuse(e, "a call of what is cast to a class");
      this.take(c);
      c = c.expression;
    }
    if (c.kind === K.SuperKeyword) {
      this.take(c);
      if (!this.copying) return this.refuse(e, "super(...) outside a constructor");
      const { of, made } = this.copying, parent = this.classes[of]!.parent;
      const args = this.given(e);
      const next = parent === null ? undefined : this.constructorFor(parent, made);
      if (next !== undefined) { const f = this.temp(e); this.emit(["fn", f, next], e); this.emit(["call", this.temp(e), f, this.self, args], e); }
      return this.self;                          // (the value of `super(...)` is `this`)
    }
    if (c.kind === K.ImportKeyword) return this.refuse(e, "import()");
    this.take(e.questionDotToken);
    const member = ts.isPropertyAccessExpression(c) ? this.libraryName(c.expression) : undefined;
    const lib = member !== undefined ? `${member}.${(c as ts.PropertyAccessExpression).name.text}` : this.libraryName(c);
    if (lib !== undefined) {
      const f = Object.hasOwn(libraryCalls, lib) ? libraryCalls[lib] : undefined;
      if (!f) return this.refuse(e, lib);
      this.takeAll(c);
      const d = this.temp(e);
      return f(this.out(e), this.given(e), d, e.arguments[0] && this.said(e.arguments[0])) ? d : this.refuse(e, `this use of ${lib}`);
    }
    const by = ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.name) ? c.name : ts.isElementAccessExpression(c) ? c.argumentExpression : undefined;
    const of = c as ts.PropertyAccessExpression | ts.ElementAccessExpression;
    if (by && of.expression.kind !== K.SuperKeyword) {      // `a.b(...)` and `a[b](...)`: a is `this`
      const k = by === (c as ts.PropertyAccessExpression).name ? (by as ts.Identifier).text : ts.isStringLiteralLike(by) ? by.text : undefined;
      this.take(of, of.questionDotToken);
      let o = this.receiver(of.expression, k === undefined ? "[...]()" : `.${k}()`), f: number | undefined;
      if (k === undefined) { f = this.temp(of); this.emit(["index", f, o, this.expr(by as ts.Expression)], of); } else this.take(by);
      const args = this.given(e);
      const d = this.temp(e);
      if (k !== undefined && Object.hasOwn(arrayCalls, k)) {        // what is an array runs the array's method, the rest its own
        const a = this.temp(e), rest = this.temp(e);
        this.emit(["assume", a, o, ["arr"], true], e);
        arrayCalls[k]!(this.out(e), a, args, d);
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
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      return op >= K.LessThanToken && op <= K.ExclamationEqualsEqualsToken || op === K.InstanceOfKeyword || op === K.InKeyword ||
        op === K.MinusToken || op === K.AsteriskToken || op === K.SlashToken || op === K.PercentToken ? "" : undefined;
    }
    return undefined;
  }

  private unary(e: ts.PrefixUnaryExpression | ts.PostfixUnaryExpression): number {
    if (e.operator === K.ExclamationToken) { this.expr(e.operand); return this.prim("bool", e); }
    const s = this.expr(e.operand);
    this.coerce(s, e);
    const d = this.temp(e);
    this.emit(["op", d, [s], false], e);
    if (e.operator === K.PlusPlusToken || e.operator === K.MinusMinusToken) this.target(e.operand, () => d, true);
    return d;
  }

  private binary(e: ts.BinaryExpression): number {
    const op = e.operatorToken.kind;
    this.take(e.operatorToken);
    if (op === K.EqualsToken) { const v = this.target(e.left, () => this.expr(e.right)); return v; }
    if (op === K.CommaToken) { this.expr(e.left); return this.expr(e.right); }
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken || op === K.QuestionQuestionToken) {
      const l = this.expr(e.left), d = this.temp(e);
      this.emit(["copy", d, l], e.left);
      const facts = op === K.QuestionQuestionToken ? new Map() : this.facts(e.left, op === K.AmpersandAmpersandToken);
      this.under(facts, [e.left], [e.right], () => this.emit(["copy", d, this.expr(e.right)], e.right));
      return d;
    }
    if (op === K.AmpersandAmpersandEqualsToken || op === K.BarBarEqualsToken || op === K.QuestionQuestionEqualsToken) {
      const l = this.expr(e.left), r = this.expr(e.right), d = this.temp(e);
      this.emit(["copy", d, l], e.left);
      this.emit(["copy", d, r], e.right);
      this.target(e.left, () => r, true);
      return d;
    }
    if (op === K.InstanceOfKeyword) {
      this.expr(e.left);
      const lib = this.libraryName(e.right);
      if (lib === undefined) this.expr(e.right);
      else { this.take(e.right); const q = this.temp(e.right); this.emit(["outside", q], e.right); push(this.valueOf, e.right, q); }
      return this.prim("bool", e);
    }
    if (op === K.InKeyword) {
      if (ts.isPrivateIdentifier(e.left)) return this.refuse(e, "a private name");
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
        if (op >= K.FirstAssignment && op <= K.LastAssignment) this.target(e.left, () => d, true);
        return d;
      }
      default: return this.refuse(e, `the operator ${ts.tokenToString(op) ?? K[op]}`);
    }
  }

  /** `t = v`: the target's own parts are evaluated first, then the value. `read`: the target has been read just before, and
   *  its parts are not evaluated again (`x += 1`, `x++`, `x ??= v`). */
  private target(t: ts.Expression, value: () => number, read = false): number {
    this.take(t);
    if (isAround(t)) {
      // (a cast says here what may be stored)
      const goal = "type" in t && !ts.isConstTypeReference(t.type) ? this.goalOf(this.checker.getTypeFromTypeNode(t.type)) : undefined;
      return this.target(t.expression, !goal ? value : () => { const v = value(); this.emit(["copy", this.claim(t, goal), v], t); return v; }, read);
    }
    if (ts.isIdentifier(t)) {
      const s = this.symbol(t);
      if (!s || !this.inProgram(s) || this.unseen(t, s) || this.namedOtherwise(t, s) || !(s.flags & (ts.SymbolFlags.Variable | ts.SymbolFlags.Function | ts.SymbolFlags.Class))) { const v = value(); this.refuse(t, `an assignment to ${t.text}`); return v; }
      const v = value();
      this.emit(["copy", this.variable(s, t), v], t);
      return v;
    }
    if (ts.isPropertyAccessExpression(t) && ts.isIdentifier(t.name) && t.expression.kind !== K.SuperKeyword && this.libraryName(t.expression) === undefined) {
      this.take(t.name);
      const o = (read ? this.parts.get(t)?.object : undefined) ?? this.receiver(t.expression, `.${t.name.text} =`);
      const v = value();
      this.emit(["set", o, t.name.text, this.stored(t, v)], t);
      return v;
    }
    if (ts.isElementAccessExpression(t) && t.expression.kind !== K.SuperKeyword && this.libraryName(t.expression) === undefined) {
      const parts = read ? this.parts.get(t) : undefined, o = parts?.object ?? this.receiver(t.expression, "[...] =");
      if (ts.isStringLiteralLike(t.argumentExpression)) {
        if (!parts) this.expr(t.argumentExpression);
        const v = value();
        this.emit(["set", o, t.argumentExpression.text, this.stored(t, v)], t);
        return v;
      }
      const i = parts?.index ?? this.expr(t.argumentExpression), v = value();
      this.emit(["setIndex", o, i, this.stored(t, v)], t);
      return v;
    }
    this.refuse(t, `an assignment to ${kind(t)}`);
    return value();
  }
  /** What is stored in a class's field. It is asked for what the field's type is for this object, where the class itself asks
   *  for something else: the `v` of a `Box<A>` is an A, that of a `Box` can be anything. And for what an index signature of
   *  the class says, which has no field of its own to ask. */
  private stored(t: ts.PropertyAccessExpression | ts.ElementAccessExpression, v: number): number {
    // (what stands in the brackets has a declaration too, which is not the field's, where it is not the name itself)
    const name = ts.isPropertyAccessExpression(t) ? t.name : ts.isStringLiteralLike(t.argumentExpression) ? t.argumentExpression : undefined;
    const d = name && this.checker.getSymbolAtLocation(name)?.valueDeclaration, field = d && (ts.isPropertyDeclaration(d) || ts.isParameter(d)) ? d : undefined;
    const goal = field || (!d && this.goalOf(this.typeOf(t.expression))) ? this.goalOf(this.typeOf(t)) : undefined;
    if (!goal || (field && goal.join() === this.goalOf(this.typeOf(field))?.join()) || goal.join() === this.places[v]!.goal?.join()) return v;
    const q = this.place(t.getText(this.file).replace(/\s+/g, " "), "stored", t, goal);
    this.emit(["copy", q, v], t);
    return q;
  }

  // ----- functions and classes -----

  /** The function's number; its code is written where nothing else of the current function is. */
  private lowerFunction(n: ts.FunctionLikeDeclaration, cls?: number): number {
    const id = this.fns.length;
    const arrow = ts.isArrowFunction(n);
    const thisParam = n.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this");
    // (a function expression may have the type of its `this` from where it stands: the body's first mention of it says so)
    const mention = (x: ts.Node): ts.Node | undefined => (x.kind === K.ThisKeyword ? x : isFunction(x) && !ts.isArrowFunction(x) || ts.isClassLike(x) ? undefined : ts.forEachChild(x, mention));
    const own = thisParam ?? (cls === undefined && !arrow && n.body ? mention(n.body) : undefined), as = cls === undefined ? this.declaredAs(n) : undefined;
    const asThis = arrow ? undefined : (as as unknown as { thisParameter?: ts.Symbol } | undefined)?.thisParameter;
    const goal = own ? this.goalOf(this.typeOf(own)) : cls !== undefined ? [cls] : asThis && this.goalOf(this.checker.getTypeOfSymbolAtLocation(asThis, n));
    const name = (n.name ? n.name.getText(this.file) : ts.isConstructorDeclaration(n) ? "constructor" : "(function)");
    const self = this.place("this", "this", thisParam ?? n, goal);
    const gives = ts.isConstructorDeclaration(n) ? undefined : n.type ? this.checker.getTypeFromTypeNode(n.type) : as?.getReturnType();
    const ret = this.place("result", "result", n, gives && this.goalOf(gives));
    const fn: Fn = { name: cls !== undefined ? `${this.classes[cls]!.name}.${name}` : name, self, params: [], ret, code: [] };
    this.fns.push(fn);
    this.at.push([]);
    push(this.fnOf, n, id);
    const outer = { fn: this.fn, self: this.self, refined: this.refined, known: this.known, copying: this.copying };
    this.fn = id;
    if (!arrow) { this.self = self; if (!ts.isConstructorDeclaration(n)) this.copying = undefined; }
    // (what was tested outside holds inside for a variable that is never assigned again)
    this.refined = this.refined.filter((r) => { const sets = this.assignments(r.place); return arrow ? !sets?.length : sets?.length === 0; });
    this.takeModifiers(n);
    if (arrow) this.take(n.equalsGreaterThanToken);
    const given: [ts.ParameterDeclaration, number][] = [];
    for (const p of n.parameters) {
      this.take(p);
      this.takeModifiers(p);
      if (p === thisParam) { this.take(p.name); continue; }
      if (!ts.isIdentifier(p.name) || p.dotDotDotToken) { this.refuse(p, p.dotDotDotToken ? "a rest parameter" : "a parameter that is a pattern"); fn.params.push(this.temp(p)); continue; }
      this.take(p.name, p.questionToken);
      const q = this.place(p.name.text, "parameter", p, this.goalOf(this.typeOf(p)));
      fn.params.push(q);
      given.push([p, q]);
      // (a parameter property is two symbols of one name: the parameter, which the body reads, and the property)
      for (const s of ts.isParameterPropertyDeclaration(p, n) ? this.checker.getSymbolsOfParameterPropertyDeclaration(p, p.name.text) : [this.checker.getSymbolAtLocation(p.name)]) if (s) this.bind(s, q);
    }
    // (when all have their places: a function in a default value may use a later parameter)
    for (const [p, q] of given) {
      if (p.initializer) this.emit(["copy", q, this.expr(p.initializer)], p);
      if (ts.isParameterPropertyDeclaration(p, n)) this.emit(["set", self, (p.name as ts.Identifier).text, q], p);
    }
    if (n.asteriskToken || ts.getCombinedModifierFlags(n) & ts.ModifierFlags.Async) {
      for (const m of ts.canHaveModifiers(n) ? ts.getModifiers(n) ?? [] : []) if (m.kind === K.AsyncKeyword) this.take(m);
      this.take(n.asteriskToken);
      this.emit(["norule", n.asteriskToken ? "a generator" : "an async function"], n);
    }
    const body = n.body;
    if (!body) this.emit(["norule", "a function without a body"], n);
    else if (ts.isBlock(body)) { this.take(body); this.block(body.statements); this.emit(["undef", ret], body); }
    else this.emit(["copy", ret, this.expr(body)], body);
    ({ fn: this.fn, self: this.self, refined: this.refined, known: this.known, copying: this.copying } = outer);
    return id;
  }

  /** The constructor that runs for class `of` while an instance of `made` is made: the nearest one written from `of` up,
   *  written here once more. A tag that a base class's constructor is given (`super(Kind.Call)`) is then one class's. */
  private constructorFor(of: number, made: number): number | undefined {
    let q: number | null = of;
    for (let i = 0; q !== null && !this.ctors.has(q) && i < this.classes.length; i++) q = this.classes[q]!.parent;
    const c = q === null ? undefined : this.ctors.get(q);
    if (q === null || !c) return undefined;
    // (one copy, however often `super(...)` is written: with one for each a chain of classes that have two is 2^n of them)
    const copy = `${q} ${made}`, there = this.copies.get(copy);
    if (there !== undefined) return there;
    const { node, refined } = c;
    // (what the constructor declares is declared anew in every copy)
    for (const d of [...this.variables.keys()]) if (d && d.pos >= node.pos && d.end <= node.end) this.variables.delete(d);
    const outer = { refined: this.refined, copying: this.copying };
    this.refined = refined;
    this.copying = { of: q, made };
    const id = this.lowerFunction(node, q);
    ({ refined: this.refined, copying: this.copying } = outer);
    this.copies.set(copy, id);
    return id;
  }

  private classDeclaration(n: ts.ClassDeclaration): void {
    const id = this.classOf.get(n)!, cls = this.classes[id]!;
    this.takeModifiers(n);
    let sup: number | null = null;
    for (const h of n.heritageClauses ?? []) {
      if (h.token === K.ImplementsKeyword) { this.takeAll(h); continue; }
      this.take(h);
      for (const t of h.types) {
        this.take(t);
        const s = ts.isIdentifier(t.expression) ? this.symbol(t.expression) : undefined;
        const p = s && this.classIds.get(key(s));
        if (p === undefined) { this.refuse(t.expression, "extends something that is no class of the program"); continue; }
        if (this.isBelow(p, id)) { this.refuse(t.expression, "a class that extends itself"); continue; }
        cls.parent = p;
        sup = this.expr(t.expression);
      }
    }
    const self = this.place("this", "this", n, [id]);
    const init: Fn = { name: `${cls.name}.(fields)`, self, params: [], ret: this.place("result", "result", n), code: [] };
    cls.init = this.fns.length;
    this.fns.push(init);
    this.at.push([]);
    const inInit = (body: () => void): void => {
      const outer = { fn: this.fn, self: this.self, refined: this.refined };
      this.fn = cls.init!;
      this.self = self;
      this.refined = this.refined.filter((r) => this.assignments(r.place)?.length === 0);
      body();
      ({ fn: this.fn, self: this.self, refined: this.refined } = outer);
    };
    const field = (m: ts.PropertyDeclaration | ts.ParameterDeclaration | ts.PropertySignature, k: string): void => {
      const goal = this.goalOf(this.typeOf(m));
      if (goal) this.emit(["get", this.place(`${cls.name}.${k}`, "field", m, goal), self, k], m);
    };
    for (const m of n.members) {
      this.take(m);
      const fixed = ts.canHaveModifiers(m) && ts.getModifiers(m)?.some((x) => x.kind === K.StaticKeyword);
      if (ts.isSemicolonClassElement(m)) continue;
      if (ts.isIndexSignatureDeclaration(m)) { this.takeAll(m); continue; }
      if (ts.isConstructorDeclaration(m)) {
        if (!m.body) { this.takeAll(m); continue; }
        // (its methods would belong to every copy of the constructor at once)
        const nested = (x: ts.Node): boolean => ts.isClassLike(x) || ts.forEachChild(x, nested) === true;
        if (ts.forEachChild(m, nested)) { this.refuse(m, "a class inside a constructor"); continue; }
        this.ctors.set(id, { node: m, refined: [...this.refined] });
        for (const p of m.parameters) if (ts.isParameterPropertyDeclaration(p, m) && ts.isIdentifier(p.name)) {
          const k = p.name.text;
          inInit(() => { this.emit(["set", self, k, this.undef(p)], p); field(p, k); });      // (there, and undefined, before the argument comes)
        }
        continue;
      }
      const k = m.name && !fixed ? this.key(m.name) : undefined;
      if (k === undefined || !(ts.isMethodDeclaration(m) || ts.isPropertyDeclaration(m))) { this.refuse(m, `${fixed ? "a static member" : kind(m)}${!fixed && m.name && k === undefined ? " with this name" : ""} in a class`); continue; }
      if (ts.isMethodDeclaration(m)) {
        this.take(m.questionToken);
        if (!m.body) { this.takeAll(m); continue; }
        if (cls.methods.some(([name]) => name === spell(k))) { this.refuse(m, "a method written twice"); continue; }
        cls.methods.push([spell(k), this.lowerFunction(m, id)]);
        continue;
      }
      this.takeModifiers(m);
      this.take(m.questionToken, m.exclamationToken);
      inInit(() => {
        push(this.fnOf, m, cls.init!);
        this.emit(["set", self, k, m.initializer ? this.expr(m.initializer) : this.undef(m)], m);
        field(m, k);
      });
    }
    const s = n.name && this.checker.getSymbolAtLocation(n.name);
    inInit(() => this.fieldsBesides(n, cls, self));
    this.take(n.name);
    const d = s ? this.variable(s, n) : this.temp(n);
    this.emit(["cls", d, id, sup], n);
  }

  /** The fields that a class has and does not write: an interface of its name declares them or inherits them, or they are a
   *  base class's and have another type here (`class Names extends Box<Name>`). What the base class has been asked itself
   *  holds for this one's instances too. */
  private fieldsBesides(n: ts.ClassDeclaration, cls: Class, self: number): void {
    const base = n.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0]?.expression, s = base && ts.isIdentifier(base) ? this.symbol(base) : undefined;
    const above = s && this.checker.getDeclaredTypeOfSymbol(s);      // (as the base class knows itself: not `Box<Name>`)
    for (const p of this.checker.getPropertiesOfType(this.typeOf(n))) {
      const d = p.valueDeclaration ?? p.declarations?.[0], name = d && (d as ts.NamedDeclaration).name;
      if (!d || !name || !(ts.isPropertySignature(d) || ts.isPropertyDeclaration(d) || ts.isParameter(d)) || d.parent === n || (ts.isParameter(d) && d.parent.parent === n)) continue;
      const goal = this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, n)), same = above?.getProperty(p.name), k = this.key(name as ts.PropertyName);
      if (!goal || k === undefined || (same && this.goalOf(this.checker.getTypeOfSymbolAtLocation(same, n))?.join() === goal.join())) continue;
      this.emit(["get", this.place(`${cls.name}.${k}`, "field", d, goal), self, k], d);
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
      const rest = ss.slice(i + 1);
      if (!ts.isIfStatement(s) || rest.length === 0) return;
      // after `if (test) return`, the rest runs where the test came out false
      const then = leaves(s.thenStatement), otherwise = s.elseStatement !== undefined && leaves(s.elseStatement);
      if (then === otherwise) return;
      const ran = then ? s.elseStatement : s.thenStatement;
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
        const d = sym ? this.variable(sym, f) : this.temp(s), refined = this.refined;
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
        const x = this.temp(f.initializer);
        this.emit(["elem", x, this.expr(f.expression)], s);
        const l = f.initializer;
        if (ts.isVariableDeclarationList(l)) {
          if (l.flags & ts.NodeFlags.Using) { this.refuse(s, "using"); return; }
          const d = l.declarations[0]!;
          if (this.caught(l, d)) { this.refuse(s, "a var with the name of a caught value"); return; }
          this.take(l, d);
          this.bindName(d.name, x, l);
          if (!(l.flags & ts.NodeFlags.BlockScoped) && ts.isIdentifier(d.name)) this.bindName(d.name, this.undef(d), d);
        } else this.target(l, () => x);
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
        this.coerce(v, s);         // (whoever reports what nobody catches may ask for its text: Node does, outside an ES module)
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
      if (!(l.flags & ts.NodeFlags.BlockScoped) && ts.isIdentifier(d.name)) this.bindName(d.name, this.undef(d), d);
    }
  }
  /** `catch (e) { var e = 1; }` declares a variable of the function and assigns the clause's. */
  private caught(l: ts.VariableDeclarationList, d: ts.VariableDeclaration): boolean {
    if (l.flags & ts.NodeFlags.BlockScoped || !ts.isIdentifier(d.name)) return false;
    for (let p: ts.Node = l.parent; !isFunction(p) && !ts.isSourceFile(p); p = p.parent) {
      const e = ts.isCatchClause(p) ? p.variableDeclaration?.name : undefined;
      if (e && ts.isIdentifier(e) && e.text === d.name.text) return true;
    }
    return false;
  }
  private bindName(n: ts.BindingName, v: number, at: ts.Node): void {
    const s = ts.isIdentifier(n) ? this.checker.getSymbolAtLocation(n) : undefined;
    if (!s) { this.refuse(n, "a pattern"); return; }
    this.take(n);
    this.emit(["copy", this.variable(s, n), v], at);
  }

  private switch(s: ts.SwitchStatement): void {
    this.take(s.caseBlock);
    this.expr(s.expression);
    const clauses = s.caseBlock.clauses;
    for (const c of clauses) { this.take(c); if (ts.isCaseClause(c)) this.expr(c.expression); }
    const asks = (c: ts.CaseClause, truth: boolean): Facts => this.tag(s.expression, c.expression, truth);
    const cases = clauses.filter(ts.isCaseClause);
    let before: Facts | undefined = new Map();            // what is known where the clause before falls through
    let falls = false;
    const known = this.refined.length;                    // (the clauses are one block: a function of one is there in all)
    for (const c of clauses) {
      let own: Facts;
      if (ts.isCaseClause(c)) own = asks(c, true);
      else {                                              // the default: no case was it
        own = new Map();
        for (const other of cases) for (const [q, [path]] of asks(other, false)) own.set(q, [[...(own.get(q)?.[0] ?? []), ...path!]]);
        if (own.size > 0 && cases.length > 40) own = new Map();
      }
      const facts: Facts = new Map();
      if (falls) { for (const [q, a] of own) { const b = before?.get(q); if (b) facts.set(q, [...b, ...a]); } } else for (const [q, a] of own) facts.set(q, a);
      this.under(facts, [s.expression, ...cases.map((x) => x.expression)], clauses.flatMap((x) => [...x.statements]), () => this.block(c.statements, known));
      const last = c.statements[c.statements.length - 1];
      falls = !(last && leaves(last));
      before = facts;
    }
  }
}
