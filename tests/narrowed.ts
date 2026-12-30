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
    return deep > 1 || r.below(3) ? one : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`, () => `(c() ? ${pick(() => test(deep + 1), "false", "true")} : ${pick(() => test(deep + 1), () => test(deep + 1), "false", "true")})`);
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
      // (a function that ends behind a `switch` which gives something back for each of some kinds)
      () => `{ const g = (z: any): any => { ${pick("", "", `if (c()) z = ${value()};`)} switch (typeof ${pick("z", "z", "z", "z", "(z)", "z?.kind")}) { ${["object", "undefined", ...(r.below(4) ? [] : ["string"])].filter(() => r.below(5)).map((k) => `case ${pick(`"${k}"`, `"${k}"`, `"${k}"`, () => `("${k}" as any)`)}: ${pick("return a();", "return a();", "return a();", "return z;", "z = 1; return a();", "if (c()) return a(); else throw 1;", "if (c()) return a();", "")}`).join(" ")} ${pick("", "", "", "", "default: return a();", "case c() as any: return a();")} } }; ${site(`g(${value()})`)} }`,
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

/** One that goes through a text, which stands in a variable, in a property or in a constant: what a bound says of it holds whatever is called, but not
 *  where another text comes in its place. */
function ofTexts(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), s = (): string => pick("s", "s", "t", "t", "h.s", "w"), i = (): string => pick("i", "i", "i", "j", "m", "0", "1", "u"), some = (): string => pick(i(), i(), i(), `${i()} + 1`, `${s()}.length - ${pick("1", "2")}`);
  const test = (deep = 0): string => {
    const l = `${s()}.length`, k = pick(i(), i(), some()), one = pick(`${k} < ${l}`, `${k} < ${l}`, `${k} < ${l}`, `${l} > ${k}`, `${k} <= ${l}`, `!(${k} >= ${l})`, `${k} !== ${l}`, `${l} !== 0`, `${l} > ${pick("0", "1")}`, l, `${k} < m`, "c()");
    return deep > 1 || r.below(3) ? one : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`);
  };
  const asks = (): string => { const l = s(); return site(`${l}[${pick(i(), i(), i(), some(), `${l}.length - 1`)}]!`); };
  const effect = (): string => pick("f();", "f();", "i++;", "i++;", `${pick("i", "j")} = ${pick("i", "j", "i + 1", "0", "u", "m", "j - 1")};`, `s = ${pick('""', "s.slice(1)", "t", 's + "x"', "w")};`, `h.s = ${pick('""', "s", "t")};`, "xs.pop();", "j += 1;");
  const one = (depth: number): string => {
    if (depth > 2 || r.below(5) < 2) return pick(asks, asks, asks, effect, effect, () => `if (${test()}) return;`, () => `if (${test()}) ${asks()}`, () => `if (${test()}) ${asks()}`);
    return pick(() => `if (${test()}) ${block(depth)}`, () => `if (${test()}) ${block(depth)} else ${block(depth)}`, () => `while (${test()}) { if (more()) break; ${list(depth + 1)} }`, () => `for (let i = ${pick("0", "0", "1", "j")}; ${test()}; i++) { if (more()) break; ${list(depth + 1)} }`,
      () => `{ let j = i; while (j < ${s()}.length && !more()) { ${list(depth + 1)} j++; } i = j; }`, () => `for (let i = 0, m = ${pick(`${s()}.length`, `Math.min(${s()}.length, ${s()}.length)`, "Math.min(s.length, xs.length)")}; i < m; i++) { if (more()) break; ${list(depth + 1)} }`,
      () => `for (let i = ${s()}.length - 1; ${pick("i >= 0", "i > 0", "i--")}; ${pick("i--", "i -= 2")}) { if (more()) break; ${list(depth + 1)} }`);
  };
  const list = (depth: number, k = 1 + r.below(3)): string => Array.from({ length: k }, () => one(depth)).join(" "), block = (depth: number): string => `{ ${list(depth + 1)} }`;
  const text = (): string => pick('""', '"a"', '"abc"', "u", "String(u)", '(c() ? "ab" : "")');
  return `function ${name}(u: any): void { const xs = ["a", "b"], h: { s: any } = { s: ${text()} }, t: string = c() ? "xy" : String(u), w: any = ${pick('c() ? "abc" : [a()]', '"ab"', "c() ? { length: 2 } : t")}; let s: string = ${text()}, i = ${pick("0", "0", "1", "u")}, j = ${pick("0", "1", "n()")}, m = 1, rounds = 0; const f = (): void => { ${pick("", "xs.pop();", 'h.s = "";', 's = "";')} }, more = (): boolean => rounds++ > 20; ${list(0, 4)} }\n${name}(n());`;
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
function ofNear(r: Random, name: string, site: (e: string) => string, _from = 1, kind: "near" | "steps" | "less" | "told" | "alike" | "nested" = "near"): string {
  const pick = picks(r), array = (): string => pick("xs", "xs", "ys", "zs");
  const effect = (): string => pick(`${array()}.pop();`, `${array()}.pop();`, `${array()}.push(a());`, `${array()}.length = 0;`, `${array()} = make();`, `${pick("xs = ys;", "ys = xs;", "zs = xs;", "xs = zs;")}`, "i++;", "i--;", "i = u;", "i += 0.5;", "m--;", "m = u;", "f();", "f();", `cut(${array()});`, `cut(${array()});`, `${array()}.shift();`, `${array()}.splice(0, 1);`, `${array()}[${pick("i", "u", "m", "0", "i + 1", `${array()}.length`)}] = a();`,
    `${array()}.length = ${pick("m", "u", `${array()}.length - 1`, `${array()}.length + 1`)};`, `${array()}.length -= ${pick("1", "u", "-1")};`, `${array()}.length++;`, `delete ${array()}[0];`, `(${array()} as any)[c() ? "length" : "0"] = 1;`, `keep = ${array()};`, "keep.pop();", "keep.length = 5;", `for (i of [1, 7]) c();`, `[i] = [${pick("u", "m", "0")}];`, `for (${array()}[0] of [a()]) c();`, () => `if (c()) { ${effect()} }`, () => `for (const z of [1, 2]) { ${effect()} }`, () => `try { if (c()) throw 1; ${effect()} } catch { ${effect()} }`);
  // (most of the gaps stay empty, or nothing would be proved)
  const gap = (loop = false): string => (r.below(9) ? "" : loop && r.below(3) === 0 ? pick("if (c()) continue;", "if (c()) break;", "if (c()) return;", () => `if (c()) { ${effect()} ${pick("break;", "return;", "continue;")} }`) : effect());
  const E = (): string => gap(), I = (): string => gap(true), ask = (e: string): string => site(e), of = (e: string): string => `for (const z of ${e}) ${site("z")}`, more = "if (more()) break;", nots = pick("!==", "!=");
  const next = (): string => pick("return k + 1;", "return k + 1;", "if (c()) return 0; return k + 2;", "return c() ? k : k + 1;", "let j = k; while (c()) j++; return j;", "return k - 1;", "return k / 2;", "k--; return k + 1;", "if (c()) return k; else return u;", "if (c()) return k; return -1;", "try { return k; } finally { if (c()) return u; }", "return Math.max(0, k - 1);", "return Math.floor(k / 2);", "arguments[0] = -3; return k;", "return ys.length;", "return m;");
  // (the least of a few numbers is one of the array's own, or another, which need not be whole)
  const least = (): string => pick("Math.min(xs.length - 1, u + 1)", "Math.min(xs.length - 1, u + 1)", "Math.min(xs.length, u + 1)", "Math.min(u, xs.length - 1, 2)", "Math.min(xs.length - 1, ys.length)", "Math.min(ys.length, xs.length)", "c() ? xs.length - 1 : xs.length - 2");
  // (how far below the length an index is: `xs.length - 1`, what `indexOf` gives, one more than an index that is below another)
  const by = (): string => pick("1", "1", "1", "2"), plus = (e: string): string => ask(`xs[${e}${pick("", " + 1", " + 1", " + 2")}]`), below = (): string => pick("<", "<", "<", "<="), there = (e: string): string => pick(`${e} >= 0`, `${e} !== -1`, `${e} !== -1`, `!(${e} < 0)`, `${e} > -1`, `${e} !== 0`, `-1 !== ${e}`);
  const seek = (): string => `${pick("xs", "xs", "xs", "ys")}.${pick("indexOf(p)", "lastIndexOf(p)", "findIndex((z) => z === p)", () => `findIndex((z) => { ${E()} ${ask("z")} return z === p; })`, () => `findLastIndex((z) => { ${ask("z")} ${E()} return c(); })`)}`;
  const step = (): string => pick(
    () => `for (let i = 0; i ${below()} xs.length - ${by()}; i++) { ${more} ${I()} ${plus("i")} ${I()} }`, () => `{ let i = ${pick("0", "0", "1", "m")}; while (i ${below()} xs.length) { ${more} ${I()} ${ask("xs[i++]")} ${I()} ${pick("", "", "", () => ask("xs[i++]"))} } }`,
    () => `{ const last = xs.length - ${by()}; ${E()} for (let i = 0; i ${below()} last; i++) { ${more} ${I()} ${plus("i")} ${I()} } }`, () => `if (xs.length ${pick("> 0", ">= 1", "!== 0", "> 1", ">= 0")}) { ${E()} const last = xs.length - ${by()}; ${E()} ${ask("xs[last]")} }`,
    () => `{ const at = ${seek()}; ${E()} if (${there("at")}) { ${E()} ${ask("xs[at]")} } }`, () => `{ const at = ${seek()}; if (${pick("at === -1", "at === -1", "at < 0", "at <= 0", "at === 0")}) return; ${E()} ${ask("xs[at]")} }`,
    () => `for (let j = 0; j < xs.length; j++) { ${more} ${I()} for (let i = 0; i ${below()} j; i++) { ${more} ${I()} ${plus("i")} } ${I()} }`, () => `{ let last = xs.length - ${by()}; ${pick("", "while (c()) last--;", "if (c()) last -= 2;", "last++;")} ${E()} if (${there("last")}) ${ask("xs[last]")} }`,
    // (an index of one list, asked of another, and one that a store replaces something at)
    () => { const l = pick("xs", "xs", "ys"), e = pick("at", "at", "at", "at + 1"); return `{ ${pick("const", "const", "let")} at = ${pick(seek, seek, "xs.length - 1")}; ${E()} if (${there("at")}) { ${E()} ${pick("", "", "", "at--;", "at -= 0.5;", "for (at of [0.5]) c();")} if (${e} ${below()} ${l}.length) { ${E()} ${ask(`${l}[${e}]`)} ${E()} ${l}[at] = a(); } ${of(l)} } }`; },
    // (what is gone by the time that it is its turn)
    () => { const l = array(); return `${of(`${l}.${pick("map", "map", "flatMap", "filter")}((z) => { ${E()} ${ask("z")} ${E()} return z; })`)}`; }, () => `${array()}.${pick("find", "findLast", "forEach", "some")}((z) => { ${E()} ${ask("z")} ${E()} return c(); });`);
  const less = (): string => pick(
    // (one that is some less than one that is known, and is none below 0)
    () => { const l = pick("xs", "xs", "ys"); return `for (let i = ${pick("1", "1", "1", "2", "0", "m", "u")}; i ${pick("<", "<", "<=")} ${l}.length; ${pick("i++", "i++", "i++", "i += 2", "i--", "i = i + 1", "i += u")}) { ${more} ${I()} ${ask(`${l}[i - ${by()}]`)} ${I()} }`; },
    () => { const l = pick("xs", "xs", "ys"); return `for (let i = ${pick("0", "0", "xs.length - 1")}; i ${pick("<", "<", "<=")} ${l}.length; ${pick("i++", "i++", "i--")}) { ${more} ${I()} if (${pick("i > 0", "i > 0", "i !== 0", "0 !== i", "i >= 1", "i", "i > 1", "i >= 0", "!(i <= 0)", "!(i < 1)", "i === 1", "i !== 1")}) { ${E()} ${ask(`${l}[i - ${by()}]`)} ${I()} } }`; },
    () => { const l = pick("xs", "xs", "ys"); return `{ let i = ${pick(`${l}.length`, `${l}.length`, `${l}.length - 1`, `Math.min(${l}.length, u)`, "m")}; ${E()} if (${pick("i > 0", "i > 0", "i !== 0", "i >= 1", "i", "i >= 2", "i === 1", "i > -1")}) { ${pick("", "", "i--;", "if (c()) i--;", "i -= 1;", "i = 0;", E)} ${ask(`${l}[i - ${by()}]`)} ${I().replace(/continue|break/g, "return")} } }`; },
    () => { const l = pick("xs", "xs", "ys"); return `{ let i = ${pick(`${l}.length`, `${l}.length`, `${l}.length`, `${l}.length - 1`, "m")}; ${E()} while (${pick("i-- > 0", "i-- > 0", "--i >= 0", "0 < i--", "i-- !== 0", "i--", "i-- >= 0", "i-- > 0 && i-- > 0", "i-- > 0 || c()", "!(i-- <= 0)")}) { ${more} ${I()} ${ask(`${l}[${pick("i", "i", "i", "i - 1", "i + 1")}]`)} ${I()} } }`; },
    () => `{ const at = ${pick("u >>> 1", "u >>> 0", "u & 3", "u & -4", "Math.floor(m / 2)", "Math.floor(xs.length / 2)", "Math.floor(u / 2)", "Math.max(0, xs.length - 1)", "Math.max(0, xs.length - 2)", "Math.max(xs.length - 1, ys.length - 1)", "Math.min(xs.length, 1)", "Math.min(m, u)", "Math.max(0, u)", "Math.ceil(ys.length / 2)")}; ${E()} if (at < xs.length) { ${E()} ${ask("xs[at]")} } }`);
  // (one that the library hands to a function for each element, or gives where a list is gone through)
  const told = (): string => {
    const held = r.below(3) === 0, l = held ? "box.l" : pick("xs", "xs", "xs", "ys"), i = pick("i", "i", "i", "i", "q"), E = (): string => held && r.below(12) === 0 ? pick(`box.l = ${pick("xs", "ys", "make()")};`, "box.l.pop();", "swap();", "(box as any)[c() ? 'l' : 'k'] = [];") : gap(), at = (): string => ask(pick(`${l}[${i}]`, `${l}[${i}]`, `${l}[${i}]`, () => `${array()}[${i}]`, () => `(${i} > 0 ? ${l}[${i} - 1] : a())`, () => `(${i} + 1 < ${l}.length ? ${l}[${i} + 1] : a())`));
    const body = (): string => `${more.replace("break", "return 1")} ${E()} ${pick("", "", "", "", "q--;", "q = u;", "[q] = [5];")} ${at()} ${E()} ${pick("", "", at)}`;
    const fn = (ps: string): string => pick(() => `(${ps}) => { ${body()} return ${pick("1", "0", "c()", "[p]", "i")} as any; }`, () => `(${ps}) => { ${body()} return 1 as any; }`, () => `function (${ps}) { ${body()} ${pick("", "", "", "arguments[1] = 7;", "[].concat(arguments as any);")} return 1 as any; }`, () => `function g(${ps}) { ${body()} ${pick("", "if (c()) g(a(), 7, []);")} return 1 as any; }`);
    const two = pick("z, i, q: any = 0", "z, i, q: any", "z, i, q: any = 0", "z, i = 0, q: any = 0", "z, i, ...q: any");
    const its = (e: string): string => held ? `{ const box = { ${pick("l: xs", "l: xs", "get l() { return c() ? xs : ys; }")} }, swap = (): void => { ${pick("(box as any).l = zs;", "")} }; ${e} }` : e;
    return its(pick(
      () => `${l}.${pick("forEach", "forEach", "map", "flatMap", "filter", "some", "every", "find", "findIndex", "findLast")}(${fn(two)});`, () => `${l}.${pick("forEach", "map", "some")}(${fn(two)});`,
      () => `${l}.${pick("reduce", "reduceRight")}(${fn(pick("t: any, z, i, q: any = 0", "t: any, z, i, q: any = 0", "t: any, i: any, q: any"))}, ${pick("0 as any", "a() as any", "u", () => held ? "(swap(), 0) as any" : "(xs.pop(), 0) as any")});`,
      () => `for (${pick("const", "const", "let")} ${pick(`${i} of ${l}.keys()`, `${i} of ${l}.keys()`, `[${i}] of ${l}.entries()`, `[${i}, z] of ${l}.entries()`, `[, ${i}] of ${l}.entries() as any`, `[${i} = 5] of ${l}.entries()`)}) { ${more} ${I()} ${at()} ${I()} ${at()} }`,
      () => `{ const all: any[] = []; ${l}.forEach(${pick("", "all[0] = ")}${fn(two)}); ${pick("", "if (all.length) all[0](a(), 7);")} }`,
      () => `${l}.forEach((z, i) => { ${E()} ${pick("ys", "zs")}.${pick("forEach", "map")}((y, q) => { ${E()} ${at()} return ${l}[i] as any; }); ${ask(`${l}[i]`)} });`));
  };
  // (a list that is made as long as another one, or as long as a number says)
  const alike = (): string => {
    const l = pick("xs", "xs", "xs", "ys"), k = pick("m", "m", "m", "u"), n = pick(`${l}.length`, `${l}.length`, `${l}.length`, `${l}.length + 1`, k, k, `${k} + 1`, `${k} + 1`, `${k} + 2`), with_ = (v: string): string => `{ if (more()) throw 0; ${E()} return ${v}; }`;
    const made = pick(`${l}.map((z) => ${with_("z")})`, `${l}.map((z) => ${with_("z")})`, `[...${l}]`, `[a(), ...${l}]`, `[...${l}, ...ys]`, `[...${l}, (() => ${with_("a()")})()]`, `Array.from(${l}, (z) => ${with_("z")})`, `Array.from(${l})`, `${l}.toReversed()`, `${l}.toSorted(() => ${with_("0")})`, `${l}.slice()`, `${l}.slice(1)`, `${l}.concat(ys)`,
      () => `new Array<A>(${n}).fill(a())`, () => `new Array<A>(${n}).fill(a())`, () => `Array<A>(${n}).fill((() => ${with_("a()")})())`, () => `Array.from({ length: ${n} }, () => ${with_("a()")})`, () => `Array.from({ length: ${n} }, () => a())`, () => `Array.from({ length: ${n} }, () => a())`);
    const filled = (): string => `const got: A[] = []; ${E()} for (const ${pick("z of xs", "z of xs", "[, z] of xs.entries()", "z of ys")}) { ${more} ${I()} got.push(${pick("z", "z", "z", "a(), z", "...(c() ? [z] : [])")}); ${I()} }`.replace("if (more()) break;", pick("if (more()) break;", "if (more()) return;", "if (more()) return;", "if (more()) return;"));
    const to = pick(`${l}.length`, `${l}.length`, `${l}.length`, "got.length", k, k), of = to === "got.length" ? l : "got", i = pick("i", "i", "i", "i", "i + 1"), under = pick("<", "<", "<", "<=");
    // (one that would take all the memory is none to try)
    return `{ if (xs.length > 30 || ys.length > 30 || m > 30 || u > 30) return; ${pick(() => `const got = ${made};`, () => `const got = ${made};`, () => `const got = ${made};`, filled)} ${E()} ${pick(
      () => `for (let i = 0; i ${under} ${to}; i++) { ${more} ${I()} ${ask(`${of}[${i}]`)} ${I()} }`, () => `for (let i = 0; i ${under} ${to}; i++) { ${more} ${I()} ${ask(`${of}[${i}]`)} ${I()} }`,
      () => `for (let i = 1; i <= ${to}; i++) { ${more} ${I()} ${ask(`${of}[${pick("i", "i - 1")}]`)} }`, () => `for (let i = ${k} - 1; i >= 0; i--) { ${more} ${I()} ${ask("got[i]")} }`, () => `if (${k} > 0) ${ask(`got[${pick(k, `${k} - 1`, `${k} - 1`, "0")}]`)}`,
      () => `${l}.forEach((z, i) => { ${E()} ${ask("got[i]")} });`)} }`;
  };
  // (a list that stands in another one, where a variable says)
  const nested = (): string => {
    const held = r.below(4) === 0, row = (y = "y"): string => (held ? `g[${y}].l` : `g[${y}]`), put = (e: string): string => (held ? `{ l: ${e} }` : e), T = held ? "{ l: A[] }[]" : "A[][]";
    const E = (): string => r.below(7) ? gap() : pick(`g[${pick("y", "0", "1", "y + 1")}] = ${put(pick("make()", "ys", "[]"))};`, "g.reverse();", "g.shift();", "g.pop();", `g.unshift(${put("[]")});`, "g.splice(0, 1);", `${row()}.pop();`, `g = [${put("ys")}, ${put("[]")}];`, "y++;", "y--;", "y = u;",
      `other[0] = ${put("[]")};`, `other[other.length] = ${put("[]")};`, "turn();", "turn();", `Object.assign(g, [${put("[]")}]);`, "g.sort(() => -1);", `g[c() ? "0" : "k"] = ${put("[]")} as any;`, `(g as any).l = [];`, held ? `${pick("g[y]", "g[0]", "other[0]")}.l = [];` : "g.fill([], 0, 1);");
    const I = (): string => r.below(6) ? E() : pick("if (c()) break;", "if (c()) continue;", "if (c()) return;"), at = (x = "x"): string => ask(`${row(pick("y", "y", "y", "y", "y", "0", "y + 1", "z"))}[${x}]`), w = pick("", "", "", "if (!g[y]) return;");
    const loop = pick(
      () => `for (let x = 0; x < ${row()}.length; x++) { ${more} ${I()} ${at()} ${I()} ${at()} }`, () => `for (let x = 0; x < ${row()}.length; x++) { ${more} ${I()} ${at()} ${I()} }`, () => `for (let x = ${row()}.length - 1; x >= 0; x--) { ${more} ${I()} ${at()} ${I()} }`,
      () => `if (${row()}.length ${pick("> 0", "> 1", "!== 0")}) { ${E()} ${at("0")} ${E()} ${at("0")} }`, () => `${row()}.forEach((a, x) => { ${more.replace("break", "return")} ${E()} ${at()} ${E()} });`, () => `for (const x of ${row()}.keys()) { ${more} ${I()} ${at()} ${I()} }`,
      () => `{ const got = ${pick(`${row()}.slice()`, `${row()}.map((a) => { ${E()} return a; })`, `[...${row()}]`)}; ${E()} for (let x = 0; x < ${row()}.length; x++) { ${more} ${I()} ${ask("got[x]")} } }`, () => `for (let x = 1; x < ${row()}.length; x++) { ${more} ${I()} ${at("x - 1")} ${I()} }`);
    return `{ let g: ${T} = [${put("xs")}, ${put(pick("ys", "ys", "xs"))}, ${put("zs")}], z = 0; const other${pick("", ": any")} = ${pick("g", "g", `[${put("[]")}]`)}; let y = ${pick("0", "0", "0", "1")}; const turn = (): void => { ${pick("", "", `g[0] = ${put("[]")};`, "y = 1;", "g.reverse();", "xs = make();")} }; ${pick(() => `${E()} ${w} ${loop}`, () => `for (; y < g.length; y++) { ${more} ${w} ${loop} ${I()} }`,
      () => loop.includes("turn()") || loop.includes("y") && /\by(\+\+|--| = )/.test(loop) ? loop : `for (let y = 0; y < g.length; y++) { ${more} ${loop} ${I()} }`)} }`;
  };
  const one = (): string => kind === "nested" ? nested() : kind === "alike" ? alike() : kind === "told" ? told() : kind === "less" ? less() : kind === "steps" ? step() : pick(
    () => `for (let i = 0; i < xs.length; i++) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`, () => `for (let i = xs.length - 1; i >= 0; i${pick("--", "--", " -= 2", " -= 0.5")}) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`, () => `for (let i = xs.length; i-- > ${pick("0", "0", "1", "-1")};) { ${more} ${I()} ${ask("xs[i]")} ${I()} }`,
    () => `{ const m = xs.length; ${E()} if (m ${pick("> 0", "!== 0", ">= 1", "> 1", ">= 0")}) { ${E()} ${ask(`xs[m - ${pick("1", "1", "2")}]`)} } }`, () => `{ const m = c() ? xs.length : ${pick("xs.length - 1", "0", "ys.length", "1")}; ${E()} if (m ${nots} 0) ${ask("xs[m - 1]")} }`, () => `{ let m = xs.length; while (m > 0 && ${pick("c()", "xs[m - 1] instanceof A")}) { ${I()} m--; } ${E()} if (m < xs.length) ${ask("xs[m]")} }`,
    () => `if (xs.length ${pick("===", "===", "<=", ">=")} ys.length) { ${E()} for (let i = 0; i < xs.length; i++) { ${more} ${I()} ${ask("ys[i]")} ${I()} } }`, () => `if (xs.length ${nots} ys.length) return; ${E()} for (let i = 0; i < ys.length; i++) { ${more} ${ask("xs[i]")} ${I()} }`,
    () => `zs = ${pick("xs.slice()", "xs.slice()", "[...xs]", "xs.slice(1)", "xs.concat()")}; ${E()} for (let i = 0; i < xs.length; i++) { ${more} ${I()} zs[i] = a(); ${I()} } ${of("zs")}`, () => `{ let got: A[] | undefined; for (let i = 0; i < xs.length; i++) { ${more} ${I()} if (c()) { if (got === undefined) got = xs.slice(); ${E()} got[i] = a(); } ${I()} } if (got !== undefined) ${of("got")} }`,
    () => `{ const got: A[] = []; for (let i = 0; i < ${pick("m", "m", "xs.length", "3")}; i++) { ${more} ${I()} got.push(${pick("a()", "a()", "a(), a()", "")}); ${I()} } ${E()} for (let i = 0; i < ${pick("m", "xs.length", "3")}; i++) { ${more} ${ask("got[i]")} } }`, () => `{ const got: A[] = []; for (let i = 0; i < ${pick("m", "xs.length")}; i++) { ${more} ${I()} got[i] = a(); ${I()} } ${E()} ${of("got")} }`,
    () => `i = next(i); ${E()} if (i < xs.length) { ${E()} ${ask("xs[i]")} }`, () => `for (let i = 0; i < xs.length; i = next(i)) { ${more} ${I()} ${ask("xs[i]")} }`,
    () => `{ const m = ${pick("xs", "xs", "ys")}.${pick("indexOf(p)", "lastIndexOf(p)", "findIndex((z) => z === p)")}; ${E()} ${pick("", "if (m >= 0)", "if (m !== -1)", "if (m > 0)")} { ${E()} xs[m] = a(); } ${of("xs")} }`, () => `{ const m = xs.indexOf(p); ${E()} if (m ${pick(">= 0", "!== -1", "> -1", "!== 0")}) ${ask("xs[m]")} }`,
    () => `if (xs.length ${pick("> 0", "> 0", ">= 0", "> 1")}) { ${E()} xs.length${pick("--", "--", " -= 1", " = xs.length - 1", "++", " = m")}; } ${of("xs")}`, () => `if (m ${pick("<", "<=", "<=", ">")} xs.length) { ${E()} xs.length = m; } ${of("xs")}`,
    () => `if (xs.length < 1) return; for (let i = 0; i < 2; i++) { ${more} ${I()} if (c()) { ${pick(effect, "xs.length = 0;", "xs.length = 0;")} ${pick("break;", "return;", "return;", "continue;", "if (c()) break;", "for (;;) break;", "switch (i) { default: break; }", "try { return; } finally { if (c()) continue; }")} } ${ask("xs[0]")} } ${E()}`,
    () => { const w = pick("m", "k"); return `{ const m = ${least()}, k = m; ${E()} if (${w} ${pick("> 0", ">= 0", "!== 0", ">= 1", "> -1")}) { ${E()} ${ask(`xs[${pick(w, w, `${w} - 1`, "0")}]`)} } }`; },
    () => `{ const m = ${least()}; ${E()} for (let i = ${pick("m", "m - 1", "m - 1")}; i ${pick(">= 0", ">= 0", "> -1", "> 0")}; i${pick("--", "--", " -= 2")}) { ${more} ${I()} ${ask("xs[i]")} ${I()} } }`, () => `{ let m = ${least()}; ${E()} while (${pick("m-- > 0", "--m >= 0", "m-- >= 1")}) { ${more} ${I()} ${ask("xs[m]")} } }`,
    () => `{ const got: A[] = [], m = ${pick("u + 1", "ys.length", least)}; for (let i = 0; i < m; i++) { ${more} ${I()} got.push(a()); } ${E()} for (let i = m - 1; i >= 0; i--) { ${more} ${ask("got[i]")} } }`,
    () => `{ const got: A[] = [a(), ${pick("a()", "...xs")}]; ${pick("keep = got;", "", "", "const g = (): void => { got.pop(); };", "out(got);", "[got.length] = [0];", '(got["pop"])();', "if (got !== undefined && got.length) c();", "for (got.length of [1]) c();", "void `${got}`;", "got[1]!.one;", "got[0] = a(); got![1] = a();")} ${E()} ${ask(`got[${pick("0", "1", "got.length - 1")}]`)} }`);
  return `function ${name}(u: any): void { "use strict"; const make = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3]) if (c()) all.push(a()); return all; }; let xs = make(), ys = c() ? make() : xs.slice(), zs = make(), keep: any = [], i = 0, m = ${pick("xs.length", "ys.length", "2", "u")}, rounds = 0; const out = (z: any): void => { if (c()) z.pop(); }, p = xs.length ? xs[0] : a();
function next(k: number): number { ${next()} }
const more = (): boolean => rounds++ > 20, cut = (q: any): void => { ${pick("q.pop();", "q.length = 0;", "q.pop();", "q.splice(0, 1);", "keep.pop();", "q = q.slice(); q.pop();", "delete q[0];", "const all = [q, ys]; all[0].pop();")} }, f = (): void => { ${pick("", "", effect, effect)} }; ${Array.from({ length: 3 }, one).join(" ")} void [m, i, keep, zs, ys, p, f, cut, out, next]; }\n${name}(n());`;
}

/** One that goes on from an index that is known to be one, or from the last. */
const ofSteps = (r: Random, name: string, site: (e: string) => string): string => ofNear(r, name, site, 1, "steps");
/** One that takes something away from an index, counts down in its test, or works an index out so that it cannot be below 0. */
const ofLess = (r: Random, name: string, site: (e: string) => string): string => ofNear(r, name, site, 1, "less");

/** One that is handed the index by the library, for each element of a list. */
const ofTold = (r: Random, name: string, site: (e: string) => string): string => ofNear(r, name, site, 1, "told");

/** One that makes a list as long as another one, or as a number says, and goes on from there. */
const ofAlike = (r: Random, name: string, site: (e: string) => string): string => ofNear(r, name, site, 1, "alike");

/** One that asks for the length of a list which stands in another one. */
const ofNested = (r: Random, name: string, site: (e: string) => string): string => ofNear(r, name, site, 1, "nested");

/** One that works out its indices: a search by halves, two that go towards each other, sorts, a heap, what is left of a division, or whatever comes. */
function ofRanges(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), V = ["i", "j", "k", "m"], v = (): string => r.pick(V), L = (): string => pick("xs", "xs", "xs", "ys", `box${n}.xs`), more = "more();", small = (): string => pick("0", "1", "1", "2", "-1");
  const len = (l = L()): string => pick(`${l}.length`, `${l}.length`, `${l}.length - 1`, `${l}.length - ${small()}`), up = (x: string): string => pick(`${x}++;`, `${x}++;`, `${x} += 1;`, `${x} = ${x} + 1;`, `++${x};`, `${x} += ${small()};`), down = (x: string): string => pick(`${x}--;`, `${x}--;`, `${x} -= 1;`, `${x} = ${x} - 1;`, `${x} -= ${small()};`);
  const half = (a: string, b: string): string => pick(`(${a} + ${b}) >> 1`, `(${a} + ${b}) >>> 1`, `Math.floor((${a} + ${b}) / 2)`, `Math.trunc((${a} + ${b}) / 2)`, `${a} + ((${b} - ${a}) >> 1)`, `${a} + ((${b} - ${a}) >>> 1)`, `${a} + Math.floor((${b} - ${a}) / 2)`, `${a} + Math.trunc((${b} - ${a}) / 2)`, `((${a} + ${b}) / 2) | 0`);
  const num = (deep = 0): string => (deep > 1 ? pick(v, v, small) : pick(v, v, v, small, () => len(), () => `${v()} + ${small()}`, () => `${v()} - ${small()}`, () => `${v()} + ${v()}`, () => `${v()} - ${v()}`, () => half(v(), v()), () => `${v()} >> 1`, () => `Math.floor(${num(deep + 1)} / 2)`, () => `(${num(deep + 1)}) % ${pick(v, () => len(), "2", "3")}`,
    () => `Math.${pick("min", "max")}(${num(deep + 1)}, ${num(deep + 1)})`, () => `Math.floor(Math.random() * ${pick(v, () => len(), () => `(${v()} + 1)`)})`, () => `(true && !(${test(1)}) ? ${num(deep + 1)} : ${num(deep + 1)})`, () => `2 * ${v()} + ${small()}`, () => `${v()} | 0`, () => `${v()} & ${pick(v, "3")}`, "u", () => `Math.${pick("floor", "abs", "round", "ceil")}(${pick("u", v)})`,
    () => `(${v()}${pick("++", "--")}${pick("", ", 1")})`, () => `(${v()} = ${num(deep + 1)})`, () => `${L()}.${pick("indexOf", "lastIndexOf")}(${pick("p", `${L()}[1]!`)})`, () => `-${v()}`, () => `${L()}.push(a())`));
  const rel = (): string => pick("<", "<", "<=", ">", ">=", "===", "!==", "!=", "=="), test = (deep = 0): string => (deep < 2 && !r.below(4) ? pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`)
    : pick(() => `(${v()}) ${rel()} ${num(1)}`, () => `(${v()}) ${rel()} ${num(1)}`, () => `${v()} < ${len()}`, () => `${v()} >= 0`, () => `(${num(1)}) ${rel()} ${v()}`, v, () => `!${v()}`, () => `${L()}.length`, () => `Number.isInteger(${v()})`, () => `${v()} - ${v()} ${rel()} ${small()}`, "c()"));
  const effect = (): string => pick(`${L()}.pop();`, `${L()}.length = 0;`, `${L()}.push(a());`, `${L()}.shift();`, `${pick("xs", "ys")} = ${pick(L, "make()")};`, "cut();", `box${n}.xs = make();`, `box${n}.xs = xs;`, `xs = xs.slice(1);`, `${L()}.splice(0, 1);`, `${v()} = ${num()};`);
  const E = (): string => (r.below(12) ? "" : effect()), at = (l: string, i: string): string => site(`${l}[${i}]`), off = (i: string): string => pick(i, i, i, i, i, i, `${i} + ${small()}`, `${i} - ${small()}`), put = (l: string, i: string): string => `${l}[${off(i)}] = a(); if (${l}.length > 99) throw 0;`;
  const all = (l: string): string => `for (const z of ${l}) { if (${l}.length > 99) break; ${site("z")} }`, or = (x: string, ...more: string[]): string => (r.below(8) ? x : pick(...more));
  const known = (): string => pick(
    // (by halves)
    () => { const l = L(), closed = r.below(2); return `{ let i = ${or("0", "-1", "1")}, j = ${closed ? or(`${l}.length - 1`, `${l}.length`) : or(`${l}.length`, `${l}.length - 1`)}; while (${closed ? or("i <= j", "i < j", "i !== j") : or("i < j", "i <= j", "j - i > 0", "j > i")}) { ${more} ${E()} const k = ${half("i", "j")}; ${E()} ${at(l, off("k"))} if (c()) i = ${or("k + 1", "k")}; else j = ${closed ? or("k - 1", "k") : or("k", "k - 1")}; } ${E()} if (i < ${l}.length) { ${at(l, "i")} } }`; },
    () => { const l = L(); return `{ let i = -1, j = ${l}.length; while (${or("j - i > 1", "j - i > 0", "i + 1 < j", "1 < j - i")}) { ${more} const k = ${half("i", "j")}; ${E()} ${at(l, "k")} if (c()) i = k; else j = k; } }`; },
    // (towards each other)
    () => { const l = L(), swap = pick("", () => `[${l}[i], ${l}[j]] = [${l}[j]!, ${l}[i]!];`, () => `const t = ${l}[i]!; ${E()} ${l}[i] = ${l}[j]!; ${l}[j] = t;`); return `{ let i = 0, j = ${or(`${l}.length - 1`, `${l}.length`)}; while (${or("i < j", "i <= j", "i !== j", "j > i")}) { ${more} ${E()} ${at(l, "i")} ${at(l, "j")} ${swap} ${pick(() => `${up("i")} ${down("j")}`, () => `if (c()) { ${up("i")} } else { ${down("j")} }`)} } ${all(l)} }`; },
    // (sorts)
    () => { const l = L(); return `{ const m = ${or(`${l}.length`, `${l}.length + 1`)}; for (let i = 0; i < m; i++) { ${more} for (let j = 0; j < ${or("m - i - 1", "m - 1", "m - i", "m - 1 - i", "m")}; j++) { ${more} ${E()} ${at(l, "j")} ${at(l, "j + 1")} ${put(l, "j + 1")} } } ${all(l)} }`; },
    () => { const l = L(); return `for (let i = ${or("1", "0")}; i < ${l}.length; i++) { ${more} let j = ${or("i - 1", "i", "i - 2")}; const t = ${l}[i]!; while (${or("j >= 0", "j > 0", "j > -1", "j !== -1")} && c()) { ${more} ${at(l, "j")} ${E()} ${l}[j + 1] = ${l}[j]!; ${down("j")} } ${l}[j + 1] = t; } ${all(l)}`; },
    () => { const l = L(); return `for (let i = ${l}.length - 1; ${or("i > 0", "i >= 0", "i")}; i--) { ${more} const j = Math.floor(Math.random() * ${or("(i + 1)", "i", "(i + 2)")}); ${E()} ${at(l, "j")} const t = ${l}[i]!; ${put(l, "i")} ${l}[j] = t; } ${all(l)}`; },
    () => { const l = L(); return `for (let i = 0; i < ${or(`${l}.length - 1`, `${l}.length`)}; i++) { ${more} let m = i; for (let j = i + 1; j < ${l}.length; j++) { ${more} ${at(l, "m")} if (c()) m = j; ${E()} } ${at(l, off("m"))} }`; },
    () => { const l = L(); return `{ let k = ${pick("0", "0", "1")}; for (let i = k; i < ${l}.length; i++) { ${more} ${at(l, "k")} ${put(l, "k")} if (c()) ${up("k")} ${E()} } ${all(l)} }`; },
    // (a heap)
    () => { const l = L(); return `{ ${l}.push(a()); let i = ${l}.length - 1; while (${or("i > 0", "i >= 0", "i !== 0", "i")}) { ${more} const j = ${pick("(i - 1) >> 1", "Math.floor((i - 1) / 2)", "(i - 1) >>> 1", "i >> 1", "Math.trunc((i - 1) / 2)", "((i - 1) / 2) | 0")}; ${E()} ${at(l, "j")} ${at(l, "i")} ${put(l, "j")} ${or("i = j;", "i--;")} } ${all(l)} }`; },
    () => { const l = L(); return `{ let i = 0; const m = ${or(`${l}.length`, `${l}.length + 1`)}; while (true) { ${more} let j = 2 * i + ${or("1", "2", "0")}; if (${or("j >= m", "j > m", "!(j < m)")}) break; ${at(l, "j")} if (${or("j + 1 < m", "j < m", "j + 1 <= m")} && c()) ${up("j")} ${E()} ${at(l, "j")} ${at(l, "i")} i = j; } }`; },
    // (what is left of a division, and any of them)
    () => { const l = L(); return `if (${or(`${l}.length > 0`, `${l}.length >= 0`, `${l}.length`, `${l}.length !== 0`)}) { for (let i = ${or("0", "-1", "u")}; i < 5; i++) { ${more} ${E()} ${at(l, `${pick("i", "i", "(i + 1)", "(i + 2)", "(i - 1)")} % ${l}.length`)} } }`; },
    () => { const l = L(); return `if (${or(`${l}.length > 0`, `${l}.length > 1`, "c()")}) { ${E()} ${at(l, `Math.floor(Math.random() * ${pick(`${l}.length`, `${l}.length`, `(${l}.length - 1)`, `(${l}.length + 1)`)})`)} }`; },
    // (a list as long as a number says, what has been put behind it, and an index that goes on inside)
    () => `{ const m = ${pick("xs.length", "3", "u", "xs.length + 1")}, got: A[] = ${pick("new Array(m + 1).fill(a())", "new Array(m).fill(a())", "Array.from({ length: m }, () => a())", "Array(m).fill(a())")}; for (let i = 1; i ${pick("<", "<=")} m; i++) { ${more} ${E().replaceAll("xs", "got")} ${at("got", pick("i - 1", "i", "i - 2"))} got[${off("i")}] = a(); } ${all("got")} }`,
    () => { const l = L(); return `{ ${pick(() => `${l}.push(a());`, () => `${l}.push(a(), a());`, () => `${l}.unshift(a());`, () => `const j = ${l}.push(a()) - 1; ${E()} ${at(l, "j")}`)} ${E()} ${at(l, `${l}.length - ${pick("1", "1", "2", "3")}`)} ${E()} ${at(l, "0")} }`; },
    () => { const l = L(); return `for (let i = 0; i < ${l}.length; i++) { ${more} if (i + 1 ${or("<", "<=")} ${l}.length && c()) { ${E()} ${at(l, pick("++i", "++i", "i++", "i + 1"))} } ${E()} ${at(l, "i")} }`; },
    () => { const l = L(); return `{ const i = Math.min(Math.max(${num(1)}, ${or("0", "-1")}), ${l}.length - 1); ${E()} if (${pick(`${l}.length`, "i >= 0", "c()")}) { ${at(l, "i")} } }`; },
    // (how many there are)
    () => { const l = L(), k = (): string => pick("0", "1", "2", "3", v), one = (): string => `case ${k()}: ${pick("", () => at(l, pick("0", "1", "2", v)), () => `${E()} ${at(l, `${l}.length - ${small()}`)}`)} ${pick("break;", "break;", "")}`;
      return `switch (${pick(`${l}.length`, `${l}.length`, `${l}.length - 1`, v)}) { ${one()} ${one()} ${pick("", one)} default: ${at(l, pick("0", "1", "2", `${l}.length - 1`))} } ${at(l, pick("0", "1", v))}`; },
    // (what may be left out)
    () => { const l = L(), g = pick(`${l}.push(a())`, `${l}.push(a())`, `${l}.unshift(a())`, `(${v()} = ${num(1)})`, `${v()}++`); return `{ ${pick(() => `void (c() ? [1] : undefined)?.at(${g});`, () => `{ let q = c() ? 1 : undefined; q ${pick("??=", "||=", "&&=")} ${g}; }`, () => `{ const { q = ${g} } = (c() ? { q: 1 } : {}) as { q?: number }; void q; }`,
      () => `[${v()} = ${g}] = c() ? [1] : [] as number[];`, () => `({ q: ${v()} = ${g} } = (c() ? { q: 1 } : {}) as { q?: number });`, () => `void (c() ${pick("&&", "||")} ${g});`, () => `void (c() ? ${g} : 1);`, () => `void ((c() ? 1 : undefined) ?? ${g});`, () => `{ const q: A[] = new Array(${g}).fill(a()); void q; }`,
      () => `switch (${v()}) { case 1: ${pick("break;", "")} case ${g}: ${pick("break;", "")} default: ${at(l, `${l}.length >> 1`)} }`)} ${at(l, pick(`${l}.length >> 1`, `${l}.length - 1`, "0", "1", v()))} }`; },
    // (a list that is cut)
    () => { const l = L(); return `{ let k = 0; for (let i = ${or("0", "1")}; i < ${l}.length; i++) { ${more} if (c()) ${l}[${or("k++", "++k", "k")}] = ${l}[i]!; ${E()} } ${E()} ${l}.length = ${or("k", "k + 1")}; ${E()} ${all(l)} }`; },
    () => { const l = L(); return `{ let k = ${or(`${l}.length`, num(1))}; while (k > 0 && c()) { ${more} ${down("k")} ${E()} } if (k ${or("<", "<=")} 9) { ${E()} ${l}.length = ${or("k", "k + 1", "k - 1")}; ${E()} ${at(l, `${pick("k", `${l}.length`)} - 1`)} ${all(l)} } }`; },
    () => { const l = L(); return `if (${test(1)} && ${or(`${v()} <= ${l}.length`, `${v()} < 9`)}) { const k = ${pick(v, v, () => num(1))}; if (k < 9) { ${l}.length = k; ${E()} ${at(l, pick("0", "k - 1", v))} ${all(l)} } }`; },
    // (an index that a function of its own is given, which goes on with it, and may call itself with another)
    () => { const l = L(), given = (): string => pick("0", "0", "1", "2", "-1", "0.5", v), own = (): string => pick("i", "i", "m", "i + 1", "m + 1", "0", "i - 1"), put = (): string => pick("", "", "", () => up("i"), () => down("i"), "i = m;", "m = i;", "i = m + 1;", "[i] = [m];", "[1].forEach(() => { i--; });", "[1].forEach(() => { m++; });");
      return `{ ${pick("const go = (i: number, m: number): void =>", "function go(i: number, m: number): void", "const go = function (i: number, m: number): void")} { ${more} ${put()} ${pick(() => `while (i < ${l}.length) { ${more} ${at(l, "i")} ${E()} ${pick("i++;", "i++;", () => up("i"))} }`, () => `if (i < ${l}.length) { ${at(l, "i")} ${put()} ${at(l, "i")} }`,
        () => `for (let j = ${l}.length - 1; j >= i; j--) { ${more} ${at(l, "j")} ${E()} }`, () => `for (let j = i; j < ${l}.length; j++) { ${more} ${at(l, "j")} ${E()} }`, () => `if (${l}.length > i && ${l}.length > m) { ${at(l, "i")} ${at(l, "m")} }`)} ${pick("", "", () => `if (c()) go(${own()}, ${own()});`)} }; go(${given()}, ${given()}); ${pick("", "", () => `go(${given()}, ${given()});`, () => `[${given()}].forEach((x) => go(x, x));`, () => `[${given()}].forEach(go);`)} }`; },
    () => `for (let i = 0; i < grid.length; i++) { ${more} let j = grid[i]!.length; while (${or("j > 0", "j >= 0", "j")}) { ${more} ${down("j")} ${E()} ${pick("", "", "", "grid[i]!.pop();", "grid[i] = make();", "i = 0;")} ${site(`grid[i]![${off("j")}]`)} } }`,
  );
  const one = (deep: number): string => {
    const it = r.below(10);
    if (it < 2) return known();
    if (it < 5 || deep > 2) { const l = L(); return pick(() => `if (${test()}) { ${E()} ${at(l, num(1))} }`, () => `if (${test()}) { ${E()} ${at(l, v())} }`, () => `if (${test()}) { ${at(l, v())} }`, () => at(l, num()), () => `${v()} = ${num()};`, () => `${v()} = ${num()};`, () => `${v()} ${pick("+=", "-=", "*=", "%=", "|=", "&=", ">>=", ">>>=")} ${num(1)};`, () => up(v()), () => down(v()), () => `if (${test()}) ${put(l, v())}`,
      () => `if (${test()}) ${pick("return;", "throw 1;", deep ? "return;" : "c();")}`, () => `[${v()}, ${v()}] = [${num(1)}, ${num(1)}];`, () => `({ i: ${v()}, j: ${v()} } = { i: ${num(1)}, j: ${num(1)} });`, () => `if ((${v()} = ${num(1)}) ${rel()} (${num(1)})) { ${at(l, v())} }`, effect); }
    return pick(() => `if (${test()}) ${block(deep)} ${pick("", () => `else ${block(deep)}`)}`, () => `while (${test()}) { ${more} ${list(deep + 1)} }`, () => `do { ${more} ${list(deep + 1)} ${pick("", "if (c()) continue;", "if (c()) break;")} } while (${test()});`,
      () => `for (${pick("", () => `let ${v()} = ${num(1)}`, () => `${v()} = ${num(1)}`)}; ${pick(() => test(), () => test(), "")}; ${pick("", () => `${v()}++`, () => `${v()}--`, () => `${v()} = ${num(1)}`)}) { ${more} ${list(deep + 1)} ${pick("", `if (${test()}) continue;`, `if (${test()}) break;`)} }`,
      () => `L${deep}: for (const e of [1, 2]) { ${more} ${list(deep + 1)} for (;;) { ${more} if (${test()}) ${pick("continue", "break")} L${deep}; ${list(deep + 1, 1)} if (c()) break; } }`, () => `L${deep}: { if (${test()}) break L${deep}; ${list(deep + 1)} }`,
      () => `switch (${num(1)}) { case ${pick("0", v)}: ${list(deep + 1, 1)} ${pick("break;", "")} case ${pick("1", v, () => `+(${num(1)})`)}: ${list(deep + 1, 1)} ${pick("break;", "")} ${pick("", () => `default: ${list(deep + 1, 1)}`)} }`,
      () => `try { ${list(deep + 1)} if (c()) throw 1; ${list(deep + 1, 1)} } ${pick(() => `catch ${block(deep)}`, () => `finally ${block(deep)}`, () => `catch ${block(deep)} finally ${block(deep)}`)}`, () => `{ let ${v()} = ${num(1)}; ${list(deep + 1)} }`, () => `for (${v()} of [${num(1)}, 1]) ${block(deep)}`, () => `{ const g = (): void => { ${effect()} }; if (${test()}) { ${pick("g();", "")} ${at(L(), v())} } }`);
  };
  const list = (deep: number, n = 1 + r.below(3)): string => Array.from({ length: n }, () => one(deep)).join(" "), block = (deep: number): string => `{ ${list(deep + 1)} }`;
  return `function ${name}(u: any, p: any): void { "use strict"; const make = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3, 4]) if (c()) all.push(a()); return all; }, box${n} = { xs: make() }, grid = [make(), make()]; let xs = make(), ys = c() ? make() : ${pick("xs", "xs.slice()", `box${n}.xs`)}, i = ${pick("0", "0", "0", "u")}, j = ${pick("0", "1", "xs.length", "xs.length - 1")}, k = ${pick("0", "u", "2")}, m = ${pick("0", "xs.length", "-1")}, rounds = 0; const more = (): void => { if (++rounds > 60) throw 0; }, cut = (): void => { ${effect()} }; void [i, j, k, m, box${n}, grid, cut]; ${pick(known, known, () => list(0, 3))} ${pick(known, () => list(0), "")} }\n${name}(n(), v());`;
}

/** One that asks how long a list is, or what an object has, and calls a function before it reads: that puts something into one thing, and shortens or
 *  changes another, which now and then is the same. `carried`: the function is handed over, or stands in a list, an object, a map or a field, where now
 *  and then another is put in its place. */
function ofElsewhere(r: Random, name: string, site: (e: string) => string, carried = false): string {
  const pick = picks(r), n = name.slice(1), LISTS = [`k${n}`, `m${n}`, `w${n}.xs`], THINGS = [`o${n}`, `z${n}`, `w${n}.y`], mine = r.pick(LISTS), its = r.pick(THINGS), l = (): string => r.pick(LISTS), o = (): string => r.pick(THINGS);
  const other = (all: string[], one: string): string => r.pick(r.below(8) ? all.filter((x) => x !== one) : all), cutting = (): string => (r.below(4) ? other(LISTS, mine) : `s${n}`), told = (): string => (r.below(3) ? other(THINGS, its) : `d${n}`), t = (): string => pick(`t${n}()`, `t${n}()`, '"p"', '"q"');
  const grow = (x: string): string => pick(`${x}.push(a());`, `${x}.push(a());`, `${x}.unshift(a());`, `${x}[0] = a();`, `${x}.reverse();`, `put${n}(${x}, a());`, `put${n}(${x}, a());`, `by${n}(${x}, 0, a());`, `${x}.fill(a());`), cut = (x: string): string => pick(`${x}.pop();`, `${x}.shift();`, `${x}.length = 0;`, `${x}.splice(0, 1);`, `cut${n}(${x});`, `cut${n}(${x});`,
    `by${n}(${x}, "length", 0);`, `(${x} as any)[c() ? "length" : "z"] = 0;`, `Object.assign(${x}, { length: 0 });`, `Array.prototype.pop.call(${x});`), change = (x: string): string => pick(`${x}[${t()}] = undefined;`, `by${n}(${x}, ${t()}, undefined);`, `by${n}(${x}, ${t()}, undefined);`, `Object.assign(${x}, d${n});`, `by${n}(${x}, ${t()}, undefined);`, `delete ${x}[${t()}];`, `Reflect.set(${x}, ${t()}, undefined);`);
  const h = (k = r.below(3)): string => `h${n}_${k}`, put = (): string => pick(`tab${n}[${r.below(3)}] = ${h()};`, `ob${n}.m${r.below(3)} = ${h()};`, `reg${n}.set("m${r.below(3)}", ${h()});`, `kk${n}.f = ${h()};`, `ob${n} = { ...ob${n}, m0: ${h()} };`, `tab${n}.push(${h()});`);
  const call = (k: number): string => !carried ? `${h(k)}();` : pick(`${h(k)}();`, `go${n}(${h(k)});`, `go${n}(() => ${h(k)}());`, `tab${n}[${k}]();`, `ob${n}.m${k}();`, `reg${n}.get("m${k}")?.();`, `new K${n}(${h(k)}).run();`, `kk${n}.run();`, `of${n}(${k})();`, `go${n}(ob${n}.m${k});`, `new K${n}(tab${n}[${k}]).f();`, `[${h(k)}].forEach((f) => f());`);
  const any = (): string => carried && !r.below(4) ? pick(`tab${n}[c() ? 0 : 1]();`, `(ob${n} as any)[c() ? "m0" : "m1"]();`, `tab${n}.forEach((f) => f());`, `for (const f of tab${n}) f();`, `for (const f of reg${n}.values()) f();`, `tab${n}.at(-1)?.();`) : call(r.below(3));
  const effect = (): string => carried && !r.below(12) ? put() : pick(() => grow(l()), () => grow(l()), () => grow(l()), () => cut(cutting()), () => cut(cutting()), () => change(told()), () => change(told()), () => `if (c()) { ${effect()} }`, () => `${o()}.${pick("q", "r")} = undefined;`, () => `${o()}.p = a();`, () => (r.below(8) ? "" : pick(`w${n}.xs = ${l()};`, `k${n} = ${l()};`, `w${n}.y = ${o()};`, `z${n} = ${o()};`)));
  const body = (k: number): string => `${Array.from({ length: 1 + r.below(3) }, effect).join(" ")} ${k && r.below(2) ? call(r.below(k)) : ""}`, run = (): string => (r.below(4) ? any() : pick(effect, "", () => `[1].forEach(() => { ${effect()} });`, () => `void [1].map(h${n}_${r.below(3)});`));
  const x = (): string => (r.below(5) ? mine : l()), y = (): string => (r.below(5) ? its : o()), ask = (e: string): string => pick(`${e}.p instanceof A`, `${e}.p !== undefined`, `${e}.p`);
  const one = (): string => pick(
    () => { const e = x(); return `for (let i = 0; i < ${e}.length && i < 9; i++) { ${run()} ${site(`${e}[i]`)} ${run()} ${site(`${e}[i]`)} }`; },
    () => { const e = x(); return `if (${e}.length > 1) { ${run()} ${site(`${e}[${pick("1", "0", `${e}.length - 1`, "2")}]`)} }`; },
    () => { const e = x(); return `{ const xs = ${pick(e, e, `c() ? ${e} : ${l()}`)}; for (let i = xs.length - 1; i >= 0; i--) { ${run()} if (xs.length > 20) break; ${site(`${pick("xs", "xs", e)}[i]`)} } }`; },
    () => { const e = y(); return `if (${ask(e)}) { ${run()} ${site(`${e}.p`)} }`; },
    () => { const e = y(); return `{ const e = ${pick(e, `c() ? ${e} : ${o()}`)}; if (!(${ask("e")})) return; ${run()} ${site(`${pick("e", e)}.p`)} }`; },
  );
  return `let k${n}: A[] = [a(), a(), a()]; const m${n}: A[] = [a(), a()], s${n}: number[] = [], d${n}: any = {}, t${n} = (): string => (c() ? "p" : c() ? "q" : "r"), o${n}: any = { p: a() }; let z${n}: any = { p: a() }; const w${n}: { xs: A[]; y: any } = { xs: [a()], y: { p: a() } };
function by${n}(x: any, k: any, v: any): void { x[k] = v; }
function cut${n}(x: any): void { ${pick("x.pop();", "x.length = 0;", "x.shift();", "x.length && x.length--;")} } function put${n}(x: any, v: any): void { ${pick("x.push(v);", "x.push(v);", "x[0] = v;", "x[x.length] = v;", "x.unshift(v);")} }
${carried ? `const tab${n} = [${h(0)}, ${h(1)}, ${h(2)}], reg${n} = new Map<string, () => void>([["m0", ${h()}]]); let ob${n}: { [k: string]: () => void } = { m0: ${h(0)}, m1: ${h(1)}, m2: ${h(2)} }; class K${n} { constructor(public f: () => void) { } run(): void { this.f(); } } const kk${n} = new K${n}(${h()});
function go${n}(f: () => void): void { f(); } function of${n}(k: number): () => void { return k > 1 ? ${h()} : k ? ${h()} : ${h()}; }
` : ""}${[0, 1, 2].map((k) => `function h${n}_${k}(): void { ${carried ? `if (++b${n} > 60) throw 0; ` : ""}s${n}.push(1); d${n}[${t()}] = undefined; ${body(k)} if (k${n}.length + m${n}.length + w${n}.xs.length > 60) throw 0; }`).join(" ")}
${carried ? `let b${n} = 0;\n` : ""}function ${name}(u: any, p: any): void { ${carried ? `b${n} = 0; ` : ""}${Array.from({ length: 3 }, one).join(" ")} void [u, p, by${n}, cut${n}, put${n}, h${n}_0, h${n}_1, h${n}_2, s${n}, z${n}, t${n}]; }\n${name}(v(), v());`;
}

/** One that counts on a length in the ways that `ofNear` leaves out: an array in a property, a loop that fills one, an index that only
 *  goes down, one that a method or a function gives, a length that is given back to the array. */
function ofLengths(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), P = `xs${n}`, C = `L${n}`, at = `at${n}`;
  const array = (): string => pick("xs", "xs", "ys", `this.${P}`, `this.${P}`, `this["${P}"]`), length = (e: string): string => pick(`${e}.length`, `${e}.length`, `${e}.length`, `${e}["length"]`), nat = (): string => pick("0", "1", "2");
  const effect = (): string => pick(`${array()}.pop();`, `${array()}.pop();`, `${array()}.push(a());`, `${array()}.length = 0;`, `this.${P} = make${n}();`, `${pick("xs", "ys")} = ${array()};`, `this.${P} = ${pick("xs", "ys")};`, "m--;", "m = u;", "m += 0.5;", "f();", "f();", `cut(${array()});`, `${array()}.shift();`, `delete ${array()}[0];`, "this.go2();", `this.trim${n}(${array()});`, `this.trim${n}(${array()});`, () => `${array()}[${pick("u", "m", `${array()}.length`)}] = a();`, () => `if (c()) { ${effect()} }`);
  // (most of the gaps stay empty, or nothing would be proved)
  const E = (): string => (r.below(9) ? "" : effect()), I = (): string => (r.below(9) ? "" : pick(effect, effect, "if (c()) continue;", "if (c()) break;", "if (c()) return;", () => `if (c()) { ${effect()} ${pick("break;", "return;", "continue;")} }`)), ask = site, all = (e: string): string => `for (const z of ${e}) ${site("z")}`, more = "if (more()) throw 0;", nots = (): string => pick("!==", "!=");
  const trims = (): string => `trim${n}(q: any): void { ${pick("", "q.pop();", "q = q.slice(); q.pop();", "const t = [a(), a()]; t.pop();", `this.${P} = [];`, "q.length = 0;", "if (c()) q.shift();")} }`;
  const given = (method: boolean): string => pick("return k + 1;", "return k + 1;", "return k + j;", "return j;", "return k;", "return 1;", "return k > 2 ? 0 : k + 1;", "k += j; return k;", "let q = 0; q += k; return q;", "let q = k; while (c()) q++; return q;", "return k >>> 0;", "return k - 1;", "return k - j;", "if (c()) return k; return -1;", "return k + 0.5;", "return Math.floor(k);", "k--; return k + 1;", method ? `return this.${P}.length;` : "return 2;", method ? `return this.${at}_(k);` : "return k + j + 1;");
  const limit = (): string => pick("m", "m", "xs.length", "ys.length", `this.${P}.length`, "3", "u + 1"), below = (i: string, l: string): string => pick(`${i} < ${l}`, `${i} < ${l}`, `${l} > ${i}`);
  const one = (): string => pick(
    // (a loop that fills an array, from nothing or from where it ends)
    () => { const l = limit(), from = pick("[]", "[]", "[]", "xs.slice()", "xs.slice()", "[a()]"), start = from === "[]" ? pick("0", "0", "0", "u") : pick("got.length", "xs.length", "0", "1"); return `{ const got: A[] = ${from}; ${pick("", `const s = ${start};`)} for (let i = ${pick(start, start, "0")}; ${below("i", l)}; ${pick("i++", "++i", "i += 1", "i += 2")}) { ${I()} got.push(${pick("a()", "a()", "a(), a()")}); ${more} ${I()} } ${E()} ${pick(() => `for (let i = 0; i < ${l}; i++) { ${more} ${I()} ${ask("got[i]")} }`, () => `for (let i = ${l} - 1; i >= 0; i--) { ${more} ${ask("got[i]")} }`, () => `if (${l} > 0) ${ask("got[0]")}`)} }`; },
    // (one that only goes down, and another that follows it)
    () => { const l = array(); return `{ let end = ${length(l)}; for (let i = ${length(l)}${pick(" - 1", " - 1", "", " - 2")}; i >= 0; ${pick("i--", "i--", "i -= 1", "i = i - 1", "--i", "i++")}) { ${more} ${I()} if (c()) end = ${pick("i", "i", "i", "i + 1", "u", "end - 1")}; ${I()} } ${E()} ${pick(() => `for (let i = 0; i < end; i++) { ${more} ${I()} ${ask(`${l}[i]`)} }`, () => `if (end ${pick("> 0", "!== 0", ">= 1")}) ${ask(`${l}[end - 1]`)}`, () => `for (let i = end - 1; i >= 0; i--) ${ask(`${l}[i]`)}`)} }`; },
    () => { const l = array(); return `{ let end = ${length(l)}; while (${pick("end > 0", "0 < end", "end !== 0", "end")} && ${pick("c()", () => `${l}[end - 1] instanceof A`)}) { ${more} ${I()} end${pick("--", "--", " -= 1", " -= 0.5", " = end - 1")}; } ${E()} if (${below("end", length(l))}) ${ask(`${l}[end]`)} }`; },
    () => { const l = array(), k = nat(); return `for (let i = ${length(l)} - 1; ${pick(`i > ${k}`, `${k} < i`, `i >= ${k}`, `${k} <= i`, "i > -1", "-1 < i", "i !== -1", "~i")}; i--) { ${more} ${I()} ${ask(`${l}[${pick("i", "i", "i - 1", k)}]`)} }`; },
    // (a length with something taken from it, and one that is asked for by a number)
    () => { const l = array(), w = pick("m", "m", "k"); return `{ const m = ${pick(() => `${length(l)} - (c() ? ${nat()} : ${nat()})`, () => `c() ? ${length(l)} : ${length(l)} - 1`, () => length(l), () => `${length(l)} - ${nat()}`)}, k = m; ${E()} ${pick(() => `if (${w} ${pick("===", "==", nots())} ${nat()}) ${ask(`${l}[${pick(`${w} - 1`, "0", w)}]`)}`, () => `if (${w} ${pick(">", ">=")} ${nat()}) ${ask(`${l}[${pick(`${w} - 1`, "0", w)}]`)}`, () => `for (let i = 0; i < ${w}; i++) { ${more} ${I()} ${ask(`${l}[i]`)} }`, () => `if (${w}) ${ask(`${l}[${w} - 1]`)}`)} }`; },
    () => { const l = array(), k = nat(); return `if (${length(l)} ${pick("===", "==", ">", ">=", nots())} ${k}) { ${E()} ${ask(`${l}[${pick("0", k, `${k} - 1`, `${l}.length - 1`, `${l}.length - ${k}`)}]`)} }`; },
    // (a length that is given back, and what stands in the array then)
    () => { const l = array(), o = array(); return `${pick("", () => `if (${pick(() => `${length(o)} <= ${length(l)}`, () => `${length(o)} === ${length(l)}`, () => `${length(l)} >= ${length(o)}`, () => `${length(o)} < ${length(l)}`, () => `m <= ${length(l)}`)}) `)}{ ${E()} ${l}.length ${pick(`= ${l}.length`, `= ${l}.length - ${nat()}`, `= ${l}.length - m`, `= ${l}.length - this.${at}(1)`, `= ${o}.length`, `= ${o}.length - 1`, "= m", `-= ${nat()}`, "-= m", `-= this.${at}(1)`)}; } ${all(l)}`; },
    // (stores that leave no hole, or do)
    () => { const l = array(), o = array(); return `{ const m = ${length(l)}; ${E()} ${l}[${pick("m", "m - 1", `${l}.length`, `${l}.length - ${nat()}`, `${l}.indexOf(p)`, `${l}.lastIndexOf(p)`, `${o}.findIndex((z) => z === p)`, `${o}.length`, "0", nat())}] = a(); ${all(l)} }`; },
    () => { const l = array(), k = nat(); return `if (${length(l)} ${pick(">", ">=")} ${k}) { ${E()} ${l}[${pick(k, `${k} + 1`, "1", "2")}] = a(); } ${all(l)}`; },
    // (an index that a method gives, or a function, or two of them make)
    () => { const l = array(), g = pick(`this.${at}`, `this.${at}`, `${at}f`); return `for (let i = ${pick("0", "0", `${g}(0)`)}; ${below("i", length(l))}; i ${pick(`= ${g}(i)`, `= ${g}(i)`, `+= ${g}(i)`, `= ${g}(i, 1)`, `= ${g}(1, i)`)}) { ${more} ${I()} ${ask(`${l}[i]`)} }`; },
    () => { const l = array(), i = pick("i + j", "i + j", "j + i", "i + 1", "1 + i", "i + 2"); return `for (let i = 0; i < 2; i++) for (let j = ${pick("0", "0", "u")}; j < 3; j++) { ${more} ${I()} if (${pick(below(i, length(l)), below(i, length(l)), `${i} <= ${length(l)}`)}) { ${E()} ${ask(`${l}[${pick(i, i, i, "j + i", "i", "j", "i + 1")}]`)} } }`; },
    // (a copy, and what is known of the one from the other)
    () => { const l = array(); return `{ const got = ${pick(`${l}.slice()`, `${l}.slice()`, `[...${l}]`, l)}; ${E()} for (let i = 0; i < ${length(pick(l, l, "got"))}; i++) { ${more} ${I()} ${pick("got[i] = a();", () => `got[${pick(`${l}.length`, `${l}.length - 1`, "got.length", `${l}.indexOf(p)`, "2")}] = a();`, () => ask("got[i]"), () => ask(`${l}[i]`))} ${I()} } ${E()} ${pick("", `got.length = ${l}.length${pick("", " - 1")};`)} ${all(pick("got", l))} }`; });
  // (each has its own that makes the arrays: those of one are taken for each other)
  return `const make${n} = (): A[] => { const all: A[] = []; for (const k of [1, 2, 3]) if (c()) all.push(a()); return all; };
class ${C} { ${P}: A[] = make${n}(); ${at}(k: number, j = ${pick("0", "1")}): number { ${given(true)} } ${at}_(k: number): number { ${given(false).replace(/\bj\b/g, "k")} } ${trims()} go2(): void { ${pick("", "", `this.${P}.pop();`, `this.${P} = [];`, `this.${P}.length = 1;`)} }
go(u: any): void { let xs = make${n}(), ys = c() ? make${n}() : ${pick("xs.slice()", "xs", `this.${P}`)}, m = ${pick("xs.length", "ys.length", "2", "u", `this.${P}.length`)}, rounds = 0; const p = xs.length ? xs[0] : a(), more = (): boolean => rounds++ > 20, cut = (q: any): void => { ${pick("q.pop();", "q.length = 0;", "q.splice(0, 1);", "q = q.slice(); q.pop();", "delete q[0];")} }, f = (): void => { ${pick("", "", effect, effect)} }; ${Array.from({ length: 3 }, one).join(" ")} void [m, ys, p, f, cut]; } }
class ${C}b extends ${C} { ${pick("", () => `override ${trims()}`)} ${pick("", "", `override ${at}(k: number, j = 1): number { ${given(false)} }`, `override ${at}_(k: number): number { ${given(false).replace(/\bj\b/g, "k")} }`)} }
function ${at}f(k: number, j = ${pick("0", "1")}): number { ${given(false)} }
function ${name}(u: any): void { "use strict"; const o = ${pick(`new ${C}()`, `new ${C}()`, `c() ? new ${C}() : new ${C}b()`)}; ${pick("", "", "", `if (c()) (o as any).${at} = () => ${pick("-1", "2", "0.5")};`)} o.go(u); void ${C}b; }\n${name}(n());`;
}

/** The same where the array stands in a thing of its own, which may be another one meanwhile, or each time that it is asked for. */
function ofHeldLengths(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), P = `xs${n}`, h = `hold${n}`, H = `Hold${n}`, make = `new ${H}()`, text = ofLengths(r, name, site);
  const other = (): string => pick(`this.${h} = ${make};`, `this.${h} = ${make};`, `this.${h}.${P} = [];`, `last${n}.${P}.pop();`, `last${n} = this.${h}; last${n}.${P}.length = 0;`, `(this as any)[c() ? "${h}" : "z"] = ${make};`, `Object.assign(this, { ${h}: ${make} });`);
  const field = pick(`${h} = ${make};`, `${h} = ${make};`, `${h} = ${make};`, `${h} = last${n};`, `n = 0; own = ${make}; get ${h}(): ${H} { return ${pick("this.own", `this.n++ % 2 ? this.own : last${n}`, `c() ? this.own : ${make}`)}; } set ${h}(v: ${H}) { this.own = v; }`);
  return `class ${H} { ${P}: A[] = [a(), a(), a()].slice(0, c() ? 3 : 1); }\nlet last${n} = ${make};\n${text.replace(`${P}: A[] = make${n}();`, () => field).replaceAll(`this.${P}`, `this.${h}.${P}`).replaceAll(`this["${P}"]`, `this["${h}"]["${P}"]`).replaceAll("this.go2();", () => pick("this.go2();", other))}`;
}

/** One whose accessor keeps what it is given in an object that is made when it is first needed: what was stored is there to be read
 *  again if nothing has come between, and if the getter reads what the setter has written. */
function ofHeld(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), [K, C, D, k, h, f, help, g] = ["K", "C", "D", "k", "h", "f", "help", "g"].map((x) => `${x}${n}`) as [string, string, string, string, string, string, string, string];
  const L = `last${n}`;
  // (most are as they should be)
  const mostly = (...all: Part[]): string => (r.below(12) ? pick(all[0]!) : pick(...all)), none = pick("undefined", "undefined", "null", "0", '""', "false"), F = (): string => mostly(f, `${f}_`), H = (): string => mostly(h, `${h}_`), v = (): string => mostly("v", "v ?? a()", L), said = (): string => mostly(none, "undefined", "null");
  const eq = (e: string): string => pick(`${e} === undefined`, `${e} === undefined`, `undefined === ${e}`), ne = (e: string): string => pick(`${e} !== undefined`, `${e} !== undefined`, `undefined !== ${e}`);
  const got = (): string => pick(`return this.${h}?.${F()};`, `return this.${h}?.${F()};`, `return ${eq(`this.${H()}`)} ? ${none} : this.${h}.${F()};`, `return ${ne(`this.${h}`)} ? this.${h}.${F()} : ${none};`, `const r = this.${h}; return ${eq("r")} ? ${none} : r.${F()};`, `const r = this.${h}; if (${eq("r")}) return ${none}; return r.${F()};`, `const r = this.${h}; if (${ne("r")}) { return r.${F()}; } return ${none};`, `if (${eq(`this.${h}`)}) return ${none}; return this.${h}.${F()};`, `return this.${h}.${F()};`, `return this.${F()};`);
  const holder = (o: string): string => pick(`return ${o}.${H()} ??= new ${K}();`, `return (${o}.${H()} ??= new ${K}());`, `if (${eq(`${o}.${H()}`)}) ${o}.${H()} = new ${K}(); return ${o}.${H()};`, `let r = ${o}.${H()}; if (${eq("r")}) { r = new ${K}(); ${mostly(`${o}.${H()} = r;`, "")} } return r;`, `if (${ne(`${o}.${h}`)}) return ${o}.${h}; return new ${K}();`);
  const puts = (): string => pick(`(this.${H()} ??= new ${K}()).${F()} = ${v()};`, `if (${eq(`this.${H()}`)}) this.${H()} = new ${K}(); this.${h}.${F()} = ${v()};`, `if (${eq(`this.${h}`)}) { this.${h} = new ${K}(); } this.${H()}.${F()} = ${v()};`, `this.${help}().${F()} = ${v()};`, `this.${help}().${F()} = ${v()};`, `${g}(this).${F()} = ${v()};`, `${g}(this).${F()} = ${v()};`, `this.${h}.${F()} = ${v()};`, `this.${F()} = ${v()};`);
  const set = (): string => pick(puts, puts, () => `if (v === ${said()} && ${eq(`this.${h}`)}) return; ${puts()}`, () => `if (${eq(`this.${h}`)} && ${said()} === v) { return; } ${puts()}`, () => `if (v !== ${said()} || ${ne(`this.${h}`)}) { ${puts()} }`);
  const value = (): string => pick("a()", "a()", "undefined", "null", "new B()", "p"), o = (): string => mostly("o", "e");
  const effect = (): string => pick(`${o()}.${h} = undefined;`, `${o()}.${h} = new ${K}();`, `${o()}.${h} && (${o()}.${h}.${F()} = ${value()});`, `${L} && (${L}.${f} = ${value()});`, `${o()}.${k} = ${value()};`, `${o()}.${k} = ${value()};`, `${o()}.${help} = () => new ${K}();`, `e.${h} = o.${h};`, `z.zap${n}(${o()});`, `z.zap${n}(${o()});`, "f();", "f();", `delete ${o()}.${h};`, `${o()}.${f} = ${value()};`, `Object.assign(${o()}, { ${pick(h, f, k)}: undefined });`, () => `if (c()) { ${effect()} }`);
  const E = (): string => (r.below(6) ? "" : effect()), test = (e: string): string => pick(`${e} instanceof A`, `${e} instanceof A`, `${e} !== undefined && ${e} !== null`, `${e}`, `${e} != null`);
  const one = (): string => pick(() => `o.${k} = ${pick("a()", "a()", "x")}; ${E()} ${site(`${o()}.${k}`)}`, () => `o.${k} = p; ${E()} if (${test(`o.${k}`)}) { ${E()} ${site(`${o()}.${k}`)} }`, () => `if (${test(`o.${k}`)}) { ${E()} ${site(`${o()}.${k}`)} }`, () => `if (!(o.${k} instanceof A)) { ${E()} o.${k} = a(); ${E()} } ${site(`o.${k}`)}`, () => `if (x instanceof A) { o.${k} = x; ${E()} ${site(`o.${k}`)} }`, () => `for (const z of [a(), ${value()}]) { o.${k} = z; ${E()} if (z instanceof A) ${site(`o.${k}`)} }`, effect);
  return `let ${L}: any;
class ${K} { ${mostly(`${f}: any;`, `${f}: any = a();`, `get ${f}(): any { return ${pick("undefined", L)}; } set ${f}(_z: any) { }`)} ${pick("", "", `${f}_: any;`)} ${pick("", "", "", `constructor() { ${L} = this; ${pick("", "Object.freeze(this);")} }`)} }
class ${C} { ${mostly(`${h}: any;`, `${h}: any = null;`, `${h}: any = new ${K}();`)} get ${k}(): any { ${got()} } set ${k}(v: any) { ${set()} } ${help}(): any { ${holder("this")} } }
class ${D} extends ${C} { ${pick("", "", `override ${help}(): any { ${holder("this")} }`, `override ${help}(): any { return new ${K}(); }`, `override ${h}: any = new ${K}();`, `override get ${k}(): any { return undefined; }`, `override set ${k}(_v: any) { }`)} }
class Z${n} { zap${n}(o: any): void { ${pick(`o.${h} = undefined;`, `o.${h} = new ${K}();`, `o.${k} = undefined;`, `const t = new ${C}(); t.${h} = undefined;`, "")} } }
class Y${n} extends Z${n} { ${pick("", `override zap${n}(o: any): void { ${pick("void o;", `o.${h} = undefined;`, `${g}(o).${f} = undefined;`)} }`)} }
function ${g}(t: any): any { ${pick("", "", '"use strict"; ')}${holder("t")} }
function ${name}(x: any, p: any): void { "use strict"; const o: any = ${pick(`new ${C}()`, `new ${C}()`, `c() ? new ${C}() : new ${D}()`)}, e: any = ${pick("o", `new ${C}()`, `c() ? o : new ${C}()`)}, z: any = ${pick(`new Z${n}()`, `new Y${n}()`, `c() ? new Z${n}() : new Y${n}()`)}, f = (): void => { ${pick("", "", effect)} }; try { ${Array.from({ length: 4 }, one).join(" ")} } catch { } void [e, f, z, ${D}, ${g}, new Y${n}(), new Z${n}()]; }\n${name}(v(), v());`;
}

/** One whose property may be written by a method, and whose it is only the object says: they share the functions that do it, some of
 *  the classes never come there, and some of what is written is an object that has just been made. */
function ofSent(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), [X, P, Q, R, k, j, m, s, mk, w, g, last, W] = ["X", "P", "Q", "R", "k", "j", "m", "s", "mk", "w", "g", "last", "W"].map((x) => `${x}${n}`) as [string, string, string, string, string, string, string, string, string, string, string, string, string];
  // (another class with the same names in it: its type says that of the one nothing is the other)
  const typed = (): string => pick("any", "any", X, W);
  const value = (): string => pick("undefined", "undefined", "null", "new B()", "a()"), any = (): string => pick("", "", ": any");
  /** What a function does with the `o` that it is given; `me`: it is a method, `by`: it is given a function too. */
  const does = (me: boolean, by: boolean, deep = 0): string => {
    const o = pick("o", "o", "o", "o", last), t = pick(`new ${X}()`, `new ${W}()`, `${mk}()`, me ? `this.${mk}()` : `${mk}()`, "c() ? o : a()");
    const one = pick(`${o}.${k} = ${value()};`, `${o}.${k} = ${value()};`, `${o}.${j} = ${value()};`, `${o}.${j} = ${value()};`, `${w}(${o});`, `${w}(${o});`, `const t${any()} = ${t}; t.${k} = ${value()};`, `const t = ${t}; t.${k} = ${value()}; ${last} = t;`, `const t = ${t}; ${w}(t);`, `delete ${o}.${pick(k, j)};`, me ? `this.${s}(${o});` : `${w}(${o});`, me ? `this.${s}(${o});` : "c();", `if (${last}_) ${last}_.${m}(${o});`, `${last} = ${o};`, by ? pick(`by(${o});`, `${g}_(${o}, by);`) : `${g}(${o}, (z: any): void => { z.${pick(k, j)} = ${value()}; });`, "c();", "");
    return deep < 1 && r.below(3) === 0 ? `if (c()) { ${one} } ${does(me, by, deep + 1).replace(/\bt\b/g, "t2")}` : one;
  };
  const method = (k: string): string => `${k}(o: ${typed()}): any { ${does(true, false)} ${pick("", "", "return o;")} }`, made = `${mk}(): any { ${pick(`return new ${X}();`, `return new ${X}();`, `const o = new ${X}(); ${pick("", `${last} = o;`)} return o;`, `return ${last};`)} }`;
  const all = [P, Q, R], sent = [r.pick(all), r.pick(all)], who = (): string => (r.below(4) ? `new ${sent[0]}()` : `(c() ? new ${sent[0]}() : new ${sent[1]}())`);
  const call = (): string => pick(() => `x.${pick(m, m, s)}(${pick("o", "p", "p", last)});`, () => `x.${pick(m, m, s)}(${pick("o", "p")});`, () => `y.${pick(m, s)}(${pick("o", "p")});`, `x["${m}"](o);`, () => `${w}(${pick("o", "p")});`, () => `${g}(${pick("o", "p")}, (z: any): void => { ${pick(`z.${k} = ${value()};`, `z.${j} = ${value()};`, `x.${m}(z);`, "")} });`, () => `${g}(${pick("o", "p")}, ${w});`, () => `x.${mk}().${pick(k, k, j)} = ${value()};`, () => `${mk}().${k} = ${value()};`, () => `{ const t = ${pick(`x.${mk}()`, `${mk}()`, `new ${X}()`)}; t.${k} = ${value()}; ${pick("", "p = t;", `${last} = t;`)} }`, () => `p.${k} = ${value()};`, () => `if (c()) { ${call()} }`, () => `for (const z of [1, 2]) { ${call()} void z; }`);
  const one = (): string => pick(() => `if (o.${k} instanceof A) { ${call()} ${site(`o.${k}`)} }`, () => `if (o.${k} instanceof A) { ${call()} ${site(`o.${k}`)} }`, () => `o.${k} = a(); ${call()} ${site(`o.${k}`)}`, () => `o.${k} = a(); ${call()} if (c()) ${call()} ${site(`o.${k}`)}`, () => `for (const z of [1, 2]) { if (o.${k} instanceof A) { ${call()} ${site(`o.${k}`)} } ${pick("", call)} void z; }`);
  const type = pick("any", "any", P, `${P} | ${Q}`, `${P} | ${Q} | ${R}`, sent[0]!);
  return `let ${last}: any, ${last}_: any;\nclass ${X} { ${k}: any = a(); ${j}: any; }
class ${W} { ${k}: any = a(); ${j}: any; }
class ${P} { ${method(m)} ${method(s)} ${made} }
class ${Q} ${pick("", "", `extends ${P} `)}{ ${method(m)} ${method(s)} ${made} }
class ${R} extends ${pick(P, Q)} { ${pick("", method(m), method(s))} }
function ${w}(o: ${typed()}): void { ${pick(`o.${k} = ${value()};`, `o.${k} = ${value()};`, `o.${j} = ${value()};`, `const t = new ${X}(); t.${k} = ${value()}; ${pick("", `${last} = t;`)}`, `if (${last}_) ${last}_.${s}(o);`, `delete o.${k};`)} }
function ${g}(o: any, by: (z: any) => void): void { ${does(false, true)} ${pick("", "by(o);", `by(new ${X}());`)} }
function ${g}_(o: any, by: (z: any) => void): void { ${pick("by(o);", "by(o);", `by(new ${X}());`, "if (c()) by(o);")} }
function ${made}
function go${n}(x: ${type}, y: any, o: ${pick("any", X)}, p: ${typed()}): void { ${Array.from({ length: 2 }, one).join(" ")} }
function ${name}(_u: any, _w: any): void { const o: any = new ${X}(), p: any = ${pick(`c() ? o : new ${X}()`, `c() ? o : new ${W}()`, `new ${W}()`)}; ${pick("", "", "", `${last}_ = ${who()};`)} ${pick("", "", `${last} = o;`)} go${n}(${who()}${type === "any" ? "" : " as any"}, ${who()}, o, p); void [new ${P}(), new ${Q}(), new ${R}()]; }\n${name}(v(), v());`;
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

/** Variables from outside of the function, which other functions assign: what a test has said of one, or of a property of what it holds, until one of them runs. */
function ofOthers(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), X = `x${n}`, H = `h${n}`, O = `O${n}`, o = `o${n}`, place = (): string => pick(X, X, `${H}.t`), value = (): string => pick("a()", "a()", "a()", "v()", "undefined", X, `${H}.t`);
  const stores = (): string => pick(`${X} = ${value()}`, `${X} = ${value()}`, `${H}.t = ${value()}`, `${H} = { t: ${value()} }`, `${H} = ${pick(`{ t: a() }`, `spare${n}`)}`), quiet = r.below(2) ? 9 : 3;
  // (most of the functions assign nothing, or nothing would be proved)
  const body = (): string => (r.below(10) < quiet ? pick("", "", `none${n}();`, `const t = ${X};`) : `${pick("", "if (c())")} ${pick(() => `${stores()};`, () => `${stores()};`, `put${n}();`, `new ${O}();`, `${o}.m();`)}`);
  const calls = (): string => pick(`put${n}()`, `put${n}()`, `none${n}()`, `none${n}()`, `${o}.m()`, `${o}.g`, `${o}.g = 1`, `new ${O}()`, `[1].forEach(put${n})`, `String(${o})`, `[...(${o} as any)]`, `JSON.stringify(${o})`, `again${n}()`, `next${n}?.()`);
  const sets = (): string => (r.below(3) ? calls() : stores()), gap = (): string => pick("", "", "", () => `${sets()};`), asks = (): string => site(place());
  const test = (e: string): string => pick(`${e} !== undefined && ${e} instanceof A`, `${e} instanceof A`, `${e} instanceof A`, `!(${e} instanceof A)`, () => `(${sets()}, ${e} instanceof A)`, () => `${e} instanceof A && (${sets()}, c())`, () => `${e} === (${sets()}, undefined)`, () => `isA${n}(${e})`, `${e}?.kind === "a"`);
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const e = place(); return `if (${test(e)}) { ${gap()} ${site(e)} }`; }, () => { const e = place(); return `if (${test(e)}) { ${gap()} ${site(e)} }`; }, () => { const e = place(); return `${e} = ${value()}; ${gap()} ${site(e)}`; },
      () => { const e = place(); return `if (!(${e} instanceof A)) return; ${gap()} ${site(e)}`; }, () => { const e = place(); return `if (!(${e} instanceof A)) { ${gap()} ${e} = a(); } ${gap()} ${site(e)}`; }, () => { const e = place(); return `{ const t = ${e}; ${gap()} if (t instanceof A) { ${site("t")} ${site(e)} } }`; },
      () => `{ const { t } = ${H}; ${gap()} if (t instanceof A) ${site(`${H}.t`)} }`, () => `{ const w = ${H}; ${gap()} if (w.t instanceof A) { ${gap()} ${site("w.t")} ${site(`${H}.t`)} } }`, () => `${H}.t = (${sets()}, ${value()}); ${asks()}`, () => `${X} = (${sets()}, ${value()}); ${asks()}`,
      () => { const e = place(); return `${e} ${pick("??=", "||=")} a(); ${gap()} ${site(e)}`; }, () => `[${X}] = [(${sets()}, ${value()})]; ${asks()}`, () => `${sets()};`, () => `try { ${gap()} if (c()) throw 1; ${gap()} } catch { ${asks()} }`, asks)
    : pick(() => { const e = place(); return `if (${test(e)}) { ${list(depth + 1)} ${site(e)} } else { ${list(depth + 1)} }`; }, () => { const e = place(); return `if (${e} instanceof A) for (let i = 0; i < 2; i++) { ${gap()} ${site(e)} ${gap()} ${pick("", () => `if (c()) { ${sets()}; ${pick("break;", "continue;", "return;")} }`)} }`; },
      () => { const e = place(); return `{ let i = 0; while (i++ < 2 && ${test(e)}) { ${site(e)} ${gap()} ${pick("", () => site(e))} } }`; }, () => { const e = place(); return `if (${e} instanceof A) try { ${gap()} if (c()) throw 1; ${gap()} } ${pick("catch", "catch { } finally")} { ${site(e)} }`; },
      () => `for (${X} of [${value()}, ${value()}]) { ${list(depth + 1)} }`, () => `switch (${place()}?.kind) { case "a": ${gap()} ${asks()} ${pick("", "break;")} default: ${asks()} }`, () => `{ let z: any = ${value()}; const g = (): void => { z = ${value()}; }; if (z instanceof A) { ${pick("", "", "g();")} ${gap()} ${site("z")} } }`,
      () => `{ const g = (): void => { ${list(depth + 1)} }; g(); }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  return `let ${X}: any = a(), ${H}: any = { t: a() }, down${n} = 0; const none${n} = (): void => { }, again${n} = (): void => { if (down${n} > 2) return; down${n}++; try { ${name}(v(), v()); } finally { down${n}--; } };
const spare${n}: any = { t: ${value()} }, isA${n} = (e: any): boolean => { ${body()} return e instanceof A; };
const put${n} = (): void => { ${body()} }, next${n}: (() => void) | undefined = c() ? put${n} : undefined;
class ${O} { constructor() { ${body()} } m(): void { ${body()} } get g(): number { ${body()} return 1; } set g(_: number) { ${body()} } toString(): string { ${body()} return ""; } toJSON(): number { ${body()} return 1; } *[Symbol.iterator](): any { ${body()} yield 1; } }
let ${o}: any; try { ${o} = new ${O}(); } catch { }
function ${name}(p: any, q: any): void { "use strict"; ${pick("", `${X} = p;`)} ${list(0, 5)} }\n${name}(v(), v());`;
}

/** What a test says past a `?.`: that there is something where it was asked, until that is stored in, by a method that the test itself calls among others. */
function ofPast(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), N = `N${n}`, w = `w${n}`, H = `h${n}`, isN = `is${n}`;
  const place = (): string => pick("x", "x", "x", "y", "x.n", "x.n", "y.n", "h.x", "h.x.n", "x.n.n", H), asked = (e: string): string => e.replace(/\./g, () => (r.below(2) ? "?." : "."));
  const made = (): string => pick("a()", `${w}()`, `${w}()`, `new ${N}()`, `new ${N}()`, "undefined", "null"), value = (): string => (r.below(4) ? made() : asked(place())), stores = (): string => `${place()} = ${value()}`;
  const gives = (): string => pick("this.n", "this.n", "c()", "undefined", "a()", '"a"', "1"), body = (): string => (r.below(3) ? "" : pick(`this.n = ${made()};`, `${H} = ${made()};`, "if (c()) this.n = undefined;"));
  const test = (deep = 0): string => {
    const e = asked(`${place()}.n`), o = asked(place()), one = pick(e, e, `!${e}`, `${e} === undefined`, `${e} !== undefined`, `null !== ${e}`, `${e} === null`, `${e} == null`, `${e} != null`, `typeof ${e} === "undefined"`, `typeof ${e} !== "undefined"`, `typeof ${e} === "object"`, `typeof ${e} != "object"`,
      `${e} instanceof A`, `!(${e} instanceof ${N})`, `${e}?.kind === "a"`, `${e}?.kind !== "a"`, `${e}?.one === 1`, `${e}?.one > 0`, `!(${e}?.one < 2)`, `${e}?.one & 1`, `(${e}?.one & 1) === 0`, `${o}?.s?.startsWith("a")`, `!${o}?.s?.startsWith("a")`, `${o}?.s?.length`, `${o}?.s?.charAt(0) === "a"`, `${o}?.s?.charAt(0) !== "a"`,
      `${o}?.go()`, `${o}?.go()`, `!${o}?.go()`, `${o}?.go(${stores()})`, `${o}?.go?.()?.n`, `${o}?.go() !== undefined`, `typeof ${o}?.go() === "object"`, `"n" in ${e}`, `Array.isArray(${e})`, `${isN}(${o})`, `!${isN}(${o})`, `(${stores()}, ${e})`, `(${e} && (${stores()}, c()))`);
    return deep > 1 || r.below(3) ? one : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`, () => `(c() ? ${test(deep + 1)} : ${test(deep + 1)})`);
  };
  // (what the test asked of is the likeliest to be known)
  const about = (t: string): string => { const all = t.replace(/\?\./g, ".").match(/\b(?:x|y|h\.x|h\d+)(?:\.n\b)*/g); return all && r.below(5) ? r.pick(all) : place(); };
  const after = (t: string): string => `${pick("", "", "", () => `${stores()};`, () => `${asked(place())}?.go();`)} ${site(about(t))} ${pick("", () => site(about(t)))}`;
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const t = test(); return `if (${t}) { ${after(t)} }`; }, () => { const t = test(); return `if (${t}) { ${after(t)} } else { ${after(t)} }`; }, () => { const t = test(); return `if (!(${t})) return; ${after(t)}`; },
      () => `${stores()};`, () => `${stores()};`, () => { const t = asked(`${place()}.n`); return `{ const t: any = ${t}; if (${pick("t", "t !== undefined", "t instanceof A", "t?.n")}) { ${after(t)} } }`; }, () => { const t = asked(`${place()}.n`); return `switch (${t}?.kind) { case "a": ${after(t)} ${pick("break;", "")} default: ${after(t)} }`; },
      () => { const t = asked(`${place()}.n`); return `{ const t = ${t} ?? (() => { throw 1; })(); ${after(t)} ${site("t")} }`; }, () => { const t = test(); return `(${t}) && (() => { ${after(t)} })();`; })
    : pick(() => { const t = test(); return `if (${t}) { ${list(depth + 1)} ${after(t)} } else { ${list(depth + 1)} }`; }, () => { const t = test(); return `for (let i = 0; i < 2 && (${t}); i++) { ${after(t)} ${list(depth + 1)} }`; }, () => { const t = test(); return `try { if (${t}) { ${list(depth + 1)} } } catch { ${after(t)} }`; }));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  return `const ${w} = (): any => (c() ? new ${N}() : c() ? a() : c() ? undefined : null); let ${H}: any = a(), down${n} = 0;
class ${N} extends A { n: any = down${n}++ < 3 ? ${made()} : undefined; s: any = c() ? "a" : c() ? "" : undefined; go(z?: any): any { ${body()} return ${gives()}; } }
const ${isN} = (e: any): boolean => ${pick("e?.n instanceof A", "e?.n", "e?.n?.n !== undefined", 'e?.kind === "a"', "e?.go()", "!!e?.n")};
function ${name}(p: any, q: any): void { "use strict"; down${n} = 0; let x: any = ${pick("p", `${w}()`, `new ${N}()`)}, y: any = ${pick("q", "x", `${w}()`)}; const h: any = { x: ${pick("x", "p", `${w}()`)} }; ${list(0, 5)} }\n${name}(v(), v());`;
}

/** What stands under a name that a variable says, one that nobody assigns again or one that is another each time: what a test or a store has said
 *  of it, until something is stored under a name that may be the same, in a thing that may be. */
function ofKeys(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), C = `C${n}`, H = `h${n}`, loud = r.below(6) === 0, late = r.below(6) === 0;
  const symbols = r.below(6) === 0, word = (): string => (symbols && r.below(4) === 0 ? "Symbol.iterator" : pick('"s"', '"s"', '"t"', "w()")), k = (): string => pick("k", "k", "k", "j", "l"), it = (): string => pick("o", "o", "o", "z", "o.in", H, "xs");
  const place = (): string => { const o = it(); return o === "xs" ? `xs[${pick("i", "i", "m", symbols ? "i" : "k")}]` : r.below(5) ? `${o}[${k()}]` : symbols && r.below(2) ? `${o}[Symbol.iterator]` : `${o}.${pick("s", "t")}`; };
  const value = (): string => pick("a()", "a()", "a()", "v()", "undefined", place);
  const stores = (): string => pick(() => `${place()} = ${value()}`, () => `${place()} = ${value()}`, () => `${place()} = ${value()}`, () => `o = ${pick("z", `new ${C}()`)}`, () => `${H} = o`, () => `Object.assign(${pick("o", "z")}, { s: ${value()} })`, () => `delete ${pick("o", "z")}[${k()}]`, "xs.pop()", "xs.length = 0", "xs.push(a())",
    () => `o.in = ${pick("z", `new ${C}()`)}`, "swap()", "swap()", `put${n}(z)`, `put${n}(o)`, "o.go(k)", "z.go(j)", () => `(${pick("xs", "o")} as any)[c() ? "length" : "s"] = 1`);
  const gap = (): string => (r.below(4) ? "" : `${stores()};`), asks = (e = place()): string => `${gap()} ${site(e)} ${r.below(3) ? "" : site(e)}`;
  const test = (e: string): string => pick(`${e} !== undefined && ${e} instanceof A`, `${e} instanceof A`, `${e} instanceof A`, `!(${e} instanceof A)`, () => `(${stores()}, ${e} instanceof A)`, () => `${e} instanceof A && (${stores()}, c())`, () => `is${n}(${e})`, () => { const o = /^(\w+)\[(\w+)\]$/.exec(e); return o ? `has${n}(${o[1]}, ${o[2]})` : `${e} instanceof A`; }, `${e}?.kind === "a"`);
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const e = place(); return `if (${test(e)}) { ${asks(e)} }`; }, () => { const e = place(); return `if (${test(e)}) { ${asks(e)} } else { ${asks(e)} }`; }, () => { const e = place(); return `${e} = ${value()}; ${asks(e)}`; }, () => { const e = place(); return `${e} = a(); ${asks(e)}`; },
      () => { const e = place(); return `if (!(${e} instanceof A)) return; ${asks(e)}`; }, () => { const e = place(); return `if (!(${e} instanceof A)) { ${gap()} ${e} = a(); } ${asks(e)}`; }, () => { const e = place(); return `${e} ${pick("??=", "||=", "&&=")} ${value()}; ${asks(e)}`; }, () => { const e = place(); return `{ const t = ${e}; ${gap()} if (t instanceof A) { ${site("t")} ${site(e)} } }`; },
      () => { const e = place(); return `{ const { [${pick("k", "j")}]: t } = o; if (t instanceof A) { ${asks(e)} } }`; }, () => `${stores()};`, () => { const e = place(); return `[${e}] = [(${stores()}, ${value()})]; ${asks(e)}`; }, () => { const e = place(); return `try { ${e} = a(); ${gap()} if (c()) throw 1; ${gap()} } catch { ${asks(e)} }`; })
    : pick(() => `for (const ${pick("k", "k", "j")} of [${word()}, ${word()}]) { ${list(depth + 1)} }`, () => `for (var l of [${word()}, ${word()}] as any[]) { ${list(depth + 1)} }`, () => { const e = place(); return `if (${e} instanceof A) for (let q = 0; q < 2; q++) { ${asks(e)} ${gap()} ${pick("", () => `if (c()) { ${stores()}; ${pick("break;", "continue;", "return;")} }`)} }`; },
      () => `{ let q = 0; while (q++ < 2) { ${list(depth + 1)} var l: any = ${word()}; ${list(depth + 1)} } }`, () => { const e = place(); return `if (${test(e)}) { ${list(depth + 1)} ${site(e)} } else { ${list(depth + 1)} } ${asks(e)}`; }, () => `{ const g = (${pick("", "k: any", "j: any")}): void => { ${list(depth + 1)} }; g(${word()}); }`,
      () => `for (const k in o) { ${list(depth + 1)} }`, () => `for (const k of Object.keys(o)) { ${list(depth + 1)} }`, () => `for (let i = 0; i < xs.length && i < 3; i++) { ${list(depth + 1)} }`,
      // (what a loop counts: the same for as long as a round goes on, unless that or a function puts something into it)
      () => `{ let up = (): void => { }; for (let i = ${pick("0", "0", "1")}; i < 3 && ${pick("true", "true", "c()", () => test("xs[i]"))}; ${pick("i++", "i++", "i++", "i += 1", () => `${stores()}, i++`, "i++, up = () => { i++; }")}) { ${pick("", "", "", "up = () => { i++; };")} if (${test("xs[i]")}) { ${pick("", "", "", "", "i++;", "up();")} ${asks("xs[i]")} } ${pick("", () => list(depth + 1, 1))} ${pick("", () => asks("xs[i]"))} } }`,
      () => `{ const k = ${word()}; ${list(depth + 1)} }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  const key = (): string => (late ? `{ toString: () => ${pick("w()", '"s"')} }` : word()), start = (): string => pick(`new ${C}()`, `new ${C}()`, () => `{ s: ${value0()}, t: ${value0()}, in: { s: a() }, go(_: any): void { } }`), value0 = (): string => pick("a()", "a()", "v()");
  return `const w${n} = (): any => (c() ? "s" : c() ? "t" : c() ? "length" : 0); let ${H}: any = { s: a(), t: v() };
class ${C} { s: any = ${value0()}; in: any = { s: ${value0()}, t: a() }; ${loud ? `get t(): any { return ${value0()}; } set t(x: any) { ${pick("", "this.s = x;", "this.s = v();")} }` : `t: any = ${value0()};`} go(k: any): void { ${pick("", "", "this.s = v();", "(this as any)[k] = v();", `${H}[k] = v();`)} } }
const put${n} = (o: any): void => { ${pick("", "", "o.s = v();", `o[w${n}()] = v();`, `${H} = o;`, "delete o.t;")} }, is${n} = (e: any): boolean => e instanceof A, has${n} = (o: any, k: any): boolean => ${pick("o[k] instanceof A", "o[k] instanceof A", "(o.s = v(), o[k] instanceof A)", "o[k] !== undefined && o[k].kind === \"a\"")};
function ${name}(p: any, _q: any): void { "use strict"; var l: any = "s"; const w = w${n}, k: any = ${key()}, j: any = ${word()}, i = ${pick("0", "1", "n()")}, m: any = ${pick("0", "i", "w()")}, xs: any[] = [a(), ${value0()}]; let o: any = ${start()}; const z: any = ${pick("o", start)}, swap = (): void => { ${pick("", "", () => `${stores().replace("swap()", "c()")};`)} }; void p; ${list(0, 5)} }\n${name}(v(), v());`;
}

/** What has been asked for a property by its name has it, by all the ways to ask: until it is taken away, and unless undefined stands there, an accessor's own
 *  value, or what all objects have. */
function ofOwned(r: Random, name: string, site: (e: string) => string, from: number): string {
  // (a prototype that is given, or an accessor of a literal's own, ends most of what is known, of all that stands in the text, and where a name may
  //  be any there is no rule for taking away what stands there)
  const pick = picks(r), n = name.slice(1), C = `C${n}`, up = from % 4 === 2 && r.below(8) === 0, loud = from % 4 === 3 && r.below(8) === 0, says = r.below(8) === 0;
  const word = (): string => pick('"s"', '"s"', '"t"', `w${n}()`, `w${n}()`), k = (): string => pick("k", "k", "k", "j", '"s"', '"t"'), it = (): string => pick("o", "o", "o", "z", "o.in"), value = (): string => pick("a()", "a()", "a()", "a()", "undefined", "v()");
  const start = (): string => pick("{ }", "{ }", () => `{ s: ${value()} }`, () => `{ s: a(), t: ${value()}, in: { s: a() } }`, `new ${C}()`, "Object.create(null)", "[a()]", () => (up ? `Object.create({ s: ${value()} })` : "{ s: a() }"), () => (loud ? `{ get s(): any { return ${value()}; }, t: a() }` : "{ t: a() }"), () => (says ? `{ s: a(), hasOwnProperty: () => ${pick("true", "c()")} }` : "{ s: a() }"));
  const stores = (): string => pick(() => `${it()}[${k()}] = ${value()}`, () => `${it()}[${k()}] = ${value()}`, () => `delete ${it()}[${k()}]`, () => `o = ${pick("z", start)}`, () => `o.in = ${pick("z", start)}`, `put${n}(o)`, `put${n}(z)`, "swap()", () => (loud ? `Object.defineProperty(z, ${k()}, { get: v, configurable: true })` : "o.s = a()"), () => (says ? "z.hasOwnProperty = () => true" : "z.t = a()"));
  const asked = (o: string, k: string): string => pick(`Object.hasOwn(${o}, ${k})`, `Object.hasOwn(${o}, ${k})`, `Object.prototype.hasOwnProperty.call(${o}, ${k})`, `${o}.hasOwnProperty(${k})`, `hasOwn${n}(${o}, ${k})`, `own${n}.call(${o}, ${k})`, `${k} in ${o}`, `${k} in ${o}`, `has${n}(${o}, ${k})`, () => `(${stores()}, Object.hasOwn(${o}, ${k}))`, () => `Object.hasOwn(${o}, (${stores()}, ${k}))`);
  const test = (o: string, k: string): string => pick(() => asked(o, k), () => asked(o, k), () => `!${asked(o, k)}`.replace(/^!(.* in .*)$/, "!($1)"), () => `${asked(o, k)} && ${asked(o, k)}`, () => `(${asked(o, k)} || ${asked(it(), k)})`, () => `${asked(o, k)} && (${stores()}, c())`);
  const place = (): [string, string] => [it(), k()], gap = (): string => (r.below(4) ? "" : `${stores()};`), asks = ([o, k]: [string, string]): string => `${gap()} ${site(`${o}[${k}]`)} ${r.below(3) ? "" : (() => { const [o, k] = place(); return site(`${o}[${k}]`); })()}`;
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const e = place(); return `if (${test(...e)}) { ${asks(e)} }`; }, () => { const e = place(); return `if (${test(...e)}) { ${asks(e)} } else { ${asks(e)} }`; }, () => { const e = place(); return `if (!(${test(...e)})) ${e[0]}[${e[1]}] = ${value()}; ${asks(e)}`; },
      () => { const e = place(); return `if (!(${test(...e)})) return; ${asks(e)}`; }, () => { const [o, k] = place(); return `{ const t = ${test(o, k)} ? ${o}[${k}] : a(); ${site("t")} }`; }, () => `${stores()};`, () => `${stores()};`)
    : pick(() => `for (const k of [${word()}, ${word()}]) { ${list(depth + 1)} }`, () => (from % 4 ? `for (const k of [${word()}]) { ${list(depth + 1)} }` : `for (const k in ${it()}) { ${list(depth + 1)} }`), () => { const e = place(); return `for (let q = 0; q < 2 && ${test(...e)}; q++) { ${asks(e)} ${list(depth + 1)} }`; }, () => { const e = place(); return `if (${test(...e)}) { ${list(depth + 1)} ${asks(e)} } ${asks(e)}`; },
      () => `{ const g = (${pick("", "k: any", "o: any")}): void => { ${list(depth + 1)} }; g(${pick(word, "z")}); }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  return `const { hasOwn: hasOwn${n} } = Object, own${n} = Object.prototype.hasOwnProperty, w${n} = (): any => (c() ? "s" : c() ? "t" : c() ? "${pick("length", "toString", "in")}" : 0);
class ${C} { s: any = ${value()}; in: any = { s: ${value()} }; ${r.below(6) === 0 ? `get t(): any { return ${value()}; }` : `t: any = ${value()};`} }
const put${n} = (o: any): void => { ${pick("", "", `o[w${n}()] = ${value()};`, `delete o[w${n}()];`, `o.s = ${value()};`, "delete o.t;")} }, has${n} = (o: any, k: any): boolean => ${pick("Object.hasOwn(o, k)", "k in o", "o.hasOwnProperty(k)", "(delete o[k], Object.hasOwn(o, k))")};
function ${name}(_p: any, _q: any): void { "use strict"; const k: any = ${word()}, j: any = ${word()}; let o: any = ${start()}; const z: any = ${pick("o", start)}, swap = (): void => { ${pick("", "", () => `${stores().replace("swap()", "c()")};`)} }; o.in ??= { s: ${value()} }; ${list(0, 5)} }\n${name}(v(), v());`;
}

/** What a map has for a key that it has been asked for, that has been put there, or that a loop has got out of it: until something is taken out, the
 *  map is another one, or one of its methods has never been the library's. (Who puts back what has been taken out would go through it for ever.) */
function ofMaps(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), M = `M${n}`, H = `h${n}`, says = r.below(8) === 0, weak = r.below(8) === 0, below = r.below(5) === 0;
  const word = (): string => (weak ? pick("K", "K", "L", `w${n}()`) : pick('"s"', '"s"', '"t"', "1", `w${n}()`, `w${n}()`)), k = (): string => (weak ? pick("k", "k", "k", "j") : pick("k", "k", "k", "j", '"s"', '"t"', "1")), it = (): string => pick("m", "m", "m", "z", `${H}.m`), value = (): string => pick("a()", "a()", "a()", "a()", "undefined", "v()");
  const start = (): string => (weak ? "new WeakMap<any, any>()" : pick("new Map<any, any>()", "new Map<any, any>()", () => `new Map<any, any>([[${word()}, ${value()}]])`, () => (below ? `new ${M}()` : "new Map<any, any>([[1, a()]])")));
  const stores = (): string => pick(() => `${it()}.set(${k()}, ${value()})`, () => `${it()}.set(${k()}, ${value()})`, () => `${it()}.delete(${k()})`, () => `m = ${pick("z", start)}`, () => `${H}.m = ${pick("z", "m", start)}`, `put${n}(m)`, `put${n}(z)`, "swap()", () => (weak ? "m.delete(k)" : pick("m.clear()", "z.clear()", "Map.prototype.delete.call(m, k)")),
    () => (says ? pick("(z as any).get = v", "(z as any).has = () => true", "(z as any).set = () => z", `(z as any).keys = () => ["s"]`) : "m.set(j, a())"));
  const asked = (o: string, k: string): string => pick(`${o}.has(${k})`, `${o}.has(${k})`, `${o}.has(${k})`, `has${n}(${o}, ${k})`, `${o}.get(${k}) !== undefined`, `${o}.get(${k}) instanceof A`, () => `(${stores()}, ${o}.has(${k}))`, () => `${o}.has((${stores()}, ${k}))`);
  const test = (o: string, k: string): string => pick(() => asked(o, k), () => asked(o, k), () => `!(${asked(o, k)})`, () => `${asked(o, k)} && ${asked(o, k)}`, () => `(${asked(o, k)} || ${asked(it(), k)})`, () => `${asked(o, k)} && (${stores()}, c())`);
  const place = (): [string, string] => [it(), k()], gap = (): string => (r.below(4) ? "" : `${stores()};`), asks = ([o, k]: [string, string]): string => `${gap()} ${site(`${o}.get(${k})`)} ${r.below(3) ? "" : (() => { const [o, k] = place(); return site(`${o}.get(${k})`); })()}`;
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const e = place(); return `if (${test(...e)}) { ${asks(e)} }`; }, () => { const e = place(); return `if (${test(...e)}) { ${asks(e)} } else { ${asks(e)} }`; }, () => { const e = place(); return `if (!(${test(...e)})) ${e[0]}.set(${e[1]}, ${value()}); ${asks(e)}`; },
      () => { const e = place(); return `${e[0]}.set(${e[1]}, ${value()}); ${asks(e)}`; }, () => { const e = place(); return `if (!(${test(...e)})) return; ${asks(e)}`; }, () => { const [o, k] = place(); return `{ const t = ${test(o, k)} ? ${o}.get(${k}) : a(); ${site("t")} }`; }, () => `${stores()};`, () => `${stores()};`)
    : pick(() => `for (const k of [${word()}, ${word()}]) { ${list(depth + 1)} }`, () => (weak ? `${stores()};` : (() => { const o = it(); return `for (const ${pick(`k of ${o}.keys()`, `[k] of ${o}`, `[k, j] of ${o}.entries()`)}) { ${asks([o, "k"])} ${r.below(3) ? "" : list(depth + 1)} if (rounds++ > 4) break; }`; })()), () => { const e = place(); return `for (let q = 0; q < 2 && ${test(...e)}; q++) { ${asks(e)} ${list(depth + 1)} }`; },
      () => { const e = place(); return `if (${test(...e)}) { ${list(depth + 1)} ${asks(e)} } ${asks(e)}`; }, () => `{ const g = (${pick("", "k: any", "m: Map<any, any>")}): void => { ${list(depth + 1)} }; g(${pick("k", "z")} as any); }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  return `const K${n} = {}, L${n} = {}, w${n} = (): any => (c() ? ${weak ? `K${n} : L${n}` : '"s" : c() ? "t" : 1'});
class ${M} extends Map<any, any> { ${pick("", `get(k: any): any { return ${pick("super.get(k)", "v()")}; }`, `has(_: any): boolean { return ${pick("true", "super.has(_)")}; }`, "set(k: any, x: any): this { return c() ? this : super.set(k, x); }", "delete(k: any): boolean { super.clear(); return super.delete(k); }", "drop(): void { this.clear(); }")} }
const put${n} = (o: any): void => { ${pick("", "", `o.set(w${n}(), ${value()});`, `o.delete(w${n}());`, weak ? "" : "o.clear();", `${H}.m = o;`)} }, has${n} = (o: Map<any, any>, k: any): boolean => ${pick("o.has(k)", "o.has(k)", "o.get(k) instanceof A", "(o.delete(k), o.has(k))")};
const ${H}: { m: Map<any, any> } = { m: ${start()} as any };
function ${name}(_p: any, _q: any): void { "use strict"; let rounds = 0; const K = K${n}, L = L${n}, k: any = ${word()}, j: any = ${word()}; void K; void L; void rounds; let m: Map<any, any> = ${start()} as any; const z: Map<any, any> = ${pick("m", start)} as any, swap = (): void => { ${pick("", "", () => `${stores().replace("swap()", "c()")};`)} }; ${H}.m = ${pick("m", "z", start)}; ${list(0, 5)} }\n${name}(v(), v());`;
}

/** What a class keeps under names that nothing outside of it can say: in fields, and behind accessors, of `this` and of another one of the class; with
 *  another class around it, or in it, that has the same names. */
function ofHidden(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), C = `H${n}`, D = `I${n}`, G = `g${n}`, value = (): string => pick("a()", "a()", "a()", "undefined", "v()"), who = (): string => pick("this", "this", "this", "o", "z"), f = (): string => pick("#p", "#p", "#p", "#q", "r", "#g", "#o.t"), at = (): string => `${who()}.${f()}`;
  const stores = (own = true): string => pick(() => `${at()} = ${value()}`, () => `${at()} = ${value()}`, () => `${who()}.#o = { t: ${value()} }`, () => `${who()}.r = ${value()}`, () => `(${pick("o", "this")} as any)[c() ? "r" : "s"] = v()`, `${C}.set(${pick("o", "z", "this")}, ${value()})`, `${G}()`, "c()", ...(own ? [`this.put(${value()})`, `o.#hide(${value()})`, "this.#hide(v())", `z.put(${value()})`, `[1].forEach(() => { this.#p = ${value()}; })`, "String(o)"] : []));
  const test = (x: string): string => pick(`${x} instanceof A`, `${x} instanceof A`, `!(${x} instanceof A)`, () => `${x} instanceof A && (${stores()}, c())`, () => `(${stores()}, ${x}) instanceof A`, () => `(${x} instanceof A || ${at()} instanceof A)`);
  const gap = (): string => (r.below(3) ? "" : `${stores()};`), asks = (x: string): string => `${gap()} ${site(x)} ${r.below(3) ? "" : site(at())}`;
  const one = (depth: number): string => (depth > 1 || r.below(4) ? pick(() => { const x = at(); return `if (${test(x)}) { ${asks(x)} }`; }, () => { const x = at(); return `if (${test(x)}) { ${asks(x)} } else { ${asks(x)} }`; }, () => { const x = at(); return `if (!(${test(x)})) ${x} = ${value()}; ${asks(x)}`; }, () => { const x = at(); return `if (!(${test(x)})) return; ${asks(x)}`; },
      () => { const x = at(); return `${x} = ${value()}; ${asks(x)}`; }, () => { const x = at(); return `${x} ??= a(); ${asks(x)}`; }, () => { const x = at(); return `if (${test(x)}) { const was = ${x}; ${gap()} ${site("was")} }`; }, () => `${stores()};`, () => `${stores()};`, () => `if (#p in ${pick("o", "z", "this")}) { ${asks(at())} }`)
    : pick(() => `for (let i = 0; i < 2; i++) { ${list(depth + 1)} }`, () => { const x = at(); return `for (let i = 0; i < 2 && ${test(x)}; i++) { ${asks(x)} ${list(depth + 1)} }`; }, () => { const x = at(); return `if (${test(x)}) { ${list(depth + 1)} ${asks(x)} }`; }, () => `try { ${list(depth + 1)} if (c()) throw 1; ${list(depth + 1)} } catch { ${asks(at())} } ${asks(at())}`, () => `{ const g = (o: ${C}): void => { ${list(depth + 1)} }; g(${pick("z", "this", "o")}); }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  const inner = pick("", "", `static In = class { #p: any = ${value()}; take(o: ${C}, z: any): any { void o; ${pick("this.#p = undefined;", "o.r = undefined;", "z.put(undefined);", "")} return this.#p; } };`);
  return `let ${G} = (): void => { };
class ${C} { #p: any${pick(";", ` = ${value()};`)} #q: any = ${value()}; r: any = ${value()}; s: any; #o: any = { t: ${value()} }; #kept: any = ${value()};
get #g(): any { ${pick("return this.#kept;", "return this.#kept;", "return this.#p;", "return v();")} } set #g(x: any) { ${pick("this.#kept = x;", "this.#kept = x;", "", "this.#p = x;")} } ${inner}
#hide(x: any): void { ${pick("this.#p = x;", "this.#q = x;", "void x;", "this.put(x);")} } put(x: any): void { ${pick("this.#p = x;", "this.#q = x;", "void x;", "this.r = x;")} } static set(o: ${C}, x: any): void { ${pick("o.#p = x;", "o.#q = x;", "o.#o.t = x;", "o.r = x;")} } toString(): string { ${pick("this.#p = v();", "", "")} return ""; }
constructor() { ${pick("", "", `${G} = () => { ${pick("this.#p", "this.#q", "this.#o.t")} = ${value()}; };`)} }
go(o: ${C}, _q?: any): void { const z = ${pick("o", "this", `new ${C}()`)}; ${inner && r.below(2) ? `new ${C}.In().take(o, z);` : ""} ${list(0, 5)} } }
class ${D} extends ${C} { ${pick("", "#p: any = undefined; put(x: any): void { this.#p = x; }", "put(_: any): void { super.put(undefined); }", "r: any = undefined;")} }
function ${name}(_p: any, _q: any): void { const x = new ${pick(C, D)}(); x.go(${pick("x", `new ${C}()`, `new ${D}()`)}); }\n${name}(v(), v());`;
}

/** So many places are proved, of so many, among those that get nothing but an A in any run here. Where it is less than it was,
 *  the lowering says less: is it meant? */
/** A function whose variables another function within it gives one of the others: what has only been made is then what somebody else has, too, and
 *  what is called is another function. */
function ofSwapped(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), C = `C${n}`, it = (): string => pick("o", "z", "z", "p", "o.in", "z.in"), value = (): string => pick("a()", "a()", "a()", "undefined", "v()"), key = (): string => pick("s", "s", "s", "t");
  const start = (): string => pick("{ }", () => `{ s: ${value()} }`, () => `{ s: a(), in: { s: a() } }`, `new ${C}()`, `new ${C}()`, `make${n}()`), swaps = (): string => pick("o = z;", "o = z;", "z = o;", "o = p;", "o.in = z;", "z.in = o;", "f = cut;", "f = cut;", "f = () => { o = z; };", () => `o = ${start()};`, () => `${it()}.${key()} = ${value()};`);
  const does = (): string => pick("swap();", "swap();", "swap();", "f();", "f();", "f = nothing;", "cut();", () => `o = ${start()};`, () => `o = ${start()};`, () => `z = ${start()};`, () => `${it()}.${key()} = ${value()};`, () => `${it()}.${key()} = ${value()};`, () => `delete ${it()}.${key()};`, () => `clear${n}(${it()});`, () => `if (c()) swap();`, () => `if (${it()} instanceof ${C}) ${it()}.go?.();`);
  const asks = (e = `${it()}.${key()}`): string => `${r.below(3) ? "" : does()} ${site(e)}`;
  const said = (): [string, string] => { const o = it(), k = key(); return [`${o}.${k}`, pick(`${o}.${k} instanceof A`, `${o}.${k} instanceof A`, `${k}Of${n}(${o})`, `is${n}(${o}.${k})`)]; };
  const one = (depth: number): string => (depth > 1 || r.below(5) ? pick(does, does, () => { const e = `${it()}.${key()}`; return `${e} = a(); ${does()} ${asks(e)}`; }, () => { const [e, t] = said(); return `if (${t}) { ${does()} ${asks(e)} }`; }, () => { const [e, t] = said(); return `if (!${t.endsWith("A") ? `(${t})` : t}) return; ${does()} ${asks(e)}`; }, asks)
    : pick(() => `for (let q = 0; q < 2; q++) { ${list(depth + 1)} }`, () => `if (c()) { ${list(depth + 1)} } else { ${list(depth + 1)} }`, () => `{ const g = (): void => { ${list(depth + 1)} }; g(); }`, () => `try { ${list(depth + 1)} } finally { ${list(depth + 1)} }`));
  const list = (depth: number, many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth)).join(" ");
  return `class ${C} { s: any = ${value()}; t: any = a(); in: any = { s: a(), t: a() }; go(): void { ${pick("", `this.s = ${value()};`, "this.in = this;")} } }
const make${n} = (): any => { let m: any = ${pick("{ s: a(), in: { } }", `new ${C}()`)}; ${pick("", "", "const g = (): void => { m = { in: { } }; }; g();")} return m; }, is${n} = (x: any): boolean => x instanceof A, sOf${n} = (o: any): boolean => o.s instanceof A, tOf${n} = (o: any): boolean => ${pick(`is${n}(o.t)`, "!(o.t === undefined || !(o.t instanceof A))")}, clear${n} = (o: any): void => { ${pick("", "o.s = undefined;", `o.${key()} = ${value()};`, "o = { }; o.s = undefined;")} };
function ${name}(p: any, _q: any): void { "use strict"; p = ${pick("{ in: { } }", `new ${C}()`)}; let o: any = ${start()}, z: any = ${start()}; o.in ??= { }; z.in ??= { }; const nothing = (): void => { }, cut = (): void => { ${it()}.${key()} = ${value()}; }; let f: () => void = nothing; const swap = (): void => { ${swaps()} ${pick("", "", swaps)} }; ${list(0, 4)} }\n${name}(v(), v());`;
}
/** Functions that are made somewhere among the assignments of the variables that they read, and are called later: what stands there when one is made is
 *  what it reads only if nothing is assigned any more. */
function ofSettled(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), n = name.slice(1), value = (): string => pick("a()", "a()", "undefined", "v()"), asks = (x: string): string => pick(() => site(x), () => site(x), () => `if (c()) ${site(x)}`, () => `if (${x} !== undefined) { ${site(x)} }`);
  let names = 0;
  const makes = (x: string, vs: readonly string[]): string => pick(`() => { ${asks(x)} }`, `() => { ${asks(x)} }`, () => `function () { ${asks(x)} }`, () => `{ m() { ${asks(x)} } }.m`, () => `() => { const w = ${x}; fs.push(() => { ${asks(pick("w", x))} }); }`,
    () => `() => { ${pick(...vs)} = ${value()}; }`, () => `(() => { const f = (): void => { ${asks(x)} }; return f; })()`);
  const one = (depth: number, vs: readonly string[]): string => {
    const x = pick(...vs), y = pick(...vs), more = (): string => list(depth + 1, vs);
    return depth > 1 || r.below(4) ? pick(() => `${x} = ${value()};`, () => `${x} ??= a();`, () => `if (!(${x} instanceof A)) ${x} = a();`, () => `if (!(${x} instanceof A)) ${x} = a(); fs.push(${makes(x, vs)});`, () => `${x} ??= a(); fs.push(${makes(x, vs)});`,
      () => `fs.push(${makes(x, vs)});`, () => `fs.push(${makes(x, vs)});`, () => `if (${x} instanceof A) fs.push(${makes(x, vs)});`, () => `fs.push(${makes(x, vs)}, (${x} = ${value()}, ${makes(x, vs)}));`, () => `[${x}, ${y}] = [${value()}, ${value()}];`,
      () => `${pick("", `if (${x} instanceof A)`)} { ${pick("", `${x} = ${value()};`)} fs.push(h${names}); function h${names++}(): void { ${asks(x)} } }`, "for (const f of fs.splice(0, 3)) f();", () => `let g${names}: any; [g${names}, ${x}] = [${makes(x, vs)}, ${value()}]; fs.push(g${names++});`)
      : pick(() => `for (let q = 0; q < 2; q++) { ${more()} }`, () => `for (let q = 0; q < 2; q++) { ${x} = ${value()}; if (!(${x} instanceof A)) ${pick("continue;", `${x} = a();`)} fs.push(${makes(x, vs)}); ${pick("", more)} }`,
        () => { const u = `u${names++}`; return `for (const q of [v(), v()]) { ${pick("let", "var")} ${u} = q; if (!(${u} instanceof A)) ${pick("continue;", `${u} = ${value()};`)} if (!(${u} instanceof A)) continue; fs.push(${makes(u, [...vs, u])}); }`; }, () => `for (let u${names} of [${value()}, ${value()}]) { ${list(depth + 1, [...vs, `u${names++}`])} }`, () => { const u = `u${names++}`; return `for (const q of [1, 2]) { ${pick("let", "let", "var")} ${u}: any = ${value()}; ${list(depth + 1, [...vs, u, u])} }`; },
        () => `if (${pick("c()", `${x} instanceof A`, `(${x} = ${value()}) instanceof A`)}) { ${more()} } else { ${more()} }`, () => `try { ${more()} if (c()) throw a(); ${more()} } ${pick(`catch { ${more()} }`, () => `catch (u${names}: any) { ${list(depth + 1, [...vs, `u${names++}`])} }`, () => `finally { ${more()} }`)}`,
        () => `switch (${pick("0", "1", "2")} as number) { case 0: ${more()} ${pick("", "break;")} default: ${more()} ${pick("", "break;")} case ${pick("1", () => `(${x} = ${value()}, 1)`)}: ${more()} }`, () => `do { ${more()} } while (c());`);
  };
  const list = (depth: number, vs: readonly string[], many = 1 + r.below(3)): string => Array.from({ length: many }, () => one(depth, vs)).join(" ");
  return `function ${name}(p: any, _q: any): void { "use strict"; const fs: any[] = []; let x${n}: any = ${value()}, y: any = ${value()}; ${pick("", `if (!(p instanceof A)) ${pick("return;", "p = a();")}`)} ${list(0, [`x${n}`, `x${n}`, "y", "p"], 3 + r.below(3))} for (let k = 0; k < 9 && fs.length; k++) for (const f of fs.splice(0)) f(); }\n${name}(v(), v());`;
}
/** One in which a constant keeps what a condition said (`const is = x instanceof A`), and is asked later: behind what has been stored in between, in another
 *  round, in a function that runs when all is over. */
function ofAnswers(r: Random, name: string, site: (e: string) => string): string {
  type Kept = readonly { t: string; e: string }[];
  const pick = picks(r), h = `h${name}`;
  let names = 0;
  const value = (vs: readonly string[]): string => pick("a()", "a()", "v()", "undefined", ...vs);
  const test = (e: string, vs: readonly string[], ts: Kept, deep = 0): string => {
    const of = ts.filter((t) => t.e === e), one = of.length && r.below(3) ? r.pick(of).t : ts.length && r.below(4) === 0 ? pick(r.pick(ts).t, () => `!${r.pick(ts).t}`)
      : pick(`${e} instanceof A`, `${e} instanceof A`, `${e} instanceof A`, `${e} instanceof A`, `!!(${e} instanceof A)`, `${e}?.kind === "a"`, `isA(${e})`, `!(${e} instanceof A)`, `${e} !== undefined`, e);
    return deep > 1 || r.below(3) ? one : pick(() => `${test(e, vs, ts, deep + 1)} && ${test(r.pick(vs), vs, ts, deep + 1)}`, () => `${test(r.pick(vs), vs, ts, deep + 1)} && ${test(e, vs, ts, deep + 1)}`, () => `(${test(e, vs, ts, deep + 1)} || ${test(e, vs, ts, deep + 1)})`, () => `(c() ? ${test(e, vs, ts, deep + 1)} : ${test(e, vs, ts, deep + 1)})`);
  };
  const block = (depth: number, vs: readonly string[], ts: Kept): string => `{\n${list(depth + 1, vs, ts)} }`;
  const list = (depth: number, vs: readonly string[], ts: Kept, many = 2 + r.below(3)): string => {
    const out: string[] = [], mine = [...ts];
    for (let k = 0; k < many; k++) if (r.below(5) < 2) { const t = `t${names++}`, e = r.pick(vs); out.push(`const ${t}${pick("", "", ": boolean")} = ${pick("", "!!")}(${test(e, vs, mine)});`); mine.push({ t, e }, { t, e }); } else out.push(one(depth, vs, mine));
    return out.join(" ");
  };
  const ask = (vs: readonly string[], ts: Kept): string => {
    const e = r.pick(r.below(4) && ts.length ? ts : vs.map((e) => ({ e }))).e, t = test(e, vs, ts);
    return pick(() => `if (${t}) ${site(e)}`, () => `if (${t}) ${site(e)}`, () => `if (!(${t})) c(); else ${site(e)}`, () => site(`(${t} ? ${e} : a())`), () => `if (!(${t})) return; ${site(e)}`, () => `${t} && fs.push((): void => {\n${site(e)}\n});`, () => `fs.push((): void => { if (${t}) {\n${site(e)}\n} });`);
  };
  const one = (depth: number, vs: readonly string[], ts: Kept): string => {
    if (depth > 2 || r.below(5) < 3) return pick(() => ask(vs, ts), () => ask(vs, ts), () => ask(vs, ts), () => ask(vs, ts), () => ask(vs, ts), () => ask(vs, ts), () => `${h}.x = ${value(vs)};`, () => `if (c()) ${h}.x = ${value(vs)};`, () => `${h}.d.x = ${value(vs)};`, () => `${h}.d = ${pick("{ x: v() }", "{ x: a() }", "l")};`, () => `l.x = ${value(vs)};`, () => `y = ${value(vs)};`, "f();", "f();", `delete ${h}.x;`, "c();");
    const u = `u${names++}`, more = [...vs, u, u], t = (): string => test(r.pick(vs), vs, ts);
    return pick(() => `if (${t()}) ${block(depth, vs, ts)}`, () => `if (${t()}) ${block(depth, vs, ts)} else ${block(depth, vs, ts)}`, () => `for (${pick("const", "let", "var")} ${u} of [v(), a(), v()]) ${block(depth, more, ts)}`,
      () => `for (const e of [1, 2]) { ${pick("const", "let", "var")} ${u}: any = ${value(vs)}; ${list(depth + 1, more, ts)} }`, () => `for (let k = 0; k < 2; k++) ${block(depth, vs, ts)}`, () => `fs.push((): void => ${block(depth, vs, ts)});`, () => `{ const g = (${u}: any): void => ${block(depth, more, ts)}; g(${value(vs)}); g(v()); }`,
      () => `{ const { x: ${u} } = ${h}; ${list(depth + 1, more, ts)} }`, () => `while (${t()}) { if (c()) break; ${list(depth + 1, vs, ts)} }`, () => `try ${block(depth, vs, ts)} finally ${block(depth, vs, ts)}`);
  };
  return `function ${name}(p: any, q: any): void { "use strict"; const fs: any[] = [], z: any = v(), l: any = { x: v() }, ${h}: any = { x: v(), d: c() ? l : { x: v() } }, isA = (e: any): boolean => e instanceof A, f = (): void => { ${pick("", "", `${h}.x = v();`, `${h}.d.x = v();`, "y = v();")} }; let y: any = q; ${list(0, ["p", "p", "q", "z", `${h}.x`, `${h}.x`, `${h}.d.x`, `${h}.d.x`, "y"], [], 3 + r.below(3))} for (let k = 0; k < 9 && fs.length; k++) for (const g of fs.splice(0)) g(); }\n${name}(v(), v());`;
}
/** One in which an array's method gives what a function has said yes to: one that is written there, or by its name, and asks others. */
function ofChosen(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), g = (): string => `g${r.below(3)}${name}`;
  const test = (x: string, deep = 0): string => {
    const one = pick(`${x} instanceof A`, `${x} instanceof A`, `${x} instanceof A`, `!(${x} instanceof A)`, `${x} !== undefined`, `${x} != null`, `${x} === null`, `${x}?.kind === "a"`, `${x}?.kind !== "b"`, x, `!${x}`, `"one" in Object(${x})`, `${g()}(${x})`, `!${g()}(${x})`, `${g()}(y)`, `y instanceof A`, "c()", "true", "false", `(${x} = ${pick("a()", "v()")}) instanceof A`);
    return deep > 1 || r.below(3) ? one : pick(() => `${test(x, deep + 1)} && ${test(x, deep + 1)}`, () => `(${test(x, deep + 1)} || ${test(x, deep + 1)})`, () => `!(${test(x, deep + 1)})`, () => `(${test(x, deep + 1)} ? ${pick(() => test(x, deep + 1), "false", "true")} : ${pick(() => test(x, deep + 1), "false", "true")})`);
  };
  const body = (x: string): string => pick(() => `(${test(x)})`, () => `(${test(x)})`, () => `(${test(x)})`, () => `{ ${pick("", () => `const z = ${test(x)}; if (z) return ${test(x)};`, () => `if (${test(x)}) return ${pick("true", "false", "", () => test(x))};`, () => `if (${test(x)}) { return ${test(x)}; } else if (${test(x)}) return ${test(x)};`, () => `switch (${x}?.kind) { case "a": ${pick(`return ${test(x)};`, "", "break;")} case "b": return ${test(x)}; ${pick("", `default: return ${test(x)};`)} }`, () => `${x} = ${pick("a()", "v()")};`, () => `for (const z of [1]) if (${test(x)}) return ${test(x)};`)} ${pick("", () => `return ${test(x)};`, () => `return ${test(x)};`, () => `return ${test(x)};`)} }`);
  const made = (): string => pick(() => `(x: any): any => ${body("x")}`, () => `(x: any): any => ${body("x")}`, () => `(x: any, y: any): any => ${body("x")}`, () => `(y: any, x: any): any => ${body(pick("x", "y"))}`, () => `(x: any = a()): any => ${body("x")}`, () => `(...x: any): any => ${body("x")}`, () => `function (x: any): any { return ${test("x")}; }`, () => `async (x: any): Promise<any> => ${test("x")}`);
  const by = (): string => pick(made, made, g, g, "Boolean", "isA"), xs = (): string => pick("xs", "xs", "ys", "xs.concat(ys)", () => `xs.filter(${by()})`);
  const one = (): string => pick(() => `for (const z of ${xs()}.filter(${by()})) ${site("z")}`, () => `for (const z of ${xs()}.filter(${by()})) ${site("z")}`, () => `${xs()}.filter(${by()}).forEach((z: any): void => {\n${site("z")}\n});`, () => `{ const z = ${xs()}.${pick("find", "findLast")}(${by()}); if (z !== undefined) ${site("z")} }`, () => `xs.push(${pick("a()", "v()")});`, () => `if (${test("y")}) return;`, () => `y = ${pick("v()", "a()")};`);
  return `function ${name}(p: any, q: any): void { "use strict"; const xs: any[] = [p, v(), v(), a()], ys: any[] = [q, a(), a()], isA = (e: any): boolean => e instanceof A; let y: any = q;
const g0${name} = (x: any): any => ${`(${pick("isA(x)", "x instanceof A", "x !== undefined", "x")})`}, g1${name} = (x: any): any => ${body("x").replaceAll(/g[12]f/g, "g0f")}; function g2${name}(x: any): any { return ${test("x").replaceAll(/g2f/g, "g1f")}; }
${Array.from({ length: 4 + r.below(3) }, one).join(" ")} }\n${name}(v(), v());`;
}
/** Values that are a truth value or a text, asked which of the two they are, and which truth value: `x === true`, `!x`, `x && y`, `case false:`. What is left is a text. */
function ofTruths(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), it = (): string => pick("x", "x", "y", "o.t", "k"), b = (): string => pick("true", "false");
  const test = (x: string, deep = 0): string => {
    const one = pick(...[true, false].flatMap((w) => [`${x} === ${w}`, `${x} !== ${w}`, `${x} !== ${w}`, `${w} !== ${x}`]), x, `!${x}`, `!!${x}`, () => `${x} == ${b()}`, () => `${x} != ${b()}`, `typeof ${x} === "string"`, `typeof ${x} !== "boolean"`,
      () => `${x} === ${it()}`, () => `${x} !== ${it()}`, `${x} !== ""`, `${x} === "s"`, () => `is${name}(${x})`);
    return deep > 1 || r.below(3) > 1 ? one : pick(() => `${test(x, deep + 1)} && ${test(x, deep + 1)}`, () => `${test(x, deep + 1)} && ${test(x, deep + 1)}`, () => `(${test(x, deep + 1)} || ${test(x, deep + 1)})`, () => `!(${test(x, deep + 1)})`);
  };
  const value = (): string => pick("t()", "t()", "c()", '"s"', '""', b, () => test(it()), () => `(${test(it())}) && ${it()}`, () => `(${test(it())}) || ${it()}`, () => `${it()} && ${it()}`, () => `${it()} || ${it()}`, () => `!${it()}`, () => `(${test(it())}) ? ${it()} : ${it()}`);
  const list = (deep: number): string => Array.from({ length: 1 + r.below(3) }, () => one(deep)).join(" ");
  const one = (deep = 0): string => pick(() => `${pick("x", "y", "o.t")} = ${value()};`, ...(deep > 2 ? [] : [
    ...Array.from({ length: 3 }, () => (): string => { const x = it(); return `if (${test(x)}) ${site(x)}`; }), ...Array.from({ length: 2 }, () => (): string => `{ const z = ${value()}; if (${test("z")}) ${site("z")} }`),
    () => { const x = it(); return `if (${test(x)}) { ${list(deep + 1)} ${pick("", "return;")} } ${pick("", () => `else { ${list(deep + 1)} }`)}\n${site(x)}`; }, () => `for (let i = 0; i < 2 && ${test(it())}; i++) { ${list(deep + 1)} }`,
    () => { const x = it(); return `switch (${x}) { case ${b()}: ${pick("", "break;", () => list(deep + 1))} case ${pick(b, '"s"')}: ${pick("break;", () => list(deep + 1))} ${pick("", "break;", "return;")} default: ${site(x)} }`; },
    () => { const x = it(), end = (): string => pick("break;", "break;", "", "return;"); return `switch (${b()}) { case ${test(x)}: ${site(x)} ${end()} case ${pick(() => test(x), x)}: ${site(x)} ${end()} ${pick("", () => `case ${test(x)}: x = ${value()}; ${end()}`)} ${pick("", () => `default: ${site(x)}`)} }`; },
    () => { const x = it(); return `if ((${test(x)}) ${pick("===", "!==")} ${b()}) ${site(x)}`; },
    () => { const x = it(), w = pick("const", "const", "let"); return `{ ${w} ok = ${test(x)}; ${w === "let" && !r.below(2) ? "ok = c();" : ""} if (ok) ${site(x)} }`; }, () => { const x = it(); return `for (const z of [${value()}, ${x}].filter((z: any) => ${test("z")})) ${site("z")}`; }]));
  return `function ${name}(p: any, q: any): void { "use strict"; const t = (): any => (c() ? c() : c() ? "s" : ""), is${name} = (e: any): any => ${pick("e === true || e === false", "e !== false", "!e", 'typeof e === "boolean"')}, k: any = ${pick("t()", "c()", b)}; let x: any = t(), y: any = ${pick("t()", "c()", '"s"')}; const o: any = { t: ${pick("t()", "c()", "y")} };
${Array.from({ length: 3 + r.below(4) }, () => one()).join(" ")} }\n${name}(v(), v());`;
}
/** Objects and tuples whose first part says what the second is, or does not, taken apart by patterns: `const { k, v: x } = o; if (k === "a") x`. */
function ofTaken(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), tuple = !r.below(3), key = (): string => pick('"a"', '"a"', '"b"', "1", "0", "true", "false", "undefined", "null"), good = pick('"a"', '"a"', "1", "true", "undefined", "0");
  const one = (): string => { const k = key(), v = (): string => (k === good || r.below(6) === 0 ? pick("a()", "a()", "a()", "v()") : pick("v()", "v()", "null", "a()")); return tuple ? `[${k}, ${v()}, ${v()}]` : `{ k: ${k}, v: ${v()}, w: ${v()} }`; };
  const U = `U${name}`, u = tuple ? `[${good}, any, any] | [any, any, any] | []` : `{ k: ${good}; v: any; w: any } | { k: any; v: any; w: any }`, from = (): string => pick("make()", "make()", "make()", "o", () => one());
  const pattern = (): string => { const x = pick("x", "x", "x", "x = a()"), k = pick("k", "k", "k", "k", 'k = "a"'); return tuple ? pick(`[${k}, ${x}, y]`, `[${k}, ${x}, y]`, `[${k}, ${x}, ...y]`) : pick(`{ k${k.slice(1)}, v: ${x}, w: y }`, `{ k${k.slice(1)}, v: ${x}, w: y }`, `{ v: ${x}, k${k.slice(1)}, w: y }`, `{ "v": ${x}, ["w"]: y, k${k.slice(1)} }`); };
  const test = (deep = 0): string => {
    const t = pick(`k === ${good}`, `k === ${good}`, `k === ${good}`, `k !== ${good}`, () => `k === ${key()}`, () => `k !== ${key()}`, "k", "!k", "k == null", "k !== undefined", 'typeof k === "string"', 'typeof k !== "number"', () => `is${name}(k)`, "x !== undefined", "x instanceof A", 'k > 0');
    return deep > 1 || r.below(4) ? t : pick(() => `${test(deep + 1)} && ${test(deep + 1)}`, () => `(${test(deep + 1)} || ${test(deep + 1)})`, () => `!(${test(deep + 1)})`);
  };
  const part = tuple ? "o[1]" : "o.v", changes = (): string => pick("", "", "", "", () => `${part} = ${pick("v()", "a()")};`, () => `${tuple ? "o[0]" : "o.k"} = ${key()};`, () => (tuple ? pick("o.reverse();", "o.shift();", "o[n()] = v();") : `o[c() ? "k" : "v"] = ${good};`));
  const it = (): string => pick("x", "x", "x", "y"), body = (): string => Array.from({ length: 1 + r.below(2) }, () => pick(() => { const x = it(); return `if (${test()}) ${site(x)}`; }, () => { const x = it(); return `if (${test()}) { ${changes()} ${site(x)} }`; }, () => `if (${test()}) return;\n${site(it())}`,
    () => `switch (k) { case ${good}: ${site(it())} ${pick("", "break;")} case ${key()}: ${site(it())} break; default: ${site(it())} }`, () => `{ const ok = ${test()}; ${changes()} if (ok) ${site(it())} }`, () => `const f = (): void => { if (${test()}) ${site("x")} }; ${changes()} f(); fs.push(f);`,
    () => `for (const z of [1, 2]) { if (${test()}) continue; ${site(it())} }`)).map((b) => `{ ${b} }`).join(" ");
  const way = (): string => pick(() => `{ const o: any = ${from()}; const ${pattern()} = o as ${U}; ${changes()} ${body()} }`, () => `{ const o: any = ${from()}; const ${pattern()} = o as ${U}; ${body()} }`, () => `{ const o: any = make(); let ${pattern()} = ${pick("o", "make()")} as ${U}; ${pick("", "x = v();", `k = ${good};`)} ${body()} }`,
    () => `for (const o of [make(), make()]) { var ${pattern()} = o as ${U}; ${body().replaceAll("return;", "continue;")} }`, () => `for (const ${pattern()} of [${from()}, make()] as ${U}[]) { const o: any = make(); ${body()} }`, () => `((${pattern()}: ${U}, o: any): void => { ${body()} })(${from()}, make());`);
  return `type ${U} = ${u};\nfunction ${name}(p: any, q: any): void { "use strict"; const fs: any[] = [], is${name} = (e: any): boolean => ${pick(`e === ${good}`, `e !== ${good}`, "!!e")}, make = (): any => (c() ? ${one()} : c() ? ${one()} : ${one()}); const o: any = make();
${Array.from({ length: 2 + r.below(2) }, () => `((): void => { ${way()} })();`).join("\n")} for (const f of fs) f(); }\n${name}(v(), v());`;
}
/** The text without those helpers of `name` that nothing in it calls: with --library they would be asked for whoever might, and what they store would be everywhere. */
function withoutLone(name: string, text: string): string {
  const lone = (k: string): boolean => text.split(k).length === 2;
  if (lone(`must${name}`)) text = text.replace(new RegExp(`^function must${name}\\(.*\n`, "m"), "");
  if (lone(`spoil${name}`)) text = text.replace(new RegExp(`^function spoil${name}\\(.*\n`, "m"), "");
  return lone(`is${name}`) ? text.replace(new RegExp(`, is${name} = [^;]*;`), ";") : text;
}
/** What `JSON.parse` gives out of one of a few texts, and what is asked of the parts of that, there or in functions that are handed it. (`handed`: and of what
 *  whoever calls the module hands over.) */
function ofParsed(r: Random, name: string, site: (e: string) => string, _from?: number, handed?: { type: string; gets: (x: string) => string }): string {
  const pick = picks(r), k = (): string => pick("a", "a", "b"), part = (deep = 0): string => pick('"s"', '"s"', '"t"', "1", "true", "null", "[]", '["s", 1]', '["s"]', ...(deep ? [] : [() => whole(1), () => whole(1), () => `[${whole(1)}, ${part(1)}]`]));
  const whole = (deep = 0): string => `{ ${["a", "b", "c"].flatMap((k) => (r.below(4) ? [`"${k}": ${k === "a" && !r.below(2) ? '"s"' : part(deep)}`] : [])).join(", ")} }`;
  const texts = Array.from({ length: 8 }, () => JSON.stringify(r.below(5) ? whole() : r.below(2) ? `[${whole(1)}, ${part(1)}]` : part()));
  // (`x`: that of which something is asked)
  const is = (x: string): string => pick(() => `typeof ${x} === "string"`, () => `typeof ${x} === "string"`, () => `typeof ${x} !== "string"`, () => `typeof ${x} === "${pick("number", "object", "undefined", "boolean")}"`, () => `${x} ${pick("===", "!==", "==", "!=")} ${pick("null", "undefined")}`,
    () => `${pick("", "!")}Array.isArray(${x})`, () => `${pick("", "!")}${x}`, () => `${x} === "s"`, () => `${x} ${pick("===", "!==")} ${pick('"s"', '"t"', "1", "true", "false")}`, () => `"${k()}" in Object(${x})`);
  const place = (v: string): string => pick(() => `${v}.${k()}`, () => `${v}.${k()}`, () => `${v}.${k()}`, () => `${v}["${k()}"]`, () => `${v}?.${k()}`, () => `${v}.${k()}.${k()}`, () => `${v}.${k()}?.${k()}`, v);
  const test = (v: string, deep = 0): string => (deep > 1 || r.below(3) ? is(place(v)) : pick(() => `${test(v, deep + 1)} && ${test(v, deep + 1)}`, () => `${test(v, deep + 1)} && ${test(v, deep + 1)}`, () => `(${test(v, deep + 1)} || ${test(v, deep + 1)})`, () => `!(${test(v, deep + 1)})`));
  const good = (v: string): string => pick("", () => `typeof ${v} === "object" && ${v} !== null && `, () => `!!${v} && `) + pick(...Array.from({ length: 4 }, () => (): string => `typeof ${v}.a === "string"`), () => `typeof ${v}.a === "string" && typeof ${v}.b === "${pick("string", "number", "object")}"`, () => `typeof ${v}.a?.a === "string"`, () => `"a" in ${v} && typeof ${v}.a === "string"`, () => test(v), () => `${v}.b === "${pick("s", "t")}" && typeof ${v}.a === "string"`,
    () => `(${v}.b === "s" ? typeof ${v}.a === "string" : ${v}.b === ${pick('"t"', "1", "true")} && typeof ${v}.a === "string")`);
  const change = (of: string): string => { const v = handed && r.below(2) ? pick("v", "w", "u") : of; return pick("", "", "", "", () => `${v}.${k()} = ${pick("1", '"t"', "null", `${v}.c`)};`, () => `delete ${v}.${k()};`, () => `spoil${name}(${v});`, () => `${v}.a.a = 1;`, () => (v === "v" || !handed ? `${v} = j();` : "")); };
  const asks = (v: string): string => pick(...Array.from({ length: 4 }, () => (): string => site(`${v}.a`)), () => site(place(v)), () => `{ const { a: z } = ${v}; ${pick("", () => `if (${is("z")})`)} ${site("z")} }`);
  const one = (v: string, deep = 0): string => pick(() => `if (${good(v)}) ${asks(v)}`, () => `if (is${name}(${v})) ${asks(v)}`, () => `if (is${name}(${v})) { ${change(v)} ${asks(v)} }`, () => `if (!is${name}(${v})) return; ${change(v)} ${asks(v)}`, () => `must${name}(${v}); ${change(v)} ${asks(v)}`,
    () => `try { must${name}(${v}); ${asks(v)} } catch { ${asks(v)} }`, () => `if (${test(v)}) { ${change(v)} ${asks(v)} } else ${asks(v)}`, () => `if (typeof ${v}?.a !== "string") return; ${change(v)} ${asks(v)}`, () => `switch (${v}.b) { case "s": if (typeof ${v}.a === "string") ${asks(v)} break; case ${pick('"t"', "1", "true")}: ${change(v)} ${asks(v)} ${pick("break;", "")} default: ${asks(v)} }`, () => { const x = place(v); return `if (${is(x)}) { ${change(v)} ${site(x)} }`; }, () => { const x = place(v); return `{ const z = ${x}; ${change(v)} if (${is("z")}) ${site("z")} }`; },
    ...(deep ? [] : [() => `for (const z of ${pick(v, `${v}.a`, `[${v}, j()]`)}) { ${pick("", "if (!z) continue;")} ${one("z", 1)} }`, () => `for (const z of (${pick(v, `${v}.a`)} as any[]).filter((e: any) => ${good("e")})) ${asks("z")}`, () => { const x = place(v); return `if (Array.isArray(${x})) for (const z of ${x}) if (is${name}(z)) ${asks("z")}`; }]));
  const must = pick(() => `if (${pick("!", "", "!")}(${good("e")})) throw 1;`, () => `if (typeof e !== "object" || e === null) throw 1; const o = e as Record<string, unknown>; ${pick("", "e.a = 1;", "delete e.b;")} if (typeof o.a !== "string") throw 2; ${pick("", "e.b = 1;")}`, () => `if (!is${name}(e)) throw 1; ${pick("", "e.a = e.b;", `spoil${name}(e);`)}`);
  return withoutLone(name, `${handed ? "export " : ""}function ${name}(p: ${handed?.type ?? "any"}, q: ${handed?.type ?? "any"}): void { "use strict"; const j = (): any => ${handed ? `(c() ? ${handed.gets("p")} : ${handed.gets("q")})` : `JSON.parse([${texts.join(", ")}][(Math.random() * ${texts.length}) | 0]!)`}, is${name} = (e: any): boolean => ${good("e")}; let v = ${handed ? handed.gets("p") : "j()"}; const w = ${handed ? handed.gets("q") : "v"}, u: any = ${handed ? "j()" : `JSON.parse(JSON.stringify(${pick("v", "j()", "[v, j()]")}))`};
function spoil${name}(e: any): void { ${pick("", "e.a = 1;", "delete e.a;", "if (c()) e.a = null;", 'e.b = "t";')} }
function must${name}(e: any): asserts e { ${must} }
${Array.from({ length: 3 + r.below(3) }, () => `try { ((): void => { ${one(pick("v", "v", "u", "w"))} })(); } catch { }`).join("\n")} }${handed ? "" : `\n${name}(v(), v());`}`);
}
/** What comes out of JSON with a tag under a name that no other function asks for: what the tag says is only so until something gives it another, and that something may have got hold of
 *  the object in many ways. (No text of JSON has a function in it. One that has the tag and a function has been given both.) */
function ofTagged(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), t = `t${name}`, w = `w${name}`, putting = r.below(2) === 0;
  const whole = (deep = 0): string => `{ ${[...(r.below(5) ? [`"${t}": ${pick('"a"', '"a"', '"b"', '"b"', "1", "null")}`] : []), ...(r.below(5) ? [`"${w}": ${pick('"s"', '"s"', "1", "null", "[]")}`] : []), ...(deep ? [] : [`"d": ${whole(1)}`, `"l": [${whole(1)}, ${whole(1)}]`])].join(", ")} }`;
  const texts = Array.from({ length: 6 }, () => JSON.stringify(r.below(9) ? whole() : pick("1", "null", "[]", () => `[${whole(1)}]`)));
  const good = (e: string): string => pick(() => `(${e}.${t} !== "a" || typeof ${e}.${w} === "string")`, () => `(${e}.${t} === "a" ? typeof ${e}.${w} === "string" : true)`, () => `((${e}.${t} === "a" && typeof ${e}.${w} === "string") || ${e}.${t} === "b")`, () => `!(${e}.${t} === "a" && typeof ${e}.${w} !== "string")`);
  const some = (e: string): string => `typeof ${e} === "object" && ${e} !== null && !Array.isArray(${e})`, it = (): string => pick("x", "x", "x", "x", "y", "u", "kept[0]", "x.d", "x.l[0]", "y.d");
  // (the tag that it may be given is the one, another, or one that nobody knows)
  const given = (): string => pick('"a"', '"a"', '"a"', '"b"', "1", () => `(c() ? "a" : "b")`, () => `kept[0]?.${t}`, '["a"][n()]'), put = (e: string): string => pick(() => `${e}.${t} = ${given()};`, () => `${e}.${t} = ${given()};`, () => `${e}["${t}"] = ${given()};`, () => `for (const k of ["${t}"]) ${e}[k] = ${given()};`, () => `${e}[c() ? "d" : "${t}"] = ${given()};`, () => `Object.assign(${e}, { ${t}: ${given()} });`,
    () => `Object.defineProperty(${e}, "${t}", { value: ${given()}, writable: true, configurable: true, enumerable: true });`, () => `Object.defineProperty(${e}, "${t}", { get: () => ${given()}, configurable: true });`, () => `set${name}(${e});`, () => `set${name}(${e});`, () => `((): void => { set${name}(${e}); })();`, () => `[${e}].forEach(set${name});`);
  const both = (e: string): string => `if (${some(e)} && ${e}.${t} !== "a") { ${pick(() => `${put(e)} ${e}.${w} = a;`, () => `${e}.${w} = a; ${put(e)}`)} ${pick("", "", () => `kept.${pick("push", "unshift")}(${e});`)} }`;
  const between = (): string => pick("", "", "", "", "", () => put(it()), () => put(it()), () => both(it()), () => both(it()), () => `kept.push(${it()});`, () => `kept.unshift(${it()});`, () => `u = ${it()};`, () => `{ const o = { x }; ${r.below(2) ? put("o.x") : both("o.x")} }`, () => `x.${w} = ${pick("1", '"s"')};`, () => `delete x.${pick(t, w)};`, "void kept.length;", "JSON.stringify(kept);");
  const asks = (e: string): string => { const one = `${e}.${w}`, fn = `typeof ${one} === "function"`; return pick(() => `if (${e}.${t} === "a") ${site(one)}`, () => `if (${e}?.${t} === "a" && ${fn}) ${site(one)}`, () => `if (${e}.${t} === "a" && ${fn}) ${site(one)}`, () => `if (${fn} && ${e}.${t} === "a") ${site(one)}`, () => `switch (${e}.${t}) { case "a": ${pick("", () => `if (${fn})`)} ${site(one)} }`, () => `{ const { ${t}: k, ${w}: z } = ${e}; if (k === "a"${pick("", ' && typeof z === "function"')}) ${site("z")} }`, () => `if (tag${name}(${e}.${t})${pick("", ` && ${fn}`)}) ${site(one)}`,
    ...(putting ? [() => `if (${pick("", `${e}.${t} !== "a" && `)}puts${name}(${e})${pick("", "", ` && ${fn}`)}) ${site(one)}`] : [])); };
  const body = (e: string): string => pick(() => `if (!is${name}(${e})) return; ${between()} ${asks(e)}`, () => `if (is${name}(${e})) { ${between()} ${asks(e)} }`, () => `if (is${name}(${e})) { ${between()} ${between()} ${asks(e)} }`, () => `if (!(${some(e)}) || !${good(e)}) return; ${between()} ${asks(e)}`, () => `if (!(${some(e)})) return; ${asks(e)}`, () => `if (${some(e)}) { ${between()} ${asks(e)} }`, () => `${between()} if (!is${name}(${e})) return; ${asks(e)}`, () => `if (!(${some(e)})) return; for (let i = 0; i < 2; i++) { ${asks(e)} ${between()} }`);
  const from = (): string => pick("j()", "j()", "j()", "j()", "(j() ?? {})", "(j() || {})", "kept[0]", "(c() ? j() : kept[0])", "(j() ?? kept[0])"), own = (): string => pick("j()", "j()", "j()", "kept[0]", "kept.pop()");
  const way = (): string => pick(() => `const x: any = ${from()}; ${body("x")}`, () => `const x: any = ${from()}; ${body("x")}`, () => `let x: any = ${from()}; ${pick("", "", () => `x = ${from()};`)} ${body("x")}`, () => `const x: any = ${from()}.d; ${body("x")}`, () => `const { d: x${pick("", "", " = kept[0]")} } = ${from()}; ${body("x")}`, () => `const { l: [x] } = ${from()}; ${body("x")}`,
    () => `const y0 = ${from()}, x: any = y0.l[${pick("0", "n()")}]; ${pick("", () => both("y0.l[0]"), "y0.l[0] = kept[0];")} ${body("x")}`, () => `const y0 = ${from()}; ${pick("", () => both("y0.d"), "y0.d = kept[0];")} const { d: x } = y0; ${body("x")}`, () => `for (const x of ${from()}.l) { ${body("x").replaceAll("return;", "continue;")} }`,
    () => `for (const x of (${from()}.l as any[]).filter(is${name})) { ${between()} ${asks("x")} }`, () => `const x: any = (${from()}.l as any[]).find((e) => is${name}(e)); ${between()} ${asks("x")}`, () => `const g = (x: any): void => { ${body("x")} }; g(${own()}); ${pick("", () => `g(${own()});`, () => `[${own()}].forEach(g);`)}`, () => `function g(x: any${pick("", "", " = kept[0]")}): void { ${body("x")} } g(${own()}); ${pick("", () => `g(${own()});`, () => `g.call(null, ${own()});`, "(g as any)();")}`);
  return `function ${name}(p: any, q: any): void { "use strict"; const s = (): string => [${texts.join(", ")}][(Math.random() * ${texts.length}) | 0]!, j = (): any => JSON.parse(s()), kept: any[] = [${pick("", "j()", "j(), j()")}], y: any = ${pick("j()", "j()", "kept[0]")}; let u: any = ${pick("j()", "y")};
function is${name}(e: any): boolean { return ${some("e")} && ${good("e")}; }
function tag${name}(e: unknown): boolean { return ${pick('e === "a"', 'typeof e === "string" && e === "a"')}; }
${!putting ? "" : `function puts${name}(e: any): boolean { ${pick(() => `${put("e")} return e.${t} === "a";`, () => `set${name}(e); return e.${t} === "a";`, () => `return (e.${t} = ${given()}) !== 1 && e.${t} === "a";`, () => `if (e.${t} === "a") return true; ${put("e")} return e.${t} === "a";`)} }\n`}function set${name}(e: any): void { ${pick(() => `e.${t} = ${given()};`, () => `e.${t} = ${given()};`, () => `if (c()) e.${t} = ${given()};`)} }
${pick("", () => `try { const x: any = j(); ${both("x")} } catch { }`, () => `try { const x: any = j(); ${both("x")} } catch { }`)}
${Array.from({ length: 2 + r.below(3) }, () => `try { ((): void => { ${r.below(3) ? way().replaceAll("j()", "JSON.parse(s())") : way()} })(); } catch { }`).join("\n")} }\n${name}(v(), v());`;
}
/** What comes out of JSON with lists in it, of whose elements something is asked by `every`: what that says holds until something is put into the list, or another list in its place. */
function ofListed(r: Random, name: string, site: (e: string) => string, seed: number): string {
  const pick = picks(r), plain = r.below(3) > 0, el = (): string => (plain ? pick('"s"', '"s"', '"s"', '"t"', "1", "null") : pick('{ "a": "s" }', '{ "a": "s" }', '{ "a": 1 }', "{ }", '["s"]', "null"));
  const list = (): string => { const all = pick('"s"', '"t"', el), one = plain ? all : pick('{ "a": "s" }', el); return `[${Array.from({ length: r.below(4) }, () => (r.below(3) ? one : el())).join(", ")}]`; };
  const whole = (deep = 0): string => `{ ${["l", "l", "m"].map((k) => `"${k}": ${r.below(6) ? list() : pick('"s"', "1", "null", el)}`).join(", ")}${deep || r.below(4) ? "" : `, "d": ${whole(1)}`} }`;
  const texts = Array.from({ length: 8 }, () => JSON.stringify(pick(whole, whole, whole, list, list, () => `[${list()}, ${list()}]`, el))), given = (): string => (plain ? pick('"t"', "1", "null", "j()") : pick('{ a: "t" }', "{ a: 1 }", "null", "j()", "kept[0]"));
  const good = (e: string): string => (plain ? pick(`typeof ${e} === "string"`, `typeof ${e} === "string"`, `typeof ${e} === "string"`, `(${e} === "s" || ${e} === "t")`) : pick(`typeof ${e} === "object" && ${e} !== null && typeof ${e}.a === "string"`, `typeof ${e} === "object" && ${e} !== null && typeof ${e}.a === "string"`, `typeof ${e}?.a === "string"`));
  const put = (x: string, v: string): string => pick(() => `${x}.push(${given()});`, () => `${x}[0] = ${given()};`, () => `${x}[n()] = ${given()};`, () => `${x}.unshift(${given()});`, () => `${x}.splice(0, 1, ${given()});`, () => `${x}.fill(${given()});`, () => `${v}.l = ${pick("[1]", `${v}.m`, "j()", "kept")};`, () => `Object.assign(${v}, { l: [${given()}] });`,
    () => `spoil${name}(${pick(x, v)});`, () => `${x}.length = 0;`, () => `${x}.reverse();`, () => `kept.push(${pick(x, v)});`, () => `delete ${v}.l;`, ...(plain ? [] : [() => `${x}[0].a = ${pick("1", '"t"')};`, () => `for (const e of ${x}) if (c()) e.a = 1;`, () => `delete ${x}[0].a;`]));
  const each = (): string => pick("(e: any) => " + good("e"), "(e: any) => " + good("e"), "(e: any): boolean => " + good("e"), `is${name}`, `is${name}`, () => `(e: any, i: number) => ${pick("i > 0 || ", "", "i >= 0 && ")}${good("e")}`, () => `(e: any) => { ${pick("", "kept.push(e);", "spoil(e);", () => put("kept", "y"))} return ${good("e")}; }`, () => `(e: any) => c() && ${good("e")}`, () => `(e: any) => c() || ${good("e")}`, seed === 1 ? "(e: any) => Boolean(e)" : "Boolean").replaceAll("spoil(", `spoil${name}(`);
  const all = (x: string): string => pick(() => `Array.isArray(${x}) && ${x}.every(${each()})`, () => `Array.isArray(${x}) && ${x}.every(${each()})`, () => `Array.isArray(${x}) && ${x}.every(${each()})`, () => `all${name}(${x})`, () => `${x}.every(${each()})`), own = plain ? "z" : "z.a";
  const asks = (x: string): string => pick(() => `for (const z of ${x}) ${site(own)}`, () => `for (const z of ${x}) ${site(own)}`, () => `${x}.forEach((z: any) => { ${site(own)} });`, () => `if (${x}.length > 0) ${site(`${x}[0]${plain ? "" : ".a"}`)}`, () => `{ const z = ${x}[0]; if (z !== undefined) ${site(own)} }`, () => `for (const z of [...${x}, ...${x}.slice(1)]) ${site(own)}`, () => `{ const [z] = ${x}; if (z) ${site(own)} }`, () => `for (const z of ${pick("kept", "kept[0]", `${x}.filter(${each()})`)}) ${site(own)}`);
  const between = (x: string, v: string): string => pick("", "", "", "", () => put(x, v), () => put(x, v), () => put(pick("kept", "y.l"), pick("y", v)), "void kept.length;", () => `JSON.stringify(${v});`);
  const body = (v: string): string => { const x = pick(`${v}.l`, `${v}.l`, `${v}.l`, v, `${v}.d.l`, `${v}[0]`), some = pick("", "", () => `typeof ${v} === "object" && ${v} !== null && `, () => `!!${v} && `); return pick(() => `if (${some}${all(x)}) { ${between(x, v)} ${asks(x)} }`, () => `if (${some}${all(x)}) { ${between(x, v)} ${asks(x)} }`, () => `if (!(${some}${all(x)})) return; ${between(x, v)} ${asks(x)}`,
    () => `if (!Array.isArray(${x}) || !${x}.every(${each()})) return; ${between(x, v)} ${asks(x)}`, () => `${between(x, v)} if (${some}${all(x)}) ${asks(x)}`, () => `const ok = ${some}${all(x)}; ${between(x, v)} if (ok) ${asks(x)}`, () => `if (${some}${all(x)}) { const g = (): void => { ${asks(x)} }; ${between(x, v)} g(); }`, () => `for (let i = 0; i < 2; i++) { if (${some}${all(x)}) { ${asks(x)} } ${between(x, v)} }`,
    () => `if (${some}${all(x)}) { ${between(x, v)} ${asks(x)} } else ${asks(x)}`, () => `const { l: k } = ${v}; if (${all("k")}) { ${between("k", v)} ${asks(pick("k", `${v}.l`))} }`); };
  const from = (): string => pick("j()", "j()", "j()", "j()", "y", "kept[0]", "(j() ?? {})"), way = (): string => pick(() => `const x: any = ${from()}; ${body("x")}`, () => `const x: any = ${from()}; ${body("x")}`, () => `let x: any = ${from()}; ${pick("", () => `x = ${from()};`)} ${body("x")}`, () => `for (const x of ${pick("j()", `${from()}.l`, "[j(), j()]")}) { ${body("x").replaceAll("return;", "continue;")} }`, () => `const g = (x: any): void => { ${body("x")} }; g(${from()}); g(${from()});`);
  return `function ${name}(p: any, q: any): void { "use strict"; const s = (): string => [${texts.join(", ")}][(Math.random() * ${texts.length}) | 0]!, j = (): any => JSON.parse(s()), kept: any[] = [${pick("", "j()", "j(), j()")}], y: any = ${pick("j()", "j()", "kept[0]")};
function is${name}(e: any): boolean { return ${good("e")}; }
function all${name}(x: any): boolean { ${pick("", "", () => put("x", "y"))} return Array.isArray(x) && x.every(${each()}); }
function spoil${name}(e: any): void { ${pick("e.push(1);", "e[0] = 1;", "e.l = [1];", "if (c()) e.l.push(null);", "e.a = 1;")} }
${Array.from({ length: 2 + r.below(3) }, () => `try { ((): void => { ${r.below(3) ? way().replaceAll("j()", "JSON.parse(s())") : way()} })(); } catch { }`).join("\n")} }\n${name}(v(), v());`;
}
/** What a test has let through is copied into another place, which may be the same, or swapped with it; and what is gone through may change it whenever the next one is asked for. */
function ofCopied(r: Random, name: string, site: (e: string) => string): string {
  const pick = picks(r), at = (): string => pick("s.a", "s.a", "s.b", "o.a", "o.a", "o.b", "o[k]", "s[k]"), changed = (): string => pick("", "", () => `${at()} = v();`, () => `if (c()) ${at()} = undefined;`, () => `delete ${at()};`);
  const is = (x: string): string => pick(`isA(${x})`, `${x} instanceof A`, `${x}?.kind === "a"`, `isA(${x})`), test = (x: string): string => pick(() => is(x), () => is(x), () => `${is(x)} && ${is(at())}`, () => `c() && ${is(x)}`), what = (x: string): string => pick(x, x, x, at(), "v()", () => `(${is(x)} ? ${x} : a())`, () => `(${at()} = v(), ${x})`);
  const store = (x: string): string => { const t = at(), u = at(); return pick(() => `${t} = ${what(x)}; ${site(t)}`, () => `${t} = ${what(x)}; ${site(t)}`, () => `[${t}, ${u}] = [${what(x)}, ${what(at())}]; ${site(t)}`, () => `[${t}, ${u} = ${x}] = [${pick("v()", x)}] as any[]; ${site(u)}`, () => `({ x: ${t}, y: ${u} } = { x: ${what(x)}, y: ${what(x)} }); ${site(u)}`, () => `({ x: ${t}, y: ${u} = ${x} } = { x: ${what(x)} } as any); ${site(u)}`,
    () => `${t} ??= ${what(x)}; ${site(t)}`, () => `${t} = ${u} = ${what(x)}; ${site(t)}`, () => `[[${t}], ${u}] = [[${what(at())}], ${what(x)}]; ${site(u)}`, () => `{ const [z = (${t} = v(), a()), w] = [undefined, ${what(x)}] as any[]; ${site("w")} }`, () => `g(${t} = v(), ${x}); ${site(x)}`, () => `${t} = v(); ${site(x)}`); };
  const over = (): string => pick("const e of it", "const e of it", "const e of it", "const e of [1, 2]", () => `const { z = (${at()} = v()) } of [{}, {}] as any[]`, () => `${at()} of [${at()}, v()]`, () => `let i = 0; i < 2; ${pick("i++", () => `i++, ${at()} = v()`)}`);
  const one = (x: string, deep: number): string => pick(() => site(x), () => site(x), () => store(x), () => store(x), () => store(x), () => `if (c()) { ${store(x)} }`, ...(deep > 2 ? [] : [() => `if (${test(x)}) { ${list(x, deep + 1)} }`, () => `for (${over()}) { ${list(x, deep + 1)} }`, () => `for (${over()}) { ${list(x, deep + 1)} ${pick("break;", "if (c()) continue;", "if (c()) return;")} ${site(x)} }`, () => `for (${over()}) { if (!(${test(x)})) ${pick("continue;", "break;", "return;")} ${list(x, deep + 1)} }`]));
  const list = (x: string, deep = 0): string => Array.from({ length: 1 + r.below(3) }, () => one(x, deep)).join(" ");
  return `function ${name}(p: any, q: any): void { "use strict"; const k: string = c() ? "a" : "b", s: any = { a: p, b: ${pick("q", "p", "a()")} }, o: any = ${pick("s", () => `{ a: ${pick("q", "a()")}, b: v() }`, "c() ? s : { a: q, b: p }")}, isA = (e: any): e is A => e instanceof A, g = (_: unknown, e: any): void => { };
const it = { [Symbol.iterator]() { let m = 0; return { next() { ${changed()} return { done: m++ > 1, value: m }; }${pick("", () => `, return() { ${changed()} return { done: true, value: 0 }; }`)} }; } };
${Array.from({ length: 1 + r.below(3) }, () => { const x = at(); return pick(() => `if (${test(x)}) { ${list(x)} }`, () => `for (${over()}) { if (${test(x)}) { ${list(x)} } }`, () => `for (${over()}) { if (!(${test(x)})) ${pick("continue;", "break;")} ${list(x)} }`); }).join("\n")} }\n${name}(v(), v());`;
}
/** Something that a caller may hand over as `unknown`. */
function thing(r: Random, deep = 0): unknown {
  const pick = <T>(...xs: T[]): T => xs[r.below(xs.length)]!, some = (): unknown => pick<() => unknown>(() => "s", () => "s", () => "s", () => "t", () => 1, () => true, () => null, () => undefined, () => 2n, () => Symbol.iterator, () => () => 1, () => ["s"], () => ["s", 1], () => new Date(0), () => (deep > 2 ? {} : thing(r, deep + 1)))();
  if (!r.below(6)) return some();
  const o = pick<() => any>(() => ({}), () => ({}), () => ({}), () => ({}), () => ["s"], () => new Map(), () => new Error("no"), () => () => 1, () => new (class Theirs { })(), () => Object.create(null))();
  for (const k of ["a", "b", "c"]) if (r.below(5)) o[k] = some();
  return o;
}
/** How a module gets at it: the type of a parameter, what it does with that, and what is handed over so that this gives x. */
const HANDS: readonly { type: string; gets: (x: string) => string; of: (x: unknown, y: unknown) => unknown }[] = [
  { type: "any", gets: (x) => x, of: (x) => x },
  { type: "any[]", gets: (x) => `${x}[0]`, of: (x, y) => [x, y] },
  { type: "any[]", gets: (x) => `((): any => { for (const z of ${x}) if (c()) return z; return 1; })()`, of: (x, y) => [y, x] },
  { type: "any[]", gets: (x) => `(([, z]: any[]) => z)(${x})`, of: (x, y) => [y, x] },
  { type: "any[]", gets: (x) => `${x}.find((z: any) => z !== null)`, of: (x) => [x] },
  { type: "{ d: any }", gets: (x) => `${x}.d`, of: (d) => ({ d }) },
  { type: "{ d: any }", gets: (x) => `(({ d }: { d: any }) => d)(${x})`, of: (d) => ({ d }) },
  { type: "() => any", gets: (x) => `${x}()`, of: (x, y) => { let n = 0; return () => (n++ % 2 ? y : x); } },
  { type: "() => void", gets: (x) => `((): any => { try { ${x}(); } catch (z) { return z; } })()`, of: (x) => () => { throw x; } },
  { type: "(f: (z: any) => void) => void", gets: (x) => `((): any => { let got: any; ${x}((z) => { got = z; }); return got; })()`, of: (x) => (f: (z: unknown) => void) => { f(x); } },
  { type: "Map<string, any>", gets: (x) => `${x}.get("k")`, of: (x) => new Map([["k", x]]) },
  { type: "Record<string, any>", gets: (x) => `${x}["k"]`, of: (k) => ({ k }) },
  { type: "Set<any>", gets: (x) => `[...${x}][0]`, of: (x) => new Set([x]) },
];
/** How a module gives out what it has read, and what callers make of that before they hand it back: a text of JSON, or a part of what it says. */
const MAKES: readonly { text: string; of: (x: any, r: Random) => unknown }[] = [
  { text: "(t: string): any => JSON.parse(t)", of: (x) => x },
  { text: '(t: string): { a: string } => { const v = JSON.parse(t); if (typeof v?.a !== "string") throw 1; return v; }', of: (x, r) => { if (r.below(2)) x.a = r.below(2) ? "s" : "t"; return x; } },
  { text: "(t: string): { d: any } => ({ d: JSON.parse(t) })", of: (x) => x.d },
  { text: "(t: string): unknown[] => { const v: unknown = JSON.parse(t); return Array.isArray(v) ? v : [v]; }", of: (x, r) => x[r.below(x.length)] },
];
const json = (r: Random, deep = 0): unknown => {
  const some = (): unknown => [() => "s", () => "s", () => "t", () => 1, () => true, () => null, () => [], () => ["s", 1], () => json(r, deep + 1), () => [json(r, deep + 1), "s"]][r.below(deep > 1 ? 8 : 10)]!();
  return r.below(6) ? Object.fromEntries(["a", "b", "c", "d"].flatMap((k) => (r.below(4) ? [[k, some()]] : []))) : some();
};
/** What is wrong with the answers for modules that look into what they are handed as `any`, each called with such things, now and then with one of them twice, or with one that the module
 *  has made. (`back`: or has read out of a text of JSON.) */
export function wrongHanded(from = 1, many = 60, back = false): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, all = 0;
  for (let k = 0; k < many; k++) {
    let sites = 0;
    const how = HANDS[back ? r.below(3) ? 0 : r.below(HANDS.length) : k % HANDS.length]!, reads = MAKES[back ? r.below(MAKES.length) : 0]!;
    const text = `const c = (): boolean => Math.random() < 0.5;\nexport const make = ${back ? reads.text : '(): any => (c() ? { a: "s", b: 1 } : c() ? { a: 1 } : ["s"])'};\n${ofParsed(r, "f", (e) => `{ const q${sites++}: string = ${e}; }`, from, how)}`, { program, source } = load("handed.ts", text), result = checkSource(program, source, Infinity, { library: true });
    if (result.status === "cannot tell") { wrong.push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}\n${text}`); continue; }
    const says = new Map(result.goals.filter((g) => ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)).map((g) => [Number(g.place.name.slice(1)), g.verdict])), got = new Map<number, unknown>(), reached = new Set<number>();
    const js = ts.transpile(text.replaceAll("export ", ""), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "is($1, $2);");
    new Function("Math", "is", "run", `${js}\nrun(f, make);`)({ min: Math.min, random: () => r.next() }, (k: number, x: unknown) => { reached.add(k); if (typeof x !== "string") got.set(k, x); }, (f: (p: unknown, q: unknown) => void, make: (t?: string) => unknown) => {
      const read = (): unknown => { try { let x: any = reads.of(make(JSON.stringify(json(r))), r); while (typeof x === "object" && x !== null && !r.below(3)) x = Object.values(x)[0]; return x; } catch { return 1; } };
      const one = (): unknown => (back ? r.below(3) ? read() : thing(r) : r.below(5) ? thing(r) : make());
      for (let n = 0; n < 400; n++) { const p = one(), q = r.below(3) ? one() : p; try { f(how.of(p, q), how.of(q, one())); } catch { } }
    });
    for (const at of reached) if (says.get(at) === "unreached") wrong.push(`q${at} is said never to be reached:\n${text}`); else if (got.has(at)) { if (says.get(at) !== "open") wrong.push(`q${at} is ${says.get(at)}, and has got ${typeof got.get(at)}:\n${text}`); } else { all++; if (says.get(at) !== "open") proved++; }
  }
  const [least, most] = back ? BACK : HANDED;
  if (from === 1 && many === 60 && (proved !== least || all !== most)) wrong.push(`${proved} of ${all} are proved, not ${least} of ${most}`);
  return wrong;
}
/** What is wrong with the answers for modules that ask for the parts of what has come out of JSON, and hand that to whoever calls them by a type that lets these store into it, before
 *  they ask or behind that. */
export function wrongGiven(from = 1, many = 60): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, all = 0;
  for (let k = 0; k < many; k++) {
    const pick = picks(r), wholes = new Set<number>(), stores = r.below(3) > 0, theirs = pick("() => void", "() => void", "string", "string | number");
    let sites = 0;
    const text = (e: string): string => `{ const q${sites++}: string = ${e}; }`, whole = (e: string): string => { wholes.add(sites); return `{ const q${sites++}: W = ${e}; }`; };
    const part = (): string => pick('"s"', "null", "[]", ...Array.from({ length: 5 }, () => (): string => `{ "n": ${pick('"s"', '"s"', "1", "null")} }`)), json = (deep = 0): string => `{ "q": ${pick('"s"', "1")}, "c": ${part()}${deep ? "" : `, "d": ${json(1)}, "l": [${json(1)}, ${json(1)}]`} }`;
    const texts = Array.from({ length: 6 }, () => JSON.stringify(json()));
    const kind = (): string => pick('"string"', '"string"', '"function"'), ask = (e: string): string => pick(() => `typeof ${e}.c.n === ${kind()}`, () => `typeof ${e}?.c?.n === ${kind()}`, () => `typeof ${e}?.c?.n === ${kind()}`, () => `is(${e}, p)`, () => `isPart(${e}.c)`, () => `(typeof ${e}.c?.n === ${kind()} && typeof ${e}.q === "string")`);
    const put = (e: string): string => !stores ? "" : pick(() => `${e}.c = p;`, () => `${e}["c"] = p;`, () => `Object.assign(${e}, { c: p });`, () => `set(${e}, p);`, () => `[1].forEach(() => { ${e}.c = p; });`, () => `for (const k of ["c", "d"]) if (c()) ${e}[k] = p;`, () => `${e}.c.n = p.n;`);
    const it = (): string => pick("v", "v", "v", "v.d", "v.l[0]", "w"), hand = (): string => pick(() => `give(${it()});`, () => `give(${it()});`, () => `gives({ x: ${it()} });`, () => `kept = ${it()}; turn();`, "turn();", () => put(it()), () => put(it()), () => (stores ? `${pick("v", "w")}.d = { q: ${pick('"s"', "1")}, c: p };` : "")), between = (): string => pick("", "", "", hand);
    const then = (e: string): string => pick(() => text(`${e}.q`), () => text(`${e}.q`), () => whole(e), () => whole(e), () => text(`${e}.c.n`), () => `return ${whole(e)}`.replace("return {", "{"));
    const asks = (e: string): string => pick(() => `if (${ask(e)}) ${then(e)}`, () => `if (${ask(e)}) ${then(e)}`, () => `if (${ask(e)}) { ${between()} ${then(e)} }`, () => `if (!${ask(e)}) return; ${between()} ${then(e)}`, () => `const ok = ${ask(e)}; ${between()} if (ok) ${then(e)}`, () => `for (let i = 0; i < 2; i++) { if (${ask(e)}) ${then(e)} ${hand()} }`);
    const of = "JSON.parse(t)", way = (): string => pick(() => `const v: any = ${of}, w = v; ${between()} ${asks("v")}`, () => `const v: any = ${of}, w = v; ${between()} ${asks("v")}`, () => `const w: any = ${of}, v = w.d; ${between()} ${asks("v")}`, () => `const v: any = ${of}, w = v.d; ${between()} ${asks("v.d")}`,
      () => `const { d: v }: any = ${of}, w = v; ${between()} ${asks("v")}`, () => `const w: any = ${of}; for (const v of w.l) { ${between()} ${asks("v").replaceAll("return;", "continue;")} ${between()} }`, () => `const w: any = ${of}, v = w.l; ${pick("", "", "give(v[0]);", () => put("v[1]"))} for (const x of v.filter((e: any) => ${pick("", "", stores ? "(set(e, p), true) && " : "", stores ? "(e.c = p) && " : "", "(give(e), true) && ")}${ask("e")})) ${then("x")}`);
    let program_ = `const c = (): boolean => Math.random() < 0.5; type P = { n: ${theirs} }; type W = { c: { n: string } };
let kept: any; export const later = (p: P): void => { ${pick("", "if (kept) kept.c = p;")} void p; };
const set = (e: any, p: P): void => { ${pick("", "if (c()) ")}e.c = p; }, isPart = (e: any): boolean => typeof e?.n === ${kind()};
const is = (e: any, p: P): boolean => { ${pick("", "", "", () => put("e"))} ${pick("", () => `if (!e) return false;`)} void p; return typeof e.c?.n === ${kind()}; };
export function f(t: string, p: P, give: (x: { c: P }) => void, gives: (x: { x: { c: P } }) => void, turn: () => void): void { "use strict"; void [t, p, give, gives, turn, kept, set, is, isPart];
${Array.from({ length: 2 + r.below(2) }, () => `try { ((): void => { ${way()} })(); } catch { }`).join("\n")} }`;
    // (`withoutLone`)
    if (!/[^.\w]is\((?!e: )/.test(program_)) program_ = program_.replace(/^const is = .*\n/m, "").replace(", set, is, ", ", set, ");
    if (!/[^.\w]set\((?!e: )/.test(program_)) program_ = program_.replace(/^const set = .*?\}, isPart/m, "const isPart").replace(", set, is", ", is");
    const { program, source } = load("given.ts", program_), result = checkSource(program, source, Infinity, { library: true });
    if (result.status === "cannot tell") { wrong.push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}\n${program_}`); continue; }
    const says = new Map(result.goals.filter((g) => ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)).map((g) => [Number(g.place.name.slice(1)), g.verdict])), got = new Set<number>(), reached = new Set<number>();
    const js = ts.transpile(program_.replaceAll("export ", ""), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "seen($1, $2);");
    new Function("Math", "seen", "run", `${js}\nrun(f, later);`)({ random: () => r.next() }, (k: number, x: any) => { reached.add(k); if (typeof (wholes.has(k) ? x?.c?.n : x) !== "string") got.add(k); }, (f: (...xs: unknown[]) => void, later: (p: unknown) => void) => {
      const p = (): unknown => ({ n: theirs === "() => void" ? () => 1 : r.below(2) && theirs !== "string" ? 1 : "s" }), give = (x: any): void => { if (r.below(3) && x) x.c = p(); };
      for (let n = 0; n < 300; n++) f(JSON.parse(texts[r.below(texts.length)]!), p(), give, (x: any) => { if (r.below(2)) x.x = JSON.parse('{ "c": null }'); else give(x.x); }, () => { if (r.below(2)) later(p()); });
    });
    for (const at of reached) if (says.get(at) === "unreached") wrong.push(`q${at} is said never to be reached:\n${program_}`); else if (got.has(at)) { if (says.get(at) !== "open") wrong.push(`q${at} is ${says.get(at)}, and has got something else:\n${program_}`); } else { all++; if (says.get(at) !== "open") proved++; }
  }
  if (from === 1 && many === 60 && (proved !== GIVEN[0] || all !== GIVEN[1])) wrong.push(`${proved} of ${all} are proved, not ${GIVEN.join(" of ")}`);
  return wrong;
}
/** What is wrong with the answers for modules that list the names of what they are handed over, or of something of their own, keep that list in a variable, and read what stands under
 *  each of them, while they and whoever calls them delete something now and then, or put another thing in its place. */
export function wrongNames(from = 1, many = 60): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, all = 0;
  for (let k = 0; k < many; k++) {
    const pick = picks(r), of = (): string => pick("a", "a", "b", "h.d", "this.d", "this.d", "own"), word = (): string => pick('"x"', '"y"', "w()");
    let sites = 0;
    const act = (): string => pick("", "", "", "", "", "g();", () => `delete ${of()}[${word()}];`, () => `h.d = ${pick("a", "b")};`, () => `this.d = ${pick("a", "b")};`, () => `drop(${of()});`, "ks.sort();", "ks.reverse();", () => (r.below(3) ? "" : pick(`if (ks.length < 5) ks.push(${word()});`, `ks[0] = ${word()};`, `if (ks.length < 5) ks.sort().push(${word()});`, `more(ks);`, "ks.length = 3;")));
    const site = (e: string): string => `{ const q${sites++}: number = ${r.below(6) ? e : of()}[k]!; }`, body = (e: string): string => `{ ${act()} ${site(e)} ${act()} ${pick("", () => site(e))} `;
    const go = (e: string, deep = 0): string => pick(() => `for (const k of ks) ${body(e)}}`, () => `for (const k of ks) ${body(e)}}`, () => `ks.forEach((k) => ${body(e)}});`, () => `ks.forEach((k) => ${body(e)}});`, () => `ks.${pick("map", "some", "every", "filter")}((k) => ${body(e)}return c(); });`,
      () => `ks${pick(".slice()", ".filter((k) => c())", ".filter((k) => { g(); return c(); })")}.forEach((k) => ${body(e)}});`, () => `{ const ls = ks${pick(".slice()", ".filter((k) => c())", ".sort()")}; ${act()} for (const k of ls) ${body(e)}} }`, () => `ks.forEach((k, _, all) => { all.push(${word()}); if (all.length > 9) throw 1; }); for (const k of ks) ${body(e)}}`,
      () => `for (let i = 0; i < ks.length && i < 9; i++) { const k = ks[i]!; ${body(e)}} }`, () => `{ const k = ks${pick("[0]", ".find((k) => c())", ".at(-1)", ".find((k, i, all) => all[1] = \"z\")", ".slice().pop()")}; ${act()} if (k !== undefined) ${body(e)}} }`,
      ...(deep > 1 ? [] : [() => `for (let n = 0; n < 2; n++) { ${go(e, deep + 1)} ${act()} }`, () => `[1, 2].forEach(() => { ${act()} ${go(e, deep + 1)} });`, () => `{ const late = () => { ${go(e, deep + 1)} }; ${act()} late(); }`, () => `if (c()) { ${act()} } ${go(e, deep + 1)}`]));
    const way = (): string => { const e = of(); return `${act().replaceAll(/.*\bks\b.*/g, "")} ${pick("const", "const", "let")} ks = Object.keys(${e})${pick("", "", "", ".sort()", ".slice()", ".filter((k) => c())", () => `.filter((k, _, all) => all.length < 5 && all.push(${word()}) > 0)`)}; ${act()} ${go(e)} ${act()} ${pick("", () => go(e))}`; };
    const text = `const c = (): boolean => Math.random() < 0.5, w = (): string => (c() ? "x" : c() ? "y" : "z"); type D = { [k: string]: number }; const own: D = { x: 1, y: 2 };
const drop = (d: D): void => { ${pick("", 'delete d["x"];', 'if (c()) delete d["y"];')} void d; }, more = (ks: string[]): void => { ${pick("", 'if (ks.length < 5) ks.push("z");')} void ks; };
export class T { constructor(private d: D) { } f(a: D, b: D, h: { d: D }, g: () => void): void { "use strict"; void [a, b, h, g, w, drop, more, own];
${Array.from({ length: 2 + r.below(2) }, () => `try { ((): void => { ${way()} })(); } catch { }`).join("\n")} } }`;
    const { program, source } = load("names.ts", text), result = checkSource(program, source, Infinity, { library: true });
    if (result.status === "cannot tell") { wrong.push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}\n${text}`); continue; }
    const says = new Map(result.goals.filter((g) => ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)).map((g) => [Number(g.place.name.slice(1)), g.verdict])), got = new Set<number>(), reached = new Set<number>();
    const js = ts.transpile(text.replaceAll("export ", ""), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "seen($1, $2);");
    new Function("Math", "seen", "run", `${js}\nrun(T);`)({ random: () => r.next() }, (k: number, x: unknown) => { reached.add(k); if (typeof x !== "number") got.add(k); }, (T: new (d: object) => { f(...xs: unknown[]): void }) => {
      const some = (): any => (r.below(4) ? { x: 1, y: 2 } : { x: 1 });
      for (let n = 0; n < 300; n++) {
        const d = some(), a = r.below(5) ? some() : d, b = r.below(3) ? some() : a, h = { d: r.below(3) ? some() : a };
        new T(d).f(a, b, h, () => { if (r.below(3)) delete [a, b, d, h.d][r.below(4)][r.below(2) ? "x" : "y"]; else if (r.below(2)) h.d = some(); });
      }
    });
    for (const at of reached) if (says.get(at) === "unreached") wrong.push(`q${at} is said never to be reached:\n${text}`); else if (got.has(at)) { if (says.get(at) !== "open") wrong.push(`q${at} is ${says.get(at)}, and has got something else:\n${text}`); } else { all++; if (says.get(at) !== "open") proved++; }
  }
  if (from === 1 && many === 60 && (proved !== NAMES[0] || all !== NAMES[1])) wrong.push(`${proved} of ${all} are proved, not ${NAMES.join(" of ")}`);
  return wrong;
}
/** What is wrong with the answers for programs that look for something in a list, in a set, in a map or among the names and the values of an object, with guards and without, while
 *  these get something else now and then, or a method of their own. */
export function wrongFound(from = 1, many = 80): string[] {
  const r = new Random(from), wrong: string[] = [];
  let proved = 0, all = 0;
  for (let k = 0; k < many; k++) {
    const pick = picks(r), changes: Record<string, readonly string[]> = {
      list: ["(list as any).push(w());", "(list as any)[1] = w();", "(list as any).includes = () => c();", "(list as any).some = () => c();"], set: ["(set as any).add(w());", "(set as any).has = () => c();"], map: ["(map as any).set(w(), 1);", "(map as any).has = () => c();"],
      o: ["(o as any)[w()] = 1;", "(o as any).c = 1;", 'Object.defineProperty(o, "c", { value: 1, configurable: true });', "(o as any).hasOwnProperty = () => c();"], codes: ["(codes as any).x = w();", "(codes as any)[w()] = w();"], box: ["box.k = w();", "box.list = [w()];"], h: ["h.own = [w()];", "h.k = w();"],
    };
    const changed = Object.values(changes).flatMap((of) => (r.below(8) ? [] : [of[r.below(of.length)]!])), change = (): string => (changed.length ? changed[r.below(changed.length)]! : "");
    const index = (): string => pick("!== -1", "!== -1", ">= 0", "> -1", "=== 0", "< 2", "!== 0", ">= -1", "< 0", "=== -1");
    const test = (x: string, deep = 0): string => pick(`(list as readonly unknown[]).includes(${x})`, `list.some((n) => n === ${x})`, `list.some((n) => ${x} === n)`, `list.some((n) => n !== ${x})`, `(list as readonly unknown[]).indexOf(${x}) ${index()}`, `["a", "b"].includes(${x})`,
      `(set as ReadonlySet<unknown>).has(${x})`, `(map as ReadonlyMap<unknown, number>).has(${x})`, `Object.hasOwn(o, ${x})`, `o.hasOwnProperty(${x})`, `Object.prototype.hasOwnProperty.call(o, ${x})`, `Object.keys(o).includes(${x})`, `(Object.values(codes) as unknown[]).includes(${x})`,
      `Object.values(codes).some((n) => n === ${x})`, `(box.list as readonly unknown[]).includes(${x})`, `${x} === box.k`, `box.k === ${x}`, `h.is(${x})`, `h.same(${x})`, ...(deep ? [] : [`g0(${x})`, `g0(${x})`, `g1(${x})`, `g1(${x})`, `within(list, ${x})`, `within(box.list, ${x})`, `within(["a", "c"], ${x})`]));
    let sites = 0;
    const site = (x = "x"): string => `{ const q${sites++}: K = ${x}; }`, act = (): string => pick("", "", "", "", () => "x = w();", change);
    const whether = (): string => pick(() => test("x"), () => test("x"), () => test("x"), () => `${test("x")} && c()`, () => `c() && ${test("x")}`, () => `${test("x")} || ${test("x")}`, () => `typeof x === "string" && ${test("x")}`);
    const way = (): string => pick(() => `if (${whether()}) { ${act()}\n${site()}\n}`, () => `if (${whether()}) { ${act()}\n${site()}\n}`, () => `if (!(${whether()})) return;\n${act()}\n${site()}`, () => `if (!(${test("x")})) { ${site()}\n} else { ${act()}\n${site()}\n}`, () => `const y = ${test("x")} ? x : "a"; ${act()}\n${site("y")}`,
      () => `for (const k of list) if (k === x) { ${act()}\n${site()}\n}`, () => `while (${test("x")}) { ${site()}\n${act()}\nif (c()) break; }`, () => `const y = x; if (${test("y")}) { x = w();\n${site("y")}\n${site()}\n}`);
    const text = `type K = "a" | "b"; const c = (): boolean => Math.random() < 0.5, w = (): any => (c() ? "a" : c() ? "c" : c() ? NaN : c() ? 1 : c() ? "b" : "toString");
const list: readonly K[] = ["a", "b"], set: ReadonlySet<K> = new Set<K>(["a", "b"]), map: ReadonlyMap<K, number> = new Map<K, number>([["a", 1], ["b", 2]]), o = { a: 1, b: 2 }, codes: { x: K; y: K } = { x: "a", y: "b" }, box: { list: readonly K[]; k: K } = { list: ["a", "b"], k: "a" };
class H { own: readonly K[] = ["a", "b"]; k: K = "b"; is(s: any): boolean { return (this.own as readonly unknown[]).includes(s); } same(s: any): boolean { return s === this.k; } } const h = new H();
const within = (xs: readonly unknown[], s: unknown): boolean => xs.includes(s), g0 = (s: any): boolean => ${test("s", 1)}, g1 = (s: any): boolean => { ${pick("", "if (c()) return false;")} return ${test("s", 1)}; };
${Array.from({ length: 3 }, (_, n) => `function f${n}(x: any): void { ${way()} }`).join("\n")}
for (let n = 0; n < 150; n++) { ${[0, 1, 2].map((n) => `try { f${n}(w()); } catch { }`).join(" ")} ${changed.map((by) => (r.below(2) ? `if (n > 40) try { ${by} } catch { }` : "")).join(" ")} }
void [set, map, o, codes, h, within, g0, g1]; export {};`;
    const { program, source } = load("found.ts", text), result = checkSource(program, source);
    if (result.status === "cannot tell") { wrong.push(`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}\n${text}`); continue; }
    const says = new Map(result.goals.filter((g) => ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)).map((g) => [Number(g.place.name.slice(1)), g.verdict])), got = new Set<number>(), reached = new Set<number>();
    const js = ts.transpile(text.replace(/export \{\};$/, ""), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "seen($1, $2);");
    new Function("Math", "seen", js)({ random: () => r.next() }, (k: number, x: unknown) => { reached.add(k); if (x !== "a" && x !== "b") got.add(k); });
    for (const at of reached) if (says.get(at) === "unreached") wrong.push(`q${at} is said never to be reached:\n${text}`); else if (got.has(at)) { if (says.get(at) !== "open") wrong.push(`q${at} is ${says.get(at)}, and has got something else:\n${text}`); } else { all++; if (says.get(at) !== "open") proved++; }
  }
  if (from === 1 && many === 80 && (proved !== FOUND[0] || all !== FOUND[1])) wrong.push(`${proved} of ${all} are proved, not ${FOUND.join(" of ")}`);
  return wrong;
}
const FOUND = [159, 191];
const NAMES = [18, 100];
const HANDED = [41, 105];
const BACK = [36, 102];
const GIVEN = [29, 48];
const PROVED = { settled: [66, 171], values: [76, 124], indices: [67, 140], texts: [50, 179], calls: [63, 240], objects: [104, 140], near: [165, 246], steps: [348, 407], less: [150, 169], told: [154, 429], alike: [77, 178], nested: [218, 339], ranges: [263, 418], elsewhere: [237, 273], carried: [160, 255], order: [40, 190], deep: [77, 153], lengths: [162, 228], along: [143, 203], held: [47, 116], sent: [108, 125], others: [293, 328], past: [30, 116], keys: [257, 420], owned: [72, 173], maps: [29, 91], hidden: [242, 344], swapped: [77, 110], answers: [131, 153], chosen: [75, 97], truths: [83, 92], taken: [47, 96], parsed: [95, 108], tagged: [2, 15], listed: [16, 75], copied: [175, 288] }, MANY = { settled: 60, values: 100, indices: 120, texts: 120, calls: 100, objects: 60, near: 120, steps: 160, less: 160, told: 160, alike: 160, nested: 160, ranges: 160, elsewhere: 80, carried: 80, order: 100, deep: 50, lengths: 100, along: 100, held: 100, sent: 100, others: 60, past: 60, keys: 60, owned: 60, maps: 60, hidden: 60, swapped: 60, answers: 150, chosen: 100, truths: 100, taken: 160, parsed: 100, tagged: 60, listed: 60, copied: 60 }, OF = { settled: ofSettled, values: ofValues, indices: ofIndices, texts: ofTexts, calls: ofCalls, objects: ofObjects, near: ofNear, steps: ofSteps, less: ofLess, told: ofTold, alike: ofAlike, nested: ofNested, ranges: ofRanges, elsewhere: (r: Random, name: string, site: (e: string) => string, _: number): string => ofElsewhere(r, name, site), carried: (r: Random, name: string, site: (e: string) => string, _: number): string => ofElsewhere(r, name, site, true), order: ofOrder, deep: ofDeep, lengths: ofLengths, along: ofHeldLengths, held: ofHeld, sent: ofSent, others: ofOthers, past: ofPast, keys: ofKeys, owned: ofOwned, maps: ofMaps, hidden: ofHidden, swapped: ofSwapped, answers: ofAnswers, chosen: ofChosen, truths: ofTruths, taken: ofTaken, parsed: ofParsed, tagged: ofTagged, listed: ofListed, copied: ofCopied };
/** (what the programs ask of `Math`, but for what is random there) */
const ROUNDING = { min: Math.min, max: Math.max, floor: Math.floor, trunc: Math.trunc, ceil: Math.ceil, round: Math.round, abs: Math.abs };
/** `Array`, but that it makes none that V8 would keep as a table of numbers: to fill one with some ten millions of elements ends the whole process, where no `catch` helps. */
const NONE_TOO_LONG = 2 ** 25;
const shortEnough = (as: unknown[]): unknown[] => { if (as.length === 1 && typeof as[0] === "number" && as[0] > NONE_TOO_LONG) throw new RangeError("Invalid array length"); return as; };
const ARRAY = new Proxy(Array, { construct: (of, as, by) => Reflect.construct(of, shortEnough(as), by), apply: (of, self, as) => Reflect.apply(of, self, shortEnough(as)) });
/** Those in which a text is asked for, and no A. */
const TEXTS: ReadonlySet<string> = new Set(["texts", "truths", "parsed", "tagged", "listed"]);
export function wrongNarrowed(of: keyof typeof PROVED, from = 1, many = MANY[of]): string[] {
  const r = new Random(from), functions: { text: string; sites: number[] }[] = [];
  let sites = 0;
  for (let k = 0; k < many; k++) { const mine: number[] = []; functions.push({ text: OF[of](r, `f${k}`, (e) => { mine.push(sites); return `{ const q${sites++}: ${TEXTS.has(of) ? "string" : "A"} = ${e}; }`; }, from), sites: mine }); }
  const text = HEAD + functions.map((f) => f.text).join("\n"), { program, source } = load("narrowed.ts", text), result = checkSource(program, source), wrong: string[] = [], says = new Map<number, string>();
  // (there is no rule for taking away what a prototype may have under any name, nor for giving an array something under any symbol, nor for storing something on a function of the library's, which only a few of these functions do)
  if (from !== 1 && result.status === "cannot tell" && !result.fault && result.gaps.every((g) => /^(deleting a property of the prototype of|giving an array something under a symbol that nobody knows|an accessor of an object of the library's|storing (\.\S+ on|a property of) the function Boolean)/.test(g.why))) return [];
  if (result.status === "cannot tell") return [`cannot tell: ${result.fault ?? result.gaps.slice(0, 3).map((g) => `${g.why}: ${g.node.getText(source)}`).join("; ")}`];
  for (const g of result.goals) if (ts.isVariableDeclaration(g.place.node) && /^q\d+$/.test(g.place.name)) says.set(Number(g.place.name.slice(1)), g.verdict);
  const got = new Map<number, unknown>(), reached = new Set<number>(), js = ts.transpile(text.split("\n").filter((l) => !/^f\d+\(/.test(l)).join("\n"), { target: ts.ScriptTarget.ES2022 }).replace(/const q(\d+) = (.*);$/gm, "is($1, $2);");
  new Function("Math", "Array", "is", "run", `${js}\nrun([${functions.map((_, k) => `f${k}`).join(", ")}], v, n, A);`)({ ...ROUNDING, random: () => r.next() }, ARRAY, (k: number, x: unknown) => { reached.add(k); if (!(TEXTS.has(of) ? /^String$/ : /^(A|N\d+)$/).test(String((x as object | undefined)?.constructor?.name))) got.set(k, x); }, (fs: ((...as: unknown[]) => void)[], v: () => unknown, n: () => unknown) => {
    for (const f of fs) for (let k = 0; k < 150; k++) { try { of === "indices" || of === "texts" || of === "near" || of === "steps" || of === "less" || of === "told" || of === "alike" || of === "nested" || of === "ranges" || of === "lengths" || of === "along" ? f(n()) : f(v(), v()); } catch { } }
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
// narrowed.ts [SEED [MANY [ONE...]]]: these alone, if any are named; MANY 0: as many as always
if (process.argv[1]?.endsWith("/narrowed.ts")) for (const what of ["handed", "back", "given", "names", "found", "values", "indices", "texts", "calls", "objects", "near", "steps", "less", "told", "alike", "nested", "ranges", "elsewhere", "carried", "order", "deep", "lengths", "along", "held", "sent", "others", "past", "keys", "owned", "maps", "hidden", "swapped", "answers", "chosen", "truths", "taken", "parsed", "tagged", "listed", "copied", "settled"] as const) if (process.argv.length < 5 || process.argv.slice(4).includes(what)) { const from = Number(process.argv[2] ?? 1), w = what === "found" ? wrongFound(from, Number(process.argv[3] || (from === 1 ? 80 : 400))) : what === "handed" || what === "back" || what === "given" || what === "names" ? (what === "names" ? wrongNames : what === "given" ? wrongGiven : wrongHanded)(from, Number(process.argv[3] || (from === 1 ? 60 : 300)), what === "back") : wrongNarrowed(what, from, Number(process.argv[3] || MANY[what])); console.log(what, w.length, w.sort((a, b) => a.length - b.length).slice(0, 5).join("\n\n")); if (w.length) process.exitCode = 1; }
