// Programs that mostly declare things, run all the same.    node tests/driven.ts DIR|FILE...
//
//     node tests/driven.ts ~/dev/TypeScript/tests/cases/compiler ~/dev/TypeScript/tests/cases/conformance
//
// TypeScript's own test programs hold every form that its authors could think of, and hardly one calls what it declares.
// Here each gets calls added of its functions, classes and methods, with an object of a new class for every argument, and
// is then compared with Node like the others. What the checker has no rule for is passed over, and what does not parse.
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { observe } from "../src/observe.ts";
import { keeper } from "./kept.ts";
import { shared } from "./share.ts";

const K = ts.SyntaxKind;
/** Calls of what the program declares at its top; undefined when it declares nothing that can be called. */
function calls(text: string): string | undefined {
  const file = ts.createSourceFile("program.ts", text, ts.ScriptTarget.ES2022, true), out: string[] = [];
  let classes = 0, objects = 0;
  const one = (): string => `new zzW${classes++}()`, has = (n: ts.Node, k: ts.SyntaxKind): boolean => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === k) === true;
  const args = (): string[] => [`${one()}, ${one()}, (x: any): any => x`, one(), `[${one()}], { x: ${one()}, y: 1 }`, `1, "s", ${one()}`, ""];
  const attempt = (e: string): void => { out.push(`try { zzuse(${e}); } catch { }`); };
  const members = (o: string, ms: readonly ts.Node[]): void => {
    const names = ms.flatMap((m) => { const n = (m as ts.NamedDeclaration).name; return n && ts.isIdentifier(n) && !has(m, K.StaticKeyword) && !/^(constructor|prototype|__proto__)$/.test(n.text) ? [n.text] : []; });
    for (const k of new Set(names)) { attempt(`${o}.${k}`); for (const a of args().slice(0, 2)) attempt(`${o}.${k}(${a})`); }
  };
  for (const s of file.statements) {
    if (has(s, K.DeclareKeyword)) continue;
    if (ts.isClassDeclaration(s) && s.name) for (const [i, a] of args().slice(0, 4).entries()) {
      const o = `zzo${objects++}`;
      out.push(`let ${o}: any; try { ${o} = new (${s.name.text} as any)(${a}); zzuse(${o}); } catch { }`);
      if (i % 2 === 0) members(o, [...s.members, ...(s.members.find(ts.isConstructorDeclaration)?.parameters ?? [])]);
    }
    if (ts.isFunctionDeclaration(s) && s.name && s.body) for (const a of args()) attempt(`(${s.name.text} as any)(${a})`);
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) {
      for (const a of args().slice(0, 2)) attempt(`(${d.name.text} as any)(${a})`);
      if (d.initializer && ts.isObjectLiteralExpression(d.initializer)) members(`(${d.name.text} as any)`, d.initializer.properties);
    }
  }
  if (out.length === 0) return undefined;
  return `${Array.from({ length: classes }, (_, i) => `class zzW${i} { w${i}: number = ${i}; }`).join(" ")}\nfunction zzuse(v: any): void { try { void v.a; void v.b; void v.x; } catch { } }\n${out.join("\n")}\nexport {};\n`;
}
// (`--one-in 10 --seed 3`: every tenth of them, others for another seed)
const args = process.argv.slice(2), option = (name: string): number | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : Number(args.splice(i, 2)[1]); }, part = option("--one-in") ?? 1, seed = option("--seed") ?? 0;
const chosen = (name: string): boolean => [...`${seed} ${name}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5) % part === 0;
const files = args.flatMap((p) => (statSync(p).isDirectory() ? (readdirSync(p, { recursive: true }) as string[]).filter((f) => /\.m?ts$/.test(f) && !/\.d\.m?ts$/.test(f) && chosen(f)).sort().map((f) => join(p, f)) : [p]));
const dir = mkdtempSync(join(tmpdir(), "touchstone-driven-")), count = { compared: 0, "not answered": 0, "nothing to call": 0, "does not parse": 0, "do not run": 0, "nests too deeply": 0, "stop TypeScript itself": 0, stopped: 0, WRONG: 0 };
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
let values = 0;
interface Made { is: (keyof typeof count)[]; says: string[]; values?: number }
await shared(files.length, (k): Made => {
  const f = files[k]!, name = relative(process.cwd(), f), text = readFileSync(f, "utf8");
  // (one file can hold several, after `// @filename`; and some are written to make TypeScript's parser stumble)
  let more: string | undefined;
  try { more = /^\s*\/\/ *@filename:/im.test(text) ? undefined : calls(text); } catch { return { is: ["does not parse"], says: [] }; }
  if (more === undefined) return { is: ["nothing to call"], says: [] };
  const file = join(dir, "program.ts");
  writeFileSync(file, `${text}\n;${more}`);
  try {
    const { program, source } = load(file), r = checkSource(program, source);
    if (r.status === "cannot tell") return r.fault ? { is: ["not answered", "stopped"], says: [`FAULT  ${name}: ${r.fault}`] } : { is: ["not answered"], says: [] };
    const o = observe(r, 4000, keeper), otherwise = o.otherwise ? [`otherwise in Node's own translation  ${name}`] : [];
    if (o.failed) return { is: ["do not run"], says: [] };
    return o.misses.length ? { is: ["compared", "WRONG"], values: o.values, says: [`WRONG  ${name}: ${o.misses.slice(0, 2).map((m) => `${m.where} (${m.at}) was ${m.seen}`).join("; ")}`, ...otherwise] } : { is: ["compared"], values: o.values, says: otherwise };
  } catch (e) { return { is: [e instanceof RangeError ? "nests too deeply" : /^\s+at .*typescript\.js/m.exec((e as Error).stack?.split("\n").find((l) => /^\s+at /.test(l)) ?? "") ? "stop TypeScript itself" : "stopped"], says: [`stopped  ${name}: ${(e as Error).message.split("\n")[0]!.slice(0, 120)}`] }; }
}, (m) => { for (const c of m.is) count[c]++; for (const s of m.says) console.log(s); values += m.values ?? 0; });
console.log(`${files.length} programs: ${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(", ")}; ${values} values seen`);
process.exitCode = count.WRONG || count.stopped ? 1 : 0;
