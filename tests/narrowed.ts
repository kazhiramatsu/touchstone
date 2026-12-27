// What a test says of what stands in a variable, a property or an array, held to random functions that test and assign: no
// place that asks for an A, and is proved, ever gets anything else. What does get there is what Node shows.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";
import { Random } from "./programs.ts";

/** `v()` is an A, a B, undefined or null, `a()` an A, `n()` some number, and `c()` a choice. */
const HEAD = `class A { kind = "a"; one = 1; }\nclass B { kind = "b"; two = 2; }\nconst c = (): boolean => Math.random() < 0.5, a = (): A => new A(), v = (): any => (c() ? a() : c() ? new B() : c() ? undefined : null), n = (): any => (c() ? 0 : c() ? 1 : c() ? 0.5 : -1);\n`;
/** One of these. What would take others to be made is made only if it is the one: `() => ...`. */
type Part = string | (() => string);
type Pick = (...all: readonly Part[]) => string;
const picks = (r: Random): Pick => (...all) => { const one = r.pick(all); return typeof one === "string" ? one : one(); };

/** A function with one thing in it that is tested. `site()`: another place that asks for an A. */
function ofValues(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), it = r.pick([["x", "y"], ["x", "x"], ["h.x", "y"], ["h.x", "h.x"], ["x", "h.x"]]), x = (): string => r.pick(it);
  const test = (deep = 0): string => {
    const e = r.below(8) ? x() : `(${x()} = ${value()})`, one = pick(`${e} === undefined`, `${e} !== undefined`, `${e} === null`, `null !== ${e}`, `${e} == null`, `${e} != undefined`, e, `!${e}`, `typeof ${e} === "undefined"`, `"object" === typeof ${e}`, `typeof ${e} != "object"`,
      `${e} instanceof A`, `!(${e} instanceof A)`, `${e} instanceof B`, `"one" in Object(${e})`, `${e}?.kind === "a"`, `${e}?.kind !== "b"`, `${e}?.one`, `isA(${e})`, `!isA(${e})`, `Array.isArray(${e})`, "c()");
    return deep > 1 || r.below(3) ? one : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`, () => `(c() ? ${test(deep + 1)} : ${test(deep + 1)})`);
  };
  const value = (): string => pick("a()", "a()", "a()", "v()", "undefined", "null", x(), `(${x()} ?? a())`, () => `(${test(2)} ? ${x()} : a())`, `(${x()} || a())`);
  const asks = (): string => site(r.below(6) ? x() : value());
  const one = (depth: number): string => {
    if (depth > 2 || r.below(5) < 2) return pick(
      asks, asks, asks, asks,
      () => `${x()} = ${value()};`, () => `${x()} = ${value()};`, () => `(${x()}) = ${value()};`,
      () => `if (${test()}) return;`, () => `if (${test()}) return;`,
      () => `if (${test()}) ${x()} = ${value()};`, () => `if (${test()}) ${x()} = ${value()};`,
      () => `${x()} ??= ${value()};`, () => `${x()} ||= a();`, () => `${x()} &&= ${value()};`,
      () => `${test()} && (${x()} = ${value()});`,
      () => `${x()} = (${x()} = undefined, ${value()});`, () => `${x()} = (${x()} = a(), undefined);`,
      () => `h["x"] = ${value()};`, () => `({ x: h.x } = { x: ${value()} });`, () => `[x] = [${value()}];`, () => `delete h.x;`,
      () => `{ const { z = (${x()} = ${value()}, 1) } = { z: v() } as any; }`, () => `{ const [z = (${x()} = ${value()})] = [v()]; }`, () => `((z: any, w = (${x()} = ${value()})): any => z)(1, v());`,
      () => `((c() ? undefined : isA) as any)?.(${x()} = ${value()});`, () => `((c() ? undefined : [1]) as any)?.[(${x()} = ${value()}, 0)];`, () => `({ z: h.x = ${value()} } = { z: v() } as any);`,
      () => `if (${test()}) throw 1;`, () => "f();", () => "f();", () => "c();", () => (depth ? "return;" : "c();"),
      () => `{ let z = ${value()}; ${asks().replace(/\b(?:x|y|h\.x);/, "z;")} if (z === undefined) z = a(); ${site("z")} }`,
    );
    return pick(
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
      () => `switch (${x()}?.kind) { case "a": ${list(depth + 1)} ${pick("break;", "")} case "b": ${list(depth + 1)} ${pick("break;", "")} ${pick(() => `default: ${list(depth + 1)}`, "")} }`,
      () => `{ const g = (): void => ${block(depth)}; g(); }`,
    );
  };
  const list = (depth: number, n = 1 + r.below(3)): string => Array.from({ length: n }, () => one(depth)).join(" "), block = (depth: number): string => `{ ${list(depth + 1)} }`;
  // (what is called in between)
  const f = pick("", "", () => `${x()} = ${value()};`, () => `if (${test()}) ${x()} = a();`, asks), strict = r.below(2) ? '"use strict"; ' : "";
  return `function ${name}(p: any, q: any): void { ${strict}let x: any = p, y: any = ${pick("q", "a()", "undefined", "p")}; const h: { x: any } = { x: ${pick("p", "q", "a()")} }, f = (): void => { ${f} }, isA = (e: any): e is A => ${pick("e instanceof A", "e instanceof A", "e !== undefined && e !== null", "e?.kind === \"a\"")}; ${list(0, 3)} }\n${name}(v(), v());`;
}

/** One that goes through an array of its own, in which every element is an A. */
function ofIndices(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), xs = (): string => pick("xs", "xs", "xs", "ys", "h.xs"), i = (): string => pick("i", "i", "i", "j", "m", "0", "1", "u"), some = (): string => pick(i(), i(), i(), `${i()} + ${pick("1", i())}`, `${xs()}.length - ${pick("1", "2")}`, `(${i()})`);
  const test = (deep = 0): string => {
    const l = `${xs()}.length`, k = pick(i(), i(), i(), some()), one = pick(`${k} < ${l}`, `${k} < ${l}`, `${l} > ${k}`, `${k} <= ${l}`, `${l} >= ${k}`, `!(${k} >= ${l})`, `!(${l} <= ${k})`, `${k} <= ${l} - ${pick("0", "1", "2")}`, `${k} < ${pick("m", "j", "u")}`, `${pick("m", "j")} > ${k}`, `${k} >= ${l}`, `${l} === ${pick("0", "1", "2")}`, `${l} != 0`, `${pick("1", "2")} !== ${l}`, `${l} === ${xs()}.length`, `${l} !== ${xs()}.length`, `${l} <= ${xs()}.length`, `${pick("m", "j", "i")} !== 0`, `${pick("m", "j", "i")} > 0`, `${i()} !== ${l}`, l, `!${l}`, "c()", `${i()} >= 0`);
    return deep > 1 || r.below(3) ? one : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`);
  };
  const asks = (): string => { const l = xs(); return site(`${l}[${pick(i(), i(), i(), some(), `${l}.length - 1`)}]`); };
  const writes = r.below(3) === 0;
  const effect = (): string => pick(`${pick("i", "j")}++;`, "i++;", `${pick("i", "j")} += ${pick("1", "j", "0.5")};`, `i = ${pick("0", "j", "i + 1", "u", "c() ? 0 : 1", "u >>> 0", "m")};`, "i--;", "f();", "i = next(i);", `i = ${xs()}.length - ${pick("0", "1", "2")};`, `${xs()}.length -= ${pick("1", "2")};`, `${xs()}.length--;`, `${xs()}.length = ${pick("i", "j", "m")};`, `${xs()}.shift();`, `xs = ${xs()}.slice();`, `${xs()}.pop();`, `${xs()}.push(a());`, `${pick("xs", "h.xs")} = make();`, `${xs()}.length = 0;`, `xs = ys;`, "c();", ...(writes ? [`${xs()}[${some()}] = a();`, `${xs()}[xs.length] = a();`, `${xs()}[0] = a();`, `if (${test()}) xs[${i()}] = a();`, `if (${test()}) ys[${i()}] = a();`] : [asks, asks, asks]));
  const one = (depth: number): string => {
    if (depth > 2 || r.below(5) < 2) return pick(asks, asks, asks, effect, effect, () => `if (${test()}) return;`, () => `if (${test()}) ${asks()}`, () => `if (${test()}) ${asks()}`, () => `${site(`(${test()} ? ${xs()}[${i()}] : a())`)}`);
    return pick(() => `if (${test()}) ${block(depth)}`, () => `if (${test()}) ${block(depth)} else ${block(depth)}`, () => `for (let i = ${pick("0", "0", "1", "j")}; ${test()}; ${pick("i++", "i++", "i += 1", "i += 2", "++i")}) { if (more()) break; ${list(depth + 1)} }`, () => `for (let i = 0, m = ${xs()}.length; i < m; i++) { if (more()) break; ${list(depth + 1)} }`, () => `while (${test()}) { if (more()) break; ${list(depth + 1)} }`,
      () => `for (let i = ${xs()}.length - 1; ${pick("i >= 0", "i >= 0", "i > 0", "i--", "i !== -1")}; ${pick("i--", "i--", "i -= 2")}) { if (more()) break; ${list(depth + 1)} }`, () => `for (let i = 0; ${test()}; i++) { if (more()) break; if (${test()}) { ${effect()} ${pick("break;", "return;", "continue;")} } ${list(depth + 1)} }`,
      () => `{ const zs = ${pick(`${xs()}.slice()`, "[] as A[]", `[...${xs()}]`, `${xs()}`)}; for (let i = 0; i < ${pick("m", "xs.length", "ys.length", "2")}; i++) { if (more()) break; ${pick("zs.push(a());", "zs[i] = a();", "zs[i] = a();", () => `if (${test()}) zs[i] = a();`, () => `${effect()} zs[i] = a();`)} } ${pick("", effect)} for (let i = 0; i < ${pick("m", "xs.length", "ys.length", "zs.length", "2")}; i++) { if (more()) break; ${site("zs[i]")} } }`,
      () => `do { if (more()) break; ${list(depth + 1)} } while (${test()});`,
      () => `{ const m = ${pick(`${xs()}.length`, `Math.min(${xs()}.length, ${xs()}.length)`, `Math.min(${xs()}.length, j)`, `Math.min(m, ${xs()}.length)`, "m", "2")}; ${list(depth + 1)} }`, () => `{ const xs = [a(), ${pick("a()", "...ys", "a(), a()")}]; ${list(depth + 1)} }`);
  };
  const list = (depth: number, k = 1 + r.below(3)): string => Array.from({ length: k }, () => one(depth)).join(" "), block = (depth: number): string => `{ ${list(depth + 1)} }`;
  return `function ${name}(u: any): void { const make = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3]) if (c()) all.push(a()); return all; }; let xs = make(), i = ${pick("0", "0", "1", "u")}, j = ${pick("0", "1", "n()")}, rounds = 0; const ys = make(), h = { xs: make() }, m = ${pick("ys.length", "xs.length", "1", "u")}, next = (${pick("i: number", "i: number, by = 1")}): number => ${pick("i + 1", "i + 1", "c() ? i : i + 1", "i - 1", "i * 2", "Math.floor(i)", "i + 0.5", "c() ? i + 1 : -1")}, more = (): boolean => rounds++ > 20, f = (): void => { ${pick("", "", effect, effect)} }; ${list(0, 3)} }\n${name}(n());`;
}

/** One in which something is called between the test of a property and the place that asks: by its name, as an accessor, as a
 *  constructor, or by the library, which makes a text or a number of an object, or goes through it. */
function ofCalls(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), G = `G${n}`, C = `C${n}`, D = `D${n}`, x = `${G}.x${n}`, p = `p${n}`, m = (): string => pick(`m${n}`, `m${n}`, `k${n}`), h = `h${n}`, made = (): string => pick(C, C, D);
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
  const one = (depth: number): string => pick(() => `if (${x} instanceof A) { ${call()} ${site(x)} }`, () => `if (${x} instanceof A) { ${call()} ${site(x)} }`, () => `${x} = a(); ${call()} ${site(x)}`, () => `{ ${call()} ${site(x)} }`, () => `if (${test()}) return;`, `${x} = a();`, `${x} = a();`, () => `try { ${call()} } catch { } ${site(x)}`, () => depth < 2 ? `if (${test()}) { ${list(depth + 1)} } else { ${list(depth + 1)} }` : call(), () => depth < 2 ? `for (let i = 0; i < 2; i++) { ${list(depth + 1)} }` : call());
  const list = (depth: number, k = 1 + r.below(3)): string => Array.from({ length: k }, () => one(depth)).join(" ");
  return `const ${G}: any = { x${n}: a(), y${n}: a() }, ${h} = (): any => { ${effect(false)} };
class ${C} { ${members(6).replace("SUPER", "")} static s${n}(): any { ${effect(false)} } }
class ${D} extends ${C} { ${members(3).replace("SUPER", "super();")} }
function ${name}(u: any, w: any): void { ${x} = u; const o = new ${C}(), d = new ${D}(), e = c() ? o : d; ${x} = w; ${list(0, 6)} }\n${name}(v(), v());`;
}

/** One of the ways in which it is known that an index is one of an array's, or that a store leaves no hole in it, with something else in between. */
function ofNear(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), array = (): string => pick("xs", "xs", "ys", "zs");
  const effect = (): string => pick(`${array()}.pop();`, `${array()}.pop();`, `${array()}.push(a());`, `${array()}.length = 0;`, `${array()} = make();`, `${pick("xs = ys;", "ys = xs;", "zs = xs;", "xs = zs;")}`, "i++;", "i--;", "i = u;", "i += 0.5;", "m--;", "m = u;", "f();", "f();", `cut(${array()});`, `cut(${array()});`, `${array()}.shift();`, `${array()}.splice(0, 1);`, `${array()}[${pick("i", "u", "m", "0", "i + 1", `${array()}.length`)}] = a();`,
    `${array()}.length = ${pick("m", "u", `${array()}.length - 1`, `${array()}.length + 1`)};`, `${array()}.length -= ${pick("1", "u", "-1")};`, `${array()}.length++;`, `delete ${array()}[0];`, `(${array()} as any)[c() ? "length" : "0"] = 1;`, `keep = ${array()};`, "keep.pop();", "keep.length = 5;", `for (i of [1, 7]) c();`, `[i] = [${pick("u", "m", "0")}];`, `for (${array()}[0] of [a()]) c();`, () => `if (c()) { ${effect()} }`, () => `for (const z of [1, 2]) { ${effect()} }`, () => `try { if (c()) throw 1; ${effect()} } catch { ${effect()} }`);
  // (most of the gaps stay empty, or nothing would be proved)
  const gap = (loop = false): string => (r.below(9) ? "" : loop && r.below(3) === 0 ? pick("if (c()) continue;", "if (c()) break;", "if (c()) return;", () => `if (c()) { ${effect()} ${pick("break;", "return;", "continue;")} }`) : effect());
  const E = (): string => gap(), I = (): string => gap(true), ask = (e: string): string => site(e), of = (e: string): string => `for (const z of ${e}) ${site("z")}`, more = "if (more()) break;", nots = pick("!==", "!=");
  const next = (): string => pick("return k + 1;", "return k + 1;", "if (c()) return 0; return k + 2;", "return c() ? k : k + 1;", "let j = k; while (c()) j++; return j;", "return k - 1;", "return k / 2;", "k--; return k + 1;", "if (c()) return k; else return u;", "if (c()) return k; return -1;", "try { return k; } finally { if (c()) return u; }", "return Math.max(0, k - 1);", "return Math.floor(k / 2);", "arguments[0] = -3; return k;", "return ys.length;", "return m;");
  const one = (): string => pick(
    () => `for (let i = 0; i < xs.length; i++) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`, () => `for (let i = xs.length - 1; i >= 0; i${pick("--", "--", " -= 2", " -= 0.5")}) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`, () => `for (let i = xs.length; i-- > ${pick("0", "0", "1", "-1")};) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`,
    () => `{ const m = xs.length; ${E()} if (m ${pick("> 0", "!== 0", ">= 1", "> 1", ">= 0")}) { ${E()} ${ask(`xs[m - ${pick("1", "1", "2")}]`)} } }`, () => `{ const m = c() ? xs.length : ${pick("xs.length - 1", "0", "ys.length", "1")}; ${E()} if (m ${nots} 0) ${ask("xs[m - 1]")} }`, () => `{ let m = xs.length; while (m > 0 && ${pick("c()", "xs[m - 1] instanceof A")}) { ${I()} m--; } ${E()} if (m < xs.length) ${ask("xs[m]")} }`,
    () => `if (xs.length ${pick("===", "===", "<=", ">=")} ys.length) { ${E()} for (let i = 0; i < xs.length; i++) { ${more} ${I()} ${ask("ys[i]")} ${I()} } }`, () => `if (xs.length ${nots} ys.length) return; ${E()} for (let i = 0; i < ys.length; i++) { ${more} ${ask("xs[i]")} ${I()} }`,
    () => `zs = ${pick("xs.slice()", "xs.slice()", "[...xs]", "xs.slice(1)", "xs.concat()")}; ${E()} for (let i = 0; i < xs.length; i++) { ${more} ${I()} zs[i] = a(); ${I()} } ${of("zs")}`, () => `{ let got: A[] | undefined; for (let i = 0; i < xs.length; i++) { ${more} ${I()} if (c()) { if (got === undefined) got = xs.slice(); ${E()} got[i] = a(); } ${I()} } if (got !== undefined) ${of("got")} }`,
    () => `{ const got: A[] = []; for (let i = 0; i < ${pick("m", "m", "xs.length", "3")}; i++) { ${more} ${I()} got.push(${pick("a()", "a()", "a(), a()", "")}); ${I()} } ${E()} for (let i = 0; i < ${pick("m", "xs.length", "3")}; i++) { ${more} ${ask("got[i]")} } }`, () => `{ const got: A[] = []; for (let i = 0; i < ${pick("m", "xs.length")}; i++) { ${more} ${I()} got[i] = a(); ${I()} } ${E()} ${of("got")} }`,
    () => `i = next(i); ${E()} if (i < xs.length) { ${E()} ${ask("xs[i]")} }`, () => `for (let i = 0; i < xs.length; i = next(i)) { ${more} ${I()} ${ask("xs[i]")} }`,
    () => `{ const m = ${pick("xs", "xs", "ys")}.${pick("indexOf(p)", "lastIndexOf(p)", "findIndex((z) => z === p)")}; ${E()} ${pick("", "if (m >= 0)", "if (m !== -1)", "if (m > 0)")} { ${E()} xs[m] = a(); } ${of("xs")} }`, () => `{ const m = xs.indexOf(p); ${E()} if (m ${pick(">= 0", "!== -1", "> -1", "!== 0")}) ${ask("xs[m]")} }`,
    () => `if (xs.length ${pick("> 0", "> 0", ">= 0", "> 1")}) { ${E()} xs.length${pick("--", "--", " -= 1", " = xs.length - 1", "++", " = m")}; } ${of("xs")}`, () => `if (m ${pick("<", "<=", "<=", ">")} xs.length) { ${E()} xs.length = m; } ${of("xs")}`,
    () => `if (xs.length < 1) return; for (let i = 0; i < 2; i++) { ${more} ${I()} if (c()) { ${pick(effect, "xs.length = 0;", "xs.length = 0;")} ${pick("break;", "return;", "return;", "continue;", "if (c()) break;", "for (;;) break;", "switch (i) { default: break; }", "try { return; } finally { if (c()) continue; }")} } ${ask("xs[0]")} } ${E()}`,
    () => `{ const got: A[] = [a(), ${pick("a()", "...xs")}]; ${pick("keep = got;", "", "", "const g = (): void => { got.pop(); };", "out(got);")} ${E()} ${ask(`got[${pick("0", "1", "got.length - 1")}]`)} }`);
  return `function ${name}(u: any): void { "use strict"; const make = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3]) if (c()) all.push(a()); return all; }; let xs = make(), ys = c() ? make() : xs.slice(), zs = make(), keep: any = [], i = 0, m = ${pick("xs.length", "ys.length", "2", "u")}, rounds = 0; const out = (z: any): void => { if (c()) z.pop(); }, p = xs.length ? xs[0] : a();
function next(k: number): number { ${next()} }
const more = (): boolean => rounds++ > 20, cut = (q: any): void => { ${pick("q.pop();", "q.length = 0;", "q.pop();", "q.splice(0, 1);", "keep.pop();", "q = q.slice(); q.pop();", "delete q[0];", "const all = [q, ys]; all[0].pop();")} }, f = (): void => { ${pick("", "", effect, effect)} }; ${Array.from({ length: 3 }, one).join(" ")} void [m, i, keep, zs, ys, p, f, cut, out, next]; }\n${name}(n());`;
}

/** One with several names for a few objects, whose `k` is a field or an accessor over one: what is stored through one name is there under
 *  another, unless they are never the same. */
function ofObjects(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), F = `F${n}`, G = `G${n}`, H = `H${n}`, S = `S${n}`, g = `g${n}`, cls = (): string => pick(F, F, G, H, S);
  const value = (): string => pick("a()", "a()", "a()", "v()", "undefined"), it = (): string => pick("o", "o", "o", "p", "p", "e", "this_"), k = (o: string): string => `${o}.${pick("k", "k", "k", "k", "i")}`;
  const made = (): string => pick(`new ${cls()}()`, `new ${cls()}()`, `make${n}()`, `c() ? ${it()} : new ${cls()}()`, it, `${it()}.o ?? ${it()}`);
  const test = (e: string): string => pick(`${e} !== undefined`, `${e} !== undefined`, `${e} instanceof A`, `${e} === undefined`, `!(${e} instanceof A)`, "c()");
  const store = (o = it()): string => pick(`${k(o)} = ${value()};`, `${k(o)} = ${value()};`, `${o}.f = ${value()};`, `${o}.o = ${it()};`, `${o}.o = ${it()};`, `if (${o}.o) ${o}.o.k = ${value()};`, `${o}.h.t = ${value()};`, `${o}.h = { t: ${value()} };`, `${o}.h = ${it()}.h;`, `${o}["k"] = ${value()};`, `Object.assign(${o}, { ${pick("k", "f", "i", "z")}: ${value()} });`,
    `(${o} as any)[c() ? "k" : "f"] = ${value()};`, `delete (${o} as any).${pick("k", "f", "i")};`, `${o}.put(${value()});`, `put${n}(${o}, ${value()});`, `run${n}(() => { ${k(o)} = ${value()}; });`, `run${n}(() => 1);`, `[1].forEach(() => { ${o}.f = ${value()}; });`, `last${n} = ${o};`, `if (last${n}) last${n}.k = ${value()};`, `${g} = ${value()};`);
  const asks = (): string => { const e = k(it()); return pick(() => `if (${e} !== undefined) { ${pick("", store, store)} ${site(e)} }`, () => `if (${e} instanceof A) { ${pick("", store, store)} ${site(e)} }`, () => `${e} = a(); ${pick("", store, store)} ${site(e)}`, () => site(e)); };
  const one = (depth: number): string => (depth > 1 || r.below(5) < 3 ? pick(asks, asks, asks, asks, store, store, () => `${pick("e", "e", "p")} = ${made()};`, () => `if (${test(k(it()))}) return;`) : pick(
    () => `{ const o: any = ${made()}; ${list(depth + 1)} }`, () => `{ const o = new ${cls()}(), p: any = ${made()}; ${list(depth + 1)} }`, () => `{ const o: any = { k: a(), i: ${value()}, h: { t: a() }, put(z: any) { this.k = z; } }; ${list(depth + 1)} }`, () => `if (${test(k(it()))}) { ${list(depth + 1)} }`,
    () => `for (let z = 0; z < 2; z++) { const o = new ${cls()}(); ${list(depth + 1)} ${pick("", "e = o;", `last${n} = o;`, "p = o;")} }`, () => `for (const o of [${it()}, ${made()}]) { ${list(depth + 1)} }`, () => `for (let z = 0; z < 2; z++) { ${list(depth + 1)} }`, () => `if (c()) { ${list(depth + 1)} } else { ${list(depth + 1)} }`, () => `try { ${list(depth + 1)} } catch { ${list(depth + 1)} }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  const gets = pick("return this.f;", "return this.f;", "return this.f;", "return this.h.t;", "const h = this.h; return h === undefined ? undefined : h.t;", `return ${g};`, "return c() ? this.f : undefined;", "return this.o ? this.o.f : this.f;", "return this.f ?? undefined;"), sets = pick("this.f = z;", "this.f = z;", "this.h.t = z;", "if (z !== undefined) this.f = z;", `${g} = z;`, "this.f = z; if (this.o) this.o.f = undefined;", "this.h = { t: z };", "");
  const rest = (): string => `h: any = { t: ${value()} }; o: any = undefined; put(z: any): void { ${pick("this.k = z;", "this.f = z;", "this.h.t = z;", "", `last${n} = this;`)} }`;
  return `let last${n}: any, ${g}: any = a(); const run${n} = (f: any): void => { ${pick("f();", "if (c()) f();", "", `last${n} = f; f();`)} }, make${n} = (): any => { const m = new ${cls()}(); ${pick("", "", `last${n} = m;`, "m.k = undefined;")} return ${pick("m", "m", `last${n} ?? m`)}; }, put${n} = (o: any, z: any): void => { ${pick("o.k = z;", "o.f = z;", "const m: any = new Object(o); m.k = z;", "const m = { ...o }; m.k = z;", `o.o = last${n}; if (o.o) o.o.k = z;`, "")} };
class ${F} { k: any = ${value()}; f: any = ${value()}; get i(): any { ${gets} } set i(z: any) { ${sets} } ${rest()} }
class ${G} { f: any = ${value()}; i: any = ${value()}; get k(): any { ${gets} } set k(z: any) { ${sets} } ${rest()} }
class ${S} extends ${pick(F, G)} { ${pick("", `f: any = ${value()};`, `put(z: any): void { this.f = z; }`, `constructor() { super(); this.f = ${value()}; ${pick("", `last${n} = this;`)} }`)} }
class ${H} { k: any = ${value()}; f: any = ${value()}; i: any = ${value()}; ${rest()} }
function ${name}(u: any, w: any): void { ${r.below(2) ? '"use strict"; ' : ""}const this_ = new ${cls()}(), o = new ${cls()}(); let p: any = ${made().replace(/\b[pe]\b/g, "o")}, e: any = ${pick("o", "p", `new ${cls()}()`)}; ${list(0, 6)} }\n${name}(v(), v());`;
}

/** What runs in another order than it stands in, and what a function changes that stands in the one that made it. */
function ofOrder(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), S = `S${name.slice(1)}`, all = r.pick([["s.e"], ["s.e"], ["s.e", "s.e", "x"], ["s.e", "s.e", "z.e"], ["x"]]), x = (): string => r.pick(all), value = (): string => pick("a()", "a()", "new B()", "v()", x());
  const sets = (): string => pick(() => `${x()} = ${value()}`, () => `${x()} = ${value()}`, () => `loud(${pick("s", "s", "z")})`, "swap()"), asks = (): string => site(x());
  const test = (): string => { const e = x(); return pick(`${e} instanceof A`, `${e} instanceof A`, `${e} !== undefined`, `!(${e} instanceof A)`, `(${sets()}, ${e} instanceof A)`, "c()"); };
  const one = (depth: number): string => (depth > 1 || r.below(5) < 2 ? pick(asks, asks, asks, () => `${sets()};`, () => `${sets()};`, () => `${pick("s", "z")}.n = ${value()};`, () => `if (${test()}) { ${pick("", () => `${sets()};`)} ${asks()} }`, () => `if (${test()}) return;`, () => `[1].forEach(() => { ${sets()}; });`, () => `((): void => { ${sets()}; })();`) : pick(
    () => `for (${x()} of [(${sets()}, ${value()}), ${value()}]) { ${list(depth + 1)} } ${asks()}`,
    () => `for ({ t: ${x()} = ${value()} } of [{ t: (${sets()}, ${value()}) }, {}] as any[]) { ${pick("", () => list(depth + 1))} } ${asks()}`,
    () => `for (${x()} in (${sets()}, { t: 1 })) { ${list(depth + 1)} } ${asks()}`,
    () => `for (const t of [(${sets()}, 1), 2]) { ${pick("", "if (c()) continue;", "if (c()) break;")} ${list(depth + 1)} } ${asks()}`,
    () => `for (let t = (${sets()}, 0); ${pick("", () => `${sets()}, `)}t < 2; t++, ${sets()}) { ${pick("", () => `if (${test()}) continue;`, () => `if (${test()}) break;`)} ${list(depth + 1)} } ${asks()}`,
    () => `for (let t = 0; t++ < 2 && ${test()}; ${sets()}) { ${list(depth + 1)} } ${asks()}`,
    () => `{ let t = 0; while (${pick("", () => `${sets()}, `)}t++ < 2 && ${test()}) { ${list(depth + 1)} ${pick("", "if (c()) continue;", "if (c()) break;")} ${sets()}; } ${asks()} }`,
    () => `{ let t = 0; do { ${list(depth + 1)} } while (t++ < 2 && (${sets()}, ${test()})); ${asks()} }`,
    () => `{ let t: any; [t = (${sets()}, 1)] = [(${sets()}, v())]; ${asks()} }`, () => `{ let t: any; ({ t = (${sets()}, 1) } = (${sets()}, { t: v() })); ${asks()} }`,
    () => `{ let t: any = a(); [t = ${x()}] = [(${sets()}, ${sets()}, undefined)]; ${site("t")} }`, () => `{ const { t = ${x()} } = (${sets()}, ${sets()}, {}) as any; ${site("t")} }`,
    () => `[${x()}] = [(${sets()}, ${value()})]; ${asks()}`, () => `({ t: ${x()}, u: ${x()} = ${value()} } = { t: (${sets()}, ${value()}) } as any); ${asks()}`,
    () => `{ const { t = (${sets()}, 1), [(${sets()}, "u")]: u = (${sets()}, 1) } = (${sets()}, { t: v() }) as any; ${asks()} }`, () => `((t: any, u: any = (${sets()}, 1)): any => t)((${sets()}, 1), v()); ${asks()}`,
    () => `switch (${pick("1", "2", "c()")} as unknown) { ${pick("case 2:", "case 1:", "default:")} ${list(depth + 1)} ${pick("", "break;")} case (${sets()}, ${pick("", () => `${sets()}, `)}${pick("true", "false", "1")}): ${list(depth + 1)} } ${asks()}`,
    () => `{ class K { static t = (${sets()}, 1); static { ${pick("", () => `${sets()};`, () => `if (${test()}) { ${asks()} }`, asks)} } static [(${sets()}, "u")](): void { } static [(${sets()}, "w")] = (${sets()}, 1); } ${asks()} }`,
    () => `try { ${list(depth + 1)} if (c()) throw 1; ${sets()}; } catch { ${list(depth + 1)} } finally { ${pick("", () => list(depth + 1))} } ${asks()}`));
  const list = (depth: number, many = 1 + r.below(2)): string => Array.from({ length: many }, () => one(depth)).join(" "), made = (): string => pick(`new ${S}()`, `new ${S}()`, `{ e: ${pick("a()", "v()")}, n: 1 }`);
  return `class ${S} { e: any = ${pick("a()", "a()", "v()")}; n: any = undefined; }
function ${name}(p: any, q: any): void { "use strict"; let x: any = ${pick("p", "a()")}; const s: any = ${made()}, z: any = ${pick(made, made, "s", () => `c() ? s : ${made()}`)}; ${pick("", "s.n = q;", "s.n = q;", "z.n = s;")} const loud = (o: any): boolean => { o.e = ${value()}; return true; }, swap = (): void => { ${x()} = ${value()}; }; ${list(0, 4)} }\n${name}(v(), v());`;
}

/** What hangs two steps below a name, where the first step is a field in one class and a getter in another; and what `??=` and the like give. */
function ofDeep(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), F = `F${n}`, G = `G${n}`, last = `last${n}`, mixed = r.below(3) > 0, cls = (): string => (mixed ? pick(F, F, G) : F);
  const value = (): string => pick("a()", "a()", "v()", "undefined"), it = (): string => pick("o", "o", "o", "p"), step = (): string => pick("w", "w", "w", "u"), deep = (o = it()): string => `${o}.${step()}.${pick("t", "t", "t", "s")}`;
  const part = (): string => pick(`{ t: ${value()}, s: ${value()} }`, `{ t: ${value()}, s: ${value()} }`, `${it()}.w`, last), place = (): string => pick("x", "x", "y", deep, deep);
  const sets = (): string => pick(() => `${deep()} = ${value()}`, () => `${deep()} = ${value()}`, () => `${it()}.${step()} = ${part()}`, () => `${it()}.go()`, () => `${pick("o", "p")} = c() ? ${it()} : new ${cls()}()`, () => `x = ${value()}`, "swap()", () => `loud(${it()})`, () => `${last} = ${it()}.w`, () => `${last}.t = ${value()}`, gives);
  const gives = (): string => `${place()} ${pick("??=", "??=", "||=", "&&=")} ${pick(value, value, () => `(${sets()}, ${value()})`)}`;
  const gap = (): string => pick("", "", () => `${sets()};`), test = (e: string): string => pick(`${e} !== undefined`, `${e} !== undefined`, `${e} instanceof A`, `${e} instanceof A`, `!(${e} instanceof A)`, () => `(${sets()}, ${e} instanceof A)`, () => `${e} instanceof A && ${pick("c()", `(${sets()}, c())`)}`);
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const e = deep(); return `if (${test(e)}) { ${gap()} ${site(e)} }`; }, () => { const e = deep(); return `if (${test(e)}) { ${gap()} ${site(e)} ${gap()} ${site(e)} }`; }, () => { const e = place(); return `${e} ${pick("??=", "??=", "||=")} ${pick("a()", "a()", value)}; ${gap()} ${site(e)}`; }, () => { const e = place(); return `${e} &&= ${value()}; if (${e}) { ${gap()} ${site(e)} }`; }, () => `${sets()};`, () => `if (${test(deep())}) return;`) : pick(
    () => `for (let i = 0; i < 2; i++) { ${list(depth + 1)} }`, () => `if (${test(deep())}) { ${list(depth + 1)} } else { ${list(depth + 1)} }`, () => `try { ${list(depth + 1)} } catch { ${list(depth + 1)} }`, () => `{ const o: any = new ${cls()}(); ${list(depth + 1)} }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  const got = (): string => pick("return this.q;", "return this.q;", "return this.q;", "return c() ? this.q : { t: a(), s: a() };", `return ${last};`, "const q = this.q; this.q = { t: undefined, s: a() }; return q;", "if (c()) this.q.t = undefined; return this.q;", "return { t: v(), s: a() };");
  return `let ${last}: any = { t: a(), s: a() };
class ${F} { w: any = { t: ${value()}, s: ${value()} }; u: any = ${pick("{ t: a(), s: a() }", last)}; go(): void { ${pick("", "this.w = { t: undefined, s: a() };", "this.w.t = undefined;", `${last}.t = undefined;`)} } }
class ${G} { q: any = { t: ${value()}, s: ${value()} }; get w(): any { ${got()} } set w(z: any) { ${pick("this.q = z;", "this.q = z;", "", `${last} = z;`)} } u: any = { t: a(), s: ${value()} }; go(): void { ${pick("", "this.q = { t: undefined, s: a() };", "this.q.t = undefined;")} } }
function ${name}(p: any, q: any): void { "use strict"; let o: any = new ${cls()}(), x: any = p, y: any = q; p = ${pick("o", () => `new ${cls()}()`)}; const swap = (): void => { x = undefined; y = ${value()}; }, loud = (z: any): boolean => { z.w.t = ${value()}; return true; }; ${list(0, 6)} void [x, y, swap, loud]; }\n${name}(v(), v());`;
}

/** So many places are proved, of so many, among those that get nothing but an A in any run here. Where it is less than it was,
 *  the lowering says less: is it meant? */
const PROVED = { values: [53, 122], indices: [51, 135], calls: [59, 234], objects: [84, 140], near: [127, 268], order: [26, 190], deep: [53, 153] }, MANY = { values: 100, indices: 120, calls: 100, objects: 60, near: 120, order: 100, deep: 50 }, OF = { values: ofValues, indices: ofIndices, calls: ofCalls, objects: ofObjects, near: ofNear, order: ofOrder, deep: ofDeep };
export function wrongNarrowed(of: keyof typeof PROVED, from = 1, many = MANY[of]): string[] {
  const r = new Random(from), functions: { text: string; sites: number[] }[] = [];
  let sites = 0;
  for (let k = 0; k < many; k++) { const mine: number[] = []; functions.push({ text: OF[of](r, `f${k}`, (e) => { mine.push(sites); return `{ const q${sites++}: A = ${e}; }`; }), sites: mine }); }
  const text = HEAD + functions.map((f) => f.text).join("\n"), { program, source } = load("narrowed.ts", text), result = checkSource(program, source), wrong: string[] = [], says = new Map<number, string>();
  if (result.status === "cannot tell") return [`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}`];
  for (const g of result.goals) if (ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)) says.set(Number(g.place.name.slice(1)), g.verdict);
  const got = new Map<number, unknown>(), reached = new Set<number>(), js = ts.transpile(text.split("\n").filter((l) => !/^f\d+\(/.test(l)).join("\n"), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "is($1, $2);");
  new Function("Math", "is", "run", `${js}\nrun([${functions.map((_, k) => `f${k}`).join(", ")}], v, n, A);`)({ min: Math.min, random: () => r.next() }, (k: number, x: unknown) => { reached.add(k); if ((x as object | undefined)?.constructor?.name !== "A") got.set(k, x); }, (fs: ((...as: unknown[]) => void)[], v: () => unknown, n: () => unknown) => {
    for (const f of fs) for (let k = 0; k < 150; k++) { try { of === "indices" || of === "near" ? f(n()) : f(v(), v()); } catch { } }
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
if (process.argv[1]?.endsWith("/narrowed.ts")) for (const what of ["values", "indices", "calls", "objects", "near", "order", "deep"] as const) { const w = wrongNarrowed(what, Number(process.argv[2] ?? 1), Number(process.argv[3] ?? MANY[what])); console.log(what, w.length, w.sort((a, b) => a.length - b.length).slice(0, 5).join("\n\n")); }
