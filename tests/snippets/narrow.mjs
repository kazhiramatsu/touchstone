// One property, a test that lets it through, one thing that may change it, and reads of it all around. (Written by a reader who
// looked for a way past `settle` in src/lower.ts. The object is the prototype of its class now and then, which runs the accessors
// of that for itself.)
export const HEAD = `let fuel = 0;
const see = (_id: number, _v: any): void => { };
let c = 7, now: any;
class P { own: any; }
class A extends P { t: any = "a"; kind: number = 1; flags: number = 1; }
class B extends P { t: any = "b"; kind: number = 2; flags: number = 2; }
class Q { e: any; f: any; constructor(e: any, f: any) { this.e = e; this.f = f; } }
`;
export class Maker {
  constructor(r) { this.r = r; this.id = 0; this.has = { acc: r.chance(0.5), conv: r.chance(0.4), iter: r.chance(0.4), cls: r.chance(0.5), err: r.chance(0.3), lazy: r.chance(0.3), late: r.chance(0.3), env: r.chance(0.5), tag: r.chance(0.2), own: r.chance(0.2) }; }
  bit() { return `((c = (c * 5 + 3) % 1024) & ${1 << this.r.below(4) + 2}) === 0`; }
  good() { this.ks.push("A"); return `new K${this.i}_${this.ks.length - 1}()`; }
  bad() { this.ks.push("B"); return `new K${this.i}_${this.ks.length - 1}()`; }
  see(e = this.p) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  snippet(i) {
    const r = this.r, { acc, conv, iter, cls, err, lazy, late, env, tag, own } = this.has;
    this.i = i; this.ks = []; this.ids = new Set(); this.n = 0; this.labels = []; this.loop = 0;
    const p = this.p = r.pick(["s.e", "s.e", "s.p.e", "s.xs[0]", "s.xs[1]", "s[\"e\"]", "s.p.p.e", "s[0]", "s[7]", ...(acc ? ["s.turn.e", "s.turn", "s[3]", "s[\"turn\"].e"] : [])]), at = (s) => p.replace(/^s/, s), st = (s = "s") => `${at(s)} = ${this.bad()}`;
    this.st = st; this.hold = tag ? `if (now) { const s = now; ${st()}; }` : "";
    const head = `class S${i} { n: any = 0; e: any = ${this.good()}; p: any = { e: ${this.good()}, p: { e: ${this.good()} } }; xs: any[] = [${this.good()}, ${this.good()}]; swap(_a?: any, _b?: any): any { ${st("this")}; return 1; } ${acc ? `get loud(): any { ${st("this")}; return 1; } get calm(): any { return 1; } set put(_v: any) { ${st("this")}; } get put(): any { return 1; } get both(): any { c++; return 1; } g1: any = { e: ${this.good()} }; g2: any = { e: ${this.bad()} }; h1: any = ${this.good()}; h2: any = ${this.bad()}; get turn(): any { c++; return c % 2 ? this.${p === "s.turn" ? "h1" : "g1"} : this.${p === "s.turn" ? "h2" : "g2"}; } set turn(_v: any) { } get 3(): any { c++; return c % 2 ? this.h1 : this.h2; } set 3(_v: any) { } get 5(): any { ${st("this")}; return 1; }` : ""} 0: any = ${this.good()}; 7: any = ${this.good()}; }
${tag ? `class G${i} extends A { get kind(): any { ${this.hold} return 1; } get t(): any { ${this.hold} return "a"; } }` : ""}
${err ? `class F${i} extends Error { s: any; constructor(s: any) { super("m"); this.s = s; } ${r.chance(0.5) ? `get name(): any { const { s } = this; if (s) { ${st()}; } return "F"; }` : `get message(): any { const { s } = this; if (s) { ${st()}; } return "F"; }`} }` : ""}
function even${i}(s: any, n: number): void { if (n > 0) odd${i}(s, n - 1); ${st()}; } function odd${i}(s: any, n: number): void { if (n > 0) even${i}(s, n - 1); }
${cls ? `class W${i} { constructor(s: any) { ${st()}; } } class V${i} { v: any; constructor(s: any) { this.v = (${st()}, 1); } }` : ""}
const isA${i} = (x: any): boolean => x instanceof A, has${i} = (s: any): boolean => ${p} instanceof A, one${i} = (x: any): boolean => { switch (x.kind) { case 2: return false; case 1: return true; } return false; };
function quiet${i}(s: any): any { const q = s.e; return q instanceof A && s.n !== undefined; }
function loud${i}(s: any): any { ${st()}; return 1; }
function some${i}(s: any, k: number): any { if (k > 0) return loud${i}(s); return 1; }`;
    this.changes = [
      () => `odd${i}(s, 1)`, () => `even${i}(s, 0)`, () => `(class extends (class { static { ${st()}; } }) { [(${this.see()}, "k")] = 1; })`, () => `([${p}, s.f = ${this.see()}] = [${this.bad()}, undefined])`, () => `([${p}, s.f = ${this.see()}] = bads)`, () => `({ a: ${p}, b: s.f = ${this.see()} } = bago)`, () => `(s.xs[5] = 1)`,
      ...(acc ? [() => `s["loud"]`, () => `s?.["loud"]`, () => `s[5]`, () => `({ loud: c, zz: s.f = ${this.see()} } = s)`, () => `(({ loud, zz = ${this.see()} }: any) => zz)(s)`, () => `({ 5: c } = s)`, () => `[s[5], ${this.see()}]`] : []),
      ...(conv ? [() => "({ [o]: 1 })", () => `({ [o]: ${this.see()} })`, () => "lit[o]", () => `\`\${o}\${(${this.see()}, 1)}\``, () => `\`\${1}\${o}\${(${this.see()}, 1)}\``, () => "lit?.[o]", () => `lit[[o] as any]`, ...(env ? [() => `(u8[0] = o)`, () => `(u8["0"] = 1, u8[1] = o)`] : [])] : []),
      ...(err ? [() => "`${err}`", () => "(err + \"\")", () => "err.stack", () => "err[\"stack\"]", () => "(err == 1)", () => "`${[err]}`", () => "String(err)", () => "({ stack: q0 } = err)"] : []),
      ...(lazy ? [() => "[...lz()]", () => "([q0] = lz2)", () => "[...lz3]", () => "Math.max(...lz4)"] : []),
      ...(late ? [() => "`${o2}`", () => "(o3 + 1)", () => "(+o4)"] : []),
      () => `(${p} = ${this.bad()})`, () => `(${at("t")} = ${this.bad()})`, () => `loud${i}(s)`, () => `some${i}(s, 1)`, () => `swap()`, () => `s.swap()`, () => `s.swap(${this.see()}, ${this.see()})`, () => `s["swap"]()`, () => `(() => { ${st()}; })()`, () => `[1].map(() => { ${st()}; return 1; })`, () => `[2, 1].sort(() => { ${st()}; return 1; })`,
      () => `([${p}] = [${this.bad()}])`, () => `([, ${p}] = [0, ${this.bad()}])`, () => `({ k: ${p} } = { k: ${this.bad()} })`, () => `({ k: [${p}] } = { k: [${this.bad()}] })`, () => `([${p} = ${this.bad()}] = [])`, () => `([...s.zs] = [1], ${p} = ${this.bad()})`, () => `(${p} &&= ${this.bad()})`, () => `((${p} as any) = ${this.bad()})`, () => `(${p}! = ${this.bad()})`,
      () => `(delete ${p}, ${p} ??= ${this.bad()})`, () => `Object.assign(${p.replace(/(\.e|\[0\]|\[1\]|\["e"\])$/, "")}, { ${/\d\]$/.test(p) ? `[${p.slice(-2, -1)}]` : "e"}: ${this.bad()} })`, () => `({ q: loud${i}(s) })`, () => `(c === -1 || ${p} && (${p} = ${this.bad()}))`,
      ...(/xs/.test(p) ? [() => `s.xs.unshift(${this.bad()}, ${this.bad()})`, () => `s.xs.splice(0, 2, ${this.bad()}, ${this.bad()})`, () => `(s.xs = [${this.bad()}, ${this.bad()}])`, () => `s.xs.fill(${this.bad()})`, () => `(s.xs[c - c + ${p.slice(-2, -1)}] = ${this.bad()})`, () => `(s.xs.length = 0, s.xs.push(${this.bad()}, ${this.bad()}))`] : []),
      ...(/s\.p/.test(p) ? [() => `(s.p = { e: ${this.bad()}, p: { e: ${this.bad()} } })`, () => `(s.p.p = { e: ${this.bad()} }, s.p.e = ${this.bad()})`, () => `({ p: s.p } = { p: { e: ${this.bad()}, p: { e: ${this.bad()} } } })`] : []),
      ...(acc ? [() => `s.loud`, () => `s?.loud`, () => `(s.put = 1)`, () => `s.put++`, () => `(s.put += 1)`, () => `(s["put"] = 1)`, () => `({ loud: c } = s)`, () => `(({ loud }: any) => loud)(s)`, () => `(s.put ??= 1, s.put &&= 1)`, () => `[s.loud]`, () => `({ ...lit })`, () => `lit.loud`, () => `(lit.put = 1)`, () => `(({ ...q0 } = lit))`, () => `delete s.loud?.x`, () => `s[key]`, () => `(s.loud || 1)`, () => `\`\${s.loud}\``, () => `s.loud.toFixed`, () => `s["loud"]`] : []),
      ...(conv ? [() => "`${o}`", () => "`${[o]}`", () => "(o + 1)", () => "(\"\" + o)", () => "(+o)", () => "(o == 1)", () => "(1 != o)", () => "(o < 2)", () => "(-o)", () => "(~o)", () => "(c += o)", () => "(c |= o)", () => "(2 ** o)", () => "(o in {})", () => "String(o)", () => "Number(o)", () => "(s.xs.zs = [o] + \"\")".replace("s.xs.zs = ", "c = "), () => "o++".replace("o++", "{ let q = o; q++; }").replace(/^.*$/, "(() => { let q = o; q++; })()"), () => "(u8[c - c] = o)", () => "lit[o]"] : []),
      ...(iter ? [() => "[...it]", () => "Math.max(...it)", () => "new Set(it)", () => "([c] = it)", () => "([...q0] = it)", () => "(([a]: any) => a)(it)", () => "((...a: any[]) => a)(...it)"] : []),
      ...(cls ? [() => `new W${i}(s)`, () => `new (class { x = (${st()}, 1); })()`, () => `class { static x = (${st()}, 1); }`.replace(/^.*$/, (x) => `(${x})`), () => `(class { static { ${st()}; } })`, () => `(class { [(${st()}, "m")] = 1; })`, () => `(class extends W${i} { constructor() { super(s); } }, new W${i}(s))`] : []),
    ];
    this.quiets = [() => `(s.n = 1)`, () => `s.n++`, () => `c++`, () => `quiet${i}(s)`, () => `isA${i}(s.f)`, () => `Array.isArray(s.xs)`, () => `[...[1, 2]]`, () => `({ ...{ a: 1 } })`, () => `(({ n: c } = { n: 1 }), 0)`.replace("(({ n: c } = { n: 1 }), 0)", "typeof s.e"), () => `(s.n ? 1 : 2)`, () => `!s.n`, ...(acc ? [() => `s.calm`, () => `s.both`] : [])];
    const start = `${tag ? "now = undefined; " : ""}const s: any = ${own ? `S${i}.prototype` : `new S${i}()`}, t: any = s, bads: any = [${this.bad()}, undefined], bago: any = { a: ${this.bad()} }, key: any = "lo" + "ud"; let q0: any; ${own ? `s.e = ${this.good()}; s.p = { e: ${this.good()}, p: { e: ${this.good()} } }; s.xs = [${this.good()}, ${this.good()}]; s[0] = ${this.good()}; s[7] = ${this.good()}; ${acc ? `s.g1 = { e: ${this.good()} }; s.g2 = { e: ${this.bad()} }; s.h1 = ${this.good()}; s.h2 = ${this.bad()};` : ""}` : ""} s.n = n; ${tag ? `if (n === 2) { ${at("s")} = new G${i}(); now = s; }` : ""} ${err ? `const err: any = new F${i}(undefined); if (n !== 1) err.s = s;` : ""} ${lazy ? `const lz = (): any => [1].values().map(() => { ${st()}; return 1; }), lz2: any = new Set([1]).values().map(() => { ${st()}; return 1; }), lz3: any = new Map([[1, 2]]).values(), lz4: any = new Set([3]).values().filter(() => { ${st()}; return true; }); lz3.next = (): any => { ${st()}; return { done: true }; };` : ""} ${late ? `const o2: any = {}, o3: any = {}, o4: any = {}, tsn: any = "to" + "String", von: any = "value" + "Of"; for (o2[tsn] of [(): any => { ${st()}; return "o"; }]) { } ([o3[von]] = [(): any => { ${st()}; return 1; }]); ({ a: o4[von] } = { a: (): any => { ${st()}; return 1; } });` : ""} const swap = (): any => { ${st()}; return 1; };
 ${acc ? `const lit: any = { get loud(): any { ${st()}; return 1; }, set put(_v: any) { ${st()}; } };` : `const lit: any = {};`} ${conv ? `const u8: any = new Uint8Array(2), o: any = { valueOf(): any { ${st()}; return 1; }, toString(): any { ${st()}; return "1"; } };` : ""} ${iter ? `const it: any = { [Symbol.iterator](): any { let i = 0; return { next(): any { ${st()}; return { done: i++ > 1, value: i }; } }; } };` : ""}`;
    return { text: `${head}\n${"@"}`.replace("@", "") + this.finish(i, start), call: `for (let q = 0; q < 4; q++) { fuel = 30; try { s${i}(q); } catch { } }`, ids: this.ids };
  }
  finish(i, start) { const body = this.whole(); return `function s${i}(n: number): any { if (--fuel < 0 || n < 0) return; ${start} ${body} ${this.see(this.p.replace(/\.(?=[^.]*$)|(?=\[[^\]]*\]$)/, (x) => x === "." ? "?." : "?."))}; }`.replace(/^/, `${this.ks.map((b, k) => `class K${this.i}_${k} extends ${b} { } `).join("")}\n`); }
  change() { const r = this.r; return r.chance(0.75) ? r.pick(this.changes)() : r.pick(this.quiets)(); }
  test() { const p = this.p, i = this.i; return this.r.pick([() => `${p} instanceof A`, () => `${p} instanceof A`, () => `${p}.kind === 1`, () => `${p}.kind !== 2`, () => `${p}.kind < 2`, () => `!(${p}.kind >= 2)`, () => `(${p}.flags & 1) !== 0`, () => `${p}.flags & 1`, () => `"a" === ${p}.t`, () => `isA${i}(${p})`, () => `has${i}(s)`, () => `one${i}(${p})`, () => `${p} instanceof A && s.n !== 9`, () => `s.n !== 9 && ${p} instanceof A`, () => `(${p} instanceof A || ${p}.kind === 1)`, () => `!(${p} instanceof B || ${p}.kind === 2)`, () => `(${this.change()}, ${p}) instanceof A || ${p} instanceof A`, () => `(${p} instanceof A && (${this.change()}, true))`, () => `(${p} instanceof A && (${this.change()}, ${p} instanceof A))`, () => `!(!(${p} instanceof A) || (${this.change()}, false))`])(); }
  /** An expression with the change in it and reads around. */
  ex(d) {
    const r = this.r, s = () => this.see(), e = () => this.ex(d - 1);
    if (d <= 0) return r.chance(0.7) ? this.change() : s();
    return r.pick([
      () => this.change(), () => this.change(), () => `(${s()}, ${e()}, ${s()})`, () => `[${s()}, ${e()}, ${s()}]`, () => `({ a: ${s()}, b: ${e()}, c: ${s()} })`, () => `((_a: any, _b: any, _c: any): any => 0)(${s()}, ${e()}, ${s()})`, () => `new Q(${e()}, ${s()})`,
      () => `(${this.test()} ? (${e()}, ${s()}) : (${s()}, ${e()}))`, () => `(${this.test()} && (${s()}, ${e()}, ${s()}, 1))`, () => `(${this.test()} || (${s()}, ${e()}, ${s()}))`, () => `((${e()}, undefined) ?? ${s()})`, () => `(s.n = ${e()}, ${s()})`, () => `(${this.p}.own = ${e()}, ${s()})`, () => `(${this.p}[(${e()}, "own")] = ${s()})`,
      () => `((${e()}, 1) + (${s()}, 1))`, () => `\`\${(${s()}, ${e()}, ${s()}, 1)}\``, () => `({ [(${e()}, "k")]: ${s()} })`, () => `(${this.bit()} ? ${e()} : ${s()})`, () => `[...[${s()}, ${e()}], ${s()}]`, () => `((x: any = (${e()}, 1), _y: any = ${s()}): any => x)(undefined)`, () => `(q0 = [${e()}, ${s()}], ${s()})`, () => `([s.n, s.f = ${s()}] = [(${e()}, 1)])`, () => `([s.n = ${s()}] = [(${e()}, undefined)])`, () => `({ k: s.n = ${s()} } = (${e()}, {} as any))`, () => `(s.n ||= (${e()}, ${s()}, 0))`, () => `(typeof (${e()}), ${s()})`, () => `(void (${e()}), ${s()})`, () => `(s.xs[(${e()}, 9)] === ${s()})`, () => `s.swap?.((${e()}, ${s()}))`, () => `(c = (${s()}, ${e()}, ${s()}, 5))`,
      () => `(class { [(${e()}, "a")] = 1; [(${s()}, "b")] = 2; })`, () => `(class { static x = ${s()}; [(${e()}, "b")] = 2; y = ${s()}; })`, () => `((${e()}, "own") in (${s()}, {}))`, () => `s.xs.concat(...[${e()}], ${s()})`, () => `(s.n += (${e()}, 1), ${s()})`, () => `((${s()}, 1) < (${e()}, 2) || ${s()})`, () => `(${e()}, s)?.swap?.name?.[(${s()}, 0)]`, () => `s.nothing?.((${e()}, 1))`, () => `(() => { ${s()}; ${e()}; ${s()}; })()`.replace("() =>", "(): any =>"),
      () => `({ get g() { return ${s()}; }, m(_x: any = ${s()}) { ${s()}; }, v: ${e()}, w: ${s()} }).m()`, () => `(s.n = [(${e()}, 0)].length, ${s()})`, () => `[${s()}, , ${e()}, , ${s()}].length`,
    ])();
  }
  st1(d) {
    const r = this.r, s = () => this.see(), x = (k = 2) => { const e = this.ex(k); return /^[{\[`(]|^class|^function/.test(e) ? `void (${e});` : `${e};`; };
    if (d <= 0) return r.chance(0.3) ? `${s()};` : x(1);
    const b = () => `{ ${this.st1(d - 1)} ${r.chance(0.6) ? `${s()};` : ""} }`, v = `v${this.n++}`;
    return r.pick([
      () => `${x()} ${s()};`, () => `${x()} ${s()};`, () => `${s()}; ${x()} ${s()};`, () => `if (${this.bit()}) ${b()} else ${b()} ${s()};`, () => `if (${this.test()}) ${b()} ${s()};`, () => `if (!(${this.test()})) ${this.jump()} ${s()}; ${x()} ${s()};`, () => `if (${this.bit()}) ${this.jump()} ${s()}; ${x()} ${s()};`,
      () => this.inLoop(() => `for (let ${v} = 0; ${v} < 2; ${v}++) ${b()} ${s()};`), () => this.inLoop(() => `for (let ${v} = 0; ${v} < 2; ${v}++, ${this.change()}) ${b()} ${s()};`), () => this.inLoop(() => `for (const ${v} of [${s()}, ${this.change()}, ${s()}]) ${b()} ${s()};`), () => this.inLoop(() => `for (const ${v} in { a: 1, b: 2 }) ${b()} ${s()};`), () => this.inLoop(() => `for (${this.p} of [${this.bad()}, ${this.bad()}]) ${b()} ${s()};`), () => this.inLoop(() => `for (const [${v} = ${s()}] of [[], [1]]) ${b()} ${s()};`),
      ...(this.has.iter ? [() => this.inLoop(() => `for (const ${v} of it) ${b()} ${s()};`)] : []),
      () => this.inLoop(() => `do { if (--fuel < 0) throw 0; ${this.st1(d - 1)} } while (${this.bit()}); ${s()};`), () => this.inLoop(() => `while (${this.test()}) { if (--fuel < 0) throw 0; ${s()}; ${this.st1(d - 1)} ${s()}; } ${s()};`),
      () => `try ${b()} catch { ${s()}; } ${s()};`, () => `try { ${x(1)} throw 0; } catch ${b()} finally { ${s()}; ${x(1)} ${s()}; } ${s()};`, () => `try ${b()} finally ${b()}`,
      () => { const l = `L${this.n++}`; this.labels.push(l); const t = `${l}: { ${this.st1(d - 1)} ${s()}; } ${s()};`; this.labels.pop(); return t; },
      () => `switch (${r.pick([`${this.p}.kind`, "s.n", `(${this.change()}, 1)`])}) { ${["case 1:", "case 2:", `case ${this.bit()} ? 1 : 2:`, `case (${this.change()}, 1):`, "default:"].filter(() => r.chance(0.65)).sort(() => r.next() - 0.5).map((k) => `${k} ${s()}; ${r.chance(0.6) ? this.st1(d - 1) : ""} ${r.chance(0.4) ? "break;" : ""}`).join(" ")} } ${s()};`,
      ...(this.has.acc ? [() => `const { loud: ${v}, zz: ${v}z = ${s()} }: any = s; ${s()};`, () => `const { 5: ${v}, zz: ${v}z = ${s()} }: any = s; ${s()};`, () => `try { throw s; } catch ({ loud: ${v}, zz: ${v}z = ${s()} }: any) { ${s()}; } ${s()};`, () => this.inLoop(() => `for (const { loud: ${v}, zz: ${v}z = ${s()} } of [s, s]) ${b()} ${s()};`)] : []),
      ...(this.has.iter ? [() => `const [${v}, , ${v}z = ${s()}]: any = it; ${s()};`, () => `const [${v} = ${s()}, ...${v}z]: any = it; ${s()};`] : []),
      () => `even${this.i}(s, 0); ${s()};`,
      () => `const ${v} = ${s()}, ${v}a: any = ${this.ex(1)}, ${v}b = ${s()}; ${s()};`, () => `var ${v} = ${s()}, ${v}a: any = ${this.ex(1)}, ${v}b = ${s()}; ${s()};`, () => this.inLoop(() => `for (let ${v}: any = (${this.ex(1)}, 0), ${v}a = ${s()}; ${v} < 2; ${v}++) ${b()} ${s()};`), () => `class ${v} { x = ${s()}; static y = ${s()}; m() { ${s()}; } constructor() { ${s()}; } } ${x()} new ${v}().m(); ${s()};`,
      () => `const ${v} = ${this.p}; ${x()} if (${v} instanceof A) { ${this.see(v)}; ${s()}; }`, () => `const ${v} = ${this.p}.kind; ${x()} if (${v} === 1) { ${s()}; }`, () => `const { ${v} = ${s()} }: any = (${this.change()}, {}); ${s()};`, () => `const [${v} = ${s()}]: any = [(${this.change()}, undefined)]; ${s()};`,
      () => { const keep = [this.loop, this.labels]; this.loop = 0; this.labels = []; const body = this.st1(d - 1); [this.loop, this.labels] = keep; return `{ const ${v} = (): any => { ${body} }; ${s()}; ${v}(); ${s()}; }`; },
      () => { const keep = [this.loop, this.labels]; this.loop = 0; this.labels = []; const body = this.st1(d - 1); [this.loop, this.labels] = keep; return `{ ${r.chance(0.5) ? `${v}(); ${s()}; ` : ""}function ${v}(): any { ${body} } ${s()}; ${v}(); ${s()}; }`; },
    ])();
  }
  inLoop(f) { const l = this.r.chance(0.25) ? `M${this.n++}` : undefined; this.loop++; if (l) this.labels.push(`${l}*`, l); const t = f(); if (l) { this.labels.pop(); this.labels.pop(); } this.loop--; return l ? `${l}: ${t}` : t; }
  jump() { const w = ["return;", "return;", "throw 0;"]; if (this.loop) w.push("break;", "continue;", "break;", "continue;"); for (const l of this.labels) w.push(l.endsWith("*") ? `continue ${l.slice(0, -1)};` : `break ${l};`); return this.r.pick(w); }
  whole() {
    const r = this.r, s = () => this.see(), b = () => `${this.st1(2)} ${s()};`, p = this.p;
    return r.pick([
      () => `if (${this.test()}) { ${s()}; ${b()} }`, () => `if (${this.test()}) { ${b()} } else { ${b()} }`, () => `if (!(${this.test()})) return; ${s()}; ${b()}`, () => `if (${this.test()}) { ${b()} } else return; ${b()}`, () => `void (${this.test()} && ${this.ex(3)});`, () => `void (${this.test()} ? ${this.ex(3)} : ${this.ex(1)});`, () => `void (!(${this.test()}) || ${this.ex(3)});`,
      () => this.inLoop(() => `while (${this.test()}) { if (--fuel < 0) throw 0; ${s()}; ${b()} }`), () => this.inLoop(() => `for (; ${this.test()}; ${this.change()}, ${s()}) { if (--fuel < 0) throw 0; ${s()}; ${r.chance(0.6) ? b() : ""} }`), () => this.inLoop(() => `for (const _ of [1, 2]) { if (!(${this.test()})) continue; ${b()} }`),
      () => `switch (${p}.kind) { ${r.chance(0.3) ? `default: ${s()}; ${r.chance(0.5) ? "break;" : ""}` : ""} case 1: ${b()} ${r.chance(0.4) ? "break;" : ""} case 2: ${s()}; ${this.st1(1)} case 3: ${s()}; }`, () => `switch (typeof ${p}) { case "object": ${b()} default: ${s()}; }`, () => `switch (true) { case ${this.test()}: ${b()} case false: ${s()}; }`,
    ])();
  }
}
