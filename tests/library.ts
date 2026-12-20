// Every function of the library that has a translation (src/library.ts), with an object of a class of its own at every
// position.    node tests/library.ts [NAME...]
//
// Each object says when its `toString` or `valueOf` runs and what `this` is there, so that a conversion that the
// translation leaves out is a value that the certificate does not have. A new entry is tried without anything being
// written for it.
import { fileURLToPath } from "node:url";
import { checkSource, load } from "../src/check.ts";
import { ITERATOR } from "../src/ir.ts";
import { EACH, HELPER, arrayCalls, libraryCalls, libraryClasses, libraryConstants, libraryNews } from "../src/library.ts";
import { observe } from "../src/observe.ts";

/** A program in the making: `object()` is an instance of a new class, every other one of which answers itself when it is
 *  asked for a text or a number. */
class Maker {
  private readonly classes: string[] = [];
  private readonly lines: string[] = [];
  object(): string {
    const i = this.classes.length + 1, itself = i % 2 ? "valueOf" : "toString", value = i % 2 ? "toString" : "valueOf";
    this.classes.push(`class K${i} { id: number = ${i}; ${value}(): any { console.log("${value}", this.id); return ${i % 2 ? `"${i}"` : i}; } ${itself}(): any { console.log("${itself}", this.id); return this; } }`);
    return `new K${i}() as any`;
  }
  /** "K" stands for such an object. */
  args(as: readonly string[]): string { return as.map((a) => a.replace(/\bK\b/g, () => this.object())).join(", "); }
  line(s: string): void { this.lines.push(`try { ${s} } catch (e) { console.log("it throws"); }`); }
  text(): string { return [...this.classes, ...this.lines].join("\n") + "\n"; }
}
/** The programs by their names. */
export const libraryPrograms = new Map<string, string>();
const program = (name: string, fill: (m: Maker) => void): void => { const m = new Maker(); fill(m); libraryPrograms.set(name, m.text()); };

const PLAIN: Record<string, string[][]> = {        // what they take only so
  "JSON.parse": [["K"], ['"[1]"']], "Object.keys": [["K"], ['"ab"'], ["[K]"]], "JSON.stringify": [["1"], ['"a"', "undefined", "2"], ["undefined"]],
};
for (const f of libraryCalls.keys()) program(f, (m) => {
  if (f.startsWith("console.")) {
    for (const as of [["K"], ['"a"', "K"], ["1", "K"], ["[1]", "K"], ["null", "K"], ["`a`", "K"], ["-1", "K"], ["typeof 1", "K"], ["K", "1"], ...["%s", "%d", "%i", "%f", "%o", "%O", "%c", "%%", "%s %s"].flatMap((p) => [[`"${p}"`, "K"], [`"${p}"`, "[K]"], [`"${p}"`, "K", "K"]])]) m.line(`${f}(${m.args(as)});`);
  } else for (const as of PLAIN[f] ?? [["K"], ['"a"', "K"], ["1", "K"], ["K", "K"], ["1", "2", "K"], ["[K]"], [], ["undefined"]]) m.line(`console.log(typeof (${f} as any)(${m.args(as)}));`.replace(`(${f} as any)`, f));
});
const back = "((a: any, b: any, c: any, d: any): any => a)", gives = (m: Maker): string => `((a: any, b: any): any => ${m.object()})`;
const call = (k: string): string => (k === ITERATOR ? "[Symbol.iterator]" : `.${k}`);
for (const f of arrayCalls.keys()) program(`an array's ${f === ITERATOR ? "iterator" : f}`, (m) => {
  for (const as of [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["0", "K"], ["K", "K"], ["1", "1", "K"], ["0", "1", "K", "K"], [], ["undefined"], ["undefined", "K"], ["[K]"], ["[K]", "K"]]) {
    const xs = m.args(["K"]), args = as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a])));
    m.line(`const xs: any[] = [${xs}, 2, , undefined]; const r: any = (xs as any)${call(f)}(${args.join(", ")}); console.log(typeof r, Array.isArray(r), r === xs, xs.length); for (const x of xs) void x; if (Array.isArray(r) || typeof r === "object" && r !== null && typeof r.next === "function") for (const x of r) void x;`);
  }
});
/** What has no translation yet, whose call is refused. */
const REFUSED = ["union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom"];
/** Goes through what a call gives, if that can be iterated, one step into each part. */
const through = (r: string): string => `if (typeof ${r} === "object" && ${r} !== null && (${r} as any)[Symbol.iterator]) for (const x of ${r} as any) { void x; if (Array.isArray(x)) void [x[0], x[1]]; }`;
const given = [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["K", "K"], []];
for (const [name, { ctor, methods }] of libraryClasses) {
  const pairs = ctor && /Map/.test(name), filled = (m: Maker): string => `new ${name}(${m.args([pairs ? "[[K, K], [K, K]]" : "[K, K]"])})`;
  const makers: ((m: Maker) => string)[] = name === EACH ? [(m) => `${m.args(["[K, K]"])}.values()`, (m) => `new Map(${m.args(["[[K, K]]"])}).entries()`, (m) => `new Set(${m.args(["[K]"])}).values()`] : name === HELPER ? ["map((x: any) => x)", "filter(() => true)", "take(2)", "flatMap((x: any) => [x])"].map((h) => (m: Maker) => `(${m.args(["[K, K]"])} as any).values().${h}`) : [filled];
  for (const k of new Set(methods.flatMap(([names]) => names))) if (!REFUSED.includes(k)) program(`${name}'s ${k === ITERATOR ? "iterator" : k}`, (m) => {
    for (const as of given) for (const make of makers) {
      const args = as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a])));
      m.line(`const c: any = ${make(m)}; const r: any = c${call(k)}(${args.join(", ")}); console.log(typeof r, r === c, c.size); ${through("r")} ${through("c")}`);
    }
  });
  if (name !== EACH && name !== HELPER) program(`new ${name}`, (m) => {
    const one = pairs ? "[K, K]" : "K";
    // (printed, such a thing is asked for its size and its elements)
    if (/^(Map|Set)$/.test(name)) for (const how of ["", '"%s", ', '"%o", ']) for (const own of ["size: any = K;", "[Symbol.iterator](): any { console.log(this.size); return [K].values(); }", "[Symbol.iterator](): any { return { next: () => ({ value: [K, K], done: true }), return: () => K }; }"])
      m.line(`class Own extends ${name}<any, any> { ${m.args([own])} } const c: any = new (Own as any)(${m.args([`[${one}]`])}); console.log(${how}c); console.log(${how}{ in: [c] });`.replace("Set<any, any>", "Set<any>"));
    for (const from of ["", "null", `[${one}]`, `[${one}, ${one}]`, `new Map([[K, K]])`, `new Set([${one}])`, `[${one}].values()`, "[]", "[K]", "5", '"ab"', "[undefined]", "{ [Symbol.iterator]: () => [K].values() }"])
      m.line(`const c: any = new (${name} as any)(${m.args([from])}); console.log(typeof c, c instanceof ${name}, c.constructor === ${name}); ${through("c")}`);
  });
}
for (const c of libraryNews) program(`new ${c}`, (m) => { m.line(`const e: any = new ${c}("a"); console.log(e.message, String(e), e instanceof ${c}, typeof e.stack);`); m.line(`throw new ${c}(${m.args(['"b"'])});`); });

program("the constants", (m) => { for (const c of libraryConstants.keys()) m.line(`console.log("${c}", typeof ${c}, ${c} === ${c});`); });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2);
  let bad = 0, values = 0, n = 0;
  for (const [name, text] of libraryPrograms) {
    if (only.length && !only.some((o) => name.includes(o))) continue;
    const { program, source } = load("library.ts", text), r = checkSource(program, source), o = observe(r);
    n++;
    values += o.values;
    const why = r.status === "cannot tell" ? `cannot tell: ${r.fault ?? r.gaps.map((g) => g.why).join("; ")}` : o.failed ?? (o.ended && `it ends early: ${o.ended}`) ?? (o.changed ? "with its values recorded it does something else" : undefined) ?? o.misses.map((x) => `${x.where} (${x.at}) was ${x.seen}`)[0];
    if (why) { bad++; console.log(`FAIL  ${name}: ${why}${only.length ? `\n${text}` : ""}`); }
  }
  console.log(`${n} programs for the library, ${values} values seen, ${bad} with something left out`);
  process.exitCode = bad ? 1 : 0;
}
