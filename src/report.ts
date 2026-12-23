// What a result says, for people and for programs.
import { joinOf } from "./bundle.ts";
import { position, type GoalResult, type Result } from "./check.ts";

const KIND: Record<string, string> = { this: "`this` of", parameter: "the parameter", variable: "the variable", field: "the field", result: "the result of", claim: "the cast", given: "what is given by", receiver: "the object of", argument: "the argument", stored: "what is stored in" };

function title(r: Result, g: GoalResult): string {
  const p = g.place;
  const name = p.kind === "this" || p.kind === "result" ? r.lowered.program.fns[p.home]!.name : p.name;
  return `${KIND[p.kind]} \`${name}\``;
}
/** What a goal asks for. */
export const asked = (r: Result, goal: number[]): string => [...new Set(goal.map((c) => r.lowered.copies.get(c) ?? c))].map((c) => r.lowered.program.classes[c]!.name).join(" or ") || `\`${r.lowered.unmet.get(goal)}\`, which nothing in the program is`;

/** The open goals, each once: those that are open by themselves, with the ones that are open because of them. */
export function causes(r: Result): { goal: GoalResult; rest: GoalResult[] }[] {
  const open = r.goals.filter((g) => g.verdict === "open"), byId = new Map(open.map((g) => [g.id, g])), rest = new Map<GoalResult, GoalResult[]>();
  const up = (g: GoalResult): GoalResult | undefined => (g.after === undefined ? undefined : byId.get(g.after));
  const top = (g: GoalResult): GoalResult => {
    const met = new Set<GoalResult>();
    let h = g;
    for (let next = up(h); next; next = up(h)) {
      // (no goal should come to be open because of itself; if it does, the first of the ring stands for all of it, for of
      //  a ring without a top nothing would be told)
      if (met.has(h)) { let first = h; for (let x = next; x !== h; x = up(x)!) if (x.id < first.id) first = x; return first; }
      met.add(h);
      h = next;
    }
    return h;
  };
  for (const g of open) { const t = top(g); rest.set(t, [...(rest.get(t) ?? []), ...(t === g ? [] : [g])]); }
  return [...rest].map(([goal, rest]) => ({ goal, rest })).sort((a, b) => b.rest.length - a.rest.length || a.goal.id - b.goal.id);
}

export function report(name: string, r: Result): string {
  if (r.status === "cannot tell") return [`${name}: cannot tell`, ...(r.fault ? [`  a fault of touchstone: ${r.fault}`] : []),
    ...r.gaps.slice(0, 20).map((g) => `  ${position(g.node)}  no rule for ${g.why}`), ...(r.gaps.length > 20 ? [`  and ${r.gaps.length - 20} more`] : [])].join("\n");
  const count = (v: GoalResult["verdict"]): number => r.goals.filter((g) => g.verdict === v).length, open = count("open"), unreached = count("unreached"), tests = r.goals.filter((g) => g.verdict === "tested");
  const out = [`${name}: ${r.goals.length} goals, ${count("proved")} proved${unreached ? `, ${unreached} never reached` : ""}${open ? `, ${open} open` : ""}${tests.length ? `, if ${tests.length} ${tests.length === 1 ? "is" : "are"} tested as the program runs` : ""}`];
  for (const { goal: g, rest } of causes(r)) {
    out.push("", `  ${position(g.place.node)}  ${title(r, g)} has to be ${asked(r, g.place.goal!)}`);
    for (const s of g.strays) {
      const steps = s.route.map((x) => `${x.what} ${position(x.node)}`);
      out.push(`      it can be ${s.name}`, `        ${steps.length > 8 ? [...steps.slice(0, 4), "...", ...steps.slice(-3)].join(", ") : steps.join(", ")}`);
    }
    if (rest.length) out.push(`      and so ${rest.length === 1 ? "is" : "are"} open: ${rest.slice(0, 6).map((h) => `${title(r, h)} ${position(h.place.node)}`).join("; ")}${rest.length > 6 ? `; and ${rest.length - 6} more` : ""}`);
  }
  if (tests.length) out.push("", "  to be tested:", ...tests.map((g) => `  ${position(g.place.node)}  ${title(r, g)} has to be ${asked(r, g.place.goal!)}, and can be ${g.strays.slice(0, 4).map((s) => s.name).join(", ")}${g.strays.length > 4 ? ", ..." : ""}`));
  return named(r, out.join("\n"));
}

/** The text with the names that the modules have themselves. */
const named = (r: Result, text: string): string => { const names = joinOf(r.file)?.names; return names?.size ? text.replace(/[\w$]+/g, (w) => names.get(w) ?? w) : text; };
export function json(path: string, r: Result): object { return JSON.parse(named(r, JSON.stringify(entry(path, r)))) as object; }
function entry(path: string, r: Result): object {
  return { file: path, status: r.status, fault: r.fault, gaps: r.gaps.map((g) => ({ at: position(g.node), why: g.why })),
    // (`x.m().m()` has two objects that begin at one place and are asked for one member: only the end tells them apart)
    goals: r.goals.map((g) => ({ at: position(g.place.node), to: position(g.place.node, true), kind: g.place.kind, name: g.place.name, asks: asked(r, g.place.goal!), verdict: g.verdict,
      strays: g.strays.map((s) => ({ value: s.name, route: s.route.map((x) => `${x.what} ${position(x.node)}`) })) })) };
}
