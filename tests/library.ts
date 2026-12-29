// Every function of the library that has a translation (src/library.ts), with an object of a class of its own at every
// position.    node tests/library.ts [--functions] [NAME...]
//
// Each object says when its `toString` or `valueOf` runs and what `this` is there, so that a conversion that the
// translation leaves out is a value that the certificate does not have. A new entry is tried without anything being
// written for it. With `--functions` the objects are functions that have been given all this.
import { fileURLToPath } from "node:url";
import { load } from "../src/check.ts";
import { checkKept as checkSource, keeper } from "./kept.ts";
import { shared } from "./share.ts";
import { ASYNC_ITERATOR, ITERATOR, SYMBOLS, TO_PRIMITIVE } from "../src/ir.ts";
import { ASYNC_GENERATOR, EACH, ERRORS, GENERATOR, HELPER, arrayCalls, borrowed, libraryCalls, libraryClasses, libraryConstants, libraryNews, numericCalls, OF_THE_WEB, patternCalls, outsideCalls, stringCalls } from "../src/library.ts";
import { nodeCalls, nodeConstants, nodeNews } from "../src/node.ts";
import { observe } from "../src/observe.ts";

const functions = process.argv.includes("--functions");
/** A program in the making: `object()` is an instance of a new class, every other one of which answers itself when it is
 *  asked for a text or a number. */
class Maker {
  private readonly classes: string[] = [];
  private readonly lines: string[] = [];
  object(): string {
    const i = this.classes.length + 1, itself = i % 2 ? "valueOf" : "toString", value = i % 2 ? "toString" : "valueOf";
    this.classes.push(`class K${i} { ${i % 3 ? "" : `static get name(): any { console.log("name", typeof this); return "K${i}"; } `}id: number = ${i}; ${value}(): any { console.log("${value}", this.id); return ${i % 2 ? `"${i}"` : i}; } ${itself}(): any { console.log("${itself}", this.id); return this; } }`);
    if (!functions) return `new K${i}() as any`;
    const answer = (k: string, back: string): string => `k${i}.${k} = function (this: any): any { console.log("${k}", typeof this); return ${back}; };`;
    this.classes.push(`const k${i}: any = function (this: any): any { return this; }; k${i}.id = new K${i}(); ${answer(value, i % 2 ? `"${i}"` : `${i}`)} ${answer(itself, "this")} ${answer("toJSON", "this.id")}`
      + `${i % 4 ? "" : ` k${i}.then = function (this: any, ok: any): any { ok(this.id); };`}${i % 5 ? "" : ` k${i}[Symbol.iterator] = function* (this: any): any { yield this.id; };`}`);
    return `k${i}`;
  }
  /** "K" stands for such an object. */
  args(as: readonly string[]): string { return as.map((a) => a.replace(/\bK\b/g, () => this.object())).join(", "); }
  line(s: string): void { this.lines.push(`try { ${s} } catch (e) { console.log("it throws"); }`); }
  text(): string { return [...this.classes, ...this.lines].join("\n") + "\n"; }
  /** The same in several programs of so many lines, each with the classes that these name. */
  texts(size: number): string[] {
    const out: string[] = [];
    for (let i = 0; i < Math.max(this.lines.length, 1); i += size) {
      const lines = this.lines.slice(i, i + size).join("\n") + "\n", used = new Set([...lines.matchAll(/\b[kK](\d+)\b/g)].map((m) => m[1]!));
      out.push([...this.classes.filter((c) => used.has(/^\w+ [kK](\d+)/.exec(c)![1]!)), lines].join("\n"));
    }
    return out;
  }
}
/** What takes long where all of it stands in one program: any object may be `this` of any function that is given to code from outside. */
const LONG = /^(fetch|new (Request|Response|FormData|Blob|File|AbortController)\b|Response's )/;
/** The programs by their names. */
export const libraryPrograms = new Map<string, string>();
const program = (name: string, fill: (m: Maker) => void): void => { const m = new Maker(); fill(m); for (const [i, text] of (LONG.test(name) ? m.texts(name.startsWith("new Abort") ? 1 : 3) : [m.text()]).entries()) libraryPrograms.set(i ? `${name} (${i + 1})` : name, text); };

const back = "((a: any, b: any, c: any, d: any): any => a)", gives = (m: Maker): string => `((a: any, b: any): any => ${m.object()})`;
/** Goes through what a call gives, if that can be iterated, one step into each part. */
const through = (r: string): string => `if (typeof ${r} === "object" && ${r} !== null && (${r} as any)[Symbol.iterator]) for (const x of ${r} as any) { void x; if (Array.isArray(x)) void [x[0], x[1]]; }`;
/** What a promise gives, or what it is rejected with, comes into `v`. */
const later = (r: string, v = "v"): string => `const ${v}: any = await Promise.resolve(${r}).then((x: any) => x, (e: any) => e); console.log(typeof ${v});`;
/** The arguments with "K" for such an object, "F" for a function that gives its first argument, "G" for one that gives such
 *  an object, and "ASKED" for options that say when they are read. */
const filled = (m: Maker, as: readonly string[]): string => as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a.replace(/\bASKED\((\w+): (.*)\)$/, '{ get $1(): any { console.log("$1"); return $2; } }')]))).join(", ");
/** The arguments as they are, all of them from a spread, and from a spread behind the first. */
const ways = (m: Maker, as: readonly string[]): string[] => [filled(m, as), ...(as.length ? [`...([${filled(m, as)}] as any)`] : []), ...(as.length > 1 ? [`${filled(m, as.slice(0, 1))}, ...([${filled(m, as.slice(1))}] as any)`] : [])];
/** What has a rule only where its argument is written out. */
const WRITTEN = ["Object.create", "Symbol.for", "Error.captureStackTrace", "Object.defineProperty", "Reflect.defineProperty", "Reflect.get", "Reflect.set"];
/** What no program can have as a value. */
const NAMED = /Array\.(from|of)$|^Symbol(\.for)?$|^Object\.create$|^Error\.capture|^Date$|Error$|^Promise\.|^Reflect\.[gs]et$/;
const ITERABLES = [["[K]"], ["[K]", "F"], ["[K]", "G"], ["[K]", "G", "K"], ["[K, K]", "undefined"], ["new Set([K])"], ["new Map([[K, K]])", "F"], ['"ab"'], ["5"], ["{ length: K, 0: K }"], ["{ get length(): any { return K; }, get 0(): any { return K; } }", "G"], ["{ [Symbol.iterator]: () => [K].values() }"], ["new Int8Array(2)", "F"], ["K"]];
const given: Record<string, string[][]> = {        // what they take only so, or ask for more than others
  // (nothing goes over the net: a `data:` address has all that there is, and what is no address has nothing)
  fetch: [['"data:text/plain,x"'], ['"data:,x"', 'ASKED(method: "GET")'], ['new URL("data:,x")', "{ headers: [[K, K]] }"], ['new Request("data:,x")'], ["K"], ["K", "K"], []],
  "AbortSignal.abort": [["K"], []], "AbortSignal.any": [["[new AbortController().signal]"], ["K"], ["[K]"]], "AbortSignal.timeout": [["1e6"], ["K"]],
  "Response.json": [["K"], ["{ toJSON() { return K; } }", "ASKED(status: 201)"]], "Response.redirect": [['"https://example.invalid/"', '302'], ["K", "K"]],
  "Object.getOwnPropertyNames": [["K"], ["[K]"], ["new Array(3)"], ["{ get x() { return K; } }"], ["'ab'"], ["undefined"]],
  "RegExp.escape": [['"a.b"'], ["K"]], "BigInt.asIntN": [["K", "K"], ["8", "K"], ["8", "10n"]], "BigInt.asUintN": [["K", "K"], ["8", "K"], ["8", "10n"]],
  structuredClone: [["K"], ["[K, { a: K }]"], ["{ get a() { return K; } }"], ["new Map([[K, K]])"], ["new Set([K])"], ["new Date(0)"], ["new Uint8Array(2)"], ["K", "ASKED(transfer: [])"], []],
  "JSON.parse": [["K"], ['"[1]"'], [`'{ "a": [1, "b"] }'`, "(function (this: any, k: any, v: any): any { console.log(typeof this, k); return v; })"], ['"[1]"', "() => 1"], ['"1"', "K"]], "Object.keys": [["K"], ['"ab"'], ["[K]"]],
  "JSON.stringify": [["1"], ['"a"', "undefined", "2"], ["undefined"], ["K"], ["[K, [K]]"], ["{ a: K, b: { c: K } }", "F"], ["{ toJSON(k: any): any { console.log(k, this === undefined); return K; } }"], ["{ a: { toJSON(): any { return { b: K }; } } }"], ["{ get a(): any { console.log(\"a\"); return K; } }"],
    ["[K]", "(function (this: any, k: any, v: any): any { console.log(typeof this, k); return v; })"], ["{ a: K }", "G"], ["{ a: K, id: 1 }", '["id", K]', "K"], ["new Map([[K, K]])"], ["new Date(0)"], ["new Int8Array(2)", "F"], ["() => K"]],
  setTimeout: [["F", "K", "1", '"b"'], ["G"], ["F", "0"]], setInterval: [], queueMicrotask: [["F"]], clearTimeout: [["1"], ["setTimeout(() => 1, 5)"]], clearInterval: [["undefined"]],
  "Object.assign": [["K"], ["{}", "K"], ["K", "K", "undefined"], ["{ a: K }", "{ get a(): any { console.log(1); return K; } }", "null", '"ab"', "5"], ['"a"', "{}"], ["undefined", "K"], ["new Map()", "{ a: K }"]],
  ...Object.fromEntries(["Object.groupBy", "Map.groupBy"].map((k) => [k, [["[K, K]", '() => "a"'], ["[K]", "G"], ["new Set([K])", "(x: any, i: any) => i"], ['"ab"', "F"], ["{ *[Symbol.iterator]() { yield K; } }", "function (this: any) { console.log(this === undefined); return 1; }"], ["[K]"], ["5", "F"], ["undefined", "F"], ["[1]", "() => Symbol.iterator"]]])),
  "Object.fromEntries": [["[[K, K]]"], ["[[K, K], [1, K]]"], ["new Map([[K, K]])"], ["[K]"], ["5"], ["undefined"], ["[[K, K]].values()"]],
  "Object.values": [["K"], ["[K, K]"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ['"ab"'], ["1"], ["new Int8Array(2)"]], "Object.entries": [["K"], ["[K, K]"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ['"ab"']],
  "Object.hasOwn": [["K", "K"], ["{ a: 1 }", '"a"']], "Object.create": [["null"]], "Symbol.for": [['"a"'], ['"a"', "K"], ["`b`"]], "Error.captureStackTrace": [["{}"], ["K"], ["{}", "K"]], "Array.from": ITERABLES,
  // (a descriptor's getters run as it is read; an accessor has a rule where its name is written out)
  "Object.defineProperty": [["K", '"a"', "{ value: K }"], ["{}", "K", "{ value: K, writable: false }"], ["K", '"a"', "ASKED(value: K)"], ["K"], ["[K]", "0", "{ value: K }"], ["{}", '"a"', "{ get(): any { return K; } }"], ["K", '"b"', "{ set(v: any): void { console.log(typeof v); } }"], ["K", '"c"', "ASKED(enumerable: true)"], ["K", '"d"', "ASKED(get: undefined)"], ["K", '"a"']], "Reflect.defineProperty": [["K", '"a"', "{ value: K }"], ["{}", "K", "{ value: K, writable: false }"], ["K", '"a"', "ASKED(value: K)"], ["K"], ["[K]", "0", "{ value: K }"], ["{}", '"a"', "{ get(): any { return K; } }"], ["K", '"b"', "{ set(v: any): void { console.log(typeof v); } }"], ["K", '"c"', "ASKED(enumerable: true)"], ["K", '"d"', "ASKED(get: undefined)"], ["K", '"a"']],
  "Object.defineProperties": [["{}", '{ a: { value: K }, b: { get value(): any { console.log("value"); return K; } } }'], ["K", "{ a: { value: K, enumerable: true } }"], ["{}", "K"], ["K"]],
  "Object.getOwnPropertyDescriptor": [["K", '"id"'], ["{ a: K }", '"a"'], ["{ get a(): any { console.log(1); return K; } }", '"a"'], ["[K]", "0"], ["K", "K"], ['"ab"', "0"]],
  "Object.getOwnPropertyDescriptors": [["K"], ["{ a: K, get b(): any { console.log(1); return K; } }"], ["[K]"], ['"ab"']],
  ...Object.fromEntries(["Object.getOwnPropertyNames", "Object.getOwnPropertySymbols", "Reflect.ownKeys"].map((k) => [k, [["K"], ['"ab"'], ["[K]"], ["{ a: K, [Symbol.iterator]: K }"]]])),
  "Reflect.get": [["K", '"id"'], ["{ a: K }", '"a"'], ["{ get a(): any { console.log(1); return K; } }", '"a"'], ["[K]", "0"], ["K", "K"]],
  "Reflect.set": [["K", '"id"', "K"], ["{}", "K", "K"], ["{ set a(v: any) { console.log(typeof v); } }", '"a"', "K"], ["[K]", "0", "K"]],
  // (an array's prototype has no rule: tests/refused/given_as_a_prototype.ts)
  ...Object.fromEntries(["Object", "Reflect"].map((k) => [`${k}.setPrototypeOf`, [["K", "K"], ["{ a: K }", "{ b: K }"], ["K", "null"], ['"a"', "K"], ["K"], ["{}", "5"], ["1", "null"], ["undefined", "K"], ["K", "K", "K"], []]])),
  "Reflect.has": [["K", '"id"'], ["{ a: K }", "K"], ["[K]", "0"]], "Reflect.deleteProperty": [["K", '"id"'], ["{ a: K }", "K"], ["[K]", "0"]],
  "Atomics.isLockFree": [["K"], ["4"]], "Atomics.wait": [["new Int32Array(new SharedArrayBuffer(8))", "K", "1", "K"]],
  ...Object.fromEntries(["load", "store", "add", "sub", "and", "or", "xor", "exchange", "compareExchange", "notify"].map((k) => [`Atomics.${k}`, [["new Int32Array(new SharedArrayBuffer(8))", "K", "K", "K"], ["new Int32Array(4)", "0", "1", "2"], ["K", "K"]]])),
  ...Object.fromEntries([...libraryCalls.keys()].filter((k) => /Array\.from$/.test(k) && k !== "Array.from").map((k) => [k, ITERABLES])),
  // (what a promise is settled with is waited for below: a thenable, another promise, and what rejects. A `then` that is one of
  //  the functions here settles nothing)
  "Promise.resolve": [["K"], ["Promise.resolve(K)"], ["{ then(ok: any): void { ok(K); } }"], ...(functions ? [] : [["{ then: K }"]]), []], "Promise.reject": [["K"], []], "Promise.withResolvers": [[]],
  // (a race of nothing never ends)
  ...Object.fromEntries(["all", "allSettled", "race", "any"].map((k) => [`Promise.${k}`, [["[K, Promise.resolve(K)]"], ["[Promise.reject(K), K]"], ...(k === "race" ? [] : [["[]"]]), ["new Set([K])"], ["5"], []]])),
  "Promise.try": [["F", "K"], ["G"], ["() => { throw K; }"], ["() => Promise.resolve(K)"], ["K"], []],
};
for (const f of libraryCalls.keys()) program(f, (m) => {
  if (f.startsWith("console.")) {
    for (const as of [["K"], ['"a"', "K"], ["1", "K"], ["[1]", "K"], ["null", "K"], ["`a`", "K"], ["-1", "K"], ["typeof 1", "K"], ["K", "1"], ...["%s", "%d", "%i", "%f", "%o", "%O", "%c", "%%", "%s %s"].flatMap((p) => [[`"${p}"`, "K"], [`"${p}"`, "[K]"], [`"${p}"`, "K", "K"]])]) m.line(`${f}(${m.args(as)});`);
  } else if (f.startsWith("Promise.") || f === "fetch") {
    for (const as of given[f]!) for (const args of ways(m, as)) m.line(`const r: any = ${f}(${args}); console.log(typeof r); ${later("r")} ${through("v")}`);
  } else for (const as of given[f] ?? [["K"], ['"a"', "K"], ["1", "K"], ["K", "K"], ["1", "2", "K"], ["[K]"], [], ["undefined"]]) for (const args of WRITTEN.includes(f) ? [filled(m, as)] : ways(m, as)) m.line(`const r: any = ${f}(${args}); console.log(typeof r); ${through("r")}`);
});
// the same functions as values
for (const f of [...libraryCalls.keys(), ...[...nodeCalls.keys()].filter((k) => k === "Buffer.isBuffer")]) if (!NAMED.test(f)) program(`${f} as a value`, (m) => {
  m.line(`const f: any = ${f}; console.log(typeof f, typeof f.name, f === ${f});`);
  for (const as of (given[f] ?? [["K"], ["1", "K"], ['"a"'], []]).slice(0, 4)) for (const args of ways(m, as)) m.line(`const f: any = ${f}, r: any = f(${args}); console.log(typeof r); ${f === "fetch" ? later("r") : through("r")}`);
  if (!/^(set|clear|queueMicrotask)/.test(f)) m.line(`const r: any = [${m.args(["K", "K"])}].map(${f} as any); console.log(r.length); for (const x of r) { console.log(typeof x); ${f === "fetch" ? later("x") : ""} }`);
});
const symbol = (k: string): string | undefined => [...SYMBOLS].find(([, name]) => name === k)?.[0], call = (k: string): string => (symbol(k) === undefined ? `.${k}` : `[Symbol.${symbol(k)}]`);
/** What has no translation yet, whose call is refused. */
const REFUSED = ["union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom"];
// A prototype's function keeps its rule when another object supplies `this`. Try an instance
// of the program's, as well as one that has the internal slots a method may require.
const receivers: Record<string, string> = {
  Array: "[K, K]", Object: "K", String: '"abc"', Number: "3", Boolean: "true", BigInt: "4n", Symbol: 'Symbol("s")',
  DataView: "new DataView(new ArrayBuffer(32))", Date: "new Date(0)", TextEncoder: "new TextEncoder()", TextDecoder: "new TextDecoder()",
  Headers: "new Headers()", RegExp: "/a(b)?/g", Map: "new Map([[K, K]])", Set: "new Set([K])", WeakMap: "new WeakMap([[K, K]])", WeakSet: "new WeakSet([K])",
  Request: 'new Request("a://b/", { method: "POST", body: "{}" })', Response: 'new Response("[1]")', Blob: 'new Blob(["ab"], { type: "a/b" })', File: 'new File(["ab"], "n", { lastModified: 1 })', FormData: "new FormData()", AbortController: "new AbortController()", AbortSignal: "new AbortController().signal", URL: 'new URL("a://b/c?d=1")', URLSearchParams: 'new URLSearchParams("a=1&b=2")',
};
for (const name of new Set([...borrowed.keys()].map((p) => p.split(".")[0]!))) program(`borrowed from ${name}`, (m) => {
  for (const path of borrowed.keys()) {
    if (!path.startsWith(name + ".")) continue;
    const k = path.split(".")[2]!, f = `${name}.prototype${call(k)}`;
    if (REFUSED.includes(k)) continue;
    const like = name === "Array" && k === "toLocaleString" ? "[1, 2]" : receivers[name] ?? (/Array$/.test(name) ? `new ${name}(2)` : `new ${name}("x")`);
    const args = name === "Array" && k === "toLocaleString" ? ["'en'"] : k.startsWith("toLocale") ? ["'en'", "{}"] : k === "localeCompare" ? ["K", "'en'", "{}"]
      : k === TO_PRIMITIVE ? ['"string"'] : k === "decode" ? ["new Uint8Array(1)", "ASKED(stream: false)"] : k === "encodeInto" ? ['"a"', "new Uint8Array(2)"]
      : k === "set" && /Array$/.test(name) ? ["{ length: 1, get 0() { return K; } }", "0"]
      : /^(?:map|filter|flatMap|every|some|forEach|find.*|reduce.*|sort|toSorted)$/.test(k) ? ["G", "K"] : ["K", "K", "K", "K"];
    if (name === "Array" && k !== "toLocaleString") {
      const like = "{ get length() { return 2; }, get 0() { return K; }, set 0(x: any) { console.log(typeof x); }, 1: K }";
      m.line(`const a = ${m.args([like])}, r: any = ${f}.apply(a, [${filled(m, args)}]); console.log(typeof r, a.length, typeof a[1]);`);
    }
    const waited = ["Request", "Response", "Blob"].includes(name) ? later("r") : "";
    m.line(`const f = ${f}; const r: any = f.call(${m.object()}, ${filled(m, args)}); console.log(typeof r); ${waited}`);
    m.line(`const r: any = Reflect.apply(${f}, ${m.args([like])}, [${filled(m, args)}]); console.log(typeof r); ${waited}`);
  }
});
for (const f of arrayCalls.keys()) program(`an array's ${f === ITERATOR ? "iterator" : f}`, (m) => {
  if (f === "toLocaleString") {
    for (const as of [[], ["K"], ["K", "K"], ["K", "K", "K"]]) m.line(`const x = new class { toLocaleString(a: any, b: any): any { console.log(a, b); return ${m.object()}; } }(); console.log(([[x]] as any).toLocaleString(${m.args(as)}));`);
    return;
  }
  for (const as of [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["0", "K"], ["K", "K"], ["1", "1", "K"], ["0", "1", "K", "K"], [], ["undefined"], ["undefined", "K"], ["[K]"], ["[K]", "K"]]) {
    const xs = m.args(["K"]), args = as.map((a) => (a === "F" ? back : a === "G" ? gives(m) : m.args([a])));
    m.line(`const xs: any[] = [${xs}, 2, , undefined]; const r: any = (xs as any)${call(f)}(${args.join(", ")}); console.log(typeof r, Array.isArray(r), r === xs, xs.length); for (const x of xs) void x; if (Array.isArray(r) || typeof r === "object" && r !== null && typeof r.next === "function") for (const x of r) void x;`);
  }
});
const uses = [["F"], ["F", "K"], ["G"], ["G", "K"], ["K"], ["K", "K"], []];
for (const f of patternCalls.keys()) program(`a pattern's ${f}`, (m) => {
  for (const a of ["K", "[K]", "2", "undefined"]) m.line(`console.log(/1/.${f}(${m.args([a])}));`);
});
for (const f of numericCalls.keys()) program(`a number's ${f}`, (m) => {
  for (const a of ["K", "[K]", "2", "undefined"]) m.line(`console.log((12.5 as any).${f}(${m.args([a])}));`);
});
for (const f of stringCalls.keys()) program(`a string's ${f}`, (m) => {
  if (f === "localeCompare" || f.startsWith("toLocale")) {
    for (const a of ["'en'", "['en']", "{ get length() { return 1; }, get 0() { return 'en'; } }"])
      m.line(`console.log(("abc" as any).${f}(${f === "localeCompare" ? m.object() + ", " : ""}${a}, { get numeric() { return true; } }));`);
    return;
  }
  for (const as of /^match/.test(f) ? [['"b"'], ["/b/g"], ["/(x)?b/g"], []] : [["K"], ["K", "K"], ['"b"', "K"], ["/(x)?b/g", "F"], ["/(?<n>b)/g", "G"], ['"b"', "F"], ["/b/g", '"$&c"'], [], ["undefined", "undefined"]]) m.line(`const r: any = ("abc" as any)${call(f)}(${filled(m, as)}); console.log(typeof r); ${through("r")}`);
});
for (const f of outsideCalls.keys()) program(`${f} of something from outside`, (m) => {
  if (/^(on|once|addListener)$/.test(f)) m.line(`const p: any = process.stdout; console.log(p.${f}("nothing", ${back}) === p);`);
  else if (["text", "json", "arrayBuffer", "bytes", "blob", "formData"].includes(f)) m.line(`const res = new Response("1", { headers: { "content-type": "application/x-www-form-urlencoded" } }); console.log(typeof await res.${f}());`);
  else if (f === "clone") m.line('console.log(new Response("x").clone().status);');
  else if (["get", "getSetCookie", "has", "set", "append", "delete"].includes(f)) m.line(`console.log((new Headers() as any).${f}("x", "y"));`);
  else if (f === "getAll") m.line('console.log(new FormData().getAll("x"));');
  else if (f === "stream" || f === "getReader" || f === "read") m.line('console.log((await new Blob(["x"]).stream().getReader().read()).value);');
  else if (f === "concat") m.line(`const xs: any = /a/.exec("a"); console.log(xs.concat(["z"], 1), xs.concat(...[[2], [3]]));`);
  else if (f === "postMessage") return;                  // (a port comes from a thread alone)
  else for (const as of f === "sort" ? [["F"], ["G"], []] : [["F"], ["G", "K"], ["F", "K"]]) m.line(`const xs: any = JSON.parse('[1, "a", { "b": [2] }]'), r: any = xs.${f}(${filled(m, as)}); console.log(typeof r, r === xs); ${through("r")}`);
});
for (const [name, { ctor, methods }] of libraryClasses) {
  const pairs = ctor && /Map/.test(name), full = (m: Maker): string => (name === "DataView" ? "new DataView(new ArrayBuffer(32))" : name === "ArrayBuffer" ? "new ArrayBuffer(32, { maxByteLength: 64 })" : name === "SharedArrayBuffer" ? "new SharedArrayBuffer(32, { maxByteLength: 64 })" : /^URL|^Request$/.test(name) || OF_THE_WEB.indexOf(name) > 2 ? receivers[name]! : name === "Response" ? `new Response(${m.args(["K", '{ headers: [["content-type", "application/x-www-form-urlencoded"], [K, K]] }'])})` : /^(Date|Text)/.test(name) ? `new ${name}()` : `new ${name}(${m.args([pairs ? "[[K, K], [K, K]]" : "[K, K]"])})`);
  // (a generator is made by a function of the program: one that is handed things and yields them, one that yields what is in
  //  an array and in another generator, and one that catches what it is thrown and yields that)
  const generators = ["const v = yield K; console.log(v); try { yield K; } finally { yield K; } return K;", "yield* [K, K]; const r = yield* (function* () { yield K; return K; })(); yield r; return K;",
    "try { yield K; } catch (e) { console.log(e); yield e; } return K;"];
  // (and an async one waits for what it yields and returns, and goes through what `for await` and its `yield*` go through)
  const waiting = ["const v = yield K; console.log(v); try { yield Promise.resolve(K); } finally { yield { then(ok: any): void { ok(K); } }; } return Promise.resolve(K);",
    "yield* [K, Promise.resolve(K)]; const r = yield* (async function* () { yield K; return Promise.resolve(K); })(); yield r; yield* ((n = 0): any => ({ [Symbol.asyncIterator]: () => ({ next: async () => ({ value: K, done: n++ > 1 }), return: async () => ({ value: K, done: true }) }) }))();",
    "try { yield K; } catch (e) { console.log(e); yield e; } for await (const x of [K, Promise.resolve(K)]) yield x; return await K;"];
  const makers: ((m: Maker) => string)[] = name === GENERATOR ? generators.map((g) => (m: Maker) => `(function* (): Generator<any, any, any> { ${m.args([g])} })()`) : name === ASYNC_GENERATOR ? waiting.map((g) => (m: Maker) => `(async function* (): AsyncGenerator<any, any, any> { ${m.args([g])} })()`) : name === EACH ? [(m) => `${m.args(["[K, K]"])}.values()`, (m) => `new Map(${m.args(["[[K, K]]"])}).entries()`, (m) => `new Set(${m.args(["[K]"])}).values()`] : name === HELPER ? ["map((x: any) => x)", "filter(() => true)", "take(2)", "flatMap((x: any) => [x])"].map((h) => (m: Maker) => `(${m.args(["[K, K]"])} as any).values().${h}`) : [full];
  for (const k of new Set(methods.flatMap(([names]) => names))) if (!REFUSED.includes(k)) program(`${name}'s ${k === ITERATOR ? "iterator" : k === ASYNC_ITERATOR ? "async iterator" : symbol(k) ?? k}`, (m) => {
    for (const as of k === TO_PRIMITIVE ? [['"string"'], ['"number"'], ['"default"'], ["K"]] : k === "encodeInto" ? [['"ab"', "new Uint8Array(4)"]] : name === "TextDecoder" || /^toLocale/.test(k) ? [[], ["undefined", "ASKED(stream: false)"]] : uses) for (const make of makers) {
      // (what an async generator gives is waited for, twice, and then it is gone through)
      const waited = name === ASYNC_GENERATOR ? 'const v: any = await Promise.resolve(r).then((x: any) => x, (e: any) => e); console.log(typeof v, typeof v?.value); const w: any = await c.next(); console.log(typeof w.value); for await (const x of c) void x;' : ["Request", "Response", "Blob"].includes(name) ? `${later("r")} console.log(c.bodyUsed, c.body);` : /^Abort/.test(name) ? "console.log(c.aborted, typeof c.reason, c.onabort);" : "";
      for (const args of ways(m, as)) m.line(`const c: any = ${make(m)}; const r: any = c${call(k)}(${args}); console.log(typeof r, r === c, c.size); ${waited} ${through("r")} ${through("c")}`);
    }
  });
  if (name === "DataView") program("new DataView", (m) => {
    for (const as of [["new ArrayBuffer(32)", "K", "K"], ["new SharedArrayBuffer(32)", "K"], ["K"]]) for (const args of ways(m, as))
      m.line(`const c = new DataView(${args}); console.log(c instanceof DataView, c.byteOffset, c.byteLength, c.buffer.byteLength);`);
  });
  else if (name === "RegExp") program("new RegExp", (m) => {
    for (const how of ["new ", ""]) for (const as of [[], ["K"], ["K", "K"], ['"a"', '"g"'], ["/x/"], ["/x/g", "K"], ["undefined", "undefined"]]) for (const args of ways(m, as))
      m.line(`const r: any = ${how}RegExp(${args}); console.log(typeof r, String(r), typeof r.source, r.flags, r.lastIndex, r.constructor === RegExp); r.lastIndex = ${m.object()}; r.exec("a"); console.log(typeof r.lastIndex, Object.keys(r)); console.log(r);`);
  });
  else if (name === "ArrayBuffer" || name === "SharedArrayBuffer") program(`new ${name}`, (m) => {
    for (const as of [["8"], ["8", "ASKED(maxByteLength: 16)"], ["K"]]) for (const args of ways(m, as))
      m.line(`const c = new ${name}(${args}); console.log(c instanceof ${name}, c.byteLength, c.maxByteLength);`);
  });
  else if (name === "Date") program("new Date", (m) => { for (const as of [["K"], ["K", "K", "K", "K", "K", "K", "K"], ["0"], ['"1970-01-01"'], [], ["new Date(0)"]]) m.line(`const d: any = new Date(${(m.args(as))} as any); console.log(d instanceof Date, d.constructor === Date); console.log(typeof String(d), typeof +d, typeof (d - 1)); console.log(JSON.stringify({ d }).length > 0);`.replace("new Date( as any)", "new Date()")); });
  else if (name === "URL") program("new URL", (m) => {
    const parts = ["href", "origin", "protocol", "username", "password", "host", "hostname", "port", "pathname", "search", "hash"];
    for (const as of [["K"], ['"a://b"', "K"], ['"/x"', '"a://b"'], ['"a://b?c=1"', "undefined"], ["new URL(\"a://b\")"]]) for (const args of ways(m, as)) m.line(`const u: any = new URL(${args}); console.log(u instanceof URL, u.constructor === URL, ${parts.map((k) => `u.${k}`).join(", ")}, u.searchParams === u.searchParams, u.searchParams.size); console.log(u, String(u), JSON.stringify([u]), Object.keys(u));`);
    for (const k of parts) m.line(`const u: any = new URL("a://b/c?d=1"); u.${k} = ${m.object()}; console.log(u.${k}, u.href, u.searchParams.get("d"));`);
    m.line(`const u: any = new URL("a://b/c?d=1"); u.other = ${m.object()}; for (const k in u) console.log(k, typeof u[k]); u.searchParams = 1;`);
  });
  // (what is put into a form comes out again, and a file of the program's is the same one)
  else if (name === "FormData") program("new FormData", (m) => {
    for (const [k, v, more] of [['"a"', "K", ""], ["K", '"b"', ""], ['"a"', 'new File(["x"], "n", { lastModified: 1 })', ""], ['"a"', 'new File(["x"], "n", { lastModified: 1 })', ', "other"'], ['"a"', 'new Blob(["x"])', ""], ['"a"', 'new Blob(["x"])', ", K"], ['"a"', "K", ', "b"']] as const) for (const put of ["append", "set"]) for (const held of ["", `v.held = K; `])
      m.line(`${m.args([`const f: any = new FormData(), v: any = ${v}; ${held}f.${put}(${k}, v${more}); const r: any = f.get("a")`])}; console.log(f instanceof FormData, r === v, r?.held, f.has("a"), f.getAll("a")[0] === v, Object.keys(f)); f.forEach(function (this: any, x: any, k: any, all: any) { console.log(typeof x, x.size, x.name, k, all === f, this); }, ${m.object()}); for (const [k, x] of f) console.log(k, typeof x, x.name, x.held); console.log([...f.keys()], [...f.values()].length);`);
  });
  else if (name === "Blob" || name === "File") for (const by of ["parts", "options"]) program(`new ${name} by its ${by}`, (m) => {
    const parts = ["K", "[K]", '["a", K, new Uint8Array(2), new Blob(["b"])]', "new Set([K])", "{ [Symbol.iterator]: () => [K].values() }", '"a"'], options = ["", 'ASKED(type: "text/plain")', '{ type: K, endings: K, lastModified: K }', "K"], mid = name === "File" ? ["K"] : [];
    for (const as of by === "parts" ? parts.map((a) => [a, ...mid]) : options.map((b) => ['["a"]', ...mid, ...(b ? [b] : [])])) for (const args of name === "File" ? [filled(m, as)] : ways(m, as)) m.line(`const b: any = new ${name}(${args}); console.log(b instanceof Blob, b instanceof File, b.constructor === ${name}, b.size, b.type, b.name, typeof b.lastModified, String(b), JSON.stringify([b])); const c: any = structuredClone(b), s: any = b.slice(0, 1), r: any = b.stream(); console.log(c.size, s.size, typeof r, c.name, s.name); for (const k in b) console.log(k, typeof b[k]);`);
  });
  else if (name === "AbortController") for (const [n, ear] of ["function (this: any, e: any) { console.log(this, e.type, e.target === s, this.reason?.id, e.target.held); }", '{ handleEvent(this: any, e: any) { console.log("asked", this.more, e.target.reason?.id); }, more: K }', "null", "K"].entries()) program(`new AbortController, heard ${n}`, (m) => {
    for (const why of ["", "undefined", "K", '"a"', "null"]) m.line(m.args([`const c: any = new AbortController(${ear === "K" ? "K" : ""}), s: any = c.signal; s.held = K; s.addEventListener("abort", ${ear}, ASKED); s.onabort = ${ear}; console.log(s === c.signal, s.aborted, typeof s.onabort); c.abort(${why}); console.log(s.aborted, typeof s.reason, s.reason?.id, s.onabort, c, s, Object.keys(s)); try { s.throwIfAborted(); } catch (e: any) { console.log(typeof e, e?.id); }`.replace("ASKED", '{ get once(): any { console.log("once"); return K; } }')]));
    if (n) return;
    for (const why of ["", "K"]) m.line(m.args([`const s: any = AbortSignal.abort(${why}), t: any = AbortSignal.any([s, new AbortController().signal]); console.log(s, t, typeof s.reason, t.reason.id, t.reason === s.reason, AbortSignal.timeout(1e6).aborted); try { t.throwIfAborted(); } catch (e: any) { console.log(typeof e, e.id); }`]));
    m.line(m.args([`const c: any = new AbortController(), q: any = new Request("a://b/", { signal: c.signal }), p: any = fetch("data:,x", { signal: c.signal }); c.abort(K); console.log(q.signal.aborted, q.signal.reason); try { await p; } catch (e) { console.log(e); }`]));
    m.line(m.args([`const e: any = new Event("abort"), s: any = new AbortController().signal; e.held = K; s.addEventListener("abort", (x: any) => { console.log(x === e, x.held); }); console.log(s.dispatchEvent(e), s.dispatchEvent(K));`]));
  });
  else if (name === "AbortSignal") program("new AbortSignal", (m) => m.line("console.log(new (AbortSignal as any)());"));
  else if (OF_THE_WEB.includes(name)) program(`new ${name}`, (m) => {
    const parts = { Headers: [], Request: ["method", "url", "destination", "referrer", "referrerPolicy", "mode", "credentials", "cache", "redirect", "integrity", "duplex", "bodyUsed", "keepalive", "isReloadNavigation", "isHistoryNavigation", "body", "signal"], Response: ["status", "statusText", "type", "url", "ok", "redirected", "bodyUsed", "body"] }[name]!;
    const bodies = ["K", '"a"', "null", "new Uint8Array(3)", 'new URLSearchParams("a=1")', 'new Blob(["a"])', 'new Blob(["a"]).stream()', "new Headers({ a: K })"], inits = ["ASKED(status: 201)", '{ headers: [[K, K]], statusText: K }', "{ headers: new Headers({ a: K }) }", 'new Response("a", { status: 202 })', "K"];
    const pairs = ["", "undefined", "K", "[[K, K]]", "{ a: K }", "{ get x() { return K; } }", "new Map([[K, K]])", "new Headers({ a: K })", "[[K, K]].values()", "{ [Symbol.iterator]: () => [[K, K]].values() }", "5"];
    const asked = ['"a://b/"', 'new URL("a://b/")', 'new Request("a://b/", { method: "POST", body: "x" })', "K"], told = ['ASKED(method: "POST")', '{ method: "POST", body: K, headers: { a: K } }', "{ signal: new AbortController().signal, headers: new Headers([[K, K]]) }", "K"];
    const all = name === "Headers" ? pairs.map((a) => [a]) : name === "Request" ? [...asked.map((a) => [a]), ...told.map((b) => ['"a://b/"', b])] : [...bodies.map((a) => [a]), ...inits.map((b) => ['"a"', b])];
    for (const as of all) for (const args of (name === "Headers" ? [m.args(as)] : ways(m, as))) m.line(`const r: any = new ${name}(${args}${name === "Headers" && as[0] ? " as any" : ""}); console.log(r instanceof ${name}, r.constructor === ${name}, ${[...parts, ...(name === "Headers" ? [] : ["headers"])].map((k) => `r.${k}, `).join("")}String(r), Object.keys(r)); console.log(r, JSON.stringify([r]), { ...r });`
      + (name === "Headers" ? " console.log([...r], r.get(\"a\"), r.get(\"b\"));" : " console.log(r.headers === r.headers, [...r.headers], r.headers.get(\"a\")); for (const k in r) console.log(k, typeof r[k]);"));
    m.line(`const r: any = new ${name}(${name === "Request" ? '"a://b/"' : ""}); r.other = ${m.object()}; for (const k in r) console.log(k, typeof r[k]); r.headers = 1;`);
  });
  else if (name === "URLSearchParams") program("new URLSearchParams", (m) => {
    for (const from of ["", "null", "undefined", ...(functions ? [] : ["K"]), '"a=1"', "5", "[[K, K]]", '[["a", "b"], ["a", "c"]]', "[K]", "{ a: K }", "{ get x() { return K; } }", "new Map([[K, K]])", 'new URLSearchParams("a=1")', "[[K, K]].values()", "{ [Symbol.iterator]: () => [[K, K]].values() }", 'new URL("a:b?c=d").searchParams'])
      m.line(`const p: any = new URLSearchParams(${m.args([from])}${from ? " as any" : ""}); console.log(p instanceof URLSearchParams, p.constructor === URLSearchParams, p.size, String(p), p.get("a"), p.getAll("a"), Object.keys(p)); console.log(p, JSON.stringify([p])); ${through("p")} for (const k in p) console.log(k, typeof p[k]);`);
  });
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
for (const c of libraryNews.keys()) if (/Array$/.test(c)) program(`new ${c}`, (m) => { for (const as of [...ITERABLES.map((as) => as.slice(0, 1)), [], ["new ArrayBuffer(16)", "K", "K"], ["new SharedArrayBuffer(16)", "8"]]) m.line(`const r: any = new ${c}(${filled(m, as)} as any); console.log(typeof r, r.length, r[0]); r[0] = ${m.object()}; ${through("r")}`.replace("( as any)", "()")); });
else if (["String", "Number", "Boolean"].includes(c)) program(`new ${c}`, (m) => {
  for (const as of [[], ["K"], ["K", "K"], ['"a"', '"g"'], ["/x/"]]) for (const args of ways(m, as))
    m.line(`const r: any = new ${c}(${args}); console.log(typeof r, typeof r.valueOf(), r.constructor === ${c});`);
});
else program(`new ${c}`, (m) => { m.line(`const r: any = new ${c}(8); console.log(typeof r);`); });
for (const c of ERRORS) program(`${c} and a class below it`, (m) => {
  m.line("Error.stackTraceLimit = 0; console.log(Error.stackTraceLimit);");        // (a stack says where the program stands)
  const reads = "console.log(typeof e.message, typeof e.name, typeof e.stack, String(e), e.toString(), e instanceof Error, `${e}`.length, typeof e.cause, Object.keys(e)); console.log(e, [e], { in: e }, JSON.stringify(e)); throw e;";
  for (const how of ["new ", ""]) for (const as of [["K"], ["K", "{ cause: K }"], ["undefined", "ASKED(cause: K)"], [], ['"a"', "K"], ['"a"', "1"]]) m.line(`const e: any = ${how}(${c} as any)(${filled(m, as)}); ${reads}`.replace(`(${c} as any)`, how ? `(${c} as any)` : c));
  for (const own of ["name: any = K;", "get name(): any { console.log(this.more); return K; }", "get message(): any { return K; } set message(v: any) { console.log(v); }", "get cause(): any { return K; }", "get stack(): any { return K; }", "errors: any = [K];", "toString(): any { return this.more; }"])
    m.line(`class Own extends ${c} { more: any = ${m.args(["K"])}; ${m.args([own])} } const e: any = new Own("a"); ${reads}`);
  m.line(`const e: any = new ${c}("a"); e.name = ${m.args(["K"])}; e.message = ${m.args(["K"])}; e.stack = ${m.args(["K"])}; ${reads.replace("console.log(e, [e], { in: e }, JSON.stringify(e)); ", "")}`);
  if (c === "AggregateError") for (const how of ["new ", ""]) for (const [from] of ITERABLES) for (const as of [["K"], ["K", "{ cause: K }"], ["undefined", "ASKED(cause: K)"], []])
    m.line(`const e: any = ${how}(${c} as any)(${filled(m, [from!, ...as])}); console.log(typeof e.errors, e.errors.length, typeof e.errors[0]); ${reads}`.replace(`(${c} as any)`, how ? `(${c} as any)` : c));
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
// (`RegExp.$&` is no name that could be written so)
program("the constants", (m) => { for (const c of libraryConstants.keys()) { const it = c.replace(/\.([^\w.]*[^\w.$][^\w.]*)$/, '["$1"]'); m.line(`console.log(${JSON.stringify(c)}, typeof ${it}, ${it} === ${it});`); } });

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
  createHash: [['"sha256"'], ['"shake128"', "ASKED(outputLength: 8)"]], createHmac: [['"sha256"', '"k"'], ['"sha256"', "new Uint8Array(2)"]], hash: [['"sha1"', '"a"'], ['"sha1"', '"a"', '"buffer"'], ['"sha1"', '"a"', 'ASKED(outputEncoding: "buffer")']],
  pbkdf2Sync: [['"p"', '"s"', "1", "8", '"sha256"']], scryptSync: [['"p"', '"s"', "8", "ASKED(N: 2)"]], randomUUID: [[], ["ASKED(disableEntropyCache: true)"]], timingSafeEqual: [["new Uint8Array(2)", "new Uint8Array(2)"]], getHashes: [[]],
  randomBytes: [["4"], ["4", "F"]], randomInt: [["4"], ["1", "4"], ["4", "F"], ["1", "4", "F"]], getRandomValues: [["new Uint8Array(4)"]], "crypto.getRandomValues": [["new Uint8Array(4)"]], "crypto.randomUUID": [[]],
  gzipSync: [['"a"', "ASKED(level: 1)"]], gunzipSync: [['gzipSync("a")']], unzipSync: [['gzipSync("a")']], deflateSync: [['"a"']], inflateSync: [['deflateSync("a")']], deflateRawSync: [['"a"']], inflateRawSync: [['deflateRawSync("a")']],
  brotliCompressSync: [['"a"']], brotliDecompressSync: [['brotliCompressSync("a")']], crc32: [['"a"'], ['"a"', "1"]],
  isDeepStrictEqual: [["K", "K"], ["[1]", "[1]"]], format: [['"%s"', "K"], ["K"], []], inspect: [["K"], ["K", "ASKED(depth: 1)"]], stripVTControlCharacters: [['"a"']],
};
/** What is not run here: it ends the process by a signal, or stands in a package that Node does not have. */
const UNRUN = /^process\.(abort|reallyExit)$|^@|^garnet:/;
const plain = (path: string): [line: string, name: string] => { const m = /^(node:[\w/]+)\.(\w+)((?:\.\w+)*)$/.exec(path); return m ? [`import { ${m[2]} } from "${m[1]}";`, m[2]! + m[3]!] : ["", path]; };
for (const path of nodeCalls.keys()) if (!UNRUN.test(path)) {
  // (what gives a promise of what another gives takes the same)
  const [, name] = plain(path), m = new Maker(), waits = /^node:fs[/.]promises\.(\w+)$/.exec(path)?.[1];
  if (waits) for (const as of waits === "access" ? [['"/"'], ['"/nowhere"']] : NODES[`${waits}Sync`]!) for (const args of ways(m, as)) m.line(`const p: any = ${name}(${args}); console.log(typeof p.then); const r: any = await p; console.log(typeof r, Array.isArray(r)); ${through("r")}`);
  else for (const as of NODES[name] ?? (path.startsWith("process.") ? [[]] : [["nobody has written down what it takes"]])) for (const args of ways(m, as)) m.line(`const r: any = ${name}(${args}); console.log(typeof r, Array.isArray(r)); ${through("r")}`);
  const text = m.text(), lines = new Set([...nodeCalls.keys()].map(plain).filter(([l, n]) => l && new RegExp(`\\b${n}\\(`).test(text)).map(([l]) => l));
  libraryPrograms.set(path, `${[...lines].join("\n")}\n${text}`);
}
program("Node's constants", (m) => { for (const c of nodeConstants.keys()) if (!UNRUN.test(c) && c.startsWith("process.")) m.line(`console.log("${c}", typeof ${c}, ${c} === ${c}); const v: any = ${c}; if (Array.isArray(v)) for (const x of v) void x;`); m.line("process.exitCode = 0; process.env.TOUCHSTONE_NOTHING = 1 as any; console.log(process.env.TOUCHSTONE_NOTHING, process.env[\"HOME\"] === process.env.HOME);"); });
libraryPrograms.set("the modules' constants", `import { sep, delimiter } from "node:path"; import { EOL } from "node:os"; import { isMainThread, threadId, workerData, parentPort } from "node:worker_threads"; import * as path from "node:path"; import fs from "fs"; import own from "node:process"; import { Buffer as Bytes } from "node:buffer";
console.log(sep, delimiter, EOL.length, isMainThread, threadId, workerData, parentPort, path.sep, path.join("a", "b"), typeof fs.existsSync("/"), typeof own.pid, own.cwd() === process.cwd(), Bytes.from("a").length, typeof import.meta.url, import.meta.dirname!.length > 0);\n`);
for (const n of nodeNews.keys()) if (n === "URL") program("new URL", (m) => { m.line('const u: any = new URL("a", "file:///b"); console.log(u.href, typeof u.searchParams);'); });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // (another prototype for a function, and the names and symbols that one has, have no rule)
  const only = process.argv.slice(2).filter((a) => !a.startsWith("--")), refused = /setPrototypeOf|getOwnProperty(Descriptors|Names|Symbols)|ownKeys/;
  const asked = [...libraryPrograms].filter(([name]) => (!only.length || only.some((o) => name.includes(o))) && !(functions && refused.test(name)));
  let bad = 0, values = 0;
  await shared(asked.length, (k) => {
    const [name, text] = asked[k]!, { program, source } = load("library.ts", text), r = checkSource(program, source), o = observe(r, undefined, keeper);
    // (a function that is read for what it has is a refusal, which few of these programs do)
    if (r.status === "cannot tell" && !r.fault && r.gaps.every((g) => /^a function given to \w+, which reads what it has$/.test(g.why))) return { values: 0, why: undefined };
    const why = r.status === "cannot tell" ? `cannot tell: ${r.fault ?? r.gaps.map((g) => g.why).join("; ")}` : o.failed ?? (o.ended && `it ends early: ${o.ended}`) ?? (o.changed ? "with its values recorded it does something else" : undefined) ?? o.misses.map((x) => `${x.where} (${x.at}) was ${x.seen}`)[0];
    return { values: o.values, why: why && `${name}: ${why}${only.length ? `\n${text}` : ""}` };
  }, (made) => { values += made.values; if (made.why) { bad++; console.log(`FAIL  ${made.why}`); } });
  console.log(`${asked.length} programs for the library, ${values} values seen, ${bad} with something left out`);
  process.exitCode = bad ? 1 : 0;
}
