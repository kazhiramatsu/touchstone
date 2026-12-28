// What stands under `name` and `length`, of functions and of what is none. What a program does to one function may be done to all,
// so a batch does one sort of such things, or none.
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): any => _v;
const any = (x: any): any => x;
const pick = (n: number, ...xs: any[]): any => xs[n % xs.length];
`;
const NAMES = ["name", "length"];
export class Maker {
  constructor(r) { this.r = r; this.id = 0; this.wild = r.pick(["", "static", "define", "delete", "store"]); this.key = r.pick(NAMES); }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  value() { return this.r.pick(["5", "true", "\"t\"", "[1]", "{ name: 7, length: \"n\" }", "() => 1", "undefined"]); }
  fn() {
    const r = this.r;
    return r.pick([() => "() => 1", () => "(a: any, b?: any): any => a", () => "function (...xs: any[]): any { return xs; }", () => "function named(this: any, a = 1): any { return a; }", () => "class { }", () => "class Own { constructor(readonly a: any) { } }", () => "async (): Promise<number> => 1",
      () => `class { static other = ${this.value()}; }`, () => `Object.assign((): number => 1, { other: ${this.value()} })`, () => "((a: any, b: any): any => a).bind(undefined, 1)", () => "{ m(a: any): any { return a; } }.m", () => "Object.getOwnPropertyDescriptor({ get g(): any { return 1; } }, \"g\")!.get", () => "Math.max", () => "String",
      ...(this.wild === "static" ? [() => `class { static ${this.key}: any = ${this.value()}; }`, () => `class { static get ${this.key}(): any { return ${this.value()}; } }`, () => `class { static [pick(0, "${this.key}")]: any = ${this.value()}; }`, () => `class extends (class { static ${this.key}: any = ${this.value()}; }) { }`] : []),
    ])();
  }
  thing() {
    const r = this.r;
    return r.pick([() => this.fn(), () => this.fn(), () => this.fn(), () => `{ name: ${this.value()}, length: ${this.value()} }`, () => `{ get name(): any { return ${this.value()}; } }`, () => `new (class { name: any = ${this.value()}; })()`, () => "[1, 2]", () => "\"text\"", () => "undefined", () => `new Error(${r.pick(["", "\"e\""])})`, () => "Object.create(null)", () => `new (${r.pick(["class { }", "class Own { }"])})().constructor`])();
  }
  /** The name of what the text gives, read in one of the ways. */
  read(x) {
    const r = this.r, k = r.pick(NAMES), e = () => this.see(`q.${k}`);
    return r.pick([
      () => `${this.see(`any(${x}).${k}`)};`, () => `${this.see(`${x}?.${k}`)};`, () => `${this.see(`(${x} as any)["${k}"]`)};`, () => `${this.see(`(${x} as Function).${k}`)};`, () => `${this.see(`(${x} as { ${k}: any }).${k}`)};`, () => `{ const { ${k}: q } = ${x} as any; ${this.see("q")}; }`, () => `{ let q: any; ({ ${k}: q } = ${x} as any); ${this.see("q")}; }`,
      () => `(({ ${k}: q }: any): any => ${this.see("q")})(${x});`, () => `for (const { ${k}: q } of [${x}] as any[]) ${this.see("q")};`, () => `if (typeof ${x} === "function") ${this.see(`(${x} as any).${k}`)};`, () => `if (${x} instanceof Function) ${this.see(`${x}.${k}`)};`, () => `if (typeof ${x} !== "function") ${this.see(`(${x} as any)?.${k}`)};`,
      () => `((q: Function | { ${k}: any }): any => ${e()})(${x} as any);`, () => `(<T extends Function>(q: T): any => ${e()})(${x} as any);`, () => `((q: unknown): any => typeof q === "function" ? ${e()} : 0)(${x});`, () => `${this.see(`pick(n, "${k}", "other") in Object(${x}) ? (${x} as any)[pick(n, "${k}", "other")] : 0`)};`, () => `${this.see(`(${x} as any)?.constructor?.${k}`)};`, () => `${this.see(`Object(${x}).${k}`)};`,
    ])();
  }
  /** What the program does to a function. */
  change(x) {
    const r = this.r, k = this.key, v = this.value();
    if (this.wild === "define") return r.pick([`Object.defineProperty(${x}, "${k}", { value: ${v} });`, `Reflect.defineProperty(${x}, "${k}", { get: () => (${v}) });`, `Object.defineProperty(${x}, pick(0, "${k}"), { value: ${v} });`, `Object.defineProperties(${x}, { ${k}: { value: ${v} } });`, `for (const by of [Object.defineProperty]) by(${x}, "${k}", { value: ${v} });`]);
    if (this.wild === "delete") return r.pick([`delete (${x} as any).${k};`, `delete (${x} as any)[pick(0, "${k}")];`, `Reflect.deleteProperty(${x}, "${k}");`, `delete (${x} as any).${k}; (${x} as any).${k} = ${v};`, `delete (${x} as any).${k}; Object.assign(${x}, { ${k}: ${v} });`]);
    if (this.wild === "store") return r.pick([`(${x} as any).${k} = ${v};`, `Reflect.set(${x}, "${k}", ${v});`, `Object.assign(${x}, { ${k}: ${v} });`, `(${x} as any)[pick(0, "${k}")] = ${v};`]);
    return "";
  }
  snippet(i) {
    const r = this.r, vs = Array.from({ length: 1 + r.below(3) }, (_, k) => `v${k}`), body = [];
    this.ids = new Set();
    for (const v of vs) body.push(`const ${v}: any = ${r.chance(0.3) ? `pick(n, ${this.thing()}, ${this.thing()})` : this.thing()};`);
    for (let k = 2 + r.below(5); k > 0; k--) body.push(this.wild && r.chance(0.35) ? `try { ${this.change(r.pick(vs))} } catch { }` : `try { ${this.read(r.pick(vs))} } catch { }`);
    return { text: `function s${i}(n: number): any { ${body.join(" ")} }`, call: `for (let q = 0; q < 3; q++) s${i}(q)`, ids: this.ids };
  }
}
