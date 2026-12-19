// One program from its source to its verdicts.
import ts from "typescript";
import { lower, type Lowered, type Place } from "./lower.ts";
import { ask, type Goal } from "./kernel.ts";
import { prove, type From, type Origin, type Proof } from "./prove.ts";
import { sources, target, type AVal } from "./ir.ts";
import { Tables } from "./tables.ts";

export const OPTIONS: ts.CompilerOptions = {
  strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, types: [],
  // (a file without an import is a module too: its names do not meet the browser's globals)
  moduleDetection: ts.ModuleDetectionKind.Force,
};

const libraries = new Map<string, ts.SourceFile | undefined>();
/** The program of the file; with `text` that instead of what the file holds. */
export function load(file: string, text?: string): { program: ts.Program; source: ts.SourceFile } {
  const host = ts.createCompilerHost(OPTIONS), read = host.getSourceFile.bind(host), library = host.getDefaultLibLocation!();
  host.getSourceFile = (f, v, e, fresh) => {
    if (f === file && text !== undefined) return ts.createSourceFile(f, text, v);
    if (!f.startsWith(library)) return read(f, v, e, fresh);
    if (!libraries.has(f)) libraries.set(f, read(f, v, e, fresh));      // (the library's declarations are read once)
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

/** Faults of the lowering that show in the program alone: a place that is read or asked about and that no instruction ever
 *  writes holds nothing, and nothing is an instance of everything. */
function lint(l: Lowered, runs: boolean[]): string | undefined {
  const written = new Set<number>();
  for (const f of l.program.fns) { written.add(f.self); f.params.forEach((q) => written.add(q)); for (const i of f.code) { const d = target(i); if (d !== undefined) written.add(d); } }
  for (const [f, fn] of l.program.fns.entries()) if (runs[f]) for (const [n, i] of fn.code.entries()) for (const q of sources(i)) {
    if (!written.has(q)) return `the lowering reads a place that it never wrote (${i[0]} at ${position(l.at[f]![n]!)})`;
  }
  const asked = l.places.find((p, q) => p.goal && !written.has(q));
  return asked && `the lowering asks about the ${asked.kind} ${asked.name} at ${position(asked.node)}, and never writes to it`;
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

export const checkSource = (program: ts.Program, source: ts.SourceFile, limit = Infinity): Result => answer(source, lower(program, source), limit);

/** The answer for what the lowering made of the file, by the kernel (the tests have others). */
export function answer(file: ts.SourceFile, lowered: Lowered, limit = Infinity, kernel = ask): Result {
  const { program: p, places, at } = lowered;
  const proof = prove(p, places.length, limit);
  const base = { file, lowered, proof };
  const goals = places.flatMap((q, id): { id: number; goal: Goal }[] => (q.goal ? [{ id, goal: [id, q.goal] }] : []));
  const verdict = kernel(p, goals.map((g) => g.goal), proof.cert);
  if (!verdict.accepted) {
    const known = new Set(proof.gaps.map((g) => `${g.f}:${g.n}`));
    // (each copy of a constructor has the same to say)
    const gaps = [...new Map(proof.gaps.map((g) => ({ why: g.why, node: at[g.f]![g.n]! })).map((g) => [`${g.node.pos} ${g.node.end} ${g.why}`, g])).values()];
    const other = verdict.refused.find(([f, n]) => !known.has(`${f}:${n}`));
    return { ...base, status: "cannot tell", goals: [], gaps,
      fault: other ? `the kernel refuses the certificate at ${position(at[other[0]]![other[1]]!)} (${p.fns[other[0]]!.code[other[1]]![0]})` :
        proof.gaps.length === 0 ? "the kernel refuses the certificate" : undefined };
  }
  const fault = lint(lowered, proof.cert.runs);
  if (fault) return { ...base, status: "cannot tell", goals: [], gaps: [], fault };
  const tables = new Tables(p), wrong = new Map<Place, { id: number; values: Set<string> }>();
  let unlike: string | undefined;
  const results = goals.map(({ id, goal }, j): GoalResult => {
    const here = proof.at(id), strays = here.filter(({ value: v }) => v[0] !== "undef" && !(v[0] === "inst" && goal[1].some((c) => tables.isSub(v[1], c))));
    if (verdict.proved[j] !== (strays.length === 0)) unlike ??= position(places[id]!.node);
    if (verdict.proved[j]) return { id, place: places[id]!, verdict: here.length === 0 ? "unreached" : "proved", strays: [], after: undefined };
    wrong.set(places[id]!, { id, values: new Set(strays.map((s) => s.value.join(" "))) });
    const told = strays.map(({ value, id: v, origin }) => ({ value, name: describe(value, lowered), route: route(lowered, proof, v, origin) }));
    // (a value from outside may be a primitive too: one thing to say, when they come by one way)
    const way = (s: Stray): string => s.route.map((x) => `${x.what} ${x.node.pos}`).join();
    const outside = told.find((s) => s.value[0] === "outside");
    return { id, place: places[id]!, verdict: "open", after: undefined, strays: told.filter((s) => !outside || s.value[0] !== "prim" || way(s) !== way(outside)) };
  });
  // (the kernel decides; but the two look at one certificate, and another answer means that one of them was asked wrongly)
  if (unlike) return { ...base, status: "cannot tell", goals: [], gaps: [], fault: `the kernel's answer for the place at ${unlike} is not what its certificate says` };
  for (const r of results) {
    // every stray value came through one goal that is open because of it: that is the cause, this one its consequence
    const through = r.strays.map((s) => passed(proof, lowered, r.id, s.value, wrong));
    if (through.every((t) => t === through[0])) r.after = through[0];
  }
  const told = onePerSource(results).sort((a, b) => a.place.node.getStart(file) - b.place.node.getStart(file));      // (in the order of the text)
  return { ...base, status: told.some((r) => r.verdict === "open") ? "open" : "proved", goals: told, gaps: [], fault: undefined };
}

/** What stands in a constructor has a goal in each of its copies: one answer for them all, open when one of them is. */
function onePerSource(all: GoalResult[]): GoalResult[] {
  const out = new Map<string, GoalResult[]>(), of = new Map<number, number>();
  for (const r of all) {
    const k = `${r.place.kind} ${r.place.name} ${r.place.node.pos} ${r.place.node.end}`, same = out.get(k) ?? [];
    out.set(k, [...same, r]);
    of.set(r.id, (same[0] ?? r).id);
  }
  return [...out.values()].map((same): GoalResult => {
    const open = same.filter((r) => r.verdict === "open"), strays: Stray[] = [];
    for (const s of open.flatMap((r) => r.strays)) if (!strays.some((t) => t.name === s.name)) strays.push(s);
    // (it is open because of another goal when every copy is, and because of the same one)
    const [after, ...others] = open.map((r) => (r.after === undefined ? undefined : of.get(r.after)));
    return { ...same[0]!, strays, after: others.every((a) => a === after) ? after : undefined,
      verdict: open.length ? "open" : same.some((r) => r.verdict === "proved") ? "proved" : "unreached" };
  });
}

/** The nearest goal before `id` on the value's way that does not let it through either. */
function passed(proof: Proof, l: Lowered, id: number, value: AVal, wrong: Map<Place, { id: number; values: Set<string> }>): number | undefined {
  const key = value.join(" ");
  const v = proof.at(id).find((x) => x.value.join(" ") === key);
  // (a value has come from where it was before: the way back ends)
  for (let from = v?.origin.from; v && from; from = proof.originIn(from, v.id)?.from) {
    const g = "place" in from ? wrong.get(l.places[from.place]!) : undefined;
    if (g?.values.has(key)) return g.id;
  }
  return undefined;
}

function route(l: Lowered, proof: Proof, v: number, origin: Origin): Step[] {
  const steps: Step[] = [];
  for (let o: Origin | undefined = origin; o;) {
    const node = l.at[o.f]![o.n]!, from: From | undefined = o.from;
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
