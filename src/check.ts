// One program from its source to its verdicts.
import { dirname, relative, resolve } from "node:path";
import ts from "typescript";
import { isAround } from "./around.ts";
import { isJoined, isNameless, isWritten, joinOf, joined, requires, tell, tellOpen } from "./bundle.ts";
import { hasElements, typeText } from "./jsx.ts";
import { based, claimant, FUNCTION, BY_CALLERS, lower, type Lowered, type Meant, type Place } from "./lower.ts";
import { heldBack, stopping } from "./first.ts";
import { providing } from "./provided.ts";
import { ask, type Goal } from "./kernel.ts";
import { letGo } from "./memory.ts";
import { prove, type Held, type Origin, type Proof } from "./prove.ts";
import { ABOVE, ARRAY_GETTERS, ARRAY_SETTERS, beginsWithSpread, calledFor, classGoals, CUSTOM, ELSEWHERE, shortTy, handsOn, NUMBERED, putsOn, receives, RETURNS, SYMBOLS, sources, target, type AVal, type Instr, type Program } from "./ir.ts";
import { ASYNC_GENERATOR, EACH, GENERATOR, HELPER, KEYS, OF, outsideCalls, PASSED, RETURNED, SENT, VALUES } from "./library.ts";
import { hashing } from "./node.ts";
import { broken } from "./form.ts";
import { HANDED_ON } from "./proxies.ts";
import { lacks, OUT_OF_JSON, valueOf, type Written } from "./looks.ts";
import { asksArrays, isOutside, namesElement, objectMembers, plain, unmadeNames } from "./tables.ts";

export const OPTIONS: ts.CompilerOptions = {
  // (with the newest declarations of the library: what they do not have is an `any` to the checker, and nobody would be asked
  //  for what comes of it)
  strict: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, types: [],
  // (a file without an import is a module too: its names do not meet the browser's globals)
  moduleDetection: ts.ModuleDetectionKind.Force,
  // (without it TypeScript finds no module `./x.tsx`, and everything in there is any)
  jsx: ts.JsxEmit.React,
};

export interface LoadOptions {
  /** Path to a `tsconfig.json` to load, `false` to ignore `tsconfig.json`, or `undefined` to auto-discover when `file` is included by a nearby `tsconfig.json`. */
  tsconfig?: string | false;
  /** This instead of what the file holds, with the options that the file has. */
  text?: string;
}

const libraries = new Map<string, ts.SourceFile | undefined>();
/** What is taken of a `tsconfig.json`: where modules are found, and what makes the types say more. The rest is not: with another
 *  `target` or `lib` a name of the library's would be an `any`, and without `strict` null would be in every type, and nobody would
 *  be asked. */
const TAKEN = ["baseUrl", "paths", "pathsBasePath", "rootDirs", "moduleSuffixes", "customConditions", "moduleResolution", "module", "resolvePackageJsonExports", "resolvePackageJsonImports", "allowImportingTsExtensions",
  "allowJs", "checkJs", "resolveJsonModule", "preserveSymlinks", "typeRoots", "types", "noUncheckedIndexedAccess", "exactOptionalPropertyTypes", "configFilePath",
  "jsx", "jsxFactory", "jsxFragmentFactory", "jsxImportSource", "reactNamespace", "experimentalDecorators"];
const configCache = new Map<string, { options: ts.CompilerOptions; files: ReadonlySet<string> }>();

/** Parses a `tsconfig.json` file (cached by resolved path). */
function readTsConfig(configPath: string): { options: ts.CompilerOptions; files: ReadonlySet<string> } {
  const full = resolve(configPath), cached = configCache.get(full);
  if (cached) return cached;
  const read = ts.readConfigFile(full, ts.sys.readFile);
  if (read.error) throw new Error(`${full}: ${ts.flattenDiagnosticMessageText(read.error.messageText, " ")}`);
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(full), undefined, full);
  // (an option that this TypeScript does not know is none of those that are taken, and that no files are named matters to nobody here)
  const bad = parsed.errors.filter((e) => ![18003, 5023, 5024, 5025, 6046, 6114].includes(e.code));
  if (bad.length) throw new Error(`${full}: ${ts.flattenDiagnosticMessageText(bad[0]!.messageText, " ")}`);
  const { target, useDefineForClassFields: asNow = target !== undefined && target >= ts.ScriptTarget.ES2022 } = parsed.options;
  // (fields that TypeScript writes as assignments are others than the language's: where that may matter there is no rule)
  const merged: ts.CompilerOptions = { ...OPTIONS, ...Object.fromEntries(TAKEN.flatMap((k) => (parsed.options[k] === undefined ? [] : [[k, parsed.options[k]]]))), ...(!asNow && { useDefineForClassFields: false }) };
  const entry = { options: merged, files: new Set(parsed.fileNames.map((f) => resolve(f))) };
  configCache.set(full, entry);
  return entry;
}

/** Compiler options for `file`: from an explicit or auto-discovered `tsconfig.json`, or `OPTIONS`. */
export function compilerOptions(file: string, tsconfig?: string | false): ts.CompilerOptions {
  if (tsconfig === false) return OPTIONS;
  if (typeof tsconfig === "string") return readTsConfig(tsconfig).options;
  const full = resolve(file), found = ts.findConfigFile(dirname(full), ts.sys.fileExists, "tsconfig.json");
  if (!found) return OPTIONS;
  const parsed = readTsConfig(found);
  return parsed.files.has(full) ? parsed.options : OPTIONS;
}

/** The program of the file; with `text` that instead of what the file holds. With modules of the program that it imports it
 *  is one text (bundle.ts), under the name of the file. */
export function load(file: string, text?: string, options?: LoadOptions): { program: ts.Program; source: ts.SourceFile } {
  const opts = compilerOptions(file, text !== undefined && options?.text === undefined ? (options?.tsconfig ?? false) : options?.tsconfig);
  const one = modulesWith(file, text, opts);
  return isJoined(one.source) || hasElements(one.source) || requires(one.source, one.program.getTypeChecker()) ? asOne(one, file, opts) : one;
}
/** As bundle.ts writes it (`alone`: without the modules that it imports), in a program of its own; or as it is, where that says no more. */
function asOne(one: { program: ts.Program; source: ts.SourceFile }, file: string, opts: ts.CompilerOptions, alone = false): { program: ts.Program; source: ts.SourceFile } {
  for (const leave = new Set<string>(); ;) {
    const all = joined(one.program, one.source, leave, alone);
    if (all.files.length === 1 && !all.unsaid && (all.elements || !hasElements(one.source)) && !isNameless(one.source)) { if (all.open.size) tellOpen(one.source); return one; }
    // (what another module declares for all of them is there by itself too)
    const whole = modulesWith(file, all.text, opts, all.elements ? ts.ScriptKind.TSX : ts.ScriptKind.TS, alone ? one.program.getRootFileNames() : undefined);
    // (a function in an element has its parameters' types from what `JSX` says of the element. Where the call says something else of
    //  it, or nothing, what is asked of the function would be another question)
    const others = all.given.filter((g) => typeText(whole.program.getTypeChecker(), parameterAt(whole.source, g.at, whole.source)!, all.names) !== g.type);
    for (const g of others) leave.add(g.element);
    if (others.length) continue;
    tell(whole.source, all);
    return whole;
  }
}
const parameterAt = (n: ts.Node, at: number, f: ts.SourceFile): ts.ParameterDeclaration | undefined => (ts.isParameter(n) && n.getStart(f) === at ? n : ts.forEachChild(n, (c) => (c.pos <= at && at < c.end ? parameterAt(c, at, f) : undefined)));
/** The program with its modules as they are. */
export function modules(file: string, text?: string, options?: LoadOptions): { program: ts.Program; source: ts.SourceFile } {
  return modulesWith(file, text, compilerOptions(file, text !== undefined ? (options?.tsconfig ?? false) : options?.tsconfig));
}
/** (`kind`: with elements in it, a text is read in another way: `<T>x` is a cast in the one and begins an element in the other.) */
function modulesWith(file: string, text: string | undefined, opts: ts.CompilerOptions, kind?: ts.ScriptKind, besides: readonly string[] = []): { program: ts.Program; source: ts.SourceFile } {
  const host = ts.createCompilerHost(opts), read = host.getSourceFile.bind(host), library = host.getDefaultLibLocation!();
  const keyPrefix = `${opts.target ?? ""}:`;
  host.getSourceFile = (f, v, e, fresh) => {
    if (f === file && text !== undefined) return ts.createSourceFile(f, text, v, undefined, kind);
    if (!f.startsWith(library)) return read(f, v, e, fresh);
    const k = keyPrefix + f;
    if (!libraries.has(k)) libraries.set(k, read(f, v, e, fresh));      // (the library's declarations are read once)
    return libraries.get(k);
  };
  const program = ts.createProgram({ rootNames: [file, ...besides], options: opts, host });
  const source = program.getSourceFile(file);
  if (!source) throw new Error(`${file}: no such file`);
  return { program, source };
}

/** (`through`: it is made of a hole, by whoever goes through the lists in this place.) */
export interface Step { what: string; node: ts.Node; through?: number }

/** A value that a goal does not let through, and how it gets there. */
export interface Stray { value: AVal; name: string; route: Step[]; against?: string }

export interface GoalResult {
  id: number;
  place: Place;
  /** "unreached": the function never runs, so nothing stands there. "tested": something else can stand there, and throws (at a
   *  cast that is a test). "throws": undefined or null can stand there, and JavaScript throws by itself (`x!.k`). */
  verdict: "proved" | "in part" | "open" | "unreached" | "tested" | "throws";
  strays: Stray[];
  /** So many more can stand there. */
  others: number;
  /** The open goal that the same value has to pass on its way here, if there is one. */
  after: number | undefined;
}

export interface Result {
  file: ts.SourceFile;
  lowered: Lowered;
  proof: Proof;
  status: "proved" | "in part" | "open" | "cannot tell";
  goals: GoalResult[];
  /** What there is no rule for. (With goals: they are answered as long as none of it happens, src/provided.ts.) */
  gaps: { why: string; node: ts.Node }[];
  /** The kernel refused what the prover thought complete: a fault of this tool, not of the program. */
  fault: string | undefined;
  /** The lowering has taken for granted what the certificate does not have so: the program has to be written again, like this. */
  again?: Meant;
}

/** Faults of the lowering that show in the program alone: a place that is read or asked about and that no instruction ever
 *  writes holds nothing, and nothing is an instance of everything. And a place that code uses without being inside of the
 *  function that it belongs to is nobody's: what stands there in one call would be what stands there in all. */
function lint(l: Lowered, runs: (f: number) => boolean): string | undefined {
  const { fns, classes, home } = l.program, written = new Set<number>(), around = new Map<number, number>();
  for (const [f, fn] of fns.entries()) {
    for (const q of [fn.self, ...fn.params]) written.add(q);
    for (const i of fn.code) {
      const d = target(i);
      if (d !== undefined) written.add(d);
      if (i[0] === "fn") around.set(i[2], f);
      if (i[0] === "cls") { const c = classes[i[2]]!; for (const g of [c.init, c.ctor, ...c.members.flatMap((m) => (m[1] === "method" ? [m[2]] : [m[2], m[3]]))]) if (g !== null) around.set(g, f); }
    }
  }
  // (whoever calls the module writes here what its functions are handed)
  for (const t of l.program.types) if (t[0] === "fn") for (const q of t[5] ?? []) written.add(q);
  const inside = (f: number | undefined, of: number): boolean => { while (f !== undefined && f !== of) f = around.get(f); return f !== undefined; };
  for (const [f, fn] of fns.entries()) if (runs(f)) for (const [n, i] of fn.code.entries()) {
    const at = (): string => `(${i[0]} at ${position(l.at[f]![n]!)})`, d = target(i), used = sources(i);
    if (used.some((q) => !written.has(q))) return `the lowering reads a place that it never wrote ${at()}`;
    if ([...used, ...(d === undefined ? [] : [d])].some((q) => !inside(f, home[q]!))) return `the lowering uses a place of another function ${at()}`;
  }
  const asked = l.places.find((p, q) => p.goal !== undefined && !written.has(q) && !l.resultless.has(q));
  return asked && `the lowering asks about the ${asked.kind} ${asked.name} at ${position(asked.node)}, and never writes to it`;
}

/** Where the node begins, or ends: with the module, where the program has several. */
export function position(n: ts.Node, end = false): string {
  const f = n.getSourceFile(), join = joinOf(f), at = end ? n.getEnd() - 1 : n.getStart(f), { file, pos } = join?.origin(at, end) ?? { file: f, pos: at };
  const { line, character } = file.getLineAndCharacterOfPosition(end ? pos + 1 : pos);
  return `${join && join.files.length > 1 ? `${relative(dirname(f.fileName), file.fileName)}:` : ""}${line + 1}:${character + 1}`;
}

export function check(path: string, limit = Infinity, meant?: Meant, options?: LoadOptions): Result {
  return untilTrue((more) => {
    const { file, lowered } = read(path, { ...meant, ...more }, options);
    letGo();
    return answer(file, lowered, limit);
  });
}
/** The answers for each module of the program that begins with the file, asked by itself: what it has from the others is what that is declared to be. */
export function* singly(path: string, meant?: Meant, options?: LoadOptions): Generator<Result> {
  const { program } = modules(path, undefined, options);
  for (const source of program.getSourceFiles()) if (isOwn(program, source)) yield single(program, source, meant);
}
/** Is it a module of the program, and no declaration and nothing of a package's? */
export const isOwn = (program: ts.Program, source: ts.SourceFile): boolean => !source.isDeclarationFile && /\.(ts|mts|tsx)$/.test(source.fileName) && !program.isSourceFileFromExternalLibrary(source);
/** The answer for one of them. */
export function single(program: ts.Program, source: ts.SourceFile, meant?: Meant): Result {
  // (`export default 1` has a name only as bundle.ts writes it, and an element is a call only there)
  const its = isNameless(source) || hasElements(source) || requires(source, program.getTypeChecker()) ? asOne({ program, source }, source.fileName, program.getCompilerOptions(), true) : { program, source };
  return checkSource(its.program, its.source, Infinity, { ...meant, library: true, singly: true });
}
/** (By itself, so that nobody holds TypeScript's program and its checker any more when the search needs the memory.) */
function read(path: string, meant?: Meant, options?: LoadOptions): { file: ts.SourceFile; lowered: Lowered } {
  const { program, source } = load(path, options?.text, options);
  letGo();
  return { file: source, lowered: written(program, source, meant) };
}
const written = (program: ts.Program, source: ts.SourceFile, meant?: Meant): Lowered => { const l = { ...lower(program, source, meant), ...(meant?.library && { form: broken(program.getTypeChecker(), source, program.getCompilerOptions().noUncheckedIndexedAccess === true) }) }; if (meant?.provided) l.provided = []; if (meant?.from) l.from = meant.from; return meant?.first ? stopping(l) : l; };

/** What changes the thing that it names first, beside what stores something under one name (`putsOn`). */
const CHANGING: ReadonlySet<Instr[0]> = new Set(["delete", "shrink", "relink", "assign", "spread", "putNamed", "preset"]);

/** Where the program itself puts something on a thing from outside under a name that a method of the library's things has (`Meant.equips`). */
export function equipping(p: Program, proof: Proof, hashed = false): { f: number; n: number }[] {
  const isMethod = (k: string): boolean => k === ABOVE || outsideCalls.has(k) || (hashed && hashing.has(`node:crypto.(hash).${k}`));
  const asMethod = (i: Instr): boolean => i[0] === "set" || i[0] === "define" || i[0] === "getter" || i[0] === "setter" ? isMethod(i[2]) :
    (i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex") && holds(proof, i[2], (v) => v[0] === "const" ? v[1] === "str" && isMethod(v[2]) : v[0] !== "prim" || v[1] === "str");
  return p.fns.flatMap(({ code }, f) => (proof.runs(f) ? code.flatMap((i, n) => (asMethod(i) && holds(proof, putsOn(i), isOutside) ? [{ f, n }] : [])) : []));
}
export const checkSource = (program: ts.Program, source: ts.SourceFile, limit = Infinity, meant?: Meant, kernel = ask): Result => untilTrue((more) => answer(source, written(program, source, { ...meant, ...more }), limit, kernel));
/** The answer for the program as it is written when nothing is taken for granted that is not so. */
function untilTrue(answer: (meant: Meant) => Result): Result {
  let r = answer({});
  while (r.again) r = answer(r.again);
  return r;
}
/** Is it an array that a caller hands over, by its type? */
function isArray(p: Program, tid: number): boolean {
  const t = p.types[tid]!;
  return t[0] === "arr" || t[0] === "tuple" || (t[0] === "inter" || t[0] === "union") && t[1].some((u) => isArray(p, u));
}
/** May what a caller hands over by the type be a function? (It is none where its type tells of none: so it is promised.) */
function mayBeFunction(p: Program, tid: number): boolean {
  const t = p.types[tid]!, tells = (u: number): boolean => { const v = p.types[u]!; return v[0] === "fn" || (v[0] === "inter" && v[1].some(tells)); };
  switch (t[0]) {
    case "union": return t[1].some((u) => mayBeFunction(p, u));
    case "inter": return tells(tid) || t[1].every((u) => mayBeFunction(p, u));
    case "obj": return !t[1].length && t[2] === null;
    case "cls": case "arr": case "tuple": return false;
    case "made": return t[1] !== "numbers";
    default: return true;
  }
}
/** Is it the type of a promise, a pattern, of memory or of an array of numbers? */
function isRemade(p: Program, tid: number): boolean {
  const t = p.types[tid]!;
  return t[0] === "union" || t[0] === "inter" ? t[1].some((u) => isRemade(p, u)) : t[0] === "made" ? t[1] === "numbers" : t[0] === "cls" && t[1].some((c) => p.classes[c]!.library === true && /^(Promise|RegExp|(Shared)?ArrayBuffer)$/.test(p.classes[c]!.name));
}
/** Has something that the program made got to code from outside, or does the program put something on a thing from there? The
 *  lowering has taken for granted that neither is so (`Meant`), and the certificate has all that gets anywhere, or the kernel does
 *  not take it: if this says that it was right, it was. Otherwise it says what is so. */
export function mistaken({ program: p, meets, puts, equips, owns, proxies, extending, bases, classOf, copies, common, bornProtoCheck, protoIndexed, added, adds, copiedFrom, strays, unreadAbove, heard, namedBy, marked, handedOver, byCallers, follows, free, searched, touched, hashed, wanting, fromJson, retold, addresses, addressed, claiming, standing, others, fnOf, library, alone, places }: Lowered, proof: Proof): Meant | undefined {
  // (what of the library's has no rule may put something on its `this`, as `EventEmitter.call(x)` does)
  // (a thing of Node's that is known by its type is none of the library's functions: only what has gone out could come to be there)
  const out = meets || holds(proof, p.out, (v) => !plain(v) && !isOutside(v));
  const theirs = (v: AVal): boolean => (v[0] === "typed" ? out : isOutside(v)) || (v[0] === "fn" && p.fns[v[1]]!.makes === "library");
  // (what is put on an array or an instance of theirs is on no function of the library's)
  const put = (i: Instr): boolean => holds(proof, putsOn(i), (v) => v[0] === "outside" || (v[0] === "typed" && mayBeFunction(p, v[1]))) || (callsOutside(proof, i) && (beginsWithSpread(i) || holds(proof, calledFor(i), theirs)));
  const through = behind(p, proxies, proof);
  const now = { meets: out, puts: puts || p.fns.some(({ code }, f) => proof.runs(f) && code.some(put)),
    equips: equips || equipping(p, proof, hashed).length > 0,
    owns: owns || p.fns.some(({ code }, f) => proof.runs(f) && code.some((i) => given(p, proof, i, through)?.is === "member")) };
  // (what has been found stays in its place, for a class is known by that)
  const found = new Map(bases), begins = new Map([...classOf].map(([n, c]) => [c, n.pos])), numbers = new Map([...classOf.values()].map((c) => [c, [c]]));
  for (const [d, c] of copies) numbers.get(c)!.push(d);
  let more = false;
  for (const [at, q] of extending) {
    const all = new Set(found.get(at) ?? []), before = found.has(at) ? all.size : -1, here = proof.at(q).map(({ value: v }) => v), rest = here.filter((v) => v[0] !== "cls");
    for (const [, c] of here.filter((v) => v[0] === "cls")) all.add(p.classes[c]!.library ? p.classes[c]!.name : based(begins.get(copies.get(c) ?? c)!, numbers.get(copies.get(c) ?? c)!.indexOf(c)));
    if (rest.some((v) => throwsExtended(p, v))) all.add("");
    if (rest.some((v) => v[0] === "fn" && makesObjects(p, v[1]))) all.add(FUNCTION);
    // (where something comes that has no rule it is of no use to look for more of them)
    if (all.size === before || all.size > PARENTS || (before < 0 &&  !all.size)) continue;
    found.set(at, [...all]);
    more = true;
  }
  // (what is put on one of the library's own things everything may have, if the library itself looks for no such name)
  const own = (v: AVal): boolean => v[0] === "shared" || (v[0] === "fn" ? p.fns[v[1]]!.makes === "library" : (v[0] === "cls" || v[0] === "proto") && p.classes[v[1]]!.library === true);
  const all = new Set(common);
  for (const [f, { code }] of p.fns.entries()) if (proof.runs(f)) for (const i of code) {
    const [o, ks] = namedIn(proof, i);
    // (what those things have themselves may be deleted: for that there is a rule)
    if (o !== undefined && holds(proof, o, i[0] === "delete" ? (v) => v[0] !== "shared" && own(v) : own)) for (const k of ks) if (!all.has(k) && free(k)) all.add(k);
  }
  const indexedCls = protoIndexed || (bornProtoCheck && p.fns.some(({ code }, f) => proof.runs(f) && code.some((i) => i[0] === "index" && holds(proof, i[2], (v) => v[0] === "cls"))));
  // (a function that does not look at its `this` sees nothing of what it is called for)
  const looked = new Set(added.some(([, q]) => proof.at(q).length) ? p.fns.flatMap((f) => f.code.flatMap(sources)) : []);
  const adding = new Set([...adds, ...added.flatMap(([at, q]) => (proof.at(q).some(({ value: v }) => v[0] !== "fn" || looked.has(p.fns[v[1]]!.self)) ? [at] : []))]);
  // (an object of the program's has no accessor of its own but those that the program gives it. One of the library's may have others, and an error has)
  const made = (v: AVal): boolean => ["obj", "undef", "null", "prim", "const"].includes(v[0]) || (v[0] === "inst" && ownsAll(p, v[1]) && !unreadAbove.has(v[1])), stray = strays || copiedFrom.some((q) => holds(proof, q, (v) => !made(v)));
  // (a symbol that nobody here has made: who calls the module may have handed it over)
  const symbol = (v: AVal): boolean => v[0] === "prim" && v[1] === "sym", told = heard === "stored" || namedBy.stored.some((q) => holds(proof, q, symbol)) ? "stored" : heard ?? (namedBy.read.some((q) => holds(proof, q, symbol)) ? "read" : undefined);
  // (what callers hand over by such a type and what is made here for it are one thing, though they are two here. What is internal has a name that no program has)
  const made_ = new Set(handedOver.flatMap((q) => proof.at(q).map(({ value: v }) => JSON.stringify(v)))), ofTheLibrary = (v: AVal): boolean => made_.has(JSON.stringify(v)) || (v[0] === "typed" && isRemade(p, v[1]));
  // (a pattern has its `lastIndex` by every type, and that stays a number)
  const counts = (i: Instr): boolean => (i[0] === "set" || i[0] === "define") && i[2] === "lastIndex" && !holds(proof, i[3], (v) => !((v[0] === "prim" || v[0] === "const") && v[1] === "num"));
  const seen = (i: Instr): boolean => !byCallers.has(i) && !counts(i) && (i[0] === "set" || i[0] === "define" || i[0] === "getter" || i[0] === "setter" ? !i[2].startsWith("\ue001") : i[0] !== "putElem");
  const marks = (i: Instr): boolean => seen(i) && holds(proof, i[0] === "relink" ? i[1] : putsOn(i), ofTheLibrary);
  const named = marked || (made_.size > 0 && p.fns.some(({ code }, f) => proof.runs(f) && code.some(marks)));
  // (one thing may be handed over twice, and looked at for other names each time: these are two here)
  // (and a list may be one of which it asks elsewhere what its elements are, where the type that a caller sees is the same)
  const elements = (id: number): number[] => { const t = p.types[id]!; return t[0] === "arr" ? [t[1]] : t[0] === "inter" ? t[1].flatMap(elements) : []; };
  const asked = new Set([...searched.lists].flatMap(elements)), changed = (id: number): boolean => asked.size > 0 && elements(id).some((e) => asked.has(e));
  const whatever = (v: AVal): boolean => (v[0] === "typed" ? searched.types.has(v[1]) || searched.turned.has(v[1]) || changed(v[1]) : v[0] === "outside" || ofTheLibrary(v));
  const touch = (i: Instr): boolean => (seen(i) && holds(proof, i[0] === "delete" ? i[1] : putsOn(i), whatever)) || (i[0] === "putElem" && !byCallers.has(i) && holds(proof, i[1], (v) => v[0] === "typed" && changed(v[1])));
  // (and what it runs of its own may put something on it)
  const runs = (i: Instr): boolean => (i[0] === "call" || (i[0] === "callm" && !objectMembers.has(i[3]))) && !byCallers.has(i) && holds(proof, i[2], (v) => v[0] === "typed" && searched.types.has(v[1]));
  const touches = touched || (searched.types.size > 0 && p.fns.some(({ code }, f) => proof.runs(f) && code.some((i) => touch(i) || runs(i))));
  // (an object out of JSON is made with the names of what does not stand under another. What comes there later may be that)
  const lacked = wanting.size ? p.shapes.map((ks) => ks.flatMap((k) => { const at = wanting.get(k); return at ? [at] : []; })) : [];
  const spells = (v: AVal, k: string): boolean => (v[0] === "const" ? v[2] === k : v[0] !== "prim" || v[1] === "str" || (v[1] === "num" && namesElement(k)));
  const mayBe = (v: AVal, w: Written): boolean => { const [kind, text] = valueOf(w); return v[0] === "const" ? v[1] === kind && v[2] === text : v[0] === "prim" ? v[1] === kind : isOutside(v); };
  const retells = (i: Instr): readonly string[] => {
    const on = (q: number, says: (k: string, w: Written) => boolean): readonly string[] => (fromJson.has(i) ? [] : proof.at(q).flatMap(({ value: o }) => (o[0] === "obj" ? (lacked[o[2] ?? 0] ?? []).filter(([k, w]) => says(k, w)).map(([k, w]) => lacks(k, w)) : [])));
    switch (i[0]) {
      case "set": case "define": case "preset": return on(i[1], (k, w) => k === i[2] && holds(proof, i[3], (v) => mayBe(v, w)));
      case "setIndex": case "defineIndex": return on(i[1], (k, w) => holds(proof, i[2], (v) => spells(v, k)) && holds(proof, i[3], (v) => mayBe(v, w)));
      case "getter": return on(i[1], (k) => k === i[2]);
      case "accessorIndex": return on(i[1], (k) => holds(proof, i[2], (v) => spells(v, k)));
      // (the others are done with nothing that comes out of JSON today: with lists, with what the library makes to look into something, and with classes)
      case "relink": case "putElem": case "assign": case "update": return on(i[0] === "update" ? i[2] : i[1], () => true);
      default: return [];
    }
  };
  // (and what comes back out of the hands of callers is told from none that they have made, unless the module stores something in it)
  const read = (v: AVal): boolean => (v[0] === "obj" ? p.shapes[v[2] ?? 0]! : v[0] === "arr" ? p.shapes[v[3] ?? 0]! : []).includes(OUT_OF_JSON);
  const changes = (i: Instr): boolean => !fromJson.has(i) && !byCallers.has(i) && holds(proof, CHANGING.has(i[0]) ? i[1] as number : putsOn(i), read);
  const rewritten = p.shapes.some((ks) => ks.includes(OUT_OF_JSON)) && p.fns.some(({ code }, f) => proof.runs(f) && code.some(changes));
  const again = new Set([...retold, ...(rewritten ? [OUT_OF_JSON] : []), ...(wanting.size ? p.fns.flatMap(({ code }, f) => (proof.runs(f) ? code.flatMap(retells) : [])) : [])]);
  // (who says `x is T` to callers: all that may stand there, also behind what `bind` has made of it, where that hands on what it gets as it is)
  const writtenAt = new Map([...fnOf].map(([n, f]) => [f, claimant(n)])), claimants = new Map<string, ReadonlySet<string>>();
  const stand = (q: number, met: Set<number>): string[] => (met.has(q) ? [] : (met.add(q), proof.at(q).flatMap(({ value: v }) => {
    if (v[0] !== "fn") return proxies && (v[0] === "obj" || v[0] === "arr") ? [""] : [];
    const f = p.fns[v[1]]!, on = f.makes === "bound" ? f.code.find((i) => i[0] === "call" && String(i[4]) === String(f.params)) : undefined;
    return on ? stand(on[2] as number, met) : f.name === BY_CALLERS ? [] : [writtenAt.get(v[1]) ?? (library.has(v[1]) && f.makes === "library" ? f.name : "")];
  })));
  for (const { at, of, all: taken } of claiming) {
    const others = stand(of, new Set()).filter((c) => !taken.has(c) && !taken.has(c.slice(c.lastIndexOf("."))));
    if (others.length) claimants.set(at, new Set([...claimants.get(at) ?? [], ...taken, ...others]));
  }
  // (and whether it is that one that stands where a function was found by its name. Where nothing does the call throws)
  const strange = new Set([...others, ...standing.flatMap(({ at, of, fn }) => { const all = proof.at(of).filter(({ value: v }) => v[0] !== "undef"); return proof.runs(fn) && all.some(({ value: v }) => v[0] !== "fn" || writtenAt.get(v[1]) !== at) ? [at] : []; })]);
  const same = !addressed && !claimants.size && strange.size === others.size && again.size === retold.size && touches === touched && told === heard && named === marked && now.meets === meets && now.puts === puts && now.equips === equips && now.owns === owns && indexedCls === protoIndexed && adding.size === adds.size && stray === strays && !more && all.size === common.size;
  // (what nobody calls is asked last: what is not taken for granted any more may bring somebody who does)
  const left = same && alone ? uncalled(p, proof, places, fnOf, classOf).filter((f) => !alone.has(f)) : [];
  return same && !left.length ? undefined : { ...now, ...(alone && { alone: new Set([...alone, ...left]) }), protoIndexed: indexedCls, adds: adding, strays: stray, heard: told, marked: named, touched: touches, retold: again, others: strange, claimants: new Map([...claiming.map(({ at, all: taken }) => [at, taken] as const), ...claimants]), addresses: addresses || addressed, unfollowed: !follows, bases: found, common: all };
}
/** The functions and classes of the module that nobody calls, as far as can be seen, by where they begin. (Not what has nothing in it, nor what nobody can call:
 *  a type of a parameter that is `never` says so.) */
function uncalled(p: Program, proof: Proof, places: readonly Place[], fnOf: ReadonlyMap<ts.Node, number>, classOf: ReadonlyMap<ts.Node, number>): string[] {
  const does = (f: number | null): boolean => f !== null && p.fns[f]!.code.some((i) => i[0] !== "undef"), runs = (f: number | null): boolean => f !== null && proof.runs(f);
  const never = (f: number): boolean => p.fns[f]!.params.some((q) => { const t = places[q]!.goal; return t !== undefined && p.types[t]![0] === "never"; });
  return [...[...fnOf].filter(([n, f]) => !ts.isConstructorDeclaration(n) && does(f) && !runs(f) && !never(f)).map(([n]) => claimant(n)),
    ...[...classOf].filter(([, c]) => { const { init, ctor } = p.classes[c]!; return (does(init) || does(ctor)) && !runs(init) && !runs(ctor); }).map(([n]) => claimant(n))];
}
/** Does an instance of the class have nothing itself but what the program gives it? */
const ownsAll = (p: Lowered["program"], c: number): boolean => { for (let at: number | null = c; at !== null; at = p.classes[at]!.parent) if (p.classes[at]!.library) return false; return true; };
/** Of how many classes a class may extend one. */
const PARENTS = 12;
/** Is it something that no class can extend? That throws. (Null can be extended; undefined cannot.) */
const throwsExtended = (p: Lowered["program"], v: AVal): boolean => ["undef", "prim", "const", "obj", "arr", "nums", "inst", "proto"].includes(v[0]) || (v[0] === "fn" && (p.fns[v[1]]!.makes === "nothing" || p.fns[v[1]]!.makes === "generators"));
const makesObjects = (p: Lowered["program"], f: number): boolean => ["objects", "bound", "unknown"].includes(p.fns[f]!.makes);
/** What stands where a class extends one of several and is none of them. (Where it is a single one the kernel asks.) */
export function strayBases(l: Lowered, proof: Proof): { why: string; node: ts.Node }[] {
  const { program: p, extending, bases, classOf, copies, circles, places } = l, begins = new Map([...classOf].map(([n, c]) => [c, n.pos])), sure = (all: readonly string[]): boolean => all.length === 1 && all[0] !== "" && all[0] !== FUNCTION;
  const known = (c: number, all: readonly string[]): boolean => { if (p.classes[c]!.library) return all.includes(p.classes[c]!.name); const of = copies.get(c) ?? c; return all.includes(based(begins.get(of)!, [of, ...[...copies].filter(([, by]) => by === of).map(([d]) => d)].indexOf(c))); };
  const outOf = [...circles].flatMap(([q, all]) => proof.at(q).filter(({ value: v }) => !(v[0] === "cls" && all.includes(v[1]))).map(({ value }) => ({ why: `extending ${describe(value, l, proof)}`, node: places[q]!.node })));
  return outOf.concat([...extending].flatMap(([at, q]) => { const all = bases.get(at); return !all || sure(all) ? [] : proof.at(q).filter(({ value: v }) => !(v[0] === "cls" ? known(v[1], all) : throwsExtended(p, v) || (v[0] === "fn" && p.fns[v[1]]!.makes === "objects" && all.includes(FUNCTION)))).map(({ value }) => ({ why: `extending ${describe(value, l, proof)}`, node: places[q]!.node })); }));
}
/** What the instruction puts something on, or takes it from, and the names of that, where they are texts that stand in the program. */
function namedIn(proof: Proof, i: Instr): [number, readonly string[]] | [undefined] {
  switch (i[0]) {
    case "set": case "define": case "getter": case "setter": return [i[1], [i[2]]];
    case "update": return [i[2], [i[3]]];
    case "delete": return i[2] === null ? [undefined] : [i[1], [i[2]]];
    case "setIndex": case "defineIndex": case "accessorIndex": return [i[1], proof.at(i[2]).flatMap(({ value: v }) => (v[0] === "const" && v[1] === "str" ? [v[2]] : []))];
    default: return [undefined];
  }
}
const holds = (proof: Proof, q: number | undefined, is: (v: AVal) => boolean): boolean => q !== undefined && proof.at(q).some(({ value }) => is(value));
const callsOutside = (proof: Proof, i: Instr): boolean => (i[0] === "call" || i[0] === "callm") && holds(proof, i[2], isOutside);
/** Where something from outside may be called for an array of numbers or one of the library's own things. It may put something on that under a name, for
 *  which there is no rule: code that nobody has read is taken to do no such thing, but what is called there may be the library's. */
export function named({ program: p, at, proxies, prototypeAt, saidByName, alone }: Lowered, proof: Proof, file: ts.SourceFile): { why: string; node: ts.Node }[] {
  const bare = (v: AVal): boolean => v[0] === "nums" || v[0] === "shared" || ((v[0] === "cls" || v[0] === "proto") && p.classes[v[1]]!.library === true);
  const why = "calling something from outside for an array of numbers or one of the library's own things";
  // (and code that has got one of the library's prototypes, or anything that leads there, may put on that what every array finds)
  const lost = prototypeAt && holds(proof, p.out, (v) => v[0] === "shared") ? [{ why: "code from outside that has got one of the library's own things, in a program that has a prototype of the library's", node: prototypeAt }] : [];
  // (a trap that was told one of the language's symbols may store under it on another proxy, whose trap is told no more than that it is one)
  const told = p.fns.some(({ code }, f) => proof.runs(f) && code.some((i) => (i[0] === "setIndex" || i[0] === "defineIndex") && holds(proof, i[1], isOutside) && holds(proof, i[2], (v) => v[0] === "const" && v[2] !== CUSTOM && asksArrays(v[2]) === "symbol")));
  // (an array's accessor has been called for the array alone: what inherits from that would have it run for itself)
  const runs = p.fns.flatMap(({ code }, f) => (!proof.runs(f) ? [] : code)), own = new Set(runs.flatMap((i) => (i[0] === "define" && (i[2] === ARRAY_GETTERS || i[2] === ARRAY_SETTERS) ? proof.at(i[1]).flatMap(({ value: v }) => (v[0] === "arr" ? [JSON.stringify(v)] : [])) : [])));
  const inherited = (i: Instr): boolean => own.size > 0 && holds(proof, i[0] === "relink" ? i[2] : (i[0] === "set" || i[0] === "define" || i[0] === "preset") && (i[2] === "__proto__" || i[2] === "prototype") ? i[3] :
    (i[0] === "setIndex" || i[0] === "defineIndex") && holds(proof, i[2], (v) => v[0] === "const" && (v[2] === "__proto__" || v[2] === "prototype")) ? i[3] : undefined, (v) => own.has(JSON.stringify(v)));
  const through = behind(p, proxies, proof);
  // (what is called for something from outside may be `call` itself, where the program has got hold of it, and then it is that which is called, for one of the things that
  //  that are handed over or stored somewhere: `most.call.call(most, Map, 5)`. So it is where the things of a spread begin with whom it
  //  is called for. Without arguments it is called for nothing)
  const running = done(p, at, proof, (i, node) => (callsOutside(proof, i) ? [{ i, node }] : NONE));
  let some: boolean | undefined, taken: boolean | undefined;
  // (whatever code from outside reads stands at the whole file: that is taken not to do such a thing. And of what a function has itself
  //  none is `call`, but for what they all inherit from)
  const ofItself = (node: ts.Node): boolean => ts.isCallExpression(node) && node.expression.getText() === "Object.getOwnPropertyDescriptors";
  const got = (i: Instr, node: ts.Node): boolean => node !== file && i[0] === "index" && holds(proof, i[2], (v) => v[0] === "shared" || (!ofItself(node) && (isOutside(v) || v[0] === "fn" || v[0] === "cls"))) &&
    holds(proof, i[3], (k) => (k[0] === "const" ? receives(k[2]) : k[0] !== "prim" || k[1] === "str"));
  const handed = (): boolean => (some ??= p.fns.some(({ code }, f) => proof.runs(f) && code.some((i, n) => at[f]![n] !== file && handsOn(i).some((q) => holds(proof, q, bare)))));
  const took = (): boolean => (taken ??= takesReceiving(file) || p.fns.some(({ code }, f) => proof.runs(f) && code.some((i, n) => got(i, at[f]![n]!))));
  const forOne = (i: Instr, node: ts.Node): boolean => holds(proof, calledFor(i), bare) || ((beginsWithSpread(i) || ((i[0] !== "call" || i[4].length > 0 || i[5] !== undefined) && holds(proof, calledFor(i), isOutside) && !saidByName.has(node) && took())) && handed());
  // (what is put on the prototype of a class from elsewhere all of that have, by whatever type they come. Of one of the program's classes the
  //  type says whose it is. And what comes as `any` may be the class of anything that has a type)
  const makes = (v: AVal): boolean => {
    const t = v[0] === "typed" ? p.types[v[1]]! : undefined, all = t?.[0] === "inter" ? t[1].map((u) => p.types[u]!) : t ? [t] : [];
    return all.some((t) => t[0] === "fn" || (t[0] === "made" && t[1] === "maker")) && !all.some((t) => t[0] === "ctor");
  };
  const above = done(p, at, proof, (i, node) => (node !== file && ((i[0] === "get" && i[3] === "prototype") || (i[0] === "index" && holds(proof, i[3], (k) => (k[0] === "const" ? k[2] === "prototype" : k[0] !== "prim" || k[1] === "str"))))
    && ((holds(proof, i[2], makes) && !compared(node)) || (alone !== undefined && i[0] === "get" && holds(proof, i[2], ([k]) => k === "outside") && !onlyRead(node))) ? [{ why: "the prototype of a class from elsewhere, which may be changed there", node }] : NONE));
  return lost.concat(spelledAnew(p, at, proof), above, running.flatMap(({ i, node }) => (forOne(i, node) ? [{ why, node }] : [])), p.fns.flatMap(({ code }, f) => (proof.runs(f) ? code : []).flatMap((i, n) => {
    const put = given(p, proof, i, through, told);
    return [...(inherited(i) ? ["inheriting from an array with an accessor"] : []), ...(put?.is === "symbol" ? [`giving an array something ${put.k === undefined ? "under a symbol that nobody knows" : put.k === ABOVE ? "that it may inherit from" : kept(put.k)}`] : [])].map((why) => ({ why, node: at[f]![n]! }));
  })));
}
const NONE: readonly never[] = [];
/** Is nothing done with it, or with what is in it, but that it is compared? */
function compared(e: ts.Node): boolean {
  const n = around(e), p = n.parent;
  return ts.isBinaryExpression(p) ? /^[!=]==?$/.test(p.operatorToken.getText()) : ts.isPropertyAccessExpression(p) && compared(p);
}
/** Or nothing but that something of it is read, or that `Object` makes something of it? */
function onlyRead(e: ts.Node): boolean {
  const n = around(e), p = n.parent, by = ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) ? p.expression : undefined;
  if (ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) return p.expression === n && !isWritten(p) && !ts.isDeleteExpression(around(p).parent);
  return compared(e) || (by?.expression.getText() === "Object" && !/^(assign|define|setP)/.test(by.name.text));
}
const around = (e: ts.Node): ts.Node => (isAround(e.parent) ? around(e.parent) : e);
/** The instructions that are ever done, and where they stand, one after the other (a large program has too many for a list), or what is
 *  made of each. */
function done<T>(p: Lowered["program"], at: Lowered["at"], proof: Proof, make: (i: Instr, node: ts.Node) => readonly T[]): T[] {
  const all: T[] = [];
  for (const [f, { code }] of p.fns.entries()) if (proof.runs(f)) for (let n = 0; n < code.length; n++) for (const x of make(code[n]!, at[f]![n]!)) all.push(x);
  return all;
}
/** `console.log`, or another by which something is printed. */
const prints = (e: ts.Expression): boolean => ts.isPropertyAccessExpression(e) && e.expression.getText() === "console" && !(e.name.text in String.prototype);
/** A text as `"__proto__"` that stands in the program is known wherever it goes, until a text is made of it (`String(k)`, `k + ""`, `k.trim()`) or an
 *  object gives it for its own (`toString`): what comes of that is any text, and of that it is assumed that it is none of these (`maySpell`).
 *  Here it may be one, so where such a program asks for a name that it has worked out there is no rule. (`prototype` and `constructor` are
 *  words that stand in many a message: of those it stays assumed.) */
function spelledAnew(p: Lowered["program"], at: Lowered["at"], proof: Proof): { why: string; node: ts.Node }[] {
  // (the library lists some of them itself: those that the program does not write are none that it hands on)
  const written = new Set(done(p, at, proof, (i, node) => (i[0] === "const" && i[2] === "str" && i[3].startsWith("__") && (i[3] === "__proto__" || unmadeNames.has(i[3])) && ts.isStringLiteralLike(node) ? [i[3]] : NONE)));
  if (!written.size) return [];
  const all = done(p, at, proof, (i, node) => [{ i, node }]);
  const one = (v: AVal): boolean => v[0] === "const" && v[1] === "str" && written.has(v[2]), object = (v: AVal): boolean => isOutside(v) || !plain(v);
  // (an array's text is made of its elements)
  const lists = new Set<unknown>(), list = (v: AVal): boolean => v[0] === "arr" && lists.has(v[1]);
  for (let before = -1; before !== lists.size;) {
    before = lists.size;
    for (const { i } of all) if (holds(proof, i[0] === "putElem" || i[0] === "spread" ? i[2] : i[0] === "define" || i[0] === "set" || i[0] === "defineIndex" || i[0] === "setIndex" ? i[3] : undefined, (v) => (one(v) && i[0] !== "spread") || list(v)))
      for (const { value: v } of proof.at(i[1] as number)) if (v[0] === "arr") lists.add(v[1]);
  }
  const given = p.fns.some((fn, f) => proof.runs(f) && holds(proof, fn.ret, one));
  const made = all.some(({ i, node }) => {
    switch (i[0]) {
      case "coerce": return holds(proof, i[1], (v) => one(v) || list(v) || (given && object(v)));
      case "op": case "lib": return i[2].some((q) => holds(proof, q, one));
      case "callm": return i[3] in String.prototype && holds(proof, i[2], one);
      // (what a method of the library's does with the text for which it is called. `console.log` asks whether what comes first is one)
      case "assume": return i[4] && i[3][0] === "typeof" && i[3][1] === "string" && ts.isCallExpression(node) && !prints(node.expression) && holds(proof, i[2], one);
      default: return false;
    }
  });
  // (a name that the library takes where it makes the text itself is one that it lists: `unmade` in src/library.ts)
  const madeAt = new Map<number, Set<ts.Node | undefined>>();
  for (const { i, node } of all) { const d = target(i); if (d !== undefined) madeAt.set(d, (madeAt.get(d) ?? new Set()).add(i[0] === "prim" ? node : undefined)); }
  const listed = (k: number, node: ts.Node): boolean => { const by = madeAt.get(k); return by?.size === 1 && by.has(node); };
  return all.flatMap(({ i, node }) => {
    const k = i[0] === "index" ? i[3] : i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex" ? i[2] : undefined;
    return k !== undefined && !listed(k, node) && holds(proof, k, (v) => (made && ((v[0] === "prim" && v[1] === "str") || isOutside(v))) || list(v) || (given && object(v))) ? [{ why: "a name that may be made of one as `__proto__`, which stands in the program", node }] : [];
  });
}
/** May an array stand behind a proxy? What is stored on that is stored on the array, if no trap takes it. */
const behind = (p: Lowered["program"], proxies: boolean, proof: Proof): boolean => proxies && holds(proof, p.out, (v) => v[0] === "arr");
type Given = { is: "member" | "symbol"; k?: string } | undefined;
/** Does the program give an array something in place of what every array has? "member": in place of a method, or under a text of which
 *  nobody knows more. "symbol": under one of the language's symbols, by which whoever goes through the array would ask for it,
 *  or one that may be such (`told`). */
function given(p: Program, proof: Proof, i: Instr, through: boolean, told = false): Given {
  if (i[0] !== "set" && i[0] !== "define" && i[0] !== "setIndex" && i[0] !== "defineIndex" || !holds(proof, i[1], (v) => v[0] === "arr" || v[0] === "typed" && isArray(p, v[1]) || through && isOutside(v))) return undefined;
  // (what is stored as an array's `constructor` the kernel refuses, but not behind a proxy. What Node shows an array by, it is shown by: `showThemselves` in lower.ts)
  const under = (k: string): Given => { const is = through && k === "constructor" ? "symbol" : k === CUSTOM ? undefined : asksArrays(k); return is && { is, k }; };
  // (above an array there may be nothing)
  if (i[2] === ABOVE && !holds(proof, i[3], (v) => v[0] !== "undef" && v[0] !== "null" && v[0] !== "const" && v[0] !== "prim")) return undefined;
  if (typeof i[2] === "string") return under(i[2]);
  // (what is no primitive is asked for a text, and a symbol that the library has a name for stands there under that)
  const all = proof.at(i[2]).map(({ value: v }): Given => (v[0] === "const" ? under(v[2]) : told && (isOutside(v) || v[0] === "prim" && v[1] === "sym") ? { is: "symbol" } : v[0] === "undef" || v[0] === "null" || v[0] === "prim" && v[1] !== "str" ? undefined : { is: "member" }));
  return all.find((g) => g?.is === "symbol") ?? all.find((g) => g);
}

/** Does the text say `call`, `apply` or `bind` otherwise than to call it at once (`f.call(x)`), or to ask for its type? */
function takesReceiving(file: ts.Node): boolean {
  const is = (n: ts.Node): boolean => (ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && receives(n.text);
  const atOnce = (n: ts.Node): boolean => ts.isPropertyAccessExpression(n.parent) && n.parent.name === n && (ts.isTypeOfExpression(n.parent.parent) || (ts.isCallExpression(n.parent.parent) && n.parent.parent.expression === n.parent)) && !(ts.isPropertyAccessExpression(n.parent.expression) && is(n.parent.expression.name));
  const walk = (n: ts.Node): boolean => (is(n) && !atOnce(n)) || ts.forEachChild(n, walk) === true;
  return walk(file);
}

/** With so many conditions the answer says nothing any more. */
const CONDITIONS = 200;
/** Of so many values that can stand at a place it is told how they get there. */
const TOLD = 50;
/** The answer for what the lowering made of the file, by the kernel (the tests have others). */
export function answer(file: ts.SourceFile, lowered: Lowered, limit = Infinity, kernel = ask): Result {
  const { program: p, places, at } = lowered;
  const proof = prove(p, { library: lowered.library, apart: lowered.apart, limit, endsAt: HANDED_ON, unmet: !lowered.meets, ...(lowered.from !== undefined && { from: lowered.from }) });
  const base = { file, lowered, proof };
  // (where a proxy has got somewhere where nobody follows it, it is taken for something from outside)
  const unfollowed: Meant = { unfollowed: true };
  if (!proof.finished && lowered.follows) return { ...base, status: "cannot tell", goals: [], gaps: [], fault: undefined, again: unfollowed };
  if (!proof.finished) return { ...base, status: "cannot tell", goals: [], gaps: [{ why: "a program in which so much comes together: it is more than there is room for", node: file }], fault: undefined };
  const again = mistaken(lowered, proof);
  // (with what nobody calls there is more of it than there was: it has no room where this had none)
  if (again) return { ...base, status: "cannot tell", goals: [], gaps: [], fault: undefined, again: (again.alone?.size ?? 0) > (lowered.alone?.size ?? 0) ? { ...again, from: proof.way } : again };
  // (where only some of what may stand at a place has no rule, the rest can be told as long as none of these comes there)
  if (lowered.provided && proof.gaps.length && !lowered.follows && lowered.provided.length < CONDITIONS) {
    const next = providing(lowered, proof);
    if (next) { letGo(); return answer(file, next, limit, kernel); }
  }
  // (what is told is told in the order of the text)
  const start = (n: ts.Node): number => n.getStart(file);
  const goals = places.flatMap((q, id): { id: number; goal: Goal }[] => (q.goal !== undefined ? [{ id, goal: [id, q.goal] }] : [])).sort((a, b) => start(places[a.id]!.node) - start(places[b.id]!.node));
  letGo();
  // (where a type says more than its goal asks, that is asked too)
  const more_ = goals.flatMap(({ id, goal }): Goal[] => { const all = lowered.theirAsking.has(id) ? undefined : lowered.whole.get(goal[1]); return all === undefined ? [] : [[id, all]]; });
  const asked = [...goals.map((g) => g.goal), ...more_], verdict = kernel(p, asked, proof.certFor(asked));
  const wholly = new Set(more_.flatMap(([id], j) => (verdict.proved[goals.length + j] ? [id] : [])));
  // (all that it was sent was text first)
  letGo();
  const more = [...named(lowered, proof, file), ...strayBases(lowered, proof)];
  // (one expression can come to several instructions)
  const once = (gaps: Result["gaps"]): Result["gaps"] => [...new Map(gaps.map((g) => [`${g.node.pos} ${g.node.end} ${g.why}`, g])).values()].sort((a, b) => start(a.node) - start(b.node));
  const provided = (lowered.provided ?? []).filter(({ lost }) => proof.at(lost).length > 0).map(({ why, node }) => ({ why, node }));
  // (the search finds what has no rule, and the kernel does. One kind of it only the search knows: `ownSymbols`)
  if (!verdict.accepted || proof.gaps.length > 0 || more.length > 0) {
    const known = new Set(proof.gaps.map((g) => `${g.f}:${g.n}`));
    const gaps = once([...proof.gaps.map((g) => ({ why: g.why, node: at[g.at.f]![g.at.n]! })), ...more, ...provided]);
    const other = verdict.refused.find(([f, n]) => !known.has(`${f}:${n}`));
    if (lowered.follows && gaps.length) return { ...base, status: "cannot tell", goals: [], gaps: [], fault: undefined, again: unfollowed };
    return { ...base, status: "cannot tell", goals: [], gaps,
      fault: other ? `the kernel refuses the certificate at ${position(at[other[0]]![other[1]]!)} (${p.fns[other[0]]!.code[other[1]]![0]})` :
        !verdict.accepted && proof.gaps.length === 0 ? "the kernel refuses the certificate" : undefined };
  }
  const fault = lint(lowered, proof.runs) ?? (verdict.wellFormed === false ? "the kernel found the program is not well-formed" : undefined);
  if (fault) return { ...base, status: "cannot tell", goals: [], gaps: [], fault };
  const wrong = new Map<Place, { id: number; all: Held[]; values: Set<string> }>();
  let unlike: string | undefined;
  const results = goals.map(({ id, goal }, j): GoalResult => {
    const tid = goal[1], cls = classGoals(p, tid);
    // (a cast to an enum that is a test asks for all that the type says)
    const ns = places[id]!.numbers, exact = (ns && lowered.whole.get(tid)) ?? tid;
    const here = proof.at(id), least = here.filter(({ id: vid }) => !proof.satisfies(vid, tid)), none = exact === tid ? least : here.filter(({ id: vid }) => !proof.satisfies(vid, exact));
    // (a cast that is a test throws what `instanceof` finds none of the classes in: a class's prototype has that of the class
    //  above, and the program may have made it the prototype of anything)
    const nonNull = places[id]!.kind === "nonnull";
    const back = heldBack(lowered, proof, id), past = nonNull || ns ? [] : lowered.tested && cls && isTest(places[id]!, p) ? none.filter((s) => proof.seems(s.value, cls)) : none, all = past.length ? past : back.length ? [...new Set([...none, ...back])] : none;
    if (verdict.proved[j] !== (least.length === 0) || (exact !== tid && verdict.proved[j] && wholly.has(id) !== (none.length === 0))) unlike ??= position(places[id]!.node);
    if (verdict.proved[j] && !back.length && (!none.length || !ns)) return { id, place: places[id]!, verdict: here.length === 0 ? "unreached" : !lowered.theirAsking.has(id) && lowered.whole.has(tid) && !wholly.has(id) ? "in part" : "proved", strays: [], others: 0, after: undefined };
    wrong.set(places[id]!, { id, all, values: new Set(all.map((s) => s.value.join(" "))) });
    // (several calls and several places may bring what has one name: one thing to say)
    const told: Stray[] = [], names = new Set<string>();
    for (const { value, id: v, origin } of all) {
      const else_ = cls ? proof.isOne(value, cls) : false, name = describe(value, lowered, proof) + (typeof else_ === "object" ? `, which inherits from something else since ${position(at[else_.f]![else_.n]!)}` : "");
      if (names.has(name)) continue;
      names.add(name);
      if (told.length < TOLD || (value[0] === "outside" && !told.some((s) => s.value[0] === "outside"))) told.push({ value, name, route: route(lowered, proof, v, origin, places[id]!.node), ...against(lowered, proof, v, tid) });
    }
    // (a value from outside may be a primitive too, and all that has got there: one thing to say, when they come by one way)
    const way = (s: Stray): string => s.route.map((x) => `${x.what} ${x.node.pos}`).join(), theirs = [p.out, p.kept].map((q) => `\`${places[q]!.name}\``);
    const outside = told.find((s) => s.value[0] === "outside");
    return { id, place: places[id]!, verdict: past.length || back.length ? "open" : places[id]!.throws ? "throws" : "tested", others: names.size - told.length, after: undefined, strays: told.filter((s) => !outside || s === outside || (s.value[0] !== "prim" || way(s) !== way(outside)) && !s.route.some((x) => theirs.includes(x.what))) };
  });
  // (the kernel decides; but the two look at one certificate, and another answer means that one of them was asked wrongly)
  if (unlike) return { ...base, status: "cannot tell", goals: [], gaps: [], fault: `the kernel's answer for the place at ${unlike} is not what its certificate says` };
  for (const r of results) {
    // every stray value came through one goal that is open because of it: that is the cause, this one its consequence
    const all = wrong.get(r.place)?.all;
    if (!all?.length) continue;
    const through = passed(lowered, proof, all[0]!, wrong);
    if (through !== undefined && all.every((s, i) => i === 0 || passed(lowered, proof, s, wrong) === through)) r.after = through;
  }
  return { ...base, status: provided.length ? "cannot tell" : results.some((r) => r.verdict === "open") ? "open" : results.some((r) => r.verdict === "in part") ? "in part" : "proved", goals: results.filter((r) => r.verdict !== "unreached" || !r.place.quiet), gaps: once(provided), fault: undefined };
}

/** Is it the place of a cast, a non-null assertion, or what a call gives for a T, where a program may test it? */
export const isTest = (p: Place, prog?: Program): boolean => p.kind === "nonnull" || ((p.kind === "claim" || p.kind === "given") && (prog === undefined || p.numbers !== undefined || (p.goal !== undefined && classGoals(prog, p.goal) !== undefined)));

/** The nearest goal before on the value's way that does not let it through either. */
function passed(l: Lowered, proof: Proof, v: Held, wrong: Map<Place, { id: number; values: Set<string> }>): number | undefined {
  const key = v.value.join(" ");
  for (const { from } of [v.origin, ...proof.back(v.origin.from, v.id)]) {
    if (from === 0) break;
    const is = proof.is(from), g = is && "place" in is ? wrong.get(l.places[is.place]!) : undefined;
    if (g?.values.has(key)) return g.id;
  }
  return undefined;
}

/** What there is in the value that is not of the type: `.ok can be false`. */
export function against(l: Lowered, proof: Proof, v: number, tid: number): { against?: string } {
  const a = proof.against(v, tid);
  const name = (k: string | null): string => {
    if (k === null) return "[...]";
    for (const [symbol, by] of SYMBOLS) if (by === k) return `[Symbol.${symbol}]`;
    const plain = k.replace(/^\ue001\d+(?=#)/, "");
    if (/^\d+$/.test(plain)) return `[${plain}]`;
    return /^#?[\p{ID_Start}$_][\p{ID_Continue}$]*$/u.test(plain) ? `.${plain}` : `[${JSON.stringify(plain)}]`;
  };
  // (which class it is of is what its type says, and nothing that it has)
  return a && !a.at.some((k) => k?.startsWith(ELSEWHERE)) ? { against: `${a.at.map(name).join("")} ${a.values.length ? "can be " : "comes from a getter that never gives anything"}${[...new Set(a.values.map((w) => describe(w, l, proof)))].slice(0, 3).join(" or ")}` } : {};
}

/** Where the object has it. (`#x` has its class before it.) */
function kept(k: string): string {
  for (const [symbol, name] of SYMBOLS) if (name === k) return `kept in [Symbol.${symbol}]`;
  return k === RETURNS ? "given back by the constructor" : k === NUMBERED ? "kept under a number or a symbol" : `kept in .${k.replace(/^\ue001\d+/, "")}`;
}

/** The way to the place at the node. */
export function route(l: Lowered, proof: Proof, v: number, origin: Origin, node: ts.Node): Step[] {
  const steps: Step[] = [], step = (what: string, node: ts.Node): void => { const s = steps.at(-1); if (s?.what !== what || s.node !== node) steps.push({ what, node }); };
  // (what the library's iterators give holds the value under a name that nobody has written)
  const own = (of: number): boolean => { const a = proof.cert.vals[of]!; return a[0] === "obj" && l.library.has(proof.madeAt(a[1]).f); };
  let asked: ts.Node | undefined;
  for (const o of [origin, ...proof.back(origin.from, v)]) {
    const is = proof.is(o.from);
    // (what a class of the library's does is told of where it was called, and what has been put together of where it was
    //  asked for)
    // (nor of what the library has once for the whole program)
    if (!l.library.has(o.f) && !ts.isSourceFile(l.at[o.f]![o.n]!)) node = l.at[o.f]![o.n]!;
    if (asked) { node = asked; asked = undefined; }
    if (is && "all" in is) { asked = node; continue; }
    if (o.from === 0) {
      step("made", node);
      const i = l.program.fns[o.f]!.code[o.n]!;
      if (proof.cert.vals[v]![0] === "undef" && (i[0] === "elem" || i[0] === "spread")) steps.at(-1)!.through = i[2];
    }
    else if (!is) continue;
    else if ("by" in is) step(is.by === "throw" ? "caught" : is.by === "prototype" ? "inherited from" : "an accessor", node);
    else if ("place" in is) { const q = l.places[is.place]!; if (q.kind !== "value") step(q.kind === "claim" ? `claimed by \`${q.name}\`` : q.kind === "given" ? `given by \`${q.name}\`` : q.kind === "nonnull" ? `asserted by \`${q.name}\`` : q.kind === "result" ? "returned" : q.kind === "receiver" ? `the object of \`${q.name}\`` : `\`${q.name}\``, q.node); }
    else if ("elem" in is) step("an element", node);
    else if (is.key === KEYS || is.key === VALUES) step(is.key === KEYS ? "a key" : "a value", node);
    else if (is.key === RETURNED) step("returned by the generator", node);
    else if (is.key === SENT || is.key === PASSED) step(is.key === SENT ? "handed to the generator" : "passed on by `yield*`", node);
    else if (!l.library.has(o.f) && !own(is.field)) step(kept(is.key), node);
  }
  return steps.reverse();
}

const kinds = new WeakMap<Proof["cert"], Map<string, string[] | undefined>>();
/** Which kinds of array of numbers it can be, or undefined where nobody knows. */
export function numbersOf(v: AVal, { cert }: Proof): string[] | undefined {
  let all = kinds.get(cert);
  if (!all) {
    kinds.set(cert, all = new Map());
    for (const [h, k, s] of cert.field) if (k === OF) { const those = cert.sets[s]!.map((i) => cert.vals[i]!); all.set(String(cert.vals[h]!), those.every((w) => w[0] === "const") ? those.map((w) => String(w[2])) : undefined); }
  }
  return all.get(String(v));
}
export function describe(v: AVal, l: Lowered, proof: Proof): string {
  switch (v[0]) {
    case "undef": return "undefined";
    case "null": return "null";
    case "const": return v[1] === "str" ? JSON.stringify(v[2]) : v[1] === "big" ? `${v[2]}n` : v[2];
    case "prim": return { num: "a number", str: "a string", bool: "a boolean", big: "a bigint", sym: "a symbol" }[v[1]];
    case "fn": return `the function ${l.program.fns[v[1]]!.name}`;
    case "cls": return `the class ${l.program.classes[v[1]]!.name}`;
    case "proto": return `the prototype of ${l.program.classes[v[1]]!.name}`;
    case "inst": { const { name } = l.program.classes[v[1]]!; return name === EACH || name === HELPER ? "an iterator of the library's" : name === GENERATOR ? "what a generator function gives" : name === ASYNC_GENERATOR ? "what an async generator function gives" : name; }
    case "obj": case "arr": { const { f, n } = proof.madeAt(v[1]), i = l.program.fns[f]!.code[n]!; return i[0] === "fn" ? `the prototype of the function ${l.program.fns[i[2]]!.name}` : l.library.has(f) ? `an ${v[0] === "obj" ? "object" : "array"} that the library makes` : `the ${v[0] === "obj" ? "object" : "array"} made at ${position(l.at[f]![n]!)}`; }
    case "nums": { const of = numbersOf(v, proof); return of?.length ? of.map((k) => `${k.startsWith("I") ? "an" : "a"} ${k}`).join(" or ") : "an array of numbers of the library's"; }
    case "outside": return "something from outside the program";
    case "typed": return `an external ${shortTy(l.program, v[1], l.typeNames, l.copies)}`;
    case "shared": return "one of the library's own things";
  }
}
