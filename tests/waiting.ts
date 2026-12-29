// What is known of things that something changes which is called later: by a timer, for a promise, for an event, or by what the library does with what it is
// given. Random programs, whose functions run beside one another, each in Node: no place that asks for a string, and is proved, ever gets anything else.
import { spawnSync } from "node:child_process";
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { Random } from "./programs.ts";

const HEAD = `/// <reference types="node" />
import * as fs from "node:fs"; import * as os from "node:os"; import * as path from "node:path"; import * as util from "node:util"; import * as crypto from "node:crypto";
const c = (): boolean => Math.random() < 0.5, v = (): any => (c() ? "a" : c() ? undefined : 1); let left = 9000;
void fs; void os; void path; void util; void crypto;
`;
/** How many places of the first program are proved. */
const SAID = 37;
type Part = string | (() => string);

/** A function that waits now and then, with what it knows of two things and two variables, one of which others assign. */
function waiting(r: Random, name: string, site: (e: string) => string, heard: boolean, only: boolean): string {
  const pick = (...all: readonly Part[]): string => { const one = r.pick(all); return typeof one === "string" ? one : one(); };
  const n = name.slice(1), s = `s${n}`, t = `t${n}`, g = `g${n}`;
  const value = (): string => pick('"a"', '"a"', "undefined", "v()"), some = (): string => pick(`${s}.id`, `${s}.id`, `${s}.id`, `${t}.id`, g, "x");
  const change = (): string => only ? `${s}.id = ${pick("undefined", "1")};` : pick(() => `${s}.id = ${value()};`, () => `${s}.id = ${value()};`, `delete ${s}.id;`, () => `${t}.id = ${value()};`, () => `${g} = ${value()};`, () => `x = ${value()};`);
  const thing = (): string => pick('"a"', "1", `${s}`, "[1, { a: 2 }]", () => `{ toString() { ${change()} return "a"; } }`, () => `{ valueOf() { ${change()} return 1; }, toString() { return "a"; } }`, () => `{ get a() { ${change()} return 1; } }`,
    () => `{ [util.inspect.custom]() { ${change()} return "a"; } }`, () => `{ constructor: undefined, [util.inspect.custom]() { ${change()} return "a"; } }`, () => `{ get constructor() { ${change()} return undefined; } }`, () => `{ get [Symbol.toStringTag]() { ${change()} return "a"; } }`, () => `{ toJSON() { ${change()} return 1; } }`, () => `[{ toString() { ${change()} return "a"; } }]`, () => `(() => { ${change()} })`);
  const calm = (): string => pick('path.join("a", "b");', 'fs.existsSync("a");', "os.cpus();", "process.cwd();", "performance.now();", 'crypto.createHash("sha1").update("a").digest("hex");', 'Buffer.from("a");', "process.memoryUsage();", 'Buffer.from("a").toString("hex");', "new Date(0).toISOString();", 'fs.statSync("/").isFile();', () => `JSON.stringify(${thing()});`, () => `console.log(${thing()}, ${thing()});`,
    () => `console.error(${pick('"%s"', '"%o"', '"%j"', '"%d"')}, ${thing()});`, () => `util.format(${pick('"%s"', '"%j"', thing)}, ${thing()});`, () => `util.inspect(${thing()}${pick("", ", { depth: 0 }", ", { getters: true }", ", { showHidden: true }", ", true")});`,
    () => `try { ${pick("path.join", "fs.existsSync", "process.stdout.write", "Buffer.from", "clearTimeout", "fs.readFileSync", "Buffer.byteLength", "btoa", "Buffer.concat", "crypto.randomInt", 'crypto.createHash("sha1").update', 'Buffer.from("a").toString', "util.isDeepStrictEqual")}(${thing()} as any); } catch { }`, () => `try { fs.readFileSync("/", ${thing()} as any); } catch { }`);
  const later = (deep: number): string => {
    const f = (): string => pick(() => `() => { ${list(deep + 1)} }`, () => `() => { ${change()} }`, () => `() => { ${change()} }`, () => `async () => { ${list(deep + 1)} }`, () => `function () { ${list(deep + 1)} return { then(go: any) { ${change()} go(1); } }; }`);
    return pick(() => `setTimeout(${f()}, ${pick("0", "1")});`, () => `setTimeout(${f()}, 0);`, () => `setImmediate(${f()});`, () => `queueMicrotask(${f()});`, () => `process.nextTick(${f()});`, () => `crypto.${pick("randomBytes", "randomInt")}(4, ${f()});`, () => `void Promise.resolve(${value()}).then(${f()});`, () => `void Promise.resolve(1).finally(${f()});`,
      () => `void Promise.reject(1).catch(${f()});`, () => `{ const h = setTimeout(${f()}, 0); ${list(deep + 1)} clearTimeout(h); }`, () => `void new Promise<void>((go) => { ${list(deep + 1)} go(); }).then(${f()});`, () => `void Promise.resolve({ then(go: any) { ${change()} go(1); } });`,
      () => `void Promise.all([1, 2]).then(${f()}, ${f()});`, () => `{ const by = new AbortController(); by.signal.addEventListener("abort", ${f()}); ${list(deep + 1)} ${pick("", "by.abort();")} ${list(deep + 1)} }`, () => (heard ? `process.${pick("stdout", "stderr")}.once("newListener", ${f()});` : `process.once("exit", ${f()});`),
      () => `void (async () => { ${list(deep + 1)} await null; ${list(deep + 1)} })();`);
  };
  const one = (deep: number, waits = false): string => {
    const x = some(), if_ = `if (typeof ${x} === "string")`;
    if (deep > 2) return pick(change, ...(only ? [change, change, change] : []), calm, () => site(x), () => `${if_} { ${calm()} ${site(x)} }`);
    return pick(change, calm, calm, () => site(x), () => later(deep), () => later(deep), () => `${if_} { ${later(deep)} ${site(x)} }`, () => `${if_} { ${calm()} ${site(x)} }`, () => `${if_} { ${list(deep + 1, waits)} ${site(x)} ${list(deep + 1, waits)} }`, () => `${if_} { ${later(deep)} ${list(deep + 1, waits)} ${site(x)} }`,
      () => (waits ? pick("await null;", "await Promise.resolve(1);", () => `for await (const _ of [1]) { void _; ${list(deep + 1, waits)} }`, () => `await new Promise<void>((go) => { setTimeout(go, 0); });`) : `h${n}();`), () => (waits ? `${if_} { ${calm()} await null; ${site(x)} }` : change()), () => `for (let k = 0; k < 2; k++) { ${list(deep + 1, waits)} }`);
  };
  const list = (deep: number, waits = false): string => Array.from({ length: 1 + r.below(deep ? 2 : 4) }, () => one(deep, waits)).join(" ");
  // (of what is so mixed up little is proved. So half of them do one thing between a test and a read)
  if (only) return `const ${s}: any = { id: "a" }, ${t}: any = { id: "a" }; let ${g}: any = "a";
function h${n}(): void { }
async function ${name}(): Promise<void> { let x: any = "a"; ${s}.id = "a"; if (typeof ${s}.id === "string") { ${pick(calm, () => later(2))} ${site(`${s}.id`)} } void x; void ${g}; ${pick("", "", "await null;", () => later(2))} }
void ${name}(); h${n}();`;
  return `const ${s}: any = { id: v() }, ${t}: any = c() ? ${s} : { id: v() }; let ${g}: any = v();
function h${n}(): void { if (left-- < 0) return; let x: any = v(); ${pick("", () => list(1))} void x; }
async function ${name}(): Promise<void> { let x: any = v(); ${list(0, true)} ${list(0, true)} void x; }
void ${name}(); h${n}();`;
}
/** What of these is proved though it is wrong. `many` functions in one program. */
export function wrongWaiting(from = 1, many = 40): string[] {
  const r = new Random(from), functions: { text: string; sites: number[] }[] = [], heard = r.below(4) === 0, wrong: string[] = [];
  let sites = 0;
  for (let k = 0; k < many; k++) { const mine: number[] = []; functions.push({ text: waiting(r, `f${k}`, (e) => { mine.push(sites); return `{ const q${sites++}: string = ${e}; }`; }, heard, k % 4 !== 0), sites: mine }); }
  const text = HEAD + functions.map((f) => f.text).join("\n"), { program, source } = load("waiting.ts", text), result = checkSource(program, source);
  if (result.status === "cannot tell") return [`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}`];
  const says = new Map(result.goals.filter((g) => ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)).map((g) => [Number(g.place.name.slice(1)), g.verdict]));
  // (each function runs beside itself and the others, and again when all is quiet)
  const js = ts.transpile(text.split("\n").filter((l) => !/^void f\d+\(/.test(l)).join("\n"), { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }).replace(/const q(\d+) = (.*);$/gm, "is($1, $2);");
  const run = `let seed_ = ${from}; Math.random = () => { seed_ = (seed_ * 48271) % 2147483647; return seed_ / 2147483647; };
const reached_ = new Set(), got_ = new Map(), is = (k, x) => { reached_.add(k); if (typeof x !== "string") got_.set(k, String(x)); };
${js}
process.setMaxListeners(0); process.stdout.setMaxListeners(0); process.stderr.setMaxListeners(0);
process.on("uncaughtException", () => {}); process.on("unhandledRejection", () => {});
const all_ = [${functions.map((_, k) => `[f${k}, h${k}]`).join(", ")}], still_ = () => new Promise((go) => { const by = setInterval(() => { clearInterval(by); go(); }, 2); });
for (let n_ = 0; n_ < 60; n_++) { for (const [f, h] of all_) { void f().catch(() => {}); if (n_ % 2) { void f().catch(() => {}); try { h(); } catch { } } } if (n_ % 3 === 0) await still_(); else await null; }
await still_(); await still_();
fs.writeSync(3, JSON.stringify([[...reached_], [...got_]])); process.reallyExit(0);`;
  const ran = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-"], { input: run, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["pipe", "ignore", "pipe", "pipe"] });
  if (!ran.output?.[3]) return [`it does not run: ${ran.error ?? ran.signal ?? ran.status} ${ran.stderr.slice(-600)}\n${text}`];
  const [reached, got] = JSON.parse(ran.output[3]) as [number[], [number, string][]], bad = new Map(got);
  let proved = 0, all = 0;
  for (const { text: t, sites: mine } of functions) for (const k of mine) {
    if (!reached.includes(k)) continue;
    if (says.get(k) === "unreached") wrong.push(`q${k} is said never to be reached:\n${t}`);
    else if (bad.has(k)) { if (says.get(k) !== "open") wrong.push(`q${k} is ${says.get(k)}, and has got ${bad.get(k)}:\n${t}`); } else { all++; if (says.get(k) !== "open") proved++; }
  }
  const said = [...says.values()].filter((v) => v !== "open").length;
  if (process.env["COUNT"]) console.log(from, heard, proved, all, reached.length, bad.size, said, says.size);
  // (how many are proved of the first program tells that this asks anything at all)
  if (from === 1 && many === 40 && said !== SAID) wrong.push(`${said} are proved, not ${SAID}`);
  return wrong;
}
/** One thing done between a test and a read, in every one of these on its own. `N` stands for what is known of `n` being no longer so. */
const ACTS = String.raw`
path.join("a", "b"); path.basename("a"); path.resolve("a");
path.join("a", n.id);
path.format({ dir: "a", base: "b" });
path.format({ get dir() { N; return "a"; } });
path.join({ get constructor() { N; return 1; } } as any);
const o: any = { constructor: undefined, [util.inspect.custom]() { N; return ""; } }; path.join(o);
os.cpus(); os.tmpdir(); process.cwd(); process.memoryUsage(); performance.now();
fs.existsSync("a"); fs.statSync("/").isDirectory();
fs.readdirSync("/", { get recursive() { N; return false; } });
fs.readFileSync("/", { get encoding() { N; return null; } } as any);
fs.writeFileSync("/dev/null", Buffer.from("a"));
fs.writeFileSync("/dev/null", { toString() { N; return ""; } } as any);
fs.cpSync("none", "none2", { filter() { N; return false; } });
Buffer.from("a").toString("hex");
Buffer.from("a").toString({ toString() { N; return "hex"; } } as any);
Buffer.from({ valueOf() { N; return "a"; } });
Buffer.concat([Buffer.from("a")]); Buffer.from("abc").indexOf("c"); Buffer.from("a").readUInt8(0);
const b: any = { get length() { N; return 1; } }; Buffer.from(b);
new Uint8Array(4).join("-");
new Uint8Array(4).join({ toString() { N; return "-"; } } as any);
new Uint8Array(4).map(() => { N; return 1; });
new Uint8Array(4).fill({ valueOf() { N; return 1; } } as any);
crypto.createHash("sha1").update("a").digest("hex"); crypto.randomUUID(); crypto.randomBytes(4);
crypto.createHash("sha1", { get outputLength() { N; return undefined; } } as any);
const h = crypto.createHash("sha1"); h.update("a"); h.digest("hex");
crypto.createHash("sha1").update({ get byteLength() { N; return 1; } } as any);
crypto.randomBytes(4, () => { N; }); crypto.randomInt(4, () => { N; });
crypto.randomInt({ valueOf() { N; return 1; } } as any);
crypto.getRandomValues(new Uint8Array(4)); crypto.timingSafeEqual(Buffer.from("a"), Buffer.from("a"));
util.format("%s", 1); util.inspect(n); util.inspect(n, { depth: 1 }); util.inspect({ get a() { N; return 1; } });
util.inspect(n, false, 2, true);
util.inspect({ [util.inspect.custom]() { N; return ""; } });
util.inspect({ get a() { N; return 1; } }, { getters: true });
const o: any = { getters: true }; util.inspect({ get a() { N; return 1; } }, o);
util.inspect({ get [Symbol.toStringTag]() { N; return ""; } });
util.inspect({ b: { a: 2 }, c: 1 }, { sorted() { N; return 1; } });
util.inspect(new Map([[1, { get a() { N; return 1; } }]]), { getters: true });
util.inspect(1, { get depth() { N; return 1; } });
util.format("%s", { toString() { N; return ""; } });
util.format("%j", { toJSON() { N; return ""; } });
util.format("%d", { valueOf() { N; return 1; } });
util.format("%o", { get a() { N; return 1; } });
util.isDeepStrictEqual(1, 2);
util.isDeepStrictEqual({ get a() { N; return 1; } }, { a: 1 });
console.log("a", 1, [n], { a: 1 }); console.error("%s", "a"); console.warn(n.id);
console.log("%s", { toString() { N; return ""; } });
console.log({ [util.inspect.custom]() { N; return ""; } });
console.log([{ get [Symbol.toStringTag]() { N; return ""; } }]);
console.dir({ get a() { N; return 1; } }, { getters: true });
process.stdout.write("a");
setTimeout(() => { N; }, 1); setImmediate(() => { N; }); queueMicrotask(() => { N; }); process.nextTick(() => { N; });
setTimeout(() => { }, { valueOf() { N; return 1; } } as any);
clearTimeout(setTimeout(() => { N; }, 1));
clearTimeout({ [Symbol.toPrimitive]() { N; return 1; } } as any);
void Promise.resolve(1).then(() => { N; }); void Promise.reject(1).catch(() => { N; }); void Promise.resolve(1).finally(() => { N; });
void Promise.all([1, 2]).then(() => { N; }); void Promise.race([1]);
void Promise.all({ *[Symbol.iterator]() { N; yield 1; } });
void Promise.resolve({ get then() { N; return undefined; } });
void Promise.resolve({ then() { N; } });
void new Promise<number>((go) => { go(1); });
void new Promise<void>((go) => { N; go(); });
void new Promise<unknown>((go) => { go({ get then() { N; return undefined; } }); });
void new Promise<unknown>((go) => { setTimeout(() => { N; go(1); }, 0); });
void new Promise<void>((go, no) => { no({ get then() { N; return undefined; } }); }).catch(() => { });
let go = (): void => { }; void new Promise<void>((r) => { go = r; }); go();
let go: (x: unknown) => void = () => { }; void new Promise<unknown>((r) => { go = r; }); go({ get then() { N; return undefined; } });
void (async () => { await null; N; })();
void (async () => { N; await null; })();
const by = new AbortController(); by.signal.addEventListener("abort", () => { N; });
const by = new AbortController(); by.signal.addEventListener("abort", () => { N; }); by.abort();
new Date(0).toISOString(); new URL("a:b").toString(); JSON.stringify(n); JSON.stringify([1, { a: n.id }]);
JSON.stringify({ toJSON() { N; return ""; } });
JSON.stringify({ get a() { N; return ""; } });
JSON.stringify([1], () => { N; return 1; });
class D extends Date { override toISOString(): string { N; return ""; } } const d: Date = new D(0); d.toISOString();
btoa("a"); atob("YQ==");
btoa({ toString() { N; return "a"; } } as any);
process.once("exit", () => { N; });
`.trim().split("\n");
/** How many of these leave what is known, whatever there is besides. */
const LEFT = 27;
/** What there is besides: nothing, a request, a promise, a timer, a listener. */
const BESIDE = ["", 'void fetch("data:,x").catch(() => { });', "void Promise.resolve(1).then((r) => { console.log(r); });", "setTimeout(() => { z.id = undefined; }, 1);", 'process.on("exit", () => { z.id = undefined; });'];
/** Which of these are wrongly said to leave what is known. `part` of `parts` of them: of five each has one of what there is besides. */
export function wrongActs(part = 0, parts = 1): string[] {
  const wrong: string[] = [], act = (a: string): string => a.replace(/\bN\b/g, "z.id = undefined");
  const run = `${HEAD}class Thing { id = "a"; }\nconst out: boolean[] = [];\n${ACTS.map((a) => `{ const z: any = new Thing(), n = z; try { ${act(a)} } catch { } out.push(z.id === undefined); }`).join("\n")}\nfs.writeSync(3, JSON.stringify(out)); process.reallyExit(0);`;
  const ran = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-"], { input: ts.transpile(run, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }), encoding: "utf8", stdio: ["pipe", "ignore", "pipe", "pipe"] });
  if (!ran.output?.[3]) return [`it does not run: ${ran.stderr.slice(-600)}`];
  const changed = JSON.parse(ran.output[3]) as boolean[];
  let proved = 0, all = 0;
  for (const [i, a] of ACTS.entries()) for (const [k, beside] of BESIDE.entries()) {
    if ((i * BESIDE.length + k) % parts !== part) continue;
    const { program, source } = load("waiting.ts", `${HEAD}class Thing { id: string | undefined = "a"; }\nfunction f(n: Thing): void { if (n.id === undefined) return; try { ${act(a)} } catch { } const y: string = n.id; void y; }\nconst z = new Thing(); f(z); f(new Thing()); z.id = undefined; f(z); ${beside} export {};`);
    const result = checkSource(program, source), says = result.status === "cannot tell" ? undefined : result.goals.find((g) => g.place.name === "y")?.verdict;
    if (says === undefined || says === "unreached") { wrong.push(`nothing is said: ${a} ${result.status === "cannot tell" ? result.fault ?? result.gaps[0]?.why : ""}`); continue; }
    if (changed[i]) { if (says !== "open") wrong.push(`it is ${says}, though this is run at once: ${a} ${beside}`); } else { all++; if (says !== "open") proved++; else if (process.env["COUNT"]) console.log("open", k, a); }
  }
  if (process.env["COUNT"]) console.log(proved, "of", all, changed.filter(Boolean).length);
  if (parts === BESIDE.length && proved !== LEFT) wrong.push(`${proved} of ${all} are proved, not ${LEFT}`);
  return wrong;
}
if (process.argv[1]?.endsWith("/waiting.ts")) {
  const from = Number(process.argv[2] ?? 1), w = wrongWaiting(from, Number(process.argv[3] ?? 40));
  console.log("waiting", w.length, w.sort((a, b) => a.length - b.length).slice(0, 3).join("\n\n"));
  if (w.length) process.exitCode = 1;
}
