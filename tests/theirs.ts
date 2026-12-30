// A library, held to random modules and to whoever imports them: they call, read, extend and store what the types let them, and hand
// over what these ask for. (They put nothing in place of a method of an object: that promise the report speaks of.) No place that is
// proved gets anything else than it asks for, and none that gets something is said never to be reached. The library itself makes
// nothing but an A1, 1 and "s" where the types say A, number and string, and its places ask for those: so that it shows where
// something of theirs has been forgotten.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { Random } from "./programs.ts";

type Fn = ["fn", Ty[], Ty | undefined, Ty];
type Obj = ["obj", [string, Ty][]];
type Ty = ["A"] | ["number"] | ["string"] | ["opt", Ty] | Obj | ["of", "Record" | "Partial" | "Readonly" | "Pick", Obj] | ["arr", Ty] | ["pair", Ty, Ty] | ["some", Ty, Ty] | ["any", Ty] | ["map", Ty] | ["set", Ty] | ["one", Fn, Fn] | ["both", Ty, Ty] | ["over", Fn, Fn] | ["inst", number] | ["class", number] | ["maybe", Ty] | ["method", Fn] | ["read", Ty] | ["nums", Ty] | ["either", Ty, Ty] | ["unknown"] | ["same"] | Fn;
type Access = "" | "readonly " | "protected " | "private ";
interface Class { name: string; given: Ty[]; fields: [string, Ty, Access][]; methods: [string, Fn, Access][]; accessors: [string, Ty, "get" | "set" | "both"][]; statics: [string, Fn][] }
type Exported = [string, "a value" | "a class", Ty];

// (an A1 is no class of theirs: they have one where the library has given it as an A. A B they make and hand over as an A)
const HEAD = `export class A { kind = "a"; one = 1; }
export class B extends A { num = 1; kid: A = new A1(); }
class A1 extends A { two = 2; grow(n: number, a: A): number { const q0: 1 = n as any; /*0*/ const q1: A1 = a as any; /*1*/ last = n; return n; } }
let last = 1;
new A1().grow(1, new A1());
`;
const showParams = (ps: Ty[], rest: Ty | undefined, name = "p"): string => [...ps.map((p, i) => `${name}${i}: ${show(p)}`), ...(rest ? [`...${name}r: ${show(["arr", rest])}`] : [])].join(", ");
/** What may stand in an object type alone: `k?: T` and `k(x: T): U`. */
const under = (t: Ty): Ty => (t[0] === "maybe" ? ["opt", t[1]] : t[0] === "method" ? t[1] : t);
const inObj = ([k, u]: [string, Ty]): string => (u[0] === "maybe" ? `${k}?: ${show(u[1])}` : u[0] === "method" ? `${k}(${showParams(u[1][1], u[1][2])}): ${show(u[1][3])}` : `${k}: ${show(u)}`);
/** The object type that one made of another is. */
const plain = (t: Extract<Ty, ["of", ...unknown[]]>): Obj => ["obj", t[1] === "Partial" ? t[2][1].map(([k, u]) => [k, ["maybe", under(u)]]) : t[1] === "Pick" ? t[2][1].slice(0, 1) : t[2][1]];
function show(t: Ty): string {
  switch (t[0]) {
    case "of": return t[1] === "Record" ? `Record<${t[2][1].map(([k]) => `"${k}"`).join(" | ")}, ${show(t[2][1][0]![1])}>` : `${t[1]}<${show(t[2])}${t[1] === "Pick" ? `, "${t[2][1][0]![0]}"` : ""}>`;
    case "opt": return `(${show(t[1])} | undefined)`;
    case "obj": return `{ ${t[1].map(inObj).join("; ")} }`;
    case "maybe": case "method": return show(under(t));
    case "class": return `(typeof C${t[1]})`;
    case "read": return `(readonly ${show(t[1])}[])`;
    case "nums": return `{ [n: number]: ${show(t[1])} }`;
    case "either": return `({ t: "k"; k: ${show(t[1])} } | { t: "l"; l: ${show(t[2])} })`;
    case "arr": return `${show(t[1])}[]`;
    case "pair": return `[${show(t[1])}, ${show(t[2])}]`;
    case "some": return `[${show(t[1])}, ...${show(t[2])}[]]`;
    case "any": return `{ [k: string]: ${show(t[1])} }`;
    case "map": return `Map<string, ${show(t[1])}>`;
    case "set": return `Set<${show(t[1])}>`;
    case "one": return `(${show(t[1])} | ${show(t[2])})`;
    case "both": return `(${show(t[1])} & ${show(t[2])})`;
    case "over": return `{ (${showParams(t[1][1], undefined)}): ${show(t[1][3])}; (${showParams(t[2][1], undefined)}): ${show(t[2][3])} }`;
    case "inst": return `C${t[1]}`;
    case "same": return "(<T>(x: T, f: (y: T) => number) => T)";
    case "fn": return `((${showParams(t[1], t[2])}) => ${show(t[3])})`;
    default: return t[0];
  }
}

// ----- the modules -----

/** The types of what can stand where the type is asked for. (Enough of them: those that say less than they could.) */
const fits = (s: Ty, t: Ty): boolean => show(s) === show(t) || (t[0] === "of" && fits(s, plain(t))) || (s[0] === "of" && s[1] !== "Partial" && t[0] === "obj" && fits(plain(s), t)) || t[0] === "unknown" || (t[0] === "opt" && fits(s[0] === "opt" ? s[1] : s, t[1])) || (s[0] === "arr" && t[0] === "arr" && fits(s[1], t[1])) ||
  (s[0] === "arr" && t[0] === "read" && fits(s[1], t[1])) ||
  (s[0] === "obj" && t[0] === "obj" && t[1].every(([k, u]) => s[1].some(([l, w]) => k === l && (w[0] !== "maybe" || u[0] === "maybe") && fits(under(w), under(u))))) || (s[0] === "fn" && t[0] === "one" && (fits(s, t[1]) || fits(s, t[2]))) || (s[0] === "over" && t[0] === "fn" && (fits(s[1], t) || fits(s[2], t)));

class Module {
  readonly classes: Class[] = [];
  readonly exported: Exported[] = [];
  readonly lines: string[] = [];
  sites = 2;
  private scope: [string, Ty][] = [["last", ["number"]]];
  private names = 0;
  /** The class whose text is being written: it gets at all that its instances have. */
  private inside = -1;
  private readonly fixed = new Set<string>();
  private readonly r: Random;
  constructor(r: Random) { this.r = r; }

  private type(depth = 0): Ty {
    const r = this.r, all = (): Ty => this.type(depth + 1), of = all, prop = (): Ty => r.pick<() => Ty>([all, all, all, () => ["maybe", all()], () => ["method", this.fn(depth)]])();
    if (depth > 2 || r.below(3) === 0) return r.pick<Ty>([["A"], ["A"], ["A"], ["number"], ["string"], ["opt", ["A"]]]);
    return r.pick<() => Ty>([() => ["opt", of()], () => ["obj", [["k", prop()], ["l", prop()]]], () => ["obj", [["k", prop()]]], () => ["read", of()], () => ["nums", of()], () => ["either", of(), of()], () => (this.classes.length ? ["class", r.below(this.classes.length)] : ["A"]), () => { const u = of(); return ["of", "Record", ["obj", [["k", u], ["l", u]]]]; }, () => ["of", r.pick(["Partial", "Readonly", "Pick"] as const), ["obj", [["k", of()], ["l", of()]]]], () => ["arr", of()], () => ["pair", of(), of()], () => ["some", of(), of()], () => ["any", of()], () => ["map", of()], () => ["set", of()], () => this.fn(depth), () => this.fn(depth), () => this.fn(depth),
      () => { const f = this.fn(depth); return ["one", ["fn", f[1], undefined, f[3]], ["fn", [...f[1], of()], undefined, f[3]]]; }, () => ["both", ["obj", [["k", of()]]], ["obj", [["l", of()]]]], () => ["over", ["fn", [["number"], of()], undefined, of()], ["fn", [["string"], of()], undefined, of()]], () => (this.classes.length ? ["inst", r.below(this.classes.length)] : ["A"]), () => ["unknown"], () => ["same"]])();
  }
  private fn(depth = 0): Fn { const r = this.r, of = (): Ty => this.type(depth + 1); return ["fn", Array.from({ length: r.below(3) }, of), r.below(4) ? undefined : of(), of()]; }

  /** What can be reached from the expression by its type. */
  private from(e: string, t: Ty, depth = 0): [string, Ty][] {
    const more = (f: string, u: Ty): [string, Ty][] => (depth > 1 ? [] : this.from(f, u, depth + 1));
    const here: [string, Ty][] = [[e, t]];
    switch (t[0]) {
      case "A": return here.concat(more(`${e}.one`, ["number"]));
      case "obj": return here.concat(t[1].flatMap(([k, u]) => more(`${e}.${k}`, under(u))));
      case "class": return here.concat(this.classes[t[1]]!.statics.flatMap(([k, u]) => more(`${e}.${k}`, u)));
      case "read": return here.concat(more(`${e}[0]!`, t[1]));
      case "nums": return here.concat(more(`${e}[0]!`, t[1]));
      case "of": return here.concat(plain(t)[1].flatMap(([k, u]) => more(t[1] === "Readonly" ? `${e}["${k}"]` : `${e}.${k}`, under(u))));
      case "both": return here.concat(more(e, t[1]), more(e, t[2]));
      case "arr": return here.concat(more(`${e}[0]!`, t[1]));
      case "pair": return here.concat(more(`${e}[0]`, t[1]), more(`${e}[1]`, t[2]));
      case "some": return here.concat(more(`${e}[0]`, t[1]), more(`${e}[1]!`, t[2]));
      case "any": return here.concat(more(`${e}["s"]!`, t[1]));
      case "map": return here.concat(more(`${e}.get("s")!`, t[1]));
      case "set": return here.concat(more(`[...${e}][0]!`, t[1]));
      case "opt": return here.concat(more(`${e}!`, t[1]));
      case "inst": { const c = this.classes[t[1]]!; return here.concat(c.fields.flatMap(([k, u, a]) => (a === "" || a === "readonly " || e === "this" || this.inside === t[1] ? more(`${e}.${k}`, u) : [])), c.accessors.flatMap(([k, u, a]) => (a === "set" ? [] : more(`${e}.${k}`, u))), c.methods.flatMap(([k, u, a]) => (a === "" || e === "this" ? more(`${e}.${k}`, u) : []))); }
      default: return here;
    }
  }
  private all(): [string, Ty][] { return this.scope.flatMap(([e, t]) => this.from(e, t)); }
  /** An expression of the type. */
  private give(t: Ty, depth = 0): string {
    const r = this.r;
    if (r.below(4) && depth < 4) {
      const all = this.all(), found = [...all.filter(([, s]) => fits(s, t)).map(([e]) => e), ...all.flatMap(([e, s]) => (s[0] === "fn" && fits(s[3], t) ? [`${e}(${this.args(s, depth)})`] : s[0] === "over" ? [s[1], s[2]].filter((f) => fits(f[3], t)).map((f) => `${e}(${this.args(f, depth)})`) : s[0] === "same" && !r.below(4) ? [this.same(e, t, depth)] : []))];
      if (found.length) return r.pick(found);
    }
    const of = (u: Ty): string => this.give(u, depth + 1);
    switch (t[0]) {
      case "A": return "new A1()";
      case "number": return "1";
      case "string": return "\"s\"";
      case "opt": return r.below(3) ? of(t[1]) : "undefined";
      case "obj": return `{ ${t[1].flatMap(([k, u]) => (u[0] === "maybe" && r.below(3) === 0 ? [] : [`${k}: ${of(under(u))}`])).join(", ")} }`;
      case "maybe": case "method": return of(under(t));
      case "class": return `C${t[1]}`;
      case "read": return of(["arr", t[1]]);
      case "nums": return `{ 0: ${of(t[1])} }`;
      case "either": return r.below(2) ? `{ t: "k", k: ${of(t[1])} }` : `{ t: "l", l: ${of(t[2])} }`;
      case "of": return of(plain(t));
      case "both": return `{ ...${of(t[1])}, ...${of(t[2])} }`;
      case "arr": return `[${Array.from({ length: r.below(3) }, () => of(t[1])).join(", ")}]`;
      case "pair": return `[${of(t[1])}, ${of(t[2])}]`;
      case "some": return `[${of(t[1])}, ${of(t[2])}]`;
      case "any": return `{ s: ${of(t[1])} }`;
      case "map": return `new Map([["s", ${of(t[1])}]])`;
      case "set": return `new Set([${of(t[1])}])`;
      case "one": return of(r.pick([t[1], t[2]]));
      case "unknown": return of(this.type(2));
      case "same": return "(<T>(x: T, f: (y: T) => number): T => { c(); f(x); return x; })";
      case "inst": return depth > 4 ? "null!" : `new C${t[1]}(${this.classes[t[1]]!.given.map(of).join(", ")})`;
      case "fn": return `((${this.params(t)}): ${show(t[3])} => { ${this.body(t, depth + 1)} })`;
      case "over": return `((n: any, x: any): any => { ${t.slice(1).map((f) => { const ps = this.params(f as Fn).split(/, (?=x\d+_1:)/); return `if (typeof n === "${(f as Fn)[1][0]![0]}") { const ${ps[0]} = n, ${ps[1]} = x; ${this.body(f as Fn, depth + 1)} }`; }).join(" ")} })`;
    }
  }
  /** Calls what gives back what it is handed, whatever the type. */
  private same(e: string, t: Ty, depth: number): string { const z = `z${this.names++}`; return `${e}<${show(t)}>(${this.give(t, depth + 1)}, (${z}) => { ${this.site(z, t)} return 1; })`; }
  private args(f: Fn, depth: number): string { return [...f[1].map((p) => this.give(p, depth + 1)), ...(f[2] && this.r.below(2) ? [this.give(f[2], depth + 1)] : [])].join(", "); }
  private paramsAt = 0;
  private params(f: Fn): string { return showParams(f[1], f[2], `x${this.paramsAt = this.names++}_`); }
  /** What a function does with the parameters that `params` has named. */
  private body(f: Fn, depth: number, more: [string, Ty][] = []): string {
    const outer = this.scope, x = `x${this.paramsAt}_`;
    this.scope = [...outer, ...more, ...f[1].map((p, i): [string, Ty] => [`${x}${i}`, p]), ...(f[2] ? [[`${x}r`, ["arr", f[2]]] as [string, Ty]] : [])];
    const text = `c(); ${this.statements(depth)} return ${this.give(f[3], depth)};`;
    this.scope = outer;
    return text;
  }
  /** Asks of what stands there whether it is what the library makes itself. */
  private site(e: string, t: Ty): string {
    const asks = t[0] === "A" ? "A1" : t[0] === "number" ? "1" : t[0] === "string" ? "\"s\"" : t[0] === "opt" && t[1][0] === "A" ? "A1 | undefined" : undefined;
    return asks === undefined ? "" : `{ const q${this.sites}: ${asks} = ${e} as any; /*${this.sites++}*/ }`;
  }
  /** Asks whether the list has a first one. (That may be nothing where something open gave them that, and they have handed it on.) */
  private there(list: string): string { return `{ const q${this.sites}: {} = ${list}[0] as any; /*${this.sites++} ${list}*/ }`; }
  /** Asks whether it is an array, and then for what is in there. (It only looks: they may have handed it over as something else as well.) */
  private asList(y: string): string {
    const z = `z${this.names++}`, does = this.r.pick<() => string>([() => this.site(`${y}[0]`, ["number"]), () => `const q${this.sites}: number = ${y}.length as any; /*${this.sites++}*/`, () => this.site(`${y}.map((e) => e)[0]`, ["string"]),
      () => this.site("1", ["number"]), () => `for (const ${z} of ${y}) { ${this.site(z, ["A"])} }`, () => `${y}.forEach((${z}) => { ${this.site(z, ["number"])} });`])();
    return `if (Array.isArray(${y})) { ${does} }`;
  }
  private statements(depth: number): string {
    const r = this.r, one = (): string => {
      const all = this.all(), [e, t] = r.pick<[string, Ty]>(all.length ? all : [["1", ["number"]]]);
      if (r.below(2)) return this.site(...r.pick(all.filter(([, u]) => u[0] === "A" || u[0] === "number" || u[0] === "string" || u[0] === "opt").concat([["1", ["number"]]])));
      if (t[0] === "same" && depth < 4) return `${this.same(e, this.type(2), depth)};`;
      if (depth < 4 && r.below(t[0] === "unknown" ? 2 : 12) === 0) return `{ const y: unknown = ${e}; ${this.asList("y")} }`;
      // (it may be what the library has given them as something else)
      if ((t[0] === "A" || t[0] === "unknown") && depth < 4 && r.below(2)) {
        const [c, does] = r.pick<() => [string, string]>([() => ["A1", `const q${this.sites}: 1 = y.two as any; /*${this.sites++}*/`], () => ["A1", `y.grow(${this.give(["number"], depth + 1)}, ${this.give(["A"], depth + 1)});`],
          () => ["B", this.site("y.num", ["number"])], () => ["B", this.site("y.kid", ["A"])], () => ["B", `y.num = ${this.give(["number"], depth + 1)};`], () => ["B", `y.kid = ${this.give(["A"], depth + 1)};`], () => ["B", `y.one = ${this.give(["number"], depth + 1)};`]])();
        return `{ const y: ${t[0]} = ${e}; if (y instanceof ${c}) { ${does} } }`;
      }
      if (t[0] === "fn" && depth < 4) return `${e}(${this.args(t, depth)});`;
      if (t[0] === "either" && depth < 4) { const k = r.pick(["k", "l"] as const), u = t[k === "k" ? 1 : 2], v = `y${this.names++}`; return `{ const ${v}: ${show(t)} = ${e}; if (${v}.t === "${k}") { ${r.below(3) ? this.site(`${v}.${k}`, u) : `${v}.${k} = ${this.give(u, depth + 1)};`} } }`; }
      if (t[0] === "class" && depth < 4) return `new (${e})(${this.classes[t[1]]!.given.map((p) => this.give(p, depth + 1)).join(", ")});`;
      if (t[0] === "over" && depth < 4) return `${e}(${this.args(r.pick([t[1], t[2]]), depth)});`;
      if (t[0] === "arr" && depth < 4) return r.pick([() => `${e}.push(${this.give(t[1], depth + 1)});`, () => `for (const z of ${e}) { ${this.site("z", t[1])} }`,
        // (they may have made it shorter meanwhile, or do so in what is called in between)
        () => `if (${e}.length > 0) { ${r.below(2) ? "c();" : one()} ${this.there(e)} }`, () => this.there(e)])();
      if (t[0] === "map" && depth < 4) return `${e}.set("s", ${this.give(t[1], depth + 1)});`;
      // (what can be stored to: a variable, or a property of what is no instance)
      const to = all.filter(([f]) => /^v\d+$|^last$|\.one$|\.[kl]$|\[0\]$|\["s"\]$|\.#?f\d+_\d+$/.test(f) && !this.fixed.has(f.replace(/^.*\./, "")) && !/^x\d+_\d+$/.test(f));
      if (to.length && depth < 4) { const [f, u] = r.pick(to); return `${f} = ${this.give(u, depth + 1)};`; }
      return this.site(e, t);
    };
    return Array.from({ length: r.below(5) }, () => (r.below(6) ? one() : `if (c()) { ${one()} }`)).join(" ");
  }
  private class(): void {
    const r = this.r, n = this.classes.length, some = <T>(most: number, f: (i: number) => T): T[] => Array.from({ length: r.below(most + 1) }, (_, i) => f(i)), name = `C${n}`;
    const access = (): Access => r.pick<Access>(["", "", "readonly ", "protected ", "private "]), method = (): Access => r.pick<Access>(["", "", "protected ", "private "]);
    const c: Class = { name, given: some(2, () => this.type(1)), fields: some(2, (i): [string, Ty, Access] => { const a = access(), k = `${a === "private " && r.below(2) ? "#" : ""}f${n}_${i}`; if (a === "readonly ") this.fixed.add(k); return [k, this.type(1), a]; }), methods: some(2, (i) => [`m${n}_${i}`, this.fn(1), method()]), accessors: some(1, (i) => [`g${n}_${i}`, this.type(1), r.pick(["get", "set", "both"])]), statics: some(1, (i) => [`s${n}_${i}`, this.fn(1)]) };
    // (a field is known in the class before its methods are, and those from the beginning)
    const { fields, methods, accessors } = c, own: [string, Ty] = ["this", ["inst", n]], members: string[] = [];
    this.classes.push({ ...c, fields: [], methods: [], accessors: [] });
    const given = this.params(["fn", c.given, undefined, ["A"]]), at = this.paramsAt, outer = this.scope;
    this.scope = [...outer, ...c.given.map((p, i): [string, Ty] => [`x${at}_${i}`, p])];
    this.inside = n;
    const stores = fields.map(([k, t]) => `this.${k} = ${this.give(t, 1)};`).join(" ");
    this.classes[n] = c;
    this.scope.push(own);
    members.push(...fields.map(([k, t, a]) => `${k.startsWith("#") ? "" : a}${k}: ${show(t)};`), `constructor(${given}) { ${stores} ${this.statements(1)} }`);
    this.scope = outer;
    for (const [k, f, a] of methods) members.push(`${a}${k}(${this.params(f)}): ${show(f[3])} { ${this.body(f, 1, [own])} }`);
    for (const [k, f] of c.statics) members.push(`static ${k}(${this.params(f)}): ${show(f[3])} { ${this.body(f, 1)} }`);
    for (const [k, t, a] of accessors) {
      if (a !== "set") { this.params(["fn", [], undefined, t]); members.push(`get ${k}(): ${show(t)} { ${this.body(["fn", [], undefined, t], 1, [own])} }`); }
      if (a !== "get") { const f: Fn = ["fn", [t], undefined, ["A"]], ps = this.params(f); members.push(`set ${k}(${ps}) { ${this.body(f, 1, [own]).replace(/ return [^;]*;$/, "")} }`); }
    }
    this.inside = -1;
    this.lines.push(`export class ${name} { ${members.join(" ")} }`);
    this.exported.push([name, "a class", ["inst", n]]);
    // (a copy of an instance has none of the methods, whoever has made that)
    const ks = [...methods.filter(([, , a]) => a === "").map(([k]) => k), ...accessors.map(([k]) => k)];
    if (!ks.length) return;
    this.lines.push(`export function copied${n}(x: ${name}): number { const y: any = { ...x }; ${ks.map((k, i) => `if (${i % 2 ? `!("${k}" in y)` : `y.${k} === undefined`}) { const q${this.sites}: "s" = y; /*${this.sites++}*/ }`).join(" ")} return 1; }`);
    this.exported.push([`copied${n}`, "a value", ["fn", [["inst", n]], undefined, ["number"]]]);
  }
  /** One more thing that the module has, or exports. */
  more(): void {
    const r = this.r, what = r.below(8), name = `v${this.names++}`;
    if (what === 7) {
      this.lines.push(`export function e${name}(x: unknown): number { ${this.asList("x")} ${this.asList("x")} return 1; }`);
      this.exported.push([`e${name}`, "a value", ["fn", [["unknown"]], undefined, ["number"]]]);
      return;
    }
    // (a list that both of them have: they may have made it shorter when the library reads it)
    if (what === 6) {
      const t = this.type(1), f = this.fn(1), list = `e${name}`;
      this.lines.push(`export const ${list}: ${show(["arr", t])} = [${this.give(t)}];`);
      this.scope.push([list, ["arr", t]]);
      const given = this.params(f), body = this.body(f, 0);
      this.lines.push(`export function ${list}f(${given}): ${show(f[3])} { if (${list}.length > 0) { ${r.below(2) ? "c();" : this.statements(1)} ${this.there(list)} } ${body} }`);
      this.exported.push([list, "a value", ["arr", t]], [`${list}f`, "a value", f]);
      return;
    }
    if (what === 0 && this.classes.length < 3) { this.class(); return; }
    if (what < 3) { const t = this.type(); this.lines.push(`let ${name}: ${show(t)} = ${this.give(t)};`); this.scope.push([name, t]); return; }
    const f = this.fn(), t = what === 3 ? this.type() : f;
    this.lines.push(what === 3 ? `export const e${name}: ${show(t)} = ${this.give(t)};` : `export function e${name}(${this.params(f)}): ${show(f[3])} { ${this.body(f, 0)} }`);
    this.exported.push([`e${name}`, "a value", t]);
    this.scope.push([`e${name}`, t]);
  }
}

// ----- whoever imports them -----

class Importer {
  private readonly pool = new Map<string, unknown[]>();
  /** The lists that they have made themselves. They take nothing out of any other. */
  private readonly own = new WeakSet<unknown[]>();
  private steps = 0;
  private readonly r: Random;
  private readonly classes: readonly Class[];
  private readonly has: Record<string, new (...given: unknown[]) => Record<string, unknown>>;
  constructor(r: Random, classes: readonly Class[], has: Importer["has"]) { this.r = r; this.classes = classes; this.has = has; }
  step(): void { if (++this.steps > 400) throw new Error("enough"); }
  /** Something of the type: that they have got before, or of their own. */
  private value(t: Ty, depth = 0): unknown {
    const r = this.r, old = this.pool.get(show(t)), of = (u: Ty): unknown => this.value(u, depth + 1);
    this.step();
    if (old?.length && r.below(2)) return r.pick(old);
    switch (t[0]) {
      case "A": { const x = new this.has[r.pick(["A", "B"])]!(); if (r.below(2)) x["one"] = of(["number"]); if ("num" in x && r.below(2)) { x["num"] = of(["number"]); if (depth < 5) x["kid"] = of(["A"]); } return x; }
      case "number": return r.pick([0, 1, 0.5]);
      case "string": return r.pick(["", "s", "k"]);
      case "opt": return depth > 5 || r.below(2) ? undefined : of(t[1]);
      case "obj": return Object.fromEntries(t[1].flatMap(([k, u]) => (u[0] === "maybe" && r.below(2) ? [] : [[k, of(under(u))]])));
      case "maybe": case "method": return of(under(t));
      case "class": { const C = this.has[`C${t[1]}`]!; return r.below(2) ? C : class extends C { }; }
      case "read": return of(["arr", t[1]]);
      case "nums": return depth > 5 ? {} : { [r.below(2)]: of(t[1]) };
      case "either": return r.below(2) ? { t: "k", k: of(t[1]) } : { t: "l", l: of(t[2]) };
      case "of": return of(plain(t));
      case "both": return { ...of(t[1]) as object, ...of(t[2]) as object };
      case "arr": { const xs = Array.from({ length: depth > 5 ? 0 : r.below(3) }, () => of(t[1])); this.own.add(xs); return xs; }
      case "pair": return [of(t[1]), of(t[2])];
      case "some": return [of(t[1]), ...Array.from({ length: depth > 5 ? 0 : r.below(3) }, () => of(t[2]))];
      case "any": return depth > 5 ? {} : { [r.pick(["s", "k"])]: of(t[1]) };
      case "map": return new Map(depth > 5 ? [] : [[r.pick(["s", "k"]), of(t[1])]]);
      case "set": return new Set(depth > 5 ? [] : [of(t[1])]);
      case "one": return of(r.pick([t[1], t[2]]));
      case "inst": return new this.has[`C${t[1]}`]!(...this.classes[t[1]]!.given.map(of));
      case "unknown": { const all = [...this.pool.values()].flat(); return r.below(3) === 0 ? of(["arr", ["opt", ["number"]]]) : all.length ? r.pick(all) : 1; }
      case "over": { const [a, b] = [of(t[1]), of(t[2])] as [(...given: unknown[]) => unknown, (...given: unknown[]) => unknown]; return (...given: unknown[]): unknown => (typeof given[0] === "number" ? a : b)(...given); }
      case "same": return (x: unknown, f: (y: unknown) => number): unknown => { if (r.below(2)) f(x); return x; };
      case "fn": return (...given: unknown[]): unknown => { t[1].forEach((p, i) => this.use(p, given[i], depth + 1)); for (const x of t[2] ? given.slice(t[1].length) : []) this.use(t[2]!, x, depth + 1); if (r.below(8) === 0) throw 1; return of(t[3]); };
    }
  }
  private call(f: Fn, by: (...given: unknown[]) => unknown, depth: number): void {
    const given = [...f[1].map((p) => this.value(p)), ...(f[2] ? Array.from({ length: this.r.below(3) }, () => this.value(f[2]!)) : [])];
    let got: unknown;
    try { got = by(...given); } catch (e) { this.step(); if (e instanceof RangeError) throw e; return; }
    this.use(f[3], got, depth + 1);
  }
  private member(o: Record<string, unknown>, k: string, t: Ty, how: "" | "readonly " | "get" | "set" | "both", depth: number): void {
    const r = this.r;
    if (how !== "set" && r.below(3)) this.use(t, o[k], depth + 1);
    if (how !== "get" && how !== "readonly " && r.below(2)) o[k] = this.value(t);
  }
  /** Does with something what the type lets one do. */
  use(t: Ty, x: unknown, depth = 0): void {
    const r = this.r;
    this.step();
    if (depth > 5) return;
    this.pool.set(show(t), [...(this.pool.get(show(t)) ?? []), x].slice(-4));
    switch (t[0]) {
      case "A": this.member(x as Record<string, unknown>, "one", ["number"], "", depth); return;
      case "opt": if (x !== undefined) this.use(t[1], x, depth); return;
      case "obj": for (const [k, u] of t[1]) this.member(x as Record<string, unknown>, k, under(u), u[0] === "method" ? "readonly " : "", depth); return;
      case "class": this.instance(t[1], x as new (...given: unknown[]) => Record<string, unknown>); return;
      case "read": for (const y of [...x as unknown[]]) this.use(t[1], y, depth + 1); return;
      case "nums": for (const y of Object.values(x as object)) this.use(t[1], y, depth + 1); if (r.below(2)) (x as Record<string, unknown>)["0"] = this.value(t[1]); return;
      case "either": { const o = x as Record<string, unknown>, k = o["t"] as "k" | "l"; this.member(o, k, t[k === "k" ? 1 : 2], "", depth); return; }
      case "of": for (const [k, u] of plain(t)[1]) this.member(x as Record<string, unknown>, k, under(u), t[1] === "Readonly" ? "readonly " : "", depth); return;
      case "both": this.use(t[1], x, depth); this.use(t[2], x, depth); return;
      case "pair": this.member(x as Record<string, unknown>, "0", t[1], "", depth); this.member(x as Record<string, unknown>, "1", t[2], "", depth); return;
      case "some": { const [, ...others] = x as unknown[]; this.member(x as Record<string, unknown>, "0", t[1], "", depth); for (const y of others) this.use(t[2], y, depth + 1); if (r.below(2)) (x as unknown[]).push(this.value(t[2])); if (r.below(2)) (x as unknown[])[1] = this.value(t[2]); return; }
      case "any": for (const y of Object.values(x as object)) this.use(t[1], y, depth + 1); if (r.below(2)) (x as Record<string, unknown>)["s"] = this.value(t[1]); return;
      case "arr": for (const y of [...x as unknown[]]) this.use(t[1], y, depth + 1); if (r.below(4) === 0 && this.own.has(x as unknown[])) (x as unknown[]).pop(); if (r.below(2)) (x as unknown[]).push(this.value(t[1])); if (r.below(3) === 0) (x as unknown[])[0] = this.value(t[1]); return;
      case "map": for (const y of [...(x as Map<string, unknown>).values()]) this.use(t[1], y, depth + 1); if (r.below(2)) (x as Map<string, unknown>).set("s", this.value(t[1])); return;
      case "set": for (const y of [...x as Set<unknown>]) this.use(t[1], y, depth + 1); if (r.below(2)) { (x as Set<unknown>).clear(); (x as Set<unknown>).add(this.value(t[1])); } return;
      case "same": { const u = r.pick<Ty>([["A"], ["number"], ["arr", ["A"]]]), y = this.value(u); this.use(u, (x as (x: unknown, f: (y: unknown) => number) => unknown)(y, (z) => { this.use(u, z, depth + 1); return 1; }), depth + 1); return; }
      case "fn": this.call(t, x as () => unknown, depth); return;
      case "one": this.call(t[2], x as () => unknown, depth); return;
      case "over": this.call(r.pick([t[1], t[2]]), x as () => unknown, depth); return;
      case "inst": {
        const { fields, methods, accessors } = this.classes[t[1]]!, o = x as Record<string, unknown>;
        for (const [k, u, a] of fields) if (a === "" || a === "readonly ") this.member(o, k, u, a, depth);
        for (const [k, u, a] of accessors) this.member(o, k, u, a, depth);
        for (const [k, u, a] of methods) if (a === "" && r.below(2)) this.call(u, (...given) => (o[k] as (...given: unknown[]) => unknown)(...given), depth);
      }
    }
  }
  /** Makes an instance of the class, or of one of their own that extends it. */
  instance(n: number, C = this.has[`C${n}`]!): void {
    const { given, fields, methods, statics } = this.classes[n]!, r = this.r;
    for (const [k, f] of statics) this.call(f, (...x) => (C as unknown as Record<string, (...given: unknown[]) => unknown>)[k]!(...x), 0);
    const x = new C(...given.map((t) => this.value(t)));
    if (r.below(2)) {
      for (const [k, t, a] of fields) if (a === "protected ") this.member(x, k, t, "", 0);
      for (const [k, t, a] of methods) if (a !== "private " && r.below(2)) { if (r.below(2)) this.call(t, (...given) => (x[k] as (...given: unknown[]) => unknown)(...given), 0); else x[k] = this.value(t); }
    }
    this.use(["inst", n], x);
  }
}

/** So many places are proved, of so many, among those that get nothing but what they ask for in any run here. */
const PROVED = [206, 248];
/** What is wrong with any of so many random modules. What cannot be told of one that this file always makes (`from` 1) is wrong too; of others
 *  it is said, and is wrong where it is said of more than one in twenty: something of the library's comes back from outside in them and is
 *  stored into, which is no rule's. */
export function wrongTheirs(from = 1, many = 40, things = 6, untold: string[] = []): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, all = 0;
  for (let n = 0; n < many; n++) {
    const m = new Module(r);
    while (m.lines.length < things || !m.exported.length) m.more();
    const body = m.lines.join("\n"), { program, source } = load("theirs.ts", `${HEAD}const c = (): boolean => Math.random() < 0.5;\n${body}`), result = checkSource(program, source, Infinity, { library: true });
    if (result.status === "cannot tell") { (result.fault || from === 1 ? wrong : untold).push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}\n${body}`); continue; }
    const says = new Map<number, string>(), got = new Map<number, unknown>(), reached = new Set<number>();
    for (const g of result.goals) if (ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)) says.set(Number(g.place.name.slice(1)), g.verdict);
    const js = ts.transpile(`${HEAD}${body}`.replace(/\/\*(\d+)( [^*]*)?\*\//g, "is($1, q$1,$2);"), { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, removeComments: true });
    const asks = new Map([...`${HEAD}${body}`.matchAll(/const q(\d+): (.*?) = /g)].map(([, k, t]) => [Number(k), t!]));
    for (let k = 0; k < 60; k++) {
      const has: Record<string, never> = {};
      let they: Importer | undefined, steps = 0;
      const is = (q: number, x: unknown, list?: unknown[]): void => {
        reached.add(q);
        const t = asks.get(q)!;
        if (!(t === "{}" ? list!.length > 0 : t === "1" ? x === 1 : t === "number" ? typeof x === "number" : t === "\"s\"" ? x === "s" : (x === undefined && t !== "A1") || (x as object | undefined)?.constructor?.name === "A1")) got.set(q, x);
      };
      try {
        new Function("exports", "c", "is", js)(has, () => { if (++steps > 2000) throw new Error("enough"); return r.below(2) === 0; }, is);
        they = new Importer(r, m.classes, has);
        for (let i = 0; i < 6; i++) { const [name, what, t] = r.pick(m.exported); try { if (what === "a class") they.instance((t as ["inst", number])[1]); else they.use(t, has[name]); } catch { } }
      } catch { }
    }
    for (const k of reached) {
      const v = says.get(k);
      if (v === "unreached") wrong.push(`q${k} is said never to be reached:\n${body}`);
      else if (got.has(k)) { if (v !== "open") wrong.push(`q${k} is ${v}, and has got ${String(got.get(k))}:\n${body}`); } else { all++; if (v !== "open") proved++; }
    }
  }
  if (from === 1 && (proved !== PROVED[0] || all !== PROVED[1])) wrong.push(`${proved} of ${all} are proved, not ${PROVED.join(" of ")}`);
  return untold.length * 20 > many ? [...wrong, ...untold.splice(0)] : wrong;
}
if (process.argv[1]?.endsWith("/theirs.ts")) { const untold: string[] = [], w = wrongTheirs(Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 40), Number(process.argv[4] ?? 6), untold); if (untold.length) console.log(untold.join("\n\n")); console.log(w.length, w.sort((a, b) => a.length - b.length).slice(0, 5).join("\n\n")); if (w.length) process.exitCode = 1; }
