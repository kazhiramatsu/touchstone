// What is so as long as nothing happens that there is no rule for.
//
// For some things nobody can say here what comes of them: a name put on one of the library's functions, a key that may be no number on an
// array of numbers. Where one of them may happen, as far as can be seen, there is no answer for the program. But most often it does not: it
// is one place, to which a value could come that never does. So the place says that it does not, and all else is asked again.
//
// - It is made of what the lowering has written, as with `--first` (src/first.ts), and the kernel knows nothing of it. In front of the
//   instruction the things of the kind that has no rule go to a place of their own (`lost`), and the instruction gets the others. Until the
//   first of them comes there, a run is one of this program.
// - Whatever may still come to `lost` is told, with the answer. The answer stays "cannot tell": what it says of the rest is so on that condition.
// - A condition that is never kept would make anything true. So something else has to be able to stand there, or there is no answer as before.
import type ts from "typescript";
import { type AVal, type Instr, type PKind, type Program, type Test } from "./ir.ts";
import type { Lowered } from "./lower.ts";
import type { Held, Proof } from "./prove.ts";

/** What has no rule at the node, and where what would do it goes. */
export interface Provided { lost: number; why: string; node: ts.Node }

const TYPEOF: Record<PKind, string> = { num: "number", str: "string", bool: "boolean", big: "bigint", sym: "symbol" };
/** Of which kind the value is: a test that lets all of these through, and none of another. */
function kindOf(p: Program, v: AVal): Test | undefined {
  const of = (c: number, its: "library" | "theirs", others: "maker" | "prototype"): Test => ["made", p.classes[c]!.library ? its : others];
  switch (v[0]) {
    case "fn": return ["body", v[1]];
    case "cls": return of(v[1], "library", "maker");
    case "proto": return of(v[1], "theirs", "prototype");
    case "shared": case "typed": case "outside": return ["made", v[0]];
    case "nums": return ["made", "numbers"];
    case "obj": return ["made", "literal"];
    case "arr": return ["arr"];
    case "prim": case "const": return ["typeof", TYPEOF[v[1]]];
    default: return undefined;
  }
}

/** The instruction that the value comes from, back over all the places that have handed it on. */
function beginning(proof: Proof, { id, origin }: Held): string {
  const at = proof.back(origin.from, id).at(-1) ?? origin;
  return `${at.f} ${at.n}`;
}

/** The same program, in which nothing gets to an instruction that there is no rule for. Undefined where that cannot be said, or would say nothing. */
export function providing(l: Lowered, proof: Proof): Lowered | undefined {
  const { program: p } = l, fns = p.fns.map((f) => ({ ...f, code: [...f.code] })), at = l.at.map((ns) => [...ns]), places = [...l.places], home = [...p.home], provided = [...l.provided!];
  const wants = new Map<string, { f: number; n: number; operand: number; numbered: boolean; gapped: Set<number>; tests: Map<string, { test: Test; truth: boolean; whys: Set<string> }> }>();
  for (const { f, n, why, of } of proof.gaps) {
    // (what the library writes for itself stands nowhere in the program's text)
    if (!of || l.library.has(f)) return undefined;
    const test: Test | undefined = of.value === undefined ? ["typeof", "number"] : kindOf(p, of.value), where = `${f} ${n} ${of.operand}`;
    if (!test) return undefined;
    let all = wants.get(where);
    if (!all) wants.set(where, (all = { f, n, operand: of.operand, numbered: of.value === undefined, gapped: new Set(), tests: new Map() }));
    if (of.id !== undefined) all.gapped.add(of.id);
    const key = `${of.value !== undefined} ${JSON.stringify(test)}`;
    let one = all.tests.get(key);
    if (!one) all.tests.set(key, (one = { test, truth: of.value !== undefined, whys: new Set() }));
    one.whys.add(why);
  }
  const anew = new Map<Instr, Instr[]>();
  // (filter operand 1 before splitting an instruction on operand 2 for an array of numbers)
  for (const { f, n, operand, numbered, gapped, tests } of [...wants.values()].sort((a, b) => Number(a.numbered) - Number(b.numbered))) {
    const i = fns[f]!.code[n]!, node = at[f]![n]!, first = i[operand as 1] as number;
    // (something from outside that comes from where one of them does may be that one, and is no other)
    const here = proof.at(first), stays = (h: Held): boolean => [...tests.values()].every(({ test, truth }) => proof.passes(h.id, test, !truth));
    if (!numbered && here.some((h) => !gapped.has(h.id) && !stays(h))) return undefined;
    if (numbered && here.some((h) => stays(h) && h.value[0] === "outside")) return undefined;
    const without = new Set(here.filter((h) => !stays(h)).map((h) => beginning(proof, h)));
    if (!here.some((h) => stays(h) && !(h.value[0] === "outside" && without.has(beginning(proof, h))))) return undefined;
    const place = (): number => { home.push(f); return places.push({ name: "", kind: "value", node, goal: undefined, home: f }) - 1; };
    let from = first;
    for (const { test, truth, whys } of tests.values()) {
      const lost = place(), to = place();
      fns[f]!.code.push(["assume", lost, from, test, truth], ["assume", to, from, test, !truth]);
      at[f]!.push(node, node);
      for (const why of whys) provided.push({ lost, why, node });
      from = to;
    }
    if (numbered && proof.at(p.fns[f]!.code[n]![1] as number).some((h) => h.value[0] !== "nums")) {
      const asNums = place(), notNums = place(), target = i[1] as number;
      fns[f]!.code.push(["assume", asNums, target, ["made", "numbers"], true], ["assume", notNums, target, ["made", "numbers"], false]);
      at[f]!.push(node, node);
      const now = i.map((x, j) => (j === 1 ? asNums : j === operand ? from : x)) as unknown as Instr;
      const rest = i.map((x, j) => (j === 1 ? notNums : x)) as unknown as Instr;
      fns[f]!.code[n] = now;
      fns[f]!.code.push(rest);
      at[f]!.push(node);
      anew.set(i, [now, rest]);
    } else {
      const now = i.map((x, j) => (j === operand ? from : x)) as unknown as Instr;
      fns[f]!.code[n] = now;
      anew.set(i, [now]);
    }
  }
  const into = (i: Instr): Instr[] => { const next = anew.get(i); return next ? next.flatMap(into) : [i]; };
  const all = (of: ReadonlySet<Instr>): Set<Instr> => new Set([...of].flatMap(into));
  return { ...l, program: { ...p, fns, home }, places, at, provided, direct: all(l.direct), byCallers: all(l.byCallers), fromJson: all(l.fromJson), libraryBy: new Map([...l.libraryBy].flatMap(([i, by]) => into(i).map((j) => [j, by] as const))) };
}
