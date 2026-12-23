// The classes of classes.mjs, which extend what an expression gives: a variable, a mixin's class, what a function gives, now and
// then of two classes.
import { Maker as Classes } from "./classes.mjs";
export class Maker extends Classes {
  snippet(i) { this.bases = 0; this.before = []; const s = super.snippet(i); return { ...s, text: `${this.before.join(" ")} ${s.text}` }; }
  classText(name, parent, known = []) {
    const r = this.r, text = super.classText(name, parent, known), from = `class ${name} extends ${parent} {`;
    if (!parent || known.length || !text.startsWith(from) || !r.chance(0.6)) return text;
    const b = `b${this.i}_${this.bases++}`, other = r.chance(0.1) ? r.pick(this.cs.filter((c) => c !== name)) : parent;
    const mixin = (extra) => { this.before.push(`const ${b} = (C: any): any => { ${this.see("C")}; return class K${b} extends C { ${extra} }; };`); return other === parent ? `${b}(${parent})` : `(${b}(${parent}), ${b}(${other}))`; };
    const by = r.pick([
      () => `(0, ${parent})`, () => { this.before.push(`const ${b} = (C: any): any => C;`); return other === parent ? `${b}(${parent})` : `(${b}(${other}), ${b}(${parent}))`; },
      () => mixin(""), () => mixin(`extra: any = ${this.tag()}; look(): any { ${this.see("this")}; return super.look(); }`),
      () => mixin(`#own2: any = ${this.tag()}; held: any = this.#own2; get look2(): any { ${this.see("this")}; return this.#own2; }`), () => mixin(`constructor(...given: any[]) { super(...given); this.kind = ${this.tag()}; ${this.see("this")}; }`),
    ])();
    return `class ${name} extends (${by} as any) {${text.slice(from.length)}`;
  }
}
