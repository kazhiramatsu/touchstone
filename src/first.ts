// What goes wrong first (`--first`).
//
// Wherever the program says a type, what is plainly of another kind than that type goes no further here, as if a test stood there that
// throws: a function where a list of routes is said to be, an array where a text is. So one value that is not what its type says stays one
// open goal, and does not get to every place behind it; without that, everything can come together in a large program, and none of it has an
// answer. What this says of the program as it is written, without any test: the first value of a run that a type does not allow stands at one
// of the places that are told. Until it does, each step of the run is one of the program with the tests, and what is proved of that holds.
//
// - It is made of what the lowering has written, and the kernel knows nothing of it. The place that has a goal keeps it, and holds all that
//   gets there; behind it stands another, which takes over what passes (`assume`), and which everybody reads.
// - Whatever does not get past a place is told there (`heldBack`), be it allowed or not: so nothing depends on what `ways` makes of a type. A
//   test may be content with too much, for what passes and is not what the type says is told as well, and goes on. And it may ask for more than
//   the type does: a function is a `Record<string, T>` as long as nothing else stands in it, and where a dictionary is meant it is none.
// - Undefined and null pass everywhere. TypeScript itself gives them where the types have none (`xs[i]`), programs test them, and to do anything
//   with them throws, so that they do not get far.
import ts from "typescript";
import { target, tyAcceptsNullish, type Instr, type PKind, type Ty } from "./ir.ts";
import type { Lowered, Place } from "./lower.ts";
import type { Held, Proof } from "./prove.ts";
import { objectMembers, primMembers } from "./tables.ts";

/** One thing that is asked of a value. */
export type Asked = ["typeof", string] | ["arr"] | ["has", string] | ["inst", number];
/** A value passes where all of these hold, of one of several ways. */
export type Way = readonly Asked[];
/** Behind the place with the goal: the place of what has passed, and how. */
export interface Stop { behind: number; ways: readonly Way[] }

const TYPEOF: Record<PKind, string> = { num: "number", str: "string", bool: "boolean", big: "bigint", sym: "symbol" };
const PRIMS = Object.keys(TYPEOF) as PKind[];
/** So many ways are gone through for a value, and so many names asked of an object. */
const MANY = 16, NAMES = 6;

/** How what the type allows passes, with undefined and null aside: undefined, where anything does. */
export function ways(types: readonly Ty[], t: number, inside: readonly number[] = []): readonly Way[] | undefined {
  if (inside.includes(t)) return undefined;
  const ty = types[t]!, next = [...inside, t];
  switch (ty[0]) {
    case "any": case "made": return undefined;
    case "never": case "undef": case "null": return [];
    case "object": return [[["typeof", "object"]], [["typeof", "function"]]];
    case "prim": case "lit": return [[["typeof", TYPEOF[ty[1]]]]];
    case "like": return [[["typeof", "number"]]];
    case "cls": return ty[1].map((c): Way => [["inst", c]]);
    case "arr": case "tuple": return [[["arr"]]];
    case "fn": case "ctor": return [[["typeof", "function"]]];
    case "obj": {
      // (a symbol's name is no text, and a text with half a character is spelled in another way: neither is asked for)
      // (nor is a name that may give undefined: the object need not have it)
      const need = ty[1].filter(([, may, u]) => !may && !tyAcceptsNullish({ types: types as Ty[] }, u, "undef")).map(([k]) => k), has = need.filter((k) => !objectMembers.has(k) && !/[\ue000\ue001]/.test(k)).slice(0, NAMES).map((k): Asked => ["has", k]);
      const prims = PRIMS.filter((p) => need.every((k) => primMembers[p].has(k) || objectMembers.has(k)));
      if (ty[2] !== null && !need.length) return [[["typeof", "object"]]];
      return [[["typeof", "object"], ...has], [["typeof", "function"], ...has], ...prims.map((p): Way => [["typeof", TYPEOF[p]]])];
    }
    case "union": {
      const all = ty[1].map((u) => ways(types, u, next));
      return all.includes(undefined) ? undefined : few(all.flat() as Way[]);
    }
    case "inter": {
      let all: readonly Way[] | undefined;
      for (const u of ty[1]) { const more = ways(types, u, next); if (more) all = few(all === undefined ? more : all.flatMap((a) => more.map((b) => [...a, ...b]))) ?? all; }
      return all;
    }
  }
}
const few = (all: readonly Way[]): readonly Way[] | undefined => { const each = [...new Map(all.map((w) => [JSON.stringify(w), w])).values()]; return each.length <= MANY ? each : undefined; };

/** The same program, in which nothing gets past a place that is plainly not what its type says. */
export function stopping(l: Lowered): Lowered {
  const { program: p } = l, fns = p.fns.map((f) => ({ ...f, code: [...f.code] })), at = l.at.map((ns) => [...ns]), places = [...l.places], home = [...p.home];
  const stops = new Map<number, Stop>(), theirAsking = new Set(l.theirAsking), resultless = new Set(l.resultless), pairs = new Set([...l.pairs.values()].flat());
  const classes = new Map<number, number>(), around = new Map<number, number>(), writes = new Map<number, [f: number, n: number][]>();
  for (const [f, { code }] of fns.entries()) for (const [n, i] of code.entries()) {
    const d = target(i);
    if (d !== undefined) { const all = writes.get(d); if (all) all.push([f, n]); else writes.set(d, [[f, n]]); }
    if (i[0] === "fn") around.set(i[2], f);
    if (i[0] === "cls") {
      classes.set(i[2], i[1]);
      const c = p.classes[i[2]]!;
      for (const g of [c.init, c.ctor, ...c.members.flatMap((m) => (m[1] === "method" ? [m[2]] : [m[2], m[3]]))]) if (g !== null) around.set(g, f);
    }
  }
  /** Does the function's code know the class? (One of a function's own is another in each of its calls.) */
  const knows = (f: number, c: number): boolean => {
    const q = classes.get(c);
    for (let g: number | undefined = q === undefined ? undefined : f; g !== undefined; g = around.get(g)) if (g === home[q!]) return true;
    return false;
  };
  const place = (f: number, node: ts.Node, of?: Place): number => { home.push(f); return places.push(of ?? { name: "", kind: "value", node, goal: undefined, home: f }) - 1; };
  for (const [q, its] of l.places.entries()) {
    const f = home[q]!;
    // (what a field holds is asked of the objects, and nobody reads it from there. `this` is what the call hands over, or what a
    // constructor above has returned)
    // (the functions of an `accessor` are written nowhere, and no test could stand in them)
    // (nor could a test stand between a list that is spread and one of its elements: where the function is the program's its parameter has one)
    if (its.goal === undefined || its.kind === "field" || its.kind === "this" || ts.isSpreadElement(its.node) || l.library.has(f) || pairs.has(f)) continue;
    // (nothing gets to the result of a function that only throws, and the array of the rest is one, whatever the call gave)
    if (!writes.has(q) && !fns[f]!.params.includes(q)) continue;
    // (what gets a name right behind where it is made has it from the beginning on for the kernel, and Node does not find it there yet)
    const all = ways(p.types, its.goal)?.map((w) => w.filter(([what, k]) => what !== "has" || !l.soon.has(k as string)));
    if (!all || !all.every((w) => w.every((t) => t[0] !== "inst" || knows(f, t[1])))) continue;
    const fn = fns[f]!, code: Instr[] = [], first = place(f, its.node, its);
    places[q] = { ...its, kind: "value", goal: undefined };
    if (theirAsking.has(q)) theirAsking.add(first);
    if (resultless.has(q)) resultless.add(first);
    for (const [g, n] of writes.get(q) ?? []) { const i = fns[g]!.code[n]!; fns[g]!.code[n] = [i[0], first, ...i.slice(2)] as unknown as Instr; }
    fn.params = fn.params.map((x) => (x === q ? first : x));
    const none = place(f, its.node);
    code.push(["null", none], ["assume", q, first, ["typeof", "undefined"], true], ["assume", q, first, ["same", none], true]);
    for (const w of all) {
      let from = first;
      for (const [k, t] of w.entries()) { const to = k === w.length - 1 ? q : place(f, its.node); code.push(["assume", to, from, t[0] === "inst" ? ["inst", classes.get(t[1])!] : t, true]); from = to; }
    }
    fn.code.push(...code);
    at[f]!.push(...code.map(() => its.node));
    stops.set(first, { behind: q, ways: all });
  }
  return { ...l, program: { ...p, fns, home }, places, at, theirAsking, resultless, stops };
}

/** What stands at the place and does not get past it. */
export function heldBack(l: Lowered, proof: Proof, q: number): readonly Held[] {
  const stop = l.stops.get(q);
  if (!stop) return [];
  const there = new Set(proof.at(stop.behind).map((h) => h.id));
  return proof.at(q).filter((h) => !there.has(h.id));
}
