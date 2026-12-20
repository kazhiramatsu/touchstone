// What a test of a tag, of a number, or by a function says of the thing.
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): void => { };
enum E { Zero, One, Two, Three, Last = 5, Big = 1 << 30, Top = 1 << 31, Neg = -1, All = 7, Not = ~2 }
const ONE = 1, TWO = ONE + 1, MASK = 1 | 4, HIGH = 1 << 31, LESS = ONE - 3, FRAC = 0.5, HUGE = 1e21, EDGE = 9007199254740991, NONE = ~0, TEXT = "a", WIDE = 4294967296;
class Base { own: any; }
class Other { own: any; }
`;
const NUMS = ["0", "-0", "1", "2", "3", "4", "5", "6", "7", "8", "-1", "-2", "-3", "2147483647", "2147483648", "-2147483648", "4294967295", "4294967296", "4294967297", "4294967300", "9007199254740991", "9007199254740992", "9007199254740994", "-9007199254740992", "1e21", "-1e21", "0.5", "1.5", "-0.5", "4.9", "5.1", "NaN", "Infinity", "-Infinity", "1073741824", "1099511627777"];
const OTHERS = ["\"1\"", "\"2\"", "\"\"", "\"a\"", "\"b\"", "\"01\"", "\" 5 \"", "null", "undefined", "true", "false", "1n", "2n", "[1]", "[]", "{ valueOf: () => 1 }", "{ valueOf: () => 5 }", "{}"];
const CONSTS = ["0", "1", "2", "3", "4", "5", "-1", "-2", "0x7", "1e0", "0.5", "1e21", "9007199254740991", "9007199254740992", "4294967296", "2147483648", "-2147483648", "E.Zero", "E.One", "E.Two", "E.Last", "E.Top", "E.Neg", "E.Not", "E.One | E.Two", "(E.All & 5)", "ONE", "TWO", "MASK", "HIGH", "LESS", "FRAC", "HUGE", "EDGE", "WIDE", "NONE", "~1", "-ONE", "1 << 2", "TWO - 1", "E.Last + 1", "-0"];
const TEXTS = ["\"a\"", "\"b\"", "\"1\"", "TEXT", "`a`"], LOOSE = ["undefined", "null", "true", "\"\"", "NaN", "n", "y.kind", "y"];
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  num() { return this.r.pick(CONSTS); }
  any() { const r = this.r; return r.chance(0.75) ? r.pick(CONSTS) : r.chance(0.6) ? r.pick(TEXTS) : r.pick(LOOSE); }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.n = 0;
    const val = () => (r.chance(0.8) ? r.pick(NUMS) : r.pick(OTHERS)), count = 5 + r.below(5);
    // each class has its own values; some get them late, some have none, some an accessor
    const classes = Array.from({ length: count }, (_, k) => {
      const up = r.chance(0.5) ? "Base" : "Other", f = r.below(10);
      return f === 0 ? `class K${i}_${k} extends ${up} { flags: any = ${val()}; }` : f === 1 ? `class K${i}_${k} extends ${up} { kind: any; flags: any; constructor() { super(); this.kind = ${val()}; this.flags = ${val()}; } }`
        : f === 2 ? `class K${i}_${k} extends ${up} { kind: any = ${val()}; flags: any = ${val()}; constructor() { super(); this.kind = ${val()}; } }` : `class K${i}_${k} extends ${up} { kind: any = ${val()}; flags: any = ${val()}; }`;
    });
    this.fns = [];
    for (let k = 0; k < 4; k++) this.fns.push(this.asks(k));
    const all = [...classes.map((_, k) => `new K${i}_${k}()`), ...(r.chance(0.3) ? ["undefined"] : []), ...(r.chance(0.15) ? ["1", "\"a\""] : [])];
    const body = `for (const x of all) for (const y of [all[0], all[${r.below(count)}]]) { try { ${this.use("x", "y")} } catch { } }`;
    const text = `${classes.join("\n")}\n${this.fns.map((f) => f.text).join("\n")}\nfunction s${i}(n: number): any { const all: any[] = [${all.join(", ")}]; const held: any = { e: undefined, n: 0 }; ${body} ${this.r.chance(0.3) ? `for (const z of all) { held.e = z; try { ${this.use("held.e", "z")} } catch { } }` : ""} }`;
    return { text, call: `for (let q = 0; q < 2; q++) s${i}(q)`, ids: this.ids };
  }
  /** A function that asks something of what it is given. */
  asks(k) {
    const r = this.r, name = `f${this.i}_${k}`, ps = r.pick([["x"], ["x"], ["x", "y"], ["y", "x"], ["x", "m"], ["m", "x"], ["x", "m", "y"]]);
    const was = this.inner; this.inner = { ps };
    const T = () => this.test(2, ps.includes("y") ? r.pick(["x", "x", "y"]) : "x", ps);
    const ret = () => r.pick([() => `return ${T()};`, () => `return ${T()};`, () => "return true;", () => "return false;", () => `return !!(${T()});`, () => "return;", () => `return ${r.pick(["0", "1", "\"\"", "x", "null"])};`])();
    const local = () => r.pick([() => `const k = x.kind;`, () => `const { kind: k } = x;`, () => `let k = x.kind;`, () => `const k = ${this.num()};`, () => `const k = x?.kind;`])();
    const st = (d) => r.pick([() => `if (${T()}) ${ret()}`, () => `if (${T()}) { ${ret()} } else ${ret()}`, () => (d > 0 ? `if (${T()}) { ${st(d - 1)} ${r.chance(0.6) ? ret() : ""} }` : ret()), () => `switch (${r.pick(["x.kind", "x.flags", "typeof x", "x.flags & 5", "true"])}) { ${[`case ${this.any()}:`, `case ${this.any()}:`, `case "object":`, "default:"].filter(() => r.chance(0.75)).sort(() => r.next() - 0.5).map((c) => `${c} ${r.chance(0.6) ? (r.chance(0.8) ? ret() : `if (${T()}) break;`) : ""} ${r.chance(0.3) ? "break;" : ""}`).join(" ")} }`, () => { const u = `q${this.n++}`; return `const ${u} = x.kind; if (${u} ${r.pick(["===", "!==", "<", ">="])} ${this.num()}) ${ret()}`; }])();
    const params = (r.chance(0.3) && ps.length > 1 ? "this: void, " : "") + ps.map((p) => (p === "m" ? `m: any${r.chance(0.15) ? ` = ${this.num()}` : ""}` : `${p}: any`)).join(", ");
    const body = r.chance(0.45) ? T() : `{ ${r.chance(0.3) ? local() : ""} ${st(1)} ${r.chance(0.5) ? st(1) : ""} ${r.chance(0.85) ? ret() : ""} }`;
    this.inner = was;
    const text = body[0] === "{" || params.startsWith("this") ? (r.chance(0.5) || params.startsWith("this") ? `function ${name}(${params}): any ${body[0] === "{" ? body : `{ return ${body}; }`}` : `const ${name} = (${params}): any => ${body};`) : `const ${name} = (${params}): any => ${body};`;
    return { name, ps, text };
  }
  asked(x, ps = []) {
    const r = this.r;
    if (!this.fns.length) return `${x}.kind === ${this.num()}`;
    const f = r.pick(this.fns), arg = (p) => (p === "x" ? x : p === "y" ? r.pick(this.inner ? (ps.includes("y") ? ["y", "x"] : ["x"]) : ["y", "x"]) : r.chance(0.2) && ps.includes("m") ? "m" : this.any().replace(/y\.kind|^y$|^n$/, "1"));
    const args = f.ps.map(arg); if (r.chance(0.08)) args.pop();
    return `${f.name}(${args.join(", ")})`;
  }
  test(d, x, ps = []) {
    const r = this.r, t = () => this.test(d - 1, x, ps), m = () => (ps.includes("m") && r.chance(0.5) ? "m" : this.num()), v = () => (ps.length ? (ps.includes("m") && r.chance(0.4) ? "m" : this.any().replace(/y\.kind|^y$|^n$/, "1")) : this.any());
    const num = () => r.pick([`${x}.kind`, `${x}.kind`, `${x}.flags`, `${x}?.kind`, `${x}["kind"]`, `(${x}.kind as number)`, `${x}!.flags`]);
    if (d > 0 && r.chance(0.35)) return r.pick([() => `(${t()} && ${t()})`, () => `(${t()} || ${t()})`, () => `!(${t()})`, () => `!(${t()} && ${t()})`, () => `!(${t()} || ${t()})`, () => `(${t()} ? ${t()} : ${t()})`])();
    return r.pick([
      () => `${num()} === ${v()}`, () => `${num()} !== ${v()}`, () => `${v()} === ${num()}`, () => `${num()} == ${v()}`, () => `${num()} != ${v()}`,
      () => `${num()} ${r.pick(["<", "<=", ">", ">="])} ${m()}`, () => `${num()} ${r.pick(["<", "<=", ">", ">="])} ${m()}`, () => `${m()} ${r.pick(["<", "<=", ">", ">="])} ${num()}`, () => `!(${num()} ${r.pick(["<", "<=", ">", ">="])} ${m()})`,
      () => `(${num()} & ${m()}) ${r.pick(["===", "!==", "==", "!="])} ${r.pick(["0", "0", "1", "4", "5", "-1", "E.Top", "m".replace("m", "2"), "HIGH", "-2147483648", "2147483648", "0.5"])}`, () => `(${num()} & (${m()})) !== 0`, () => `(${num()} & ${m()})`, () => `(${m()} & ${num()})`, () => `0 === (${num()} & ${m()})`,
      () => `${x} instanceof ${r.pick(["Base", "Other"])}`, () => `typeof ${num()} === "${r.pick(["number", "string", "object", "undefined", "bigint", "boolean"])}"`, () => `typeof ${x} ${r.pick(["===", "!=="])} "${r.pick(["object", "undefined", "number"])}"`, () => `"${r.pick(["kind", "flags", "own"])}" in ${x}`, () => `${x} === undefined`, () => `${x} !== undefined`, () => `${num()}`,
      () => this.asked(x, ps), () => this.asked(x, ps), () => `!${this.asked(x, ps)}`,
    ])();
  }
  use(x, y) {
    const r = this.r, s = () => `${this.see(x)}; ${this.see(`${x}?.kind`)}; ${this.see(`${x}?.flags`)};`, u = `v${this.n++}`, T = () => this.test(2, x);
    return r.pick([
      () => `if (${T()}) { ${s()} } else { ${s()} }`, () => `if (${T()}) { ${s()} } else { ${s()} }`, () => `if (!(${T()})) { ${s()} } else { ${s()} }`, () => `if (${T()}) { ${s()} ${this.see(y)}; if (${this.test(1, x)}) { ${s()} } else { ${s()} } }`,
      () => `${T()} ? (${this.see(x)}, ${this.see(`${x}.kind`)}) : (${this.see(x)}, ${this.see(`${x}.kind`)});`, () => `void (${T()} && ${this.see(x)});`, () => `void (${T()} || ${this.see(x)});`,
      () => `const ${u} = ${x}.kind; if (${this.test(1, x).replaceAll(`${x}.kind`, u)}) { ${s()} ${this.see(u)}; } else { ${s()} ${this.see(u)}; }`, () => `const { kind: ${u}, flags: ${u}f } = ${x}; if (${this.test(1, x).replaceAll(`${x}.kind`, u).replaceAll(`${x}.flags`, `${u}f`)}) { ${s()} ${this.see(u)}; } else { ${s()} ${this.see(u)}; ${this.see(`${u}f`)}; }`,
      () => `const ${u} = ${x}?.flags; if (${this.test(1, x).replaceAll(`${x}.flags`, u)}) { ${s()} ${this.see(u)}; } else { ${s()} ${this.see(u)}; }`, () => `const ${u} = ${x}, ${u}k = ${u}?.kind, ${u}c = ${u}k; if (${this.test(1, u).replaceAll(`${u}.kind`, `${u}c`)}) { ${s()} ${this.see(`${u}k`)}; ${this.see(u)}; } else { ${this.see(u)}; ${this.see(`${u}c`)}; }`,
      () => `switch (${r.pick([`${x}.kind`, `${x}.flags`, `${x}?.kind`, `${x}.flags & 5`, `typeof ${x}.kind`, `typeof ${x}`, `true`])}) { ${[`case ${this.any()}:`, `case ${this.any()}:`, `case ${this.any()}:`, `case "${r.pick(["number", "object", "a"])}":`, `case ${this.test(1, x)}:`, "default:"].filter(() => r.chance(0.7)).sort(() => r.next() - 0.5).map((c) => `${c} ${s()} ${r.chance(0.5) ? "break;" : ""}`).join(" ")} } ${s()}`,
      () => `let ${u} = ${x}.kind; if (${this.test(1, x).replaceAll(`${x}.kind`, u)}) { ${this.see(u)}; } else { ${this.see(u)}; ${u} = 1; ${this.see(u)}; }`,
      () => `if (${this.test(1, x)}) return; ${s()}`.replace("return;", "continue;"),
    ])();
  }
}
