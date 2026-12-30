// What an instance is born with (`born` in src/lower.ts: the fields that have their values before any code can look at it), held
// to random classes that hand their `this` on while they are made: to classes that only keep it, and to such that do not. What
// can be seen, and when, is what Node shows. And what a class itself has from its beginning on (`statics`), held to random classes that
// do things with themselves while they are made. And the names that something gets right behind that (`soonGiven`), held to random functions that
// show it, or what names it, in between.
import ts from "typescript";
import { load } from "../src/check.ts";
import { lower } from "../src/lower.ts";
import { Random } from "./programs.ts";

/** At run time `look(x)` looks at `x` and at all that is found from there, `r(o.k)` reads, `c()` is a choice, and what is put on
 *  `G` anybody finds. */
const HEAD = `const c = () => Math.random() < 0.5, v = () => 1, r = (x) => 1, look = (x) => 1, G = { };\n`;

/** Classes of the library's, what to make one of, and the method by which it puts that into itself. */
const THEIRS: readonly (readonly [string, string, string?])[] = [["Error", '"a", { cause: 1 }'], ["Map", "[[1, 2]]", "set"], ["Set", "[1, 2]", "add"], ["Date", "0"], ["DisposableStack", ""], ["SuppressedError", "() => look(this), 1"], ["AggregateError", "[1], v()"]];
/** Some classes that keep what they are given (H), and some whose instances are looked at (O). */
function classes(r: Random, n: number): string {
  const some = (all: readonly string[], most: number): string => Array.from({ length: r.below(most + 1) }, () => r.pick(all)).join(" ");
  const own = ["a", "b", "d"].map((k) => `${k}${n}`), f = (): string => r.pick(own), m = (): string => r.pick([`m${n}`, `n${n}`]);
  const helpers = Array.from({ length: 1 + r.below(3) }, (_, i) => `H${n}_${i}`), owners = Array.from({ length: 1 + r.below(3) }, (_, i) => `O${n}_${i}`);
  // (one class above some of both, so that a constructor calls the same method of two things)
  const shared = r.below(3) === 0 ? `K${n}` : undefined, method = (k: string): string => `${k}(${r.pick(["", "", "", `z = r(this.${f()})`, "z = 1", "z = look(this)"])}) { c(); ${some([`r(this.${f()});`, `r(this.${f()});`, `this.${m()}();`, "look(this);", "c();", "arguments;", `(() => r(this.${f()}))();`, `this.${f()} = 1;`, `r({ arguments: 1 });`, `super.${m()}?.();`, "(class { });", `delete this.${f()};`, `{ const { ${f()} } = this; }`], 2)} return 1; }`;
  // ----- what keeps
  const within = (i: number): string => {
    const x = r.pick(["x", "x", "x", "y"]), other = helpers[r.below(i + 1)]!;
    const store = r.pick([x, x, x, x, `(${x})`, "1", "v()", `() => look(${x})`, `() => 1`, `r(${x}.${f()})`, `new ${other}(${x})`, `new ${other}(1, ${x})`, `new ${other}(() => look(${x}))`, `[${x}]`, `{ ${x} }`, `c() && ${x}`, `${x}.${f()} = 1`]);
    if (r.below(5) > 1) return `this.${r.pick(["p", "q"])} = ${store};`;
    if (shared && r.below(3) === 0) return r.pick([`this.${f()} = 1;`, `[this.${m()}(), ${x}.${m()}()];`, `[${x}.${m()}(), this.${m()}()];`]);
    return r.pick([`look(${x});`, `r(${x}.${f()});`, `${x}.${f()} = 1;`, `${x}.${m()}();`, `${x}();`, `G.p = ${x};`, `look(arguments[0]);`, "look(this);", "G.p = this;", `{ const z = ${x}; look(z); }`, `{ const z = { ${x} }; look(z); }`,
      `if (c()) this.p = ${x};`, `if (c()) look(${x});`, `delete ${x}.${f()};`, `${x}?.${m()}();`, `[${x}.${f()}] = [1];`, `for (${x}.${f()} of [1]);`, `${x}.${f()}++;`, `${x} = 1;`, "return G;", "return;", `(() => look(${x}))();`, "c();", "r(1);"]);
  };
  const keeping = helpers.map((name, i) => {
    const up = i > 0 && r.below(3) === 0 ? helpers[r.below(i)]! : r.below(2) ? shared : undefined, members: string[] = [];
    if (r.below(4) === 0) members.push(r.pick([`p;`, `q = 1;`, `q = v();`, `q = look(this);`, `q = () => look(this);`, `set p(x) { look(x); }`, `set q(x) { look(this); }`, `["w" + v()] = 1;`, `accessor q = 1;`, `static q = 1;`]));
    if (!up || r.below(3)) {
      const first = r.pick(["x", "x", "x", "x", "x", "x = 1", "readonly p", "...x", "{ x }"]), params = [/^(?:readonly|\.\.\.)/.test(first) ? first : `${first}`, ...(first.startsWith("...") ? [] : [r.pick(["y", "y", "y = 1", "y = look(x)", "y = x", "readonly q", "...y"])])];
      const text = Array.from({ length: 1 + r.below(3) }, () => within(i)).join(" ").replace(/\bx\b/g, first === "readonly p" ? "p" : "x").replace(/\by\b/g, params[1] === "readonly q" ? "q" : "y");
      members.push(`constructor(${params.join(", ")}) { ${up ? `${r.below(6) ? "" : "c(); "}super(${r.pick(["", "x", "1, x", "() => look(x)", "() => look(this)", "y", "x, y", "...[x]"]).replace(/\bx\b/g, first === "readonly p" ? "p" : "x").replace(/\by\b/g, params[1] === "readonly q" ? "q" : params[1] ? "y" : "x")}); ` : ""}${text} }`);
    }
    return r.below(12) ? `class ${name}${up ? ` extends ${up}` : ""} { ${members.join(" ")} }` : `const ${name} = class${up ? ` extends ${up}` : ""} { ${members.join(" ")} };`;
  });
  // ----- what is looked at
  const given = (): string => Array.from({ length: 1 + r.below(2) }, () => r.pick(["this", "this", "this", "(this)", "() => look(this)", `() => r(this.${f()})`, "1", "v()", `r(this.${f()})`, "...[this]", `new ${r.pick(helpers)}(this)`, "[this]"])).join(", ");
  const value = (): string => r.pick(["v()", "v()", "1", "this", "(this)", "() => look(this)", "function () { look(this); }", `new ${r.pick(helpers)}(${given()})`, `new ${r.pick(helpers)}(${given()})`, `new ${r.pick(helpers)}(${given()})`, `r(this.${f()})`, `this.${m()}()`, "[this]", "c() ? this : 1", "look(this)"]);
  const step = (depth: number): string => {
    if (r.below(3)) return `this.${f()} = ${value()};`;
    if (depth < 2 && r.below(2)) return r.pick([() => `if (c()) { ${steps(depth + 1)} } else { ${steps(depth + 1)} }`, () => `if (c()) ${step(depth + 1)}`, () => `{ ${steps(depth + 1)} }`, () => `if (r(this.${f()})) { ${steps(depth + 1)} }`, () => `for (let i = 0; i < 2; i++) { ${steps(depth + 1)} }`])();
    return r.pick([`this.${m()}();`, `this.${m()}();`, `(this.${m()})();`, `this.${m()}?.();`, `r(this.${f()});`, "look(this);", "if (c()) return;", "if (c()) throw 1;", `this[${JSON.stringify(f())}] = 1;`, "c();", `this.${m()}\`\`;`, `super.${m()}?.();`, "G.p = this;", `this.${m()} = () => look(this);`]);
  };
  const steps = (depth: number): string => Array.from({ length: 1 + r.below(3) }, () => step(depth)).join(" ");
  const looked = owners.map((name, i) => {
    const theirs = i === 0 && r.below(4) === 0 ? r.pick([...THEIRS]) : undefined, up = theirs ? theirs[0] : i > 0 && r.below(2) ? owners[r.below(i)]! : r.below(2) ? shared : undefined, members: string[] = [];
    // (what it is given one of the library's may put into itself by a method, or keep under a name)
    const fills = [...theirs ? [theirs] : [], ...i > 0 ? THEIRS : []].flatMap(([, , by]) => (by && r.below(theirs ? 3 : 9) === 0 ? [by] : []));
    if (fills.length) members.push(r.pick([`${fills[0]}(x, y) { r(this.${f()}); return super.${fills[0]}(x, y); }`, `${fills[0]}(x, y) { look(this); return this; }`, `get ${fills[0]}() { look(this); return super.${fills[0]}; }`, `${fills[0]}(x, y) { return this; }`]));
    if (theirs?.[0] === "SuppressedError" && r.below(2)) members.push(`${f()} = ${r.pick(["look(this.error)", "r(this.error)", "this.error"])};`);
    for (const k of own) if (r.below(4) === 0) members.push(r.pick([`${k};`, `${k} = ${value()};`, `${k} = v();`, `static ${k} = 1;`]));
    if (r.below(12) === 0) members.push(r.pick([`set ${f()}(x) { look(this); }`, `get ${f()}() { return 1; } set ${f()}(x) { }`, `["w" + v()]() { }`, `static { look(this); }`]));
    for (const k of [`m${n}`, `n${n}`]) if (r.below(5) < 2) members.push(`${r.pick(["", "", "", "", "", "", "", "async ", "*", "static "])}${method(k)}`);
    if (r.below(8)) {
      const property = r.below(5) === 0 ? r.pick([`readonly ${f()} = 1`, `readonly ${f()} = 1`, `readonly m${n} = () => 1`]) : "z = 1";
      members.push(`constructor(${property}) { ${up ? `${r.below(6) ? "" : `this.${m()}(); `}super(${theirs && r.below(4) ? theirs[1] : r.pick(["", "", theirs?.[2] ? "" : "v()", theirs?.[2] ? "" : "() => look(this)", theirs?.[2] ? "" : "z"]).replace("z", property === "z = 1" ? "z" : "")}); ` : ""}${steps(0)} }`);
    }
    return `class ${name}${up ? ` extends ${up}` : ""} { ${members.join(" ")} }`;
  });
  return [...(shared ? [`class ${shared} { ${method(`m${n}`)} ${method(`n${n}`)} }`] : []), ...keeping, ...looked, ...owners.map((o) => `look(new ${o}());`)].join("\n");
}

/** What Node shows: of which class an instance was seen without a field that it is born with, and which. */
function seen(text: string, born: ReadonlyMap<string, readonly string[]>, r: Random): string | undefined {
  // (a parameter that is a property, as TypeScript writes it. A field that is only declared holds NONE at first, so that it is told
  // from one that was given undefined; what is deleted is followed elsewhere; and an async function runs at once like any other)
  const js = ts.transpile(text, { target: ts.ScriptTarget.ES2022, useDefineForClassFields: true }).replace(/\br\((\w+)\.(\w+)\)/g, 'r($1, "$2")').replace(/^(\s+)([abdpq]\d*);$/gm, "$1$2 = NONE;")
    .replace(/\bdelete (\w+)\.(\w+)/g, 'gone($1, "$2")').replace(/^(\s+)async /gm, "$1"), NONE = {}, deleted = new WeakMap<object, Set<string>>(), names = [...text.matchAll(/^(?:class|const) (\w+)/gm)].map(([, name]) => name!), of = new Map<object, string>();
  let wrong: string | undefined, depth = 0, steps = 0;
  const lacks = (o: object, ks?: readonly string[]): void => {
    const name = of.get(Object.getPrototypeOf(o) as object), all = name === undefined ? [] : born.get(name) ?? [];
    for (const k of ks?.filter((x) => all.includes(x)) ?? all) if (!deleted.get(o)?.has(k) && (Object.getOwnPropertyDescriptor(o, k) ?? { value: NONE }).value === NONE) wrong ??= `${name} is not born with ${k}`;
  };
  const look = (x: unknown): number => {
    const all = new Set<unknown>([x]);
    if (++steps > 1000) throw steps;
    depth++;
    try {
      if (depth < 4) for (const o of all) {
        if (o === null || (typeof o !== "object" && typeof o !== "function") || o === G || names.includes((o as Function).name)) continue;
        if (typeof o === "function") { try { (o as () => void)(); } catch { } } else lacks(o);
        for (const d of Object.values(Object.getOwnPropertyDescriptors(o))) all.add(d.value);
      }
    } finally { depth--; }
    return 1;
  };
  const G = { set p(x: unknown) { look(x); }, set q(x: unknown) { look(x); } };
  let made: [string, new () => object][] = [];
  const gone = (o: object, k: string): boolean => { deleted.set(o, (deleted.get(o) ?? new Set()).add(k)); return Reflect.deleteProperty(o, k); };
  const start = `const [c, v, r, look, G, tell, NONE, gone] = given;\n${js.replace(/^look\(new .*$/gm, "")}\ntell([${names.map((x) => `[${JSON.stringify(x)}, ${x}]`).join(", ")}]);`;
  new Function("given", start)([() => { if (++steps > 1000) throw steps; return r.below(2) === 0; }, () => 1, (o: unknown, k?: string) => { if (k !== undefined && typeof o === "object" && o !== null) lacks(o, [k]); return 1; }, look, G, (all: typeof made) => { made = all; for (const [name, f] of all) of.set(f.prototype as object, name); }, NONE, gone]);
  for (const [name, f] of made) if (name.startsWith("O")) for (let i = 0; i < 24 && wrong === undefined; i++) { depth = steps = 0; try { look(new f()); } catch { } }
  return wrong;
}

/** So many fields are the instances born with, in all. Where that is less, the lowering has got more careful than it was; where
 *  it is more, it sees more. Is it meant? */
const BORN = 1607;
/** (What the library itself gives its own: reading that gives no undefined, but an error has its name from above. And what `accessor x` keeps
 *  its value under nobody can look at.) */
const OF_THE_LIBRARYS: ReadonlySet<string> = new Set(["name", "message", "stack", "error", "suppressed", "errors"]);
export function wrongBorn(from = 1, many = 500): string[] {
  const r = new Random(from), texts = Array.from({ length: many }, (_, n) => classes(r, n)), born = new Map<string, readonly string[]>(), wrong: string[] = [];
  // (a method whose name is worked out may be any class's prototype to the lowering, which then takes no method for the class's own: those by themselves)
  const loose = (t: string): boolean => t.includes('["w" + v()]() {');
  for (const some of [texts.filter((t) => !loose(t)), texts.filter(loose)]) {
    const { program, source } = load("born.ts", HEAD + some.join("\n")), made = lower(program, source);
    for (const [n, id] of made.classOf) if (ts.isClassDeclaration(n) || ts.isVariableDeclaration(n.parent)) born.set((ts.isClassDeclaration(n) ? n : n.parent as ts.VariableDeclaration).name!.getText(source), made.program.classes[id]!.born.filter((k) => !OF_THE_LIBRARYS.has(k) && !k.startsWith("\ue001")));
  }
  for (const t of texts) { const w = seen(t, born, r); if (w !== undefined) wrong.push(`${w}:\n${t}`); }
  const all = [...born].reduce((s, [, ks]) => s + ks.length, 0);
  if (from === 1 && all !== BORN) wrong.push(`the instances are born with ${all} fields, not ${BORN}`);
  return wrong;
}

/** A class that may show itself while it is made, and one above it that may have accessors under the same names. */
function ofItsOwn(r: Random, n: number): string {
  const own = ["a", "b", "d"].map((k) => `${k}${n}`), f = (): string => r.pick(own), name = `S${n}`, up = r.below(3) === 0 ? `U${n}` : undefined, me = (): string => r.pick(["this", "this", "this", name]);
  const maker = r.below(3) === 0, body = (): string => r.pick(["return 1;", "return 1;", `return r(${me()}.${f()});`, "look(this); return 1;", `this.${f()} = 1; return 1;`, `return this.${f()};`]);
  const value = (): string => r.pick([() => "1", () => "1", () => "v()", () => "v()", me, () => `[${me()}]`, () => `{ s: ${me()} }`, () => `() => look(${me()})`, () => `() => r(${me()}.${f()})`, () => "function () { look(this); }", () => `look(${me()})`, () => `r(${me()}.${f()})`,
    () => `${me()}.${f()}`, () => `${me()}.${f()} + 1`, () => `look(${me()}.${f()})`, () => `${me()}.m${n}()`, () => `${me()}.${f()}?.()`, () => `(${me()}.${f()})?.()`, () => `new ${name}()`, () => `new ${name}(${me()})`, () => `[new ${name}(1)]`, () => `super.${f()}`, () => `super.${f()}`, () => `super.m${n}?.()`, () => `${me()}.${f()}()`, () => `v(${me()}.${f()}, class extends ${me()} { })`, () => `v(class extends look(${me()}) { })`,
    () => `class { static z = look(${name}); }`, () => `class { static z = v(); }`, () => `delete this.${f()}`, () => `c() ? 1 : ${me()}`, () => `${me()}.${f()}\`x\``, () => `(() => look(${me()}))()`])();
  const step = (deep: number): string => (r.below(3) ? `${me()}.${f()} = ${value()};` : r.pick([() => `if (c()) ${step(deep + 1)}`, () => `{ ${step(deep + 1)} ${step(deep + 1)} }`, () => `look(${me()});`, () => `c();`, () => `${me()}["${f()}"] = 1;`, () => `[${me()}.${f()}] = [1];`, () => `r(${me()}.${f()});`, () => `for (${me()}.${f()} of [1]);`, () => `x${deep}: { if (c()) break x${deep}; ${step(deep + 1)} }`])());
  const members = Array.from({ length: 1 + r.below(5) }, () => r.pick([() => `static ${f()} = ${value()};`, () => `static ${f()} = ${value()};`, () => `static ${f()} = ${value()};`, () => `static ${f()};`, () => `static { ${Array.from({ length: 1 + r.below(2) }, () => step(0)).join(" ")} }`,
    () => `static ${r.pick([`m${n}`, `m${n}`, f()])}() { ${body()} }`, () => `static get ${f()}() { ${body()} }`, () => `static set ${f()}(x) { ${body().replace(/return [^;]*;/, "")} }`, () => `static accessor ${f()} = ${value()};`, () => `static ["w" + v()] = ${value()};`,
    () => `get g() { return r(${name}.${f()}); }`, () => `k = ${r.pick(["this.g", "1", "v()", `r(${name}.${f()})`, "look(this)", `this.i()`])};`, () => `i() { return r(${name}.${f()}); }`])());
  if (maker) members.push(`constructor(x) { ${r.pick(["this.k = 1;", "this.k = x;", "look(x);", "look(this);", `r(${name}.${f()});`, "look(new.target);", "this.k = this.constructor;", `{ const z = this.constructor; r(z.${f()}); }`, "this.k = this.g;", "this.i?.();", "c();"])} }`);
  // (an accessor is written twice in a class only by its two halves)
  const seen = new Set<string>(), once = members.filter((m) => { const k = /^static (?:get |set |accessor )?(\w+)|^(?:get )?(k|i|g|constructor)\b/.exec(m), w = k?.[1] ?? k?.[2]; return w === undefined || !seen.has(w) && (seen.add(w), true); });
  const above = up === undefined ? "" : `class ${up} { ${[`static m${n}() { ${body().replaceAll(name, "this")} }`, `static set ${f()}(x) { }`, `static get ${f()}() { look(this); return 1; }`, `static ${f()} = 1;`, "constructor() { look(this); }"].filter(() => r.below(2)).join(" ")} }\n`;
  return `${above}class ${name}${up ? ` extends ${up}` : ""} { ${once.join(" ")} }`;
}
/** What Node shows: which class was seen without something that it has from its beginning on. */
function shown(text: string, name: string, statics: readonly string[], r: Random): string | undefined {
  const js = ts.transpile(text, { target: ts.ScriptTarget.ES2022, useDefineForClassFields: true }).replace(/\br\((\w+)\.(\w+)\)/g, 'r($1, "$2")').replace(/^(\s+static [abd]\d+);$/gm, "$1 = NONE;").replace(/\bdelete (\w+)\.(\w+)/g, 'gone($1, "$2")'), NONE = {}, deleted = new Set<string>();
  let wrong: string | undefined, depth = 0, steps = 0;
  const lacks = (x: unknown, ks: readonly string[]): void => {
    if (typeof x === "function" && x.name === name) for (const k of ks) if (!deleted.has(k) && (Object.getOwnPropertyDescriptor(x, k) ?? { value: NONE }).value === NONE) wrong ??= `${name} has no ${k} from its beginning on`;
  };
  const look = (x: unknown): number => {
    if (++steps > 300) throw steps;
    if (x === null || (typeof x !== "object" && typeof x !== "function") || depth > 3) return 1;
    depth++;
    try {
      lacks(x, statics);
      const called = typeof x === "function" ? (x as () => void).name : undefined;
      if (called === undefined) look(x.constructor); else if (!/^[SU]\d/.test(called)) { try { (x as () => void)(); } catch { } }
      if (called === undefined || called === name) for (const d of Object.values(Object.getOwnPropertyDescriptors(x))) if (d.value !== undefined && d.value !== NONE) look(d.value);
    } finally { depth--; }
    return 1;
  };
  const gone = (o: object, k: string): boolean => { deleted.add(k); return Reflect.deleteProperty(o, k); };
  const run = new Function("given", `const [c, v, r, look, NONE, gone] = given;\n${js}\nlook(${name});`);
  for (let i = 0; i < 8 && wrong === undefined; i++) {
    depth = steps = 0; deleted.clear();
    try { run([() => { if (++steps > 300) throw steps; return r.below(2) === 0; }, () => 1, (o: unknown, k?: string) => { if (k !== undefined && statics.includes(k)) lacks(o, [k]); return 1; }, look, NONE, gone]); } catch { }
  }
  return wrong;
}
/** (Counted as those above.) */
const STATICS = 349;
export function wrongStatics(from = 1, many = 500): string[] {
  const r = new Random(from), texts = Array.from({ length: many }, (_, n) => ofItsOwn(r, n)), { program, source } = load("born.ts", HEAD + texts.join("\n")), made = lower(program, source), wrong: string[] = [];
  let all = 0;
  for (const [n, id] of made.classOf) if (ts.isClassDeclaration(n) && n.name!.text.startsWith("S")) {
    const name = n.name!.text, statics = (made.program.classes[id]!.statics ?? []).filter((k) => !k.startsWith("\ue001")), text = texts[Number(name.slice(1))]!, w = shown(text, name, statics, r);
    all += statics.length;
    if (w !== undefined) wrong.push(`${w}:\n${text}`);
  }
  if (from === 1 && all !== STATICS) wrong.push(`the classes have ${all} names from their beginning on, not ${STATICS}`);
  return wrong;
}

/** A function that makes something and gives it more names behind that, and shows it or not: an object, or a function. */
function givesMore(r: Random, n: number): string {
  const own = ["a", "b", "d"].map((k) => `${k}${n}`), f = (): string => r.pick(own), O = `O${n}`, code = (): string => r.pick([`r(${O}.${f()})`, `r(${O}.${f()})`, `look(${O})`, "1"]), has = [`h${n}`, `i${n}`], fn = [`F${n}`, `E${n}`], who = (): string => r.pick([...has, ...has, ...fn]);
  const value = (): string => r.pick([() => "1", () => "1", () => "v()", () => "v()", () => O, () => `() => ${code()}`, () => `() => ${code()}`, () => `() => ${who()}()`, () => `{ s: ${O} }`, () => `{ m() { return ${code()}; } }`, () => `{ get s() { return ${code()}; } }`, () => `[() => ${code()}]`, () => `look(${O})`,
    () => `r(${O}.${f()})`, () => who(), () => who(), () => `${who()}()`, () => `look(${who()})`, () => `[${who()}]`, () => `(G.z = ${who()})`, () => `(G.z = () => ${code()})`, () => `new (class { x = ${code()}; })()`, () => `class { static x = ${code()}; }`, () => `class { x = ${code()}; }`, () => `c() ? 1 : ${O}`,
    () => "stop()", () => `{ ...{ get s() { return ${code()}; } } }`, () => `{ [${who()}()]: 1 }`, () => `[...[${O}]]`, () => "function () { look(this); }", () => `(() => ${code()})()`, () => `${O}.${f()}`, () => `${who()} ?? 1`, () => `\`${"$"}{v()}\``])();
  const free = [...has], step = (deep: number): string => (r.below(5) < 2 ? `${O}.${f()} = ${value()};` : r.pick([() => `Object.assign(${O}, { ${f()}: ${value()}, ${f()}: ${value()} });`, () => `Object.assign(${O}, { ${f()}: ${value()} }, { ${f()}: ${value()} });`, () => `Object.assign(${O}, { get ${f()}() { return ${code()}; }, ${f()}: 1 });`,
    () => { const k = deep ? undefined : free.pop(); return k ? `${r.pick(["const", "const", "let", "var"])} ${k} = ${value()};` : `${O}.${f()} = 1;`; }, () => { const k = deep ? undefined : free.pop(); return k ? `const ${k} = ${value()};` : "v();"; }, () => `look(${O});`, () => "look(G);", () => `${who()}();`, () => `if (c()) ${step(deep + 1)}`,
    () => `if (c()) return ${r.pick([O, who(), "1"])};`, () => "if (c()) stop();", () => `G.z = () => ${code()};`, () => `G.z = ${O};`, () => `try { ${step(deep + 1)} } catch { }`, () => `for (const z of [1]) ${step(deep + 1)}`, () => "v();", () => `delete ${O}.${f()};`, () => `{ ${step(deep + 1)} }`, () => `${r.pick([O, who()])};`])());
  const arrow = (): string => r.pick([`() => ${code()}`, `function () { return ${code()}; }`, `function () { return r(this.${f()}); }`, `Object.assign(() => ${code()}, { ${f()}: ${value()} })`]);
  const made = r.pick([() => `const ${O} = { me: ${n} };`, () => `const ${O} = { me: ${n} };`, () => `const ${O} = { me: ${n}, ${f()}: ${value()} };`, () => `const ${O} = { me: ${n}, m() { return r(this.${f()}); } };`, () => `const ${O} = { me: ${n}, set ${f()}(x) { look(this); } };`, () => `const ${O} = { me: ${n}, __proto__: { set ${f()}(x) { look(this); } } };`,
    () => `let ${O} = { me: ${n} };`, () => `const ${O} = ${arrow()};`, () => `const ${O} = ${arrow()};`, () => `const ${O} = ${arrow()};`, () => `function ${O}() { return ${code()}; }`, () => `function ${O}() { return ${code()}; }`, () => `const ${O} = { me: ${n} }, j${n} = ${value()};`])();
  const steps = Array.from({ length: 1 + r.below(6) }, () => step(0)), before = r.below(4) ? [] : [r.pick([step(0), "v();", `const j = () => ${code()};`, `${who()}();`])];
  const all = [...before, made, ...steps, `return ${r.pick([O, "1", who()])};`];
  for (const k of fn) if (r.below(2)) all.splice(r.below(all.length), 0, `function ${k}() { return ${r.pick([code(), code(), `${who()}()`])}; }`);
  return `function T${n}() { ${all.join(" ")} }`;
}
/** What Node shows: was the thing seen without a name that it has from its beginning on? (`look` calls whatever it finds.) */
function seenWithout(text: string, n: number, names: readonly string[], r: Random): string | undefined {
  const js = text.replace(/\br\((\w+)\.(\w+)\)/g, 'r($1, "$2")').replace(/\bdelete (\w+)\.(\w+)/g, 'gone($1, "$2")'), deleted = new Set<string>();
  let wrong: string | undefined, depth = 0, steps = 0;
  const lacks = (x: any, ks: readonly string[]): void => {
    if (!(typeof x === "function" ? x.name === `O${n}` : typeof x === "object" && x !== null && Object.hasOwn(x, "me"))) return;
    for (const k of ks) if (!deleted.has(k) && !Object.hasOwn(x, k)) wrong ??= `O${n} has no ${k} from its beginning on`;
  };
  const look = (x: any): number => {
    if (++steps > 400) throw steps;
    if (x === null || (typeof x !== "object" && typeof x !== "function") || depth > 4) return 1;
    depth++;
    try {
      lacks(x, names);
      if (typeof x === "function") { try { look(/^class/.test(Function.prototype.toString.call(x)) ? new x() : x()); } catch { } }
      for (const k of Object.keys(x)) { try { look(x[k]); } catch { } }
    } finally { depth--; }
    return 1;
  };
  for (let i = 0; i < 10 && wrong === undefined; i++) {
    depth = steps = 0; deleted.clear();
    const G = {}, given = [(): boolean => { if (++steps > 400) throw steps; return r.below(2) === 0; }, () => 1, (o: unknown, k?: string) => { if (k !== undefined && names.includes(k)) lacks(o, [k]); return 1; }, look, G, (o: object, k: string) => { deleted.add(k); return Reflect.deleteProperty(o, k); }, () => { throw new Error(); }];
    try { new Function("given", `"use strict"; const [c, v, r, look, G, gone, stop] = given; ${js}; let x; try { x = T${n}(); } finally { look(G); } look(x);`)(given); } catch { }
  }
  return wrong;
}
/** (Counted as those above.) */
const GIVEN = 664;
export function wrongSoon(from = 1, many = 1000): string[] {
  const r = new Random(from), texts = Array.from({ length: many }, (_, n) => givesMore(r, n)), { program, source } = load("born.ts", `${HEAD}const stop = () => { throw new Error(); };\n${texts.join("\n")}`), made = lower(program, source), wrong: string[] = [], names = new Map<string, readonly string[]>();
  for (const { code } of made.program.fns) for (const i of code) if (i[0] === "obj" || i[0] === "fn") {
    let e = made.places[i[1]]!.node;
    while (e && !ts.isVariableDeclaration(e) && !ts.isFunctionDeclaration(e) && e.parent && (ts.isParenthesizedExpression(e.parent) || ts.isVariableDeclaration(e.parent) || ts.isCallExpression(e.parent) && e.parent.arguments[0] === e)) e = e.parent;
    const name = e && (ts.isVariableDeclaration(e) || ts.isFunctionDeclaration(e)) ? e.name?.getText(source) : undefined;
    if (name && /^O\d/.test(name)) names.set(name, (i[0] === "fn" ? made.program.fns[i[2]]!.born ?? [] : made.program.shapes[i[2] ?? 0]!).filter((k) => k !== "me" && !k.startsWith("\ue001")));
  }
  texts.forEach((text, n) => { const w = seenWithout(text, n, names.get(`O${n}`) ?? [], r); if (w !== undefined) wrong.push(`${w}:\n${text}`); });
  const all = [...names].reduce((s, [, ks]) => s + ks.length, 0);
  if (from === 1 && all !== GIVEN) wrong.push(`the things have ${all} names from their beginning on, not ${GIVEN}`);
  return wrong;
}
if (process.argv[1]?.endsWith("/born.ts")) { const [from, many] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 500)], w = [...wrongBorn(from, many), ...wrongStatics(from, many), ...wrongSoon(from, many)]; console.log(w.length, w.sort((a, b) => a.length - b.length).slice(0, 6).join("\n\n")); }
