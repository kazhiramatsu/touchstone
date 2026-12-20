// What an instance has when code looks at it for the first time.
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): any => { };
const kept: any[] = [];
class Z { z = 1; }
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.n = 0; this.v = 1;
    this.names = ["a", "b", "c", "#d"].slice(0, 2 + r.below(3));
    const depth = 1 + r.below(3), out = [], open = this.names.filter((k) => k[0] !== "#");
    this.open = open;
    for (let d = 0; d < depth; d++) out.push(this.cls(`C${i}_${d}`, d ? `C${i}_${d - 1}` : undefined, d));
    const look = `function look${i}(n: any): any { if (!n) return; ${open.map((k) => `${this.see(`n.${k}`)};`).join(" ")} if (n.${open[0]} !== 1) ${this.see("n")}; return 0; }
function looks${i}(this: any): any { ${open.map((k) => `${this.see(`this.${k}`)};`).join(" ")} return 0; }`;
    const text = `${look}\n${out.join("\n")}\nfunction s${i}(n: number): any { for (const C of [${out.map((_, d) => `C${i}_${d}`).join(", ")}] as any[]) { kept.length = 0; try { look${i}(new C(n, 5)); } catch { } for (const k of kept) { try { look${i}(k()); } catch { } } } }`;
    return { text, call: `for (let q = 0; q < 3; q++) s${i}(q)`, ids: this.ids };
  }
  val() { return String(this.v++); }
  name() { return this.r.pick(this.own ? this.names : this.open); }
  /** A value; with d it may look at the instance or hand it over. */
  ex(d, after = true) {
    const r = this.r, i = this.i, k = () => this.name(), e = () => this.ex(d - 1, after);
    if (d <= 0 || r.chance(0.35)) return r.pick([() => this.val(), () => this.val(), () => (after ? `this.${this.r.pick(this.open)}` : this.val()), () => "new Z()"])();
    if (!after) return r.pick([() => this.val(), () => `(n > 0 ? ${this.val()} : ${this.val()})`, () => `[${this.val()}]`])();
    return r.pick([
      () => `(${this.see(`this.${r.pick(this.open)}`)}, ${this.val()})`, () => `(${this.see(`this.${r.pick(this.open)}`)}, ${this.val()})`, () => `(this.${r.pick(this.open)} === ${r.below(4)} ? ${e()} : ${e()})`, () => `[this.${r.pick(this.open)}, ${e()}].length`, () => `({ x: ${e()} }).x`, () => `(this.${r.pick(this.open)} = ${e()})`, () => `\`\${this.${r.pick(this.open)}}\``, () => `(this.${r.pick(this.open)}, ${e()})`,
      ...(r.chance(0.45) ? [() => `(look${i}(this), ${this.val()})`, () => `(kept.push(() => this), ${this.val()})`, () => `this.m()`, () => `(() => ${e()})()`, () => `(look${i}({ ...this }), ${this.val()})`, () => `((x: any) => look${i}(x))(this)`, () => `[this].length`, () => `(new (class { q = 1; static s = look${i}(undefined); })(), ${e()})`, () => `(((o: any) => look${i}(o.t))({ t: this }), ${e()})`] : []),
      () => `(this.f)()`,
    ])();
  }
  st(d) {
    const r = this.r, k = () => r.pick(this.open), e = (n = 2) => this.ex(n);
    return r.pick([
      () => `this.${k()} = ${e()};`, () => `this.${k()} = ${e()};`, () => `this.${k()} = ${e()};`, () => `this.${k()} = ${e()};`, () => `if (n > 0) this.${k()} = ${e()};`, () => `if (n > 0) { this.${k()} = ${e()}; } else { this.${k()} = ${e()}; }`, () => `{ this.${k()} = ${e()}; }`, () => `[this.${k()}] = [${e()}];`, () => `({ x: this.${k()} } = { x: ${e()} });`,
      () => `this.${k()} ??= ${e()};`, () => `this.${k()} += 1;`, () => `this.${k()}++;`, () => `this["${k()}"] = ${e()};`, () => `void ${e(3)};`, () => `void ${e(3)};`, () => `for (this.${k()} of [${e()}, ${e()}]) { }`, () => `for (let q = 0; q < n; q++) this.${k()} = ${e()};`, () => `try { ${d > 0 ? this.st(d - 1) : ""} } ${r.pick(["catch", "finally"])} { this.${k()} = ${e()}; }`,
      () => `if (n === ${r.below(3)}) ${r.pick(["return;", "throw 0;", "{ return; }", "{ }"])}`, () => `L: { if (n === 1) break L; this.${k()} = ${e()}; }`, () => `switch (n) { case 0: this.${k()} = ${e()}; break; default: ${this.ex(1).replace(/^/, "void ")}; }`, () => `this.${k()} = this.${k()} = ${e()};`, () => `const v${this.n++} = this.${k()};`, () => `const v${this.n++} = { x: ${e()} };`, () => (r.chance(0.3) ? `const v${this.n} = this; v${this.n++}.${k()} = ${e()};` : `;`), () => `;(this.${k()}) = ${e()};`, () => `(this.${k()} = ${e()});`, () => `(this as any).${k()} = ${e()};`, () => (r.chance(0.15) ? `delete this.${k()};` : ";"),
    ])();
  }
  cls(name, up, d) {
    const r = this.r, fields = [], own = new Set(), priv = this.names.includes("#d");
    for (let k = 0, n = r.below(4); k < n; k++) {
      const f = r.pick(this.open);
      if (own.has(f)) continue;
      own.add(f);
      fields.push(r.pick([() => `${f}: any = ${this.ex(2)};`, () => `${f}: any = ${this.ex(2)};`, () => `${f}: any = ${this.ex(1)};`, () => `${f}: any;`, () => (up ? `declare ${f}: any;` : `${f}: any;`), () => `["${f}"]: any = ${this.ex(1)};`, () => `["${f}"]: any;`, () => `${f}: any = undefined;`])());
    }
    if (r.chance(0.25)) fields.push(`q${d}: any = ${this.ex(2)};`);
    if (r.chance(0.1)) fields.splice(r.below(fields.length + 1), 0, `[("${r.pick(this.open)}" as string)]: any${r.chance(0.5) ? ` = ${this.ex(1)}` : ""};`);
    if (r.chance(0.3)) fields.push(`m(): any { ${this.open.map((k) => `${this.see(`this.${k}`)};`).join(" ")} return ${this.val()}; }`); else if (!up) fields.push(`m(): any { return 0; }`);
    if (!up) fields.unshift(`f: any = looks${this.i};`);
    let ctor = "";
    if (r.chance(0.75)) {
      const free = this.open.filter((k) => !own.has(k)), prop = r.chance(0.4) && free.length ? r.pick(free) : undefined;
      const ps = [`n: any`, prop ? `public ${prop}: any` : `p: any${r.chance(0.2) ? " = 7" : ""}`];
      const ss = Array.from({ length: r.below(5) }, () => this.st(1));
      const sup = up ? `super(${r.pick(["n, 5", "n", "", `n, ${this.ex(1, false)}`])});` : "";
      const before = up && r.chance(0.25) && !prop && !fields.some((f) => /=/.test(f)) ? r.pick([`const w = n;`, `if (n === 7) throw 0;`, `void 0;`]) : "";
      ctor = `constructor(${ps.join(", ")}) { ${before} ${sup} ${ss.join(" ")} }`;
    }
    const at = r.below(fields.length + 1); fields.splice(at, 0, ctor);
    return `class ${name}${up ? ` extends ${up}` : ""} { ${fields.join(" ")} }`;
  }
}
