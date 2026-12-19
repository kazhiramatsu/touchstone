// One program from its source to its verdicts.
import ts from "typescript";
import { lower, type Lowered, type Place } from "./lower.ts";
import { ask, type Goal } from "./kernel.ts";
import { prove, type From, type Origin, type Proof } from "./prove.ts";
import { sources, target, type AVal } from "./ir.ts";
import { Tables } from "./tables.ts";

export const OPTIONS: ts.CompilerOptions = {
  strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, noEmit: true, types: [], skipLibCheck: true,
  // (a file without an import is a module too: its names do not meet the browser's globals)
  moduleDetection: ts.ModuleDetectionKind.Force,
};

const libraries = new Map<string, ts.SourceFile | undefined>();
export function load(file: string): { program: ts.Program; source: ts.SourceFile } {
  const host = ts.createCompilerHost(OPTIONS);
  const read = host.getSourceFile.bind(host);
  host.getSourceFile = (f, v, e, fresh) => {     // (the library's declarations are read once)
    if (!/[\\/]typescript[\\/]lib[\\/]/.test(f)) return read(f, v, e, fresh);
    if (!libraries.has(f)) libraries.set(f, read(f, v, e, fresh));
    return libraries.get(f);
  };
  const program = ts.createProgram({ rootNames: [file], options: OPTIONS, host });
  const source = program.getSourceFile(file);
  if (!source) throw new Error(`${file}: no such file`);
  return { program, source };
}

export interface Step { what: string; node: ts.Node }

/** A value that a goal does not let through, and how it gets there. */
export interface Stray { value: AVal; name: string; route: Step[] }

export interface GoalResult {
  id: number;
  place: Place;
  /** "unreached": the function never runs, so nothing stands there. */
  verdict: "proved" | "open" | "unreached";
  strays: Stray[];
  /** The open goal that the same value has to pass on its way here, if there is one. */
  after: number | undefined;
}

export interface Result {
  file: ts.SourceFile;
  lowered: Lowered;
  proof: Proof;
  status: "proved" | "open" | "cannot tell";
  goals: GoalResult[];
  /** What there is no rule for. */
  gaps: { why: string; node: ts.Node }[];
  /** The kernel refused what the prover thought complete: a fault of this tool, not of the program. */
  fault: string | undefined;
}

/** Faults of the lowering that show in the program alone: a place that is read and never written holds nothing, and
 *  nothing is an instance of everything. */
function lint(l: Lowered, runs: boolean[]): string | undefined {
  const written = new Set<number>();
  for (const f of l.program.fns) { written.add(f.self); written.add(f.ret); f.params.forEach((q) => written.add(q)); for (const i of f.code) { const d = target(i); if (d !== undefined) written.add(d); } }
  for (const [f, fn] of l.program.fns.entries()) if (runs[f]) for (const [n, i] of fn.code.entries()) for (const q of sources(i)) {
    if (!written.has(q)) return `the lowering reads ${l.places[q]?.name || "a place"}, which it never wrote (${i[0]} at ${position(l.at[f]![n]!)})`;
  }
  return undefined;
}

export function position(n: ts.Node): string {
  const f = n.getSourceFile();
  const { line, character } = f.getLineAndCharacterOfPosition(n.getStart(f));
  return `${line + 1}:${character + 1}`;
}

export function check(path: string, limit = Infinity): Result {
  const { program, source } = load(path);
  return checkSource(program, source, limit);
}

export function checkSource(program: ts.Program, source: ts.SourceFile, limit = Infinity): Result {
  const lowered = lower(program, source);
  const { program: p, places, at } = lowered;
  const proof = prove(p, places.length, limit);
  const base = { file: source, lowered, proof };
  const goals = places.flatMap((q, id): { id: number; goal: Goal }[] => (q.goal ? [{ id, goal: [id, q.goal] }] : []));
  const verdict = ask(p, goals.map((g) => g.goal), proof.cert);
  if (!verdict.accepted) {
    const known = new Set(proof.gaps.map((g) => `${g.f}:${g.n}`));
    const other = verdict.refused.find(([f, n]) => !known.has(`${f}:${n}`));
    return { ...base, status: "cannot tell", goals: [], gaps: proof.gaps.map((g) => ({ why: g.why, node: at[g.f]![g.n]! })),
      fault: other ? `the kernel refuses the certificate at ${position(at[other[0]]![other[1]]!)} (${p.fns[other[0]]!.code[other[1]]![0]})` :
        proof.gaps.length === 0 ? "the kernel refuses the certificate" : undefined };
  }
  const fault = lint(lowered, proof.cert.runs);
  if (fault) return { ...base, status: "cannot tell", goals: [], gaps: [], fault };
  const tables = new Tables(p);
  const results = goals.map(({ id, goal }, j): GoalResult => {
    const here = proof.at(id);
    if (verdict.proved[j]) return { id, place: places[id]!, verdict: here.length === 0 ? "unreached" : "proved", strays: [], after: undefined };
    const strays = here.filter(({ value: v }) => v[0] !== "undef" && !(v[0] === "inst" && goal[1].some((c) => tables.isSub(v[1], c))));
    const told = strays.map(({ value, id: v, origin }) => ({ value, name: describe(value, lowered), route: route(lowered, proof, v, origin) }));
    // (a value from outside may be a primitive too: one thing to say, when they come by one way)
    const way = (s: Stray): string => s.route.map((x) => `${x.what} ${x.node.pos}`).join();
    const outside = told.find((s) => s.value[0] === "outside");
    return { id, place: places[id]!, verdict: "open", after: undefined, strays: told.filter((s) => !outside || s.value[0] !== "prim" || way(s) !== way(outside)) };
  });
  const open = new Map(results.filter((r) => r.verdict === "open").map((r) => [r.place, r.id]));
  for (const r of results) if (r.verdict === "open") {
    // every stray value came through one open goal: that goal is the cause, this one its consequence
    const through = r.strays.map((s) => passed(proof, lowered, r.id, s.value, open));
    if (through[0] !== undefined && through.every((t) => t === through[0])) r.after = through[0];
  }
  const told = onePerSource(results);
  return { ...base, status: told.some((r) => r.verdict === "open") ? "open" : "proved", goals: told, gaps: [], fault: undefined };
}

/** What stands in a constructor has a goal in each of its copies: one answer for them all, open when one of them is. */
function onePerSource(all: GoalResult[]): GoalResult[] {
  const out = new Map<string, GoalResult>(), of = new Map<number, number>();
  for (const r of all) {
    const k = `${r.place.kind} ${r.place.name} ${r.place.node.pos} ${r.place.node.end}`;
    const first = out.get(k);
    of.set(r.id, first?.id ?? r.id);
    if (!first) { out.set(k, { ...r, strays: [...r.strays] }); continue; }
    for (const s of r.strays) if (!first.strays.some((t) => t.name === s.name)) first.strays.push(s);
    if (r.verdict === "open") { if (first.verdict !== "open") first.after = r.after; else if (r.after === undefined) first.after = undefined; first.verdict = "open"; }
    else if (first.verdict === "unreached") first.verdict = r.verdict;
  }
  for (const r of out.values()) if (r.after !== undefined) r.after = of.get(r.after) ?? r.after;
  return [...out.values()];
}

/** The nearest open goal before `id` on the value's way. */
function passed(proof: Proof, l: Lowered, id: number, value: AVal, open: Map<Place, number>): number | undefined {
  const key = value.join(" ");
  const v = proof.at(id).find((x) => x.value.join(" ") === key);
  let from = v?.origin.from;
  for (let i = 0; v && from && i < 1000; i++) {
    if ("place" in from) { const g = open.get(l.places[from.place]!); if (g !== undefined && g !== id) return g; }
    from = proof.originIn(from, v.id)?.from;
  }
  return undefined;
}

function route(l: Lowered, proof: Proof, v: number, origin: Origin): Step[] {
  const steps: Step[] = [];
  let o: Origin | undefined = origin;
  for (let i = 0; o && i < 1000; i++) {
    const node = l.at[o.f]![o.n]!;
    const from: From | undefined = o.from;
    if (!from) { steps.push({ what: "made", node }); break; }
    if ("place" in from) { const q = l.places[from.place]!; if (q.kind !== "value") steps.push({ what: q.kind === "claim" ? `claimed by \`${q.name}\`` : q.kind === "result" ? "returned" : q.kind === "receiver" ? `the object of \`${q.name}\`` : `\`${q.name}\``, node: q.node }); }
    else if ("field" in from) steps.push({ what: `kept in .${from.key}`, node });
    else steps.push({ what: "an element", node });
    o = proof.originIn(from, v);
  }
  return steps.reverse();
}

export function describe(v: AVal, l: Lowered): string {
  switch (v[0]) {
    case "undef": return "undefined";
    case "const": return v[1] === "str" ? JSON.stringify(v[2]) : v[2];
    case "prim": return { num: "a number", str: "a string", bool: "a boolean", other: "a bigint or a symbol" }[v[1]];
    case "fn": return `the function ${l.program.fns[v[1]]!.name}`;
    case "cls": return `the class ${l.program.classes[v[1]]!.name}`;
    case "inst": return l.program.classes[v[1]]!.name;
    case "obj": return `the object made at ${position(l.at[v[1]]![v[2]]!)}`;
    case "arr": return `the array made at ${position(l.at[v[1]]![v[2]]!)}`;
    case "outside": return "something from outside the program";
  }
}
