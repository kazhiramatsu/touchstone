#!/usr/bin/env node
// touchstone: can anything else stand where the program's types name a class?
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve, relative } from "node:path";
import { joinOf } from "./bundle.ts";
import ts from "typescript";
import { check, describe, load, position, singly, type LoadOptions, type Result } from "./check.ts";
import { keep, undone, worse, type Kept, type Undone } from "./confirm.ts";
import { observe, type Observation } from "./observe.ts";
import { calls } from "./calls.ts";
import { DEAD, DEAD_RULES, deadAudit, deadOf, deadReport, deadSarifResults } from "./dead.ts";
import { eslintOf, eslintReport, eslintSarif, filterEslint, type EslintFileResult } from "./eslint.ts";
import type { Look } from "./frame.ts";
import { buildGuards, GUARD, guardReport, verifyGuarded } from "./guard.ts";
import { premises } from "./premises.ts";
import { asked, CALLS, callsOf, callsReport, checkOf, premisesOf, premisesReport, report, single, singles, type Single } from "./report.ts";
import { CHECK_RULES, checkSarifResults, sarifLog, type SarifResult } from "./sarif.ts";
import { show } from "./show.ts";
import { lower, type Meant } from "./lower.ts";
import { withTests } from "./write.ts";

const USAGE = `touchstone check FILE...     what each typed place in the program can hold
  --library                  assume exported functions, classes, and APIs are called externally with typed arguments
  --apart                    with --library: each module of the program that begins with the file by itself, with what it has from the others taken for what
                             that is declared to be
  --classes                  ask only which class it is of what is typed by classes: undefined and null go through as any of
                             them, and nothing else is asked for
  --first                    what is plainly none of what a type allows goes no further than the place that says so: names the places at
                             one of which the first wrong value of a run stands, and nothing of what comes of it
  --project=PATH             use a specific tsconfig.json (default: auto-discover when FILE is included)
  --observe                  also run the program under Node and compare
  --json                     the same as JSON: a list with an entry for each file
  --sarif                    output SARIF 2.1.0 (for GitHub Code Scanning and VS Code, with dataflow codeFlows)
  --pretty                   show the places in the text of the program, underlined: what is done by itself where the answer goes to a terminal
  --plain                    a line for each place, as line and column: what is done by itself everywhere else
  --tested-casts             for a program that tests its casts: \`x as A\` throws what is no A, a generic function throws where it
                             gives one for its T, and \`x!\` throws undefined and null. It says which of them have to be tested
  --may-throw                \`x!.k\` throws where x is undefined or null, as JavaScript does by itself: says where that can be, and counts it
                             as no open goal (--tested-casts does so too)
  --write=OUT                with --tested-casts: writes the program, as one file, with those tests in it
touchstone guard FILE        generate minimal runtime boundary validators for open casts (primitives, literals, classes, arrays, tuples,
                             structural objects, unions) and re-verify through the Lean kernel (--write=OUT, --library, --project=PATH, --json)
touchstone eslint REPORT ENTRY
                             filter ESLint JSON output (file or \`-\` for stdin) using Lean-verified proofs: suppress proved-safe
                             @typescript-eslint warnings, attach counterexamples to unsafe ones, and report soundness bugs ESLint missed
                             (--library, --project=PATH, --classes, --may-throw, --json, --eslint-json, --sarif)
touchstone dead FILE...      Lean-verified dead-code audit: unreachable functions/methods (across callbacks & dynamic calls) and
                             unreachable typed places in live code (--library, --project=PATH, --json, --sarif)
touchstone premises FILE...  for each function: does every call hand over what the types of its parameters say, and if not, which do not.
                             This is what a proof about the function takes for granted (--library, --project=PATH, --json)
touchstone calls FILE...     for each function: from where it can be called, by whichever name and through whichever callback, and whether code
                             from outside can call it (--library, --project=PATH, --json: with the files' digests, and places in bytes)
touchstone info FILE:L:C     what can stand at the expression or the declaration there
  in ENTRY                   in the program that begins with that file, of which FILE is a module
touchstone ir FILE           the program as the checker sees it

FILE is TypeScript (.ts, .mts, .tsx), and is taken as an ES module.
Exit status: 0 all is proved / clean, 1 open goal / dead code / surviving error, 2 called wrongly, 3 cannot tell, or the comparison found a fault.`;

/** Why the file is none that can be checked. (A `.cts` file is another kind of module, where a plain call's `this` is the
 *  global object.) */
const unfit = (f: string): string | undefined => (!existsSync(f) ? "no such file" : !statSync(f).isFile() ? "not a file"
  : !/\.(ts|mts|tsx)$/.test(f) || /\.d\.\w+$/.test(f) ? "not a module in TypeScript (.ts, .mts, .tsx)" : undefined);

function info(where: string, entry?: string): number {
  const m = /^(.*):(\d+):(\d+)$/.exec(where);
  if (!m) return usage();
  const path = m[1]!, begin = entry ?? path, why = unfit(path) ?? unfit(begin);
  if (why) return wrong(`${unfit(path) ? path : begin}: ${why}`);
  const r = check(resolve(begin)), whole = joinOf(r.file);
  // (of several modules the place is one of the file that it names, and not of the text that they have become)
  const file = whole ? whole.files.find((f) => f.fileName === resolve(path)) : resolve(path) === resolve(begin) ? r.file : undefined;
  if (!file) return wrong(`${path}: no module of ${begin}`);
  const starts = file.getLineStarts(), line = Number(m[2]) - 1, there = (starts[line] ?? NaN) + Number(m[3]) - 1;
  const at = line >= 0 && there >= starts[line]! && there < (starts[line + 1] ?? file.text.length + 1) ? whole ? whole.position(file, there) : there : undefined;
  if (at === undefined) return wrong(`${where}: the file has no such place`);
  const { lowered: l, proof } = r;
  // the smallest expression or named place that covers the position
  const all = [...[...l.valueOf].map(([n, q]) => ({ n, q })), ...l.places.flatMap((p, q) => (p.kind === "value" ? [] : [{ n: p.node, q }]))]
    .filter(({ n }) => n !== r.file && n.getStart(r.file) <= at && at < n.getEnd());
  const best = all.sort((a, b) => (a.n.getWidth(r.file) - b.n.getWidth(r.file)) || (l.places[a.q]!.kind === "value" ? 1 : -1))[0];
  const refused = r.status === "cannot tell";
  if (!best) console.log("no expression and no typed place there");
  else {
    const p = l.places[best.q]!;
    console.log(`${position(best.n)}  ${p.kind === "value" ? `\`${best.n.getText(r.file).split("\n")[0]}\`` : `${p.kind} \`${p.name}\``}${p.goal ? `, which has to be ${asked(r, p.goal)}` : ""}`);
    const told = new Set(all.filter((x) => x.n === best.n && l.places[x.q]!.kind === p.kind).flatMap((x) => proof.at(x.q).map(({ value, origin }) => `  ${describe(value, l, proof)}, by ${position(l.at[origin.f]![origin.n]!)}`)));
    for (const t of told) console.log(t);
    if (told.size === 0 && !refused) console.log("  nothing: it is never reached");
  }
  // (a list that may lack something is no answer, and has to say so)
  if (refused) console.log(`there may be more: the program is not understood as a whole\n${report(path, r)}`);
  return refused ? 3 : 0;
}


/** Is it another program as one text? (One that did not do the same twice says nothing of it.) */
const apart = (r: Result, o: Observation): boolean => o.apart && !o.changed && r.status !== "cannot tell";
/** What the run under Node showed. */
function told(r: Result, o: Observation): void {
  if (o.failed) { console.log(`  under Node: ${o.failed}`); return; }
  console.log(`  under Node: ${o.values} values seen, ${o.misses.length === 0 ? "all of them expected" : `${o.misses.length} not expected${r.status === "cannot tell" ? " (as it says, it cannot tell)" : ": a fault of touchstone"}`}`);
  if (o.stopped) console.log(`    until something stood at ${o.stopped} that its type does not allow: what came of it is not compared`);
  if (o.blind) console.log(`    nothing can be put there that says what stands at ${o.blind}: the comparison says nothing`);
  if (o.threw) console.log(`    the test that stands for ${o.threw} threw`);
  if (o.ended) console.log(`    it ended early: ${o.ended}`);
  if (o.changed) console.log("    with its values recorded the program did something else: the comparison says nothing");
  if (apart(r, o)) console.log("    run as the modules that it is made of the program did something else: a fault of touchstone, where they become one text");
  if (o.otherwise) console.log("    in Node's own translation it does something else than in TypeScript's, which is the one that is checked");
  if (r.status !== "cannot tell") for (const x of o.misses.slice(0, 10)) console.log(`    ${x.at}  ${x.where} was ${x.seen}`);
}

/** Writes the program with its tests, once what is to be written has been checked by itself. Gives the exit status that this
 *  calls for. (`held`: the answer, which is let go before the other is asked for: a large program has no room for two.) */
function write(held: { r?: Result }, to: string, path: string, meant: Meant, options: LoadOptions | undefined): number {
  const made = tested(held.r!);
  delete held.r;
  const no = typeof made === "string" ? made : worse(made.was, check(path, Infinity, { ...meant, tested: false, mayThrow: true }, { ...options, text: made.text }), made.how);
  if (typeof made === "string" || no !== undefined) { console.log(`  not written: ${to}${typeof made === "string" ? made : `\n    a fault of touchstone: ${no}`}`); return 3; }
  writeFileSync(to, made.text);
  console.log(`  written with ${made.tests} ${made.tests === 1 ? "test" : "tests"}: ${to}\n    checked again as it stands (--may-throw): without them it is the program, and with them nothing is open that was not`);
  return 0;
}
/** The text with its tests, and what the answer for it is held against; or why there is none. */
function tested(r: Result): string | { text: string; tests: number; how: Undone; was: Kept } {
  if (r.status === "cannot tell") return "";
  const { text, tests, without, names } = withTests(r);
  if (without.length) return without.map(({ node, why }) => `\n    no test can be put at ${position(node)}: ${why}`).join("");
  const how = undone(r.file, ts.createSourceFile(r.file.fileName, text, ts.ScriptTarget.ESNext, true), names), why = how.why ?? (how.tests === tests ? undefined : `it has ${how.tests} tests, not ${tests}`);
  return why === undefined ? { text, tests, how, was: keep(r) } : `\n    a fault of touchstone: ${why}`;
}

/** Why there is no answer. */
const stopped = (e: unknown): string => (e instanceof RangeError ? `the program is nested too deeply for it (${e.message})` : e instanceof Error ? e.message : String(e));
/** How the places are shown: in the text of the program, or (undefined) as line and column. */
function lookOf(flags: Set<string>): Look | undefined {
  const { stdout, env } = process;
  return flags.has("--plain") || !flags.has("--pretty") && !stdout.isTTY ? undefined : { colors: env["FORCE_COLOR"] ? env["FORCE_COLOR"] !== "0" : Boolean(stdout.isTTY) && !env["NO_COLOR"], columns: stdout.columns ?? 120 };
}
/** Prints the answer or adds it to `out`, with what the run under Node showed if that is asked for. Gives the exit status. */
function shown(path: string, r: Result, flags: Set<string>, out: unknown[]): number {
  const o = flags.has("--observe") ? observe(r) : undefined;
  if (flags.has("--sarif")) (out as SarifResult[]).push(...checkSarifResults(r));
  else if (flags.has("--json")) out.push({ ...checkOf(path, r), ...(o && { underNode: { values: o.values, unexpected: o.misses.map(({ at, where, seen }) => ({ at, where, seen })), failed: o.failed, ended: o.ended, changed: o.changed, otherwise: o.otherwise, apart: apart(r, o) } }) });
  else { console.log(report(relative(process.cwd(), path), r, lookOf(flags))); if (o) told(r, o); }
  return r.status === "cannot tell" || o?.misses.length || (o && apart(r, o)) ? 3 : r.status === "open" || r.status === "in part" ? 1 : 0;
}
/** Prints the answers for the modules of the program, each asked by itself, or adds them to `out`. */
function shownApart(f: string, flags: Set<string>, out: unknown[]): number {
  const path = resolve(f), all: Single[] = [];
  for (const r of singly(path, meantBy(flags), projectOf(flags))) {
    const its = r.file.fileName;
    shown(its, r, flags, out);
    if (!flags.has("--json") && !flags.has("--sarif")) console.log("");
    all.push(single(relative(process.cwd(), its), r));
  }
  if (!flags.has("--json") && !flags.has("--sarif")) console.log(singles(all));
  return all.some((s) => s.status === "cannot tell") ? 3 : all.some((s) => s.unkept || s.status !== "proved") ? 1 : 0;
}
/** The same for its functions. */
function shownOf(path: string, r: Result, flags: Set<string>, out: unknown[]): number {
  if (r.status === "cannot tell") { if (flags.has("--json")) out.push({ ...premisesOf(path, r, []) }); else console.log(report(relative(process.cwd(), path), r)); return 3; }
  const all = premises(r);
  if (flags.has("--json")) out.push(premisesOf(path, r, all)); else console.log(premisesReport(relative(process.cwd(), path), r, all));
  return all.some((p) => p.verdict === "open") ? 1 : 0;
}
/** And from where they are called. */
function shownCalls(path: string, r: Result, flags: Set<string>, out: unknown[]): number {
  const all = r.status === "cannot tell" ? null : calls(r);
  if (flags.has("--json")) out.push(callsOf(path, r, all)); else console.log(all ? callsReport(relative(process.cwd(), path), r, all) : report(relative(process.cwd(), path), r));
  return all ? 0 : 3;
}
/** Lean-verified dead-code audit (`touchstone dead`). */
function shownDead(path: string, r: Result, flags: Set<string>, out: unknown[]): number {
  const audit = r.status === "cannot tell" ? null : deadAudit(r);
  if (flags.has("--sarif")) { if (audit) (out as SarifResult[]).push(...deadSarifResults(r, audit)); else (out as SarifResult[]).push(...checkSarifResults(r)); }
  else if (flags.has("--json")) out.push(deadOf(path, r, audit));
  else console.log(audit ? deadReport(relative(process.cwd(), path), r, audit) : report(relative(process.cwd(), path), r));
  return !audit ? 3 : audit.deadFunctions.length || audit.deadPlaces.length ? 1 : 0;
}
/** Proof-guided ESLint warning filter (`touchstone eslint REPORT ENTRY`). */
function runEslint(reportArg: string, entryArg: string, flags: Set<string>): number {
  const why = unfit(entryArg);
  if (why) return wrong(`${entryArg}: ${why}`);
  let raw: string;
  try {
    raw = reportArg === "-" ? readFileSync(0, "utf8") : readFileSync(resolve(reportArg), "utf8");
  } catch (e) {
    return wrong(`${reportArg}: ${(e as Error).message}`);
  }
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch (e) { return wrong(`${reportArg}: invalid JSON (${(e as Error).message})`); }
  if (!Array.isArray(parsed)) return wrong(`${reportArg}: expected an ESLint JSON array`);
  const path = resolve(entryArg);
  const r = check(path, Infinity, meantBy(flags), projectOf(flags));
  const res = filterEslint(parsed as EslintFileResult[], r);
  if (flags.has("--sarif")) {
    const { rules, results } = eslintSarif(r, res);
    console.log(JSON.stringify(sarifLog(rules, results), null, 1));
  } else if (flags.has("--eslint-json")) {
    console.log(JSON.stringify(res.filteredFiles, null, 1));
  } else if (flags.has("--json")) {
    console.log(JSON.stringify(eslintOf(path, r, res), null, 1));
  } else {
    console.log(eslintReport(relative(process.cwd(), path), r, res));
  }
  if (r.status === "cannot tell") return 3;
  const remainingErrors = res.filteredFiles.reduce((n, f) => n + f.errorCount, 0);
  return remainingErrors > 0 || res.added.length > 0 ? 1 : 0;
}
/** Automatic minimal boundary validator generator (`touchstone guard FILE`). */
function runGuard(entryArg: string, flags: Set<string>): number {
  const why = unfit(entryArg);
  if (why) return wrong(`${entryArg}: ${why}`);
  const path = resolve(entryArg), meant = meantBy(flags), options = projectOf(flags);
  const to = [...flags].find((f) => f.startsWith(WRITE))?.slice(WRITE.length);
  const before = check(path, Infinity, meant, options);
  if (before.status === "cannot tell") {
    if (flags.has("--json")) console.log(JSON.stringify({ format: GUARD, file: path, status: "cannot tell", fault: before.fault, gaps: before.gaps.map((g) => ({ at: position(g.node), why: g.why })) }, null, 1));
    else console.log(report(relative(process.cwd(), path), before));
    return 3;
  }
  const plan = buildGuards(before);
  const { verification } = verifyGuarded(path, before, plan, meant, options);
  let writtenTo: string | undefined;
  if (to !== undefined) {
    if (!verification.verified) {
      console.error(`touchstone guard: not written (${to}): Lean kernel verification failed (status: ${verification.statusAfter}, open ${verification.openBefore} -> ${verification.openAfter})`);
      return 3;
    }
    writeFileSync(resolve(to), plan.text);
    writtenTo = to;
  }
  if (flags.has("--json")) {
    console.log(JSON.stringify({ format: GUARD, file: path, written: writtenTo ?? null, guarded: plan.guarded, skipped: plan.skipped, helpers: plan.helpers, verification }, null, 1));
  } else {
    console.log(guardReport(relative(process.cwd(), path), plan, verification, writtenTo));
  }
  if (!verification.verified) return 3;
  return verification.openAfter > 0 || verification.statusAfter === "in part" ? 1 : 0;
}
const meantBy = (flags: Set<string>): Meant => ({ tested: flags.has("--tested-casts"), mayThrow: flags.has("--tested-casts") || flags.has("--may-throw"), library: flags.has("--library"), classes: flags.has("--classes"), first: flags.has("--first"), provided: true });
const projectOf = (flags: Set<string>): LoadOptions | undefined => { const at = [...flags].find((x) => x.startsWith(PROJECT))?.slice(PROJECT.length); return at === undefined ? undefined : { tsconfig: resolve(at) }; };
const COMMANDS: Record<string, { says: typeof shown; none: object }> = {
  check: { says: shown, none: { causes: 0, goals: [] } },
  premises: { says: shownOf, none: { functions: [] } },
  calls: { says: shownCalls, none: { format: CALLS, functions: null, unknown: null } },
  dead: { says: shownDead, none: { format: DEAD, summary: null, deadFunctions: null, deadPlaces: null } },
};
/** The exit status for the file, with what it prints or what it adds to `out`. */
function checked(f: string, flags: Set<string>, out: unknown[], { says, none } = COMMANDS.check!): number {
  const path = resolve(f);
  try {
    if (flags.has("--apart")) return shownApart(path, flags, out);
    const meant = { ...meantBy(flags), provided: says === shown }, options = projectOf(flags);
    const held: { r?: Result } = { r: check(path, Infinity, meant, options) }, status = says(path, held.r!, flags, out), to = [...flags].find((f) => f.startsWith(WRITE))?.slice(WRITE.length);
    return (to === undefined ? 0 : write(held, to, path, meant, options)) || status;
  } catch (e) {
    const why = stopped(e);
    if (flags.has("--json")) out.push({ file: path, status: "cannot tell", fault: why, gaps: [], ...none });
    else if (!flags.has("--sarif")) console.log(`${relative(process.cwd(), path)}: cannot tell\n  ${e instanceof RangeError ? "" : "a fault of touchstone: "}${why}`);
    return 3;
  }
}

const WRITE = "--write=", PROJECT = "--project=";
function wrong(what: string): number { console.error(`touchstone: ${what}`); return 2; }
function usage(): number { console.error(USAGE); return 2; }

function main(args: string[]): number {
  const [command, ...rest] = args;
  const flags = new Set(rest.filter((a) => a.startsWith("--"))), files = rest.filter((a) => !a.startsWith("--"));
  const knownFlag = (f: string): boolean =>
    ["--observe", "--json", "--sarif", "--eslint-json", "--tested-casts", "--may-throw", "--library", "--apart", "--classes", "--first", "--pretty", "--plain"].includes(f) ||
    (f.length > WRITE.length && f.startsWith(WRITE)) ||
    (f.length > PROJECT.length && f.startsWith(PROJECT));
  const to = [...flags].filter((f) => f.startsWith(WRITE)).map((f) => resolve(f.slice(WRITE.length)));
  const projects = [...flags].filter((f) => f.startsWith(PROJECT));
  if (projects.length > 1 || to.length > 1 || [...flags].some((f) => !knownFlag(f))) return usage();
  if (command === "eslint") {
    if (files.length !== 2) return usage();
    if ([...flags].some((f) => !["--library", "--classes", "--may-throw", "--json", "--eslint-json", "--sarif"].includes(f) && !f.startsWith(PROJECT))) return usage();
    if ([flags.has("--json"), flags.has("--eslint-json"), flags.has("--sarif")].filter(Boolean).length > 1) return usage();
    return runEslint(files[0]!, files[1]!, flags);
  }
  if (command === "guard") {
    if (files.length !== 1) return usage();
    if ([...flags].some((f) => !["--library", "--json"].includes(f) && !f.startsWith(WRITE) && !f.startsWith(PROJECT))) return usage();
    return runGuard(files[0]!, flags);
  }
  if (files.length === 0 || [...flags].some((f) => !COMMANDS[command!])) return usage();
  if (flags.has("--eslint-json")) return usage();
  if (flags.has("--sarif") && ((command !== "check" && command !== "dead") || flags.has("--json") || flags.has("--pretty") || flags.has("--plain") || to.length > 0)) return usage();
  if (flags.has("--apart") && (command !== "check" || !flags.has("--library") || files.length > 1 || to.length || flags.has("--observe") || flags.has("--tested-casts"))) return usage();
  if ((flags.has("--pretty") || flags.has("--plain")) && (command !== "check" || flags.has("--json") || flags.has("--sarif") || flags.has("--pretty") && flags.has("--plain"))) return usage();
  if (flags.has("--first") && (flags.has("--tested-casts") || flags.has("--may-throw")) || (to.length === 1 && (!flags.has("--tested-casts") || flags.has("--json") || files.length > 1))) return usage();
  if (command === "info") return files.length === 1 || (files.length === 3 && files[1] === "in") ? info(files[0]!, files[2]) : usage();
  const functions = command === "premises" || command === "calls";
  if (functions && [...flags].some((f) => f !== "--json" && f !== "--library" && !f.startsWith(PROJECT))) return usage();
  if (command === "dead" && [...flags].some((f) => f !== "--json" && f !== "--sarif" && f !== "--library" && !f.startsWith(PROJECT))) return usage();
  if (!functions && command !== "check" && command !== "dead" && (command !== "ir" || files.length > 1)) return usage();
  for (const f of files) { const why = unfit(f); if (why) return wrong(`${f}: ${why}`); }
  if (command === "ir") { const { program, source } = load(resolve(files[0]!)); console.log(show(lower(program, source))); return 0; }
  const out: unknown[] = [];
  const status = Math.max(...files.map((f) => checked(f, flags, out, COMMANDS[command!])));
  if (flags.has("--sarif")) console.log(JSON.stringify(sarifLog(command === "dead" ? DEAD_RULES : CHECK_RULES, out as SarifResult[]), null, 1));
  else if (flags.has("--json")) console.log(JSON.stringify(out, null, 1));
  return status;
}

// (no answer is not the answer that a goal is open, which is what Node's own exit status after an error would say)
try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(`touchstone: no answer: ${stopped(e)}`); process.exitCode = 3; }
