// What Node has beside the language: the modules that a program imports from it, `process`, `Buffer`. Each is said in the
// terms of library.ts, and only what some program has needed is here: the lowering refuses any other name.
//
// What Node gives comes from outside. What it is given it only reads, with all that is in it (`data`), and whatever it is
// given to call it calls with things from outside, at some time (`later`). Functions that could hand the program its own
// things are not to be added without a thought: `createRequire` and `process.getBuiltinModule` lead to the program's own
// module, `vm` and `inspector` to what every object has.
import { builtinModules } from "node:module";
import { runInThisContext } from "node:vm";
import type { PKind } from "./ir.ts";
import { cloned, data, forgets, later, libraryCalls, libraryNews, listener, listOf, numbers, before, others, ownly, theirOwn, timed, unknown, type Constant, type LibraryCall, type Out } from "./library.ts";

/** What is given back: a primitive, something from outside, numbers, or an array of texts or of things from outside. */
type Gives = PKind | "undef" | "null" | "outside" | "numbers" | "texts" | "things";
function give(o: Out, d: number, what: Gives): void {
  if (what === "undef") o.emit(["undef", d]);
  else if (what === "null") o.emit(["null", d]);
  else if (what === "outside") o.emit(["outside", d]);
  else if (what === "numbers") o.emit(["nums", d]);
  else if (what === "texts" || what === "things") {
    const x = o.temp();
    o.emit(what === "texts" ? ["prim", x, "str"] : ["outside", x]);
    o.emit(["copy", d, listOf(o, x)]);
  } else o.emit(["prim", d, what]);
}
const asks = (...gives: Gives[]): LibraryCall => (o, args, d) => { data(o, args); for (const w of gives) give(o, d, w); return true; };
/** The content of a file is a text where the second argument names an encoding, and bytes where there is none. */
const content: LibraryCall = (o, args, d, said) => { data(o, args); if (args.length > 1) give(o, d, "str"); if (!said[1]) give(o, d, "numbers"); return true; };
/** What comes as these where nothing else is said, and with more arguments, which may ask for it, as any of the others too. */
const unless = (plain: Gives, ...asked: Gives[]): LibraryCall => (o, args, d) => asks(plain, ...(args.length > 1 ? asked : []))(o, args, d, []);
/** Any of the arguments may be what Node is to call. */
const watches = (...gives: Gives[]): LibraryCall => (o, args, d) => {
  for (const a of args) {
    const f = o.temp(), other = o.temp();
    o.emit(["assume", f, a, ["made", "function"], true]);
    o.emit(["assume", other, a, ["made", "function"], false]);
    later(o, f, [], unknown(o), true);
    data(o, [other]);
  }
  for (const w of gives) give(o, d, w);
  return true;
};
const listens: LibraryCall = (o, [event, f], d) => { if (event !== undefined) o.emit(["coerce", event]); if (f !== undefined) listener(o, event!, f); theirOwn(o, d); return true; };
const all = (f: LibraryCall, ...names: string[]): Record<string, LibraryCall> => Object.fromEntries(names.map((n) => [n, f]));
const of = (module: string, calls: Record<string, LibraryCall>): [string, LibraryCall][] => Object.entries(calls).map(([k, f]) => [`${module}.${k}`, f]);
/** Makes a value and everything that it reaches immutable, and gives it back. (What is stored there later throws: that it
 *  goes there all the same is more than happens.) */
const publish: LibraryCall = (o, [v], d) => { o.emit(v === undefined ? ["undef", d] : ["copy", d, v]); return true; };
const SHARED = ["@scriptc/threads", "garnet:shared"];

export const nodeCalls = new Map<string, LibraryCall>([
  ...of("node:fs", {
    readFileSync: content,
    ...all(asks("undef"), "writeFileSync", "appendFileSync", "unlinkSync", "rmSync", "rmdirSync", "renameSync", "copyFileSync", "chmodSync", "closeSync", "truncateSync"),
    ...all(unless("str", "numbers"), "realpathSync", "mkdtempSync"), ...all(asks("num"), "openSync", "readSync", "writeSync"), ...all(asks("outside"), "statSync", "lstatSync", "fstatSync"),
    existsSync: asks("bool"), mkdirSync: asks("undef", "str"),
    // (of a `Date` it takes the time that is in it, and asks it for nothing)
    utimesSync: (o, [path, ...times], d) => {
      const others = times.map((t) => { if (!o.names("Date")) return t; const other = o.temp(); o.emit(["assume", other, t, ["inst", o.classOf("Date")], false]); return other; });
      return asks("undef")(o, path === undefined ? others : [path, ...others], d, []);
    },
    readdirSync: (o, args, d) => { data(o, args); give(o, d, "texts"); if (args.length > 1) give(o, d, "things"); return true; },
    watch: watches("outside"), watchFile: watches("outside"),
  }),
  ...of("node:path", { ...all(asks("str"), "dirname", "basename", "extname", "join", "normalize", "resolve", "relative"), isAbsolute: asks("bool"), parse: asks("outside") }),
  ...of("node:os", {
    ...all(asks("num"), "availableParallelism", "totalmem", "freemem", "uptime"), ...all(asks("str"), "homedir", "tmpdir", "platform", "arch", "hostname", "type", "release"),
    ...all(asks("outside"), "cpus", "loadavg"),
  }),
  ...of("node:url", { fileURLToPath: asks("str"), pathToFileURL: asks("outside") }),
  // (there is no output where it goes somewhere else)
  ...of("node:child_process", { ...all(asks("outside"), "spawnSync", "spawn"), ...all(unless("numbers", "str", "undef", "null"), "execSync", "execFileSync") }),
  ...of("process", {
    ...all(asks("undef"), "exit", "abort", "chdir", "emitWarning"), cwd: asks("str"), ...all(asks("num"), "uptime", "umask", "constrainedMemory", "availableMemory", "memoryUsage.rss"),
    ...all(asks("outside"), "hrtime", "memoryUsage", "cpuUsage", "threadCpuUsage", "resourceUsage"), "hrtime.bigint": asks("big"), kill: asks("bool"), ...all(listens, "on", "once", "addListener"),
    nextTick: (o, [f, ...args], d, _said, more) => { if (f !== undefined) later(o, f, before(args, more), others(o, more)); o.emit(["undef", d]); return true; },
  }),
  ...of("Buffer", {
    ...all(asks("num"), "byteLength", "compare"), ...all(asks("bool"), "isEncoding"), ...all(asks("numbers"), "concat", "alloc", "allocUnsafe"),
    isBuffer: (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
    // (the elements of an array become numbers. Another object it asks for its `valueOf`, its `type`, its `data`)
    from: (o, [from, ...args], d) => {
      const list = o.temp(), other = o.temp();
      if (from !== undefined) for (const [q, is] of [[list, true], [other, false]] as const) o.emit(["assume", q, from, ["arr"], is]);
      numbers(o, list);
      const its = o.temp();
      ownly(o, list, "valueOf", [[]], its);
      o.emit(["lib", o.temp(), o.owns ? [other, its] : [other]]);
      return asks("numbers")(o, args, d, []);
    },
  }),
  ["setImmediate", (o, [f, ...args], d, _said, more) => { timed(o, f, args, more, d); return true; }], ["clearImmediate", forgets],
  ...SHARED.flatMap((m) => of(m, { publish, isPublished: (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; } })),
]);

export const nodeNews = new Map<string, LibraryCall>([
  ["URL", asks("outside")],
  // (the data of a thread are cloned, and the rest of its options is read)
  ["node:worker_threads.Worker", (o, [file, options, ...rest], d) => {
    if (options !== undefined && o.relinks) data(o, [options]);      // (which may inherit some of them)
    else if (options !== undefined) {
      const literal = o.temp(), other = o.temp(), but = o.temp(), given = o.temp();
      o.emit(["assume", literal, options, ["made", "literal"], true]);
      o.emit(["assume", other, options, ["made", "literal"], false]);
      o.emit(["obj", but]);
      o.emit(["assign", but, literal, ["workerData"]]);
      o.emit(["get", given, literal, "workerData"]);
      cloned(o, [given]);
      data(o, [but, other]);
    }
    data(o, file === undefined ? rest : [file, ...rest]);
    o.emit(["outside", d]);
    return true;
  }],
]);

const constants = (module: string, kind: Constant, ...names: string[]): [string, Constant][] => names.map((n) => [`${module}.${n}`, kind]);
export const nodeConstants = new Map<string, Constant>([
  ["process", theirOwn],
  ...constants("process", "str", "execPath", "platform", "arch", "version", "title", "argv0"), ...constants("process", "num", "pid", "ppid"),
  ...constants("process", "outside", "exitCode", "env", "stdin", "stdout", "stderr", "versions", "release", "features"),
  ["process.argv", (o, d) => give(o, d, "texts")],
  ...constants("node:path", "str", "sep", "delimiter"), ["node:os.EOL", "str"],
  ["node:worker_threads.isMainThread", "bool"], ["node:worker_threads.threadId", "num"], ...constants("node:worker_threads", "outside", "workerData", "parentPort"),
  ...SHARED.flatMap((m) => constants(m, "bool", "sharesPublishedGraphs", "sharesGraphs", "sharesPostMessage")),
]);

/** The module's name with `node:` before it, where it is Node's. (One of them has two.) */
export const moduleName = (text: string): string => { const m = builtinModules.includes(text) && !text.startsWith("node:") ? `node:${text}` : text; return m === "node:sys" ? "node:util" : m; };
/** Node's globals that TypeScript's own declarations do not have. */
export const NODE = new Set(["process", "Buffer", "setImmediate", "clearImmediate"]);
/** Node's modules, and those of others with something here. What another has is something of which nobody knows anything. */
export const MODULES = new Set([...nodeCalls.keys(), ...nodeNews.keys(), ...nodeConstants.keys()].flatMap((k) => { const m = /^(node:\w+|@?[\w:/]+)\.\w/.exec(k)?.[1]; return m && /[:/]/.test(m) ? [m] : []; }));
for (const m of builtinModules) MODULES.add(moduleName(m));
/** What stands under the path here in Node: a text, since the observer runs it too, in the process of the program. */
export const STANDING = `(path) => {
  const m = /^(node:[\\w/]+)(?:\\.(.*))?$/.exec(path), of = m ? process.getBuiltinModule(m[1]) : globalThis;
  return m && !m[2] ? of : (m ? m[2] : path).split(".").reduce((o, k) => o?.[k], of);
}`;
export const standing = runInThisContext(STANDING) as (path: string) => unknown;
/** What `typeof` says of it, or that there is nothing. (Some of what a path can spell throws when it is read.) */
export const kindThere = (path: string): string => { try { const v = standing(path); return v === null ? "undefined" : typeof v; } catch { return "undefined"; } };
/** The functions of the library's, beside its classes, of which more is known here than of code from outside: what one of them
 *  makes, what stands under a name of theirs, or what inherits from what they have for a prototype (functions and iterators do
 *  from what these two have). A program that has got one as a value could put something else there. (What has a constant has a
 *  function too that is known.) */
export const KNOWN_PATHS = [...new Set(["Function", "Iterator", ...libraryNews.keys(), ...nodeNews.keys(), ...[...libraryCalls.keys(), ...nodeCalls.keys()].map((path) => path.slice(0, Math.max(path.lastIndexOf("."), 0)))])].filter((path) => path !== "");
// (and what one of them inherits from: what is put on `EventEmitter` stands under `Worker` too)
const above = (f: unknown): unknown[] => (typeof f === "function" ? [f, ...above(Object.getPrototypeOf(f))] : [f]);
const KNOWN = new Set(KNOWN_PATHS.flatMap((path) => above(standing(path))));
export const isKnown = (path: string): boolean => KNOWN.has(standing(path));
const first = new Map<unknown, string>(), names = new Map<string, string>();
for (const path of [...libraryCalls.keys(), ...nodeCalls.keys()]) {
  const f = standing(path);
  if (typeof f !== "function") continue;
  if (!first.has(f)) first.set(f, path);
  names.set(path, first.get(f)!);
}
/** The path of a function that has two, which is one function all the same. */
export const oneName = (path: string): string => names.get(path) ?? path;
/** What a module exports that is a global too: there it has its rules. */
const GLOBAL = /^node:(?:(process)$|process\.(.*)$|(?:buffer|perf_hooks|timers|url)\.(Buffer|performance|URL|set\w+|clear\w+)$)/;
export const globalName = (path: string): string => { const m = GLOBAL.exec(path); return m ? m[1] ?? (m[2] ? `process.${m[2]}` : m[3]!) : path; };
