// Tests for practical developer workflows: `check --sarif`, `eslint`, `dead`, and `guard`.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

function run(args: string[], input?: string): { status: number | null; stdout: string; stderr: string } {
  const p = spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8", input });
  return { status: p.status, stdout: p.stdout, stderr: p.stderr };
}

export function practicalTests(): string[] {
  const bad: string[] = [];
  const check = (cond: boolean, msg: string): void => { if (!cond) bad.push(msg); };
  const dir = mkdtempSync(join(tmpdir(), "touchstone-practical-"));
  try {
    // 1. SARIF 2.1.0 output with codeFlows and relatedLocations
    const sarifSrc = join(dir, "area.ts");
    writeFileSync(sarifSrc, [
      `class Shape { kind: string; constructor(k: string) { this.kind = k; } }`,
      `class Circle extends Shape { r = 1; constructor() { super("c"); } }`,
      `class Square extends Shape { s = 2; constructor() { super("s"); } }`,
      `function area(sh: Shape): number {`,
      `  const c = sh as Circle;`,
      `  return c.r * c.r;`,
      `}`,
      `console.log([new Circle(), new Square()].map(area));`,
    ].join("\n"));
    const sRes = run(["check", "--sarif", sarifSrc]);
    check(sRes.status === 1, `sarif exit status ${sRes.status}, expected 1: ${sRes.stderr}`);
    const sarif = JSON.parse(sRes.stdout) as {
      version: string;
      runs: { tool: { driver: { name: string; rules: { id: string }[] } }; results: { ruleId: string; level: string; codeFlows?: { threadFlows: { locations: unknown[] }[] }[]; relatedLocations?: unknown[] }[] }[];
    };
    check(sarif.version === "2.1.0", `sarif version ${sarif.version}`);
    check(sarif.runs[0]?.tool.driver.name === "touchstone", "sarif driver name");
    const openRes = sarif.runs[0]?.results.filter((x) => x.ruleId === "touchstone/open-goal") ?? [];
    check(openRes.length === 1, `sarif open-goal count ${openRes.length}, expected 1`);
    check((openRes[0]?.codeFlows?.[0]?.threadFlows[0]?.locations.length ?? 0) >= 2, "sarif codeFlows locations");
    check((openRes[0]?.relatedLocations?.length ?? 0) >= 1, "sarif relatedLocations");

    // 2. `touchstone dead` (human, --json, --sarif, --library)
    const deadSrc = join(dir, "dead.ts");
    writeFileSync(deadSrc, [
      `function liveHelper(x: number): number { return x + 1; }`,
      `function deadHelper(x: number): number { return x * 2; }`,
      `export function exportedApi(x: number): number { return x - 1; }`,
      `class Svc {`,
      `  live(n: number): number { return liveHelper(n); }`,
      `  dead(n: number): number { return deadHelper(n); }`,
      `}`,
      `const s = new Svc();`,
      `const cbs = [() => s.live(3)];`,
      `console.log(cbs[0]!());`,
    ].join("\n"));
    const d1 = run(["dead", "--json", deadSrc]);
    check(d1.status === 1, `dead exit ${d1.status}, expected 1`);
    const dj = JSON.parse(d1.stdout) as [{ format: string; status: string; deadFunctions: { name: string }[] }];
    check(dj[0]?.format === "touchstone dead 1", `dead format ${dj[0]?.format}`);
    const deadNames = (dj[0]?.deadFunctions ?? []).map((f) => f.name).sort();
    check(deadNames.includes("deadHelper") && deadNames.includes("Svc.dead") && deadNames.includes("exportedApi") && !deadNames.includes("liveHelper") && !deadNames.includes("Svc.live"),
      `dead names unexpected: ${JSON.stringify(deadNames)}`);

    // In --library mode, `exportedApi` is live because external callers can call it!
    const dLib = run(["dead", "--library", "--json", deadSrc]);
    check(dLib.status === 1, `dead --library exit ${dLib.status}, expected 1`);
    const djLib = JSON.parse(dLib.stdout) as [{ deadFunctions: { name: string }[] }];
    const libDeadNames = (djLib[0]?.deadFunctions ?? []).map((f) => f.name);
    check(!libDeadNames.includes("exportedApi") && libDeadNames.includes("deadHelper"), `dead --library names: ${JSON.stringify(libDeadNames)}`);

    const dSarif = run(["dead", "--sarif", deadSrc]);
    check(dSarif.status === 1, `dead --sarif exit ${dSarif.status}`);
    const ds = JSON.parse(dSarif.stdout) as { runs: { results: { ruleId: string }[] }[] };
    check((ds.runs[0]?.results.filter((r) => r.ruleId === "touchstone/dead-function").length ?? 0) === 3, "dead sarif count");

    // 3. `touchstone eslint` (suppress proved warnings, enrich unsafe ones, keep style rules, add missed bugs, fail-closed on cannot-tell)
    const eslintSrc = join(dir, "eslint_sample.ts");
    writeFileSync(eslintSrc, [
      `class Animal { n = 1; }`,
      `class Dog extends Animal { bark(): number { return 1; } }`,
      `class Cat extends Animal { purr(): number { return 2; } }`,
      `function adopt(xs: Animal[]): void { xs.push(new Cat()); }`,
      `function run(arr: number[], maybe: number | undefined): number {`,
      `  let total = 0;`,
      `  for (let i = 0; i < arr.length; i++) total += arr[i]!;`,
      `  total += maybe!;`,
      `  return total;`,
      `}`,
      `const dogs: Dog[] = [new Dog()];`,
      `adopt(dogs);`,
      `console.log(run([1, 2], Math.random() > 0.5 ? 3 : undefined), dogs[0]!.bark());`,
    ].join("\n"));
    const eslintReportJson = JSON.stringify([
      {
        filePath: eslintSrc,
        messages: [
          // Proved-safe non-null assertion (in-bounds loop index) -> MUST be suppressed
          { ruleId: "@typescript-eslint/no-non-null-assertion", severity: 2, message: "Forbidden non-null assertion.", line: 7, column: 49, endLine: 7, endColumn: 56 },
          // Genuinely unsafe non-null assertion (`maybe!`) -> MUST be confirmed + counterexample attached
          { ruleId: "@typescript-eslint/no-non-null-assertion", severity: 2, message: "Forbidden non-null assertion.", line: 8, column: 12, endLine: 8, endColumn: 18 },
          // Unrelated style rule -> MUST be kept untouched
          { ruleId: "prefer-const", severity: 1, message: "Use const.", line: 6, column: 7, endLine: 6, endColumn: 12 },
        ],
        errorCount: 2,
        warningCount: 1,
      },
    ]);
    // Test reading ESLint JSON from stdin (`-`)
    const eRes = run(["eslint", "--json", "-", eslintSrc], eslintReportJson);
    check(eRes.status === 1, `eslint exit ${eRes.status}, expected 1: ${eRes.stderr}`);
    const ej = JSON.parse(eRes.stdout) as {
      format: string;
      summary: { total: number; suppressed: number; confirmed: number; kept: number; added: number };
      confirmed: { counterexample: string }[];
      eslint: { messages: { ruleId: string; message: string }[] }[];
    };
    check(ej.format === "touchstone eslint 1", `eslint format ${ej.format}`);
    check(ej.summary.suppressed === 1, `eslint suppressed ${ej.summary.suppressed}, expected 1`);
    check(ej.summary.confirmed === 1, `eslint confirmed ${ej.summary.confirmed}, expected 1`);
    check(ej.summary.kept === 1, `eslint kept ${ej.summary.kept}, expected 1`);
    check(ej.summary.added >= 1, `eslint added ${ej.summary.added}, expected >= 1 (missed Cat in Dog[])`);
    check(ej.confirmed[0]?.counterexample.includes("undefined") === true, `eslint counterexample: ${ej.confirmed[0]?.counterexample}`);

    // Test --eslint-json pure ESLint format output
    const ePure = run(["eslint", "--eslint-json", "-", eslintSrc], eslintReportJson);
    check(ePure.status === 1, `eslint --eslint-json exit ${ePure.status}`);
    const ep = JSON.parse(ePure.stdout) as { messages: { ruleId: string }[] }[];
    check(Array.isArray(ep) && ep[0]!.messages.some((m) => m.ruleId === "touchstone/open-goal") && ep[0]!.messages.some((m) => m.ruleId === "prefer-const"), "eslint-json messages");

    // Fail-closed: if touchstone reports cannot tell (e.g. eval), NO ESLint warning may be suppressed.
    const evalSrc = join(dir, "eval_fail_closed.ts");
    writeFileSync(evalSrc, `const x: number[] = [1]; eval("0"); console.log(x[0]!);\n`);
    const evalEslint = JSON.stringify([{
      filePath: evalSrc,
      messages: [{ ruleId: "@typescript-eslint/no-non-null-assertion", severity: 2, message: "Forbidden non-null assertion.", line: 1, column: 49, endLine: 1, endColumn: 54 }],
      errorCount: 1,
      warningCount: 0,
    }]);
    const eFailClosed = run(["eslint", "--json", "-", evalSrc], evalEslint);
    check(eFailClosed.status === 3, `eslint fail-closed exit ${eFailClosed.status}, expected 3`);
    const efc = JSON.parse(eFailClosed.stdout) as { summary: { suppressed: number } };
    check(efc.summary.suppressed === 0, `eslint fail-closed suppressed ${efc.summary.suppressed}, expected 0`);

    // 4. `touchstone guard` (structural JSON, optional fields, arrays, tuples, unions, classes, non-null, leaving proved casts alone, Lean-kernel re-verified)
    const guardSrc = join(dir, "guard_sample.ts");
    const guardOut = join(dir, "guard_sample.guarded.ts");
    writeFileSync(guardSrc, [
      `interface Config {`,
      `  port: number;`,
      `  host: string;`,
      `  tags: string[];`,
      `  pair: [string, number];`,
      `  role: "admin" | "user";`,
      `  debug?: boolean;`,
      `}`,
      `class Box { v: number; constructor(v: number) { this.v = v; } }`,
      `function parseConfig(raw: string): Config {`,
      `  return JSON.parse(raw) as Config;`,
      `}`,
      `function safeCast(b: Box | string): number {`,
      `  if (b instanceof Box) return (b as Box).v;`,
      `  return b.length;`,
      `}`,
      `function unsafeNonNull(x: number | undefined): number {`,
      `  return x! + 1;`,
      `}`,
      `const cfg = parseConfig('{"port":8080,"host":"ok","tags":["a"],"pair":["k",9],"role":"admin"}');`,
      `let threw = false;`,
      `try { parseConfig('{"port":"bad"}'); } catch (e) { threw = e instanceof TypeError; }`,
      `let nnThrew = false;`,
      `try { unsafeNonNull(undefined); } catch (e) { nnThrew = e instanceof TypeError; }`,
      `console.log(cfg.port, cfg.pair[1], cfg.role, safeCast(new Box(5)), unsafeNonNull(4), threw, nnThrew);`,
    ].join("\n"));
    const gRes = run(["guard", "--json", `--write=${guardOut}`, guardSrc]);
    check(gRes.status === 0, `guard exit ${gRes.status}, expected 0: ${gRes.stdout} ${gRes.stderr}`);
    const gj = JSON.parse(gRes.stdout) as {
      format: string;
      guarded: { kind: string; asks: string }[];
      verification: { openBefore: number; openAfter: number; statusAfter: string; verified: boolean };
    };
    check(gj.format === "touchstone guard 1", `guard format ${gj.format}`);
    check(gj.guarded.length === 2, `guard count ${gj.guarded.length}, expected 2 (Config cast + x!, leaving proved Box cast alone)`);
    check(gj.verification.verified && gj.verification.openBefore > 0 && gj.verification.openAfter === 0 && gj.verification.statusAfter === "proved",
      `guard verification: ${JSON.stringify(gj.verification)}`);
    const written = readFileSync(guardOut, "utf8");
    check(written.includes("(b as Box).v"), "guard must leave proved cast untouched");
    const runOut = spawnSync(process.execPath, ["--no-warnings", guardOut], { encoding: "utf8" });
    check(runOut.status === 0 && runOut.stdout.trim() === "8080 9 admin 5 5 true true", `guarded runtime output: ${JSON.stringify(runOut.stdout)} ${runOut.stderr}`);

    // Re-check the written file independently with `touchstone check`
    const recheck = run(["check", guardOut]);
    check(recheck.status === 0, `independent recheck exit ${recheck.status}: ${recheck.stdout}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return bad;
}
