#!/usr/bin/env node
// touchstone: can anything else stand where the program's types name a class?
import { existsSync, statSync } from "node:fs";
import { resolve, relative } from "node:path";
import { check, describe, load, position, type Result } from "./check.ts";
import { observe, type Observation } from "./observe.ts";
import { asked, json, report } from "./report.ts";
import { show } from "./show.ts";
import { lower } from "./lower.ts";

const USAGE = `touchstone check FILE...     what each place that is typed with a class can hold
  --observe                  also run the program under Node and compare
  --json                     the same as JSON: a list with an entry for each file
touchstone info FILE:L:C     what can stand at the expression or the declaration there
touchstone ir FILE           the program as the checker sees it

FILE is TypeScript (.ts, .mts, .tsx), and is taken as an ES module.
Exit status: 0 no goal is open, 1 a goal is open, 2 called wrongly, 3 cannot tell, or the comparison found a fault.`;

/** Why the file is none that can be checked. (A `.cts` file is another kind of module, where a plain call's `this` is the
 *  global object.) */
const unfit = (f: string): string | undefined => (!existsSync(f) ? "no such file" : !statSync(f).isFile() ? "not a file"
  : !/\.(ts|mts|tsx)$/.test(f) || /\.d\.\w+$/.test(f) ? "not a module in TypeScript (.ts, .mts, .tsx)" : undefined);

function info(where: string): number {
  const m = /^(.*):(\d+):(\d+)$/.exec(where);
  if (!m) return usage();
  const path = m[1]!, why = unfit(path);
  if (why) return wrong(`${path}: ${why}`);
  const r = check(resolve(path));
  const starts = r.file.getLineStarts(), line = Number(m[2]) - 1, at = (starts[line] ?? NaN) + Number(m[3]) - 1;
  if (!(line >= 0 && at >= starts[line]! && at < (starts[line + 1] ?? r.file.end + 1))) return wrong(`${where}: the file has no such place`);
  const { lowered: l, proof } = r;
  // the smallest expression or named place that covers the position
  const all = [...[...l.valueOf].flatMap(([n, qs]) => qs.map((q) => ({ n, q }))), ...l.places.flatMap((p, q) => (p.kind === "value" ? [] : [{ n: p.node, q }]))]
    .filter(({ n }) => n.getStart(r.file) <= at && at < n.getEnd());
  const best = all.sort((a, b) => (a.n.getWidth(r.file) - b.n.getWidth(r.file)) || (l.places[a.q]!.kind === "value" ? 1 : -1))[0];
  const refused = r.status === "cannot tell";
  if (!best) console.log("no expression and no typed place there");
  else {
    const p = l.places[best.q]!;
    console.log(`${position(best.n)}  ${p.kind === "value" ? `\`${best.n.getText(r.file).split("\n")[0]}\`` : `${p.kind} \`${p.name}\``}${p.goal ? `, which has to be ${asked(r, p.goal)}` : ""}`);
    const told = new Set(all.filter((x) => x.n === best.n && l.places[x.q]!.kind === p.kind).flatMap((x) => proof.at(x.q).map(({ value, origin }) => `  ${describe(value, l)}, by ${position(l.at[origin.f]![origin.n]!)}`)));
    for (const t of told) console.log(t);
    if (told.size === 0 && !refused) console.log("  nothing: it is never reached");
  }
  // (a list that may lack something is no answer, and has to say so)
  if (refused) console.log(`there may be more: the program is not understood as a whole\n${report(path, r)}`);
  return refused ? 3 : 0;
}

/** What the run under Node showed. */
function told(r: Result, o: Observation): void {
  if (o.failed) { console.log(`  under Node: ${o.failed}`); return; }
  console.log(`  under Node: ${o.values} values seen, ${o.misses.length === 0 ? "all of them expected" : `${o.misses.length} not expected${r.status === "cannot tell" ? " (as it says, it cannot tell)" : ": a fault of touchstone"}`}`);
  if (o.ended) console.log(`    it ended early: ${o.ended}`);
  if (o.changed) console.log("    with its values recorded the program did something else: the comparison says nothing");
  if (o.otherwise) console.log("    in Node's own translation it does something else than in TypeScript's, which is the one that is checked");
  if (r.status !== "cannot tell") for (const x of o.misses.slice(0, 10)) console.log(`    ${x.at}  ${x.where} was ${x.seen}`);
}

/** Why there is no answer. */
const stopped = (e: unknown): string => (e instanceof RangeError ? `the program is nested too deeply for it (${e.message})` : e instanceof Error ? e.message : String(e));
/** The exit status for the file, with what it prints or what it adds to `out`. */
function checked(f: string, flags: Set<string>, out: unknown[]): number {
  const path = resolve(f);
  try {
    const r = check(path), o = flags.has("--observe") ? observe(r) : undefined;
    if (flags.has("--json")) out.push({ ...json(path, r), ...(o && { underNode: { values: o.values, unexpected: o.misses.map(({ at, where, seen }) => ({ at, where, seen })), failed: o.failed, ended: o.ended, changed: o.changed, otherwise: o.otherwise } }) });
    else { console.log(report(relative(process.cwd(), path), r)); if (o) told(r, o); }
    return r.status === "cannot tell" || o?.misses.length ? 3 : r.status === "open" ? 1 : 0;
  } catch (e) {
    const why = stopped(e);
    if (flags.has("--json")) out.push({ file: path, status: "cannot tell", fault: why, gaps: [], goals: [] });
    else console.log(`${relative(process.cwd(), path)}: cannot tell\n  a fault of touchstone: ${why}`);
    return 3;
  }
}

function wrong(what: string): number { console.error(`touchstone: ${what}`); return 2; }
function usage(): number { console.error(USAGE); return 2; }

function main(args: string[]): number {
  const [command, ...rest] = args;
  const flags = new Set(rest.filter((a) => a.startsWith("--"))), files = rest.filter((a) => !a.startsWith("--"));
  if (files.length === 0 || [...flags].some((f) => command !== "check" || (f !== "--observe" && f !== "--json"))) return usage();
  if (command === "info") return files.length === 1 ? info(files[0]!) : usage();
  if (command !== "check" && (command !== "ir" || files.length > 1)) return usage();
  for (const f of files) { const why = unfit(f); if (why) return wrong(`${f}: ${why}`); }
  if (command === "ir") { const { program, source } = load(resolve(files[0]!)); console.log(show(lower(program, source))); return 0; }
  const out: unknown[] = [];
  const status = Math.max(...files.map((f) => checked(f, flags, out)));
  if (flags.has("--json")) console.log(JSON.stringify(out, null, 1));
  return status;
}

// (no answer is not the answer that a goal is open, which is what Node's own exit status after an error would say)
try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(`touchstone: no answer: ${stopped(e)}`); process.exitCode = 3; }
