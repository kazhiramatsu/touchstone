// Whether `calls` has every place from which a function is called: each program runs under Node, every function of it tells from V8's
// stack who has called it, and that place has to be in its list, as what it is.
//
//     node tests/called.ts [FILE...]      (without files: the programs of tests/, but for those that are refused)
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { SourceMap, type SourceMapPayload } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { calls, type Called } from "../src/calls.ts";
import { load, position } from "../src/check.ts";
import { held, type Held } from "./held.ts";
import { checkKept as checkSource } from "./kept.ts";
import { shared } from "./share.ts";

const F = ts.factory, TELL = "$entered$";
/** The program's JavaScript, in which each function says that it is entered, by its number. */
function told(source: ts.SourceFile, options: ts.CompilerOptions, numbers: ReadonlyMap<string, number>): { js: string; map: SourceMapPayload } {
  const says = (i: number): ts.Expression => F.createCallExpression(F.createIdentifier(TELL), undefined, [F.createNumericLiteral(i)]);
  const before: ts.TransformerFactory<ts.SourceFile> = (context) => (file) => {
    const visit = (n: ts.Node): ts.Node => {
      const v = ts.visitEachChild(n, visit, context), i = numbers.get(`${n.pos} ${n.end}`);
      if (i === undefined || !ts.isFunctionLike(n) || !(v as ts.FunctionLikeDeclaration).body) return v;
      const f = v as ts.FunctionLikeDeclaration, body = f.body!;
      if (ts.isArrowFunction(f) && !ts.isBlock(body)) return F.updateArrowFunction(f, f.modifiers, f.typeParameters, f.parameters, f.type, f.equalsGreaterThanToken, F.createParenthesizedExpression(F.createComma(says(i), body as ts.Expression)));
      // (the body of a generator runs later than its call)
      const more = f.asteriskToken && !f.parameters.some((p) => p.dotDotDotToken) ? [...f.parameters, F.createParameterDeclaration(undefined, undefined, "$", undefined, undefined, says(i))] : undefined;
      if (f.asteriskToken && !more) return v;
      const with_ = more ? body as ts.Block : F.updateBlock(body as ts.Block, [F.createExpressionStatement(says(i)), ...(body as ts.Block).statements]), ps = more ?? f.parameters;
      if (ts.isFunctionDeclaration(f)) return F.updateFunctionDeclaration(f, f.modifiers, f.asteriskToken, f.name, f.typeParameters, ps, f.type, with_);
      if (ts.isFunctionExpression(f)) return F.updateFunctionExpression(f, f.modifiers, f.asteriskToken, f.name, f.typeParameters, ps, f.type, with_);
      if (ts.isArrowFunction(f)) return F.updateArrowFunction(f, f.modifiers, f.typeParameters, ps, f.type, f.equalsGreaterThanToken, with_);
      if (ts.isMethodDeclaration(f)) return F.updateMethodDeclaration(f, f.modifiers, f.asteriskToken, f.name, f.questionToken, f.typeParameters, ps, f.type, with_);
      if (ts.isConstructorDeclaration(f)) return F.updateConstructorDeclaration(f, f.modifiers, ps, with_);
      if (ts.isGetAccessor(f)) return F.updateGetAccessorDeclaration(f, f.modifiers, f.name, ps, f.type, with_);
      return F.updateSetAccessorDeclaration(f as ts.SetAccessorDeclaration, f.modifiers, f.name, ps, with_);
    };
    return visit(file) as ts.SourceFile;
  };
  const { outputText, sourceMapText } = ts.transpileModule(source.text, { fileName: "m.ts", transformers: { before: [before] }, compilerOptions: { ...options, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false, noEmit: false, sourceMap: true,
    inlineSourceMap: false, declaration: false, declarationMap: false, composite: false, incremental: false, isolatedDeclarations: false, removeComments: false } });
  return { js: outputText, map: JSON.parse(sourceMapText!) as SourceMapPayload };
}

/** Runs before the program. What it tells of an entry is the first place of the program on the stack, and whether something else stands between. */
const WATCH = `import { writeFileSync } from "node:fs";
const E = Error, capture = E.captureStackTrace, seen = new Set(), counts = new Map(), put = Reflect.defineProperty, has = Reflect.getOwnPropertyDescriptor, out = process.argv[2], write = writeFileSync, join = Function.prototype.call.bind(Array.prototype.join), all = Array.from;
const add = seen.add.bind(seen), of = counts.get.bind(counts), count = counts.set.bind(counts), whole = JSON.stringify;
globalThis.${TELL} = (i) => {
  const c = of(i) ?? 0;
  if (c > 500) return;
  count(i, c + 1);
  const was = has(E, "prepareStackTrace"), limit = has(E, "stackTraceLimit"), o = {};
  put(E, "stackTraceLimit", { value: 30, configurable: true, writable: true });
  put(E, "prepareStackTrace", { value: (_, s) => s, configurable: true, writable: true });
  capture(o);
  const sites = o.stack;
  if (was) put(E, "prepareStackTrace", was); else delete E.prepareStackTrace;
  if (limit) put(E, "stackTraceLimit", limit);
  if (typeof sites !== "object") return;
  let on = "", between = "0";
  for (let k = 2; k < sites.length && !sites[k].isAsync(); k++) {
    if ((sites[k].getFileName() ?? "").endsWith("/m.mjs")) on += " " + sites[k].getLineNumber() + ":" + sites[k].getColumnNumber(); else if (!on) between = !sites[k].getFileName() && sites[k].getFunctionName() || (between === "0" ? "1" : between);
  }
  add(i + " " + between + on);
};
process.on("exit", () => { write(out, whole(all(seen))); });
`;

export interface Seen { functions: number; entered: number; wrong: string[]; untold?: string; elsewhere?: string[]; unnamed?: string[] }
export function wrongCalls(h: Held): Seen {
  const none = (untold: string): Seen => ({ functions: 0, entered: 0, wrong: [], untold });
  const { program, source } = load(h.modules ? new URL(h.name, import.meta.url).pathname : h.name.endsWith(".ts") ? h.name : `${h.kind}.ts`, h.text), r = checkSource(program, source, Infinity, {});
  if (r.status === "cannot tell") return none("no answer");
  const all = calls(r).functions, dir = mkdtempSync(join(tmpdir(), "called-")), { js, map } = told(source, program.getCompilerOptions(), new Map(all.map((c, i) => [`${c.node.pos} ${c.node.end}`, i])));
  writeFileSync(join(dir, "m.mjs"), js); writeFileSync(join(dir, "watch.mjs"), WATCH);
  spawnSync(process.execPath, ["--no-warnings", "--import", join(dir, "watch.mjs"), join(dir, "m.mjs"), join(dir, "seen.json")], { encoding: "utf8", timeout: 20000, maxBuffer: 1 << 26, cwd: dir });
  for (const f of all) if (r.proof.runs(r.lowered.fnOf.get(f.node)!) !== (f.calls.length > 0 || f.outside)) return { functions: all.length, entered: 0, wrong: [`\`${f.name}\` ${position(f.node)} is ${f.calls.length || f.outside ? "" : "not "}said to be called, and the certificate says otherwise`] };
  let seen: string[];
  try { seen = JSON.parse(readFileSync(join(dir, "seen.json"), "utf8")) as string[]; } catch { return none("does not end by itself"); }
  const places = new SourceMap(map), wrong: string[] = [], elsewhere: string[] = [], unnamed: string[] = [], starts = new Set(classes(source).map((c) => c.getStart(source))), entered = new Set<number>();
  for (const line of seen) {
    const [i, between = "0", ...on] = line.split(" "), f = all[Number(i)]!, is = `\`${f.name}\` ${position(f.node)}`;
    entered.add(Number(i));
    if (!f.calls.length && !f.outside) { wrong.push(`${is} is said never to be called, and is`); continue; }
    // (what the engine runs by itself, after an `await` or at the end of a timer, stands under no place of the program)
    if (!on.length) { if (!f.outside && !f.calls.some((x) => x.how === "library")) wrong.push(`${is} is called by the engine, which is not told`); continue; }
    const all_ = on.map((s) => { const [l, c] = s.split(":").map(Number), at = places.findEntry(l! - 1, c! - 1) as { originalLine?: number; originalColumn?: number }; return at.originalLine === undefined ? undefined : source.getPositionOfLineAndCharacter(at.originalLine, at.originalColumn!); });
    // (a class without a constructor of its own has one all the same, at the class)
    const pos = all_.find((p) => p === undefined || !starts.has(p));
    if (pos === undefined) continue;
    const node = callAt(source, pos);
    // (where something is stored V8 means the `=`)
    const same = ({ at, how }: Called["calls"][number]): boolean => { const by = how === "set" ? storing(at) : at;
      return node && how !== "get" && how !== "set" && how !== "library" ? at.pos === node.pos && at.end === node.end : by.getStart(source) <= pos && pos < by.getEnd(); };
    if (between.length > 1 && !f.calls.some((x) => same(x) && x.by !== undefined)) unnamed.push(between);
    if (!f.calls.some((x) => same(x) && (between === "0" || (x.how === "library" && (x.by === undefined || between === "1" || x.by.split(/[. ]/).at(-1) === between))))) {
      // (what has been handed to the library is called from then on: a trap, a listener)
      const from = f.calls.filter((x) => x.how === "library");
      if (from.length) { for (const x of from) elsewhere.push(x.by ?? "?"); continue; }

      const { line, character } = source.getLineAndCharacterOfPosition(pos), had = f.calls.filter(same).map((x) => x.by ?? x.how).join(", ");
      if (!f.outside) wrong.push(`${is} is called ${between !== "0" ? `by ${between === "1" ? "the library" : between} ` : ""}at ${line + 1}:${character + 1}${node ? ` (${node.getText(source).slice(0, 40)})` : ""}, which ${had ? `is told as ${had}` : "is not told"}`);
    }
  }
  return { functions: all.length, entered: entered.size, wrong, elsewhere, unnamed };
}
const classes = (source: ts.SourceFile): ts.ClassLikeDeclaration[] => { const all: ts.ClassLikeDeclaration[] = [], visit = (n: ts.Node): void => { if (ts.isClassLike(n) && !n.members.some(ts.isConstructorDeclaration)) all.push(n); ts.forEachChild(n, visit); }; visit(source); return all; };
/** The expression that stores something there. */
function storing(at: ts.Node): ts.Node {
  let n = at;
  while (ts.isParenthesizedExpression(n.parent) || ts.isAsExpression(n.parent) || ts.isNonNullExpression(n.parent) || ts.isSatisfiesExpression(n.parent)) n = n.parent;
  return ts.isExpression(n) && ts.isExpression(n.parent) ? n.parent : n;
}
/** The call that V8 means by the place: the innermost of which it is in what is called, or right behind it, where that is itself a call or a function. */
function callAt(source: ts.SourceFile, pos: number): ts.Node | undefined {
  let best: ts.Node | undefined;
  const visit = (n: ts.Node): void => {
    if (pos < n.getStart(source) || pos >= n.getEnd()) return;
    if ((ts.isCallExpression(n) && pos < n.arguments.pos) || (ts.isTaggedTemplateExpression(n) && pos <= n.template.getStart(source)) || (ts.isNewExpression(n) && pos === n.getStart(source))) best = n;
    ts.forEachChild(n, visit);
  };
  visit(source);
  return best;
}

if (process.argv[1]?.endsWith("/called.ts")) {
  const given = process.argv.slice(2), all = given.length ? given.map((f): Held => ({ kind: "rules", name: f, text: readFileSync(f, "utf8") })) : held("rules", "open", "closed", "joined", "library", "forms");
  let functions = 0, entered = 0, wrong = 0, ran = 0;
  const untold = new Map<string, number>(), elsewhere = new Map<string, string[]>(), unnamed = new Map<string, number>();
  await shared(all.length, (k) => {
    try { return { name: all[k]!.name, ...wrongCalls(all[k]!) }; } catch (e) { return { name: all[k]!.name, functions: 0, entered: 0, wrong: [(e as Error).message] }; }
  }, (s: Seen & { name: string }) => {
    if (s.untold !== undefined) untold.set(s.untold, (untold.get(s.untold) ?? 0) + 1); else ran++;
    functions += s.functions; entered += s.entered; wrong += s.wrong.length;
    for (const by of s.unnamed ?? []) unnamed.set(by, (unnamed.get(by) ?? 0) + 1);
    for (const by of s.elsewhere ?? []) elsewhere.set(by, [...new Set([...elsewhere.get(by) ?? [], s.name])]);
    for (const w of s.wrong) console.log(`${s.name}: ${w}`);
  });
  console.log(`${ran} of ${all.length} programs, ${functions} functions, ${entered} entered, ${wrong} wrong answers${untold.size ? `; not run: ${[...untold].map(([k, n]) => `${n} ${k}`).join(", ")}` : ""}`);
  if (unnamed.size) console.log(`the library's function is not named: ${[...unnamed].sort((a, b) => b[1] - a[1]).map(([by, n]) => `${n} ${by}`).join(", ")}`);
  if (elsewhere.size) console.log(`called somewhere else than where the library got them: ${[...elsewhere].map(([by, of]) => `${by} (${of.slice(0, 3).join(", ")}${of.length > 3 ? `, and ${of.length - 3} more` : ""})`).join("; ")}`);
  if (wrong) process.exitCode = 1;
}
