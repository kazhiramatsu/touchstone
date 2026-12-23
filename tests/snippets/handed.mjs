// Things that go to code that nobody has read, which does with them what it likes, and what comes back from there; and proxies.
// (The code from outside is real: it is made by `new Function`, and plays with all that it has got hold of.)

/** What `X(seed)` gives: a function with members of its own, and with things of its own. It leaves alone what is assumed of such
 *  code: what the library has itself and its symbols, the names that an array has no element under, and prototypes, but for those that
 *  the program itself hands it: there it puts something, and takes nothing away. */
const CLIENT = String.raw`"use strict";
const has = [], NAMES = ["p", "q", "m", "g"], library = new Set();
const METHODS = ["next", "next", "return", "throw", "get", "set", "forEach", "push", "unshift", "pop", "splice", "sort", "map", "concat", "values", "entries", "keys", "bind"];
let fuel = 0;
const below = (n) => (seed = (seed * 48271 + 11) % 2147483647) % n, pick = (xs) => xs[below(xs.length)];
const thing = (x) => (typeof x === "object" && x !== null) || typeof x === "function";
const own = (x) => { while (thing(x) && !library.has(x)) { library.add(x); for (const d of Object.values(Object.getOwnPropertyDescriptors(x))) { own(d.value); own(d.get); own(d.set); } x = Object.getPrototypeOf(x); } };
for (const x of [globalThis, Object, Function, Array, Map, Set, Error, TypeError, Reflect, Proxy, Symbol, Promise, Number, String, Boolean, Date, JSON, [][Symbol.iterator](), new Map().keys(), new Set().keys(), (function* () { })(), (async function* () { })(), (async () => { })()]) own(x);
const keep = (x) => { if (thing(x) && !library.has(x) && !has.includes(x) && has.length < 60) has.push(x); return library.has(x) ? undefined : x; };
const mine = (x) => { if (typeof known === "function") known(x, "outside"); return x; };
const any = () => (has.length && below(6) ? pick(has) : pick([1, "p", undefined, true, null]));
const made = () => pick([() => mine({ p: any(), q: any() }), () => mine([any(), any()]), () => mine(new Map([[any(), any()]])), () => code(), () => mine({ get p() { keep(this); return any(); }, m(x) { keep(this); keep(x); return any(); } }), any, any])();
const code = () => mine(function (...given) { keep(this); given.forEach(keep); play(1); if (!below(12)) throw any(); return below(3) ? any() : made(); });
const extended = (o) => mine(class extends o { constructor(...given) { super(any(), any()); keep(this); given.forEach(keep); if (!below(3)) keep(super.m); } m(x) { keep(this); keep(x); return below(2) ? any() : super.m(any()); } get g() { keep(this); return any(); } });
const there = (o) => { const ks = NAMES.filter((k) => k in Object(o)); return ks.length && below(5) ? pick(ks) : pick(NAMES); };
const proto = (o) => Object.hasOwn(o, "constructor") && o.constructor?.prototype === o, handed = new Set();
const alone = (o) => Array.isArray(o) || proto(o), fixed = (o) => alone(o) && !handed.has(o);
// (calls: it is this code that does, and what it has found it may hand to itself)
let calls = false;
const take = (...xs) => { for (const x of xs) { if (!calls && thing(x) && !library.has(x) && !Array.isArray(x) && proto(x)) handed.add(x); keep(x); } calls = false; };
const play = (n) => {
  for (; n > 0 && has.length && fuel-- > 0; n--) {
    calls = true;
    const o = below(2) ? has.at(-1 - below(Math.min(4, has.length))) : pick(has), v = any();
    try {
      const k = there(o);
      if (typeof o === "function" && !below(8)) { const C = extended(o); keep(C); mine(C.prototype); keep(mine(new C(any()))); }
      else if (typeof o === "function" && !below(3)) keep(below(3) ? Reflect.apply(o, v, [any(), any()]) : Reflect.construct(o, [v, any()]));
      else if (typeof o !== "function" && typeof o[k] === "function" && below(2)) keep(o[k](any(), any()));
      else pick([
        () => keep(o[k]), () => keep(o[k]), () => keep(o[k]), () => keep(o[0]),
        ...[1, 2, 3, 4, 5].map(() => () => { if (Array.isArray(o)) o[below(3)] = v; else if (!fixed(o)) o[k] = v; }),
        () => keep(typeof o === "function" ? Reflect.apply(o, v, [any(), any()]) : o[k](any(), any())),
        () => keep(typeof o === "function" ? Reflect.apply(o, v, [any(), any()]) : o[k](any(), any())),
        () => { if (typeof o === "function") keep(Reflect.construct(o, [v, any()])); }, () => { if (typeof o === "function") keep(mine(Reflect.construct(o, [v], pick(has.filter((x) => typeof x === "function"))))); },
        () => { if (!alone(o)) delete o[k]; }, () => keep(o.constructor), () => keep(Object.getPrototypeOf(o)),
        () => { for (const x of o) { keep(x); if (!below(3)) break; } }, () => { for (const x in o) keep(o[x]); }, () => Object.values(o).forEach(keep),
        () => { const d = Object.getOwnPropertyDescriptor(o, k); keep(d?.value); keep(d?.get); keep(d?.set); },
        () => { if (!fixed(o)) Object.defineProperty(o, k, { get: () => v, set: keep, configurable: true, enumerable: true }); },
        () => keep(Object.assign({ }, o).p), () => String(o), () => JSON.stringify(o), () => keep([o, v].find(typeof v === "function" ? v : () => false)),
        () => { if (!alone(o)) keep(new Proxy(o, { })); }, () => o instanceof v, ...[1, 2, 3, 4].map(() => () => { const ms = METHODS.filter((f) => f in o); if (ms.length) keep(o[pick(ms)](any(), any(), any())); }),
      ])();
    } catch (e) { keep(e); }
  }
  calls = false;
};
return Object.assign(mine(function (...given) { fuel = 30; take(this, ...given); play(8); if (!below(10)) throw any(); return below(3) ? any() : made(); }), {
  p: mine({ p: 1 }), q: mine([1]), m(...given) { fuel = 30; take(...given); play(8); return any(); }, get g() { fuel = 6; play(1); return any(); }, box: mine({ p: "p", get q() { return any(); }, set m(x) { keep(x); fuel = 6; play(1); } }), list: mine([undefined]),
  *[Symbol.iterator]() { yield any(); yield any(); }, toString() { fuel = 6; play(1); return pick(NAMES); }, toJSON(x) { return { p: any() }; },
});`;
export const HEAD = `let fuel = 0;
const tick = (): void => { if (--fuel < 0) throw new Error("fuel"); };
const see = (_id: number, _v: any): any => { };
const X: any = new Function("seed", ${JSON.stringify(CLIENT)});
`;
export class Maker {
  // (once an array of the program's is out there everything from there may be it, and a store by a name on an array has no rule:
  //  a batch has either such arrays or such stores)
  constructor(r) { this.r = r; this.id = 0; this.arrays = r.chance(0.4); }
  see(e) { const id = this.id++; this.ids.add(id); return `see(${id}, ${e})`; }
  alloc() { return `new K${this.i}_${this.ks++}()`; }
  snippet(i) {
    const r = this.r; this.i = i; this.ids = new Set(); this.ks = 0; this.vs = []; this.cs = []; this.todo = [];
    // (where nothing is a proxy, and where nobody has the code from outside, other things can go wrong)
    this.proxies = r.chance(0.5); this.outside = !this.proxies || r.chance(0.6);
    // (a key that a trap was told; and things of the library's that make a text of what is stored there, or ask themselves for more)
    this.told = this.proxies && r.chance(0.5); this.theirs = r.chance(0.25);
    const out = [], tops = [];
    for (let k = 0, n = r.below(3); k < n; k++) tops.push(this.classText(`C${i}_${k}`));
    if (this.outside) out.push(`const x: any = X(${1 + r.below(9999)} + n);`);
    if (this.told) out.push("let told: any;");
    if (this.theirs) out.push('const u: any = new URL("https://a.b/#c"), re: any = /a/g;');
    for (let k = 0, n = 2 + r.below(2); k < n; k++) { this.can = []; const text = this.thing(1); out.push(`let v${k}: any = ${text};`); this.vs.push(`v${k}`); this.todo.push(...this.can.filter(() => r.chance(0.8)).map((t) => t.replaceAll("$", `v${k}`))); }
    for (let k = 0, n = 5 + r.below(6); k < n; k++) out.push(this.statement(1));
    const text = `class P${i} { [k: string]: any; } ${Array.from({ length: this.ks }, (_, k) => `class K${i}_${k} extends P${i} { }`).join(" ")}\n${tops.join("\n")}\nfunction s${i}(n: number): any { ${out.join(" ")} }`;
    return { text, call: `s${i}(0); fuel = 60; s${i}(1)`, ids: this.ids };
  }
  v() { return this.r.pick(this.vs); }
  k() { return this.r.pick(["p", "p", "q", "m", "g"]); }
  /** Under what something is stored. */
  put(k = this.k()) { return this.arrays ? this.r.pick(["[0]", "[1]"]) : `.${k}`; }
  /** What a function of the program's does and gives. */
  body(sees, home = true) {
    const r = this.r, back = [this.alloc(), this.alloc(), ...sees, ...(home ? [`this.${this.k()}`] : [])];
    if (home && r.chance(0.12)) sees = [...sees, r.pick(["this.constructor", "Object.getPrototypeOf(this)"])];
    return `{ tick(); ${sees.filter(() => r.chance(0.7)).map((e) => `${this.see(e)};`).join(" ")} ${home && r.chance(0.3) ? `this${this.put()} = ${r.pick([this.alloc(), ...sees])}; ` : ""}${r.chance(0.08) ? `throw ${this.alloc()};` : `return ${r.pick(back)};`} }`;
  }
  fn() { const r = this.r; return r.pick([() => `(y: any, z: any): any => ${this.body(["y", "z"], false)}`, () => `(y: any): any => ${this.body(["y"], false)}`, () => `function (this: any, y: any): any ${this.body(["this", "y"])}`])(); }
  members(kept) {
    const r = this.r, out = [], add = (p, text, ...can) => { if (r.chance(p)) { out.push(text()); this.can.push(...can); } };
    add(0.5, () => `m(y?: any): any ${this.body(["this", "y"])}`, "$.m(NEW)", "$.m(NEW)");
    add(0.4, () => `get g(): any ${this.body(["this"])}`, "$.g");
    add(0.2, () => `set g(y: any) { tick(); ${this.see("this")}; ${this.see("y")}; this${this.put("q")} = y; }`, "($.g = NEW)");
    add(0.15, () => `*[Symbol.iterator](): any { yield ${this.alloc()}; ${this.see(`yield ${this.alloc()}`)}; }`, "[...$][n]");
    add(0.12, () => `toString(): any { tick(); ${this.see("this")}; return "p"; }`, "`${$}`");
    add(0.12, () => `toJSON(y: any): any ${this.body(["this", "y"])}`, "JSON.stringify($)");
    if (kept && r.chance(0.5)) out.push(`p: any = ${this.given()};`);
    return out;
  }
  classText(c) {
    const r = this.r, up = r.pick([{ name: `P${this.i}`, can: [], own: [] }, ...this.cs]);
    this.can = [];
    const members = this.members(true), can = [...up.can, ...this.can], own = [...up.own];
    if (r.chance(0.4)) members.push(`constructor(y?: any) { super(); tick(); ${this.see("y")}; ${this.see("new.target")}; ${r.chance(0.3) ? `${this.see("this.constructor")}; ` : ""} this${this.put("q")} = ${r.pick(["y", this.alloc()])}; }`);
    if (r.chance(0.25)) { members.push(`static m(y?: any): any ${this.body(["this", "y"])}`); own.push("$.m(NEW)"); }
    this.cs.push({ name: c, can, own });
    return `class ${c} extends ${up.name} { ${members.join(" ")} }`;
  }
  given() { const r = this.r; return r.pick([() => this.alloc(), () => this.alloc(), () => this.alloc(), () => this.fn(), () => "1"])(); }
  /** A thing of the program's, and in `can` what makes it do something. */
  thing(d) {
    const r = this.r, does = (text, ...can) => { this.can.push(...can); return text; }, call = ["$(NEW, NEW)", "$.call(NEW, NEW)", "new $(NEW)"];
    const instance = () => { if (!this.cs.length) return this.alloc(); const c = r.pick(this.cs); return does(`new ${c.name}(${r.chance(0.6) ? this.alloc() : ""})`, ...c.can); };
    const literal = () => { const own = this.members(false); return `{ p: ${this.given()}, ${r.chance(0.5) ? `q: ${this.given()}, ` : ""}${own.join(", ")} }`; };
    return r.pick([
      instance, instance, instance, literal, literal, () => this.alloc(), () => { if (!this.cs.length) return does(this.fn(), ...call); const c = r.pick(this.cs); return does(c.name, "new $(NEW)", "new $(NEW).m(NEW)", ...c.own); }, () => does(this.fn(), ...call),
      () => (this.arrays ? does(`[${this.given()}, ${this.given()}]`, "$[n]", "[...$][n]") : literal()), () => does(`new Map<any, any>([[${this.alloc()}, ${this.alloc()}]])`, "[...$][n]"),
      () => does(`((function* (): any { ${this.see(`yield ${this.alloc()}`)}; return ${this.alloc()}; })())`, "[...$][n]", "$.next(NEW).value"), () => (this.outside ? this.back() : this.alloc()),
      ...(this.proxies && d > 0 ? Array.from({ length: 8 }, () => () => this.proxy(d)) : []),
    ])();
  }
  /** A proxy with some of the traps. */
  proxy(d) {
    const r = this.r, traps = [], through = (f, args) => `Reflect.${f}(${args})`, sees = (...es) => es.filter(() => r.chance(0.5)).map((e) => `${this.see(e)};`).join(" ");
    const to = r.pick([() => this.thing(d - 1), () => this.thing(d - 1), ...this.vs.filter(() => r.chance(0.5)).map((v) => () => v)])(), can = this.can;
    const trap = (name, args, more, can, gives) => { if (r.chance(more)) { traps.push(`${name}(${args.map((a) => `${a}: any`).join(", ")}): any { tick(); ${this.told && args.includes("k") && r.chance(0.6) ? "told = k; " : ""}${sees("this", ...args)} return ${r.pick(gives)}; }`); this.can.push(...can); } };
    const calls = can.some((t) => t.startsWith("$(")) ? ["$(NEW, NEW)", "$.call(NEW, NEW)"] : ["$.p"], makes = can.some((t) => t.startsWith("new")) ? ["new $(NEW)"] : ["$.q"];
    trap("get", ["t", "k", "o"], 0.5, ["$.p", "$.m(NEW)", "$.g"], [through("get", "t, k, o"), "t[k]", "t", this.alloc(), this.fn()]);
    trap("set", ["t", "k", "w", "o"], 0.35, this.arrays ? ["($[0] = NEW)"] : ["($.p = NEW)", "($.g = NEW)"], [...(this.arrays ? [] : [through("set", "t, k, w, o"), "(t[k] = w, true)"]), `(t${this.put("q")} = o, true)`, "true"]);
    trap("has", ["t", "k"], 0.15, ['"p" in $'], ["k in t", "true"]);
    trap("apply", ["t", "o", "a"], 0.35, calls, [through("apply", "t, o, a"), "a[0]", "o", this.alloc()]);
    trap("construct", ["t", "a", "o"], 0.25, makes, [through("construct", "t, a"), "a", this.alloc()]);
    trap("ownKeys", ["t"], 0.15, ["Object.keys($)[0]", "({ ...$ }).p"], [through("ownKeys", "t"), '["p", "q"]']);
    trap("getOwnPropertyDescriptor", ["t", "k"], 0.2, ['Object.getOwnPropertyDescriptor($, "p")?.value', "Object.values($)[n]"], [through("getOwnPropertyDescriptor", "t, k"), `({ value: ${this.alloc()}, configurable: true, enumerable: true, writable: true })`]);
    trap("defineProperty", ["t", "k", "w"], 0.15, [`Object.defineProperty($, "${this.arrays ? 0 : "p"}", { value: NEW, configurable: true })`, `($${this.put("q")} = NEW)`], [...(this.arrays ? [] : [through("defineProperty", "t, k, w")]), `(t${this.put("q")} = w.value, true)`]);
    trap("deleteProperty", ["t", "k"], 0.15, ["delete $.p"], [through("deleteProperty", "t, k"), "true"]);
    trap("getPrototypeOf", ["t"], 0.1, ["Object.getPrototypeOf($)", `$ instanceof P${this.i}`], [through("getPrototypeOf", "t")]);
    return `new Proxy<any>(${to}, { ${traps.join(", ")} })`;
  }
  /** Something that code from outside is asked for, most often with something in its hands. */
  back() {
    const r = this.r, v = r.pick([this.alloc(), ...this.vs]);
    return r.pick([
      () => `x(${v})`, () => `x(${v})`, () => `x.m(${v})`, () => `x.m(${v}, ${this.fn()})`, () => `new x(${v})`, () => `x.call(${v}, ${this.alloc()})`, () => `x(...[${v}, ${this.alloc()}])`, () => "x.p", () => "x.g", () => "x.box.q", () => "x.p.p", () => "x.q[n]", () => "x.list[n]",
      () => "[...x][n]", () => "({ ...x.box }).q", () => "Object.values(x.box)[n]", () => `[${v}].map(x)[0]`, () => `JSON.parse(JSON.stringify(x)).p`, () => "x.list.pop()", () => `x.list.concat(${v})[n]`, () => `x.list.map((y: any): any => ${this.see("y")})[0]`, () => "Object.assign({ }, x.box).q",
      () => `Array.from(x)[n]`, () => `Reflect.apply(x, ${v}, [${this.alloc()}])`, () => `Array.from([${v}], x)[0]`, () => `Reflect.construct(x, [${v}])`,
    ])();
  }
  /** What is found at a thing. */
  look(v) {
    const r = this.r, k = this.k();
    return r.pick([
      () => v, () => `${v}.${k}`, () => `${v}.${k}`, () => `${v}.${k}`, () => `${v}?.${k}?.p`, () => `${v}.m(${this.alloc()})`, () => `${v}.m(${this.alloc()})`, () => `${v}.g`, () => `${v}(${this.alloc()}, ${this.alloc()})`, () => `${v}[n]`, () => `new ${v}(${this.alloc()})`, () => `[...${v}][n]`, () => `Reflect.construct(${v}, [${this.alloc()}], ${this.v()})`,
      () => `({ ...${v} } as any).${k}`, () => `Object.values(${v})[n]`, () => `Object.getOwnPropertyDescriptor(${v}, "${k}")?.${r.pick(["value", "get", "set"])}`, () => `Reflect.get(${v}, "${k}")`, () => `${v}[Object.keys(${v})[n]!]`, () => `Object.getPrototypeOf(${v})`, () => `Object.assign({ }, ${v}).${k}`,
      () => `(({ ${k}: a, ...b }: any): any => ${r.pick(["a", "b.p", "b.q"])})(${v})`,
    ])();
  }
  change(v) {
    const r = this.r, k = this.k(), w = r.pick([this.alloc(), this.alloc(), this.fn(), ...this.vs]), at = this.put(k);
    // (what is stored under a symbol of the library's something has to ask for)
    const asks = () => r.pick([`\`\${${v}}\``, `[...${v}][0]`, `${v} instanceof ${v}`, `new P${this.i}() instanceof ${v}`, `Object.prototype.toString.call(${v})`, `([] as any[]).concat(${v})[0]`, `+${v}`, `${v}[told]`, `${v}.${k}`]);
    if (this.told && r.chance(0.4)) return r.pick([
      () => `${v}[told] = ${w}; ${this.see(asks())};`, () => `${v}[told] = ${w}; ${this.see(asks())};`, () => `Object.defineProperty(${v}, told, { value: ${w}, configurable: true, writable: true, enumerable: true }); ${this.see(asks())};`,
      () => `Object.defineProperty(${v}, told, { get(this: any): any ${this.body(["this"])}, configurable: true }); ${this.see(asks())};`, () => `${v} = { [told]: ${w}, p: ${this.alloc()} }; ${this.see(asks())};`,
    ])();
    if (this.theirs && r.chance(0.3)) return r.pick([
      () => `u.hash = ${v};`, () => `u.${r.pick(["search", "port", "pathname"])} = ${v};`, () => `Object.defineProperty(re, "${r.pick(["global", "source", "ignoreCase"])}", { get(this: any): any ${this.body(["this"])}, configurable: true });`,
      () => `${this.see(r.pick(["re.flags", "u.href", "`${re}`", "re.source"]))};`, () => `re.lastIndex = ${v}; ${this.see("re.lastIndex")};`,
    ])();
    return r.pick([
      () => `${v}${at} = ${w};`, () => `${v}${at} = ${w};`, () => `delete ${v}.${k};`,
      ...(this.arrays ? [] : [
        () => `Object.assign(${v}, { ${k}: ${w} });`, () => `Object.defineProperty(${v}, "${k}", { value: ${w}, configurable: true, writable: true, enumerable: true });`,
        () => `Object.defineProperty(${v}, "${k}", { get(this: any): any ${this.body(["this"])}, configurable: true });`, () => `${v}[Object.keys(${v})[0]!] = ${w};`,
      ]),
      ...(this.outside ? [
        () => `x${this.put("p")} = ${w};`, () => `x.box${at} = ${w};`, () => `x.box${this.put("m")} = ${v};`, () => `x.list.push(${w});`, () => `x.list[0] = ${v};`,
        // (a class's prototype that is handed over may get anything there)
        ...(this.cs.length && !this.arrays ? [1, 2] : []).map(() => () => { const c = r.pick([`P${this.i}`, ...this.cs.map((c) => c.name)]); return `${r.pick([`x(${c}.prototype)`, `x.m(${c}.prototype)`, `new x(${c}.prototype)`, `x.call(${c}.prototype)`, `Reflect.apply(x, ${c}.prototype, [])`, `x(...[${c}.prototype, ${w}])`, `x(Object.getPrototypeOf(${v}))`])}; ${this.see(`new ${c}().${k}${r.pick(["", "", `(${this.alloc()})`])}`)};`; }),
        () => `x.list.forEach(${this.fn()});`, () => `for (const y of x) { tick(); ${this.see("y")}; }`, () => `void \`\${x}\`;`,
      ] : []),
    ])();
  }
  /** A property of which a test says something, and which is read again behind it, when something else has been asked for or nothing. */
  again(v) {
    const r = this.r, of = `${v}${r.pick([".p", ".q", ".q", ".g", "[0]", ".p.q", ".box"])}`, safe = (s) => `try { ${s} } catch (e) { }`, w = this.v();
    const test = r.pick([`${of} === undefined`, `${of} === undefined`, `!${of}`, `typeof ${of} === "undefined"`, `${of} == null`, `typeof ${of} === "number"`, `${of} !== undefined`, `typeof ${of} === "function"`, `${of} instanceof ${this.cs.length ? r.pick(this.cs).name : `P${this.i}`}`]);
    const between = () => safe(`${r.pick([() => this.look(w), () => this.look(w), () => `${w}.${this.k()}`, () => `"p" in ${w}`, () => `${w} instanceof P${this.i}`, () => `delete ${w}.${this.k()}`, () => `Object.keys(${w})`, () => `\`\${${w}}\``, ...(this.theirs ? [() => `u.hash = ${w}`, () => `u.hash = ${w}`, () => "re.flags", () => "re.flags"] : []), () => `Object.getPrototypeOf(${w})`, () => this.change(w).slice(0, -1),
      ...(this.outside ? [() => "x.g", () => "x.g", () => "x.box.q", () => `x.box.m = ${v}`, () => "x.p", () => "`${x}`", () => "[...x]", () => `x.box.m = ${this.fn()}`] : [])])()};`);
    return `if (${test}) { ${r.chance(0.8) ? between() : ""} ${this.see(of)}; }`;
  }
  statement(d) {
    const r = this.r, v = this.v(), safe = (s) => `try { ${s} } catch (e) { ${r.chance(0.5) ? `${this.see("e")};` : ""} }`;
    // (what makes one of them do something, by the program or by the code from outside)
    if (this.todo.length && r.chance(0.7)) {
      const e = this.todo.splice(r.below(this.todo.length), 1)[0].replace(/NEW/g, () => this.alloc());
      return safe(this.outside && r.chance(0.35) ? `x(${/(v\d)/.exec(e)[1]});` : `${this.see(e)};`);
    }
    return r.pick([
      ...[1, 2, 3].map(() => () => safe(this.again(v))), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(`${this.see(this.look(v))};`), () => safe(this.change(v)), () => safe(this.change(v)), () => safe(`${v} = ${this.look(this.v())};`),
      () => safe(this.outside ? `${this.see(this.back())};` : this.change(v)), () => safe(this.outside ? `${this.see(this.back())};` : this.change(v)), ...[1, 2, 3].map(() => () => (this.outside ? [`x(${v});`, `${this.see(this.look(v))};`, `${this.see(this.look(v))};`].map(safe).join(" ") : safe(this.change(v)))), () => safe(this.outside ? `${v} = ${this.back()};` : `${v} = ${this.thing(1)};`),
      () => (d > 0 ? safe(`if (${r.pick([() => `${v} instanceof ${this.cs.length ? r.pick(this.cs).name : `P${this.i}`}`, () => `"${this.k()}" in ${v}`, () => `typeof ${v}.${this.k()} === "function"`, () => `Array.isArray(${v})`, () => `${v}.p === undefined`])()}) { ${this.see(v)}; ${this.statement(d - 1)} } else { ${this.see(this.look(v))}; }`) : ""),
      () => safe(`for (const k in ${v}) { tick(); ${this.see(`${v}[k]`)}; }`), () => safe(`throw ${v};`),
    ])();
  }
}
