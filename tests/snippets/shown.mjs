// What Node asks of the things that it prints: accessors, methods and values under the names that it asks for, on what is
// printed, on what that holds, on the prototypes of both and on their classes, and what these give is shown in turn.
/** Which of these have rules. */
const FUNCTIONS = false, SYMBOLS = false;
export const PRINTS = true;
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const known = (_v: any, _name: any): void => { };
known(Error.prototype, "proto Error"); known(TypeError.prototype, "proto TypeError"); known(Map.prototype, "proto Map"); known(Set.prototype, "proto Set");
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.n = 0; this.vs = []; this.cs = [];
    const out = [], tops = [];
    for (let k = 0, n = 1 + r.below(3); k < n; k++) tops.push(this.classText(`C${i}_${k}`));
    for (let k = 0, n = 1 + r.below(3); k < n; k++) { const v = `v${k}`; out.push(`const ${v}: any = ${this.thing(2)};`); this.vs.push(v); }
    for (let k = 0, n = r.below(4); k < n; k++) out.push(`try { ${this.change()} } catch { }`);
    for (let k = 0, n = 1 + r.below(4); k < n; k++) out.push(`try { ${this.print()} } catch { }`);
    const text = `class P${i} { constructor() { known(this, new.target.name); } [k: string]: any; } ${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P${i} { }`).join(" ")} ${tops.join(" ")} function s${i}(n: number): any { ${out.join(" ")} }`;
    return { text, call: `s${i}(0)`, ids: this.ids };
  }
  /** The names under which something is asked for. */
  name() {
    const r = this.r;
    return r.pick(["href", "href", "href", "href", ...(SYMBOLS ? ["[Symbol.toStringTag]", "[Symbol.toStringTag]", "[Symbol.toStringTag]", "[Symbol.toPrimitive]", "[Symbol.hasInstance]"] : []), "name", "name", "message", "stack", "cause", "errors", "size", "constructor", "toString",
      ...(r.chance(0.2) ? ["length", "encoding", "byteLength", "valueOf", "toJSON", "p", "[Symbol.iterator]"] : [])]);
  }
  /** What stands there, or comes out of an accessor. */
  given(d) {
    const r = this.r;
    return r.pick([() => '""', () => '"x"', () => "1", () => "undefined", () => "null", () => "true", () => 'Symbol("s")', () => this.alloc(), () => (d > 0 ? this.thing(d - 1) : this.alloc()), () => (d > 0 ? this.thing(d - 1) : "2"), () => (d > 0 ? `(..._given: any[]): any => { tick(); ${this.see("_given[0]")}; return ${this.given(d - 1)}; }` : "3")])();
  }
  body(d, given = false) { const r = this.r; return `{ tick(); ${this.see("this")}; ${given ? `${this.see("given")}; ` : ""}${r.chance(0.12) ? "throw 1;" : `return ${this.given(d)};`} }`; }
  /** A member of a class or of an object. */
  member(d, kept = "") {
    const r = this.r, k = this.name();
    // (a class has no method that is called `constructor`, but for its own)
    if (kept !== "" && k === "constructor") return `get ["constructor"](): any ${this.body(d)}`;
    return r.pick([() => `get ${k}(): any ${this.body(d)}`, () => `get ${k}(): any ${this.body(d)}`, () => `${k}(given?: any): any ${this.body(d, true)}`, () => (kept === "" ? `${k}: ${this.given(d)}` : `${k}: any = ${this.given(d)};`)])();
  }
  named(m) { return /^(?:get )?(\[[^\]]*\]|\w+)/.exec(m)[1].replace(/^\["(.*)"\]$/, "$1"); }
  /** Several members, no two of a name. */
  members(d, n, kept) { const at = new Map(); for (let k = 0; k < n; k++) { const m = this.member(d, kept); at.set(this.named(m), m); } return [...at.values()]; }
  classText(c) {
    const r = this.r, up = r.pick([`P${this.i}`, `P${this.i}`, `P${this.i}`, ...this.cs, ...this.cs, "Error", "Error", "Map<any, any>", "Set<any>", "TypeError", ...(r.chance(0.3) ? ["Date", "DataView", "TextEncoder", "TextDecoder", "WeakSet<any>"] : [])]), own = [];
    this.args ??= {};
    this.args[c] = up === "DataView" ? "new ArrayBuffer(1)" : this.args[up] ?? "...given";
    // (what the class is called: a text, no text, one that has none, or it is asked)
    if (r.chance(0.5)) own.push(r.pick(['static name: any = "";', 'static name: any = "";', 'static name: any = "N";', `static name: any = ${this.given(1)};`, `static get name(): any ${this.body(1)}`]));
    if (SYMBOLS && r.chance(0.12)) own.push(`static [Symbol.hasInstance](given: any): any ${this.body(0, true)}`);
    if (SYMBOLS && r.chance(0.08)) own.push(`static get [Symbol.toStringTag](): any ${this.body(1)}`);
    this.cs.push(c);
    return `class ${c} extends ${up} { ${this.members(1, r.below(4), "class").concat(own).join(" ")} constructor(...given: any[]) { super(${this.args[c]}); known(this, "${c}"); } } known(${c}.prototype, "proto ${c}");`;
  }
  /** Something to be printed. (An own \`$\` says of one that is no instance what it is.) */
  thing(d) {
    const r = this.r;
    return r.pick([
      () => `new ${r.pick(this.cs)}()`, () => `new ${r.pick(this.cs)}()`, () => `new ${r.pick(this.cs)}()`, () => this.alloc(), () => this.literal(d), () => this.literal(d), () => (this.vs.length ? r.pick(this.vs) : this.literal(d)),
      () => (d > 0 ? `{ $: 0, in: ${this.thing(d - 1)} }` : this.alloc()), () => (r.chance(0.5) && d > 0 ? `[${this.thing(d - 1)}]` : `new ${r.pick(this.cs)}()`), () => (d > 0 ? this.library(`new Map<any, any>([[${this.given(0)}, ${this.thing(d - 1)}]])`, "Map") : this.alloc()), () => (d > 0 ? this.library(`new Set<any>([${this.thing(d - 1)}])`, "Set") : this.alloc()),
      () => `Object.defineProperty(Object.create(${r.pick(["null", this.vs.length ? r.pick(this.vs) : "null", `${r.pick(this.cs)}.prototype`, this.literal(0)])}), "$", { value: 0 })`,
      () => this.library(`new Error("m", { cause: ${this.given(d - 1)} })`, "outside"), () => r.pick(this.cs), () => `${r.pick(this.cs)}.prototype`,
      () => (d > 0 ? this.library(`Promise.${r.pick(["resolve", "resolve", "reject"])}(${this.thing(d - 1)})`, "Promise") : this.alloc()), () => (d > 0 ? (r.chance(0.5) ? this.library(`new WeakSet<any>([${this.thing(d - 1)}])`, "WeakSet") : this.library(`new WeakMap<any, any>([[{ $: 0 }, ${this.thing(d - 1)}]])`, "WeakMap")) : this.alloc()),
      () => (d > 0 ? r.pick([`[${this.thing(d - 1)}].values()`, `new Map<any, any>([[1, ${this.thing(d - 1)}]]).${r.pick(["entries", "values"])}()`, `new Set<any>([${this.thing(d - 1)}]).values()`, `(function* (): any { yield ${this.thing(d - 1)}; })()`]) : this.alloc()),
      ...(FUNCTIONS ? [() => `Object.assign(function (this: any): void { }, { in: ${this.given(d - 1)} })`, () => `((): any => { const f: any = function (this: any): void { }; f.prototype${r.pick([` = ${this.thing(d - 1)}`, `.in = ${this.given(d - 1)}`])}; return ${r.pick(["f", 'Object.defineProperty(new f(), "$", { value: 0 })'])}; })()`, () => `((): any => { const f: any = r => r; Object.defineProperty(f, "name", { ${this.descriptor()} }); return f; })()`] : []),
    ])();
  }
  /** One of the library's, which stays that whatever it inherits from later. */
  library(made, name) { return `((v: any): any => { known(v, "${name}"); return v; })(${made})`; }
  descriptor() { const r = this.r; return r.pick([`value: ${this.given(1)}`, `get(this: any): any ${this.body(1)}`, `enumerable: true, value: ${this.given(1)}`]); }
  literal(d) {
    const r = this.r, up = r.chance(0.45) ? [`__proto__: ${r.pick(["null", "null", this.literal2(d), `${r.pick(this.cs)}.prototype`, this.vs.length ? r.pick(this.vs) : "null"])}`] : [];
    return `{ ${["$: 0", ...up, ...this.members(Math.max(0, d - 1), r.below(4), "")].join(", ")} }`;
  }
  literal2(d) { return d > 0 ? this.literal(d - 1) : "{ $: 0, __proto__: null }"; }
  /** Something about them changes. */
  change() {
    const r = this.r, c = r.pick(this.cs), v = r.pick(this.vs), on = r.pick([v, v, `(${c}.prototype as any)`, c]), k = this.name(), as = k.startsWith("[") ? k.slice(1, -1) : `"${k}"`;
    return r.pick([
      () => `Object.setPrototypeOf(${c}.prototype, ${r.pick(["null", "null", this.literal(1), `${r.pick(this.cs)}.prototype`])});`, () => `Object.setPrototypeOf(${v}, ${r.pick(["null", this.literal(1), `${r.pick(this.cs)}.prototype`, r.pick(this.vs)])});`,
      () => `Object.defineProperty(${on}, ${as}, { ${this.descriptor()} });`, () => `(${on} as any)${k.startsWith("[") ? k : `.${k}`} = ${this.given(1)};`, () => `(${c}.prototype as any).constructor = ${r.pick([this.given(1), r.pick(this.cs)])};`, () => `${v}.p = ${this.thing(1)};`,
    ])();
  }
  print() {
    const r = this.r, v = () => r.pick([...this.vs, ...this.vs, `[${r.pick(this.vs)}]`, `{ $: 0, in: ${r.pick(this.vs)} }`, r.pick(this.cs), this.thing(1)]);
    return `console.${r.pick(["log", "log", "log", "error"])}(${[...(r.chance(0.5) ? [`"${r.pick(["%s", "%s", "%o", "%O", "%d", "%j", "%i", "%f", "%c", "a", "%s %o"])}"`] : []), v(), ...(r.chance(0.3) ? [v()] : [])].join(", ")});`;
  }
}
