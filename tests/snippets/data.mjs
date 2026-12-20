// Small programs about where values go: through arrays and their methods, objects, maps and sets, patterns, rest and spread, callbacks, `this`,
// classes as values and everything that turns an object into a primitive. Every value made is of its own class.
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  snippet(i) {
    const r = this.r;
    this.i = i; this.bases = []; this.ids = new Set(); this.n = 0; this.vars = { v: [], l: [], o: [], f: [], c: [], s: [], m: [], t: [] }; this.self = false; this.depth = 0;
    const out = [];
    for (let k = 0, n = 5 + r.below(7); k < n; k++) out.push(this.statement());
    for (const k of Object.keys(this.vars)) for (const n of this.vars[k]) if (k === "v" && r.chance(0.5)) out.push(`${this.see(n)};`); else if (k === "l" && r.chance(0.6)) out.push(`${this.see(`${n}[0]`)}; for (const e of ${n}) { ${this.see("e")}; }`); else if (k === "o" && r.chance(0.6)) out.push(`${this.see(`${n}.a`)}; ${this.see(`${n}.z`)};`);
      else if (k === "m" && r.chance(0.7)) out.push(`for (const [e, w] of ${n}) { ${this.see("e")}; ${this.see("w")}; }`); else if (k === "t" && r.chance(0.7)) out.push(`for (const e of ${n}) { ${this.see("e")}; }`);
    const text = `${this.bases.map((b, k) => `class K${i}_${k} extends ${b} { } `).join("")}\nfunction s${i}(n: number): any { tick(); ${out.join(" ")} }`;
    return { text, call: `s${i}(1)`, ids: this.ids };
  }
  alloc(args = "") { this.bases.push(this.r.pick(["A", "B"])); return `new K${this.i}_${this.bases.length - 1}(${args})`; }
  name(p) { return `${p}${this.n++}`; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  one(k) { const v = this.vars[k]; return v.length ? this.r.pick(v) : undefined; }
  /** Functions and methods see the variables there are and keep theirs to themselves. */
  inside(f, self) { const k = [this.vars, this.self]; this.vars = Object.fromEntries(Object.entries(this.vars).map(([n, v]) => [n, [...v]])); this.self = self; this.depth++; try { return f(); } finally { this.depth--; [this.vars, this.self] = k; } }

  value(d) {
    const r = this.r;
    if (d <= 0) return r.pick([() => this.alloc(), () => this.one("v") ?? this.alloc(), () => this.one("v") ?? this.alloc(), () => (this.self ? "this" : this.one("v") ?? this.alloc())])();
    const e = d - 1, l = () => this.list(e), o = () => this.record(e), f = () => this.fun(e), v = () => this.value(e), v0 = () => this.value(0);
    return r.pick([
      () => this.alloc(), v0, v0,
      () => `${l()}[${r.pick(["0", "1", "n", "n - 1", "0 + 0"])}]`, () => `${l()}.at(${r.pick(["0", "-1", "1"])})`, () => `${l()}.${r.pick(["pop", "shift"])}()`,
      () => `${l()}.${r.pick(["find", "findLast"])}(${f()}${r.chance(0.3) ? `, ${v0()}` : ""})`, () => `${l()}.${r.pick(["reduce", "reduceRight"])}(${f()}${r.chance(0.5) ? `, ${r.chance(0.8) ? v0() : "undefined"}` : ""})`,
      () => `${o()}${r.pick([".a", "[\"a\"]", "?.a", "?.[\"a\"]", ".z", "[1]", "[\"1\"]", "[\"b c\"]", ".none"])}`,
      () => `${o()}${r.pick([".m", "[\"m\"]", "?.m", ".m?.", "[key]", "[1 + 1]?."])}(${r.pick(["", v0(), `${v0()}, ${v0()}`])})`.replace("?.m(", "?.m("),
      () => `(${o()}.m)(${v0()})`, () => `(0, ${o()}.m)(${v0()})`, () => `(${o()}.m as any)(${v0()})`, () => `${f()}(${r.pick(["", v0(), `${v0()}, ${v0()}`])})`, () => `[${f()}, ${f()}][${r.pick(["0", "1", "n"])}](${v0()})`,
      () => `new (${this.klass()})(${r.pick(["", v0(), `${v0()}, ${v0()}`])})${r.pick(["", ".p", ".q", ".m()", ".h()", "[\"p\"]"])}`, () => `${v0()}.constructor.name`.replace(/^.*$/, `new (${v0()}.constructor)()`),
      () => `(${o()}.${r.pick(["a", "z", "b"])} ${r.pick(["=", "=", "??=", "||=", "&&="])} ${v()})`, () => `(${l()}[${r.pick(["0", "1", "2"])}] ${r.pick(["=", "=", "??=", "||="])} ${v()})`, () => `(${v0()}.own = ${v0()})`, () => `${v0()}.own`,
      () => `${this.map(e)}.get(${v0()})`, () => `[...${this.map(0)}${r.pick([".values()", ".keys()", ""])}][0]`, () => `[...${this.map(0)}][0]?.[${r.pick(["0", "1"])}]`, () => `${this.map(0)}.${r.pick(["keys", "values"])}().next().value`, () => `${this.map(0)}.entries().next().value?.[${r.pick(["0", "1"])}]`,
      () => `[...${this.set(e)}][${r.pick(["0", "1"])}]`, () => `${this.set(0)}.${r.pick(["values", "keys"])}().${r.pick(["next().value", "toArray()[0]", `find(${f()})`, `map(${f()}).toArray()[0]`, `filter(${f()}).next().value`])}`, () => `[${v0()}, ${v0()}][${r.pick(["0", "1", "n"])}]`,
      () => `([${this.one("v") ?? "this_"}] = ${l()})[${r.pick(["0", "1"])}]`.replace("this_", `${this.record(0)}.z`), () => `(({ a: ${this.record(0)}.q } = ${o()}) as any).a`,
      () => `((...w: any[]): any => w${r.pick(["[0]", "[1]", "[n]", ".at(-1)"])})(${this.given()})`, () => `((x: any, ...w: any[]): any => ${r.pick(["x", "w[0]", "[x, ...w][1]"])})(${this.given()})`,
      () => `${f()}(${this.given()})`, () => `${o()}${r.pick([".m", "?.m", "[\"m\"]"])}(${this.given()})`, () => `new (${this.klass()})(${this.given()})${r.pick(["", ".p", ".q", ".m()"])}`,
      () => `({ ...${o()} } as any)${r.pick([".a", ".z", ".m?.()", "[1]"])}`, () => `(({ a, ...w }: any): any => ${r.pick(["w.z", "w.a ?? a", "w.m?.()", "w"])})(${o()})`,
      () => `(${this.prim(e)} ? ${v0()} : ${v0()})`, () => `(${v()} ?? ${v0()})`, () => `(${v()} || ${v0()})`, () => `(${v()} && ${v0()})`, () => `${this.record(e)}.valueOf?.()`, () => `(void ${v0()}, ${v0()})`,
    ])();
  }
  list(d) {
    const r = this.r, l0 = () => this.one("l") ?? `[${this.value(0)}, ${this.value(0)}]`;
    if (d <= 0) return l0();
    const e = d - 1, l = () => this.list(e), v = () => this.value(0), f = () => this.fun(e);
    return r.pick([
      l0, l0, () => `((...w: any[]): any => w)(${this.given()})`, () => `((x: any, ...w: any[]): any => ${r.pick(["w", "[...w, x]"])})(${this.given()})`, () => `[...${l()}, ...${l()}]`, () => `[${v()}, ${this.value(e)}]`, () => `[...${l()}, ${v()}]`, () => `[${v()}, , ...${l()}]`, () => `${l()}.concat(${r.pick([v, l])()}, ${r.pick([v, l])()})`, () => `${l()}.slice(${r.pick(["", "1", "-1", "0, 1", "undefined"])})`,
      () => `${l()}.splice(${r.pick(["0", "0, 1", `0, 1, ${v()}`, `1, 0, ${v()}, ${v()}`])})`, () => `${l()}.fill(${v()}${r.pick(["", ", 1", ", 0, 1"])})`, () => `${l()}.${r.pick(["reverse", "toReversed"])}()`,
      () => `[...${this.map(0)}.${r.pick(["keys", "values"])}()]`, () => `[...${this.set(0)}]`, () => `[...${this.map(0)}][0]`, () => `[...${l()}.${r.pick(["values", "entries"])}()]`, () => `${this.set(0)}.values().toArray()`, () => `((${this.name("w")}x: any): any => { const [, ...w] = x; return w; })(${l()})`.replace(/\(w\d+x: any\)/, "(x: any)"),
      () => `${l()}.${r.pick(["sort", "toSorted"])}(${r.pick(["", "undefined", f()])})`, () => `${l()}.map(${f()}${r.chance(0.3) ? `, ${v()}` : ""})`, () => `${l()}.filter(${f()}${r.chance(0.3) ? `, ${v()}` : ""})`, () => `(${this.record(e)}.l ??= ${l()})`, () => `[[${v()}]][0]`, () => `(${this.prim(0)} ? ${l()} : ${l()})`,
    ])();
  }
  /** What a call is given, with a spread somewhere. */
  given() { const r = this.r, v = () => this.value(0), s = () => `...${r.pick([() => this.list(0), () => this.list(0), () => this.set(0), () => `${this.map(0)}.values()`])()}`; return r.pick([() => s(), () => `${v()}, ${s()}`, () => `${v()}, ${s()}`, () => `${s()}, ${v()}`, () => `${v()}, ${v()}, ${s()}`, () => `${s()}, ${s()}`])(); }
  map(d) {
    const r = this.r, m = this.one("m"), v = () => this.value(0);
    if (m && (d <= 0 || r.chance(0.6))) return m;
    return r.pick([() => `new Map<any, any>([[${v()}, ${v()}], [${v()}, ${v()}]])`, () => `new Map<any, any>().set(${v()}, ${v()})`, () => `new Map<any, any>(${this.one("m") ?? "null"})`, () => `new Map<any, any>(${this.list(0)}.entries())`, () => `new Map<any, any>([{ 0: ${v()}, 1: ${v()} } as any])`])();
  }
  set(d) {
    const r = this.r, t = this.one("t"), v = () => this.value(0);
    if (t && (d <= 0 || r.chance(0.6))) return t;
    return r.pick([() => `new Set<any>([${v()}, ${v()}])`, () => `new Set<any>(${this.list(0)})`, () => `new Set<any>().add(${v()})`, () => `new Set<any>(${this.map(0)}.${r.pick(["keys", "values"])}())`])();
  }
  /** A pattern for what `record` gives or for a list, with the names that it binds. */
  pattern(of) {
    const r = this.r, names = [], x = () => { const n = this.name("v"); names.push(n); return n; }, or = () => (r.chance(0.35) ? ` = ${this.value(0)}` : "");
    const inner = (deep) => (deep > 0 && r.chance(0.3) ? `${r.chance(0.5) ? `{ a: ${x()}${or()} } = ${this.record(0)}` : `[${x()}${or()}] = ${this.list(0)}`}` : `${x()}${or()}`);
    if (of === "l") return [`[${[r.chance(0.2) ? "" : inner(1), ...(r.chance(0.7) ? [r.chance(0.2) ? "" : inner(1)] : []), ...(r.chance(0.3) ? [`...[${x()}]`] : [])].join(", ")}]`, names];
    const keys = [["a", 1], ["z", 1], ["1", 0], ["\"b c\"", 0], ["[\"a\"]", 0], ["none", 1]].filter(() => r.chance(0.5));
    return [`{ ${[...keys.map(([k, deep]) => `${k}: ${inner(deep)}`), ...(r.chance(0.3) ? [`l: [${x()}${or()}] = [${this.value(0)}]`] : []), ...(r.chance(0.2) ? [`...${x()}`] : [])].join(", ")} }`, names];
  }
  record(d) {
    const r = this.r, o = this.one("o");
    if (o && (d <= 0 || r.chance(0.6))) return o;
    const v = () => this.value(Math.max(0, d - 1)), parts = [`a: ${v()}`], x = this.one("v");
    if (x && !/\W/.test(x)) parts.push(x);
    if (r.chance(0.2)) parts.push(`...${o ?? this.list(0)}`);
    if (r.chance(0.3)) parts.push(`1: ${v()}`); if (r.chance(0.3)) parts.push(`"b c": ${v()}`); if (r.chance(0.3)) parts.push(`l: [${v()}]`); if (r.chance(0.2)) parts.push(`["z"]: ${v()}`);
    if (this.depth < 2) {
      parts.push(r.pick([() => this.method("m"), () => `m: ${this.fun(0)}`, () => `["m"]: ${this.fun(0)}`])());
      if (r.chance(0.4)) parts.push(this.method("toString", "\"s\"")); if (r.chance(0.3)) parts.push(this.method("valueOf", r.pick(["1", "this"])));
      if (r.chance(0.15)) parts.push(`2: ${this.fun(0)}`);
    } else parts.push(`m: (): any => ${this.value(0)}`);
    return `({ ${parts.sort(() => r.next() - 0.5).join(", ")} } as any)`;
  }
  method(k, last) {
    const r = this.r;
    return this.inside(() => {
      const p = k === "m" && r.chance(0.6) ? this.name("p") : undefined; if (p) this.vars.v.push(p);
      return `${k}(${p ? `${p}?: any` : ""}): any { tick(); ${this.see("this")}; ${p ? `${this.see(p)}; ` : ""}${r.chance(0.4) ? `${this.effect(0)}; ` : ""}return ${last ?? r.pick([() => "this", () => "this.a", () => "this.p", () => this.value(1)])()}; }`;
    }, true);
  }
  fun(d) {
    const r = this.r, f = this.one("f");
    if (f && r.chance(0.5)) return f;
    if (this.depth >= 2) return `((): any => ${this.value(0)})`;
    if (r.chance(0.2)) return this.inside(() => {
      const [p, ns] = this.pattern(r.pick(["o", "l"])); this.vars.v.push(...ns);
      return `((${p}: any${r.chance(0.3) ? ` = ${p[0] === "[" ? this.list(0) : this.record(0)}` : ""}): any => { tick(); ${ns.map((n) => `${this.see(n)}; `).join("")}return ${ns[0] ?? "undefined"}; })`;
    }, this.self);
    const self = r.chance(0.35);
    if (d > 0 && r.chance(0.2)) return `${this.record(0)}.m`;
    return this.inside(() => {
      const ps = [this.name("p"), this.name("p"), this.name("p")].slice(0, 1 + r.below(3)); this.vars.v.push(ps[0]);
      const seen = [...ps.map((p) => this.see(p)), ...(self ? [this.see("this")] : [])].map((s) => `${s};`).join(" ");
      const ret = r.pick([() => ps[0], () => ps.at(-1), () => this.value(Math.max(0, d)), () => (self ? "this" : this.value(0)), () => "n"])();
      const head = ps.map((p, i) => `${p}${i && r.chance(0.2) ? `: any = ${this.value(0)}` : "?: any"}`).join(", ");
      return self ? `(function (this: any, ${head}): any { tick(); ${seen} ${r.chance(0.3) ? `${this.effect(0)}; ` : ""}return ${ret}; } as any)` : `((${head}): any => { tick(); ${seen} ${r.chance(0.3) ? `${this.effect(0)}; ` : ""}return ${ret}; })`;
    }, self || this.self);
  }
  klass() { const r = this.r, c = this.one("c"); return c && r.chance(0.7) ? c : r.pick([() => { this.alloc(); return `K${this.i}_${this.bases.length - 1}`; }, () => `${this.value(0)}.constructor`])(); }
  prim(d) {
    const r = this.r, x = () => r.pick([() => this.value(0), () => this.record(Math.max(0, d)), () => this.list(0), () => `[${this.record(0)}]`])();
    return r.pick([
      () => `(${x()} + "")`, () => `("" + ${x()})`, () => `\`a\${${x()}}b\``, () => `String(${x()})`, () => `Number(${x()})`, () => `(+${x()})`, () => `(-${x()})`, () => `(${x()} * 2)`, () => `(${x()} < ${x()})`, () => `(${x()} >= 1)`, () => `(${x()} == 1)`, () => `(${x()} != "s")`, () => `(${x()} === ${x()})`,
      () => `${this.list(0)}.join(${r.pick(["", "\",\"", x()])})`, () => `Math.max(${x()}, 1)`, () => `parseInt(${x()})`, () => `isNaN(${x()})`, () => `(${x()} in ({ s: 1 } as any))`, () => `("a" in ${this.record(0)})`, () => `${this.list(0)}.indexOf(${x()})`, () => `${this.list(0)}.indexOf(1, ${x()})`, () => `${this.list(0)}.includes(${x()}, ${x()})`,
      () => `(typeof ${x()})`, () => `(!${x()})`, () => `${this.list(0)}.${r.pick(["some", "every", "findIndex", "findLastIndex", "forEach"])}(${this.fun(0)}${r.chance(0.3) ? `, ${this.value(0)}` : ""})`, () => `${this.list(0)}.${r.pick(["push", "unshift"])}(${this.value(0)}${r.chance(0.3) ? `, ${this.value(0)}` : ""})`, () => `${this.list(0)}.length`, () => `Object.keys(${this.record(0)}).length`, () => `console.log(${x()}, ${x()})`,
      () => `(${this.list(0)}.length = ${r.pick(["0", "1", "5", x()])})`, () => `${this.list(0)}.at(${x()})`.replace(/^/, "(void ") + ")", () => `Boolean(${x()})`, () => `(${this.value(0)} instanceof A)`, () => `[2, 1].sort((): any => ${x()}).length`, () => `${this.record(0)}.toString()`, () => `${this.record(0)}.hasOwnProperty("a")`, () => `(~${x()})`, () => `(${x()} ** 1)`,
    ])();
  }
  effect(d) { const r = this.r; return r.pick([() => `${this.map(0)}.set(${this.value(0)}, ${this.value(0)})`, () => `${this.set(0)}.add(${this.value(0)})`, () => `${this.map(0)}.forEach(${this.fun(0)}${r.chance(0.3) ? `, ${this.value(0)}` : ""})`, () => `${this.set(0)}.forEach(${this.fun(0)})`, () => this.value(d + 1), () => this.prim(d), () => this.prim(d), () => `${this.list(0)}.push(${this.value(0)})`, () => `${this.record(0)}.${r.pick(["a", "z", "m"])} = ${r.chance(0.8) ? this.value(0) : this.fun(0)}`])(); }
  statement() {
    const r = this.r;
    return r.pick([
      () => { const n = this.name("v"), e = this.value(2); this.vars.v.push(n); return `let ${n}: any = ${e}; ${this.see(n)};`; },
      () => { const n = this.name("v"), e = this.value(2); this.vars.v.push(n); return `let ${n}: any = ${e}; ${this.see(n)};`; },
      () => { const n = this.name("l"), e = this.list(2); this.vars.l.push(n); return `const ${n}: any = ${e}; ${this.see(`${n}[0]`)};`; },
      () => { const n = this.name("o"), e = this.record(1); this.vars.o.push(n); return `const ${n}: any = ${e}; ${this.see(`${n}.a`)};`; },
      () => { const n = this.name("f"), e = this.fun(1); this.vars.f.push(n); return `const ${n}: any = ${e};`; },
      () => { const n = this.name("m"), e = this.map(1); this.vars.m.push(n); return `const ${n}: any = ${e};`; },
      () => { const n = this.name("t"), e = this.set(1); this.vars.t.push(n); return `const ${n}: any = ${e};`; },
      () => { const of = r.pick(["o", "l"]), e = of === "o" ? this.record(1) : r.pick([() => this.list(1), () => this.list(1), () => this.set(0), () => this.map(0)])(), [p, ns] = this.pattern(of); this.vars.v.push(...ns); return `let ${p}: any = ${e}; ${ns.map((n) => `${this.see(n)}; `).join("")}`; },
      () => { const vs = this.vars.v.filter((n) => /^v/.test(n)); if (vs.length < 2) return `${this.effect(0)};`; const x = r.pick(vs), y = r.pick(vs); return `${r.pick([() => `[${x}, ${y}] = [${y}, ${x}]`, () => `({ a: ${x}, z: ${y} = ${this.value(0)} } = ${this.record(0)})`, () => `[${x} = ${this.value(0)}, ...${this.record(0)}.l] = ${this.list(0)}`, () => `({ l: [${x}, ${y} = ${x}] = [${this.value(0)}] } = ${this.record(0)})`])()}; ${this.see(x)}; ${this.see(y)};`; },
      () => `for (const [e, w] of ${r.pick([() => this.map(0), () => `${this.list(0)}.entries()`, () => `${this.map(0)}.entries()`])()}) { tick(); ${this.see("e")}; ${this.see("w")}; }`,
      () => {
        const n = this.name("C"), parent = this.one("c"), up = parent && r.chance(0.5), text = this.inside(() => {
          const ps = [], parts = [];
          if (r.chance(0.6)) parts.push(`q: any = ${this.value(1)};`);
          if (r.chance(0.3)) parts.push(`h: any = ((): any => ${r.pick(["this", "this.q"])});`);
          if (r.chance(0.6)) { ps.push(`${r.pick(["public ", "readonly "])}p?: any`); const a = this.name("p"); if (r.chance(0.4)) ps.push(`${a}: any = ${this.inside(() => this.value(0), false)}`); this.vars.v.push("p"); if (ps.length > 1) this.vars.v.push(a); parts.push(`constructor(${ps.join(", ")}) { ${up ? `super(${r.pick(["", "p", this.inside(() => this.value(0), false)])}); ` : ""}${this.see("this")}; ${this.see("p")}; ${r.chance(0.4) ? `this.q = ${this.value(0)};` : ""} }`); this.vars.v = this.vars.v.filter((x) => x !== "p" && x !== a); }
          parts.push(this.method("m")); if (r.chance(0.3)) parts.push(this.method("toString", "\"s\"")); if (r.chance(0.3)) parts.push(this.method("valueOf", "2"));
          return `class ${n}${up ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
        }, true);
        this.vars.c.push(n);
        return `${text} ${this.see(`new ${n}(${this.value(0)}).${r.pick(["p", "q", "m()"])}`)};`;
      },
      () => `${this.effect(1)};`, () => `${this.effect(1)};`, () => `void ${this.prim(1)};`, () => `void ${this.prim(1)};`,
      () => { const n = this.one("v"); return n ? `${n} = ${this.value(1)}; ${this.see(n)};` : `${this.effect(1)};`; },
      () => `for (const e of ${this.list(1)}) { tick(); ${this.see("e")}; }`,
      () => `try { throw ${this.value(1)}; } catch (e) { ${this.see("e")}; }`,
      () => `if (${this.prim(0)}) { ${this.effect(0)}; } else { ${this.effect(0)}; }`,
    ])();
  }
}
