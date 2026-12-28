// What decorators are given, what they put in the place of it, and when what they add is run.
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const kept: any[] = [];
class Z { z = 1; }
`;
const KINDS = ["method", "getter", "setter", "field", "accessor", "class"];
export class Maker {
  constructor(r) { this.r = r; this.id = 0; }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  val() { return String(this.v++); }
  name() { return this.r.pick(["a", "b", "c"]); }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.v = 1; this.early = false;
    this.by = Array.from({ length: 1 + r.below(3) }, (_, j) => `d${i}_${j}`);
    const made = this.by.map((name) => this.decorator(name)), classes = Array.from({ length: 1 + r.below(2) }, (_, d) => this.cls(d));
    const on = `const o${i}: any = { k: ${this.val()}, d(v: any, c: any): any { ${this.see("this.k")}; ${this.see("v")}; } }; const mk${i} = (x: any): any => (v: any, c: any): any => { ${this.see("x")}; ${this.see("c.name")}; };`;
    const look = `function look${i}(n: any): any { ${["a", "b", "c", "m", "#"].map((k) => (k === "#" ? `n.p?.();` : `${this.see(`n.${k}`)};`)).join(" ")} if (typeof n.m === "function") ${this.see(`n.m(${this.val()})`)}; n.${this.name()} = ${this.val()}; ${this.see(`n.${this.name()}`)}; }`;
    const text = `${look}\nfunction s${i}(n: number): any { tick(); kept.length = 0; ${on} ${made.join(" ")} let C${i}_0: any, C${i}_1: any; try { ${classes.join(" ")} } catch { } for (const C of [C${i}_0, C${i}_1]) if (C) { try { look${i}(new C(n)); } catch { } try { look${i}(C); } catch { } } for (const k of [...kept]) { try { k(); } catch { } } return 0; }`;
    return { text, call: `for (let q = 0; q < 3; q++) s${i}(q)`, ids: this.ids };
  }
  /** What is given for one kind of member. */
  gives(kind) {
    const r = this.r, self = () => r.pick([`${this.see("this")};`, `${this.see(`this.${this.name()}`)};`, "", ""]);
    if (r.chance(0.08)) return r.pick(["return 1;", "return null;", `return "s";`, "return {};"]);
    switch (kind) {
      case "method": return r.pick([() => `return function (this: any, x: any): any { ${self()} ${this.see("x")}; return v.call(this, ${this.val()}); };`, () => `return (x: any): any => ${this.val()};`, () => `return v.bind({ a: ${this.val()} });`, () => "return v;", () => "return Z;"])();
      case "getter": return r.pick([() => `return function (this: any): any { ${self()} return [${this.see("v.call(this)")}, ${this.val()}][1]; };`, () => `return (): any => ${this.val()};`, () => "return v;"])();
      case "setter": return r.pick([() => `return function (this: any, x: any): any { ${self()} ${this.see("x")}; v.call(this, ${this.val()}); };`, () => `return (x: any): any => { kept.push(() => x); };`])();
      case "field": return r.pick([() => `return function (this: any, x: any): any { ${self()} ${this.see("x")}; return ${r.pick(["x", this.val(), "[x]", "undefined"])}; };`, () => `return (x: any): any => ${this.val()};`])();
      case "accessor": return `return { ${[() => `get(this: any): any { ${self()} return ${r.pick(["v.get.call(this)", this.val()])}; }`, () => `set(this: any, x: any): any { ${this.see("x")}; v.set.call(this, ${r.pick(["x", this.val()])}); }`, () => `init(this: any, x: any): any { ${self()} ${this.see("x")}; return ${r.pick(["x", this.val()])}; }`].filter(() => r.chance(0.6)).map((f) => f()).join(", ")} };`;
      default: return "return;";
    }
  }
  decorator(name) {
    const r = this.r;
    const does = () => r.pick([
      () => `${this.see("v")};`, () => `${this.see("c.name")};`, () => `${this.see("c.kind")};`, () => `${this.see("c.static")}; ${this.see("c.private")}; ${this.see("c.metadata")};`, () => `${this.see("c.access")};`,
      () => `if (c.access?.get) kept.push(() => { ${this.see(`c.access.get({ a: ${this.val()}, b: ${this.val()}, c: ${this.val()} })`)}; });`, () => `if (c.access?.set) kept.push(() => { const x: any = {}; c.access.set(x, ${this.val()}); ${this.see(`x.${this.name()}`)}; });`, () => `if (c.access) kept.push(() => { ${this.see(`c.access.has({ a: 1 })`)}; });`,
      () => `if (typeof v === "function" && c.kind !== "class") kept.push(() => { ${this.see(`v.call({ a: ${this.val()} }, ${this.val()})`)}; });`, () => `kept.push(() => { ${this.see("v")}; });`,
      () => `c.addInitializer(function (this: any): any { ${this.see("this")}; ${this.see(`this.${this.name()}`)}; });`, () => `c.addInitializer(function (this: any): any { this.${this.name()} = ${this.val()}; });`, () => `c.addInitializer(function (this: any): any { kept.push(() => look${this.i}(this)); });`,
      () => `if (c.kind === "accessor") { ${this.see("v.get")}; kept.push(() => { ${this.see(`v.get.call(new Z())`)}; }); }`, () => `if (c.kind === "class") kept.push(() => { ${this.see("new v(1)")}; });`, () => `if (c.kind === "class") ${this.see(`new v(1).${this.name()}`)};`, () => `if (c.kind === "class") { ${this.see(`v.${this.name()}`)}; v.${this.name()} = ${this.val()}; }`,
      () => `v = ${this.val()};`, () => "throw 1;", () => `if (n > 0) return;`,
    ])();
    const kinds = KINDS.filter(() => r.chance(0.5));
    return `${r.chance(0.5) ? `const ${name} = (v: any, c: any): any =>` : `function ${name}(this: any, v: any, c: any): any`} { ${Array.from({ length: r.below(4) }, does).join(" ")} ${kinds.map((k) => `if (c.kind === "${k}") { ${this.gives(k)} }`).join(" ")} };`;
  }
  decorators(most = 0.6) {
    const r = this.r, i = this.i;
    return r.chance(most) ? Array.from({ length: 1 + r.below(2) }, () => r.pick([() => `@${r.pick(this.by)} `, () => `@${r.pick(this.by)} `, () => `@${r.pick(this.by)} `, () => `@(${r.pick(this.by)}) `, () => `@o${i}.d `, () => `@(o${i}["d"]) `, () => `@mk${i}(${this.val()}) `, () => `@(n > 0 ? ${r.pick(this.by)} : ${r.pick(this.by)}) `])()).join("") : "";
  }
  ex(me) {
    const r = this.r;
    return r.pick([() => this.val(), () => this.val(), () => `(${this.see("this")}, ${this.val()})`, () => `(${this.see(`this.${this.name()}`)}, ${this.val()})`, () => `(look${this.i}(this), ${this.val()})`, () => `(kept.push(() => look${this.i}(this)), ${this.val()})`, () => `[${this.val()}]`, () => `(${this.see(me)}, ${this.val()})`, () => "new Z()"])();
  }
  cls(d) {
    const r = this.r, i = this.i, me = `C${i}_${d}x`, own = new Set(), members = [], up = d && r.chance(0.6) ? ` extends C${i}_0` : "";
    for (let k = 0, most = 1 + r.below(5); k < most; k++) {
      const fixed = r.chance(0.35) ? "static " : "", f = r.pick(["a", "b", "c", "m", "m"]);
      if (own.has(fixed + f)) continue;
      own.add(fixed + f);
      const at = r.chance(0.1) ? `["${f}"]` : r.chance(0.05) ? `[("${f}" as string)]` : f, by = this.decorators(), body = `${this.see("this")}; ${r.chance(0.5) ? `${this.see(`this.${this.name()}`)}; ` : ""}`;
      if (f === "m") members.push(`${by}${fixed}${at}(x: any): any { ${body}${this.see("x")}; ${r.chance(0.3) ? `${this.see(me)}; ` : ""}return ${this.val()}; }`);
      else members.push(r.pick([() => `${by}${fixed}${at}: any = ${this.ex(me)};`, () => `${by}${fixed}${at}: any = ${this.ex(me)};`, () => `${by}${fixed}${at}: any;`, () => `${by}${fixed}accessor ${at}: any = ${this.ex(me)};`, () => `${by}${fixed}accessor ${at}: any = ${this.ex(me)};`, () => `${by}${fixed}get ${at}(): any { ${body}return ${this.val()}; } ${this.decorators(0.3)}${fixed}set ${at}(x: any) { ${this.see("x")}; }`, () => `${by}${fixed}get ${at}(): any { ${body}return ${this.val()}; }`])());
    }
    if (r.chance(0.2)) members.push(`${this.decorators()}#p: any = ${this.ex(me)}; p(): any { ${this.see("this.#p")}; }`);
    if (r.chance(0.2)) members.push(`static { ${this.see("this")}; ${this.see(me)}; ${this.see(`this.${this.name()}`)}; }`);
    if (r.chance(0.3)) members.push(`constructor(n: any${r.chance(0.3) && !own.has("a") && !up ? ", public a: any = 77" : ""}) { ${up ? "super(n);" : ""} ${this.see(`this.${this.name()}`)}; this.${this.name()} = ${this.val()}; }`);
    const by = this.decorators(0.3), text = members.sort(() => r.below(3) - 1).join(" ");
    // (its name tells its instances apart)
    return r.chance(0.3) ? `C${i}_${d} = ${by}class ${me}${up} { ${text} };` : `{ ${by}class ${me}${up} { ${text} } C${i}_${d} = ${me}; }`;
  }
}
