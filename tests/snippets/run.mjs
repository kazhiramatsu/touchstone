// Thousands of small random programs, many in one file.    node tests/snippets/run.mjs GRAMMAR [BATCHES] [SEED] [PER_BATCH]
//
// What `see(N, e)` is given when the file runs is held against what the prover says can stand at e. Every object comes
// from a class of its own, so that one that is missing shows: in a certificate of few classes the same class from
// elsewhere hides it. (The kernel is not asked. The prover's answer is the least set that it would accept.)
//
// GRAMMAR is one of the files beside this one: flow (what is known after a test), names (scopes), data (objects, arrays,
// conversions) or classes.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { load } from "../../src/check.ts";
import { lower } from "../../src/lower.ts";
import { prove } from "../../src/prove.ts";
const grammar = process.argv[2] ?? "flow", per = Number(process.argv[5] ?? 120);
const { Maker } = await import(`./${grammar}.mjs`);

class Random {
  constructor(seed) { this.s = seed >>> 0; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  below(n) { return Math.floor(this.next() * n); }
  chance(p) { return this.next() < p; }
  pick(xs) { return xs[this.below(xs.length)]; }
}
const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): void => { };
class P { t: any; own: any; }
class A extends P { t: any = "a"; }
class B extends P { t: any = "b"; }
class D extends A { }
enum E { a = "a", b = "b" }
`;
const dir = mkdtempSync(join(tmpdir(), "touchstone-snippets-")), file = join(dir, "snippets.ts");

/** The snippets with what each `see` saw that the certificate lacks; undefined for a batch that is refused. */
function run(snippets) {
  const text = HEAD + snippets.map((s) => `${s.text}\nfuel = 60; try { ${s.call}; } catch { }`).join("\n") + "\nexport {};\n";
  writeFileSync(file, text);
  const { program, source } = load(file);
  if (source.parseDiagnostics.length) return { refused: "parse: " + source.parseDiagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ") + " at " + JSON.stringify(text.slice(Math.max(0, d.start - 60), d.start + 20)))[0] };
  const l = lower(program, source), proof = prove(l.program, l.places.length, Infinity);
  if (proof.gaps.length) return { refused: proof.gaps.map((g) => `${g.why} in ${l.at[g.f][g.n].getText(source).slice(0, 80)}`)[0], line: source.getLineAndCharacterOfPosition(l.at[proof.gaps[0].f][proof.gaps[0].n].getStart(source)).line };
  // what the certificate has at each `see`
  const has = new Map();
  const name = (v) => (v[0] === "inst" ? l.program.classes[v[1]].name : v[0] === "const" || v[0] === "prim" ? "prim" : v[0] === "cls" ? "fn" : v[0]);
  const walk = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "see" && n.arguments.length === 2 && ts.isNumericLiteral(n.arguments[0])) {
      const set = new Set();
      for (const q of l.valueOf.get(n.arguments[1]) ?? []) for (const i of proof.cert.place[q]) set.add(name(proof.cert.vals[i]));
      has.set(Number(n.arguments[0].text), set);
    }
    ts.forEachChild(n, walk);
  };
  walk(source);
  // what it is given when the program runs
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/^export \{\};?$/m, "");
  const saw = new Map();
  const kind = (v) => (v === undefined || v === null ? "undef" : typeof v === "function" ? "fn" : typeof v !== "object" ? "prim" : Array.isArray(v) ? "arr" : Object.getPrototypeOf(v)?.constructor?.name ?? "obj");
  const record = (id, v) => { let s = saw.get(id); if (!s) saw.set(id, (s = new Set())); let k = kind(v); if (k === "Object") k = "obj"; if (/Error$/.test(k)) k = "outside"; s.add(k); };
  const body = js.replace(/const see = [^\n]*\n/, "").replace("let fuel = 0;", "let fuel = 0; const console = { log() { }, error() { } };");
  let errors = 0;
  try { vm.runInNewContext(`"use strict"; (() => {\n${body}\n})();`, { see: record }, { timeout: snippets.length > 1 ? 10000 : 300 }); } catch (e) { return { refused: `does not run: ${e.message}` }; }
  const out = [];
  let seen = 0;
  for (const [id, s] of saw) for (const k of s) { seen++; const c = has.get(id); if (c && !c.has(k)) out.push({ id, saw: k, has: c ? [...c] : undefined }); }
  return { misses: out, seen, sees: has.size, ran: saw.size };
}

function main() {
  const batches = Number(process.argv[3] ?? 5), first = Number(process.argv[4] ?? 1);
  let seen = 0, snips = 0, ran = 0, sees = 0, bad = 0;
  const refused = new Map();
  for (let b = first; b < first + batches; b++) {
    const r = new Random(b * 7919), m = new Maker(r);
    let ss = Array.from({ length: per }, (_, i) => m.snippet(i));
    for (let round = 0; round < 2; round++) {
      let got = run(ss);
      // a batch that is refused is cut in halves until only what is refused is left out
      if (got.refused) {
        const good = [];
        const split = (xs) => { const g = run(xs); if (!g.refused) { good.push(...xs); return; } if (xs.length === 1) { const w = g.refused.replace(/\d+/g, "_").slice(0, 90); refused.set(w, (refused.get(w) ?? 0) + 1); return; } const h = xs.length >> 1; split(xs.slice(0, h)); split(xs.slice(h)); };
        split(ss.slice(0, ss.length >> 1)); split(ss.slice(ss.length >> 1));
        ss = good; got = run(ss);
        if (got.refused) { console.log("a batch stays refused:", got.refused); break; }
      }
      seen += got.seen; snips += ss.length; ran += got.ran; sees += got.sees;
      for (const x of got.misses) {
        const s = ss.find((y) => y.ids.has(x.id));
        if (!s || s.told) continue;
        s.told = true; bad++;
        if (bad > Number(process.env.BAD ?? 4)) continue;
        const small = reduce(s);
        console.log(`\nbatch ${b}: see(${x.id}) saw ${x.saw}, the certificate has ${x.has?.join(", ") || "nothing"}\n${small}\n`);
      }
      break;
    }
    if (bad > Number(process.env.BAD ?? 4)) break;
  }
  console.log(`${grammar}: ${snips} snippets, ${ran} of ${sees} places ran, ${seen} values, ${bad} snippets with a miss`);
  if (refused.size) console.log([...refused].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `  ${n} refused: ${k}`).join("\n"));
  rmSync(dir, { recursive: true, force: true });
  process.exitCode = bad ? 1 : 0;
}
function reduce(s) {
  const wrong = (t) => { try { const g = run([{ ...s, text: t }]); return !g.refused && g.misses.length > 0; } catch { return false; } };
  let best = s.text, changed = true;
  const end = Date.now() + Number(process.env.REDUCE ?? 25) * 1000;
  if (!wrong(best)) return best + "\n// (not by itself)";
  while (changed && Date.now() < end) {
    changed = false;
    for (const re of [/class \w+ extends \w+ \{ \} ?/g, /\{[^{}]*\}/g, /[^;{}]+;/g, /\([^()]*\)/g, / (else|finally) \{ \}/g, /: any/g]) for (const m of [...best.matchAll(re)].reverse()) for (const by of re.source.startsWith("\\{") ? ["{ }", ""] : re.source.startsWith("\\(") ? ["()", "(0)"] : [""]) {
      if (Date.now() > end) break;
      const t = best.slice(0, m.index) + by + best.slice(m.index + m[0].length);
      if (t.length < best.length && wrong(t)) { best = t; changed = true; break; }
    }
  }
  return best;
}
main();
