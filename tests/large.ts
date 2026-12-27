// How much of a large program is proved? tsc-ts is the compiler of TypeScript in TypeScript, of 180,000 lines.
//
//    node tests/large.ts DIR       (DIR holds https://github.com/kazhiramatsu/tsc-ts, as checks.yml has it)
//
// It says how many goals have which answer, and of which types those are that are proved in part. What it had to say of that version is
// written in large.json: with less that is proved, or more that is open, it fails.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { check, type GoalResult } from "../src/check.ts";
import { report } from "../src/report.ts";

const root = process.argv[2];
if (root === undefined) { console.error("node tests/large.ts DIR"); process.exit(2); }
// (its own main module begins threads, which are programs of their own: this one does without)
const entry = join(root, "packages/tsc-ts/src/main.single.ts");
writeFileSync(entry, `import { dirname } from 'node:path';
import { runServer } from './api/server.js';
import { markMemory, mark } from './compiler/timeline.js';
import { runTsc, watching } from './drivers/node-system.js';
import './drivers/lowering.js';

const isNode = (): boolean => /(^|[/\\\\])node(\\.exe)?$/.test(process.execPath);
const defaultLibraryPath = process.env.TSC_TS_LIB_DIR ?? dirname(isNode() ? (process.argv[1] ?? '.') : process.execPath);
const args = process.argv.slice(2);
const status = args[0] === '--api' ? runServer(args.slice(1), defaultLibraryPath) : runTsc(args, defaultLibraryPath);
if (status !== watching) {
  markMemory();
  mark('exit');
  process.exit(status);
}
`);

const begin = performance.now(), r = check(entry, Infinity, { tested: true });
console.log(`${Math.round((performance.now() - begin) / 1000)} s, ${Math.round(process.resourceUsage().maxRSS / 1024)} MB`);
if (r.status === "cannot tell") { console.log(report(entry, r)); process.exit(1); }

const VERDICTS: GoalResult["verdict"][] = ["proved", "in part", "open", "tested", "unreached"];
const counts = Object.fromEntries(VERDICTS.map((v) => [v, r.goals.filter((g) => g.verdict === v).length]));
const types = new Map<string, number>();
for (const { verdict, place } of r.goals) if (verdict === "in part") { const t = r.lowered.typeNames.get(place.goal!) ?? "?"; types.set(t, (types.get(t) ?? 0) + 1); }
console.log("proved in part, by type:");
for (const [t, n] of [...types].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`${String(n).padStart(7)}  ${t.slice(0, 100)}`);

const before = JSON.parse(readFileSync(new URL("large.json", import.meta.url), "utf8")) as Record<string, number>;
console.log(`${r.goals.length} goals`);
for (const v of VERDICTS) console.log(`${String(counts[v]).padStart(7)}  ${v}${before[v] === undefined ? "" : `  (${before[v]} before)`}`);
console.log(JSON.stringify(counts));
if (counts.proved! < (before.proved ?? 0) || counts.open! > (before.open ?? Infinity)) process.exit(1);
