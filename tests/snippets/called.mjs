// Functions called with a `this` that is given to them: call, apply, bind and Reflect.apply, on every kind of function and on what has a method of one of these names itself.
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
class P { p: any = undefined; q: any; }
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.n = 0; this.fs = []; this.vs = []; this.tops = []; this.classes = []; this.params = [];
    const out = [];
    for (let k = 0, n = 2 + r.below(3); k < n; k++) this.vs.push(`v${k}`);
    out.push(`let ${this.vs.map((v) => `${v}: any = ${this.alloc()}`).join(", ")};`);
    out.push(this.plain());
    for (let k = 0, n = 2 + r.below(3); k < n; k++) out.push(this.declare());
    for (let k = 0, n = 3 + r.below(5); k < n; k++) out.push(this.statement(2));
    out.push(...this.vs.filter(() => r.chance(0.6)).map((v) => `${this.see(`${v}?.p`)};`));
    const text = `${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P { }`).join(" ")}\n${this.tops.join("\n")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`;
    return { text, call: `s${i}(0); fuel = 60; s${i}(1)`, ids: this.ids };
  }
  v() { return this.r.pick(this.vs); }
  /** Something to hand over, or to be `this`. */
  value() { const r = this.r; return r.pick([() => this.alloc(), () => this.alloc(), () => this.v(), () => this.v(), () => (this.params.length ? r.pick(this.params) : this.v()), () => "undefined"])(); }
  receiver() { const r = this.r; return r.chance(0.12) ? r.pick(["null", "undefined", "1", '"a"', "[1]"]) : this.value(); }
  /** `(a, b = ..., ...r) => ...`: what each kind of function is given, seen in it, and what it gives back. */
  code(self) {
    const r = this.r, was = this.params, ps = ["a", "b", "c"].slice(0, r.below(4)), rest = r.chance(0.35);
    this.params = [...ps, ...(self ? ["this"] : [])];
    const list = [...ps.map((p) => (r.chance(0.25) ? `${p}: any = ${this.alloc()}` : `${p}?: any`)), ...(rest ? ["...r: any[]"] : [])].join(", ");
    const looks = [...this.params.filter(() => r.chance(0.75)), ...(rest ? ["r[0]", "r[1]"] : [])].map((p) => `${this.see(p)};`);
    if (self && r.chance(0.4)) looks.push(`if (this instanceof P) this.${r.pick(["p", "p", "q"])} = ${this.value()};`);
    if (self && r.chance(0.15)) looks.push(`${this.see(`((): any => this)()`)};`);
    const back = r.pick([...(this.params.length ? this.params : [this.alloc()]), ...(rest ? ["r[0]"] : []), this.alloc(), ...(r.chance(0.2) ? [`((x: any): any => ${r.pick(["x", ...this.params])})`] : []), ...(r.chance(0.15) ? [`(${this.call(0)})`] : [])]);
    this.params = was;
    return { list, body: `{ tick(); ${looks.join(" ")} return ${back}; }` };
  }
  /** A function of one of the three kinds that have a name of their own. */
  plain() {
    const r = this.r, f = `f${this.n++}`, it = () => { const c = this.code(true); return `(${r.chance(0.5) ? `this: any${c.list ? ", " : ""}` : ""}${c.list}): any ${c.body}`; };
    const t = r.pick([() => `function ${f}${it()}`, () => `const ${f}: any = function ${it()};`, () => { const c = this.code(false); return `const ${f}: any = (${c.list}): any => ${c.body};`; }])();
    this.fs.push(f);
    return t;
  }
  declare() {
    const r = this.r;
    if (r.chance(0.35)) return this.plain();
    const k = this.n++, i = this.i, f = `f${k}`, own = () => { const c = this.code(true); return `(${c.list}): any ${c.body}`; };
    return r.pick([
      () => { const g = this.fun(), t = `const ${f}: any = ${g}.bind(${this.given()});`; this.fs.push(f, f); return t; },
      // (methods, and an accessor that gives a function)
      () => { const t = `const ${f}: any = { m${own()}, get g(): any { ${this.see("this")}; return ${this.fun()}; }, v: ${this.fun()} };`; this.fs.push(`${f}.m`, `${f}.g`, `${f}.v`); return t; },
      // (what has a method of one of the names itself)
      () => { const m = r.pick(["call", "apply", "bind"]), t = `const ${f}: any = { ${m}${own()} };`; this.fs.push(`(n > 0 ? ${f} : ${this.fun()})`); return t; },
      () => { const m = r.pick(["call", "apply", "bind"]), t = `const ${f}: any = { get ${m}(): any { ${this.see("this")}; return ${this.fun()}; } };`; this.fs.push(`[${f}, ${this.fun()}][n]`); return t; },
      () => {
        const c = `C${i}_${k}`, up = this.classes.length && r.chance(0.6) ? r.pick(this.classes) : undefined;
        const was = this.params, vs = this.vs, fs = this.fs; this.params = ["this"]; this.vs = ["this"]; this.fs = ["this.m", "this.m"];
        const parts = [`m${own()}`];
        if (r.chance(0.4)) parts.push(`static s${own()}`);
        if (r.chance(0.4)) parts.push(`h: any; constructor() { ${up ? "super(); " : ""}this.h = this.m.bind(this${r.chance(0.3) ? `, ${this.alloc()}` : ""});${r.chance(0.3) ? " this.m = this.m.bind(this);" : ""} }`);
        if (r.chance(0.3)) parts.push(`#o${own()} o(x?: any): any { return this.#o.${r.pick([`call(this, x)`, `apply(x, [x])`, `bind(this)(x)`])}; }`);
        if (up) { const x = this.alloc(); parts.push(`up(x?: any): any { ${this.see(`super.m.${r.pick([`call(this, x)`, `call(${x}, this)`, `apply(this, [x])`, `bind(this, x)()`, `bind(${x})(x)`])}`)}; return ${this.call(0)}; }`); } else if (r.chance(0.3)) parts.push(`up(_x?: any): any { return ${this.call(0)}; }`);
        this.params = was; this.vs = vs; this.fs = fs;
        this.tops.push(`class ${c}${up ? ` extends ${up}` : ""} { ${parts.join(" ")} }`); this.classes.push(c);
        const o = `new ${c}()`;
        this.fs.push(`${o}.m`, `${o}.m`, ...(parts.some((p) => p.startsWith("static")) ? [`${c}.s`] : []), ...(parts.some((p) => p.startsWith("h:")) ? [`${o}.h`] : []));
        return `let ${f}: any = ${o}; ${parts.some((p) => p.startsWith("up(")) ? `${this.see(`${f}.up(${this.value()})`)};` : ""} ${parts.some((p) => p.startsWith("#o")) ? `${this.see(`${f}.o(${this.value()})`)};` : ""} ${this.see(`${f}.m(${this.args()})`)};`;
      },
    ])();
  }
  name(p) { return `${p}${this.n++}`; }
  fun() { return this.r.pick(this.fs); }
  args(n = this.r.below(4)) { return Array.from({ length: n }, () => this.value()).join(", "); }
  /** A `this` and what follows it. */
  given() { const r = this.r, a = this.args(); return r.chance(0.08) ? "" : r.chance(0.12) ? `...[${this.receiver()}${a ? `, ${a}` : ""}]` : r.chance(0.12) ? `${this.receiver()}, ...[${a}]` : `${this.receiver()}${a ? `, ${a}` : ""}`; }
  list() { const r = this.r; return r.chance(0.65) ? `[${this.args()}]` : r.chance(0.6) ? `{ length: ${r.pick(["1", "2", "3", '"2"'])}, 0: ${this.value()}, ${r.chance(0.5) ? `get 1(): any { return ${this.value()}; }` : `1: ${this.value()}`} }` : r.pick(["null", "undefined", `[${this.value()}, , ${this.value()}]`, `[...[${this.args()}], ${this.value()}]`, "[]"]); }
  call(d) {
    const r = this.r, f = r.chance(0.08) ? ((c) => `(function (${c.list}): any ${c.body})`)(this.code(true)) : this.fun(), g = `(${f} as any)`, m = (k) => r.pick([`${g}.${k}`, `${g}.${k}`, `${g}.${k}`, `${g}?.${k}`, `${g}["${k}"]`, `${g}.${k}?.`]);
    return r.pick([
      () => `${m("call")}(${this.given()})`, () => `${m("call")}(${this.given()})`, () => `${m("apply")}(${this.receiver()}, ${this.list()})`, () => `${m("apply")}(${this.receiver()}, ${this.list()})`,
      () => `Reflect.apply(${g}, ${this.receiver()}, ${this.list().replace(/^(null|undefined)$/, "[]")})`, () => `${m("bind")}(${this.given()})(${this.args()})`, () => `${m("bind")}(${this.given()})${r.pick([`.call(${this.given()})`, `.bind(${this.given()})(${this.args()})`, `.apply(${this.receiver()}, ${this.list()})`])}`,
      () => `${g}(${this.args()})`, () => `[${this.value()}, ${this.value()}].map(${g}${r.chance(0.5) ? `, ${this.receiver()}` : ""})[${r.below(2)}]`, () => `[${this.value()}].map(${g}.bind(${this.given()}))[0]`,
      () => (d > 0 ? `${g}.call(${this.call(d - 1)}, ${this.call(d - 1)})` : `${g}.apply(${this.receiver()})`), () => `({ w: ${g}, ${r.pick(["call", "p"])}: ${this.value()} }).w(${this.args()})`,
      // (a name that is made as the program runs, on what is no object; and one that a constant holds)
      () => `([${r.pick(['"a"', "1", "true"])}, ${r.pick(["Symbol()", "5n", '"b"'])}] as any)[${r.below(2)}][["to", "String"].join("")](${r.pick(["", "undefined", "2"])})`,
      () => `((): any => { const k = ${r.pick(['"call"', '"apply"', '"bind"', '"m"'])}; return ({ m: ${g}, call: ${this.fun()} } as any)[k]?.(${this.args()}); })()`,
    ])();
  }
  statement(d) {
    const r = this.r, safe = (s) => `try { ${s} } catch { }`;
    return r.pick([
      () => safe(`${this.see(this.call(1))};`), () => safe(`${this.see(this.call(1))};`), () => safe(`${this.see(this.call(1))};`), () => safe(`${this.v()} = ${this.call(1)};`), () => `${this.see(this.v())};`, () => `${this.see(`${this.v()}?.p`)};`,
      () => { const v = this.v(); return safe(`if (${v}.p === undefined) { ${this.call(0)}; ${this.see(`${v}.p`)}; } else { ${this.see(`${v}.p`)}; }`); },
      () => { const v = this.v(), f = this.fun(); return safe(`if (!${v}.p) { ${r.pick([`(${f} as any).call(${v})`, `(${f} as any).apply(${v}, [${this.value()}])`, `(${f} as any).bind(${v})()`, `Reflect.apply(${f}, ${v}, [])`])}; ${this.see(`${v}.p`)}; }`); },
      // (what an array has from the library, called with itself, with another array and with what only looks like one)
      () => { const xs = this.name("xs"), like = r.pick([xs, `[${this.value()}, ${this.value()}]`, `{ length: 2, 0: ${this.value()}, 1: ${this.value()} }`]); return safe(`const ${xs}: any = [${this.args(2)}], push = ${xs}.push; ${r.pick([`${xs}.push.apply(${xs}, ${this.list()})`, `push.call(${xs}, ${this.args()})`, `push.bind(${xs}, ${this.value()})(${this.args()})`, `Reflect.apply(${xs}.push, ${xs}, [${this.args()}])`])}; ${this.see(`${xs}[2]`)}; ${this.see(r.pick([`${xs}.slice.call(${like}, 0)[1]`, `[].slice.call(${like})[0]`, `${xs}.concat.call(${like}, ${this.list()})[${r.below(4)}]`, `${xs}.map.call(${like}, ${this.fun()})[0]`, `${xs}["find"].call(${like}, ${this.fun()})`, `${xs}.at.apply(${like}, [${r.below(2)}])`]))};`); },
      () => { const o = r.pick([this.v(), '"abc"', "7", "[1]"]); return safe(`${this.see(`(${o} as any).${r.pick(["m", "slice", "call"])}?.call(${r.pick([o, '"xyz"', this.value()])}, ${r.pick(["0", "1", this.value()])})`)};`); },
      () => (d > 0 ? `for (const x of [${this.value()}, ${this.value()}]) { tick(); const was = v0; v0 = x; ${this.statement(d - 1)} v0 = was; }` : `${this.see(this.v())};`),
    ])();
  }
}
