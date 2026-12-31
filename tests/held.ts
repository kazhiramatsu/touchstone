// What the checker is held to on each program of tests/, and on those that library.ts and forms.ts write.
//
// run.ts runs the programs under Node for it. asked.ts asks the same of a checker with a fault in it, thousands of
// times, and takes what a run showed from a file (`kept`): it starts no program.
import ts from "typescript";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { formatTy } from "../src/ir.ts";
import { isTest, load, position, type GoalResult, type Result } from "../src/check.ts";
import { keep as sum, undone, worse } from "../src/confirm.ts";
import { RECORDER, compare, record, type Recording } from "../src/observe.ts";
import { causes, json, report } from "../src/report.ts";
import { withTests as write, type Written } from "../src/write.ts";
import { formPrograms } from "./forms.ts";
import { libraryPrograms } from "./library.ts";
import { checkKept as checkSource, keeper } from "./kept.ts";
import { kept, lies, revived, silent, type Kept } from "./lies.ts";

const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
export type Kind = "open" | "closed" | "rules" | "refused" | "joined" | "library" | "forms";
/** `modules`: the texts of the modules that it imports. */
export interface Held { kind: Kind; name: string; text: string; modules?: string[] }
const read = (p: string): string => readFileSync(here(p), "utf8");
export const held = (...kinds: Kind[]): Held[] => kinds.flatMap((kind): Held[] => (kind === "library" || kind === "forms"
  ? [...(kind === "library" ? libraryPrograms : formPrograms)].map(([name, text]) => ({ kind, name: `${kind}: ${name}`, text }))
  : kind === "joined" ? readdirSync(here(kind)).sort().map((d) => [d, existsSync(here(`${kind}/${d}/entry.tsx`)) ? "entry.tsx" : "entry.ts"]).map(([d, entry]) => ({ kind, name: `${kind}/${d}/${entry}`, text: read(`${kind}/${d}/${entry}`), modules: readdirSync(here(`${kind}/${d}`)).sort().map((f) => read(`${kind}/${d}/${f}`)) }))
  : readdirSync(here(kind)).filter((f) => f.endsWith(".ts")).sort().map((f) => ({ kind, name: `${kind}/${f}`, text: readFileSync(here(`${kind}/${f}`), "utf8") }))));

/** What is asked for by its name, of all that there is: `--names=["rules/a.ts", ...]`. */
export const namesIn = (args: readonly string[]): ReadonlySet<string> | undefined => { const a = args.find((a) => a.startsWith("--names=")); return a === undefined ? undefined : new Set(JSON.parse(a.slice(8)) as string[]); };
const loaded = (h: Held): { program: ts.Program; source: ts.SourceFile } => load(h.modules ? here(h.name) : h.name.endsWith(".ts") ? h.name : `${h.kind}.ts`, h.text);

/** What a run under Node showed: what stood where, and which types were wrong; and of several modules the text that ran.
 *  `tested`: the same of the program with a test in the place of each cast, if it has one, and `written`: with the tests
 *  written down that it calls for. `first`: until the first value that its type does not allow (`--first`), where the
 *  program says what is open then. */
export interface Shown { seen: Recording; wrong: Kept[]; text?: string; tested?: Recording; written?: Recording; writtenText?: string; first?: Recording }
export function shown(h: Held): Shown {
  const { program, source } = loaded(h), tested = checkSource(program, source, Infinity, { tested: true }), w = written(tested), alone = checkSource(program, source);
  // (where something is from elsewhere a library knows it by its types, and another program looks at more, for nobody knows what that does)
  // (nor is it told what only a declaration says, and there what is looked at is not what a library looks at)
  const plain = AS_A_LIBRARY.test(h.text) && (alone.lowered.strangers || alone.status === "cannot tell") ? checkSource(program, source, Infinity, { library: true }) : alone;
  return { seen: record(plain, undefined, keeper), wrong: lies(program, source).lies.map(kept), ...(h.modules && { text: source.text }), ...(tested.goals.some((g) => isTest(g.place)) && { tested: record(tested, undefined, keeper) }), ...(w && { written: record(w.result, undefined, keeper), writtenText: w.text }), ...(FIRST.test(h.text) && { first: record(checkSource(program, source, Infinity, { first: true }), undefined, keeper) }) };
}
const AS_A_LIBRARY = /^\/\/ as a library/m;
/** What the program says itself of the goals that are open with `--first`. */
const FIRST = /^\/\/ first: (.*)$/m;
/** The answer for the program with its tests written down, and the casts that are without one. */
function written(t: Result): { result: Result; without: Written["without"]; text: string; not: string | undefined } | undefined {
  if (!t.goals.some((g) => g.verdict === "tested")) return undefined;
  const { text, tests, without, names } = write(t), { program, source } = load("written.ts", text), result = checkSource(program, source, Infinity, { mayThrow: true }), how = undone(t.file, source, names);
  // (where a cast is without a test, what follows from it may be open)
  const not = how.why ?? (how.tests !== tests ? `${how.tests} tests, not ${tests}` : without.length ? undefined : worse(sum(t), result, how));
  return { result, without, text, not };
}
/** The same from a file, once the program has run. What it shows depends on these sources, and on Node. (There is none for a
 *  recorder with a fault in it: then the program runs, or every such fault would be seen by a file that is not there.) */
const STOPS = "../src/first.ts";      // (it says at what the run stops, where the program is run until something goes wrong)
const RECORDERS = ["../src/observe.ts", "../src/translations.ts", "lies.ts"], CACHE = here("../node_modules/.cache/touchstone");
const file = (h: Held): string => join(CACHE, `${[...RECORDERS, ...(FIRST.test(h.text) ? [STOPS] : [])].reduce((a, f) => a.update(readFileSync(here(f))), createHash("sha256").update(process.version).update(RECORDER).update(h.text).update((h.modules ?? []).join("\n"))).digest("hex").slice(0, 32)}.json`);
export function keep(h: Held): void {
  if (existsSync(file(h))) return;
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file(h), JSON.stringify(shown(h)));
}
export const found = (h: Held): Shown => (existsSync(file(h)) ? JSON.parse(readFileSync(file(h), "utf8")) as Shown : shown(h));

/** What tests/open/expected.txt has for each of its programs. */
export const expected = (): Map<string, string> => new Map(readFileSync(here("open/expected.txt"), "utf8").split(/\n\n+/).map((b) => { const [name, ...rest] = b.trim().split("\n"); return [`open/${name}`, rest.map((l) => l.trim()).join("\n")]; }));
/** The same of an answer. */
export const told = (r: Result): string => r.goals.filter((g) => g.verdict === "open").map((g) => `${position(g.place.node)} ${g.place.kind} ${g.place.name}: ${g.strays.map((s) => s.name).join(", ")}${g.after === undefined ? "" : " (a consequence)"}`).join("\n");

/** What is wrong with the answer for the program whose casts are tests: those let through no more than the casts do, so what
 *  has been proved without them is proved with them; and it runs as the answer says. (`then`: what the program says itself of
 *  the casts that have to be tested, and of the goals that are open all the same, or proved in part.) */
function withTests(r: Result, program: ts.Program, source: ts.SourceFile, run: Shown | undefined, then: string | undefined): string[] {
  const seen = run?.tested;
  const t = checkSource(program, source, Infinity, { tested: true }), key = (res: Result, g: GoalResult): string => `${g.place.kind} ${g.place.node.pos} ${g.place.node.end} ${g.place.name} ${formatTy(res.lowered.program, g.place.goal!, res.lowered.typeNames, res.lowered.copies)}`;
  const open = new Set(r.goals.flatMap((g) => (g.verdict === "open" ? [key(r, g)] : [])));
  if (t.fault) return [`with its casts as tests a fault: ${t.fault}`];
  // (only of a library is it known what a class is that comes from elsewhere, and what is tested here is a program)
  if (r.lowered.extended.length) return [];
  // (and only a library is told by a declaration what the environment has)
  if (t.status === "cannot tell") return r.status === "cannot tell" || (r.lowered.alone && checkSource(program, source).status === "cannot tell") ? [] : ["with its casts as tests it cannot tell"];
  // (a type that says something of an instance's fields says more than a test for its class sees)
  const fields = (tid: number): boolean => { const u = t.lowered.program.types[tid]!; return u[0] === "inter" || (u[0] === "union" && u[1].some(fields)); };
  const bad = (among: ReadonlySet<string>): GoalResult[] => t.goals.filter((g) => (g.verdict === "tested" && !isTest(g.place, t.lowered.program)) || (isTest(g.place, t.lowered.program) && g.verdict === "open" && then === undefined && !fields(g.place.goal!)) || ((g.verdict === "open" || g.verdict === "tested") && !isTest(g.place, t.lowered.program) && !among.has(key(t, g))));
  // (as a library it may have been called where the program does not do so, what it has from elsewhere is what is declared of that, and guards of callers are believed)
  const wrong = (bad(open).length && (r.lowered.alone?.size || r.lowered.elsewhere.length || r.lowered.guards.length) ? bad(new Set([...open, ...checkSource(program, source).goals.flatMap((g) => (g.verdict === "open" ? [key(t, g)] : []))])) : bad(open)).map((g) => `with its casts as tests the ${g.place.kind} at ${position(g.place.node)} is ${g.verdict}`);
  const w = written(t), at = (ns: ts.Node[]): string => [...new Set(ns.map((n) => position(n)))].join(", "), of = (v: GoalResult["verdict"]): string => at(t.goals.flatMap((g) => (g.verdict === v ? [g.place.node] : [])));
  const is = `${of("tested")}${of("throws") && `; throws: ${of("throws")}`}${of("open") && `; open: ${of("open")}`}${of("in part") && `; in part: ${of("in part")}`}${w?.without.length ? `; without: ${at(w.without.map((x) => x.node))}` : ""}`;
  if (then !== undefined && is !== then) wrong.push(`to be tested are ${is}; expected ${then}`);
  if (seen?.failed) return [...wrong, `with its casts as tests it does not run: ${seen.failed}`];
  for (const m of seen ? compare(t, seen).slice(0, 5) : []) wrong.push(`with its casts as tests ${m.where} (${m.at}) was ${m.seen} under Node, which the certificate does not have`);
  if (seen?.changed) wrong.push("with its casts as tests it does something else though none throws");
  // (with nothing taken for a test but what JavaScript does by itself it is the program as it stands that runs)
  const plain = t.goals.some((g) => g.verdict === "throws") ? checkSource(program, source, Infinity, { mayThrow: true }) : undefined;
  if (plain?.fault || plain?.status === "cannot tell") wrong.push(`where \`x!.k\` may throw it cannot tell: ${plain.fault ?? plain.gaps[0]!.why}`);
  else for (const m of plain && run && !run.seen.failed ? compare(plain, run.seen).slice(0, 5) : []) wrong.push(`where \`x!.k\` may throw ${m.where} (${m.at}) was ${m.seen} under Node, which the certificate does not have`);
  // what is written down says by itself what the option has said of it: nothing is open there that was not (the test itself is
  // left out of the name of what is cast, and what comes of it is what the call was to give)
  const opens = (x: Result): string[] => x.goals.flatMap((g) => (g.verdict === "open" ? [`${/^\$+is\w+\(/.test(g.place.name) && g.place.kind === "answer" ? "given" : g.place.kind} ${g.place.name.replace(/\s*\?\?\s*\$+isNonNull_*\(\)/g, "").replace(/\$+is\w+(?=\()/g, "").replace(/[()]/g, "")}`] : []));
  if (!w) return wrong;
  if (w.result.status === "cannot tell") return [...wrong, `with its tests written down it cannot tell: ${w.result.fault ?? w.result.gaps[0]!.why}`];
  if (w.not) wrong.push(`with its tests written down it is not confirmed: ${w.not}`);
  // (where a cast is without one, what follows from it may be open as well, as it is without the option)
  const before = opens(w.without.length ? r : t), more = opens(w.result).filter((n) => { const i = before.indexOf(n); if (i >= 0) before.splice(i, 1); return i < 0; });
  if (more.length) wrong.push(`with its tests written down ${more.join(", ")} is open, and was not`);
  // (what was kept of a run is of the text that was written then: where it is written otherwise now, that runs, or is taken from
  //  the runs that are kept by their texts)
  const ran = run?.written && (run.writtenText === w.text ? run.written : record(w.result, undefined, keeper));
  if (ran?.failed) return [...wrong, `with its tests written down it does not run: ${ran.failed}`];
  // (and where each cast has its test it ends as the program with its casts as tests does: a test that cannot run is none)
  const how = (x: Recording): string | undefined => x.ended?.replace(/^Uncaught /, "").split(":")[0];
  if (!w.without.length && ran && run?.tested && how(ran) !== how(run.tested)) wrong.push(`with its tests written down it ends ${ran.ended ? `with ${ran.ended}` : "by itself"}, with its casts as tests ${run.tested.ended ? `with ${run.tested.ended}` : "by itself"}`);
  for (const m of ran ? compare(w.result, ran).slice(0, 5) : []) wrong.push(`with its tests written down ${m.where} (${m.at}) was ${m.seen} under Node, which the certificate does not have`);
  return wrong;
}

/** The checker's answer for the program, and what is wrong with it. */
export function judge(h: Held, run?: Shown, want = expected().get(h.name)): { result: Result; wrong: string[] } {
  // (`// as a library`: whoever imports it calls what it exports)
  const as = { library: AS_A_LIBRARY.test(h.text) };
  const { program, source } = loaded(h), r = checkSource(program, source, Infinity, as), wrong: string[] = [];
  const part = r.goals.filter((g) => g.verdict === "in part"), said = /^\/\/ in part: (.*)$/m.exec(h.text)?.[1] ?? "";
  const open = r.goals.filter((g) => g.verdict === "open"), says = (what: string): string => new RegExp(`^// ${what}: (.*)`).exec(h.text)?.[1] ?? "", at = (ns: ts.Node[]): string => [...new Set(ns.map((n) => position(n)))].join(", ");
  const gaps = r.gaps.map((g) => `${position(g.node)} (${g.why})`).join(", ");
  if (r.status !== "cannot tell" && r.status !== (open.length ? "open" : part.length ? "in part" : "proved")) wrong.push(`${r.status}, with ${open.length} open goals`);
  // (that one does what the modules do tests/bundle.ts has seen)
  if (run && run.text !== (h.modules && source.text)) wrong.push("the modules make another text");
  if (r.fault) wrong.push(`a fault: ${r.fault}`);
  else if (h.kind === "refused" || (h.kind === "joined" && says("no rule"))) {
    const places = at(r.gaps.map((g) => g.node)).split(", ").sort((a, b) => a.localeCompare(b, "en", { numeric: true })).join(", ");
    if (r.status !== "cannot tell") wrong.push(`${r.status}, not refused`);
    else if (places !== says("no rule")) wrong.push(`no rule at ${gaps}; expected ${says("no rule") || "its first line to say where"}`);
    const provided = checkSource(program, source, Infinity, { ...as, provided: true });
    if (provided.fault || (provided.status !== "cannot tell" && r.status === "cannot tell")) wrong.push(`as long as nothing without a rule happens: ${provided.fault ?? provided.status}`);
    // (the last net is for what nobody has thought of)
    for (const g of r.gaps) if (/did not look at$/.test(g.why)) wrong.push(`${position(g.node)} is refused only because nobody looked at it (${g.why})`);
  } else if (r.status === "cannot tell") wrong.push(`cannot tell: ${gaps}`);
  else if (h.kind === "open" && told(r) !== want) wrong.push(`reported otherwise than expected:\n        ${told(r).replace(/\n/g, "\n        ")}`);
  // (a test of the rules says on its first line what is open: `// open: 12:3, 14:1`; nothing said, nothing open)
  else if ((h.kind === "rules" || h.kind === "joined" || h.kind === "closed") && open.map((g) => position(g.place.node)).join(", ") !== (h.kind !== "closed" ? says("open") : "")) wrong.push(`open at ${open.map((g) => position(g.place.node)).join(", ") || "nothing"}, expected ${says("open") || "nothing"}`);
  // (and in another line what is proved in part)
  if (r.status !== "cannot tell" && (h.kind === "rules" || h.kind === "joined" || h.kind === "closed") && at(part.map((g) => g.place.node)) !== said) wrong.push(`proved in part at ${at(part.map((g) => g.place.node)) || "nothing"}, expected ${said || "nothing"}`);
  // (and at its end what of it nobody calls, as far as can be seen: that shows whether something is found to be called by whoever imports it, or by the library)
  const lone = (json(h.name, r) as { alone?: { at: string }[] }).alone?.map((x) => x.at).join(", ") ?? "", unasked = /^\/\/ nobody calls: (.*)$/m.exec(h.text)?.[1] ?? "";
  if (r.status !== "cannot tell" && lone !== unasked) wrong.push(`nobody calls ${lone || "nothing"}, expected ${unasked || "nothing"}`);
  // a round of the search less than it takes, and the kernel has to see it
  if (r.status !== "cannot tell" && r.proof.size > 2 && checkSource(program, source, r.proof.size >> 1, as).fault === undefined) wrong.push("a certificate that is not finished is accepted");
  // every open goal is told, and the way of every value that stands wrong from where it was made
  const all = causes(r).flatMap((c) => [c.goal, ...c.rest]);
  if (all.length !== open.length || new Set(all).size !== open.length) wrong.push(`of ${open.length} open goals ${new Set(all).size} are told`);
  for (const g of open) if (!g.strays.length || g.strays.some((s) => s.route[0]?.what !== "made")) wrong.push(`the open goal at ${position(g.place.node)} does not say what can stand there, or how it came`);
  const text = report(h.name, r) + JSON.stringify(json(h.name, r));
  for (const g of open) if (!text.includes(position(g.place.node))) wrong.push(`the open goal at ${position(g.place.node)} is not in the report`);
  // (some programs have at their end what is said of them, word for word)
  for (const [, what, words] of h.text.matchAll(/^\/\* (told|json):\n([^]*?)\n\*\/$/gm)) {
    const is = what === "told" ? report("the program", r) : JSON.stringify(json("the program", r), undefined, 1);
    if (is !== words) wrong.push(`it is told otherwise:\n${is}`);
  }
  wrong.push(...withTests(r, program, source, run, /^\/\/ tested: (.*)$/m.exec(h.text)?.[1]));
  // and what goes wrong first is answered wherever the rest is
  if (r.status !== "cannot tell") {
    const f = checkSource(program, source, Infinity, { ...as, first: true }), said = FIRST.exec(h.text)?.[1], is = f.goals.filter((g) => g.verdict === "open").map((g) => position(g.place.node)).join(", ");
    if (f.status === "cannot tell") wrong.push(`of what goes wrong first it cannot tell: ${f.fault ?? f.gaps[0]!.why}`);
    if (said !== undefined && is !== said) wrong.push(`first goes wrong ${is}`);
    for (const m of run?.first ? compare(f, run.first).slice(0, 5) : []) wrong.push(`until something goes wrong ${m.where} (${m.at}) was ${m.seen} under Node, which the certificate does not have`);
    if (run?.first && (run.first.failed !== undefined || run.first.changed)) wrong.push(`until something goes wrong it does not run as it does: ${run.first.failed}`);
  }
  if (!run || r.status === "cannot tell") return { result: r, wrong };
  // nothing has shown under Node that the certificate does not have, and no type was wrong there without a word
  const { seen } = run;
  if (seen.failed) return { result: r, wrong: [...wrong, `it does not run: ${seen.failed}`] };
  for (const m of compare(r, seen).slice(0, 5)) wrong.push(`under Node ${m.where} (${m.at}) was ${m.seen}, which the certificate does not have`);
  // (what is written down where code from outside may have got hold of things is as true of a program that has none)
  const strange = r.lowered.strangers ? r : checkSource(program, source, Infinity, { ...as, meets: true, strangers: true });
  if (strange.fault) wrong.push(`with code from outside in mind a fault: ${strange.fault}`);
  if (strange !== r && strange.status !== "cannot tell") for (const m of compare(strange, seen).slice(0, 5)) wrong.push(`under Node ${m.where} (${m.at}) was ${m.seen}, which the certificate does not have where code from outside is in mind`);
  if (seen.changed) wrong.push("with its values recorded it does something else");
  if (seen.apart) wrong.push("as the modules that it is made of it does something else");
  // (what nobody catches ends a program that says so)
  if (seen.ended !== /^\/\/ ends early: (.*)$/m.exec(h.text)?.[1]) wrong.push(seen.ended ? `it ends early: ${seen.ended}` : "it does not end early");
  // (some programs show a difference that the answer allows for, and say so)
  if (seen.otherwise !== h.text.includes("\n// Node's own translation does otherwise:")) wrong.push(seen.otherwise ? "Node's own translation does something else" : "Node's own translation does the same after all");
  for (const l of silent(r, revived(source, run.wrong), program)) if (!l.others || h.kind === "forms") wrong.push(`under Node the ${l.kind} at ${position(l.node)} was ${l.seen}, and nothing is said of it`);
  return { result: r, wrong };
}
