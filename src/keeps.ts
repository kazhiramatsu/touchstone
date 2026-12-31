// What a module does to what it has from another one, or from the environment, that whoever calls a library is asked not to do (`KEPT` in src/report.ts).
// The answer for the module takes for granted that those keep to their types, and they do that as long as it takes nothing out of what is theirs.
import type * as ts from "typescript";
import type { Program } from "./ir.ts";
import type { Lowered } from "./lower.ts";
import type { Proof } from "./prove.ts";

/** What is taken: an element behind which there is none, one of which a hole stays, or what a dictionary has under a name. */
export type Taking = "cut" | "hole" | "lost";
export interface Unkept { node: ts.Node; is: Taking; from: readonly string[] }
export const TAKES: Record<Taking, string> = { cut: "makes a list shorter", hole: "leaves a hole in a list", lost: "takes away what a type says to be there" };

/** The types of all that somebody gives who has something of these: what is in it, what a function gives, and what one hands to a function that it is given. */
function given({ types }: Program, from: Iterable<number>): Set<number> {
  const met = [new Set<number>(), new Set<number>()] as const, todo = [...from].map((id): [number, 0 | 1] => [id, 0]);
  for (let next = todo.pop(); next; next = todo.pop()) {
    const [id, side] = next, t = types[id]!, also = (ids: readonly (number | null | undefined)[], to = side): void => { for (const x of ids) if (typeof x === "number") todo.push([x, to]); };
    if (met[side].has(id)) continue;
    met[side].add(id);
    if (t[0] === "arr") also([t[1]]);
    else if (t[0] === "tuple") also([...t[1], t[2]]);
    else if (t[0] === "obj") also([...t[1].map((f) => f[2]), t[2]]);
    else if (t[0] === "cls") also([t[2]]);
    else if (t[0] === "union" || t[0] === "inter") also(t[1]);
    else if (t[0] === "fn") { also([t[4]]); also([t[1], ...t[2], t[3]], side ? 0 : 1); }
  }
  return met[0];
}

export function unkept({ program: p, at, takes, fromThere }: Lowered, proof: Proof): Unkept[] {
  if (!takes.length || !fromThere.length) return [];
  const by = new Map<string, Set<number>>();
  for (const { from, all } of fromThere) { const its = proof.at(all).flatMap(({ value: v }) => (v[0] === "typed" ? [v[1]] : [])); by.set(from, new Set([...(by.get(from) ?? []), ...given(p, its)])); }
  const mayBeUndefined = (id: number): boolean => { const t = p.types[id]!; return t[0] === "any" || t[0] === "undef" || t[0] === "union" && t[1].some(mayBeUndefined) || t[0] === "inter" && t[1].every(mayBeUndefined); };
  /** Has somebody who goes by the type nothing to say against it? */
  const isAsked = (id: number, is: Taking, k: string | null): boolean => {
    const t = p.types[id]!;
    if (t[0] === "union" || t[0] === "inter") return t[1].some((u) => isAsked(u, is, k));
    if (is !== "lost") return t[0] === "arr" ? !mayBeUndefined(t[1]) : t[0] === "tuple" && [...t[1], ...(t[2] === null ? [] : [t[2]])].some((u) => !mayBeUndefined(u));
    if (t[0] === "cls") return t[2] !== undefined && isAsked(t[2], is, k);
    if (t[0] !== "obj") return false;
    const field = t[1].find(([name]) => name === k);
    return field ? !field[1] : t[2] !== null && !mayBeUndefined(t[2]);
  };
  const all = new Map<ts.Node, Unkept>();
  for (const { f, n, on, is, k } of takes) if (proof.runs(f)) {
    const those = [...new Set(proof.at(on).flatMap(({ value: v }) => (v[0] === "typed" && isAsked(v[1], is, k) ? [v[1]] : [])))], from = [...by].flatMap(([name, its]) => (those.some((id) => its.has(id)) ? [name] : [])).sort(), node = at[f]![n]!;
    if (from.length && !all.has(node)) all.set(node, { node, is, from });
  }
  return [...all.values()].sort((a, b) => a.node.getStart() - b.node.getStart());
}
