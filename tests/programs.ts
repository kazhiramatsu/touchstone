// Random programs, for tests that ask something of any program (fuzz.ts, properties.ts).
//
// They are JavaScript that runs to its end, with casts and annotations put on at random: no type in them means anything.
// What the checker has no rule for is kept out of the grammar, so that it answers for most of them.

export class Random {
  private s: number;
  constructor(seed: number) { this.s = seed >>> 0; }
  next(): number { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  below(n: number): number { return Math.floor(this.next() * n); }
  chance(p: number): boolean { return this.next() < p; }
  pick<T>(xs: readonly T[]): T { return xs[this.below(xs.length)]!; }
}

/** What a variable or a member mostly holds. The programs keep to it most of the time, and then do not. */
type Shape = "inst" | "arr" | "fn" | "prim" | "map";
const SHAPES: readonly Shape[] = ["inst", "inst", "inst", "arr", "fn", "prim", "map"];
const FIELDS: Record<string, Shape> = { kind: "prim", next: "inst", items: "arr", f: "fn", other: "inst", table: "map" };
const METHODS: Record<string, Shape> = { run: "inst", get: "inst", with: "inst", count: "prim", toString: "prim" as Shape, valueOf: "prim" as Shape, list: "arr" };

/** Writes a program: `new Maker(new Random(seed)).program()`. */
export class Maker {
  private readonly r: Random;
  private names = 0;
  private readonly classes: string[] = [];
  private scope: { name: string; shape: Shape }[][] = [[]];
  private functions = 0;
  private self = false;
  constructor(r: Random) { this.r = r; }

  private fresh(p: string): string { return `${p}${this.names++}`; }
  private add(name: string, shape: Shape): string { this.scope[this.scope.length - 1]!.push({ name, shape }); return name; }
  private some(shape: Shape | undefined, assignable = false): string | undefined {
    const vs = this.scope.flat().filter((v) => (shape === undefined || v.shape === shape) && (!assignable || /^[vp]/.test(v.name)));
    return vs.length ? this.r.pick(vs).name : undefined;
  }
  private inside<T>(f: () => T): T { this.scope.push([]); try { return f(); } finally { this.scope.pop(); } }
  private type(): string { const c = this.r.pick(this.classes); return this.r.pick([c, c, c, "any", "number", `${c}[]`, "unknown", `${c} | undefined`, `Map<any, ${c}>`]); }
  /** What an array or a function is taken for where it is used: anything, or something whose arguments have types. */
  private asArray(): string { return this.r.chance(0.3) ? `${this.r.pick(this.classes)}[]` : "any"; }
  private asFunction(): string { return this.r.chance(0.3) ? `((a?: ${this.type()}, ...b: ${this.r.pick(this.classes)}[]) => any)` : "any"; }
  /** Now and then something else than what is meant to be there. */
  private lie(shape: Shape): Shape { return this.r.chance(0.06) ? this.r.pick(SHAPES) : shape; }

  program(): string {
    // (`fuel` ends what would run on, `level` the instances that make instances in their fields. Both begin anew with every
    // statement, and no error ends more than the statement it comes from: the program runs to its end)
    const out: string[] = ["let fuel = 0, level = 0;", "const tick = (): void => { if (--fuel < 0) throw new Error(\"fuel\"); };"];
    // (two variables that every function and every class sees: one call may assign what another has tested)
    const shared = [this.add(this.fresh("v"), "inst"), this.add(this.fresh("v"), "inst")];
    out.push(`let ${shared.map((v) => `${v}: any = undefined`).join(", ")};`);
    for (let i = 0, n = 2 + this.r.below(4); i < n; i++) out.push(this.classText(false));
    for (let i = 0, n = 1 + this.r.below(3); i < n; i++) out.push(this.functionText());
    for (const v of shared) out.push(`try { ${v} = new ${this.r.pick(this.classes)}(); } catch (${this.fresh("e")}) { }`);
    for (let i = 0, n = 5 + this.r.below(10); i < n; i++) {
      const s = this.statement(2), start = "fuel = 60; level = 0;", one = s.includes("; var ") ? null : /^let (\w+): ([^=]+) = (.*);$/.exec(s);
      // (what a `let` declares at the top is seen by all that follows: its value is made in a function of its own)
      out.push(one && this.r.chance(0.6) ? `${start} let ${one[1]}: ${one[2]} = ((): any => { try { return ${one[3]}; } catch (${this.fresh("e")}) { return undefined; } })();`
        : `try { ${start} ${s.replace(/^let /, "var ")} } catch (${this.fresh("e")}) { }`, "console.log(fuel);");
    }
    // (what it did shows in what it prints: the recorded program has to print the same)
    out.push(...this.scope[0]!.filter((v) => v.shape === "inst").map((v) => `console.log((${v.name} as any) instanceof ${this.r.pick(this.classes)});`), "export {};");
    return out.join("\n");
  }

  private classText(nested: boolean): string {
    const r = this.r, name = this.fresh("C"), parent = this.classes.length && r.chance(0.6) ? r.pick(this.classes) : undefined;
    if (!nested || this.classes.length === 0) this.classes.push(name);
    const self = this.self, parts: string[] = [];
    this.self = true;
    this.inside(() => {
      parts.push("enter = level++;");
      const hidden = Object.keys(FIELDS).filter((k) => r.chance(0.12));
      // (a pair of accessors over a private field, or one that gives what it likes)
      for (const k of hidden) parts.push(r.chance(0.7) ? `#${k}: any = (level < 4 ? ${this.expr(FIELDS[k]!, 0)} : undefined) as any; get ${k}(): any { tick(); return this.#${k}; } set ${k}(x: any) { tick(); this.#${k} = x; }`
        : this.inside(() => `get ${k}(): any { tick(); ${this.body(0, FIELDS[k]!)} }${r.chance(0.5) ? ` set ${k}(${this.add(this.fresh("p"), FIELDS[k]!)}: any) { tick(); ${this.statement(0)} }` : ""}`));
      for (const [k, shape] of Object.entries(FIELDS)) if (!hidden.includes(k) && r.chance(0.45)) parts.push(`${k}: ${this.type()}${r.chance(0.85) ? ` = (level < 4 ? ${this.expr(shape, 1)} : undefined) as any` : " = undefined as any"};`);
      parts.push("leave = level--;");
      if (r.chance(0.6)) parts.push(this.inside(() => {
        return `constructor(${this.params(0)}) { ${parent ? `super(${this.args(1)}); ` : ""}tick(); (this as any).kind = "${r.pick(["a", "b", "c"])}"; ${r.chance(0.6) ? this.statement(1) : ""} }`;
      }));
      for (const [k, shape] of Object.entries(METHODS)) if (r.chance(0.3)) parts.push(this.inside(() => {
        const ps = this.params(0);
        const up = parent && r.chance(0.3) ? `${this.add(this.fresh("v"), shape)}` : undefined;
        return `${k}(${ps}): any { tick(); ${up ? `let ${up}: any = undefined; try { ${up} = (super.${k} as any)${r.pick(["", "?."])}(${this.args(0)}); } catch { } ` : ""}${this.body(1, shape)} }`;
      }));
      // (what the class has itself: a field, a method that makes one, and a block)
      if (r.chance(0.3)) parts.push("static shared: any = undefined;");
      if (r.chance(0.3)) parts.push(`static make(x?: any): any { tick(); const it = new this(x) as any; ${r.chance(0.5) ? "it.other = x;" : ""} return it; }`);
      if (r.chance(0.1)) parts.push(`static { (this as any).shared = ${r.pick(["this", "undefined", "{ kind: \"a\" }"])}; }`);
    });
    this.self = self;
    return `class ${name}${parent ? ` extends ${parent}` : ""} { ${parts.join(" ")} }`;
  }
  private functionText(): string {
    const name = this.add(this.fresh("g"), "fn"), self = this.self;
    this.self = false;
    const text = this.inside(() => {
      const ps = this.params(1);
      return `function ${name}(${ps}): ${this.r.chance(0.4) ? this.type() : "any"} { tick(); ${this.body(2, "inst")} }`;
    });
    this.self = self;
    return text;
  }
  private body(depth: number, shape: Shape): string {
    this.functions++;
    const text = this.inside(() => [...Array.from({ length: 1 + this.r.below(3) }, () => this.statement(depth)), `return ${this.expr(shape, depth)} as any;`].join(" "));
    this.functions--;
    return text;
  }
  private block(depth: number): string { return this.inside(() => `{ ${Array.from({ length: 1 + this.r.below(2) }, () => this.statement(depth)).join(" ")} }`); }
  private args(depth: number): string { return Array.from({ length: this.r.below(3) }, () => (this.r.chance(0.12) ? `...(${this.expr("arr", depth)} as any)` : this.expr(this.r.pick(SHAPES), depth))).join(", "); }
  /** Parameters, the last of which may take all that is left. */
  private params(least: number): string {
    const ps = Array.from({ length: least + this.r.below(3) }, () => `${this.add(this.fresh("p"), this.r.pick(SHAPES))}?: ${this.type()}`);
    return [...ps, ...(this.r.chance(0.2) ? [`...${this.add(this.fresh("p"), "arr")}: any[]`] : [])].join(", ");
  }

  private statement(depth: number): string {
    const r = this.r, d = depth - 1;
    if (depth <= 0) return r.chance(0.5) ? this.store() : `${this.call(1)};`;
    switch (r.below(21)) {
      case 20: {
        // what is tested, and then taken apart by a pattern that assigns it or whose value does
        const v = this.some("inst", true), k = this.add(this.fresh("v"), "inst"), w = this.add(this.fresh("v"), "inst");
        if (!v) return this.store();
        const e = (): string => this.expr("inst", 0), [pattern, from] = r.pick([[`[${v}, ${k} = ${v}]`, `[${e()}]`], [`[${k} = ${v}]`, `[(${v} = ${e()}, undefined)]`], [`{ next: ${k} = ${v}, other: ${v} }`, `{ other: ${e()} }`], [`[${k}, { next: ${v} }]`, `[${v}, { next: ${e()} }]`]] as const);
        return `var ${k}: any = undefined, ${w}: any = undefined; if (${this.testOf(v, 0)}) { (${pattern} = ${from} as any); ${w} = ${v}; (${w} as any).${r.pick(["run", "get", "count"])}(); (${k} as any)?.run(); }`;
      }
      case 19: { const v = this.fresh("x"), k = this.fresh("x"); return `for (const [${k}, ${v}] of (${this.expr("map", 1)}) as ${r.chance(0.4) ? `Map<any, ${r.pick(this.classes)}>` : "any"}) ${this.inside(() => { this.add(v, "inst"); this.add(k, "inst"); return `{ tick(); ${this.block(d)} }`; })}`; }
      case 17: case 18: {
        const v = this.fresh("v"), w = this.fresh("v"), or = (): string => (r.chance(0.5) ? ` = ${this.expr("inst", 0)}` : "");
        const s = r.pick([() => `let { next: ${v}${or()}, other: ${w}${or()} }: ${r.chance(0.4) ? r.pick(this.classes) : "any"} = (${this.expr("inst", 1)} ?? {}) as any;`, () => `let [${v}${or()}, ...[${w}${or()}]]: ${r.chance(0.4) ? `${r.pick(this.classes)}[]` : "any"} = (${this.expr("arr", 1)} ?? []) as any;`,
          () => `let { next: { next: ${v}${or()} } = ${this.expr("inst", 0)}, items: [${w}${or()}] = [] }: any = (${this.expr("inst", 1)} ?? {}) as any;`, () => `let [[${v}${or()}, ${w}${or()}] = []]: any = (${this.expr("map", 1)} ?? []) as any;`, () => `let { next: ${v}${or()}, ...${w} }: any = (${this.expr("inst", 1)} ?? {}) as any;`, () => `var ${v}: any = undefined, ${w}: any = undefined; ({ other: ${v}${or()}, ...${w} } = (${this.expr("inst", 1)} ?? {}) as any);`])();
        this.add(v, "inst");
        this.add(w, "inst");
        return s;
      }
      case 16: {
        // a function that is called before the test above its text has come out, or from another clause
        const v = this.some("inst"), h = this.fresh("h");
        if (!v) return this.store();
        const keep = this.add(this.fresh("v"), "inst"), it = `function ${h}(): void { tick(); ${keep} = ${v}; (${v} as any).${r.pick(["run", "get", "count"])}(); }`;
        return `var ${keep}: any = undefined; ${r.chance(0.3) ? `switch ((${v} as any).kind) { case "a": ${h}(); break; case "b": ${it} default: ${h}(); }`
          : `{ ${h}(); if (${this.testOf(v, 0)}) ${this.functions > 0 ? "return undefined as any;" : "throw 0;"} ${it} ${h}(); }`}`;
      }
      case 0: case 1: case 2: { const shape = r.pick(SHAPES), e = this.expr(shape, depth), v = this.fresh("v"); const s = `${r.pick(["let", "let", "var"])} ${v}: ${r.chance(0.5) ? this.type() : "any"} = ${e} as any;`; this.add(v, shape); return s; }
      case 3: { const shape = r.pick(SHAPES), v = this.some(shape, true); return v ? `${v} ${r.pick(["=", "=", "=", "??=", "||=", "&&="])} ${this.expr(this.lie(shape), depth)} as any;` : this.store(); }
      case 4: case 5: case 6: {
        const old = r.chance(0.4) ? this.some("inst", true) : undefined;
        if (!old) return `if (${this.test(1)}) ${this.block(d)}${r.chance(0.5) ? ` else ${this.block(d)}` : ""}`;
        // the variable that was tested is assigned again, here, by a closure or by a `new`, and read after that: one that
        // is there, or a new one, which the test is sure to let through
        const c = r.pick(this.classes), v = r.chance(0.5) ? old : this.add(this.fresh("v"), "inst"), begin = v === old ? "" : `let ${v}: any = new ${c}(); `;
        const others = this.classes.filter((x) => x !== c), set = `${v} = new ${r.pick(others.length ? others : [c])}() as any`;
        const is = `if ((${v} as any) instanceof ${c})`, k = this.fresh("k");
        const keep = this.add(this.fresh("v"), "inst"), reads = `${keep} = ${v}; (${v} as any).${r.pick(Object.keys(METHODS).filter((m) => m !== "valueOf"))}();`;
        return `${begin}var ${keep}: any = undefined; ${r.pick([
          `${is} { ${set}; ${reads} }`, `${is} { const ${k} = ((): any => ${v}); ${set}; ${keep} = ${k}(); ${reads} }`,
          `${is} { const ${k} = ((): void => { ${set}; }); ${k}(); ${reads} }`, `const ${k} = ((): void => { ${set}; }); ${is} { ${k}(); ${reads} }`,
          `class ${k} { f = (${set}); } ${is} { new ${k}(); ${reads} }`,
          // (the function that tests it assigns it too, when it is called again)
          `const ${k} = ((again: boolean): void => { tick(); if (again) { ${set}; return; } ${is} { ${k}(true); ${reads} } }); ${k}(false);`, `${is} for (let n = 0; n < 2; n++) { tick(); ${keep} = ${v}; ${set}; }`])}`;
      }
      case 7: case 8: return this.store();
      case 9: { const v = this.fresh("x"), xs = this.expr("arr", 1); return `for (const ${v} of (${xs}) as any) ${this.inside(() => { this.add(v, "inst"); return `{ tick(); ${this.block(d)} }`; })}`; }
      case 10: { const v = this.fresh("e"); return `try ${this.block(d)} catch (${v}) ${this.inside(() => { if (r.chance(0.3)) this.add(v, "inst"); return this.block(d); })}${r.chance(0.2) ? ` finally ${this.block(d)}` : ""}`; }
      case 11: return this.functions > 0 ? `if (${this.test(1)}) return ${this.expr("inst", 1)} as any;` : `throw ${this.expr("inst", 1)};`;
      case 12: return this.functions > 0 && r.chance(0.5) ? `if (${this.test(1)}) throw ${this.expr("inst", 1)};` : `${this.call(depth)};`;
      case 13: {
        const v = this.some("inst") ?? "this", end = (): string => (r.chance(0.6) ? "break;" : "");
        // (a case may assign what was tested, and the `default` may stand before it)
        const a = /^[vp]/.test(v) && r.chance(0.25) ? `(${v} = ${this.expr("inst", 0)} as any, "a")` : `"a"`;
        const clauses = [`case ${a}: ${this.block(d)} ${end()}`, `case "b": ${this.block(d)} ${end()}`], at = r.below(3);
        clauses.splice(at, 0, `default: ${this.block(d)} ${at < 2 ? end() : ""}`);
        return `${r.chance(0.3) ? `if (${this.testOf(v, 0)}) ` : ""}switch ((${v} as any).kind) { ${clauses.join(" ")} }`;
      }
      case 14: { const v = this.some("inst", true); return v ? `while (${this.testOf(v, 1)}) { tick(); ${this.block(d)} ${r.chance(0.7) ? `${v} = (${v} as any).next;` : "break;"} }` : this.store(); }
      default: return r.chance(0.35) && this.functions > 0 ? this.local(d) : `${this.call(depth)};`;
    }
  }
  /** A store into an object or an array. */
  private store(): string {
    const r = this.r;
    if (r.chance(0.08)) return `(${r.pick(this.classes)} as any).shared = ${this.expr("inst", 0)};`;
    if (r.chance(0.25)) return `(${this.expr("arr", 0)} as any)[${r.pick(["0", "1", "fuel % 3"])}] = ${this.expr(this.lie("inst"), 1)};`;
    const k = r.pick(Object.keys(FIELDS));
    return `(${this.expr("inst", 1)} as any)${r.chance(0.15) ? `["${k}"]` : `.${k}`} = ${this.expr(this.lie(FIELDS[k]!), 1)};`;
  }
  /** A class of the function's own, evaluated again at every call. */
  private local(depth: number): string {
    const known = [...this.classes], text = this.classText(true), c = /^class (\w+)/.exec(text)![1]!, w = this.fresh("v");
    const body = this.inside(() => { this.add(w, "inst"); this.classes.push(c); return `{ const ${w} = new ${c}(${this.args(0)}); ${this.statement(depth)} ${this.r.chance(0.5) ? `return ${w};` : ""} }`; });
    this.classes.length = 0;
    this.classes.push(...known);
    return `{ ${text} ${body} }`;
  }

  private arrow(depth: number, shape: Shape): string {
    const p = this.fresh("p");
    return `((${p}: any): any => ${this.inside(() => { this.add(p, "inst"); return this.r.chance(0.6) ? `(${this.expr(shape, depth)})` : `{ tick(); ${this.body(Math.max(0, depth), shape)} }`; })})`;
  }
  private call(depth: number): string {
    const r = this.r, d = depth - 1;
    switch (r.below(7)) {
      case 0: return `(${this.expr("arr", d)} as any).${r.pick(["map", "filter", "forEach", "find", "some", "every", "findIndex"])}(${this.expr("fn", d)}${r.chance(0.2) ? `, ${this.expr("inst", 0)}` : ""})`;
      case 1: return `(${this.expr("arr", d)} as ${this.asArray()}).${r.pick(["push", "unshift", "push", "includes", "fill"])}(${this.expr(this.lie("inst"), d)})`;
      case 2: return `(${this.expr("arr", d)} as any).${r.pick(["pop", "shift", "reverse", "slice", "join"])}()`;
      case 3: return `(${this.expr("fn", d)} as ${this.asFunction()})(${this.args(d)})`;
      case 4: if (r.chance(0.5)) return `(${this.expr("map", d)} as ${r.chance(0.4) ? `Map<any, ${r.pick(this.classes)}>` : "any"}).${r.pick([`set(${this.expr("prim", 0)}, ${this.expr(this.lie("inst"), d)})`, `forEach(${this.expr("fn", d)})`, `delete(1)`])}`; return `(${this.expr("arr", d)} as any).${r.pick(["reduce", "sort"])}((${this.arrow(0, "fn")}), ${this.expr("inst", 0)})`;
      default: { const k = r.pick(Object.keys(METHODS)); return `(${this.expr("inst", d)} as any)${this.member(k)}(${k === "toString" || k === "valueOf" ? "" : this.args(d)})`; }
    }
  }

  /** `.k`, or one of the other ways to name it. */
  private member(k: string): string {
    const how = this.r.below(12);
    return how === 0 ? `?.${k}` : how === 1 ? `["${k}"]` : how === 2 ? `[("${k}" as string)]` : how === 3 ? `?.["${k}"]` : `.${k}`;
  }

  private test(depth: number): string { const v = this.some(this.r.chance(0.8) ? "inst" : undefined); return v && this.r.chance(0.9) ? this.testOf(v, depth) : this.expr("prim", depth); }
  private testOf(v: string, depth: number): string {
    const r = this.r;
    const one = (): string => {
      switch (r.below(9)) {
        case 8: return `typeof ${v} ${r.pick(["===", "!=="])} "${r.pick(["object", "function", "string", "undefined"])}"`;
        case 0: case 1: case 2: return `(${v} as any) instanceof ${r.pick(this.classes)}`;
        case 3: case 4: return `(${v} as any).kind ${r.pick(["===", "!=="])} "${r.pick(["a", "b"])}"`;
        case 5: return `"${r.pick(["kind", "next", "run", "get"])}" in (${v} as any)`;
        case 6: return `Array.isArray(${v})`;
        default: return `${v}`;
      }
    };
    if (depth > 0 && r.chance(0.3)) return `${r.chance(0.3) ? "!" : ""}(${one()} ${r.pick(["&&", "||"])} ${one()})`;
    if (depth > 0 && /^[vp]/.test(v) && r.chance(0.06)) return `(${one()} && (${v} = ${this.expr("inst", 0)} as any))`;      // (assigned after it was tested)
    return r.chance(0.2) ? `!(${one()})` : one();
  }

  private expr(shape: Shape, depth: number): string {
    const r = this.r, d = depth - 1;
    if (depth <= 0) {
      const v = r.chance(0.65) ? this.some(shape) : undefined;
      if (v) return v;
      switch (shape) {
        case "inst": return this.self && r.chance(0.4) ? "this" : r.chance(0.1) ? "undefined" : `new ${r.pick(this.classes)}()`;
        case "arr": return r.chance(0.5) ? "([] as any[])" : `[new ${r.pick(this.classes)}()]`;
        case "fn": return `((${this.fresh("p")}: any): any => undefined)`;
        case "map": return r.chance(0.3) ? "new Map<any, any>()" : `new Map<any, any>([[1, new ${r.pick(this.classes)}()]])`;
        case "prim": return r.pick(["1", "0", "\"a\"", "\"b\"", "true"]);
      }
    }
    if (r.chance(0.12)) return `(${this.test(1)} ? ${this.expr(shape, d)} : ${this.expr(shape, d)})`;
    if (r.chance(0.08)) return `(${this.test(1)} ${r.pick(["&&", "||"])} ${this.expr(shape, d)})`;
    if (r.chance(0.07)) { const v = this.some(shape, true); if (v) return `(${v} = ${this.expr(this.lie(shape), d)} as any)`; }
    if (r.chance(0.1)) return `(${this.expr(shape, d)} as ${this.type()})`;
    if (r.chance(0.1)) return `(${this.expr("fn", d)} as ${this.asFunction()})(${this.args(d)})`;
    const field = (k: string): string => `(${this.expr("inst", d)} as any)${r.chance(0.15) ? "?" : ""}.${k}`;
    const method = (k: string): string => `(${this.expr("inst", d)} as any)${this.member(k)}(${this.args(d)})`;
    switch (shape) {
      case "inst": switch (r.below(15)) {
        // (what is given a prototype here, and what it is given, is made there and then: anything else might be an array or a
        //  function, for which there is no rule)
        case 14: { const c = (): string => r.pick(this.classes); return r.pick([() => `Object.create(new ${c()}())`, () => `Object.setPrototypeOf(new ${c()}(), new ${c()}())`, () => `({ __proto__: new ${c()}(${this.args(d)}), kind: "b", ${this.literalMethod(d)} })`, () => `Object.create(${c()}.prototype, { next: { value: ${this.expr("inst", 0)}, writable: true } })`,
          () => `Reflect.construct(${c()}, [${this.args(d)}])`, () => `Object.setPrototypeOf({ kind: "a" }, ${r.chance(0.2) ? `Object.setPrototypeOf(${c()}.prototype, new ${c()}())` : `${c()}.prototype`})`])(); }
        case 13: return r.pick([() => `({ ...${this.expr("inst", d)}, next: ${this.expr("inst", 0)} })`, () => `({ kind: "a", ...(${this.expr(r.pick(["inst", "inst", "arr"]), d)} as any) })`, () => `((...xs: any[]): any => xs[${r.below(3)}])(${this.args(d)})`])();
        case 11: return `(${r.pick(this.classes)} as any).${r.pick(["shared", "make?.()", `make?.(${this.expr("inst", d)})`])}`;
        case 12: return r.chance(0.5) ? `new (${r.pick(this.classes)} as any).make(${this.expr("inst", 0)})`.replace(/^new (.*)$/, "$1") : `({ get next(): any { tick(); return ${this.expr("inst", 0).replace(/\bthis\b/g, "undefined")}; }, set other(x: any) { tick(); this.kind = x; }, kind: "a" })`;
        case 9: return `(${this.expr("map", d)} as any).get(${this.expr("prim", 0)})`;
        case 10: return r.pick([() => `[...(${this.expr("map", d)} as any).values()][0]`, () => `new Set<any>([${this.expr("inst", d)}]).values().next().value`, () => `[...new Set<any>(${this.expr("arr", d)} as any)][0]`, () => `(([${this.some("inst", true) ?? "(({}) as any).q"}] = [${this.expr("inst", d)}]) as any)[0]`])();
        case 0: case 1: case 2: return `new ${r.pick(this.classes)}(${this.args(d)})`;
        case 3: return field(r.pick(["next", "other"]));
        case 4: return method(r.pick(["run", "get", "with"]));
        case 5: return `(${this.expr("arr", d)} as any)${r.pick(["[0]", "[1]", ".pop()", ".at(0)", "[fuel % 2]"])}`;
        case 6: return `(${this.expr("arr", d)} as any).${r.pick(["find", "reduce"])}(${this.expr("fn", d)})`;
        case 7: return `({ kind: "${r.pick(["a", "b", "z"])}", next: ${this.expr("inst", d)}, items: ${this.expr("arr", 0)}${r.chance(0.5) ? `, ${this.literalMethod(d)}` : ""} })`;
        default: return this.expr("inst", 0);
      }
      case "map": switch (r.below(5)) {
        case 0: return field("table");
        case 1: return `(new Map<any, any>(${this.expr("map", d)} as any))`;
        case 2: return `(${this.expr("map", d)} as any).set(${this.expr("prim", 0)}, ${this.expr(this.lie("inst"), d)})`;
        default: return this.expr("map", 0);
      }
      case "arr": switch (r.below(9)) {
        case 8: return `Array.prototype.${r.pick(["slice", "toReversed"])}.call({ length: 1, 0: ${this.expr("inst", d)} })`;
        case 7: return r.pick([() => `((...xs: any[]): any => xs)(${this.args(d)})`, () => `[${this.expr("inst", 0)}, ...(${this.expr("arr", d)} as any)]`, () => `((${this.fresh("p")}: any, ...xs: any[]): any => [...xs])(${this.args(d)})`])();
        case 6: return r.pick([() => `[...(${this.expr("map", d)} as any).values()]`, () => `[...new Set<any>([${this.expr("inst", d)}])]`, () => `[...(${this.expr("arr", d)} as any).entries()].map((${this.fresh("p")}: any): any => ${this.expr("inst", 0)})`])();
        case 0: case 1: return `[${Array.from({ length: r.below(3) }, () => this.expr(this.lie("inst"), d)).join(", ")}${r.chance(0.15) ? `, ...(${this.expr("arr", 0)} as any)` : ""}]`.replace("[, ", "[");
        case 2: return field("items");
        case 3: return `(${this.expr("arr", d)} as any).${r.pick(["map", "filter"])}(${this.expr("fn", d)})`;
        case 4: return `(${this.expr("arr", d)} as any).${r.pick(["slice()", "reverse()", `concat(${this.expr(r.pick(["arr", "inst"]), d)})`, `splice(0, 1, ${this.expr("inst", 0)})`])}`;
        default: return method("list");
      }
      case "fn": switch (r.below(4)) { case 0: return field("f"); case 1: return this.expr("fn", 0); default: return this.arrow(d, r.pick(SHAPES)); }
      case "prim": switch (r.below(7)) {
        case 0: return `((${this.expr("prim", d)} as any) ${r.pick(["+", "-", "<", "==="])} (${this.expr("prim", d)} as any))`;
        case 1: return `String(${this.expr("inst", d)})`;
        case 2: return `\`\${${this.expr(r.pick(["inst", "arr", "prim"]), d)}}\``;
        case 3: return field("kind");
        case 4: return `((${this.expr(r.pick(["inst", "prim"]), d)} as any) ${r.pick(["+", "-", "<", "=="])} (${this.expr("inst", d)} as any))`;
        case 5: return method("count");
        default: return this.expr("prim", 0);
      }
    }
  }
  private literalMethod(depth: number): string {
    const k = this.r.pick(["run", "get", "toString"]), self = this.self;
    this.self = true;
    const text = this.inside(() => { const p = this.add(this.fresh("p"), "inst"); return `${k}(${p}?: any): any { tick(); ${this.body(Math.max(0, depth), "inst")} }`; });
    this.self = self;
    return text;
  }
}
