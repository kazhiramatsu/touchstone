// What a test says of what stands in a variable, a property or an array, held to random functions that test and assign: no
// place that asks for an A, and is proved, ever gets anything else. What does get there is what Node shows.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { Random } from "./programs.ts";

/** `v()` is an A, a B, undefined or null, `a()` an A, `n()` some number, and `c()` a choice. */
const HEAD = `class A { kind = "a"; one = 1; }\nclass B { kind = "b"; two = 2; }\nconst c = (): boolean => Math.random() < 0.5, a = (): A => new A(), v = (): any => (c() ? a() : c() ? new B() : c() ? undefined : null), n = (): any => (c() ? 0 : c() ? 1 : c() ? 0.5 : -1);\n`;
type Pick = (...all: readonly string[]) => string;

/** A function with one thing in it that is tested. `site()`: another place that asks for an A. */
function ofValues(r: Random, name: string, site: (e: string) => string): string {
  const pick: Pick = (...all) => r.pick(all), it = r.pick([["x", "y"], ["x", "x"], ["h.x", "y"], ["h.x", "h.x"], ["x", "h.x"]]), x = (): string => r.pick(it);
  const test = (deep = 0): string => {
    const e = r.below(8) ? x() : `(${x()} = ${value()})`, one = pick(`${e} === undefined`, `${e} !== undefined`, `${e} === null`, `null !== ${e}`, `${e} == null`, `${e} != undefined`, e, `!${e}`, `typeof ${e} === "undefined"`, `"object" === typeof ${e}`, `typeof ${e} != "object"`,
      `${e} instanceof A`, `!(${e} instanceof A)`, `${e} instanceof B`, `"one" in Object(${e})`, `${e}?.kind === "a"`, `${e}?.kind !== "b"`, `${e}?.one`, `isA(${e})`, `!isA(${e})`, `Array.isArray(${e})`, "c()");
    return deep > 1 || r.below(3) ? one : pick(`${test(deep + 1)} && ${test(deep + 1)}`, `(${test(deep + 1)} || ${test(deep + 1)})`, `!(${test(deep + 1)})`, `(c() ? ${test(deep + 1)} : ${test(deep + 1)})`);
  };
  const value = (): string => pick("a()", "a()", "a()", "v()", "undefined", "null", x(), `(${x()} ?? a())`, `(${test(2)} ? ${x()} : a())`, `(${x()} || a())`);
  const asks = (): string => site(r.below(6) ? x() : value());
  const one = (depth: number): string => {
    if (depth > 2 || r.below(5) < 2) return r.pick<() => string>([
      asks, asks, asks, asks,
      () => `${x()} = ${value()};`, () => `${x()} = ${value()};`, () => `(${x()}) = ${value()};`,
      () => `if (${test()}) return;`, () => `if (${test()}) return;`,
      () => `if (${test()}) ${x()} = ${value()};`, () => `if (${test()}) ${x()} = ${value()};`,
      () => `${x()} ??= ${value()};`, () => `${x()} ||= a();`, () => `${x()} &&= ${value()};`,
      () => `${test()} && (${x()} = ${value()});`,
      () => `${x()} = (${x()} = undefined, ${value()});`, () => `${x()} = (${x()} = a(), undefined);`,
      () => `h["x"] = ${value()};`, () => `({ x: h.x } = { x: ${value()} });`, () => `[x] = [${value()}];`, () => `delete h.x;`,
      () => `if (${test()}) throw 1;`, () => "f();", () => "f();", () => "c();", () => (depth ? "return;" : "c();"),
      () => `{ let z = ${value()}; ${asks().replace(/\b(?:x|y|h\.x);/, "z;")} if (z === undefined) z = a(); ${site("z")} }`,
    ])();
    return r.pick<() => string>([
      () => `if (${test()}) ${block(depth)}`,
      () => `if (${test()}) ${block(depth)} else ${block(depth)}`,
      () => `if (${test()}) ${block(depth)} else if (${test()}) ${block(depth)}`,
      () => `while (${test()}) { if (c()) break; ${list(depth + 1)} }`,
      () => `do ${block(depth)} while (${test()} && c());`,
      () => `for (const e of [1, 2]) ${block(depth)}`,
      () => `for (let k = 0; k < 2; k++, ${x()} = ${value()}) ${block(depth)}`,
      () => `L${depth}: { if (${test()}) break L${depth}; ${list(depth + 1)} }`,
      () => `L${depth}: for (let k = 0; k < 2; k++) { if (${test()}) continue L${depth}; ${list(depth + 1)} }`,
      () => `try { ${list(depth + 1)} if (c()) throw 1; ${list(depth + 1)} } catch ${block(depth)}`,
      () => `try ${block(depth)} finally ${block(depth)}`,
      () => `switch (${x()}?.kind) { case "a": ${list(depth + 1)} ${pick("break;", "")} case "b": ${list(depth + 1)} ${pick("break;", "")} ${pick(`default: ${list(depth + 1)}`, "")} }`,
      () => `{ const g = (): void => ${block(depth)}; g(); }`,
    ])();
  };
  const list = (depth: number, n = 1 + r.below(3)): string => Array.from({ length: n }, () => one(depth)).join(" "), block = (depth: number): string => `{ ${list(depth + 1)} }`;
  // (what is called in between)
  const f = pick("", "", `${x()} = ${value()};`, `if (${test()}) ${x()} = a();`, asks()), strict = r.below(2) ? '"use strict"; ' : "";
  return `function ${name}(p: any, q: any): void { ${strict}let x: any = p, y: any = ${pick("q", "a()", "undefined", "p")}; const h: { x: any } = { x: ${pick("p", "q", "a()")} }, f = (): void => { ${f} }, isA = (e: any): e is A => ${pick("e instanceof A", "e instanceof A", "e !== undefined && e !== null", "e?.kind === \"a\"")}; ${list(0, 3)} }\n${name}(v(), v());`;
}

/** One that goes through an array of its own, in which every element is an A. */
function ofIndices(r: Random, name: string, site: (e: string) => string): string {
  const pick: Pick = (...all) => r.pick(all), xs = (): string => pick("xs", "xs", "xs", "ys", "h.xs"), i = (): string => pick("i", "i", "i", "j", "m", "0", "1", "u"), some = (): string => pick(i(), i(), i(), `${i()} + ${pick("1", i())}`, `${xs()}.length - ${pick("1", "2")}`, `(${i()})`);
  const test = (deep = 0): string => {
    const l = `${xs()}.length`, k = pick(i(), i(), i(), some()), one = pick(`${k} < ${l}`, `${k} < ${l}`, `${l} > ${k}`, `${k} <= ${l}`, `${l} >= ${k}`, `!(${k} >= ${l})`, `!(${l} <= ${k})`, `${k} <= ${l} - ${pick("0", "1", "2")}`, `${k} < ${pick("m", "j", "u")}`, `${pick("m", "j")} > ${k}`, `${k} >= ${l}`, `${l} === ${pick("0", "1", "2")}`, `${l} != 0`, `${pick("1", "2")} !== ${l}`, l, `!${l}`, "c()", `${i()} >= 0`);
    return deep > 1 || r.below(3) ? one : pick(`${test(deep + 1)} && ${test(deep + 1)}`, `(${test(deep + 1)} || ${test(deep + 1)})`, `!(${test(deep + 1)})`);
  };
  const asks = (): string => { const l = xs(); return site(`${l}[${pick(i(), i(), i(), some(), `${l}.length - 1`)}]`); };
  const writes = r.below(3) === 0;
  const effect = (): string => pick(`${pick("i", "j")}++;`, "i++;", `${pick("i", "j")} += ${pick("1", "j", "0.5")};`, `i = ${pick("0", "j", "i + 1", "u", "c() ? 0 : 1", "u >>> 0", "m")};`, "i--;", "f();", `${xs()}.pop();`, `${xs()}.push(a());`, `${pick("xs", "h.xs")} = make();`, `${xs()}.length = 0;`, `xs = ys;`, "c();", ...(writes ? [`${xs()}[${some()}] = a();`, `${xs()}[xs.length] = a();`, `${xs()}[0] = a();`, `if (${test()}) xs[${i()}] = a();`, `if (${test()}) ys[${i()}] = a();`] : [asks(), asks(), asks()]));
  const one = (depth: number): string => {
    if (depth > 2 || r.below(5) < 2) return pick(asks(), asks(), asks(), effect(), effect(), `if (${test()}) return;`, `if (${test()}) ${asks()}`, `if (${test()}) ${asks()}`, `${site(`(${test()} ? ${xs()}[${i()}] : a())`)}`);
    return pick(`if (${test()}) ${block(depth)}`, `if (${test()}) ${block(depth)} else ${block(depth)}`, `for (let i = ${pick("0", "0", "1", "j")}; ${test()}; ${pick("i++", "i++", "i += 1", "i += 2", "++i")}) { if (more()) break; ${list(depth + 1)} }`, `for (let i = 0, m = ${xs()}.length; i < m; i++) { if (more()) break; ${list(depth + 1)} }`, `while (${test()}) { if (more()) break; ${list(depth + 1)} }`, `do { if (more()) break; ${list(depth + 1)} } while (${test()});`,
      `{ const m = ${pick(`${xs()}.length`, `Math.min(${xs()}.length, ${xs()}.length)`, `Math.min(${xs()}.length, j)`, `Math.min(m, ${xs()}.length)`, "m", "2")}; ${list(depth + 1)} }`, `{ const xs = [a(), ${pick("a()", "...ys", "a(), a()")}]; ${list(depth + 1)} }`);
  };
  const list = (depth: number, k = 1 + r.below(3)): string => Array.from({ length: k }, () => one(depth)).join(" "), block = (depth: number): string => `{ ${list(depth + 1)} }`;
  return `function ${name}(u: any): void { const make = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3]) if (c()) all.push(a()); return all; }; let xs = make(), i = ${pick("0", "0", "1", "u")}, j = ${pick("0", "1", "n()")}, rounds = 0; const ys = make(), h = { xs: make() }, m = ${pick("ys.length", "xs.length", "1", "u")}, more = (): boolean => rounds++ > 20, f = (): void => { ${pick("", "", effect(), effect())} }; ${list(0, 3)} }\n${name}(n());`;
}

/** One in which something is called between the test of a property and the place that asks: by its name, as an accessor, as a
 *  constructor, or by the library, which makes a text or a number of an object, or goes through it. */
function ofCalls(r: Random, name: string, site: (e: string) => string): string {
  const pick: Pick = (...all) => r.pick(all), n = name.slice(1), G = `G${n}`, C = `C${n}`, D = `D${n}`, x = `${G}.x${n}`, p = `p${n}`, m = (): string => pick(`m${n}`, `m${n}`, `k${n}`), h = `h${n}`, made = (): string => pick(C, C, D);
  const wild = r.below(3), stores = (): string => (r.below(4) >= wild ? pick("", "", `${G}.y${n} = v();`) : pick(`${x} = v();`, `${x} = a();`, `${G}.y${n} = v();`, `if (c()) ${x} = undefined;`, `if (c()) delete ${x};`, `${G}[c() ? "x${n}" : "y${n}"] = v();`, `Object.assign(${G}, { x${n}: v() });`));
  const effect = (own = true): string => (r.below(4) ? stores() : pick(...(own ? [`this.${m()}();`, `this.${m()}();`, `this.${p} = 1;`, `this.${p};`, `this.f${n} = 1;`] : []), `${h}();`, `if (c()) new ${made()}();`, `${C}.s${n}();`, "if (c()) throw 1;"));
  const members = (some: number): string => [
    `m${n}(z?: any): any { ${effect()} return 1; }`, `k${n}(): any { ${effect()} return "x"; }`, `get ${p}(): any { ${effect()} return 1; } set ${p}(z) { ${effect()} }`, `f${n}: any = ${pick("1", `${h}()`, `v()`)};`, `constructor(z?: any) { SUPER ${effect()} }`,
    `toString(): any { ${effect()} return "t"; }`, `valueOf(): any { ${effect()} return 1; }`, `toJSON(): any { ${effect()} return 1; }`, `*[Symbol.iterator](): any { ${effect()} yield 1; }`,
  ].filter(() => r.below(10) < some).join(" ");
  const o = (): string => pick("o", "o", "o", "d", "e", `new ${made()}()`), any = (): string => pick("(o as any)", "(o as any)", "(d as any)", "(e as any)");
  const call = (): string => pick(`${o()}.${m()}();`, `${o()}.${m()}();`, `${o()}.${m()}(1);`, `${o()}?.${m()}();`, `${o()}["m${n}"]();`, `${o()}.${m()}\`\`;`, `(e as any).${m()}();`, `${o()}.${p};`, `${o()}.${p} = 1;`, `${o()}.${p}++;`, `{ const { ${p} } = ${o()}; }`, `({ ...${o()} });`, `new ${made()}();`, `new ${made()}(1);`, `${C}.s${n}();`, `${h}();`,
    `[1].forEach(${h});`, `[2, 1].sort(${h});`, `String(${o()});`, `\`\${${any()}}\`;`, `${any()} + 1;`, `+${any()};`, `${any()} < 1;`, `${any()} == 1;`, `${any()} === 1;`, `JSON.stringify(${o()});`, `[...${any()}];`, `for (const z of ${any()}) { }`, `new Set(${any()});`, `new Error(${any()});`, `new Date(${any()});`, `[${o()}].join();`, `Math.max(${any()}, 1);`, `isNaN(${any()});`, `"a".concat(${any()});`, `({ } as any)[${any()}];`,
    `[1][${any()}];`, `({ } as any)[${any()}] = 1;`, `${any()}[c() ? "m${n}" : "k${n}"]();`, `${any()}[c() ? "${p}" : "f${n}"];`, `"f${n}" in o;`, `Object.keys(${o()});`, `[1, 2].indexOf(${any()});`, `[3].push(${any()});`, stores(), "a();", "v();");
  const test = (): string => pick(`${x} instanceof A`, `${x} instanceof A`, `!(${x} instanceof A)`, `${x} === undefined`, `${x} !== undefined`);
  const one = (depth: number): string => pick(`if (${x} instanceof A) { ${call()} ${site(x)} }`, `if (${x} instanceof A) { ${call()} ${site(x)} }`, `${x} = a(); ${call()} ${site(x)}`, `{ ${call()} ${site(x)} }`, `if (${test()}) return;`, `${x} = a();`, `${x} = a();`, `try { ${call()} } catch { } ${site(x)}`, depth < 2 ? `if (${test()}) { ${list(depth + 1)} } else { ${list(depth + 1)} }` : call(), depth < 2 ? `for (let i = 0; i < 2; i++) { ${list(depth + 1)} }` : call());
  const list = (depth: number, k = 1 + r.below(3)): string => Array.from({ length: k }, () => one(depth)).join(" ");
  return `const ${G}: any = { x${n}: a(), y${n}: a() }, ${h} = (): any => { ${effect(false)} };
class ${C} { ${members(6).replace("SUPER", "")} static s${n}(): any { ${effect(false)} } }
class ${D} extends ${C} { ${members(3).replace("SUPER", "super();")} }
function ${name}(u: any, w: any): void { ${x} = u; const o = new ${C}(), d = new ${D}(), e = c() ? o : d; ${x} = w; ${list(0, 6)} }\n${name}(v(), v());`;
}

/** So many places are proved, of so many, among those that get nothing but an A in any run here. Where it is less than it was,
 *  the lowering says less: is it meant? */
const PROVED = { values: [38, 92], indices: [43, 72], calls: [59, 263] }, MANY = { values: 60, indices: 60, calls: 100 }, OF = { values: ofValues, indices: ofIndices, calls: ofCalls };
export function wrongNarrowed(of: keyof typeof PROVED, from = 1, many = MANY[of]): string[] {
  const r = new Random(from), functions: { text: string; sites: number[] }[] = [];
  let sites = 0;
  for (let k = 0; k < many; k++) { const mine: number[] = []; functions.push({ text: OF[of](r, `f${k}`, (e) => { mine.push(sites); return `{ const q${sites++}: A = ${e}; }`; }), sites: mine }); }
  const text = HEAD + functions.map((f) => f.text).join("\n"), { program, source } = load("narrowed.ts", text), result = checkSource(program, source), wrong: string[] = [], says = new Map<number, string>();
  if (result.status === "cannot tell") return [`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}`];
  for (const g of result.goals) if (ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)) says.set(Number(g.place.name.slice(1)), g.verdict);
  const got = new Map<number, unknown>(), reached = new Set<number>(), js = ts.transpile(text.split("\n").filter((l) => !/^f\d+\(/.test(l)).join("\n"), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "is($1, $2);");
  new Function("Math", "is", "run", `${js}\nrun([${functions.map((_, k) => `f${k}`).join(", ")}], v, n, A);`)({ min: Math.min, random: () => r.next() }, (k: number, x: unknown) => { reached.add(k); if ((x as object | undefined)?.constructor?.name !== "A") got.set(k, x); }, (fs: ((...as: unknown[]) => void)[], v: () => unknown, n: () => unknown) => {
    for (const f of fs) for (let k = 0; k < 150; k++) { try { of === "indices" ? f(n()) : f(v(), v()); } catch { } }
  });
  let proved = 0, all = 0;
  for (const { text: t, sites: mine } of functions) for (const k of mine) {
    if (!reached.has(k)) continue;
    if (says.get(k) === "unreached") { wrong.push(`q${k} is said never to be reached:\n${t}`); continue; }
    if (got.has(k)) { if (says.get(k) !== "open") wrong.push(`q${k} is ${says.get(k)}, and has got ${typeof got.get(k) === "object" && got.get(k) ? "a B" : String(got.get(k))}:\n${t}`); } else { all++; if (says.get(k) !== "open") proved++; }
  }
  if (from === 1 && many === MANY[of] && (proved !== PROVED[of][0] || all !== PROVED[of][1])) wrong.push(`${proved} of ${all} are proved, not ${PROVED[of].join(" of ")}`);
  return wrong;
}
if (process.argv[1]?.endsWith("/narrowed.ts")) for (const what of ["values", "indices", "calls"] as const) { const w = wrongNarrowed(what, Number(process.argv[2] ?? 1), Number(process.argv[3] ?? MANY[what])); console.log(what, w.length, w.sort((a, b) => a.length - b.length).slice(0, 5).join("\n\n")); }
