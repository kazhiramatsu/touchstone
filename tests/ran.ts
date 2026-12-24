// Does a report of mutator's say anything? It counts a run that is out of time as a fault that a test has seen, so a machine
// on which every run is out of time gives the best score of all.    node tests/ran.ts .mutator/report
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

interface Report { files: Record<string, { mutants: { status: string }[] }> }
/** What is wrong with the reports: none there, or more than a quarter of the runs out of time. */
export function ran(reports: Report[]): string | undefined {
  const all = reports.flatMap((r) => Object.values(r.files).flatMap((f) => f.mutants.map((m) => m.status)));
  const late = all.filter((s) => s === "Timeout").length, runs = late + all.filter((s) => s === "Killed" || s === "Survived" || s === "RuntimeError").length;
  if (!reports.length) return "there is no report";
  return late * 4 > runs ? `${late} of ${runs} runs were out of time: this says nothing of the tests` : undefined;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2]!, wrong = ran(globSync("**/mutation.json", { cwd: dir }).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Report));
  console.log(wrong ?? "few runs were out of time");
  process.exitCode = wrong ? 1 : 0;
}
