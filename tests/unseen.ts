// Which of the faults that no test has seen do these programs show? For whoever writes a test after a run of mutator: it asks
// each program alone, of each of those faults alone, and takes a second for ten of them.
//
//    node tests/unseen.ts REPORTS PROGRAM[,PROGRAM...] [FILE:FROM-TO]       (rules/x.ts, or the name of a test of parts.ts)
//
// REPORTS is a directory with files mutation.json in it, of the text as it was then: a fault is looked for by its line where the
// text has changed since. It says for each fault whether a program shows it ("seen"), and lists those that none does.
import { spawn } from "node:child_process";
import { globSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

interface Place { line: number; column: number }
interface Mutant { id: string; status: string; mutatorName: string; replacement: string; location: { start: Place; end: Place } }
interface Fault { file: string; from: number; to: number; replacement: string; line: number; was: string }

const root = fileURLToPath(new URL("..", import.meta.url));
/** The line of the text of today that was this one: the one like it that is nearest to where it would stand. */
function today(then: string[], now: string[], line: number): number | undefined {
  const text = then[line], above = (ls: string[], i: number): number => { let n = 0; while (n < 5 && ls[i - 1 - n] !== undefined && ls[i - 1 - n] === then[line - 1 - n]) n++; return n; };
  const like = now.flatMap((l, i) => (l === text ? [i] : []));
  return like.sort((a, b) => above(now, b) - above(now, a) || Math.abs(a - line) - Math.abs(b - line))[0];
}
function faults(reports: string, where: string | undefined): Fault[] {
  const [, only, from, to] = /^(.*?)(?::(\d+)-(\d+))?$/.exec(where ?? "")!, all: Fault[] = [];
  for (const f of globSync("**/mutation.json", { cwd: reports })) {
    const { files } = JSON.parse(readFileSync(join(reports, f), "utf8")) as { files: Record<string, { source: string; mutants: Mutant[] }> };
    for (const [file, { source, mutants }] of Object.entries(files)) {
      if (only && basename(file) !== only) continue;
      const then = source.split("\n"), text = readFileSync(join(root, file), "utf8"), now = text.split("\n"), starts = [0];
      for (const l of now) starts.push(starts.at(-1)! + l.length + 1);
      for (const { status, replacement, location: { start, end } } of mutants) {
        if ((status !== "Survived" && status !== "NoCoverage") || (from && (start.line < +from || start.line > +to!))) continue;
        const first = today(then, now, start.line - 1), last = first === undefined ? undefined : first + end.line - start.line;
        if (last === undefined || now[last] !== then[end.line - 1]) continue;
        const a = starts[first!]! + start.column - 1, b = starts[last]! + end.column - 1;
        all.push({ file, from: a, to: b, replacement, line: first! + 1, was: text.slice(a, b) });
      }
    }
  }
  return all.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.from - b.from || a.to - b.to));
}
const told = (f: Fault): string => `${f.file}:${f.line} ${f.was} -> ${f.replacement}`.replace(/\s+/g, " ").slice(0, 200);

/** One process: the faults of `all` from `first` on, a hundred of them, each in a copy of the checker's modules. */
async function some(all: Fault[], names: string[], first: number, end: number): Promise<void> {
  registerHooks({
    resolve(specifier, context, next) {
      const r = next(specifier, context), fault = /\?fault=\d+$/.exec(context.parentURL ?? "")?.[0];
      return fault && r.url.startsWith("file:") && !r.url.includes("node_modules") ? { ...r, url: r.url.replace(/\?.*$/, "") + fault } : r;
    },
    load(url, context, next) {
      const r = next(url, context), n = /\?fault=(\d+)$/.exec(url)?.[1];
      if (n === undefined) return r;
      const f = all[+n]!, file = fileURLToPath(url);
      let text = String(r.source);
      if (file === join(root, f.file)) text = text.slice(0, f.from) + f.replacement + text.slice(f.to);
      // (the library's declarations are read once for all of them)
      if (basename(file) === "check.ts") text = text.replace(/^const libraries = /m, "$&(globalThis as any).libraries ??= ");
      return { ...r, source: text };
    },
  });
  for (let i = first; i < end; i++) {
    console.log(`begin ${i}`);
    let shows: string | undefined;
    try {
      const { expected, found, held, judge } = await import(`./held.ts?fault=${i}`) as typeof import("./held.ts"), want = expected();
      const { parts } = names.every((n) => n.endsWith(".ts")) ? { parts: {} as Record<string, () => string[]> } : await import(`./parts.ts?fault=${i}`) as typeof import("./parts.ts");
      const programs = held("rules", "refused", "open", "closed", "joined", "library", "forms");
      for (const n of names) {
        const h = programs.find((p) => p.name === n);
        if (!h && !parts[n]) throw new Error(`no test ${n}`);
        const wrong = h ? judge(h, h.kind === "refused" ? undefined : found(h), want.get(n)).wrong : parts[n]!();
        if (wrong.length) { shows = `${n}: ${wrong[0]!.replace(/\s+/g, " ").slice(0, 120)}`; break; }
      }
    } catch (e) { shows = `it throws: ${String((e as Error).message).slice(0, 120)}`; if (/^it throws: no test/.test(shows)) throw e; }
    console.log(`end ${i} ${shows ?? ""}`);
  }
}

const [reports, programs, where, range] = process.argv.slice(2);
if (!reports || !programs) { console.error("node tests/unseen.ts REPORTS PROGRAM[,PROGRAM...] [FILE:FROM-TO]"); process.exit(2); }
const all = faults(reports, where), names = programs.split(",");
if (range) { const [a, b] = range.split("-"); await some(all, names, +a!, +b!); process.exit(0); }
// (as it is each of them says nothing: a test that fails without a fault shows every fault)
const SOME = 60, LATE = 120_000, seen = new Map<number, string>(), queue: [number, number][] = [];
for (let i = 0; i < all.length; i += SOME) queue.push([i, Math.min(all.length, i + SOME)]);
const worker = async (): Promise<void> => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [first, end] = job, child = spawn(process.execPath, ["--no-warnings", fileURLToPath(import.meta.url), reports, programs, where ?? "", `${first}-${end}`], { stdio: ["ignore", "pipe", "inherit"] });
    let at = first, rest = "", timer = setTimeout(() => {}, 0);
    const wait = (): void => { clearTimeout(timer); timer = setTimeout(() => { seen.set(at, "it does not end"); child.kill("SIGKILL"); }, LATE); };
    wait();
    child.stdout.on("data", (d: Buffer) => {
      wait();
      const ls = (rest + String(d)).split("\n"); rest = ls.pop()!;
      for (const l of ls) { const [, what, n, shows] = /^(begin|end) (\d+) ?(.*)$/.exec(l) ?? []; if (what === "begin") at = +n!; else if (what === "end") { at = +n! + 1; if (shows) seen.set(+n!, shows); } }
    });
    const code = await new Promise<number | null>((done) => { child.on("close", done); });
    clearTimeout(timer);
    if (code !== 0 && !seen.has(at)) { if (code !== null) throw new Error(`a process has ended with ${code}`); seen.set(at, "it ends the process"); }
    if (code !== 0 && at + 1 < end) queue.unshift([at + 1, end]);
  }
};
await Promise.all(Array.from({ length: Number(process.env["TOUCHSTONE_JOBS"] ?? 2) }, worker));
for (const [i, f] of all.entries()) console.log(seen.has(i) ? `seen    ${told(f)}   (${seen.get(i)})` : `UNSEEN  ${told(f)}`);
console.log(`${seen.size} of ${all.length} are seen`);
