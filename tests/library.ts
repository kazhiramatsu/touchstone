// Every function of the library that has a translation (src/library.ts), with an object of a class of its own at every
// position.    node tests/library.ts [NAME...]
//
// Each object says when its `toString` or `valueOf` runs and what `this` is there, so that a conversion that the
// translation leaves out is a value that the certificate does not have. A new entry is tried without anything being
// written for it.
import { fileURLToPath } from "node:url";
import { checkSource, load } from "../src/check.ts";
import { keeper } from "./kept.ts";
import { shared } from "./share.ts";
import { ASYNC_ITERATOR, ITERATOR } from "../src/ir.ts";
import { ASYNC_GENERATOR, EACH, ERRORS, GENERATOR, HELPER, arrayCalls, libraryCalls, libraryClasses, libraryConstants, libraryNews, outsideCalls, stringCalls } from "../src/library.ts";
import { nodeCalls, nodeConstants, nodeNews } from "../src/node.ts";
import { observe } from "../src/observe.ts";

/** A program in the making: `object()` is an instance of a new class, every other one of which answers itself when it is
 *  asked for a text or a number. */
class Maker {
  private readonly classes: string[] = [];
  private readonly lines: string[] = [];
  object(): string {
    const i = this.classes.length + 1, itself = i % 2 ? "valueOf" : "toString", value = i % 2 ? "toString" : "valueOf";
    this.classes.push(`class K${i} { ${i % 3 ? "" : `static get name(): any { console.log("name", typeof this); return "K${i}"; } `}id: number = ${i}; ${value}(): any { console.log("${value}", this.id); return ${i % 2 ? `"${i}"` : i}; } ${itself}(): any { console.log("${itself}", this.id); return this; } }`);
    return `new K${i}() as any`;
  }
  /** "K" stands for such an object. */
  args(as: readonly string[]): string { return as.map((a) => a.replace(/\bK\b/g, () => this.object())).join(", "); }
  line(s: string): void { this.lines.push(`try { ${s} } catch (e) { console.log("it throws"); }`); }
  text(): string { return [...this.classes, ...this.lines].join("\n") + "\n"; }
}
/** The programs by their names. */
export const libraryPrograms = new Map<string, string>();
const program = (name: string, fill: (m: Maker) => void): void => { const m = new Maker(); fill(m); libraryPrograms.set(name, m.text()); };

const back = "((a: any, b: any, c: any, d: any): any => a)", gives = (m: Maker): string => `((a: any, b: any): any => ${m.object()})`;
/** Goes through what a call gives, if that can be iterated, one step into each part. */
const through = (r: string): string => `if (typeof ${r} === "object" && ${r} !== null && (${r} as any)[Symbol.iterator]) for (const x of ${r} as any) { void x; if (Array.isArray(x)) void [x[0], x[1]]; }`;
/** The arguments with "K" for such an object, "F" for a function that gives its first argument, "G" for one that gives such
 *  an object, and "ASKED" for options that say when they are read. */
const filled = (m: Maker, as: readonly string[]): string => as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a.replace(/\bASKED\((\w+): (.*)\)$/, '{ get $1(): any { console.log("$1"); return $2; } }')]))).join(", ");
/** The arguments as they are, all of them from a spread, and from a spread behind the first. */
const ways = (m: Maker, as: readonly string[]): string[] => [filled(m, as), ...(as.length ? [`...([${filled(m, as)}] as any)`] : []), ...(as.length > 1 ? [`${filled(m, as.slice(0, 1))}, ...([${filled(m, as.slice(1))}] as any)`] : [])];
/** What has a rule only where its argument is written out. */
const WRITTEN = ["Object.create", "Symbol.for", "Error.captureStackTrace"];
/** What no program can have as a value. */
const NAMED = /^Array$|Array\.(from|of)$|^Symbol(\.for)?$|^Object\.create$|^Error\.capture|^Date$|^RegExp$|Error$|^Promise\./;
const ITERABLES = [["[K]"], ["[K]", "F"], ["[K]", "G"], ["[K]", "G", "K"], ["[K, K]", "undefined"], ["new Set([K])"], ["new Map([[K, K]])", "F"], ['"ab"'], ["5"], ["{ length: K, 0: K }"], ["{ get length(): any { return K; }, get 0(): any { return K; } }", "G"], ["{ [Symbol.iterator]: () => [K].values() }"], ["new Int8Array(2)", "F"], ["K"]];
const given: Record<string, string[][]> = {        // what they take only so, or ask for more than others
  "JSON.parse": [["K"], ['"[1]"'], [`'{ "a": [1, "b"] }'`, "(function (this: any, k: any, v: any): any { console.log(typeof this, k); return v; })"], ['"[1]"', "() => 1"], ['"1"', "K"]], "Object.keys": [["K"], ['"ab"'], ["[K]"]],
  "JSON.stringify": [["1"], ['"a"', "undefined", "2"], ["undefined"], ["K"], ["[K, [K]]"], ["{ a: K, b: { c: K } }", "F"], ["{ toJSON(k: any): any { console.log(k, this === undefined); return K; } }"], ["{ a: { toJSON(): any { return { b: K }; } } }"], ["{ get a(): any { console.log(\"a\"); return K; } }"],
    ["[K]", "(function (this: any, k: any, v: any): any { console.log(typeof this, k); return v; })"], ["{ a: K }", "G"], ["{ a: K, id: 1 }", '["id", K]', "K"], ["new Map([[K, K]])"], ["new Date(0)"], ["new Int8Array(2)", "F"], ["() => K"]],
  setTimeout: [["F", "K", "1", '"b"'], ["G"], ["F", "0"]], setInterval: [], queueMicrotask: [["F"]], clearTimeout: [["1"], ["setTimeout(() => 1, 5)"]], clearInterval: [["undefined"]],
  "Object.assign": [["K"], ["{}", "K"], ["K", "K", "undefined"], ["{ a: K }", "{ get a(): any { console.log(1); return K; } }", "null", '"ab"', "5"], ['"a"', "{}"], ["undefined", "K"], ["new Map()", "{ a: K }"]],
  "Object.fromEntries": [["[[K, K]]"], ["[[K, K], [1, K]]"], ["new Map([[K, K]])"], ["[K]"], ["5"], ["undefined"], ["[[K, K]].values()"]],
  "Object.values": [["K"], ["[K, K]"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ['"ab"'], ["1"], ["new Int8Array(2)"]], "Object.entries": [["K"], ["[K, K]"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ['"ab"']],
  "Object.hasOwn": [["K", "K"], ["{ a: 1 }", '"a"']], "Object.create": [["null"]], "Symbol.for": [['"a"'], ['"a"', "K"], ["`b`"]], "Error.captureStackTrace": [["{}"], ["K"], ["{}", "K"]], "Array.from": ITERABLES,
  Array: [[], ["3"], ["-1"], ["K"], ["K", "K"], ["1", "K"], ["undefined"], ["[K]"]],
  "BigInt.asIntN": [["8", "255n"], ["K", "1n"], ["8", "K"], ["K", "K"], []],
  "BigInt.asUintN": [["8", "255n"], ["K", "1n"], ["8", "K"], ["K", "K"], []],
  "ArrayBuffer.isView": [["new Uint8Array(2)"], ["new ArrayBuffer(4)"], ["K"], ["1"], []],
  RegExp: [['"a+"', '"gi"'], ["K", "K"], ["/a+/g"], ["/a+/g", '"i"'], ["undefined", '"g"'], []],
  "RegExp.escape": [['"a.b"'], ["K"], ["1"], []],
  "Response.error": [[]],
  "Response.json": [["{ a: K }"], ["K", "ASKED(status: 201)"], ['"x"', "{ headers: { a: K } }"], []],
  "Response.redirect": [['"http://example.com/"'], ['"http://example.com/"', "301"], ["K", "K"], []],
  structuredClone: [["1"], ['"a"'], ["null"], ["undefined"], ["K"], ["[K, 1]"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ["new Date(5)"], ["new Map([[K, K]])"], ["new Set([K])"], ["new TypeError(\"e\")"], ["new Uint8Array(2)"], ["new RegExp(\"a\", \"g\")"], ["new Blob([\"a\"])"], ["new File([\"a\"], \"f.txt\")"], ["new Headers()"], ["{ a: 1 }", "{ get transfer(): any { console.log(\"t\"); return []; } }"], []],
  "Atomics.isLockFree": [["K"], ["4"]], "Atomics.wait": [["new Int32Array(new SharedArrayBuffer(8))", "K", "1", "K"]],
  ...Object.fromEntries(["load", "store", "add", "sub", "and", "or", "xor", "exchange", "compareExchange", "notify"].map((k) => [`Atomics.${k}`, [["new Int32Array(new SharedArrayBuffer(8))", "K", "K", "K"], ["new Int32Array(4)", "0", "1", "2"], ["K", "K"]]])),
  ...Object.fromEntries([...libraryCalls.keys()].filter((k) => /Array\.from$/.test(k) && k !== "Array.from").map((k) => [k, ITERABLES])),
  // (what a promise is settled with is waited for below: a thenable, another promise, and what rejects)
  "Promise.resolve": [["K"], ["Promise.resolve(K)"], ["{ then(ok: any): void { ok(K); } }"], ["{ then: K }"], []], "Promise.reject": [["K"], []], "Promise.withResolvers": [[]],
  // (a race of nothing never ends)
  ...Object.fromEntries(["all", "allSettled", "race", "any"].map((k) => [`Promise.${k}`, [["[K, Promise.resolve(K)]"], ["[Promise.reject(K), K]"], ...(k === "race" ? [] : [["[]"]]), ["new Set([K])"], ["5"], []]])),
  "Promise.try": [["F", "K"], ["G"], ["() => { throw K; }"], ["() => Promise.resolve(K)"], ["K"], []],
};
for (const f of libraryCalls.keys()) program(f, (m) => {
  if (f.startsWith("console.")) {
    for (const as of [["K"], ['"a"', "K"], ["1", "K"], ["[1]", "K"], ["null", "K"], ["`a`", "K"], ["-1", "K"], ["typeof 1", "K"], ["K", "1"], ...["%s", "%d", "%i", "%f", "%o", "%O", "%c", "%%", "%s %s"].flatMap((p) => [[`"${p}"`, "K"], [`"${p}"`, "[K]"], [`"${p}"`, "K", "K"]])]) m.line(`${f}(${m.args(as)});`);
  } else if (f.startsWith("Promise.")) {
    for (const as of given[f]!) for (const args of ways(m, as)) m.line(`const r: any = ${f}(${args}); console.log(typeof r); const v: any = await Promise.resolve(r).then((x: any) => x, (e: any) => e); console.log(typeof v); ${through("v")}`);
  } else for (const as of given[f] ?? [["K"], ['"a"', "K"], ["1", "K"], ["K", "K"], ["1", "2", "K"], ["[K]"], [], ["undefined"]]) for (const args of WRITTEN.includes(f) ? [filled(m, as)] : ways(m, as)) m.line(`const r: any = ${f}(${args}); console.log(typeof r); ${through("r")}`);
});
// the same functions as values
for (const f of [...libraryCalls.keys(), ...[...nodeCalls.keys()].filter((k) => k === "Buffer.isBuffer")]) if (!NAMED.test(f)) program(`${f} as a value`, (m) => {
  m.line(`const f: any = ${f}; console.log(typeof f, typeof f.name, f === ${f});`);
  for (const as of (given[f] ?? [["K"], ["1", "K"], ['"a"'], []]).slice(0, 4)) for (const args of ways(m, as)) m.line(`const f: any = ${f}, r: any = f(${args}); console.log(typeof r); ${through("r")}`);
  if (!/^(set|clear|queueMicrotask)/.test(f)) m.line(`const r: any = [${m.args(["K", "K"])}].map(${f} as any); console.log(r.length); for (const x of r) console.log(typeof x);`);
});
const call = (k: string): string => (k === ITERATOR ? "[Symbol.iterator]" : k === ASYNC_ITERATOR ? "[Symbol.asyncIterator]" : `.${k}`);
for (const f of arrayCalls.keys()) program(`an array's ${f === ITERATOR ? "iterator" : f}`, (m) => {
  for (const as of f === "toLocaleString" ? [[], ["undefined"], ['"en-US"', "ASKED(minimumFractionDigits: 2)"]] : [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["0", "K"], ["K", "K"], ["1", "1", "K"], ["0", "1", "K", "K"], [], ["undefined"], ["undefined", "K"], ["[K]"], ["[K]", "K"]]) {
    const xs = m.args(["K"]), args = filled(m, as);
    m.line(`const xs: any[] = [${xs}, 2, , undefined]; const r: any = (xs as any)${call(f)}(${args}); console.log(typeof r, Array.isArray(r), r === xs, xs.length); for (const x of xs) void x; if (Array.isArray(r) || typeof r === "object" && r !== null && typeof r.next === "function") for (const x of r) void x;`);
  }
});
/** What has no translation yet, whose call is refused. */
const REFUSED = ["union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom"];
const uses = [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["K", "K"], []];
for (const f of stringCalls.keys()) program(`a string's ${f === ITERATOR ? "iterator" : f}`, (m) => {
  for (const as of /^match/.test(f) ? [['"b"'], ["/b/g"], ["/(x)?b/g"], []] : [["K"], ["K", "K"], ['"b"', "K"], ["/(x)?b/g", "F"], ["/(?<n>b)/g", "G"], ['"b"', "F"], ["/b/g", '"$&c"'], [], ["undefined", "undefined"]]) m.line(`const r: any = ("abc" as any)${call(f)}(${filled(m, as)}); console.log(typeof r); ${through("r")}`);
});
for (const f of outsideCalls.keys()) program(`${f} of something from outside`, (m) => {
  if (/^(on|once|addListener)$/.test(f)) m.line(`const p: any = process.stdout; console.log(p.${f}("nothing", ${back}) === p);`);
  else if (f === "postMessage") return;                  // (a port comes from a thread alone)
  else for (const as of f === "sort" ? [["F"], ["G"], []] : [["F"], ["G", "K"], ["F", "K"]]) m.line(`const xs: any = JSON.parse('[1, "a", { "b": [2] }]'), r: any = xs.${f}(${filled(m, as)}); console.log(typeof r, r === xs); ${through("r")}`);
});
for (const [name, { ctor, methods }] of libraryClasses) {
  const pairs = ctor && /Map/.test(name), full = (m: Maker): string => (name === "RegExp" ? 'new RegExp("a+", "g")' : name === "DataView" ? "new DataView(new ArrayBuffer(16))" : name === "Blob" ? `new Blob(["ab", ${m.object()}])` : name === "File" ? 'new File(["ab"], "f.txt")' : name === "Headers" ? 'new Headers([["x-a", "1"], ["x-b", "2"]])' : name === "FormData" ? '(() => { const fd = new FormData(); fd.append("a", "1"); fd.append("f", new File(["hi"], "f.txt")); return fd; })()' : name === "URLSearchParams" ? 'new URLSearchParams("a=1&b=2")' : name === "Response" ? 'new Response(\'{"a":1}\', { headers: { "content-type": "application/json" } })' : name === "Request" ? 'new Request("http://example.com/", { method: "POST", body: \'{"a":1}\' })' : /^(Date|Text)/.test(name) ? `new ${name}()` : `new ${name}(${m.args([pairs ? "[[K, K], [K, K]]" : "[K, K]"])})`);
  // (a generator is made by a function of the program: one that is handed things and yields them, one that yields what is in
  //  an array and in another generator, and one that catches what it is thrown and yields that)
  const generators = ["const v = yield K; console.log(v); try { yield K; } finally { yield K; } return K;", "yield* [K, K]; const r = yield* (function* () { yield K; return K; })(); yield r; return K;",
    "try { yield K; } catch (e) { console.log(e); yield e; } return K;"];
  // (and an async one waits for what it yields and returns, and goes through what `for await` and its `yield*` go through)
  const waiting = ["const v = yield K; console.log(v); try { yield Promise.resolve(K); } finally { yield { then(ok: any): void { ok(K); } }; } return Promise.resolve(K);",
    "yield* [K, Promise.resolve(K)]; const r = yield* (async function* () { yield K; return Promise.resolve(K); })(); yield r; yield* ((n = 0): any => ({ [Symbol.asyncIterator]: () => ({ next: async () => ({ value: K, done: n++ > 1 }), return: async () => ({ value: K, done: true }) }) }))();",
    "try { yield K; } catch (e) { console.log(e); yield e; } for await (const x of [K, Promise.resolve(K)]) yield x; return await K;"];
  const makers: ((m: Maker) => string)[] = name === GENERATOR ? generators.map((g) => (m: Maker) => `(function* (): Generator<any, any, any> { ${m.args([g])} })()`) : name === ASYNC_GENERATOR ? waiting.map((g) => (m: Maker) => `(async function* (): AsyncGenerator<any, any, any> { ${m.args([g])} })()`) : name === EACH ? [(m) => `${m.args(["[K, K]"])}.values()`, (m) => `new Map(${m.args(["[[K, K]]"])}).entries()`, (m) => `new Set(${m.args(["[K]"])}).values()`] : name === HELPER ? ["map((x: any) => x)", "filter(() => true)", "take(2)", "flatMap((x: any) => [x])"].map((h) => (m: Maker) => `(${m.args(["[K, K]"])} as any).values().${h}`) : name === "Response" ? [full, () => "new Response(new FormData())"] : name === "Request" ? [full, () => 'new Request("http://example.com/", { method: "POST", body: new FormData() })'] : [full];
  for (const k of new Set(methods.flatMap(([names]) => names))) if (!REFUSED.includes(k)) program(`${name}'s ${k === ITERATOR ? "iterator" : k === ASYNC_ITERATOR ? "async iterator" : k}`, (m) => {
    const bodyAsync = (name === "Blob" || name === "Response" || name === "Request") && /^(text|json|arrayBuffer|bytes|blob|formData)$/.test(k);
    for (const as of k === "encodeInto" ? [['"ab"', "new Uint8Array(4)"]] : name === "TextDecoder" || /^toLocale/.test(k) ? [[], ["undefined", "ASKED(stream: false)"]] : name === "FormData" && (k === "append" || k === "set") ? [['"a"', "K"], ['"b"', 'new Blob(["x"])', "K"], ['"f"', 'new File(["x"], "f.txt")', "K"], ["K", "K"]] : bodyAsync ? [[]] : uses) for (const make of makers) {
      // (what an async generator gives is waited for, twice, and then it is gone through)
      const waited = name === ASYNC_GENERATOR ? 'const v: any = await Promise.resolve(r).then((x: any) => x, (e: any) => e); console.log(typeof v, typeof v?.value); const w: any = await c.next(); console.log(typeof w.value); for await (const x of c) void x;' : bodyAsync ? `const v: any = await Promise.resolve(r).then((x: any) => x, (e: any) => e); console.log(typeof v); ${through("v")}` : "";
      for (const args of ways(m, as)) m.line(`const c: any = ${make(m)}; const r: any = c${call(k)}(${args}); console.log(typeof r, r === c, c.size); ${waited} ${through("r")} ${through("c")}`);
    }
  });
  if (name === "Date") program("new Date", (m) => { for (const as of [["K"], ["K", "K", "K", "K", "K", "K", "K"], ["0"], ['"1970-01-01"'], [], ["new Date(0)"]]) m.line(`const d: any = new Date(${(m.args(as))} as any); console.log(d instanceof Date, d.constructor === Date); console.log(typeof String(d), typeof +d, typeof (d - 1)); console.log(JSON.stringify({ d }).length > 0);`.replace("new Date( as any)", "new Date()")); });
  else if (name === "RegExp") program("new RegExp", (m) => { for (const as of [['"a+"', '"g"'], ["K", "K"], ["/a+/g"], ["/a+/g", '"i"'], ["undefined", '"g"'], []]) m.line(`const c: any = new RegExp(${filled(m, as)}); console.log(c instanceof RegExp, c.source, c.flags, c.global, c.lastIndex); c.lastIndex = 1;`); });
  else if (name === "DataView") program("new DataView", (m) => { for (const as of [["new ArrayBuffer(16)"], ["new ArrayBuffer(16)", "K", "K"], ["new SharedArrayBuffer(16)", "4", "8"], ["K"]]) m.line(`const c: any = new DataView(${filled(m, as)}); console.log(c instanceof DataView, c.byteLength, c.byteOffset, typeof c.buffer);`); });
  else if (name === "Blob") program("new Blob", (m) => { for (const as of [[], ["[K]"], ['["a", new Blob(["b"])]', "ASKED(type: K)"], ["new Set([K])", "ASKED(endings: K)"], ["K"]]) m.line(`const c: any = new Blob(${filled(m, as)}); console.log(c instanceof Blob, c.size, c.type);`); });
  else if (name === "File") program("new File", (m) => { for (const as of [["[K]", "K"], ['["a"]', '"f.txt"', "ASKED(lastModified: K)"], ['["a"]', '"f.txt"', "ASKED(type: K)"], []]) m.line(`const c: any = new File(${filled(m, as)}); console.log(c instanceof File, c instanceof Blob, c.name, typeof c.lastModified, c.size, c.type); const sl = c.slice(0, 1); console.log(sl instanceof Blob, await c.text());`); });
  else if (name === "Headers" || name === "URLSearchParams") program(`new ${name}`, (m) => { for (const as of [[], ["undefined"], ['[["a", "1"]]'], ["[[K, K]]"], ["{ a: K }"], ["ASKED(x: K)"], ["new Map([[K, K]])"], ["K"]]) m.line(`const c: any = new ${name}(${filled(m, as)}); console.log(c instanceof ${name}, c.size); ${through("c")}`); });
  else if (name === "FormData") program("new FormData", (m) => { m.line('const c: any = new FormData(); c.append("a", "1"); c.append("b", new Blob(["x"])); console.log(c instanceof FormData, c.get("a"), c.get("b") instanceof File); ' + through("c")); });
  else if (name === "Response") program("new Response", (m) => { for (const as of [[], ['"hi"'], ["K"], ['new Blob(["a"])'], ['"hi"', "ASKED(status: K)"], ['"hi"', "ASKED(statusText: K)"], ['"hi"', "{ headers: { a: K } }"], ['"hi"', "new Response(\"x\")"]]) m.line(`const c: any = new Response(${filled(m, as)}); console.log(c instanceof Response, c.status, c.ok, c.statusText, c.type, c.url, c.redirected, c.bodyUsed, c.headers instanceof Headers, c.body !== null);`); });
  else if (name === "Request") program("new Request", (m) => { for (const as of [['"http://example.com/"'], ["K"], ['"http://example.com/"', "ASKED(method: K)"], ['"http://example.com/"', "{ method: \"POST\", body: K }"], ['"http://example.com/"', "{ headers: { a: K } }"], ['new Request("http://example.com/")']]) m.line(`const c: any = new Request(${filled(m, as)}); console.log(c instanceof Request, c.method, c.url, c.headers instanceof Headers, c.destination, c.referrer, c.mode, c.credentials, c.cache, c.redirect, c.integrity, c.keepalive, c.bodyUsed, c.duplex, c.attribute, typeof c.signal);`); });
  else if (/^Text/.test(name)) program(`new ${name}`, (m) => { for (const as of name === "TextDecoder" ? [[], ['"utf-8"'], ['"utf-8"', "ASKED(fatal: true)"], ["K"]] : [[]]) m.line(`const c: any = new ${name}(${filled(m, as)}); console.log(c instanceof ${name}, c.encoding, c.fatal);`); });
  else if (name !== EACH && name !== HELPER && name !== GENERATOR && name !== ASYNC_GENERATOR) program(`new ${name}`, (m) => {
    const one = pairs ? "[K, K]" : "K";
    // (printed, such a thing is asked for its size and its elements)
    if (/^(Map|Set)$/.test(name)) for (const how of ["", '"%s", ', '"%o", ']) for (const own of ["size: any = K;", "[Symbol.iterator](): any { console.log(this.size); return [K].values(); }", "[Symbol.iterator](): any { return { next: () => ({ value: [K, K], done: true }), return: () => K }; }"])
      m.line(`class Own extends ${name}<any, any> { ${m.args([own])} } const c: any = new (Own as any)(${m.args([`[${one}]`])}); console.log(${how}c); console.log(${how}{ in: [c] });`.replace("Set<any, any>", "Set<any>"));
    for (const from of ["", "null", `[${one}]`, `[${one}, ${one}]`, `new Map([[K, K]])`, `new Set([${one}])`, `[${one}].values()`, "[]", "[K]", "5", '"ab"', "[undefined]", "{ [Symbol.iterator]: () => [K].values() }"])
      m.line(`const c: any = new (${name} as any)(${m.args([from])}); console.log(typeof c, c instanceof ${name}, c.constructor === ${name}); ${through("c")}`);
  });
}
for (const c of libraryNews.keys()) if (c === "Array") program("new Array", (m) => { for (const as of given["Array"]!) for (const args of ways(m, as)) m.line(`const r: any = new Array(${args}); console.log(typeof r, Array.isArray(r), r.length, typeof r[0]); r[0] = ${m.object()}; ${through("r")}`); });
else if (/Array$/.test(c)) program(`new ${c}`, (m) => { for (const as of [...ITERABLES.map((as) => as.slice(0, 1)), [], ["new ArrayBuffer(16)", "K", "K"], ["new SharedArrayBuffer(16)", "8"]]) m.line(`const r: any = new ${c}(${filled(m, as)} as any); console.log(typeof r, r.length, r[0]); r[0] = ${m.object()}; ${through("r")}`.replace("( as any)", "()")); });
else if (/^(String|Number|Boolean|Object)$/.test(c)) program(`new ${c}`, (m) => { for (const as of [[], ["K"], ['"a"'], ["5"], ["false"], ["null"], ["undefined"], ["{ a: K }"]]) for (const args of ways(m, as)) m.line(`const r: any = new ${c}(${args}); console.log(typeof r, r instanceof ${c});`); });
else program(`new ${c}`, (m) => { m.line(`const r: any = new ${c}(${c === "RegExp" ? '"a", "g"' : "8"}); console.log(typeof r);`); });
for (const c of ERRORS) program(`${c} and a class below it`, (m) => {
  m.line("Error.stackTraceLimit = 0; console.log(Error.stackTraceLimit);");        // (a stack says where the program stands)
  const reads = "console.log(typeof e.message, typeof e.name, typeof e.stack, String(e), e.toString(), e instanceof Error, `${e}`.length, typeof e.cause, Object.keys(e)); console.log(e, [e], { in: e }, JSON.stringify(e)); throw e;";
  for (const how of ["new ", ""]) for (const as of [["K"], ["K", "{ cause: K }"], ["undefined", "ASKED(cause: K)"], [], ['"a"', "K"], ['"a"', "1"]]) m.line(`const e: any = ${how}(${c} as any)(${filled(m, as)}); ${reads}`.replace(`(${c} as any)`, how ? `(${c} as any)` : c));
  for (const own of ["name: any = K;", "get name(): any { console.log(this.more); return K; }", "get message(): any { return K; } set message(v: any) { console.log(v); }", "get cause(): any { return K; }", "get stack(): any { return K; }", "errors: any = [K];", "toString(): any { return this.more; }"])
    m.line(`class Own extends ${c} { more: any = ${m.args(["K"])}; ${m.args([own])} } const e: any = new Own("a"); ${reads}`);
  m.line(`const e: any = new ${c}("a"); e.name = ${m.args(["K"])}; e.message = ${m.args(["K"])}; e.stack = ${m.args(["K"])}; ${reads.replace("console.log(e, [e], { in: e }, JSON.stringify(e)); ", "")}`);
  m.line(`try { (undefined as any).x; } catch (e: any) { console.log(e instanceof ${c}, e.constructor === ${c}, typeof e.message); if (e instanceof ${c}) { const x: K1 = e as any; void x; } }`);
});

// (`for await` goes through an object's own async iterator, or waits for what its iterator gives, one by one; where it is left
//  early, what `return` gives is waited for)
program("for await", (m) => {
  for (const from of [...ITERABLES.map(([a]) => a!), "[Promise.resolve(K), { then(ok: any): void { ok(K); } }, ((p: any): any => (p.catch(() => 0), p))(Promise.reject(K))]", "(async function* () { yield K; yield Promise.resolve(K); return K; })()",
    "((n = 0): any => ({ [Symbol.asyncIterator]: () => ({ next: () => ({ value: K, done: n++ > 1 }), return: () => ({ then(ok: any): void { ok(K); } }) }) }))()", "((n = 0): any => ({ [Symbol.asyncIterator]: () => ({ next: async () => ({ value: Promise.resolve(K), done: n++ > 1 }) }) }))()",
    "((n = 0): any => ({ [Symbol.asyncIterator]: () => ({ next: () => ({ then(ok: any): void { ok({ value: K, done: n++ > 1 }); } }) }), [Symbol.iterator]: () => [K].values() }))()", "{ [Symbol.asyncIterator]: K }", "{ [Symbol.asyncIterator]: null, [Symbol.iterator]: () => [K].values() }"])
    for (const end of ["console.log(typeof x);", "{ console.log(typeof x); break; }", "throw x;"]) m.line(`for await (const x of ${m.args([from])} as any) ${end}`);
});
program("the constants", (m) => { for (const c of libraryConstants.keys()) m.line(`console.log("${c}", typeof ${c}, ${c} === ${c});`); });

// ----- Node's -----

const OPEN = '(openSync("/dev/null", "r+") as any)';
/** What each is given here: nothing of it does anything to the machine. */
const NODES: Record<string, string[][]> = {
  readFileSync: [['"/nowhere"'], ['"/dev/null"'], ['"/dev/null"', '"utf8"'], ['"/dev/null"', 'ASKED(encoding: "utf8")']], writeFileSync: [['"/dev/null"', '"x"', "ASKED(mode: 1)"]], appendFileSync: [['"/dev/null"', '"x"']], unlinkSync: [['"/nowhere/a"']], rmSync: [['"/nowhere/a"', "ASKED(force: false)"]],
  rmdirSync: [['"/nowhere/a"']], utimesSync: [['"/nowhere/a"', "1", "1"]], renameSync: [['"/nowhere/a"', '"/nowhere/b"']], copyFileSync: [['"/nowhere/a"', '"/nowhere/b"']], chmodSync: [['"/nowhere/a"', "1"]], closeSync: [[OPEN]], truncateSync: [['"/nowhere/a"']],
  realpathSync: [['"/"']], mkdtempSync: [['"/nowhere/a"']], openSync: [['"/dev/null"', '"r"']], readSync: [[OPEN, "new Uint8Array(4)"]], writeSync: [[OPEN, '"a"']], statSync: [['"/"'], ['"/nowhere"', "ASKED(throwIfNoEntry: false)"]], lstatSync: [['"/"']], fstatSync: [[OPEN]], existsSync: [['"/"'], ['"/nowhere"']],
  mkdirSync: [['"/nowhere/a"', "ASKED(recursive: false)"]], readdirSync: [['"/dev/fd"'], ['"/dev/fd"', "ASKED(withFileTypes: true)"]], watch: [['"/nowhere/a"', "F"], ['"/nowhere/a"', "ASKED(recursive: false)", "F"]], watchFile: [],
  dirname: [['"a/b"']], basename: [['"a/b.c"', '".c"']], extname: [['"a.b"']], join: [['"a"', '"b"'], []], normalize: [['"a/../b"']], resolve: [['"a"']], relative: [['"a"', '"b"']], isAbsolute: [['"a"']], parse: [['"a/b.c"']],
  availableParallelism: [[]], totalmem: [[]], freemem: [[]], uptime: [[]], homedir: [[]], tmpdir: [[]], platform: [[]], arch: [[]], hostname: [[]], type: [[]], release: [[]], cpus: [[]], loadavg: [[]],
  fileURLToPath: [['"file:///a"']], pathToFileURL: [['"a"']], spawnSync: [['"true"'], ['"echo"', '["a"]', 'ASKED(encoding: "utf8")']], spawn: [['"true"']], execSync: [['"echo a"'], ['"echo a"', 'ASKED(encoding: "utf8")']], execFileSync: [['"echo"', '["a"]']],
  "process.chdir": [['"/"']], "process.emitWarning": [['"a"']], "process.kill": [["process.pid", "0"]], setImmediate: [["F", "1"]], clearImmediate: [["undefined"]], "process.on": [['"nothing"', "F"]], "process.once": [['"nothing"', "F"]], "process.addListener": [['"nothing"', "F"]], "process.nextTick": [["F", "K"], ["G"]], "process.umask": [["18"]], "process.exit": [["0"]],
  "Buffer.byteLength": [['"a"', '"utf8"'], ["new Uint8Array(2)"]], "Buffer.compare": [["new Uint8Array(2)", "new Uint8Array(1)"]], "Buffer.isEncoding": [['"utf8"']], "Buffer.concat": [["[new Uint8Array(2)]"]], "Buffer.isBuffer": [["K"], ["Buffer.alloc(1)"]], "Buffer.alloc": [["1"], ["2", '"a"']], "Buffer.allocUnsafe": [["1"]],
  "Buffer.from": [['"a"', '"utf8"'], ["[K, 1]"], ["new ArrayBuffer(8)", "2"], ["new Uint8Array(2)"]],
};
/** What is not run here: it ends the process by a signal, or stands in a package that Node does not have. */
const UNRUN = /^process\.abort$|^@|^garnet:/;
const plain = (path: string): [line: string, name: string] => { const m = /^(node:\w+)\.(\w+)$/.exec(path); return m ? [`import { ${m[2]} } from "${m[1]}";`, m[2]!] : ["", path]; };
for (const path of nodeCalls.keys()) if (!UNRUN.test(path)) {
  const [, name] = plain(path), m = new Maker();
  for (const as of NODES[name] ?? (path.startsWith("process.") ? [[]] : [["nobody has written down what it takes"]])) for (const args of ways(m, as)) m.line(`const r: any = ${name}(${args}); console.log(typeof r, Array.isArray(r)); ${through("r")}`);
  const text = m.text(), lines = new Set([...nodeCalls.keys()].map(plain).filter(([l, n]) => l && new RegExp(`\\b${n}\\(`).test(text)).map(([l]) => l));
  libraryPrograms.set(path, `${[...lines].join("\n")}\n${text}`);
}
program("Node's constants", (m) => { for (const c of nodeConstants.keys()) if (!UNRUN.test(c) && c.startsWith("process.")) m.line(`console.log("${c}", typeof ${c}, ${c} === ${c}); const v: any = ${c}; if (Array.isArray(v)) for (const x of v) void x;`); m.line("process.exitCode = 0; process.env.TOUCHSTONE_NOTHING = 1 as any; console.log(process.env.TOUCHSTONE_NOTHING, process.env[\"HOME\"] === process.env.HOME);"); });
libraryPrograms.set("the modules' constants", `import { sep, delimiter } from "node:path"; import { EOL } from "node:os"; import { isMainThread, threadId, workerData, parentPort } from "node:worker_threads"; import * as path from "node:path"; import fs from "fs"; import own from "node:process"; import { Buffer as Bytes } from "node:buffer";
console.log(sep, delimiter, EOL.length, isMainThread, threadId, workerData, parentPort, path.sep, path.join("a", "b"), typeof fs.existsSync("/"), typeof own.pid, own.cwd() === process.cwd(), Bytes.from("a").length, typeof import.meta.url, import.meta.dirname!.length > 0);\n`);
for (const n of nodeNews.keys()) if (n === "URL") program("new URL", (m) => { m.line('const u: any = new URL("a", "file:///b"); console.log(u.href, typeof u.searchParams);'); });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2), asked = [...libraryPrograms].filter(([name]) => !only.length || only.some((o) => name.includes(o)));
  let bad = 0, values = 0;
  await shared(asked.length, (k) => {
    const [name, text] = asked[k]!, { program, source } = load("library.ts", text), r = checkSource(program, source), o = observe(r, undefined, keeper);
    const why = r.status === "cannot tell" ? `cannot tell: ${r.fault ?? r.gaps.map((g) => g.why).join("; ")}` : o.failed ?? (o.ended && `it ends early: ${o.ended}`) ?? (o.changed ? "with its values recorded it does something else" : undefined) ?? o.misses.map((x) => `${x.where} (${x.at}) was ${x.seen}`)[0];
    return { values: o.values, why: why && `${name}: ${why}${only.length ? `\n${text}` : ""}` };
  }, (made) => { values += made.values; if (made.why) { bad++; console.log(`FAIL  ${made.why}`); } });
  console.log(`${asked.length} programs for the library, ${values} values seen, ${bad} with something left out`);
  process.exitCode = bad ? 1 : 0;
}
