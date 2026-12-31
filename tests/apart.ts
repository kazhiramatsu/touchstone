// What `--library --apart` says of a module must not depend on what stands in the others: it takes from them what they are declared to
// be. So each module of the programs in tests/joined and tests/commands/apart is asked twice, once beside the others as they are and
// once beside what TypeScript writes as their declarations, and has to get the same answer.    node tests/apart.ts [NAME...]
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { isOwn, modules, single, type Result } from "../src/check.ts";
import { causes } from "../src/report.ts";

const here = dirname(fileURLToPath(import.meta.url)), wanted = process.argv.slice(2);
const entries = [...readdirSync(join(here, "joined"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(here, "joined", d.name, existsSync(join(here, "joined", d.name, "entry.tsx")) ? "entry.tsx" : "entry.ts")), ...["entry.ts", "boxes.ts"].map((f) => join(here, "commands/apart", f))]
  .filter((f) => !wanted.length || wanted.some((w) => f.includes(w)));

/** (Which modules it runs is no part of its declarations, and it matters whether they lie in a ring: what an enum is may then not be there yet.) */
const runs = (f: ts.SourceFile): string => f.statements.filter((s) => (ts.isImportDeclaration(s) && !s.importClause?.isTypeOnly) || (ts.isExportDeclaration(s) && s.moduleSpecifier && !s.isTypeOnly)).map((s) => `import ${((s as ts.ImportDeclaration).moduleSpecifier as ts.StringLiteral).getText(f)}; `).join("");
/** What each module is declared to be, by its file. */
export function declared(program: ts.Program, files: readonly string[]): Map<string, string> {
  const all = new Map<string, string>(), options = { ...program.getCompilerOptions(), noEmit: false, declaration: true, emitDeclarationOnly: true };
  const again = ts.createProgram({ rootNames: files, options });
  for (const f of again.getSourceFiles()) if (isOwn(again, f)) again.emit(f, (_, text) => void all.set(f.fileName, `${runs(f)}${text.replace(/\bdeclare (?=(const )?enum\b)/g, "")}`), undefined, true);
  return all;
}
/** The program in which all but this module are what they are declared to be. */
export function beside(program: ts.Program, file: string, texts: ReadonlyMap<string, string>): { program: ts.Program; source: ts.SourceFile } {
  const options = program.getCompilerOptions(), host = ts.createCompilerHost(options), read = host.getSourceFile.bind(host);
  host.getSourceFile = (f, v, e, fresh) => (f !== file && texts.has(f) ? ts.createSourceFile(f, texts.get(f)!, v) : read(f, v, e, fresh));
  const its = ts.createProgram({ rootNames: [file, ...program.getRootFileNames()], options, host });
  return { program: its, source: its.getSourceFile(file)! };
}
const said = (r: Result): string[] => r.status === "cannot tell" ? [r.status] : [r.status, ...r.goals.filter((g) => g.verdict !== "proved" && g.verdict !== "unreached").map((g) => {
  const n = g.place.node, { line, character } = n.getSourceFile().getLineAndCharacterOfPosition(n.getStart());
  return `${line + 1}:${character + 1} ${g.place.kind} ${g.verdict}`;
}), `${causes(r).length} causes`].sort();

let asked = 0, unlike = 0;
for (const entry of entries) {
  const { program } = modules(entry), files = program.getSourceFiles().filter((f) => isOwn(program, f)), texts = declared(program, files.map((f) => f.fileName));
  if (files.length < 2) continue;
  for (const f of files) {
    const one = beside(program, f.fileName, texts), [here_, there] = [said(single(program, f)), said(single(one.program, one.source))];
    asked++;
    const more = here_.filter((x) => !there.includes(x)), less = there.filter((x) => !here_.includes(x));
    if (more.length || less.length) { unlike++; console.log(`UNLIKE ${f.fileName.slice(here.length + 1)}\n${[...more.map((x) => `  beside the modules:      ${x}`), ...less.map((x) => `  beside the declarations: ${x}`)].slice(0, 12).join("\n")}`); }
  }
}
console.log(`${asked} modules, ${unlike} of them get another answer`);
process.exitCode = unlike ? 1 : 0;
