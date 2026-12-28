// What a proof about a function takes for granted, held against the program that calls it: that every call hands over what
// the types of its parameters say.
//
// A tool that proves a function against a contract (for every `x: bigint` ...) says nothing of a call that hands it something
// else, and TypeScript lets such calls through. Here each function has an answer, and where that is no, the calls.
//
// "Holds" is the kernel's word, and so is "keeps" of a call: either the goal of the parameter is proved, or that of what
// stands at the call where it is handed over is. What a call can hand over instead is read off the certificate.
import ts from "typescript";
import { describe, position, route, type Result } from "./check.ts";
import { handsOn, receives, target, tyAcceptsNullish, type Instr, type Program, type Ty } from "./ir.ts";
import { ask, type Goal } from "./kernel.ts";
import type { Place } from "./lower.ts";
import type { Held } from "./prove.ts";
import { asked } from "./report.ts";

/** Something that a call can hand over and that the parameter's type does not allow, and the way it takes to the call. (`nothing`: the
 *  call has too few arguments. `unclear`: the type says more than is asked here, and what is asked the value is.) */
export interface Handed { value: string; nothing?: true; unclear?: true; route: string[] }
export interface Breach {
  /** The parameter's name, or `this`. */
  parameter: string;
  /** What its type asks for. */
  asks: string;
  /** Empty where nothing in particular is known: the call cannot be told from others that enter the function in the same way. */
  hands: Handed[];
}
export interface Call {
  /** Where the call stands, or, of one that the library makes, the place in the program that has it do so; or none, where code that
   *  nobody knows may call it. */
  at: string | null;
  keeps: boolean;
  breaks: Breach[];
}
export interface Premise {
  at: string;
  name: string;
  /** "unreached": nothing calls it. */
  verdict: "holds" | "open" | "unreached";
  calls: Call[];
}

/** What the instruction hands over for `this` and for the first parameters, where it says so itself. (Not a spread, nor what
 *  `f.call(o, x)` makes of its arguments.) */
function hands(i: Instr): { self?: number; given: readonly number[] } | undefined {
  switch (i[0]) {
    case "call": return i[5] === undefined ? { self: i[3], given: i[4] } : undefined;
    case "callm": return i[5] === undefined && !receives(i[3]) ? { self: i[2], given: i[4] } : undefined;
    case "callSuper": return i[6] === undefined ? { self: i[2], given: i[5] } : undefined;
    // (`this` is what the call itself makes)
    case "new": case "super": return i[4] === undefined ? { given: i[3] } : undefined;
    case "get": return { self: i[2], given: [] };
    case "set": return { self: i[1], given: handsOn(i) };
    default: return undefined;
  }
}

/** What the program calls the function: by its own name, or that of the variable or the property that it is written for. */
export function nameOf(n: ts.Node, name: string): { name: string; at: ts.Node } {
  const own = ts.getNameOfDeclaration(n as ts.Declaration);
  if (own && own.parent === n) return { name, at: own };
  let up = n.parent;
  while (ts.isParenthesizedExpression(up) || ts.isAsExpression(up) || ts.isSatisfiesExpression(up)) up = up.parent;
  const by = (ts.isVariableDeclaration(up) || ts.isPropertyAssignment(up) || ts.isPropertyDeclaration(up)) && up.name;
  return by ? { name: by.getText(), at: by } : { name, at: n };
}

/** One of the function's own places that a call fills. `nth`: which argument it is, or `this`. */
interface Taken { place: Place; q: number; ty: number; nth: number | "this"; may: boolean }

/** For each function of the program, in the order of the text. (Of a program that has an answer.) */
export function premises(r: Result, kernel = ask): Premise[] {
  const { lowered: l, proof } = r, { cert } = proof, { fns } = l.program;
  const text = new Map<number, ts.Node>([...l.fnOf].map(([n, f]) => [f, n])), verdicts = new Map(r.goals.map((g) => [g.id, g.verdict]));
  const slots = new Map<number, Map<number, number>>();
  for (const [x, q, s] of cert.place) { let of = slots.get(x); if (!of) slots.set(x, (of = new Map())); of.set(q, s); }
  const at = (x: number, q: number): readonly number[] => { const s = slots.get(x)?.get(q); return s === undefined ? [] : cert.sets[s]!; };
  const entered = new Map<number, { x: number; n: number | null }[]>();      // by the context
  for (const [x, n, , , , y] of cert.enter) { const all = entered.get(y); if (all) all.push({ x, n }); else entered.set(y, [{ x, n }]); }
  const contexts = new Map<number, number[]>();
  for (const [y, [f]] of cert.ctxs.entries()) if (y > 0) contexts.set(f, [...(contexts.get(f) ?? []), y]);
  const outer = new Set(cert.outer.map(([, , y]) => y));

  const asking = new Map<number, number[]>();                 // by the function
  l.places.forEach(({ home, goal, kind }, q) => { if (goal !== undefined && (kind === "parameter" || kind === "this")) { const all = asking.get(home); if (all) all.push(q); else asking.set(home, [q]); } });
  /** What the parameters of the function ask of a call. (`may`: one with a default may be left out.) */
  const takes = (f: number, node: ts.Node): Taken[] => (asking.get(f) ?? []).flatMap((q): Taken[] => {
    const place = l.places[q]!;
    if (place.goal === undefined || (place.kind === "this" && q !== fns[f]!.self)) return [];
    const ty = l.whole.get(place.goal) ?? place.goal;
    if (place.kind === "this") return [{ place, q, ty, nth: "this", may: false }];
    const p = place.node as ts.ParameterDeclaration, ps = (node as ts.FunctionLikeDeclaration).parameters.filter((a) => !(ts.isIdentifier(a.name) && a.name.text === "this"));
    return [{ place, q, ty, nth: ps.indexOf(p), may: p.initializer !== undefined }];
  });

  const written = new Set(fns.flatMap(({ code }) => code.flatMap((i) => target(i) ?? [])));

  // the types that the kernel is asked for beside the program's own: those of the parameters that may be left out
  const types: Ty[] = [...l.program.types], orUndefined = new Map<number, number>();
  const maybe = (ty: number): number => { let u = orUndefined.get(ty); if (u === undefined) { orUndefined.set(ty, (u = types.length + 1)); types.push(["undef"], ["union", [ty, u - 1]]); } return u; };
  const goals: Goal[] = [], goalOf = new Map<string, number>();
  const wants = (q: number, ty: number): number => { const k = `${q} ${ty}`; let j = goalOf.get(k); if (j === undefined) { goalOf.set(k, (j = goals.length)); goals.push([q, ty]); } return j; };

  /** One way into the function: the instruction, and the place that it hands over for each parameter that is not proved to get
   *  what it asks for anyway (`undefined`: nothing, where that is allowed; "unknown": the instruction does not say). */
  interface Way { x: number; n: number | null; y: number; needs: { t: Taken; from: number | "nothing" | "unknown"; goal?: number }[] }
  const found = [...text].sort(([, a], [, b]) => a.getStart(r.file) - b.getStart(r.file)).map(([f, node]) => {
    const open = takes(f, node).filter((t) => verdicts.get(t.q) !== "proved" && verdicts.get(t.q) !== "unreached"), ways: Way[] = [];
    for (const y of contexts.get(f) ?? []) for (const { x, n } of outer.has(y) ? [{ x: 0, n: null }] : entered.get(y) ?? []) {
      const i = n === null ? undefined : fns[cert.ctxs[x]![0]]!.code[n]!, h = i && hands(i);
      ways.push({ x, n, y, needs: open.map((t) => {
        const from = !h ? "unknown" : t.nth === "this" ? h.self ?? "unknown" : (t.place.node as ts.ParameterDeclaration).dotDotDotToken ? "unknown" : h.given[t.nth] ?? "nothing";
        // (what the instruction hands over has to have come in: where it has not, this is no call of that kind)
        const into = t.nth === "this" ? t.q : fns[f]!.params[t.nth]!;
        if (typeof from !== "number") return { t, from };
        const all = new Set(at(y, into));
        return at(x, from).every((v) => all.has(v)) ? { t, from, goal: wants(from, t.may ? maybe(t.ty) : t.ty) } : { t, from: "unknown" };
      }) });
    }
    return { f, node, open, ways };
  });
  const verdict = goals.length ? kernel({ ...l.program, types } satisfies Program, goals, cert) : { accepted: true, proved: [] };
  if (!verdict.accepted) throw new Error("the kernel refuses the certificate that it has accepted");

  /** The call's place in the text; where the library makes it, those from which the program has come to that. */
  const callers = (x: number, n: number | null): (ts.Node | undefined)[] => {
    const out: ts.Node[] = [], seen = new Set<number>(), look = (x: number, n: number | null): void => {
      if (n === null) return;
      const f = cert.ctxs[x]![0];
      if (!l.library.has(f)) { out.push(l.at[f]![n]!); return; }
      if (seen.has(x)) return;
      seen.add(x);
      for (const e of entered.get(x) ?? []) look(e.x, e.n);
    };
    look(x, n);
    return out.length ? [...new Set(out)] : [undefined];
  };
  const said = (t: Taken, from: number | "nothing" | "unknown", x: number, y: number, node: ts.Node | undefined): Handed[] => {
    if (from === "nothing") return [{ value: "undefined", nothing: true, route: [] }];
    const q = from === "unknown" ? t.q : from, here = new Set(from === "unknown" ? at(y, t.q) : at(x, from));
    const all = proof.at(q).filter((h: Held) => here.has(h.id) && !proof.satisfies(h.id, t.ty) && !(t.may && h.value[0] === "undef"));
    // (something from outside may be any primitive too)
    const out = all.find((h) => h.value[0] === "outside"), bad = out ? [out, ...all.filter((h) => !["outside", "undef", "null", "prim", "const"].includes(h.value[0]))] : all;
    return [...new Map(bad.map((h) => [describe(h.value, l, proof), h])).entries()].map(([value, h]) => ({ value, ...(proof.satisfies(h.id, t.place.goal!) && { unclear: true as const }), route: route(l, proof, h.id, h.origin, node ?? t.place.node).map((s) => `${s.what} ${position(s.node)}`) }));
  };
  /** Does something stand where the function takes the parameter that is not allowed there? (Not where the function gives that place
   *  something else later: then nothing says who has put it there.) */
  const taken = (f: number, t: Taken, ways: readonly Way[]): boolean => {
    const into = t.nth === "this" ? t.q : fns[f]!.params[t.nth];
    return into !== undefined && !written.has(into) && ways.some((w) => at(w.y, into).some((v) => !proof.satisfies(v, t.ty) && !(t.may && cert.vals[v]![0] === "undef")));
  };
  return found.map(({ f, node, open, ways }): Premise => {
    const calls = new Map<string | null, Call>();
    for (const w of ways) {
      const no = w.needs.filter(({ t, from, goal }) => (from === "nothing" ? !t.may && !tyAcceptsNullish(l.program, t.ty, "undef") : goal === undefined || !verdict.proved[goal]));
      for (const by of callers(w.x, w.n)) {
        const where = by ? position(by) : null, c = calls.get(where) ?? { at: where, keeps: true, breaks: [] };
        calls.set(where, c);
        for (const { t, from } of no) {
          c.keeps = false;
          const b = c.breaks.find((b) => b.parameter === t.place.name), more = said(t, from, w.x, w.y, by);
          if (!b) c.breaks.push({ parameter: t.place.name, asks: asked(r, t.place.goal!), hands: more });
          else b.hands.push(...more.filter((m) => !b.hands.some((h) => h.value === m.value)));
        }
      }
    }
    const all = [...calls.values()], { name, at: where } = nameOf(node, fns[f]!.name);
    for (const t of open) if (taken(f, t, ways) && !all.some((c) => c.breaks.some((b) => b.parameter === t.place.name))) throw new Error(`no call hands over what stands at \`${t.place.name}\` ${position(t.place.node)}`);
    return { at: position(where), name, verdict: !proof.runs(f) ? "unreached" : !open.length || all.every((c) => c.keeps) ? "holds" : "open", calls: all };
  });
}
