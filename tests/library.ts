// Every function of the library that has a translation (src/library.ts), with an object of a class of its own at every
// position.    node tests/library.ts [NAME...]
//
// Each object says when its `toString` or `valueOf` runs and what `this` is there, so that a conversion that the
// translation leaves out is a value that the certificate does not have. A new entry is tried without anything being
// written for it.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check } from "../src/check.ts";
import { arrayCalls, libraryCalls, libraryConstants, libraryNews } from "../src/library.ts";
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
const programs = new Map<string, string>();
const program = (name: string, fill: (m: Maker) => void): void => { const m = new Maker(); fill(m); programs.set(name, m.text()); };

const PLAIN: Record<string, string[][]> = {        // what they take only so
  "JSON.parse": [["K"], ['"[1]"']], "Object.keys": [["K"], ['"ab"'], ["[K]"]], "JSON.stringify": [["1"], ['"a"', "undefined", "2"], ["undefined"]],
};
for (const f of Object.keys(libraryCalls)) program(f, (m) => {
  if (f.startsWith("console.")) {
    for (const as of [["K"], ['"a"', "K"], ["1", "K"], ["[1]", "K"], ["null", "K"], ["`a`", "K"], ["-1", "K"], ["typeof 1", "K"], ["K", "1"], ...["%s", "%d", "%i", "%f", "%o", "%O", "%c", "%%", "%s %s"].flatMap((p) => [[`"${p}"`, "K"], [`"${p}"`, "[K]"], [`"${p}"`, "K", "K"]])]) m.line(`${f}(${m.args(as)});`);
  } else for (const as of PLAIN[f] ?? [["K"], ['"a"', "K"], ["1", "K"], ["K", "K"], ["1", "2", "K"], ["[K]"], [], ["undefined"]]) m.line(`console.log(typeof (${f} as any)(${m.args(as)}));`.replace(`(${f} as any)`, f));
});
const back = "((a: any, b: any, c: any, d: any): any => a)", gives = (m: Maker): string => `((a: any, b: any): any => ${m.object()})`;
for (const f of Object.keys(arrayCalls)) program(`an array's ${f}`, (m) => {
  for (const as of [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["0", "K"], ["K", "K"], ["1", "1", "K"], ["0", "1", "K", "K"], [], ["undefined"], ["undefined", "K"], ["[K]"], ["[K]", "K"]]) {
    const xs = m.args(["K"]), args = as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a])));
    m.line(`const xs: any[] = [${xs}, 2, , undefined]; const r: any = (xs as any).${f}(${args.join(", ")}); console.log(typeof r, Array.isArray(r), r === xs, xs.length); for (const x of xs) void x; if (Array.isArray(r)) for (const x of r) void x;`);
  }
});
for (const c of libraryNews) program(`new ${c}`, (m) => { m.line(`const e: any = new ${c}("a"); console.log(e.message, String(e), e instanceof ${c}, typeof e.stack);`); m.line(`throw new ${c}(${m.args(['"b"'])});`); });

program("the constants", (m) => { for (const c of Object.keys(libraryConstants)) m.line(`console.log("${c}", typeof ${c}, ${c} === ${c});`); });

const only = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), "touchstone-library-"));
let bad = 0, values = 0, n = 0;
try {
  for (const [name, text] of programs) {
    if (only.length && !only.some((o) => name.includes(o))) continue;
    const file = join(dir, "program.ts");
    writeFileSync(file, text);
    const r = check(file), o = observe(r);
    n++;
    values += o.values;
    const why = r.status === "cannot tell" ? `cannot tell: ${r.fault ?? r.gaps.map((g) => g.why).join("; ")}` : o.failed ?? (o.ended && `it ends early: ${o.ended}`) ?? (o.changed ? "with its values recorded it does something else" : undefined) ?? o.misses.map((x) => `${x.where} (${x.at}) was ${x.seen}`)[0];
    if (why) { bad++; console.log(`FAIL  ${name}: ${why}${only.length ? `\n${text}` : ""}`); }
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`${n} programs for the library, ${values} values seen, ${bad} with something left out`);
process.exitCode = bad ? 1 : 0;
