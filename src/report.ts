// What a result says, for people and for programs.
import { says, unkept } from "./keeps.ts";
import ts from "typescript";
import { joinOf } from "./bundle.ts";
import { position, type GoalResult, type Result, type Stray } from "./check.ts";
import { passed, SAYS, type Broken } from "./form.ts";
import { formatTy, SYMBOLS } from "./ir.ts";
import { Files, nameOf, type Calls, type Reached } from "./calls.ts";
import { frame, heading, type Look, type Mark } from "./frame.ts";
import { claimant } from "./lower.ts";
import type { Breach, Premise } from "./premises.ts";

const KIND: Record<string, string> = { this: "`this` of", parameter: "the parameter", variable: "the variable", field: "the field", result: "the result of", claim: "the cast", given: "what is given by", nonnull: "the assertion", receiver: "the object of", answer: "what comes of", argument: "the argument", stored: "what is stored in", left: "what is left behind by" };

function title(r: Result, g: GoalResult): string {
  const p = g.place;
  const name = p.kind === "this" || p.kind === "result" ? r.lowered.program.fns[p.home]!.name : p.name;
  return `${KIND[p.kind]} \`${name}\``;
}
/** What is taken for granted of whoever calls a library. */
const KEPT = "  as long as whoever calls it keeps to its types, puts nothing in place of a method and calls none on anything else, leaves no\n  hole in an array, takes nothing out of an array or a dictionary that it has got from here, makes no tuple shorter nor a list that\n  is being gone through, hands over no function, no array and nothing of the library's where its type tells of none, and hands\n  over or gives back no object under two of them, nor one that changes or calls back when it is read, gone through, made a text\n  or stored into, or that inherits what its type says it has (a copy would not have that)";
/** A name, and a symbol as it is written. */
const spelled = (k: string): string => `\`${[...SYMBOLS].find(([, at]) => at === k)?.[0].replace(/.+/, "[Symbol.$&]") ?? k}\``;
const either = (ks: readonly string[]): string => (ks.length > 6 ? [...ks.slice(0, 5).map(spelled), "another name"] : ks.map(spelled)).join(", ").replace(/, ([^,]*)$/, " or $1");
const LEFT = ";\n  they only look into what they get as `unknown` or `any`, and hand it back, catch what is\n  thrown to them, and change nothing that every program has.\n  Something open may give them what its type does not allow, and they may hand that on: the rest holds until then";
/** The guards of callers that are asked, as the certificate has it. */
const guards = (r: Result): string[] => [...new Set(r.lowered.guards.flatMap(({ name, at }) => (r.proof.at(at).length ? [name] : [])))].sort();
/** What an answer for a library takes for granted, beside what it always does. */
export interface Conditions { unnamed: readonly string[]; plain: readonly string[]; lookedFor: readonly string[]; parting: readonly string[]; beside: readonly string[]; instanceOnly: readonly string[]; namedBeside: readonly string[]; elsewhere: readonly string[]; extended: readonly string[]; guards: readonly string[]; inLists: boolean; halves: boolean; numbers: boolean }
export function conditions(r: Result): Conditions {
  const { unnamed, plain, searched, parting, beside, instanceOnly, namedBeside, elsewhere, extended, halves, numbersHeld } = r.lowered;
  return { unnamed, plain, lookedFor: [...searched.names], parting, beside, instanceOnly, namedBeside, elsewhere, extended, guards: guards(r), inLists: searched.lists.size > 0, halves: Boolean(halves), numbers: numbersHeld.some((q) => r.proof.at(q).length) };
}
/** What several of them do. */
const together = (all: readonly Conditions[]): Conditions => {
  const every = (of: (c: Conditions) => readonly string[]): string[] => [...new Set(all.flatMap(of))].sort(), some = (of: (c: Conditions) => boolean): boolean => all.some(of);
  return { unnamed: every((c) => c.unnamed), plain: every((c) => c.plain), lookedFor: every((c) => c.lookedFor), parting: every((c) => c.parting), beside: every((c) => c.beside), instanceOnly: every((c) => c.instanceOnly), namedBeside: every((c) => c.namedBeside), elsewhere: every((c) => c.elsewhere), extended: every((c) => c.extended), guards: every((c) => c.guards), inLists: some((c) => c.inLists), halves: some((c) => c.halves), numbers: some((c) => c.numbers) };
};
const kept = (l: Conditions): string => KEPT + (l.unnamed.length ? `,\n  nor one with a method ${l.unnamed.map(spelled).join(" or ")} that its type does not name` : "") + (l.plain.length ? `,\n  nor for one of these one that is not the library's own, or that has more than its type tells of: ${l.plain.map((k) => `\`${k}\``).join(", ")}` : "") + (l.lookedFor.length ? `,\n  nor hands over, gives back or throws as \`unknown\` or \`any\`, by itself or in something else, where\n  ${either(l.lookedFor)} is looked for, something that is changed afterwards or that has one of the module's own things in it` : "") + (l.inLists ? `,\n  nor, where \`every\` is asked of a list, one that is changed afterwards or that has one of the module's own things in it` : "") + (l.parting.length ? `,\n  nor as one type of a union something with a name that only another of them has: ${l.parting.map((k) => `\`${k}\``).join(", ")}` : "") + (l.beside.length ? `,\n  nor an object that has something under one of these names where its type does not name it, and puts nothing there: ${either(l.beside)}` : "") + (l.instanceOnly.length ? `,\n  nor uses of one of these, where \`instanceof\` alone says that it is one, what has to do with its type parameters: ${l.instanceOnly.map((k) => `\`${k}\``).join(", ")}` : "") + (l.halves ? ",\n  and stores nothing into a thing of one type of a union that only another of them allows" : "") + (l.namedBeside.length ? `,\n  and stores nothing by a name that it has worked out where the type names what stands there: ${either(l.namedBeside)}` : "") + (l.numbers ? ",\n  and stores nothing into an array of numbers that it has as something else" : "") + (l.elsewhere.length ? `;\n  and what it has from elsewhere is what is declared of that, and keeps to its types as they do: ${l.elsewhere.map((k) => `\`${k}\``).join(", ")}` : "") + (l.extended.length ? `;\n  and while one of these makes an instance it shows it to nobody and calls nothing that a class below it has, and it gives back no other object: ${l.extended.map((k) => `\`${k}\``).join(", ")}` : "") + (l.guards.length ? `;\n  and what they say of something that they are asked about is so, and stays so, and they change nothing while they look: ${l.guards.map((k) => `\`${k}\``).join(", ")}` : "") + LEFT;
/** What a goal asks for. */
export const asked = (r: Result, goal: number): string => formatTy(r.lowered.program, goal, r.lowered.typeNames, r.lowered.copies);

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

/** What of a library nobody calls, as far as can be seen, so that it was asked by itself (`Meant.alone`), in the order of the text. */
function alone(r: Result): { name: string; at: ts.Node }[] {
  const { alone: all, fnOf, classOf, program } = r.lowered, is = (n: ts.Node): boolean => all?.has(claimant(n)) === true;
  return [...[...fnOf].filter(([n]) => is(n) && !ts.isConstructorDeclaration(n)).map(([n, f]) => nameOf(n, program.fns[f]!.name)), ...[...classOf].filter(([n]) => is(n)).map(([n, c]) => ({ name: `new ${program.classes[c]!.name}`, at: n }))].sort((a, b) => a.at.pos - b.at.pos);
}
/** Where a library breaks the form, and which open goals come from there: a goal with none of them may be one that TypeScript lets through by itself, or one that cannot be shown here. */
export function formOf(r: Result): { all: readonly Broken[]; behind: ReadonlyMap<GoalResult, readonly Broken[]>; harm: ReadonlySet<Broken> } {
  const { form: all, program, at } = r.lowered;
  /** Where something is done that leaves holes in these lists. (In a copy they are from the first one, which nobody has followed: any that has left one, then.) */
  let left: { node: ts.Node; lists: ReadonlySet<number> }[] | undefined;
  const holesOf = (q: number): ts.Node[] => {
    left ??= program.fns.flatMap(({ code }, f) => code.flatMap((i, n) => (i[0] === "setIndex" && !i[4] || i[0] === "delete" || i[0] === "set" && i[2] === "length" ? [{ node: at[f]![n]!, lists: new Set(r.proof.at(i[1]).map(({ id }) => id)) }] : [])));
    const those = r.proof.at(q).map(({ id }) => id), by = left.filter(({ lists }) => those.some((v) => lists.has(v)));
    return passed(all, by.map(({ node }) => node)).length ? by.map(({ node }) => node) : all.flatMap(({ kind, node }) => (kind === "hole" || kind === "delete" ? [node] : []));
  };
  const behind = new Map(r.goals.filter((g) => g.verdict === "open").map((g) => [g, passed(all, [g.place.node, ...g.strays.flatMap((s) => s.route.flatMap((x) => [x.node, ...(x.through === undefined || !all.length ? [] : holesOf(x.through))]))])]));
  return { all, behind, harm: new Set([...behind.values()].flat()) };
}
const quoted = ({ node }: Broken): string => { const text = node.getText().replace(/\s+/g, " "); return `\`${text.length > 60 ? `${text.slice(0, 57)}...` : text}\``; };
function broken(r: Result, { all, harm }: ReturnType<typeof formOf>): string[] {
  if (!r.lowered.promised) return [];
  const places = (n: number): string => `${n} ${n === 1 ? "place" : "places"}`, listed = (bs: readonly Broken[]): string[] => [...bs.slice(0, 40).map((b) => `    ${position(b.node)}  ${quoted(b)} ${SAYS[b.kind]}`), ...(bs.length > 40 ? [`    and ${bs.length - 40} more`] : [])];
  if (r.status === "cannot tell" && !r.goals.length) return all.length ? ["", `  the module takes somebody's word for a type at ${places(all.length)}, and it cannot be told here which of them matter:`, ...listed(all)] : [];
  const bad = all.filter((b) => harm.has(b));
  const others = all.length - bad.length, fine = others ? `(at ${places(others)}${bad.length ? " more" : ""} it takes somebody's word for a type, and nothing that is open comes from there)` : "";
  if (!bad.length) return ["", `  the module keeps to the form in which types can be believed${fine && ` ${fine}`}`];
  return ["", `  the module does not keep to the form in which types can be believed at ${places(bad.length)}:`, ...listed(bad), ...(fine ? [`    ${fine}`] : [])];
}

/** So many steps of a long way are shown where it begins, and where it ends. */
const BEGINS = 4, ENDS = 3;
/** A step of the way, as it is said below its place. */
const stepped = (what: string): string => (what === "made" ? "made here" : what.startsWith("`") ? `goes into ${what}` : /^(an?) (element|accessor|key|value)$/.test(what) ? `goes on as ${what}` : what);
/** An open goal in the text of the program: what has to stand there, what else can, and by which way it comes there. */
function framed(r: Result, g: GoalResult, notes: readonly string[], look: Look): string[] {
  // (what comes by one way is said at once)
  const ways = new Map<string, Stray[]>();
  for (const s of g.strays) { const way = s.route.map((x) => `${x.what} ${x.node.pos} ${x.node.end}`).join(); ways.set(way, [...(ways.get(way) ?? []), s]); }
  const out: string[] = [], own = (text: string): string => named(r, text), listed = (ss: readonly Stray[]): string => ss.map((s) => s.name).join(", ").replace(/, ([^,]*)$/, " or $1");
  for (const [i, ss] of [...ways.values()].entries()) {
    const { route } = ss[0]!, left = route.length > BEGINS + ENDS + 1 ? route.length - BEGINS - ENDS : 0;
    const steps = route.flatMap((x, n): Mark[] => (left && n >= BEGINS && n < BEGINS + left ? [] : [{ node: x.node, says: own(`${route.length > 1 ? `${n + 1}: ` : ""}${stepped(x.what)}`) }]));
    const more = [...(left ? [`the steps ${BEGINS + 1} to ${BEGINS + left} of its way are left out`] : []), ...ss.flatMap((s) => (s.against ? [own(`${ss.length > 1 ? `of ${s.name}: ` : ""}its ${s.against}`)] : []))];
    if (i === 0) out.push(heading("error", own(`${title(r, g)} has to be ${asked(r, g.place.goal!)}`), look), ...frame([{ node: g.place.node, says: own(`it can be ${listed(ss)}`), main: true, result: g.place.kind === "result" }, ...steps], [...more, ...notes], look));
    else out.push(heading("note", own(`it can also be ${listed(ss)}`), look), ...frame(steps, more, look));
  }
  return ways.size ? out : [heading("error", own(`${title(r, g)} has to be ${asked(r, g.place.goal!)}`), look), ...frame([{ node: g.place.node, says: "", main: true, result: g.place.kind === "result" }], notes, look)];
}

/** The answer. (With a look the places are shown in the text of the program.) */
export function report(name: string, r: Result, look?: Look): string {
  const gaps = r.gaps.slice(0, 20), none = [`${name}: cannot tell`, ...(r.fault ? [`  a fault of touchstone: ${r.fault}`] : []),
    ...gaps.flatMap((g) => (look ? ["", heading("error", named(r, `no rule for ${g.why}`), look), ...frame([{ node: g.node, says: "", main: true }], [], look)] : [`  ${position(g.node)}  no rule for ${g.why}`])), ...(r.gaps.length > 20 ? [...(look ? [""] : []), `  and ${r.gaps.length - 20} more`] : [])];
  if (r.status === "cannot tell" && !r.goals.length) return [...none, ...broken(r, formOf(r))].join("\n");
  const count = (v: GoalResult["verdict"]): number => r.goals.filter((g) => g.verdict === v).length, open = count("open"), unreached = count("unreached"), tests = r.goals.filter((g) => g.verdict === "tested"), throwing = r.goals.filter((g) => g.verdict === "throws"), part = r.goals.filter((g) => g.verdict === "in part"), groups = causes(r);
  const out = [`${r.status === "cannot tell" ? `${[...none, ""].join("\n")}\n  as long as none of that happens` : name}: ${r.goals.length} goals, ${count("proved")} proved${part.length ? `, ${part.length} in part` : ""}${unreached ? `, ${unreached} never reached` : ""}${open ? `, ${open} open from ${groups.length} ${groups.length === 1 ? "cause" : "causes"}` : ""}${tests.length ? `, if ${tests.length} ${tests.length === 1 ? "is" : "are"} tested as the program runs` : ""}${throwing.length ? `, and ${throwing.length} may throw` : ""}`];
  const form = formOf(r);
  out.push(...broken(r, form));
  const not = unkept(r.lowered, r.proof);
  if (not.length) out.push("", `  it does not keep to all that is asked of whoever calls a library, towards ${r.lowered.singly ? "other modules" : "what it has from elsewhere"}: the types there may be wrong from then on:`, ...not.slice(0, 40).map((u) => `    ${position(u.node)}  ${says(u)}`), ...(not.length > 40 ? [`    and ${not.length - 40} more`] : []));
  const by = alone(r), one = by.length === 1;
  if (by.length) out.push("", `  nobody calls ${one ? "this" : "these"}, as far as can be seen, so ${one ? "it was" : "they were"} asked for whoever does, with what the types say:`, `    ${by.slice(0, 20).map(({ name, at }) => `${name} ${position(at)}`).join(", ")}${by.length > 20 ? `, and ${by.length - 20} more` : ""}`);
  for (const { goal: g, rest } of groups) {
    const notes: string[] = [];
    if (!look) out.push("", `  ${position(g.place.node)}  ${title(r, g)} has to be ${asked(r, g.place.goal!)}`);
    if (!look) for (const s of g.strays) {
      const steps = s.route.map((x) => `${x.what} ${position(x.node)}`);
      out.push(`      it can be ${s.name}`, ...(s.against ? [`        its ${s.against}`] : []), `        ${steps.length > 8 ? [...steps.slice(0, 4), "...", ...steps.slice(-3)].join(", ") : steps.join(", ")}`);
    }
    if (g.others) notes.push(`and ${g.others} more`);
    const by = r.lowered.promised ? form.behind.get(g)! : [];
    if (by.length) notes.push(`for the form is not kept at ${by.slice(0, 4).map((b) => position(b.node)).join(", ")}${by.length > 4 ? `, and ${by.length - 4} more` : ""}`);
    else if (r.lowered.promised) notes.push("though the form is kept on its way: TypeScript lets this through by itself, or it cannot be shown here");
    if (rest.length) notes.push(`and so ${rest.length === 1 ? "is" : "are"} open: ${rest.slice(0, 6).map((h) => `${title(r, h)} ${position(h.place.node)}`).join("; ")}${rest.length > 6 ? `; and ${rest.length - 6} more` : ""}`);
    out.push(...(look ? ["", ...framed(r, g, notes.map((n) => named(r, n)), look)] : notes.map((n) => `      ${n}`)));
  }
  const listed = (gs: readonly GoalResult[]): string[] => gs.map((g) => `  ${position(g.place.node)}  ${title(r, g)} has to be ${asked(r, g.place.goal!)}, and can be ${g.strays.slice(0, 4).map((s) => s.name).join(", ")}${g.strays.length > 4 ? ", ..." : ""}`);
  if (tests.length) out.push("", "  to be tested:", ...listed(tests));
  if (throwing.length) out.push("", "  may throw, as JavaScript does by itself where there is nothing:", ...listed(throwing));
  if (part.length) {
    // (by the types: there are few of them)
    const by = new Map<string, GoalResult[]>();
    for (const g of part) { const t = asked(r, g.place.goal!); by.set(t, [...(by.get(t) ?? []), g]); }
    out.push("", "  proved in part, for the type says more than is asked here:", ...[...by].slice(0, 20).map(([t, gs]) => `  ${gs.slice(0, 4).map((g) => position(g.place.node)).join(", ")}${gs.length > 4 ? `, and ${gs.length - 4} more` : ""}  ${t}`), ...(by.size > 20 ? [`  and ${by.size - 20} more types`] : []));
  }
  if (r.lowered.stops.size) out.push("", "  the rest is so until something of another kind than its type says stands at one of these places: what comes of that is not told (--first)");
  if (r.lowered.onlyClasses) out.push("", "  only of classes, and undefined and null go through as any of them");
  if (r.lowered.promised && !r.lowered.singly) out.push("", kept(conditions(r)));
  return named(r, out.join("\n"));
}

/** What is kept of the answer for one of several modules. */
export interface Single { name: string; status: Result["status"]; goals: number; proved: number; part: number; open: number; causes: number; unkept: number; takes: Conditions }
export function single(name: string, r: Result): Single {
  const count = (v: GoalResult["verdict"]): number => r.goals.filter((g) => g.verdict === v).length;
  return { name, status: r.status, goals: r.goals.length, proved: count("proved"), part: count("in part"), open: count("open"), causes: causes(r).length, unkept: unkept(r.lowered, r.proof).length, takes: conditions(r) };
}
/** What the answers say together, each of which was asked for by itself. */
export function singles(all: readonly Single[]): string {
  const sum = (of: (s: Single) => number): number => all.reduce((n, s) => n + of(s), 0), named = (these: readonly Single[]): string => these.map(({ name }) => name).join(", ");
  const part = sum((s) => s.part), open = sum((s) => s.open), from = sum((s) => s.causes), unknown = all.filter((s) => s.status === "cannot tell"), not = all.filter((s) => s.unkept);
  return [`${all.length} ${all.length === 1 ? "module" : "modules"}, each by itself: ${sum((s) => s.goals)} goals, ${sum((s) => s.proved)} proved${part ? `, ${part} in part` : ""}${open ? `, ${open} open from ${from} ${from === 1 ? "cause" : "causes"}` : ""}`,
    ...(unknown.length ? [`  it cannot tell of ${named(unknown)}`] : []), ...(not.length ? [`  not all that is asked of whoever calls a library is kept towards the others in ${named(not)}`] : []),
    "", "  what a module has from another one was taken for what that is declared to be there, which is asked of the other one;", "  that each keeps towards the others what follows was looked at only where it takes something away or changes what every module has",
    "", kept(together(all.map((s) => s.takes)))].join("\n");
}

/** The text with the names that the modules have themselves. */
const named = (r: Result, text: string): string => { const names = joinOf(r.file)?.names; return names?.size ? text.replace(/[\w$]+/g, (w) => names.get(w) ?? w) : text; };
export function json(path: string, r: Result): object { return JSON.parse(named(r, JSON.stringify(entry(path, r)))) as object; }
function entry(path: string, r: Result): object {
  const form = formOf(r), number = new Map(form.all.map((b, i) => [b, i]));
  const provided = r.status === "cannot tell" && r.goals.length > 0;
  return { file: path, status: r.status, fault: r.fault, ...(r.lowered.stops.size && { first: true }), gaps: r.gaps.map((g) => ({ at: position(g.node), why: g.why })), ...(provided && { provided: true }), causes: causes(r).length,
    ...(r.lowered.promised && { form: form.all.map((b) => ({ at: position(b.node), to: position(b.node, true), kind: b.kind, says: SAYS[b.kind], ...((r.status !== "cannot tell" || r.goals.length > 0) && { harm: form.harm.has(b) }) })) }),
    ...((r.lowered.fromThere.length || r.lowered.singly) && { unkept: unkept(r.lowered, r.proof).map((u) => ({ at: position(u.node), to: position(u.node, true), kind: u.is, says: says(u), from: u.from })) }),
    // (`x.m().m()` has two objects that begin at one place and are asked for one member: only the end tells them apart)
    ...(r.lowered.alone?.size && { alone: alone(r).map(({ name, at }) => ({ name, at: position(at) })) }),
    goals: r.goals.map((g) => ({ at: position(g.place.node), to: position(g.place.node, true), kind: g.place.kind, name: g.place.name, asks: asked(r, g.place.goal!), verdict: provided && g.verdict === "proved" ? "provided" : g.verdict, ...(r.lowered.promised && g.verdict === "open" && { form: form.behind.get(g)!.map((b) => number.get(b)!) }),
      strays: g.strays.map((s) => ({ value: s.name, ...(s.against && { against: s.against }), route: s.route.map((x) => `${x.what} ${position(x.node)}`) })) })) };
}

/** The same for a tool that goes by it: with what the answer is about, and what it takes for granted of the program (`tested`: that it tests its casts) and of whoever calls it. */
export function checkOf(path: string, r: Result): object { return { format: CHECK, ...json(path, r), library: r.lowered.promised, ...(r.lowered.singly && { apart: true }), tested: r.lowered.tested, classes: r.lowered.onlyClasses, files: new Files(r).list() }; }
/** (With another number where what a reader of an earlier one goes by is no longer so.) */
export const CHECK = "touchstone check 1";

/** The functions of a program, each with the calls that do not keep to its types. */
export function premisesReport(name: string, r: Result, all: readonly Premise[]): string {
  const holds = all.filter((p) => p.verdict === "holds"), open = all.filter((p) => p.verdict === "open"), never = all.filter((p) => p.verdict === "unreached"), list = (ps: readonly Premise[]): string => ps.map((p) => `\`${p.name}\` ${p.at}`).join(", ");
  const out = [`${name}: ${all.length} ${all.length === 1 ? "function" : "functions"}, ${holds.length} called only with what the types say${open.length ? `, ${open.length} also with something else` : ""}${never.length ? `, ${never.length} never called` : ""}`];
  const says = (b: Breach): string[] => (b.hands.length ? b.hands.slice(0, 5).map((h) => `        \`${b.parameter}\` has to be ${b.asks}, ${h.nothing ? "and nothing is handed over" : h.unclear ? `and whether ${h.value} is that is not known` : `and can be ${h.value}${h.against ? `, whose ${h.against}` : ""}`}${h.route.length ? `: ${h.route.length > 8 ? [...h.route.slice(0, 4), "...", ...h.route.slice(-3)].join(", ") : h.route.join(", ")}` : ""}`)
    : [`        \`${b.parameter}\` has to be ${b.asks}: this call cannot be told from others`]).concat(b.hands.length > 5 ? [`        and ${b.hands.length - 5} more`] : []);
  for (const p of open) {
    const bad = p.calls.filter((c) => !c.keeps);
    out.push("", `  \`${p.name}\` ${p.at}: its types are kept by ${p.calls.length - bad.length} of ${p.calls.length} ${p.calls.length === 1 ? "call" : "calls"}, and not by`);
    for (const c of bad.slice(0, 20)) out.push(`      ${c.at ?? "code from outside"}`, ...c.breaks.flatMap(says));
    if (bad.length > 20) out.push(`      and ${bad.length - 20} more`);
  }
  if (holds.length) out.push("", `  only with what the types say: ${list(holds)}`);
  if (never.length) out.push("", `  never called: ${list(never)}`);
  if (r.lowered.promised) out.push("", kept(conditions(r)));
  return named(r, out.join("\n"));
}
/** The functions of a program, each with the places from which it can be called. */
export function callsReport(name: string, r: Result, { functions: all, unknown }: Calls): string {
  const count = all.reduce((n, c) => n + c.calls.length, 0), never = all.filter((c) => !c.calls.length && !c.outside);
  const as = (c: Reached): string => (c.how !== "library" ? HOW[c.how] : `called by ${c.by === undefined ? "the library or the language" : `\`${c.by}\``}${c.arguments?.length ? `, as ${c.arguments.map((a) => `argument ${a + 1}`).join(" or ")}` : ""}`);
  const out = [`${name}: ${all.length} ${all.length === 1 ? "function" : "functions"}, called from ${count} ${count === 1 ? "place" : "places"}${never.length ? `, ${never.length} never called` : ""}`];
  for (const c of all) if (!never.includes(c)) out.push("", `  \`${c.name}\` ${position(c.named)}`, ...c.calls.map((x) => `      ${position(x.at)}  ${as(x)}`), ...(c.outside ? ["      and code from outside may call it"] : []));
  if (never.length) out.push("", `  never called: ${never.map((c) => `\`${c.name}\` ${position(c.named)}`).join(", ")}`);
  if (unknown.length) out.push("", "  something is called of which nothing is known, whatever else is:", ...unknown.map((x) => `      ${position(x.at)}  ${as(x)}`));
  if (r.lowered.promised) out.push("", kept(conditions(r)));
  return named(r, out.join("\n"));
}
const HOW: Record<Exclude<Reached["how"], "library">, string> = { call: "called", new: "called by `new`", super: "called by `super`", get: "read", set: "stored in" };
/** The same for another tool. Where it cannot tell all of them there is no list, which is something else than an empty one. */
export function callsOf(path: string, r: Result, all: Calls | null): object {
  const at = new Files(r), { gaps, fault } = json(path, r) as { gaps: unknown; fault: unknown }, call = ({ at: n, how, by, receiver, arguments: as }: Reached): object => ({ at: at.span(n), how, ...(how === "library" && { by: by ?? null, receiver: receiver ? at.span(receiver) : null, arguments: as ?? [] }) });
  return { ...(JSON.parse(named(r, JSON.stringify({ format: CALLS, file: path, status: all ? "complete" : "cannot tell", library: r.lowered.promised, files: at.list(),
    functions: all && all.functions.map((c) => ({ name: c.name, at: at.span(c.node), named: at.span(c.named), outside: c.outside, calls: c.calls.map(call) })), unknown: all && all.unknown.map(call) }))) as object), fault, gaps };
}
/** (With another number where what a reader of an earlier one goes by is no longer so.) */
export const CALLS = "touchstone calls 1";
export function premisesOf(path: string, r: Result, all: readonly Premise[]): object {
  const { gaps, fault } = json(path, r) as { gaps: unknown; fault: unknown };
  return { ...(JSON.parse(named(r, JSON.stringify({ file: path, status: r.status === "cannot tell" ? r.status : all.some((p) => p.verdict === "open") ? "open" : "holds", functions: all }))) as object), fault, gaps };
}
