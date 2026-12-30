// What a type asks for, held to random types and values: whatever is proved to be of its type is so where Node has made it, and what
// is proved in part is at least what README.md says of that.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { Random } from "./programs.ts";

const HEAD = `class A { one: number = 1; m(): number { return 1; } }
class A1 extends A { two: number = 2; }
class B { one: number = 1; m(): number { return 1; } }
class Box<T> { v: T; constructor(v: T) { this.v = v; } }
enum E { a, b, c = 5 }
enum One { a = 3 }
enum Minus { a = -1, b = 1 << 3 }
enum S { a = "x", b = "y" }
enum M { a, b = "y" }
interface More extends A { two: number }
`;
type Simple = "any" | "unknown" | "void" | "never" | "undefined" | "null" | "number" | "string" | "boolean" | "bigint" | "symbol" | "object";
type Ty = Simple | ["lit", string] | ["union" | "inter", Ty[]] | ["tuple", [t: Ty, how: "" | "?" | "..."][], readonly: boolean] | ["arr", Ty, readonly: boolean] | ["obj", [k: string, optional: boolean, t: Ty][], index: Ty | undefined]
  | ["class", "A" | "A1" | "B" | "More"] | ["box" | "map" | "set" | "fn", Ty] | ["typeof", "A" | "A1" | "B"] | ["enum", "E" | "One" | "Minus" | "S" | "M"] | ["template", string] | ["called", Ty, [string, Ty]] | ["named", number];
const ENUMS = { E: { a: 0, b: 1, c: 5 }, One: { a: 3 }, Minus: { a: -1, b: 8 }, S: { a: "x", b: "y" }, M: { a: 0, b: "y" } } as const;
const literal = (t: string): unknown => { const m = /^(\w+)\.(\w+)$/.exec(t); return m ? (ENUMS as Record<string, Record<string, unknown>>)[m[1]!]![m[2]!] : t.endsWith("n") ? BigInt(t.slice(0, -1)) : JSON.parse(t); };

class Types {
  readonly named: Ty[] = [];
  /** Those of which TypeScript says that nothing is of them: `undefined & { k: string }`. */
  readonly nothing = new Set<Ty>(["never"]);
  private readonly r: Random;
  constructor(r: Random) { this.r = r; }
  /** A type; `deep` is how many it stands in. */
  of(deep = 0): Ty {
    const r = this.r, inner = (): Ty => this.of(deep + 1), some = <X>(n: number, x: () => X): X[] => Array.from({ length: n }, x);
    if (deep > 2 || r.below(3) === 0) return r.pick<Ty>(["number", "string", "boolean", "undefined", "null", "bigint", "symbol", "object", r.pick<Ty>(["any", "unknown", "void", "never"]), ["lit", "1"], ["lit", "-1"], ["lit", "\"s\""], ["lit", "true"], ["lit", "2n"], ["lit", "-2n"], ["lit", "E.b"], ["lit", "M.a"], ["lit", "S.a"], ["lit", "One.a"],
      ["class", "A"], ["class", "A"], ["class", "A1"], ["class", "B"], ["class", "More"], ["typeof", "A"], ["typeof", "A1"], ["enum", "E"], ["enum", "One"], ["enum", "Minus"], ["enum", "S"], ["enum", "M"], ["template", "s"]]);
    return r.pick<() => Ty>([
      () => ["union", some(2 + r.below(2), inner)], () => ["union", some(2 + r.below(3), () => this.of(3))], () => ["union", [["lit", "E.a"], ["lit", "E.b"], ...(r.below(2) ? [["lit", "E.c"] as Ty] : []), ...(r.below(2) ? [this.of(3)] : [])]],
      () => ["inter", [["obj", [["k", r.below(3) === 0, inner()]], undefined], ["obj", [["l", r.below(3) === 0, inner()]], undefined]]], () => ["inter", [this.of(3), ["obj", [["k", r.below(3) === 0, inner()]], undefined]]],
      () => { const fixed = some(r.below(3), (): [Ty, ""] => [inner(), ""]), last = r.below(4); return ["tuple", last === 0 ? [...fixed, [inner(), "?"]] : last === 1 ? [...fixed, [inner(), "..."]] : last === 2 && r.below(2) ? [...fixed, [inner(), "..."], [inner(), ""]] : fixed, r.below(4) === 0]; },
      () => ["arr", inner(), r.below(3) === 0], () => ["obj", this.members(inner), r.below(6) ? undefined : inner()], () => ["obj", this.members(inner), undefined], () => ["obj", [], inner()],
      () => ["box", inner()], () => ["map", inner()], () => ["set", inner()], () => ["fn", inner()], () => ["called", inner(), ["k", inner()]], ...(this.named.length ? [(): Ty => ["named", r.below(this.named.length)]] : []),
    ])();
  }
  private members(inner: () => Ty): [string, boolean, Ty][] { return ["k", "l", "length", "0"].filter((_, i) => this.r.below(i < 2 ? 3 : 8) < 2 - Number(i > 1)).map((k) => [k, this.r.below(3) === 0, inner()]); }
  private body(t: Extract<Ty, ["obj", ...unknown[]]>): string { return `{ ${[...t[1].map(([k, o, u]) => `${k}${o ? "?" : ""}: ${this.show(u)}`), ...(t[2] ? [`[k: string]: ${this.show(t[2])}`] : [])].join("; ")} }`; }
  declared(): string { return this.named.map((u, k) => `interface N${k} ${this.body(u as Extract<Ty, ["obj", ...unknown[]]>)}\n`).join(""); }
  show(t: Ty): string {
    const show = (u: Ty): string => this.show(u);
    if (typeof t === "string") return t;
    switch (t[0]) {
      case "lit": return t[1];
      case "union": return `(${t[1].map(show).join(" | ")})`;
      case "inter": return `(${t[1].map(show).join(" & ")})`;
      case "tuple": return `${t[2] ? "readonly " : ""}[${t[1].map(([u, how]) => (how === "?" ? `${show(u)}?` : how ? `...${show(u)}[]` : show(u))).join(", ")}]`;
      case "arr": return t[2] ? `ReadonlyArray<${show(t[1])}>` : `Array<${show(t[1])}>`;
      case "obj": return t[1].length > 0 && !t[2] && t[1].every(([, o]) => o) ? `Partial<{ ${t[1].map(([k, , u]) => `${k}: ${show(u)}`).join("; ")} }>` : !t[1].length && t[2] ? `Record<string, ${show(t[2])}>`
        : this.body(t);
      case "class": case "enum": return t[1];
      case "box": return `Box<${show(t[1])}>`;
      case "map": return `Map<string, ${show(t[1])}>`;
      case "set": return `Set<${show(t[1])}>`;
      case "fn": return `(() => ${show(t[1])})`;
      case "called": return `{ (): ${show(t[1])}; ${t[2][0]}: ${show(t[2][1])} }`;
      case "typeof": return `typeof ${t[1]}`;
      case "template": return `\`${t[1]}\${string}\``;
      case "named": return `N${t[1]}`;
    }
  }
  /** Something that is of the type, mostly. */
  value(t: Ty, deep = 0): string {
    const r = this.r, of = (u: Ty): string => this.value(u, deep + 1);
    if (deep && r.below(12) === 0) return this.any();
    if (typeof t === "string") return t === "number" ? r.pick(["1", "7", "-1", "0.5", "NaN", "5"]) : t === "string" ? r.pick(["\"s\"", "\"x\"", "\"\""]) : t === "boolean" ? r.pick(["true", "false"]) : t === "bigint" ? "2n" : t === "symbol" ? "Symbol.iterator" : t === "undefined" || t === "null" ? t : t === "object" ? r.pick(["{}", "[]", "new A()", "A", "() => 1"]) : this.any();
    switch (t[0]) {
      case "lit": return t[1];
      case "union": return of(r.pick(t[1]));
      case "inter": { const all = t[1].map((u) => (typeof u === "object" && u[0] === "obj" ? u[1] : [])).flat(); return typeof t[1][0] === "object" && t[1][0][0] === "obj" ? this.object(all, deep) : r.below(2) ? of(t[1][0]!) : this.object(all, deep); }
      case "tuple": return `[${t[1].flatMap(([u, how]) => (how === "?" ? (r.below(2) ? [of(u)] : []) : how ? Array.from({ length: r.below(3) }, () => of(u)) : [of(u)])).join(", ")}${r.below(12) ? "" : `, ${this.any()}`}]`.replace("[, ", "[");
      case "arr": return `[${Array.from({ length: r.below(4) }, () => of(t[1])).join(", ")}]`;
      case "obj": return this.object(t[1], deep, t[2]);
      case "class": return r.pick({ A: ["new A()", "new A1()"], A1: ["new A1()", "new A1()", "new A()"], B: ["new B()", "new B()", "new A()"], More: ["new A1()", "new A()"] }[t[1]]);
      case "box": return `new Box(${of(t[1])})`;
      case "map": return `new Map([["s", ${of(t[1])}]])`;
      case "set": return `new Set([${of(t[1])}])`;
      case "fn": return `(() => (${of(t[1])}))`;
      case "called": return r.below(4) ? `Object.assign(() => (${of(t[1])}), { ${t[2][0]}: ${of(t[2][1])} })` : `() => (${of(t[1])})`;
      case "typeof": return r.pick(["A", "A1", "B"]);
      case "enum": return r.pick([...Object.keys(ENUMS[t[1]]).map((k) => `${t[1]}.${k}`), ...Object.values(ENUMS[t[1]]).map((x) => JSON.stringify(x)), "2", "\"z\""]);
      case "template": return r.pick([`"${t[1]}"`, `"${t[1]}1"`, "\"other\""]);
      case "named": return deep > 6 ? this.any() : of(this.named[t[1]]!);
    }
  }
  private object(members: readonly [string, boolean, Ty][], deep: number, index?: Ty): string {
    return `{ ${[...members.flatMap(([k, o, u]) => (this.r.below(o ? 2 : 12) ? [`${k}: ${this.value(u, deep + 1)}`] : [])), ...(index && this.r.below(3) ? [`q: ${this.value(index, deep + 1)}`] : []), ...(this.r.below(8) ? [] : [`z: ${this.any()}`])].join(", ")} }`;
  }
  private any(): string { return this.r.pick(["1", "\"s\"", "undefined", "null", "true", "{}", "[]", "new A()", "new A1()", "new B()", "{ k: 1 }", "[1, \"s\"]", "() => 1", "A", "new Map()", "new Box(1)", "2n", "Symbol.iterator", "0", "\"y\"", "{ k: 1, l: \"s\", length: 1 }"]); }
  /** Is it of the type? With `least`, only as far as is asked of what is proved in part. */
  is(t: Ty, x: unknown, has: Record<string, new () => object>, least: boolean): boolean {
    const is = (u: Ty, y: unknown): boolean => this.is(u, y, has, least), get = (k: string): unknown => (Object(x) as Record<string, unknown>)[k], thing = (typeof x === "object" && x !== null) || typeof x === "function";
    if (typeof t === "string") return t === "any" || t === "unknown" || t === "void" || (t === "never" ? false : t === "null" ? x === null : t === "object" ? thing : typeof x === t);
    switch (t[0]) {
      // (the one member of an enum is the enum, and so are all of them)
      case "lit": return x === literal(t[1]) || (t[1] === "One.a" && is(["enum", "One"], x));
      case "union": return t[1].some((u) => is(u, x)) || (["a", "b", "c"].every((k) => t[1].some((u) => u[0] === "lit" && u[1] === `E.${k}`)) && is(["enum", "E"], x));
      case "inter": {
        // (no text and no number has a `k`: of what is said to be one that has it, only the first is asked)
        const plain = t[1].filter((u) => ["string", "number", "boolean", "bigint"].includes(u as string) || ["lit", "enum", "template"].includes(u[0]));
        const branded = least && plain.length > 0 && t[1].some((u) => u[0] === "obj" && (u[1] as [string, boolean, Ty][]).some(([, optional]) => !optional));
        return t[1].includes("any") || (branded ? plain : t[1]).every((u) => is(u, x));
      }
      case "tuple": {
        if (!Array.isArray(x)) return false;
        const at = t[1].findIndex(([, how]) => how === "..."), behind = at < 0 ? 0 : t[1].length - at - 1;
        if (least && behind) return x.every((y) => t[1].some(([u]) => is(u, y)));
        if (at < 0 && x.length > t[1].length) return false;
        const must = t[1].filter(([, how]) => how === "").length;
        return x.length >= must && [...x].every((y, i) => { const [u, how] = at < 0 || i < at ? t[1][i]! : i >= x.length - behind ? t[1][i - x.length + t[1].length]! : t[1][at]!; return (how === "?" && y === undefined) || is(u, y); });
      }
      // (`never[]` is what TypeScript says of an empty list before anybody has said what comes into it: it is asked to be a list)
      case "arr": return Array.isArray(x) && ((least && this.nothing.has(t[1])) || [...x].every((y) => is(t[1], y)));
      case "obj": return x !== undefined && x !== null && t[1].every(([k, o, u]) => (o && get(k) === undefined) || is(u, get(k))) && (!t[2] || (thing && Object.values(x).every((y) => is(t[2]!, y))));
      case "class": return t[1] === "More" ? x instanceof has["A"]! && typeof get("two") === "number" : x instanceof has[t[1]]!;
      case "box": return x instanceof has["Box"]! && is(t[1], get("v"));
      // (what they hold is asked where it is read, and what a function gives where it is called)
      case "map": return x instanceof Map;
      case "set": return x instanceof Set;
      case "fn": return typeof x === "function" && !/^class/.test(String(x));
      case "called": return typeof x === "function" && !/^class/.test(String(x)) && is(t[2][1], get(t[2][0]));
      case "typeof": return x === has[t[1]] || (typeof x === "function" && x.prototype instanceof has[t[1]]!);
      case "enum": return least && !("b" in ENUMS[t[1]] && typeof (ENUMS[t[1]] as { b?: unknown }).b === "string") ? typeof x === "number" : (Object.values(ENUMS[t[1]]) as unknown[]).includes(x);
      case "template": return typeof x === "string" && (least || x.startsWith(t[1]));
      case "named": return is(this.named[t[1]]!, x);
    }
  }
}

/** So many places are proved, and so many in part, of so many that get what they ask for. */
const PROVED = [736, 16, 752];
export function wrongTypes(from = 1, many = 30, places = 40): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, part = 0, all = 0;
  for (let n = 0; n < many; n++) {
    const t = new Types(r), asks: { t: Ty; value: string; generic: boolean }[] = [];
    // (some name themselves, and those before them)
    for (let k = 0; k < 4; k++) { const at = t.named.length; t.named.push("any"); const members = (): [string, boolean, Ty][] => [["k", r.below(3) === 0, t.of(1)], ["l", true, ["named", at]]]; t.named[at] = ["obj", members(), undefined]; }
    for (let k = 0; k < places; k++) { const u = t.of(), v = r.below(6) ? u : t.of(); asks.push({ t: u, value: t.value(v), generic: r.below(8) === 0 }); }
    const lists: Ty[] = [], walk = (u: unknown): void => { if (Array.isArray(u)) { if (u[0] === "arr" && typeof u[1] === "object") lists.push(u[1] as Ty); u.forEach(walk); } };
    walk([t.named, asks.map((a) => a.t)]);
    const text = `${HEAD}${t.declared()}${lists.map((u, k) => `type Of${k} = ${t.show(u)};\n`).join("")}${asks.map((a, k) => (a.generic ? `(<T extends ${t.show(a.t)}>() => { const v${k}: T = (${a.value}) as any; })();` : `const v${k}: ${t.show(a.t)} = (${a.value}) as any;`)).join("\n")}`;
    const { program, source } = load("types.ts", text), result = checkSource(program, source);
    if (result.status === "cannot tell") { wrong.push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}`); continue; }
    for (const s of source.statements) if (ts.isTypeAliasDeclaration(s) && /^Of\d+$/.test(s.name.text) && program.getTypeChecker().getTypeAtLocation(s.name).flags & ts.TypeFlags.Never) t.nothing.add(lists[Number(s.name.text.slice(2))]!);
    const says = new Map<number, string>();
    for (const g of result.goals) if (ts.isVariableDeclaration(g.place.node) && /^v\d+$/.test(g.place.name)) says.set(Number(g.place.name.slice(1)), g.verdict);
    const [xs, has] = new Function(ts.transpile(`${HEAD}return [[${asks.map((a) => a.value).join(",\n")}], { A, A1, B, Box }];`, { target: ts.ScriptTarget.ES2022 }))() as [unknown[], Record<string, new () => object>];
    asks.forEach((a, k) => {
      const v = says.get(k), whole = t.is(a.t, xs[k], has, false), least = t.is(a.t, xs[k], has, true);
      if (v === "unreached" || (v === "proved" && !whole) || (v === "in part" && !least)) wrong.push(`${v}: ${a.value} is a ${t.show(a.t)}${/N\d/.test(t.show(a.t)) ? `\n${t.declared()}` : ""}`);
      if (whole) { all++; if (v === "proved" || v === undefined) proved++; else if (v === "in part") part++; else if (process.env["SHOW"]) console.log(`${v}: ${a.value} is a ${t.show(a.t)}`); }
    });
  }
  if (from === 1 && (proved !== PROVED[0] || part !== PROVED[1] || all !== PROVED[2])) wrong.push(`${proved} are proved and ${part} in part of ${all}, not ${PROVED[0]} and ${PROVED[1]} of ${PROVED[2]}`);
  return wrong;
}
if (process.argv[1]?.endsWith("/types.ts")) { const w = wrongTypes(Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 30), Number(process.argv[4] ?? 40)); console.log(w.length, w.sort((a, b) => a.length - b.length).slice(0, 8).join("\n\n")); }
