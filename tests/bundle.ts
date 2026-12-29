// Does a program of several modules do the same as one text, and is everything in it of the same type?
//
//     node tests/bundle.ts ENTRY|DIR...        (a folder stands for the programs `*/entry.ts` and `*/entry.tsx` in it)
//
// The joined text is what the checker reads instead of the modules: a name that went to another thing there would be a
// wrong answer that nothing else shows.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import ts from "typescript";
import { joinOf, type Joined } from "../src/bundle.ts";
import { load, modules, position } from "../src/check.ts";
import { typeText } from "../src/jsx.ts";
import { MODULES } from "../src/observe.ts";
import { javascript } from "../src/translations.ts";
import "./sparing.ts";

const dir = mkdtempSync(join(tmpdir(), "touchstone-bundle-"));
const run = (args: string[], cwd: string): { out: string; status: number | null; error: string } => { const p = spawnSync(process.execPath, ["--no-warnings", ...args], { encoding: "utf8", cwd, timeout: 30_000, maxBuffer: 1 << 28 }); return { out: p.stdout, status: p.status, error: p.stderr.split("\n").find((l) => /^(Uncaught )?\w*Error\b/.test(l)) ?? "" }; };

/** The expressions and declared names of a file, in the order of the text, but for what the joined text leaves out. */
function* nodesIn(n: ts.Node): Generator<ts.Node> {
  if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isImportEqualsDeclaration(n) || (ts.isExportAssignment(n) && ts.isIdentifier(n.expression))) return;
  if ((ts.isExpression(n) && !ts.isOmittedExpression(n)) || ((ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isPropertyDeclaration(n) || ts.isPropertySignature(n)) && ts.isIdentifier(n.name))) yield n;
  const all: ts.Node[] = [];
  ts.forEachChild(n, (c) => { all.push(c); });
  for (const c of all) yield* nodesIn(c);
}
/** What the text imports, by a statement or by a call. */
function* imported(n: ts.Node): Generator<string> {
  const from = ts.isImportDeclaration(n) ? n.moduleSpecifier : ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword ? n.arguments[0] : undefined;
  if (from && ts.isStringLiteralLike(from)) yield from.text;
  const all: ts.Node[] = [];
  ts.forEachChild(n, (c) => { all.push(c); });
  for (const c of all) yield* imported(c);
}
/** Where a type is another in the joined text than in the modules. */
function typesOf(entry: string, joined: Joined, source: ts.SourceFile, program: ts.Program): string[] {
  const before = modules(entry), a = before.program.getTypeChecker(), b = program.getTypeChecker(), wrong: string[] = [];
  const text = (c: ts.TypeChecker, n: ts.Node): string => typeText(c, n, joined.names);
  // (by where each stands in its module)
  const at = new Map<string, ts.Node>();
  for (const n of nodesIn(source)) { const s = joined.origin(n.getStart(source)), e = joined.origin(n.getEnd() - 1, true), k = `${s.file.fileName} ${s.pos} ${e.pos} ${n.kind}`; if (!at.has(k)) at.set(k, n); }
  let seen = 0;
  for (const f of joined.files) {
    const g = before.program.getSourceFile(f.fileName)!;
    for (const n of nodesIn(g)) {
      const m = at.get(`${g.fileName} ${n.getStart(g)} ${n.getEnd() - 1} ${n.kind}`);
      if (!m || (ts.isExportAssignment(n.parent) && ts.isLiteralExpression(n))) continue;      // (of `export default 1` TypeScript says `any`)
      // (`{...[1, 2]}` between two tags is what is spread into a call, and that TypeScript takes for a tuple)
      if (ts.isArrayLiteralExpression(n) && ts.isJsxExpression(n.parent) && n.parent.dotDotDotToken) continue;
      seen++;
      const x = text(a, n), y = text(b, m);
      if (x !== y && wrong.push(`${basename(g.fileName)}:${position(n)}  \`${n.getText(g).slice(0, 50).replace(/\s+/g, " ")}\` is ${x.slice(0, 120)}, and then ${y.slice(0, 120)}`) > 5) return wrong;
    }
  }
  if (!seen) wrong.push("nothing was compared");
  return wrong;
}

const entries = process.argv.slice(2).flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).sort().flatMap((d) => [join(p, d, "entry.ts"), join(p, d, "entry.tsx")]).filter(existsSync) : [p])).map((p) => resolve(p));
let bad = 0, same = 0, left = 0;
try {
  for (const entry of entries) {
    const name = `${basename(dirname(entry))}/${basename(entry)}`, fail = (what: string): void => { bad++; console.log(`FAIL  ${name}: ${what}`); };
    const { program, source } = load(entry), all = joinOf(source);
    if (!all) { console.log(`alone  ${name}`); continue; }
    const kept = source.statements.filter((s) => ts.isImportDeclaration(s) && /^\./.test((s.moduleSpecifier as ts.StringLiteral).text)).map((s) => s.getText(source));
    // (a program that is refused need not be one that means the same)
    if (readFileSync(entry, "utf8").startsWith("// no rule: ")) { left++; continue; }
    // (and nobody tells there what an element is that stands for no call, or a name of the text's own module)
    const bare = (p: string): string => p.replace(/\.[jt]sx?$/, ""), itself = [...imported(source)].some((m) => bare(resolve(dirname(entry), m)) === bare(entry));
    if (all.elements || itself) { left++; console.log(`left   ${name}: ${itself ? "an import of itself" : "an element that is no call"}`); continue; }
    const types = typesOf(entry, all, source, program);
    for (const t of types) fail(t);
    const a = run(["--import", MODULES, entry], dirname(entry));
    writeFileSync(join(dir, "joined.mjs"), javascript(source.text));
    const b = run([join(dir, "joined.mjs")], dirname(entry)), own = (t: string): string => t.replace(/[\w$]+/g, (w) => all.names.get(w) ?? w);
    const later = /\bimport\(|\bawait\b|\bnew Worker\b/.exec(source.text)?.[0];
    if (kept.length || later) { left++; console.log(`left   ${name}: ${kept.join(" ") || later}`); continue; }
    if (a.out !== own(b.out) || a.status !== b.status) { if (all.still.size && a.status === 0) console.log(`(with types alone from ${[...all.still].map((f) => basename(f.fileName)).join(", ")})`); fail(`the modules print ${JSON.stringify(a.out.slice(0, 200))} (${a.status} ${a.error}), and the text ${JSON.stringify(own(b.out).slice(0, 200))} (${b.status} ${b.error})`); } else if (!types.length) same++;
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${entries.length} programs: ${same} do the same as one text, ${left} with something that is left to the lowering, ${bad} failures`);
process.exitCode = bad ? 1 : 0;
