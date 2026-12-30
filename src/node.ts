// What Node has beside the language: the modules that a program imports from it, `process`, `Buffer`. Each is said in the
// terms of library.ts, and only what some program has needed is here: the lowering refuses any other name.
//
// What Node gives comes from outside. What it is given it only reads, with all that is in it (`data`), and whatever it is
// given to call it calls with things from outside, at some time (`later`). Functions that could hand the program its own
// things are not to be added without a thought: `createRequire` and `process.getBuiltinModule` lead to the program's own
// module, `vm` and `inspector` to what every object has.
import { builtinModules } from "node:module";
import { runInThisContext } from "node:vm";
import { DISPOSE, type PKind } from "./ir.ts";
import { cloned, copied, data, forgets, freshArrayBuffer, element, foreign, formatted, inPromise, inspected, later, libraryCalls, libraryNews, listener, listOf, makeNums, numbers, numsFrom, before, objectsOf, others, ownly, prim, read, refusedWhere, SHARED_SLICE, theirOwn, timed, unknown, where, type Constant, type LibraryCall, type LibraryClass, type LibraryFunction, type LiteralVal, type Out } from "./library.ts";

/** What is given back: a primitive, something from outside, an object from there (`thing`), numbers, or an array of texts or of things from outside. */
type Gives = PKind | "undef" | "null" | "outside" | "thing" | "numbers" | "texts" | "things";
function give(o: Out, d: number, what: Gives): void {
  if (what === "undef") o.emit(["undef", d]);
  else if (what === "null") o.emit(["null", d]);
  else if (what === "outside") o.emit(["outside", d]);
  else if (what === "thing") {
    const some = o.temp(), none = o.temp();
    o.emit(["assume", some, foreign(o), ["typeof", "object"], true]);
    o.emit(["null", none]);
    o.emit(["assume", d, some, ["same", none], false]);
  }
  else if (what === "numbers") nodeBuffer(o, d);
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
/** It asks what it is given to be plain, and what it gives is said by its declaration alone. */
const unsaid = asks("outside");
const all = (f: LibraryCall, ...names: string[]): Record<string, LibraryCall> => Object.fromEntries(names.map((n) => [n, f]));
const of = (module: string, calls: Record<string, LibraryCall>): [string, LibraryCall][] => Object.entries(calls).map(([k, f]) => [`${module}.${k}`, f]);
/** Makes a value and everything that it reaches immutable, and gives it back. (What is stored there later throws: that it
 *  goes there all the same is more than happens.) */
const publish: LibraryCall = (o, [v], d) => { o.emit(v === undefined ? ["undef", d] : ["copy", d, v]); return true; };
/** These run nothing of what Node keeps, listeners, timers and what waits for something, before they give something back: that waits until all that is being run is
 *  over, and so does what `LATER` is given first and a function that `WHENEVER` is given. What the others are given they may run: an accessor, what makes a text of it, or
 *  what shows it in the error that they throw. `PRINTS` write to a stream, or listen themselves, and let whoever listens for it know that; what `SHOWS` run is written out. */
const quiet: Readonly<Record<string, string>> = {
  "node:path.": "\\w+|(?:posix|win32)\\.\\w+", "node:os.": "\\w+", "node:fs.": "\\w+Sync", "node:child_process.": "execSync|execFileSync|spawnSync",
  "node:crypto.": "createHash|createHmac|randomBytes|randomInt|getRandomValues|\\(hash\\)\\.(?:update|digest)|hash|pbkdf2Sync|scryptSync|randomUUID|timingSafeEqual", "node:url.": "fileURLToPath|pathToFileURL", "node:util.": "format|inspect|isDeepStrictEqual|stripVTControlCharacters", "node:zlib.": "\\w+Sync|crc32",
  "process.": "cwd|chdir|hrtime|hrtime\\.bigint|memoryUsage|uptime|cpuUsage|resourceUsage|umask|getuid|geteuid|getgid|getegid|nextTick|on|once|addListener|stdout\\.write|stderr\\.write",
  "Buffer.": "from|alloc|allocUnsafe|byteLength|concat|compare|isBuffer|isEncoding", "console.": "log|error|warn|info|debug",
  "": "performance\\.now|crypto\\.(?:randomUUID|getRandomValues)|(?:set|clear)(?:Timeout|Interval|Immediate)|queueMicrotask|atob|btoa",
};
export const QUIET = new RegExp(`^(?:${Object.entries(quiet).map(([of, its]) => `${of.replace(".", "\\.")}(?:${its})`).join("|")})$`);
export const LATER = /^(?:set(?:Timeout|Interval|Immediate)|queueMicrotask|process\.nextTick)$/, WHENEVER = /^node:crypto\.random(?:Bytes|Int)$/, PRINTS = /^(?:console|process\.(?:std(?:out|err)|(?:on|once|addListener)$))/, LISTENS = /^process\.(?:on|once|addListener)$/, SHOWS = /^(?:console|node:util)\./;
/** Node calls that terminate the process and never return normally (unless replaced on `process`, which the kernel refuses). */
export const NEVER_RETURNS = new Set(["process.exit", "process.abort", "process.reallyExit"]);
/** Terminates the process without returning a value. `process.exit` may run `"exit"` listeners synchronously and throw into a
 *  surrounding `try`/`catch`; `effects()` already tracks every non-language library call in `called`. */
const exits: LibraryCall = (o, args, d) => {
  data(o, args);
  const u = o.temp();
  o.emit(["undef", u]);
  o.emit(["assume", d, u, ["typeof", "undefined"], false]);
  return true;
};

/** Signal names that Node (`uv_signal_name` / `os.constants.signals`) can report on exit/termination across platforms. */
export const SIGNALS: readonly string[] = [
  "SIGABRT", "SIGALRM", "SIGBUS", "SIGCHLD", "SIGCONT", "SIGFPE", "SIGHUP", "SIGILL", "SIGINT", "SIGIO",
  "SIGIOT", "SIGKILL", "SIGPIPE", "SIGPOLL", "SIGPROF", "SIGPWR", "SIGQUIT", "SIGSEGV", "SIGSTKFLT",
  "SIGSTOP", "SIGSYS", "SIGTERM", "SIGTRAP", "SIGTSTP", "SIGTTIN", "SIGTTOU", "SIGUNUSED", "SIGURG",
  "SIGUSR1", "SIGUSR2", "SIGVTALRM", "SIGWINCH", "SIGXCPU", "SIGXFSZ", "SIGBREAK", "SIGLOST", "SIGINFO",
];
/** Hidden class name for `BigIntStats` (returned by `statSync(..., { bigint: true })`, which is not `instanceof fs.Stats`). */
export const BIGINT_STATS = "(BigIntStats)";
/** Private slots on `ChildProcess` storing registered listeners, `"newListener"`/`"removeListener"` hooks, and the shared `"error"` object. */
const CHILD_LISTEN = "\ue001child_listen";
const CHILD_META = "\ue001child_meta";
const CHILD_ERR = "\ue001child_err";
const STAT_DATE = (k: string): string => `\ue001${k}`;

const STATS_FIELDS = ["dev", "mode", "nlink", "uid", "gid", "rdev", "blksize", "ino", "size", "blocks", "atimeMs", "mtimeMs", "ctimeMs", "birthtimeMs"];
const BIGINT_STATS_FIELDS = [...STATS_FIELDS, "atimeNs", "mtimeNs", "ctimeNs", "birthtimeNs"];
const STATS_DATES = ["atime", "mtime", "ctime", "birthtime"];
const DIRENT_CHECKS = ["isFile", "isDirectory", "isBlockDevice", "isCharacterDevice", "isSymbolicLink", "isFIFO", "isSocket"];

/** Cached per-instance `Date` accessor on `Stats` / `BigIntStats` (Node creates the `Date` once on first read and allows assignment). It is
 *  made of the number that stands beside it by then: that a mere read has an object of the program's asked for its number has no rule. */
const statDate = (k: string): [string, LibraryFunction, LibraryFunction] => [
  k,
  [0, (o, self, _args, d) => { refusedWhere(o, objectsOf(o, read(o, self, `${k}Ms`)), "a file's time that is an object"); o.emit(["copy", d, read(o, self, STAT_DATE(k))]); }],
  [1, (o, self, [v]) => { o.emit(["set", self, STAT_DATE(k), v!]); }],
];
const returnsBool: LibraryFunction = [0, (o, _self, _args, d) => { o.emit(["prim", d, "bool"]); }];
/** Each of the questions asks `this._checkModeProperty`, which may be the program's, and that asks for `mode`. */
const STATS_CHECKS: [string[], LibraryFunction][] = [
  [DIRENT_CHECKS, [0, (o, self, _args, d) => { o.emit(["callm", d, self, "_checkModeProperty", [prim(o, "num")]]); }]],
  [["_checkModeProperty"], [0, (o, self, _args, d) => { o.emit(["coerce", read(o, self, "mode")]); o.emit(["prim", d, "bool"]); }]],
];
const returnsUndef: LibraryFunction = [0, (o, _self, _args, d) => { o.emit(["undef", d]); }];
const returnsSelf: LibraryFunction = [2, (o, self, args, d) => { data(o, args); o.emit(["copy", d, self]); }];

/** A Node `Buffer`: may share the global `Buffer` slab pool or have a fresh `ArrayBuffer`, and `.slice()` preserves its buffer. */
function nodeBuffer(o: Out, d: number): number {
  const r = makeNums(o, d, "Buffer", copied(o, o.poolBuffer(), freshArrayBuffer(o))), yes = o.temp();
  o.emit(["const", yes, "bool", "true"]);
  o.emit(["define", r, SHARED_SLICE, yes]);
  return r;
}
function freshBuffer(o: Out): number { const b = o.temp(); nodeBuffer(o, b); return b; }

/** A fresh Node system `Error` instance (e.g. ENOENT/ETIMEDOUT from `spawn`/`spawnSync`). */
function freshSystemError(o: Out, gate?: number): number {
  const e = o.temp();
  o.emit(["new", e, o.classOf("Error", gate), []]);
  const num = prim(o, "num"), str = prim(o, "str");
  o.emit(["define", e, "errno", num]);
  o.emit(["define", e, "code", str]);
  o.emit(["define", e, "syscall", str]);
  o.emit(["define", e, "path", str]);
  o.emit(["define", e, "spawnargs", listOf(o, str)]);
  return e;
}

/** What of the values (or of what stands in the lists) is no text, and what is from outside may be anything: Node says that a program's
 *  arguments and a folder's name are texts, and gives back what it was given. */
function noTexts(o: Out, vs: readonly number[], listed = false): number {
  const d = o.temp();
  for (const v of vs) {
    const list = o.temp();
    if (listed) o.emit(["assume", list, v, ["arr"], true]);
    o.emit(["assume", d, listed ? element(o, list) : v, ["typeof", "string"], false]);
  }
  return d;
}

/** A fresh plain object with born properties all holding `number` (`cpuUsage`, `threadCpuUsage`, `memoryUsage`). */
function numbersObject(keys: readonly string[]): LibraryCall {
  return (o, args, d, _said, more) => {
    data(o, more !== undefined ? [...args, more] : args);
    const obj = o.temp(), num = prim(o, "num");
    o.emit(["obj", obj, o.shape(keys)]);
    for (const k of keys) o.emit(["define", obj, k, num]);
    o.emit(["copy", d, obj]);
    return true;
  };
}

/** What the methods of a `ChildProcess` call on `this`: `once` calls `on`, and whatever happens is told by `emit`. */
const CHILD_ASKS = ["on", "prependListener", "emit", "removeListener", "removeAllListeners", "kill"];
/** `ChildProcess.prototype.{on, once, addListener, prependListener, prependOnceListener}`. */
const childOn: LibraryFunction = [2, (o, self, [ev, fn], d) => {
  const e = ev!, f = fn!;
  o.emit(["coerce", e]);
  o.emit(["set", self, CHILD_LISTEN, f]);
  o.emit(["call", o.temp(), read(o, self, CHILD_META), self, [e, f]]);
  const callSelf = (g: number, args: number[]): void => {
    const fnOnly = o.temp();
    o.emit(["assume", fnOnly, g, ["typeof", "function"], true]);
    o.emit(["call", o.temp(), fnOnly, self, args]);
  };
  const sErr = o.temp(), sExit = o.temp(), sClose = o.temp();
  o.emit(["const", sErr, "str", "error"]);
  o.emit(["const", sExit, "str", "exit"]);
  o.emit(["const", sClose, "str", "close"]);
  // `"error"` -> `(error: Error)` (shared per `ChildProcess` instance across all `"error"` listeners)
  const isErr = o.temp();
  o.emit(["assume", isErr, e, ["same", sErr], true]);
  callSelf(where(o, f, isErr), [read(o, self, CHILD_ERR)]);
  // `"exit"` / `"close"` -> `(code: number | null, signal: Signals | null)`
  const isExit = o.temp();
  o.emit(["assume", isExit, e, ["same", sExit], true]);
  o.emit(["assume", isExit, e, ["same", sClose], true]);
  const code = o.temp(), sig = o.temp();
  o.emit(["prim", code, "num"]);
  o.emit(["null", code]);
  for (const s of SIGNALS) o.emit(["const", sig, "str", s]);
  o.emit(["null", sig]);
  callSelf(where(o, f, isExit), [code, sig]);
  // Any other event name (or dynamic string/symbol/object): falls back to `outside` (and `"newListener"`/`"removeListener"` hooks receive registered listeners).
  const notErr = o.temp(), notExit = o.temp(), isOther = o.temp();
  o.emit(["assume", notErr, e, ["same", sErr], false]);
  o.emit(["assume", notExit, notErr, ["same", sExit], false]);
  o.emit(["assume", isOther, notExit, ["same", sClose], false]);
  const fOther = where(o, f, isOther);
  later(o, fOther, [], unknown(o), true);
  const sNew = o.temp(), sRem = o.temp(), isMeta = o.temp();
  o.emit(["const", sNew, "str", "newListener"]);
  o.emit(["const", sRem, "str", "removeListener"]);
  o.emit(["assume", isMeta, isOther, ["same", sNew], true]);
  o.emit(["assume", isMeta, isOther, ["same", sRem], true]);
  o.emit(["assume", isMeta, isOther, ["typeof", "object"], true]);
  o.emit(["assume", isMeta, isOther, ["typeof", "function"], true]);
  o.emit(["set", self, CHILD_META, where(o, f, isMeta)]);
  o.emit(["copy", d, self]);
}];

/** Node built-in classes modeled with nominal identity, born fields, and verified prototype methods. */
export const nodeClasses = new Map<string, LibraryClass>([
  ["node:fs.Stats", {
    outside: true,
    born: [...STATS_FIELDS, ...STATS_DATES.map(STAT_DATE)],
    ctor: [STATS_FIELDS.length, (o, self, args) => {
      STATS_FIELDS.forEach((k, i) => o.emit(["define", self, k, args[i]!]));
      for (const k of STATS_DATES) { const dt = o.temp(); o.emit(["new", dt, o.classOf("Date"), []]); o.emit(["define", self, STAT_DATE(k), dt]); }
    }],
    getters: STATS_DATES.map(statDate),
    methods: STATS_CHECKS,
  }],
  [BIGINT_STATS, {
    hidden: true,
    born: [...BIGINT_STATS_FIELDS, ...STATS_DATES.map(STAT_DATE)],
    ctor: [BIGINT_STATS_FIELDS.length, (o, self, args) => {
      BIGINT_STATS_FIELDS.forEach((k, i) => o.emit(["define", self, k, args[i]!]));
      for (const k of STATS_DATES) { const dt = o.temp(); o.emit(["new", dt, o.classOf("Date"), []]); o.emit(["define", self, STAT_DATE(k), dt]); }
    }],
    getters: STATS_DATES.map(statDate),
    methods: STATS_CHECKS,
  }],
  ["node:fs.Dirent", {
    outside: true,
    born: ["name", "parentPath"],
    ctor: [3, (o, self, [name, _type, parentPath]) => {
      o.emit(["define", self, "name", name!]);
      o.emit(["define", self, "parentPath", parentPath!]);
    }],
    methods: [[DIRENT_CHECKS, returnsBool]],
  }],
  ["node:child_process.ChildProcess", {
    outside: true,
    born: ["killed", "connected", "exitCode", "signalCode", CHILD_ERR],
    ctor: [0, (o, self) => {
      const bool = prim(o, "bool"), str = prim(o, "str"), outAny = o.temp();
      o.emit(["outside", outAny]);
      o.emit(["null", outAny]);
      o.emit(["undef", outAny]);
      const numOrNull = o.temp(), numOrUndef = o.temp(), sigOrNull = o.temp(), outOrNull = o.temp();
      o.emit(["prim", numOrNull, "num"]);
      o.emit(["null", numOrNull]);
      o.emit(["prim", numOrUndef, "num"]);
      o.emit(["undef", numOrUndef]);
      for (const s of SIGNALS) o.emit(["const", sigOrNull, "str", s]);
      o.emit(["null", sigOrNull]);
      o.emit(["outside", outOrNull]);
      o.emit(["null", outOrNull]);
      o.emit(["define", self, "killed", bool]);
      o.emit(["define", self, "connected", bool]);
      o.emit(["define", self, "exitCode", numOrNull]);
      o.emit(["define", self, "signalCode", sigOrNull]);
      o.emit(["define", self, CHILD_ERR, freshSystemError(o)]);
      // (Node calls these for the process, now or at any time later, whoever has put them there)
      for (const k of CHILD_ASKS) { const fn = o.temp(), mine = o.temp(); o.emit(["assume", fn, read(o, self, k), ["made", "function"], true]); o.emit(["assume", mine, fn, ["made", "library"], false]); refusedWhere(o, mine, `a process whose \`${k}\` is the program's`); }
      // Optional / nullable fields (pid is `undefined` on failed spawn / `new ChildProcess()`, _maxListeners is `undefined`, _handle is `null`)
      o.emit(["define", self, "pid", numOrUndef]);
      o.emit(["define", self, "spawnfile", str]);
      o.emit(["define", self, "spawnargs", listOf(o, str)]);
      for (const k of ["stdin", "stdout", "stderr"]) o.emit(["define", self, k, outOrNull]);
      o.emit(["define", self, "stdio", listOf(o, outOrNull)]);
      for (const k of ["send", "disconnect", "channel", "_events", "_eventsCount", "_maxListeners", "_closesNeeded", "_closesGot", "_handle"]) o.emit(["define", self, k, outAny]);
    }],
    methods: [
      [["on", "once", "addListener", "prependListener", "prependOnceListener"], childOn],
      [["emit"], [1, (o, self, [ev], d, rest) => {
        if (ev !== undefined) o.emit(["coerce", ev]);
        const f = read(o, self, CHILD_LISTEN);
        o.emit(rest !== undefined ? ["call", o.temp(), f, self, [], rest] : ["call", o.temp(), f, self, []]);
        o.emit(["prim", d, "bool"]);
      }, true]],
      [["kill"], [1, (o, _s, args, d) => { data(o, args); o.emit(["prim", d, "bool"]); }]],
      [["ref", "unref", DISPOSE], returnsUndef],
      // (it keeps the very list that it is given)
      [["spawn"], [1, (o, self, args, d) => {
        const list = o.temp();
        o.emit(["assume", list, read(o, args[0]!, "args"), ["arr"], true]);
        o.emit(["set", self, "spawnargs", list]);
        o.emit(["set", read(o, self, CHILD_ERR), "spawnargs", list]);
        data(o, args);
        o.emit(["outside", d]);
      }]],
      [["setMaxListeners"], returnsSelf],
      [["removeListener", "off"], [2, (o, self, [ev, fn], d) => {
        if (ev !== undefined) o.emit(["coerce", ev]);
        o.emit(["call", o.temp(), read(o, self, CHILD_META), self, [ev!, fn!]]);
        o.emit(["copy", d, self]);
      }]],
      [["removeAllListeners"], [1, (o, self, args, d) => {
        data(o, args);
        o.emit(["call", o.temp(), read(o, self, CHILD_META), self, [prim(o, "str"), read(o, self, CHILD_LISTEN)]]);
        o.emit(["copy", d, self]);
      }]],
      [["getMaxListeners", "listenerCount"], [1, (o, _s, args, d) => { data(o, args); o.emit(["prim", d, "num"]); }]],
      [["listeners", "rawListeners"], [1, (o, self, args, d) => {
        data(o, args);
        const r = o.temp();
        o.emit(["arr", r]);
        o.emit(["putElem", r, read(o, self, CHILD_LISTEN)]);
        o.emit(["putElem", r, unknown(o)]);
        o.emit(["copy", d, r]);
      }]],
      [["eventNames"], [0, (o, _s, _a, d) => {
        const r = o.temp();
        o.emit(["arr", r]);
        o.emit(["putElem", r, prim(o, "str")]);
        o.emit(["putElem", r, prim(o, "sym")]);
        o.emit(["copy", d, r]);
      }]],
    ],
  }],
]);

/** Prototype method names of `nodeClasses` (for `alsoPut` tracking). */
export const NODE_THEIR_NAMES: ReadonlySet<string> = new Set([...nodeClasses.values()].flatMap((c) => c.methods.flatMap(([ks]) => ks)));

/** `statSync` / `lstatSync` (`mayThrowIfNoEntry = true`) and `fstatSync` (`mayThrowIfNoEntry = false`). */
function statSyncCall(supportsThrowIfNoEntry: boolean): LibraryCall {
  return (o, args, d, _said, more) => {
    data(o, more !== undefined ? [...args, more] : args);
    const opt: LiteralVal = o.literalArg(1);
    let mayNum = false, mayBig = false, mayUndef = false;
    if (opt.kind === "omitted" || opt.kind === "nullish") {
      mayNum = true;
    } else if (opt.kind === "obj") {
      const bi = opt.props.get("bigint");
      if (bi === undefined || bi.kind === "nullish" || (bi.kind === "bool" && !bi.value)) mayNum = true;
      else if (bi.kind === "bool" && bi.value) mayBig = true;
      else { mayNum = true; mayBig = true; }
      if (supportsThrowIfNoEntry) {
        const ti = opt.props.get("throwIfNoEntry");
        if (ti !== undefined && ti.kind !== "nullish" && !(ti.kind === "bool" && ti.value)) mayUndef = true;
      }
    } else {
      mayNum = true;
      mayBig = true;
      if (supportsThrowIfNoEntry) mayUndef = true;
    }
    if (mayNum) {
      const st = o.temp(), num = prim(o, "num");
      o.emit(["new", st, o.classOf("node:fs.Stats"), STATS_FIELDS.map(() => num)]);
      o.emit(["copy", d, st]);
    }
    if (mayBig) {
      const st = o.temp(), big = prim(o, "big");
      o.emit(["new", st, o.classOf(BIGINT_STATS), BIGINT_STATS_FIELDS.map(() => big)]);
      o.emit(["copy", d, st]);
    }
    if (mayUndef) o.emit(["undef", d]);
    return true;
  };
}

/** `readdirSync(path[, options])`: inspects literal options only; non-literal options union all return shapes. */
const readdirSyncCall: LibraryCall = (o, args, d, _said, more) => {
  data(o, more !== undefined ? [...args, more] : args);
  const opt: LiteralVal = o.literalArg(1);
  let wft: "false" | "true" | "either" = "either";
  let enc: "str" | "buf" | "either" = "either";
  if (opt.kind === "omitted" || opt.kind === "nullish") {
    wft = "false"; enc = "str";
  } else if (opt.kind === "str") {
    wft = "false"; enc = opt.value === "buffer" ? "buf" : "str";
  } else if (opt.kind === "obj") {
    const w = opt.props.get("withFileTypes");
    if (w === undefined || w.kind === "nullish" || (w.kind === "bool" && !w.value)) wft = "false";
    else if (w.kind === "bool" && w.value) wft = "true";
    const e = opt.props.get("encoding");
    if (e === undefined || e.kind === "nullish") enc = "str";
    else if (e.kind === "str") enc = e.value === "buffer" ? "buf" : "str";
  }
  const arr = o.temp();
  o.emit(["arr", arr]);
  if (wft !== "true") {
    if (enc !== "buf") o.emit(["putElem", arr, prim(o, "str")]);
    if (enc !== "str") o.emit(["putElem", arr, freshBuffer(o)]);
  }
  if (wft !== "false") {
    const name = o.temp();
    if (enc !== "buf") o.emit(["prim", name, "str"]);
    if (enc !== "str") o.emit(["copy", name, freshBuffer(o)]);
    const dt = o.temp();
    o.emit(["new", dt, o.classOf("node:fs.Dirent"), [name, prim(o, "num"), copied(o, prim(o, "str"), noTexts(o, args.slice(0, 1)))]]);
    o.emit(["putElem", arr, dt]);
  }
  o.emit(["copy", d, arr]);
  return true;
};

/** `spawnSync(command[, args][, options])`: 2-object union of spawned result vs spawn-failed result (ENOENT/etc., where `status: null`, `output: null`, `stdout: undefined`, `stderr: undefined`). */
const spawnSyncCall: LibraryCall = (o, args, d, _said, more) => {
  data(o, more !== undefined ? [...args, more] : args);
  let opt: LiteralVal;
  if (more !== undefined) {
    opt = { kind: "unknown" };
  } else if (args.length <= 1) {
    opt = { kind: "omitted" };
  } else if (args.length >= 3) {
    opt = o.literalArg(2);
  } else {
    const a1 = o.literalArg(1);
    opt = a1.kind === "arr" || a1.kind === "omitted" || a1.kind === "nullish" ? { kind: "omitted" }
      : a1.kind === "obj" ? a1 : { kind: "unknown" };
  }
  let enc: "str" | "buf" | "either" = "either";
  let outMode: "pipe" | "null" | "either" = "either";
  let errMode: "pipe" | "null" | "either" = "either";
  let extraSlots = true;
  const stdioSlot = (el: LiteralVal | undefined): "pipe" | "null" | "either" => {
    if (el === undefined || el.kind === "omitted" || el.kind === "nullish") return "pipe";
    if (el.kind === "str") return el.value === "pipe" ? "pipe" : el.value === "inherit" || el.value === "ignore" ? "null" : "either";
    if (el.kind === "num") return "null";
    return "either";
  };
  if (opt.kind === "omitted" || opt.kind === "nullish") {
    enc = "buf"; outMode = "pipe"; errMode = "pipe"; extraSlots = false;
  } else if (opt.kind === "obj") {
    const e = opt.props.get("encoding");
    if (e === undefined || e.kind === "nullish") enc = "buf";
    else if (e.kind === "str") enc = e.value === "" || e.value === "buffer" ? "buf" : "str";
    const st = opt.props.get("stdio");
    if (st === undefined || st.kind === "nullish" || (st.kind === "str" && st.value === "pipe")) {
      outMode = "pipe"; errMode = "pipe"; extraSlots = false;
    } else if (st.kind === "str" && (st.value === "inherit" || st.value === "ignore")) {
      outMode = "null"; errMode = "null"; extraSlots = false;
    } else if (st.kind === "arr") {
      outMode = stdioSlot(st.elements[1]);
      errMode = stdioSlot(st.elements[2]);
      extraSlots = st.elements.length > 3;
    }
  }
  const makeCaptured = (mode: "pipe" | "null" | "either"): number => {
    const p = o.temp();
    if (mode !== "null") {
      if (enc !== "buf") o.emit(["prim", p, "str"]);
      if (enc !== "str") o.emit(["copy", p, freshBuffer(o)]);
    }
    if (mode !== "pipe") o.emit(["null", p]);
    return p;
  };
  const num = prim(o, "num"), nullVal = o.temp();
  o.emit(["null", nullVal]);
  const numOrNull = o.temp(), sigOrNull = o.temp();
  o.emit(["prim", numOrNull, "num"]);
  o.emit(["null", numOrNull]);
  for (const s of SIGNALS) o.emit(["const", sigOrNull, "str", s]);
  o.emit(["null", sigOrNull]);
  const errInst = freshSystemError(o);
  o.emit(["putElem", read(o, errInst, "spawnargs"), noTexts(o, more !== undefined ? [...args, more] : args, true)]);

  // Branch 1: spawn succeeded (exited normally, by signal, timeout, or maxBuffer)
  const outPlace = makeCaptured(outMode), errPlace = makeCaptured(errMode);
  const outArr = o.temp();
  o.emit(["arr", outArr, 3]);
  o.emit(["define", outArr, "0", nullVal]);
  o.emit(["define", outArr, "1", outPlace]);
  o.emit(["define", outArr, "2", errPlace]);
  if (extraSlots) o.emit(["putElem", outArr, makeCaptured("either")]);
  const okObj = o.temp();
  o.emit(["obj", okObj, o.shape(["pid", "status", "signal", "output", "stdout", "stderr"])]);
  o.emit(["define", okObj, "pid", num]);
  o.emit(["define", okObj, "status", numOrNull]);
  o.emit(["define", okObj, "signal", sigOrNull]);
  o.emit(["define", okObj, "output", outArr]);
  o.emit(["define", okObj, "stdout", outPlace]);
  o.emit(["define", okObj, "stderr", errPlace]);
  o.emit(["define", okObj, "error", errInst]); // not in born -> Error | undefined

  // Branch 2: spawn failed (e.g. ENOENT / EACCES: status/signal/output are null, stdout/stderr are undefined, error is Error)
  const failObj = o.temp();
  o.emit(["obj", failObj, o.shape(["pid", "status", "signal", "output", "error"])]);
  o.emit(["define", failObj, "pid", num]);
  o.emit(["define", failObj, "status", nullVal]);
  o.emit(["define", failObj, "signal", nullVal]);
  o.emit(["define", failObj, "output", nullVal]);
  o.emit(["define", failObj, "error", errInst]);

  o.emit(["copy", d, okObj]);
  o.emit(["copy", d, failObj]);
  return true;
};

/** `process.stdout` / `process.stderr`: modeled as a typed external stream object (`fd` is optional because worker threads use
 *  `WritableWorkerStdio` where `fd === undefined`; `isTTY`/`columns`/`rows` are `undefined` when piped, redirected, or in a worker;
 *  all unlisted stream/EventEmitter properties and methods fall back soundly to `outside`). */
const stdioStream = (fd: "1" | "2"): Constant => (o, d) => {
  const num = o.internTy(["prim", "num"]), bool = o.internTy(["prim", "bool"]);
  const writeFn = o.internTy(["fn", 0, [], 0, bool]);
  const tid = o.internTy(["obj", [
    ["fd", true, o.internTy(["lit", "num", fd])],
    ["isTTY", true, o.internTy(["lit", "bool", "true"])],
    ["columns", true, num],
    ["rows", true, num],
    ["write", false, writeFn],
  ], null]);
  o.emit(["typed", d, tid]);
};

const SHARED = ["@scriptc/threads", "garnet:shared"];
const files: Record<string, LibraryCall> = {
    readFileSync: content,
    ...all(asks("undef"), "writeFileSync", "appendFileSync", "unlinkSync", "rmSync", "rmdirSync", "renameSync", "copyFileSync", "chmodSync", "closeSync", "truncateSync"),
    ...all(unless("str", "numbers"), "realpathSync", "mkdtempSync"), ...all(asks("num"), "openSync", "readSync", "writeSync"),
    statSync: statSyncCall(true), lstatSync: statSyncCall(true), fstatSync: statSyncCall(false),
    existsSync: asks("bool"), mkdirSync: asks("undef", "str"),
    // (of a `Date` it takes the time that is in it, and asks it for nothing)
    utimesSync: (o, [path, ...times], d) => {
      const others = times.map((t) => { if (!o.names("Date")) return t; const other = o.temp(); o.emit(["assume", other, t, ["inst", o.classOf("Date")], false]); return other; });
      return asks("undef")(o, path === undefined ? others : [path, ...others], d, []);
    },
    readdirSync: readdirSyncCall,
};
/** A text where an encoding is named, but for the one that is called "buffer", and bytes where there is none. */
const encoded = (o: Out, d: number, as: number | undefined): void => {
  const none = o.temp(), named = o.temp(), buffer = o.temp(), text = o.temp();
  if (as === undefined) return void give(o, d, "numbers");
  o.emit(["assume", none, as, ["typeof", "string"], false]);
  o.emit(["const", buffer, "str", "buffer"]);
  o.emit(["assume", none, as, ["same", buffer], true]);
  o.emit(["assume", named, as, ["typeof", "string"], true]);
  o.emit(["assume", text, named, ["same", buffer], false]);
  const bytes = o.temp();
  give(o, bytes, "numbers");
  o.emit(["copy", d, where(o, bytes, none)]);
  o.emit(["copy", d, where(o, prim(o, "str"), text)]);
};
/** It is given back with other numbers in it. */
const filled: LibraryCall = (o, [a], d) => { if (a === undefined) return false; o.emit(["copy", d, a]); return true; };
/** The two methods of what `createHash` and `createHmac` make, where it is seen that they are called for one (`hashes` in lower.ts). */
export const hashing = new Map<string, LibraryCall>([
  ["node:crypto.(hash).update", asks("thing")],
  ["node:crypto.(hash).digest", (o, args, d) => { data(o, args); encoded(o, d, args[0]); return true; }],
]);
/** What stands in `node:fs/promises`, which gives a promise of what the other gives. */
const inPromises = ["readFile", "writeFile", "appendFile", "unlink", "rm", "rmdir", "rename", "copyFile", "chmod", "truncate", "realpath", "mkdtemp", "stat", "lstat", "mkdir", "utimes", "readdir"];
export const nodeCalls = new Map<string, LibraryCall>([
  ...of("node:fs", { ...files, watch: watches("outside"), watchFile: watches("outside") }),
  ...["node:fs/promises", "node:fs.promises"].flatMap((m) => of(m, { ...Object.fromEntries(inPromises.map((k) => [k, inPromise(files[`${k}Sync`]!)])), access: inPromise(asks("undef")) })),
  ...of("node:path", { ...all(asks("str"), "dirname", "basename", "extname", "join", "normalize", "resolve", "relative"), isAbsolute: asks("bool"), parse: unsaid }),
  ...of("node:os", {
    ...all(asks("num"), "availableParallelism", "totalmem", "freemem", "uptime"), ...all(asks("str"), "homedir", "tmpdir", "platform", "arch", "hostname", "type", "release"),
    ...all(unsaid, "cpus", "loadavg"),
  }),
  ...of("node:url", { fileURLToPath: asks("str"), pathToFileURL: (o, args, d) => { data(o, args); o.emit(["new", d, o.classOf("URL"), []]); return true; } }),
  ...of("node:crypto", {
    ...all(asks("thing"), "createHash", "createHmac"), ...all(asks("numbers"), "pbkdf2Sync", "scryptSync"), randomUUID: asks("str"), timingSafeEqual: asks("bool"), getHashes: asks("texts"),
    // (with a function they give what they give to that, later, and nothing back)
    ...Object.fromEntries((["randomBytes", "randomInt"] as const).map((k): [string, LibraryCall] => [k, (o, args, d, _said, more) => {
      const f = o.temp(), given = o.temp(), failed = o.temp(), one = o.temp();
      const others = args.map((a) => { const x = o.temp(); o.emit(["assume", f, a, ["typeof", "function"], true]); o.emit(["assume", x, a, ["typeof", "function"], false]); return x; });
      data(o, others);
      give(o, given, k === "randomInt" ? "num" : "numbers");
      give(o, failed, "thing"); give(o, failed, k === "randomInt" ? "undef" : "null"); o.emit(["copy", one, given]); o.emit(["undef", one]);
      later(o, f, [failed, one]);
      o.emit(["copy", d, more === undefined ? others.reduce((v, x) => where(o, v, x), given) : given]);
      const none = o.temp(); o.emit(["undef", none]); o.emit(["copy", d, where(o, none, f)]);
      return true;
    }])),
    hash: (o, args, d, _said, more) => { data(o, args); if (args[2] === undefined || more !== undefined) o.emit(["prim", d, "str"]); if (args[2] !== undefined) { const options = o.temp(); o.emit(["assume", options, args[2], ["typeof", "object"], true]); encoded(o, d, args[2]); o.emit(["copy", d, where(o, prim(o, "str"), options)]); } return true; },
  }),
  ["crypto.randomUUID", asks("str")], ...of("crypto", { getRandomValues: filled }), ...of("node:crypto", { getRandomValues: filled }),
  ...of("node:zlib", { ...all(asks("numbers"), "gzipSync", "gunzipSync", "unzipSync", "deflateSync", "inflateSync", "deflateRawSync", "inflateRawSync", "brotliCompressSync", "brotliDecompressSync"), crc32: asks("num") }),
  ...of("node:util", { isDeepStrictEqual: asks("bool"), format: formatted, inspect: inspected, stripVTControlCharacters: asks("str") }),
  // (there is no output where it goes somewhere else)
  ...of("node:child_process", {
    spawnSync: spawnSyncCall,
    spawn: (o, args, d, _said, more) => {
      data(o, more !== undefined ? [...args, more] : args);
      const child = o.temp();
      o.emit(["new", child, o.classOf("node:child_process.ChildProcess"), []]);
      const error = read(o, child, CHILD_ERR), others = noTexts(o, more !== undefined ? [...args, more] : args, true);
      for (const x of [child, error]) o.emit(["putElem", read(o, x, "spawnargs"), others]);
      // (whoever gives up through a signal says why, and that may be anything)
      if (args.length > 1 || more !== undefined) o.emit(["define", error, "cause", foreign(o)]);
      o.emit(["copy", d, child]);
      return true;
    },
    ...all(unless("numbers", "str", "undef", "null"), "execSync", "execFileSync"),
  }),
  ...of("process", {
    ...all(exits, "exit", "abort", "reallyExit"),
    ...all(asks("undef"), "chdir", "emitWarning"), cwd: asks("str"), ...all(asks("num"), "uptime", "umask", "constrainedMemory", "availableMemory", "memoryUsage.rss"),
    ...all(unsaid, "hrtime", "resourceUsage"), "hrtime.bigint": asks("big"),
    cpuUsage: numbersObject(["user", "system"]),
    threadCpuUsage: numbersObject(["user", "system"]),
    memoryUsage: numbersObject(["rss", "heapTotal", "heapUsed", "external", "arrayBuffers"]),
    kill: (o, args, d) => { data(o, args); o.emit(["const", d, "bool", "true"]); return true; },
    ...all(listens, "on", "once", "addListener"),
    nextTick: (o, [f, ...args], d, _said, more) => { if (f !== undefined) later(o, f, before(args, more), others(o, more)); o.emit(["undef", d]); return true; },
  }),
  ...of("Buffer", {
    byteLength: asks("num"),
    compare: (o, args, d) => { data(o, args); for (const v of ["-1", "0", "1"]) o.emit(["const", d, "num", v]); return true; },
    ...all(asks("bool"), "isEncoding"), ...all(asks("numbers"), "concat", "alloc", "allocUnsafe"),
    isBuffer: (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; },
    // (the elements of an array become numbers. Another object it asks for its `valueOf`, its `type`, its `data`)
    from: (o, [from, ...args], d) => {
      if (from !== undefined) {
        const list = o.temp(), other = o.temp();
        for (const [q, is] of [[list, true], [other, false]] as const) o.emit(["assume", q, from, ["arr"], is]);
        numbers(o, list);
        const its = o.temp(), nonBuf1 = o.temp(), nonBuf2 = o.temp(), nonNum = o.temp();
        ownly(o, list, "valueOf", [[]], its);
        o.emit(["assume", nonBuf1, other, ["inst", o.classOf("ArrayBuffer")], false]);
        o.emit(["assume", nonBuf2, nonBuf1, ["inst", o.classOf("SharedArrayBuffer")], false]);
        o.emit(["assume", nonNum, nonBuf2, ["made", "numbers"], false]);
        o.emit(["lib", o.temp(), o.owns ? [nonNum, its] : [nonNum]]);
      }
      data(o, args);
      const r = numsFrom(o, d, "Buffer", from, o.poolBuffer()), yes = o.temp();
      o.emit(["const", yes, "bool", "true"]);
      o.emit(["define", r, SHARED_SLICE, yes]);
      return true;
    },
  }),
  ["setImmediate", (o, [f, ...args], d, _said, more) => { timed(o, f, args, more, d); return true; }], ["clearImmediate", forgets],
  ...SHARED.flatMap((m) => of(m, { publish, isPublished: (o, _args, d) => { o.emit(["prim", d, "bool"]); return true; } })),
]);

export const nodeNews = new Map<string, LibraryCall>([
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
const oneOfTexts = (...all: string[]): Constant => (o, d) => { for (const x of all) o.emit(["const", d, "str", x]); };
export const nodeConstants = new Map<string, Constant>([
  ["process", theirOwn],
  ...constants("process", "str", "execPath", "platform", "arch", "version", "title", "argv0"), ...constants("process", "num", "pid", "ppid"),
  ...constants("process", "outside", "exitCode", "env", "stdin", "versions", "release", "features"),
  ["process.stdout", stdioStream("1")], ["process.stderr", stdioStream("2")],
  ["process.argv", (o, d) => give(o, d, "texts")],
  ["node:path.sep", oneOfTexts("/", "\\")], ["node:path.delimiter", oneOfTexts(":", ";")], ["node:os.EOL", "str"],
  ["node:worker_threads.isMainThread", "bool"], ["node:worker_threads.threadId", "num"], ...constants("node:worker_threads", "outside", "workerData", "parentPort"),
  ...SHARED.flatMap((m) => constants(m, "bool", "sharesPublishedGraphs", "sharesGraphs", "sharesPostMessage")),
]);

/** The module's name with `node:` before it, where it is Node's. (One of them has two.) */
export const moduleName = (text: string): string => { const m = builtinModules.includes(text) && !text.startsWith("node:") ? `node:${text}` : text; return m === "node:sys" ? "node:util" : m; };
/** Node's globals that TypeScript's own declarations do not have. */
export const NODE = new Set(["process", "Buffer", "setImmediate", "clearImmediate"]);
/** Node's modules, and those of others with something here. What another has is something of which nobody knows anything. */
export const MODULES = new Set([...nodeCalls.keys(), ...nodeNews.keys(), ...nodeConstants.keys(), ...nodeClasses.keys()].flatMap((k) => { const m = /^(node:\w+|@?[\w:/]+)\.\w/.exec(k)?.[1]; return m && /[:/]/.test(m) ? [m] : []; }));
for (const m of builtinModules) MODULES.add(moduleName(m));
/** What is told here by nothing but its declaration, though there is a rule for what is above it or for what it does with its arguments. */
export const BY_TYPE: ReadonlySet<string> = new Set([...[...nodeCalls].flatMap(([path, f]) => (f === unsaid ? [path] : [])), "process.versions", "process.release", "process.features", "process.stdin", "node:worker_threads.parentPort"]);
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
export const KNOWN_PATHS = [...new Set(["Function", "Iterator", ...libraryNews.keys(), ...nodeNews.keys(), ...[...nodeClasses.keys()].filter((k) => !nodeClasses.get(k)!.hidden), ...[...libraryCalls.keys(), ...nodeCalls.keys()].map((path) => path.slice(0, Math.max(path.lastIndexOf("."), 0)))])].filter((path) => path !== "");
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
const GLOBAL = /^node:(?:(process)$|process\.(.*)$|(?:buffer|perf_hooks|timers|url)\.(Buffer|Blob|File|performance|URL|URLSearchParams|set\w+|clear\w+)$)/;
export const globalName = (path: string): string => { const m = GLOBAL.exec(path); return m ? m[1] ?? (m[2] ? `process.${m[2]}` : m[3]!) : path; };
