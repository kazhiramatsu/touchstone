#!/usr/bin/env node
// touchstone: can anything else stand where the program's types name a class?
import { existsSync } from "node:fs";
import { resolve, relative } from "node:path";
import { check, describe, load, position, type GoalResult, type Result } from "./check.ts";
import { observe } from "./observe.ts";
import { show } from "./show.ts";
import { lower } from "./lower.ts";

const USAGE = `touchstone check FILE...     what each place that is typed with a class can hold
  --observe                  also run the program under Node and compare
  --json                     the same as JSON
touchstone info FILE:L:C     what can stand at the expression or the declaration there
touchstone ir FILE           the program as the checker sees it

Exit status: 0 every goal proved, 1 a goal is open, 2 called wrongly, 3 cannot tell.`;

const KIND: Record<string, string> = { this: "`this` of", parameter: "the parameter", variable: "the variable", field: "the field", result: "the result of", claim: "the cast", receiver: "the object of", argument: "the argument" };

function title(r: Result, g: GoalResult): string {
  const p = g.place;
  const name = p.kind === "this" || p.kind === "result" ? r.lowered.program.fns.find((f) => f.self === g.id || f.ret === g.id)?.name ?? "?" : p.name;
  return `${KIND[p.kind] ?? p.kind} \`${name}\``;
}
const asked = (r: Result, g: GoalResult): string => g.place.goal!.map((c) => r.lowered.program.classes[c]!.name).join(" or ") || "of two classes at once, which no class is";

function report(path: string, r: Result): void {
  const name = relative(process.cwd(), path);
  if (r.status === "cannot tell") {
    console.log(`${name}: cannot tell`);
    if (r.fault) console.log(`  a fault of touchstone: ${r.fault}`);
    for (const g of r.gaps.slice(0, 20)) console.log(`  ${position(g.node)}  no rule for ${g.why}`);
    if (r.gaps.length > 20) console.log(`  and ${r.gaps.length - 20} more`);
    return;
  }
  const open = r.goals.filter((g) => g.verdict === "open"), unreached = r.goals.filter((g) => g.verdict === "unreached").length;
  console.log(`${name}: ${r.goals.length} goals, ${r.goals.length - open.length - unreached} proved${unreached ? `, ${unreached} never reached` : ""}${open.length ? `, ${open.length} open` : ""}`);
  const after = new Map<number, GoalResult[]>();
  const root = (g: GoalResult): GoalResult => { let h = g; for (let i = 0; i < 100 && h.after !== undefined; i++) { const up = open.find((x) => x.id === h.after); if (!up || up === g) break; h = up; } return h; };
  for (const g of open) { const top = root(g); if (top !== g) { const a = after.get(top.id); if (a) a.push(g); else after.set(top.id, [g]); } }
  const causes = open.filter((g) => root(g) === g).sort((a, b) => (after.get(b.id)?.length ?? 0) - (after.get(a.id)?.length ?? 0));
  for (const g of causes) {
    console.log(`\n  ${position(g.place.node)}  ${title(r, g)} has to be ${asked(r, g)}`);
    for (const s of g.strays) {
      console.log(`      it can be ${s.name}`);
      const steps = s.route.map((x) => `${x.what} ${position(x.node)}`).filter((x, i, a) => x !== a[i - 1]);
      console.log(`        ${steps.length > 8 ? [...steps.slice(0, 4), "...", ...steps.slice(-3)].join(", ") : steps.join(", ")}`);
    }
    const rest = after.get(g.id) ?? [];
    if (rest.length) console.log(`      and so ${rest.length === 1 ? "is" : "are"} open: ${rest.slice(0, 6).map((h) => `${title(r, h)} ${position(h.place.node)}`).join("; ")}${rest.length > 6 ? `; and ${rest.length - 6} more` : ""}`);
  }
}

function json(path: string, r: Result): unknown {
  return { file: path, status: r.status, fault: r.fault, gaps: r.gaps.map((g) => ({ at: position(g.node), why: g.why })),
    goals: r.goals.map((g) => ({ at: position(g.place.node), kind: g.place.kind, name: g.place.name, asks: asked(r, g), verdict: g.verdict,
      strays: g.strays.map((s) => ({ value: s.name, route: s.route.map((x) => `${x.what} ${position(x.node)}`) })) })) };
}

function info(where: string): number {
  const m = /^(.*):(\d+):(\d+)$/.exec(where);
  if (!m) return usage();
  const r = check(resolve(m[1]!));
  const at = r.file.getPositionOfLineAndCharacter(Number(m[2]) - 1, Number(m[3]) - 1);
  const { lowered: l, proof } = r;
  // the smallest expression or named place that covers the position
  const all = [...[...l.valueOf].flatMap(([n, qs]) => qs.map((q) => ({ n, q }))), ...l.places.flatMap((p, q) => (p.kind === "value" ? [] : [{ n: p.node, q }]))]
    .filter(({ n }) => n.getStart(r.file) <= at && at < n.getEnd());
  const best = all.sort((a, b) => (a.n.getWidth(r.file) - b.n.getWidth(r.file)) || (l.places[a.q]!.kind === "value" ? 1 : -1))[0];
  if (!best) { console.log("no expression and no typed place there"); return 0; }
  const p = l.places[best.q]!;
  console.log(`${position(best.n)}  ${p.kind === "value" ? `\`${best.n.getText(r.file).split("\n")[0]}\`` : `${p.kind} \`${p.name}\``}${p.goal ? `, which has to be ${p.goal.map((c) => l.program.classes[c]!.name).join(" or ")}` : ""}`);
  const told = new Set(all.filter((x) => x.n === best.n && l.places[x.q]!.kind === p.kind).flatMap((x) => proof.at(x.q).map(({ value, origin }) => `  ${describe(value, l)}, by ${position(l.at[origin.f]![origin.n]!)}`)));
  for (const t of told) console.log(t);
  return 0;
}

function usage(): number { console.error(USAGE); return 2; }

function main(args: string[]): number {
  const [command, ...rest] = args;
  const flags = new Set(rest.filter((a) => a.startsWith("--"))), files = rest.filter((a) => !a.startsWith("--"));
  if (files.length === 0) return usage();
  if (command === "info") return info(files[0]!);
  const missing = files.find((f) => !existsSync(f));
  if (missing) { console.error(`touchstone: ${missing}: no such file`); return 2; }
  if (command === "ir") { const { program, source } = load(resolve(files[0]!)); console.log(show(lower(program, source))); return 0; }
  if (command !== "check" || [...flags].some((f) => f !== "--observe" && f !== "--json")) return usage();
  let status = 0;
  for (const f of files) {
    const path = resolve(f), r = check(path);
    if (flags.has("--json")) console.log(JSON.stringify(json(path, r), null, 1)); else report(path, r);
    if (flags.has("--observe")) {
      const o = observe(r);
      if (o.failed) console.log(`  under Node: ${o.failed}`);
      else {
        console.log(`  under Node: ${o.values} values seen, ${o.misses.length === 0 ? "all of them expected" : `${o.misses.length} not expected${r.status === "cannot tell" ? " (as it says, it cannot tell)" : ": a fault of touchstone"}`}`);
        if (o.ended) console.log(`    it ended early: ${o.ended}`);
        if (o.changed) console.log("    with its values recorded the program did something else: the comparison says nothing");
        if (r.status !== "cannot tell") for (const x of o.misses.slice(0, 10)) console.log(`    ${x.at}  ${x.where} was ${x.seen}`);
      }
    }
    const s = r.status === "cannot tell" ? 3 : r.status === "open" ? 1 : 0;
    status = Math.max(status, s);
  }
  return status;
}

process.exitCode = main(process.argv.slice(2));
