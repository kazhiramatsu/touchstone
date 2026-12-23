// The classes of classes.mjs, of which some have a constructor that returns something: an instance, what it was given, an object
// written there or a primitive, in front of the rest or behind it.
import { Maker as Classes } from "./classes.mjs";
export class Maker extends Classes {
  classText(name, parent, known = []) {
    const r = this.r, text = super.classText(name, parent, known);
    if (!r.chance(parent ? 0.25 : 0.5)) return text;
    const at = text.indexOf("constructor("), others = this.cs.filter((c) => c !== name);
    const what = r.pick(["arguments[0]", "arguments[1]", `{ kind: ${this.tag()}, held: arguments[0] }`, `{ held: ${others.length ? `new ${r.pick(others)}(${this.tag()})` : "[]"} }`, others.length ? `new ${r.pick(others)}(arguments[0])` : "{ }", "\"text\"", "[arguments[0]]", ...known]);
    const back = `${r.pick(["", "if (arguments[0]) ", `if (arguments[0] !== ${this.tag()}) `])}return ${what} as any;`;
    if (at < 0) return text.replace("{", `{ constructor(_x?: any) { ${parent ? "super(_x); " : ""}${back} }`);
    let end = text.indexOf(") { ", at) + 3, depth = 0;
    // (the first `) { ` is the end of the parameters: none of their values has one)
    for (let i = end - 1; i < text.length; i++) { if (text[i] === "{") depth++; else if (text[i] === "}" && --depth === 0) { if (r.chance(0.8)) end = i; break; } }
    return `${text.slice(0, end)} ${back} ${text.slice(end)}`;
  }
}
