// Whoever calls a module hands its exports what their types ask for, and more often than not nothing goes wrong. This holds the
// answers of `premises --library` to that: each file's exports are called with random values of their types, what comes back is called
// and read again, and every function of the module tells what it is entered with. A function whose premise holds is entered with
// nothing that the types of its parameters do not allow, and one that is never called is not entered. And their own functions are handed
// what their types say, but where the answer says otherwise.
//
//     node tests/callers.ts [--seed=N] [--rounds=N] [--project=FILE] [--all] FILE...      (without files: the fixtures that are judged as libraries)
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { declared, joinOf } from "../src/bundle.ts";
import { checkSource, load, position } from "../src/check.ts";
import { nameOf } from "../src/calls.ts";
import { premises, type Premise } from "../src/premises.ts";
import { NUMBERS } from "../src/library.ts";

/** A type as the run knows it, by its number in the table. (`own`: it has members that only its class can give it. `any`: the function is one
 *  for any T, and nobody who does not know what it does can write another.) */
type Sig = { self?: number; params: number[]; rest?: number; least: number; ret: number; any: boolean; at: string[] };
type Said = ["any"] | ["never"] | ["prim", string] | ["lit", string | number | boolean] | ["big", string] | ["union", number[]] | ["inter", number[]] | ["arr", number] | ["tuple", number[], number | null, number] | ["lib", string, number[]]
  | { props: [name: string, optional: boolean, of: number, method: boolean, writable: boolean][]; index: number | null; sigs: Sig[]; makes: Sig[]; cls: string | null; own: boolean };

const LIB = new Set(["Map", "Set", "ReadonlyMap", "ReadonlySet", "Promise", "PromiseLike", "Date", "RegExp", "Error", "TypeError", "RangeError", "WeakMap", "WeakSet", "ArrayBuffer", "SharedArrayBuffer", "URL", "URLSearchParams", "Buffer", ...NUMBERS, "Iterable", "Iterator", "IterableIterator", "Generator", "Number", "String", "Boolean", "Symbol", "BigInt", "Function", "Object"]);
const F = ts.TypeFlags;
class Table {
  readonly all: Said[] = [["any"]];
  private readonly left: [number, ts.Type][] = [];
  private busy = false;
  private readonly known = new Map<ts.Type, number>();
  private readonly checker: ts.TypeChecker;
  private readonly program: ts.Program;
  private readonly source: ts.SourceFile;
  constructor(program: ts.Program, source: ts.SourceFile) { this.program = program; this.checker = program.getTypeChecker(); this.source = source; }
  of(t: ts.Type): number {
    let i = this.known.get(t);
    // (a type that is made of ever larger ones has no end)
    if (i === undefined && this.all.length > 3000) return 0;
    if (i === undefined) { this.known.set(t, (i = this.all.length)); this.all.push(["any"]); this.left.push([i, t]); }
    if (!this.busy) { this.busy = true; for (let l; (l = this.left.pop()); ) this.all[l[0]] = this.said(l[1]); this.busy = false; }
    return i;
  }
  private signature(s: ts.Signature): Sig {
    const ps = s.getParameters(), type = (p: ts.Symbol): ts.Type => this.checker.getTypeOfSymbolAtLocation(p, this.source), last = ps.at(-1), d = last?.valueDeclaration, rest = d && ts.isParameter(d) && d.dotDotDotToken ? last : undefined;
    const least = ps.findIndex((p) => { const d = p.valueDeclaration; return d && ts.isParameter(d) && (d.questionToken || d.initializer || d.dotDotDotToken); });
    const self = (s as unknown as { thisParameter?: ts.Symbol }).thisParameter;
    return { ...(self && { self: this.of(type(self)) }), params: ps.filter((p) => p !== rest).map((p) => this.of(type(p))), ...(rest && { rest: this.of(type(rest)) }), least: least < 0 ? ps.length : least, ret: this.of(s.getReturnType()), any: (s.getTypeParameters()?.length ?? 0) > 0,
      at: ps.filter((p) => p !== rest).map((p) => `${p.valueDeclaration ? position(p.valueDeclaration) : ""} ${p.name}`) };
  }
  private said(t: ts.Type): Said {
    if (t.flags & (F.Any | F.Unknown)) return ["any"];
    if (t.flags & F.Never) return ["never"];
    if (t.flags & (F.Undefined | F.Void)) return ["prim", "undefined"];
    if (t.flags & F.Null) return ["prim", "null"];
    if (t.isStringLiteral() || t.isNumberLiteral()) return ["lit", t.value];
    if (t.flags & F.BooleanLiteral) return ["lit", this.checker.typeToString(t) === "true"];
    if (t.flags & F.BigIntLiteral) { const v = (t as ts.BigIntLiteralType).value; return ["big", `${v.negative ? "-" : ""}${v.base10Value}`]; }
    if (t.isUnion()) return ["union", t.types.map((u) => this.of(u))];
    for (const [f, p] of [[F.StringLike, "string"], [F.NumberLike, "number"], [F.BooleanLike, "boolean"], [F.BigIntLike, "bigint"], [F.ESSymbolLike, "symbol"], [F.NonPrimitive, "object"]] as const) if (t.flags & f) return ["prim", p];
    if (t.flags & (F.TypeParameter | F.IndexedAccess | F.Conditional | F.Substitution | F.Index)) { const c = this.checker.getBaseConstraintOfType(t); return !c || c === t ? ["any"] : ["inter", [this.of(c)]]; }
    if (t.isIntersection() && t.types.some((u) => !(u.flags & F.Object))) return ["inter", t.types.map((u) => this.of(u))];
    if (this.checker.isTupleType(t)) {
      const r = t as ts.TupleTypeReference, of = this.checker.getTypeArguments(r).map((u) => this.of(u)), k = r.target.elementFlags;
      return r.target.combinedFlags & ts.ElementFlags.Variadic ? ["any"] : ["tuple", of.filter((_, i) => !(k[i]! & ts.ElementFlags.Variable)), k.findIndex((f) => f & ts.ElementFlags.Rest) < 0 ? null : of[k.findIndex((f) => f & ts.ElementFlags.Rest)]!, r.target.minLength];
    }
    if (this.checker.isArrayType(t)) return ["arr", this.of(this.checker.getTypeArguments(t as ts.TypeReference)[0]!)];
    const s = t.getSymbol(), d = s?.declarations?.[0];
    if (s && d && (this.program.isSourceFileDefaultLibrary(d.getSourceFile()) || d.getSourceFile().fileName.includes("/@types/node/")) && !(s.flags & ts.SymbolFlags.TypeLiteral)) return LIB.has(s.name) ? ["lib", s.name, s.name === "Function" || s.name === "Object" ? [] : this.checker.getTypeArguments(t as ts.TypeReference).map((u) => this.of(u))] : ["any"];
    // (a `Record` or a `Pick` is what its members say)
    if (d && d.getSourceFile() !== this.source && !(s!.flags & ts.SymbolFlags.TypeLiteral && this.program.isSourceFileDefaultLibrary(d.getSourceFile()))) return ["any"];
    const cls = d && ts.isClassLike(d) && t.isClassOrInterface() || (d && ts.isClassLike(d) && (t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference) ? s! : undefined;
    const hidden = (p: ts.Symbol): boolean => String(p.escapedName).startsWith("__#") || (p.declarations ?? []).some((x) => ts.getCombinedModifierFlags(x) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
    const props = this.checker.getPropertiesOfType(t), open = props.filter((p) => !hidden(p) && !p.name.startsWith("__@") && p.name !== "prototype");
    const index = this.checker.getIndexInfoOfType(t, ts.IndexKind.String) ?? this.checker.getIndexInfoOfType(t, ts.IndexKind.Number);
    return {
      props: open.map((p) => { const u = this.checker.getTypeOfSymbolAtLocation(p, this.source); return [p.name, (p.flags & ts.SymbolFlags.Optional) !== 0, this.of(u), (p.flags & ts.SymbolFlags.Method) !== 0, !(p.declarations ?? []).some((x) => ts.getCombinedModifierFlags(x) & ts.ModifierFlags.Readonly || ts.isGetAccessor(x)) && (p.flags & ts.SymbolFlags.Property) !== 0]; }),
      index: index ? this.of(index.type) : null, sigs: t.getCallSignatures().map((g) => this.signature(g)), makes: t.getConstructSignatures().map((g) => this.signature(g)),
      cls: cls ? cls.name : null, own: open.length !== props.filter((p) => p.name !== "prototype").length,
    };
  }
}

/** The module, with each function telling what it is entered with; and the functions. */
function told(program: ts.Program, source: ts.SourceFile, table: Table): { js: string; fns: { at: string; name: string; takes: [string, number][] }[] } {
  const checker = program.getTypeChecker(), fns: { at: string; name: string; takes: [string, number][] }[] = [], put: [number, string][] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isFunctionLike(n) && (n as ts.FunctionLikeDeclaration).body) {
      const f = n as ts.FunctionLikeDeclaration, id = fns.length, by = nameOf(n, ts.isConstructorDeclaration(n) ? "constructor" : "(function)"), takes = f.parameters.filter((p) => ts.isIdentifier(p.name));
      fns.push({ at: position(by.at), name: by.name, takes: takes.map((p) => [(p.name as ts.Identifier).text, table.of(checker.getTypeAtLocation(p.name))]) });
      const say = `$E(${id}, () => [${takes.map((p) => (p.name as ts.Identifier).text).join(", ")}])`, body = f.body!;
      if (ts.isBlock(body)) put.push([body.getStart(source) + 1, `${say};`]); else put.push([body.getStart(source), `(${say}, (`], [body.getEnd(), "))"]);
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  let text = source.text;
  for (const [at, s] of put.map((p, i) => [...p, i] as const).sort((a, b) => b[0] - a[0] || b[2] - a[2])) text = text.slice(0, at) + s + text.slice(at);
  return { js: ts.transpileModule(text, { fileName: source.fileName, compilerOptions: { ...program.getCompilerOptions(), target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false, noEmit: false, sourceMap: false, declaration: false } }).outputText, fns };
}

const RUN = fileURLToPath(new URL("callers.run.mjs", import.meta.url));
export interface Called { functions: number; entered: number; wrong: string[]; untold?: string }
/** The names that the text reads something by, or asks for by an `in`. */
function lookedFor(source: ts.SourceFile): string[] {
  const all = new Set<string>(), see = (n: ts.Node): void => {
    if (ts.isPropertyAccessExpression(n) && ts.isTypeOfExpression(n.parent)) all.add(n.name.text);
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.InKeyword && ts.isStringLiteralLike(n.left)) all.add(n.left.text);
    if (ts.isCallExpression(n) && n.expression.getText(source) === "Array.isArray" && ts.isPropertyAccessExpression(n.arguments[0]!)) all.add(n.arguments[0].name.text);
    ts.forEachChild(n, see);
  };
  see(source);
  return [...all].filter((k) => k !== "constructor" && !k.startsWith("#"));
}
/** What is wrong with the answer for the file. */
export function wrongCalled(path: string, seed = 1, rounds = 200, tsconfig?: string): Called {
  const none = (untold: string): Called => ({ functions: 0, entered: 0, wrong: [], untold });
  const { program, source } = load(path, undefined, tsconfig ? { tsconfig } : undefined), result = checkSource(program, source, Infinity, { library: true });
  if (result.status === "cannot tell") return none("no answer");
  const all = new Map<string, Premise>(premises(result).map((p) => [`${p.at} ${p.name}`, p])), table = new Table(program, source), { js, fns } = told(program, source, table), checker = program.getTypeChecker(), of = checker.getSymbolAtLocation(source);
  const gives = !of ? [] : checker.getExportsOfModule(of).filter((s) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s).flags & ts.SymbolFlags.Value).map((s): [string, number] => [s.name, table.of(checker.getTypeOfSymbolAtLocation(s, source))]);
  // (what several modules have become exports nothing itself)
  const handed = joinOf(source)?.exported ?? new Set<string>(), more = new Set<string>();
  for (const n of source.statements.flatMap((s) => declared(s))) if (handed.has(n.text) && !more.has(n.text)) { const s = checker.getSymbolAtLocation(n); if (s && s.flags & ts.SymbolFlags.Value) { more.add(n.text); gives.push([n.text, table.of(checker.getTypeOfSymbolAtLocation(s, source))]); } }
  if (!gives.length) return none("exports nothing that is a value");
  const dir = mkdtempSync(join(tmpdir(), "callers-"));
  writeFileSync(join(dir, "m.mjs"), more.size ? `${js}\nexport { ${[...more].join(", ")} };\n` : js); writeFileSync(join(dir, "t.json"), JSON.stringify({ types: table.all, fns, gives, names: lookedFor(source), seed, rounds }));
  const ran = spawnSync(process.execPath, ["--no-warnings", RUN, dir], { encoding: "utf8", timeout: 20000, maxBuffer: 1 << 26 }), said = ran.stdout.split("\n").findLast((l) => l.startsWith("told ")) ;
  if (!said) return none(`does not run: ${(ran.stderr || ran.stdout).split("\n").find((l) => /Error/.test(l)) ?? ran.signal ?? ran.status}`);
  const { entered, bad, amid } = JSON.parse(said.slice(5)) as { entered: number[]; bad: [number, string, string][]; amid: [string, string][] }, wrong: string[] = [];
  const verdict = (f: number): string | undefined => all.get(`${fns[f]!.at} ${fns[f]!.name}`)?.verdict ?? [...all.values()].find((p) => p.at === fns[f]!.at)?.verdict;
  for (const f of entered) if (verdict(f) === "unreached") wrong.push(`${fns[f]!.name} ${fns[f]!.at} is said never to be called, and is`);
  for (const [f, p, what] of bad) if (verdict(f) === "holds") wrong.push(`the premise of ${fns[f]!.name} ${fns[f]!.at} is said to hold, and ${p} is ${what}`);
  // (and their functions are handed what their types say. What is in a map that one is handed is asked where they take it out. One that has been given back
  //  as another type, which is open, they call by that)
  const within = (n: ts.Node, at: string): boolean => { const [l = 0, c = 0] = at.split(" ")[0]!.split(":").map(Number); if (!l || !c) return false; const p = source.getPositionOfLineAndCharacter(l - 1, c - 1); return n.getStart(source) <= p && p < n.end; };
  for (const [at, what] of amid) if (!result.goals.some((g) => g.verdict === "open" && ts.isFunctionLike(g.place.node) && within(g.place.node, at)) && !/^(\S+ )*?\.(get|values) /.test(what) && !result.goals.some((g) => (g.verdict === "open" || g.verdict === "in part") && `${position(g.place.node)} ${g.place.name}` === at)) wrong.push(`${at} of theirs is said to be handed what its type says, and is handed ${what}`);
  return { functions: fns.length, entered: entered.length, wrong };
}

if (process.argv[1]?.endsWith("/callers.ts")) {
  const args = process.argv.slice(2), number = (name: string, or: number): number => Number(args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? or), given = args.filter((a) => !a.startsWith("--"));
  const here = fileURLToPath(new URL("rules/", import.meta.url)), files = given.length ? given : readdirSync(here).sort().map((f) => here + f).filter((f) => /^\/\/ as a library/m.test(readFileSync(f, "utf8")));
  let functions = 0, entered = 0, wrong = 0, ran = 0;
  const untold = new Map<string, number>();
  for (const f of files) {
    let c: Called;
    try { c = wrongCalled(f, number("seed", 1), number("rounds", 200), args.find((a) => a.startsWith("--project="))?.slice(10)); } catch (e) { c = { functions: 0, entered: 0, wrong: [`${(e as Error).message}`] }; }
    if (c.untold !== undefined) { const k = c.untold.slice(0, 60); untold.set(k, (untold.get(k) ?? 0) + 1); if (args.includes("--all")) console.log(`${f}: ${c.untold}`); } else ran++;
    functions += c.functions; entered += c.entered; wrong += c.wrong.length;
    for (const w of c.wrong) console.log(`${f}: ${w}`);
  }
  console.log(`${ran} of ${files.length} files, ${functions} functions, ${entered} entered, ${wrong} wrong answers${untold.size ? `; not run: ${[...untold].map(([k, n]) => `${n} ${k}`).join(", ")}` : ""}`);
  if (wrong) process.exitCode = 1;
}
