// The tests.    node tests/run.ts [--write] [--first] [--names=JSON] [--kept] [--again | --once]
//
// (--first: stop at the first failure. --names: only the pieces of these names. --kept: what the programs do under Node is taken from files that checker.setup.ts has
// written, for whoever runs this again and again with another checker. --again: only the programs in a function that is called many times; --once: all but those.
// The two together are all the tests, for two machines.)
//
// tests/open     programs whose types say something else than what stands there (garnet's open cases, and what was found
//                since): each is reported as tests/open/expected.txt has it. --write writes that file anew.
// tests/closed   the same programs mended: every goal is proved.
// tests/rules    one program for each thing the rules say, all goals proved or open as their first line says
//                (and proved in part as `// in part:` says at the end). `// as a library`: checked with --library, and `// nobody calls:` at its end says
//                which of its functions and classes those are.
// tests/joined   the same for programs of several modules. (bundle.ts: each does what its modules do, with the same types; apart.ts:
//                each module by itself gets the same answer beside the others as beside their declarations.)
// tests/refused  programs with something there is no rule for, at the places their first line says. Each refusal that is
//                written in the lowering has to be met by one of them: one that is lost makes what it stood for invisible.
//
// Each is also checked inside of a function that is called many times. Every program but the refused also runs under Node: nothing may show there that the certificate does not have, and no
// type may be wrong there without a word (lies.ts). The kernel's reader is held to what it was sent, and a certificate that
// is not finished has to be refused.
//
// The kernel's tables are held to Node: that they have every name (a member of an array that the table does not know would
// be read as undefined), and what comes of each with every sort of value (tables.ts). Then the parts of the checker that no
// program reaches (parts.ts), and at the end the command itself: what it prints, and the exit status.
import ts from "typescript";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "../src/check.ts";
import { SYMBOLS, TO_STRING_TAG } from "../src/ir.ts";
import { nodeClasses, standing } from "../src/node.ts";
import { record } from "../src/observe.ts";
import { ASYNC_GENERATOR, EACH, FLAGS, GENERATOR, ERRORS, HELPER, OF_AN_ERROR, PRINTED, SHOWN, STACKS, UNCAUGHT, libraryCalls, libraryClasses } from "../src/library.ts";
import * as tables from "../src/tables.ts";
import { confirms } from "./confirm.ts";
import { practicalTests } from "./practical.ts";
import { expected, found, held, judge, namesIn, shown, told } from "./held.ts";
import { checkKept as checkSource, forget } from "./kept.ts";
import { parts } from "./parts.ts";
import { WORKER, shared } from "./share.ts";
import { answer } from "./tables.ts";

process.env["TOUCHSTONE_ECHO"] = "1";
const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
/** What a piece has found: what is wrong, what there was no rule for, and what tests/open/expected.txt is to have. */
interface Made { wrong: string[]; met?: string[]; line?: string }
let wrong: string[] = [];
const fail = (name: string, what: string): void => { wrong.push(`${name}: ${what}`); };
const flags = process.argv.slice(2), write = flags.includes("--write"), first = flags.includes("--first"), names = namesIn(flags), want = expected();
const pieces: [name: string, does: () => Omit<Made, "wrong"> | void][] = [];
const again = flags.includes("--again"), once = flags.includes("--once");
const piece = (name: string, does: () => Omit<Made, "wrong"> | void, many = false): void => { if ((!names || names.has(name)) && !(many ? once : again)) pieces.push([name, does]); };

for (const h of held("open", "closed", "rules", "joined", "refused")) piece(h.name, () => {
  const { result: r, wrong: ws } = judge(h, h.kind === "refused" ? undefined : flags.includes("--kept") ? found(h) : shown(h), write && h.kind === "open" ? undefined : want.get(h.name));
  if (h.kind === "open" && r.status !== "open") fail(h.name, `${r.status}, not open`);
  for (const w of ws) if (!write || !w.startsWith("reported otherwise")) fail(h.name, w);
  return { met: r.status === "cannot tell" ? r.gaps.map((g) => g.why) : [], ...(h.kind === "open" && { line: `${h.name.slice(5)}\n${told(r).replace(/^/gm, "  ")}\n` }) };
});
// in a function that is called more often than its calls are told apart the kernel still accepts what the search finds
for (const h of held("open", "closed", "rules")) piece(`${h.name}, ten times`, () => {
  const { program, source } = load("again.ts", `const all = (): void => {\n${h.text.replace(/^export /gm, "")}\n};\n${"all(); ".repeat(10)}`), { fault } = checkSource(program, source);
  if (fault) fail(h.name, `in a function that is called ten times: ${fault}`);
}, true);
/** Is every refusal of the lowering met by one of the programs? */
function refusals(met: ReadonlySet<string>): void {
  // what the lowering says when it refuses, as patterns: its calls of `refuse`, the instructions it writes itself, and what
  // is wrong with a name
  const file = ts.createSourceFile("lower.ts", readFileSync(here("../src/lower.ts"), "utf8"), ts.ScriptTarget.ES2022, true), patterns = new Map<string, number>();
  const plain = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const says = (e: ts.Expression): string[] => (ts.isStringLiteralLike(e) ? [plain(e.text)] : ts.isConditionalExpression(e) ? [...says(e.whenTrue), ...says(e.whenFalse)]
    : ts.isTemplateExpression(e) ? [plain(e.head.text) + e.templateSpans.map((t) => `.*${plain(t.literal.text)}`).join("")] : []);
  const walk = (n: ts.Node): void => {
    const what = ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "refuse" ? n.arguments[1]
      : ts.isArrayLiteralExpression(n) && n.elements[0] && ts.isStringLiteral(n.elements[0]) && n.elements[0].text === "norule" ? n.elements[1]
      : ts.isReturnStatement(n) && ts.isMethodDeclaration(n.parent.parent) && n.parent.parent.name.getText() === "noVariable" ? n.expression : undefined;
    if (what) for (const t of says(what)) patterns.set(t, file.getLineAndCharacterOfPosition(n.getStart()).line + 1);
    ts.forEachChild(n, walk);
  };
  walk(file);
  // nets under cases that are all written out: no program reaches them, and whoever adds a case too few will
  for (const net of ["the operator .*", ".*, which the lowering did not look at"]) if (!patterns.delete(net)) fail("refused", `src/lower.ts has no net: ${net}`);
  // (none of the programs has a tsconfig.json: "decorators as they were" and "fields as they were", in parts.ts)
  if (!patterns.delete(plain("decorators as they were before the language had them (`experimentalDecorators`)"))) fail("refused", "src/lower.ts takes the decorators of `experimentalDecorators` for the language's");
  if (!patterns.delete(plain("a field as it was before the language had them (`useDefineForClassFields`)"))) fail("refused", "src/lower.ts takes fields that are assigned for the language's");
  if (patterns.size < 40) fail("refused", `only ${patterns.size} refusals are found in src/lower.ts`);
  for (const [t, line] of patterns) if (![...met].some((m) => new RegExp(`^(.*, )?${t}$`, "s").test(m))) fail("refused", `no program meets the refusal of src/lower.ts:${line}: ${t}`);
}
piece("the tables", () => {
  const lean = readFileSync(here("../kernel/Touchstone/Tables.lean"), "utf8");
  const listed = (name: string): Set<string> => new Set([...(new RegExp(`def ${name} : List Key :=\\s*([^\\]]*)\\]`).exec(lean)?.[1] ?? "").matchAll(/"[^"]+"/g)].map((m) => JSON.parse(m[0]) as string));
  const own = (...os: object[]): string[] => os.flatMap((o) => [...Object.getOwnPropertyNames(o), ...[...SYMBOLS].flatMap(([s, k]) => (Object.hasOwn(o, (Symbol as unknown as Record<string, symbol>)[s]!) ? [k] : []))]);
  const object = listed("objectMembers");
  const of: [string, Set<string>, string[]][] = [
    ["objectMembers", tables.objectMembers, own(Object.prototype)],
    ["stringMembers", tables.stringMembers, own(String.prototype)],
    ["arrayMembers", tables.arrayMembers, own(Array.prototype)],
    ["functionMembers", tables.functionMembers, own(Function.prototype, ...[...libraryClasses].flatMap(([k, c]) => { const f = (globalThis as unknown as Record<string, object>)[k]; return f ? [Object.fromEntries(own(f).filter((x) => !c.statics?.includes(x)).map((x) => [x, 0]))] : []; }))],
    // (those of the library's functions that a program can hold as a value)
    ["libraryStatics", tables.libraryStatics, [...libraryCalls.keys()].flatMap((k) => { const f = standing(k); return typeof f === "function" && !libraryClasses.has(k) ? own(f).filter((x) => typeof (f as unknown as Record<string, unknown>)[x] === "function" && !tables.functionMembers.has(x)) : []; })],
    ["primToPrim", tables.primToPrim, []], ["sharedNames", new Set(tables.sharedNames), []],
    ["numsToNums", tables.numsToNums, []], ["numsToPrim", tables.numsToPrim, []],
  ];
  for (const [name, copy, node] of of) {
    const there = listed(name), missing = node.filter((k) => !there.has(k) && !object.has(k));
    if (there.size === 0 || there.size !== copy.size || [...there].some((k) => !copy.has(k))) fail("tables", `${name}: the prover's copy is another list than the kernel's`);
    if (missing.length) fail("tables", `${name} does not have Node's ${missing.join(", ")}`);
  }
  // (numberCalls relies on their absence, also where a Buffer can stand for an array of numbers)
  for (const k of ["push", "pop", "concat"]) for (const c of [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float16Array, Float32Array, Float64Array, Buffer])
    if (k in c.prototype) fail("tables", `${c.name} has ${k}`);
  for (const b of answer.bad) fail("tables", b);
  // a method that one of the library's classes here does not have would be one that nothing is said of, and one that Node's
  // does not have would be found in it (`"return" in xs.values()`)
  const up = (o: object, n: number): object[] => Array.from({ length: n }, () => (o = Object.getPrototypeOf(o) as object)), helper = ([].keys() as unknown as { map(f: () => 0): object }).map(() => 0);
  const methods = (name: string | undefined): string[] => { const c = name === undefined ? undefined : libraryClasses.get(name); return c ? [...(c.getters ?? []).map(([k]) => k), ...c.methods.flatMap(([ks]) => ks), ...(c.texts ?? []), ...(c.tagged ? [TO_STRING_TAG] : []), ...methods(c.above)] : []; };
  for (const name of libraryClasses.keys()) {
    const error = ERRORS.includes(name), things = name === EACH ? [new Map().keys(), new Set().keys(), [].keys(), ""[Symbol.iterator]()].map((o) => up(o, 2)) : name === HELPER ? [up(helper, 2)] : name === GENERATOR ? [up((function* () { })(), 3)] : name === ASYNC_GENERATOR ? [up((async function* () { })(), 3)] : name === "File" ? [[File.prototype, Blob.prototype]] : name === "AbortSignal" ? [[AbortSignal.prototype, EventTarget.prototype]] : [[(globalThis as unknown as Record<string, { prototype: object }>)[name]!.prototype]], here = methods(name);
    for (const protos of things) {
      const node = own(...protos, ...(error ? [Error.prototype] : [])), missing = node.filter((k) => ![...here, "constructor"].includes(k)), more = here.filter((k) => !node.includes(k));
      if (missing.length) fail("tables", `${name} does not have Node's ${missing.join(", ")}`);
      if (more.length) fail("tables", `${name} has ${more.join(", ")}, and Node's does not`);
    }
  }
  const nodeProtoMethods = (proto: object): string[] => {
    const out: string[] = [];
    for (let o: object | null = proto; o !== null && o !== Object.prototype; o = Object.getPrototypeOf(o) as object | null) {
      for (const k of own(o)) {
        if (k === "constructor") continue;
        const sym = [...SYMBOLS].find(([, v]) => v === k)?.[0];
        const d = Object.getOwnPropertyDescriptor(o, sym ? (Symbol as unknown as Record<string, symbol>)[sym]! : k);
        if (d && (typeof d.value === "function" || typeof d.get === "function")) out.push(k);
      }
    }
    return [...new Set(out)];
  };
  for (const [name, c] of nodeClasses) if (!c.hidden) {
    const ctor = standing(name) as { prototype: object };
    const here = [...(c.getters ?? []).map(([k]) => k), ...c.methods.flatMap(([ks]) => ks)];
    const node = nodeProtoMethods(ctor.prototype), missing = node.filter((k) => !here.includes(k)), more = here.filter((k) => !node.includes(k));
    if (missing.length) fail("tables", `${name} does not have Node's ${missing.join(", ")}`);
    if (more.length) fail("tables", `${name} has ${more.join(", ")}, and Node's does not`);
  }
});
piece("what Node asks", () => {
  // what Node asks by name of an object that it prints, and of one that nobody catches: a getter of the program can have it.
  // (Of the symbols a program gets hold of `Symbol`'s alone. Nobody here looks for the others under a name)
  const asks = (use: string, made = "class C { }", up = '{ name: "ReferenceError", message: "require is not defined" }'): string[] => {
    // (some names it asks for when the program has ended already: each is told at once)
    const p = spawnSync(process.execPath, ["--input-type=module", "-e", `import { writeSync } from "node:fs"; ${made}
      const told = (k) => { if (typeof k === "string" || k.description.startsWith("Symbol.")) writeSync(1, "\\n@" + (typeof k === "string" ? k : k.description) + "\\n"); };
      Object.setPrototypeOf(C.prototype, new Proxy(${up}, { get(t, k, r) { told(k); return Reflect.get(t, k, r); } })); ${use}`], { encoding: "utf8" });
    // (what turns an object into a primitive asks for these two, and the kernel knows it)
    return [...new Set([...p.stdout.matchAll(/^@(.*)$/gm)].map((m) => m[1]!))].filter((k) => k !== "toString" && k !== "valueOf").sort();
  };
  const print = `for (const how of ["", "%s", "%d", "%i", "%f", "%o", "%O", "%c"]) console.log(how, new C(), [{ in: new C() }], new Map([[new C(), new C()]]));`;
  const printed = asks(print), thrown = asks("throw new C();");
  // (an error, with what it has itself and without)
  const errors = new Set(["", "delete this.stack; delete this.message;"].flatMap((less) => [print, "throw new C();"].flatMap((use) => asks(use, `class C extends Error { constructor() { super("x"); ${less} } }`, "Error.prototype"))));
  const tag = "Symbol.toStringTag", symbols = [tag, "Symbol.toPrimitive"];
  if ([...errors].sort().join() !== [...UNCAUGHT, ...OF_AN_ERROR, ...symbols].sort().join()) fail("an error that is printed", `Node asks for ${[...errors].sort().join(", ")}`);
  // (a pattern asks itself for each of its flags when it is asked for `flags`)
  // (and of an instance of a class below one of the library's it asks for what that has itself as well. What puts something
  //  into a `Map` is asked for when it is made)
  const given: Record<string, string> = { Map: "[[1, 2]]", Set: "[1]", Date: "1", DataView: "new ArrayBuffer(1)", ArrayBuffer: "8", SharedArrayBuffer: "8", Promise: "() => { }", URL: '"http://a/"', Request: '"http://a/"', File: '[], "a"' };
  // (nobody makes a signal. A request and a response are asked first whether they are one, by what they inherit from)
  for (const [name, c] of libraryClasses) if (!c.hidden && !ERRORS.includes(name) && name !== "AbortSignal") {
    const is = asks(print, `class C extends ${name} { constructor() { super(${given[name] ?? ""}); } }`, /^Re(quest|sponse)$/.test(name) ? `Object.create(${name}.prototype)` : `${name}.prototype`), own = name === "Map" ? ["set", "size", "Symbol.iterator"] : name === "Set" ? ["add", "size", "Symbol.iterator"] : STACKS.includes(name) ? PRINTED : [...SHOWN.find(([k]) => k === name)?.[1] ?? [], ...(name === "RegExp" ? FLAGS : [])];
    // (these two print themselves, and do not ask for what they are called)
    if (is.join() !== [...own, ...symbols].filter((k) => k !== tag || !/^URL/.test(name)).sort().join()) fail(`printing an instance of a class below ${name}`, `Node asks for ${is.join(", ")}`);
  }
  if (printed.join() !== [...PRINTED, ...symbols].sort().join()) fail("printing", `Node asks for ${printed.join(", ")}`);
  if (thrown.join() !== [...PRINTED, ...UNCAUGHT, tag].sort().join()) fail("what nobody catches", `Node asks for ${thrown.join(", ")}`);
  // (and of what stands under `constructor`, on the way up: is the object an instance of it?)
  for (const use of [print, "throw new C();"]) {
    const of = asks(`const real = C; C.prototype.constructor = new Proxy(real, { get(t, k, r) { told(k); return Reflect.get(t, k, r); } }); ${use}`, "class C { }", "Object.prototype").filter((k) => ![...printed, ...thrown].includes(k) || k === "name");
    if (of.join() !== "Symbol.hasInstance,name,prototype") fail("the constructor of what is printed", `Node asks for ${of.join(", ")}`);
  }
});
piece("what runs when the program has ended", () => {
  const { program, source } = load("late.ts", 'class Late { get href() { return "asked late"; } }\nthrow new Late();\n'), { stood, ended } = record(checkSource(program, source));
  if (ended === undefined || !stood.some(([, v]) => v[2] === "asked late")) fail("what runs when the program has ended", "the recorder does not see it");
});
piece("the modules as one text", () => {
  const p = spawnSync(process.execPath, [here("bundle.ts"), here("joined")], { encoding: "utf8", env: { ...process.env, [WORKER]: undefined } });
  if (p.status !== 0) fail("the modules as one text", p.stdout + p.stderr);
});
piece("each module by itself, beside the others and beside their declarations", () => {
  const p = spawnSync(process.execPath, [here("apart.ts"), "commands/apart", "joined/elements_of_no_function"], { encoding: "utf8", env: { ...process.env, [WORKER]: undefined } });
  if (p.status !== 0) fail("each module by itself, beside the others and beside their declarations", p.stdout + p.stderr);
});
for (const [name, wrongs] of Object.entries(parts)) piece(name, () => { for (const w of wrongs()) fail(name, w); });
piece("tables of whole numbers", () => {
  const p = spawnSync(process.execPath, [here("numbers.ts")], { encoding: "utf8", timeout: 20_000 });
  if (p.status !== 0) fail("tables of whole numbers", p.error?.message ?? `${p.stdout}${p.stderr}`.trim());
});
{
  // what the command answers, whatever goes wrong: [arguments, exit status, what it prints]
  const open = "open/wrong_downcast_to_parameter.ts", refused = "refused/forms.ts", closed = "closed/wrong_downcast_to_parameter.ts", deep = "commands/nested_too_deeply.ts";
  // (all of `places.ts`, by where it begins and what it is)
  const commands: [string[], number, RegExp, Record<string, string>?][] = [
    [["check", closed], 0, /goals, \d+ proved(, \d+ never reached)?$/m], [["check", open], 1, /the cast `p as A` has to be A/], [["check", refused], 3, /cannot tell/],
    [["check", closed, open, refused], 3, /proved[^]*has to be A[^]*cannot tell/], [["check", "--observe", closed], 0, /all of them expected/],
    // (undefined for a text is no class's matter, and what is no class's is)
    [["check", "commands/undefined_for_a_text.ts"], 1, /1 open from 1 cause\n[^]*has to be string/], [["check", "--classes", "commands/one_of_two_classes.ts"], 1, /7 proved, 3 open from 3 causes/], [["check", "--classes", "commands/undefined_for_a_text.ts"], 0, /proved[^]*only of classes/], [["check", "--classes", "--tested-casts", "commands/with_a_nonnull.ts"], 0, /goals, \d+ proved\n[^]*only of classes/], [["check", "--classes", open], 1, /the cast `p as A` has to be/],
    [["check", "--library", "rules/as_a_library_and_its_fields.ts"], 1, /has to be 1[^]*as long as whoever calls it/], [["check", "commands/proved_in_part.ts"], 1, /in part[^]*says more than is asked here/],
    // (where the module itself breaks the form in which types can be believed, and what comes of that. It is said where there is no answer, too)
    [["check", "--library", "commands/form/kept.ts"], 0, /22 goals, 22 proved\n\n +the module keeps to the form in which types can be believed \(at 2 places it takes somebody's word for a type, and nothing that is open comes from there\)\n/],
    [["check", "--library", "commands/form/broken.ts"], 1, /the module does not keep to the form in which types can be believed at 11 places:\n +3:54 +`JSON.parse\(text\)` is `any`, and is taken for what is asked for there\n +4:24 [^\n]+ says of itself that it tells what something is\n[^]*\n +19:87 [^\n]+\n +\(at 3 places more it takes somebody's word for a type, and nothing that is open comes from there\)\n/],
    [["check", "--library", "commands/form/broken.ts"], 1, /8:48 +the result of[^]*made 8:54\n +for the form is not kept at 8:39, 8:54\n[^]*10:48 +the result of `Pair.both` has to be string\n[^]*though the form is kept on its way: TypeScript lets this through by itself, or it cannot be shown here\n[^]*17:66 [^]*for the form is not kept at 17:60, 17:72\n[^]*16:16 [^]*for the form is not kept at 17:60\n[^]*19:75 [^]*for the form is not kept at 19:87\n[^]*12:27 [^]*for the form is not kept at 12:59\n/],
    [["check", "--library", "--json", "commands/form/broken.ts"], 1, /"form": \[\s+\{\s+"at": "3:54",\s+"to": "3:70",\s+"kind": "any",\s+"says": "[^"]+",\s+"harm": true\s+\}[^]*"at": "6:59",\s+"to": "6:68",\s+"kind": "loosened",\s+"says": "[^"]+",\s+"harm": false\s+\}[^]*"at": "5:21",[^{]*"form": \[\s+2\s+\]/],
    [["check", "--library", "commands/form/untold.ts"], 3, /no rule for[^]*takes somebody's word for a type at 3 places, and it cannot be told here which of them matter:\n +1:42 +`x as string` is taken/], [["check", "--library", "--json", "commands/form/untold.ts"], 3, /"kind": "cast",\s+"says": "[^"]+"\s+\}/],
    [["check", "--library", "commands/from_elsewhere.ts"], 0, /has from elsewhere is what is declared of that, and keeps to its types as they do: `NAME`, `queue`;/],
    [["check", "--library", "joined/a_class_below_one_of_a_package/entry.ts"], 0, /to its types as they do: `shelf`;\n +and while one of these makes an instance it shows it to nobody and calls nothing that a class below it has, and it gives back no other object: `Box`, `Shelf`, `Task`;\n/],
    // (every value is told with where it was made, where the way back comes round to where it has been as well)
    [["check", "--library", "rules/holes_in_a_callers_list.ts"], 1, /^(?![^]*it can be [^\n]*\n *\n)[^]*it can be something from outside the program\n +made /],
    [["check", "--library", "commands/hands_on.ts"], 0, /has from elsewhere is what is declared of that, and keeps to its types as they do: `node:os`, `node:path`, `node:url`;/],
    [["check", "--library", "commands/form/uncalled.ts"], 1, /is taken for something[^\n]+\n\n +nobody calls these, as far as can be seen, so they were asked for whoever does, with what the types say:\n +cast 1:7, new Left 2:1, Left.twice 2:36\n\n +1:46 /],
    [["check", "--library", "commands/names_beside.ts"], 0, /stores nothing by a name that it has worked out where the type names what stands there: `exp`;/],
    [["check", "--library", "commands/form/stored.ts"], 1, /2:67 +what is stored in `o\.name`[^]*\n +for the form is not kept at 2:76\n/],
    [["check", "--library", "commands/form/numbers_as_names.ts"], 1, /stores nothing into an array of numbers that it has as something else;/],
    [["check", "--library", "commands/form/no_numbers.ts"], 0, /^(?![^]*into an array of numbers)[^]*7 goals, 7 proved/],
    // (each module by itself. One that imports another in a ring may be called before that has made its `enum`, and one that only names a type of it makes no ring)
    [["check", "--library", "--apart", "commands/apart/entry.ts"], 1, /^commands\/apart\/total\.ts: 17 goals, 13 proved, 2 never reached, 2 open from 1 cause\n[^]* towards other modules: the types there may be wrong from then on:\n +3:89 +changes something that every module has\n\n +5:22 +the result of `\(function\)` has to be typeof Kind\n +it can be undefined\n[^]*\ncommands\/apart\/shape\.ts: [^\n]* open from 2 causes\n[^]* 5:78 +the cast[^]* 7:21 +the result of `\(function\)` has to be typeof Kind\n +it can be undefined\n[^]*\ncommands\/apart\/entry\.ts: 18 goals, 16 proved, 2 in part\n[^]* 4:47 +makes a list shorter that it may have from `\.\/shape\.ts`\n[^]*\n3 modules, each by itself: \d+ goals, \d+ proved, 2 in part, \d+ open from 3 causes\n +not all that is asked of whoever calls a library is kept towards the others in commands\/apart\/total\.ts, commands\/apart\/entry\.ts\n\n +what a module has from another one[^]*\n +as long as whoever calls it keeps to its types/],
    [["check", "--library", "--apart", "commands/apart/boxes.ts"], 0, /boxes\.ts: 35 goals, 35 proved\n[^]*\n2 modules, each by itself: 52 goals, 52 proved\n\n/],
    [["check", "--library", "--apart", "commands/apart/taker.ts"], 1, /taker\.ts: 4 goals, 1 proved, 3 open from 1 cause\n[^]*what comes of `taken<number>\("a"\)` has to be number\n/],
    [["check", "--library", "--apart", "joined/elements_as_calls/entry.tsx"], 1, /\n3 modules, each by itself: 173 goals, 160 proved, 5 open from 3 causes\n\n/],
    [["check", "--library", "--apart", "joined/elements_of_no_function/entry.tsx"], 3, /named\.tsx: 8 goals, 8 proved\n[^]*\n6 modules, each by itself: 13 goals, 13 proved\n +it cannot tell of [^\n]*parts\.tsx/],
    [["check", "--library", "--apart", "commands/apart/typed_too.ts"], 0, /\n2 modules, each by itself: (\d+) goals, \1 proved\n\n/],
    [["check", "--library", "--apart", "commands/apart/kept.ts"], 0, /^commands\/apart\/twice\.ts: 4 goals, 4 proved\n(?![^]*as long as[^]*kept\.ts)[^]*\ncommands\/apart\/kept\.ts: 7 goals, 7 proved\n[^]*\n2 modules, each by itself: 11 goals, 11 proved\n\n/],
    [["check", "--library", "--apart", "commands/apart/changing.ts"], 1, /changing\.ts: 6 goals, 6 proved\n[^]* 3:46 +changes something that every module has\n[^]* 10 goals, 10 proved\n +not all[^\n]+ in commands\/apart\/changing\.ts\n/],
    [["check", "--library", "--apart", "commands/apart/unknown.ts"], 3, /\n2 modules, each by itself: 4 goals, 4 proved\n +it cannot tell of commands\/apart\/unknown\.ts\n/],
    [["check", "--library", "--apart", "--json", "commands/apart/taken.ts"], 1, /"form": \[[^]*"unkept": \[\]/], [["check", "--library", "--apart", "--json", "commands/apart/entry.ts"], 1, /^\[\s+\{\s+"format": "touchstone check 1",\s+"file": "[^"]*total\.ts"[^]*"kind": "shared",\s+"says": "changes something that every module has",\s+"from": \[\][^]*"library": true,\s+"apart": true,[^]*"file": "[^"]*shape\.ts"[^]*"unkept": \[\][^]*"file": "[^"]*entry\.ts"/],
    [["check", "--apart", "commands/apart/kept.ts"], 2, /^touchstone check FILE/], [["check", "--library", "--apart", "commands/apart/kept.ts", "commands/apart/twice.ts"], 2, /^touchstone check FILE/], [["check", "--library", "--apart", "--observe", "commands/apart/kept.ts"], 2, /^touchstone check FILE/],
    // (what it takes out of what a package has, and only that)
    [["check", "--library", "joined/what_it_takes_out_of_what_a_package_has/entry.ts"], 1, /wrong from then on:\n +5:47 +makes a list shorter that it may have from `shelf`\n +6:34 +makes a list shorter[^\n]+\n +7:44 +leaves a hole in a list that it may have from `shelf`\n +8:47 +takes away what a type says to be there that it may have from `shelf`\n +9:53 +makes a list shorter[^\n]+\n +10:87 +makes a list shorter[^\n]+\n +11:46 +makes a list shorter[^\n]+\n\n +7:44/],
    [["check", "--library", "--json", "joined/what_it_takes_out_of_what_a_package_has/entry.ts"], 1, /"unkept": \[\s+\{\s+"at": "5:47",\s+"to": "[^"]+",\s+"kind": "cut",\s+"says": "makes a list shorter[^"]+",\s+"from": \[\s+"shelf"/],
    [["check", "--library", "rules/what_bounds_a_type_parameter.ts"], 1, /under one of these names where its type does not name it, and puts nothing there: `d`,\n/],
    [["check", "--library", "commands/their_guards.ts"], 0, /is so, and stays so, and they change nothing while they look: `isBig`, `isSmall`;/],
    [["check", "--library", "--json", "commands/form/uncalled.ts"], 1, /"alone": \[\s+\{\s+"name": "cast",\s+"at": "1:7"\s+\},\s+\{\s+"name": "new Left",\s+"at": "2:1"\s+\}/],
    [["check", "commands/form/broken.ts"], 0, /^\S+: \d+ goals, \d+ proved, \d+ never reached\n$/],
    // (what goes wrong first, and under Node what was seen until then. It is another question than what holds if the casts are tests)
    [["check", "--first", "rules/first_a_function_for_a_list.ts"], 1, /1 open from 1 cause\n[^]*the rest is so until something/], [["check", "--first", "--observe", "rules/first_a_function_for_a_list.ts"], 1, /all of them expected\n +until something stood at \d+:\d+ /], [["check", "--first", "--json", "rules/first_a_function_for_a_list.ts"], 1, /"first": true/], [["check", "--first", "--tested-casts", closed], 2, /Exit status/],
    // (with colours where they are asked for, and as one line for each place wherever the answer goes to another program)
    [["check", "--pretty", open], 1, /\u001b\[1;31merror\u001b\[0m\u001b\[1m: the cast `p as A` has to be A\u001b\[0m\n[^]*\u001b\[1;31m\^{6} it can be [^\n]*\u001b\[0m\n/, { FORCE_COLOR: "1" }], [["check", "--plain", open], 1, /\n +\d+:\d+ +the cast `p as A` has to be A\n/],
    [["check", "--pretty", "--plain", open], 2, /^touchstone check FILE/], [["check", "--pretty", "--json", open], 2, /^touchstone check FILE/], [["premises", "--pretty", open], 2, /^touchstone check FILE/],
    [["check", deep], 3, /nested too deeply/], [["ir", deep], 3, /no answer.*nested too deeply/], [["info", `${deep}:2:7`], 3, /no answer.*nested too deeply/], [["check", closed], 3, /the kernel does not run/, { TOUCHSTONE_KERNEL: "/nowhere" }],
    [["info", `${open}:10:36`], 0, /claim `p as A`, which has to be A\n[^]*  B, by/], [["info", `${refused}:6:7`], 3, /there may be more[^]*cannot tell/],
    // (what a proof about a function takes for granted: which calls keep to its types, and what the others hand over)
    [["premises", "commands/premises/entry.ts"], 1, /9 functions, 5 called only with what the types say, 3 also with something else, 1 never called\n[^]*`magnitude` kept.ts:1:17: its types are kept by 1 of 2 calls, and not by\n +entry.ts:5:19\n[^]*can be -5: made entry.ts:3:31, kept in .by entry.ts:5:29\n/],
    [["premises", "commands/premises/entry.ts"], 1, /`scaled` kept.ts:2:14: its types are kept by 2 of 3 calls, and not by\n +entry.ts:12:7\n +`x` has to be bigint, and nothing is handed over\n\n +`Sum.add` kept.ts:3:38: its types are kept by 3 of 4 calls, and not by\n +entry.ts:11:7\n +`this` has to be Sum, and can be the object made at entry.ts:10:29[^\n]*\n\n/],
    [["premises", "commands/premises/entry.ts"], 1, /only with what the types say: `Sum.value` kept.ts:3:95, `Sum.value` kept.ts:3:136, `apart` kept.ts:4:17, `last` kept.ts:5:17, `\(function\)` entry.ts:8:18\n\n +never called: `never` kept.ts:6:17\n$/],
    [["premises", "--json", "commands/premises/entry.ts"], 1, /"at": "entry.ts:8:1",\s+"keeps": true/],
    [["premises", "--library", "commands/premises/kept.ts"], 0, /8 functions, 8 called only[^]*as long as whoever calls it/], [["premises", refused], 3, /cannot tell/], [["premises", "--json", refused], 3, /"functions": \[\]/], [["premises", "--json", deep], 3, /"fault": "[^"]+",\s+"gaps": \[\],\s+"functions": \[\]/], [["premises", "--observe", closed], 2, /Exit status/],
    // (an element is a call of the function that tsconfig.json names, and nobody else asks what that takes)
    [["premises", "commands/elements/entry.tsx"], 1, /`h` 3:10: its types are kept by 2 of 3 calls, and not by\n +5:42\n[^]*only with what the types say: `sized` 4:17/], [["check", "--observe", "commands/elements/entry.tsx"], 1, /made 5:44[^]*all of them expected/],
    [["check", "commands/elements/kept.tsx"], 3, /3:21 +no rule for JSX/],
    // (as long as nothing happens that has no rule the rest is told, but not where that always does)
    [["check", "--library", "commands/provided/may_happen.ts"], 3, /cannot tell\n +3:60 +no rule for [^\n]*\n\n +as long as none of that happens: 13 goals, 10 proved, 3 open from 1 cause\n/],
    [["check", "--json", "--library", "commands/provided/may_happen.ts"], 3, /"status": "cannot tell"[^]*"provided": true[^]*"verdict": "provided"(?![^]*"verdict": "proved")/],
    [["check", "--library", "commands/provided/beside_another.ts"], 3, /cannot tell\n +3:60 +no rule for [^\n]*\n +7:13 +no rule for extending undefined\n +7:39 +no rule for extending the class A\n(?![^]*as long as none of that happens)/],
    [["check", "--library", "commands/provided/always_happens.ts"], 3, /4:1 +no rule for storing \.mine on the function node:fs\.lstatSync\n(?![^]*as long as none of that happens)/],
    [["check", "--library", "commands/provided/library_function_beside_class.ts"], 3, /7:22 +no rule for new of the function node:fs\.lstatSync\n\n +as long as none of that happens: 6 goals, 3 proved, 3 open from 1 cause\n[^]*it can be Date/],
    [["check", "--library", "commands/provided/same_kind_ruled.ts"], 3, /6:3 +no rule for deleting a property of the prototype of the class A\n(?![^]*as long as none of that happens)/],
    [["check", "--library", "commands/provided/symbol_of_outside.ts"], 3, /4:13 +no rule for the library's symbol iterator\n(?![^]*as long as none of that happens)/],
    [["check", "--library", "commands/provided/maker_class_and_function.ts"], 3, /7:3 +no rule for giving the class A a property \.prototype\n(?![^]*as long as none of that happens)/],
    [["check", "--library", "commands/provided/mixed_setindex_target.ts"], 3, /6:3 +no rule for an object stored into an array of numbers under a name that may be no number's\n\n +as long as none of that happens: [^\n]*open from [^\n]*\n[^]*the cast `dict\.a as string` has to be string\n[^]*it can be the object made at 6:78/],
    [["check", "--library", "commands/provided/two_reasons_one_test.ts"], 3, /4:3 +no rule for an object stored into an array of numbers under a name that may be no number's\n +4:3 +no rule for an array stored into an array of numbers under a name that may be no number's\n\n +as long as none of that happens:/],
    [["check", "--library", "commands/provided/two_operands.ts"], 3, /7:3 +no rule for storing a property of the function node:fs\.lstatSync by a computed name\n +7:3 +no rule for an object stored into an array of numbers under a name that may be no number's\n\n +as long as none of that happens: 7 goals, 7 proved/],
    // (a module that is not read may import those of the program, unless it is there for its types alone; and one that is not there stops all)
    [["check", "commands/not_read/beside/entry.ts"], 1, /things.ts:5:17 +the parameter `x` has to be A\n[^]*things.ts:4:22 +the parameter `x` has to be A\n[^]*it can be something from outside the program[^]*entry.ts:4:48 +what comes of `new A\(\)\.m\(\)` has to be string/], [["check", "commands/not_read/types.ts"], 0, /6 goals, 6 proved/],
    [["check", "commands/not_read/in_between/entry.ts"], 1, /3:1 +the result of `named` has to be string\n +it can be undefined/],
    [["check", "commands/not_read/required.ts"], 1, /4:22 +the parameter `x` has to be A\n/], [["check", "commands/not_read/names_alone.ts"], 0, /11 goals, 11 proved/],
    [["check", "commands/not_read/alone/entry.ts"], 1, /6:22 +the parameter `x` has to be A\n[^]*7:58 +the variable `one` has to be number\n(?: {6,}.*\n)*? +it can be something from outside the program\n[^]*8:65 +what comes of `new A\(\)\.m\(\)` has to be string/], [["check", "commands/not_read/for_its_work/entry.ts"], 1, /4:14 +the result of `\(function\)` has to be number \| undefined\n/],
    [["check", "commands/not_read/not_there.ts"], 3, /2:1 +no rule for a_module_that_is_not_there/],
    [["premises", "commands/premises/outside.ts"], 1, /`told` 3:7: its types are kept by 1 of 2 calls, and not by\n +code from outside\n +`x` has to be string, and can be something from outside/],
    [["premises", "commands/premises/more.ts"], 1, /^\S+: 12 functions, 4 called only with what the types say, 8 also with something else\n\n +`Cell.value` 2:34: its types are kept by 1 of 2 calls, and not by\n +4:62\n +`v` has to be bigint, and can be 2: made 4:76\n\n +`Base.constructor` 3:14: its types are kept by 1 of 2 calls, and not by\n +3:104\n[^\n]+\n\n +`Above.constructor` 3:79: its types are kept by 1 of 2 calls, and not by\n +5:41\n/],
    [["premises", "commands/premises/more.ts"], 1, /`pair` 6:7: its types are kept by 2 of 4 calls, and not by\n +7:27\n[^]*can be "b"[^]*\n +7:95\n[^]*`flags` 8:7: its types are kept by 1 of 2 calls, and not by\n +9:34\n[^\n]+\n\n +`get` 11:23: its types are kept by 1 of 2 calls, and not by\n +11:130\n/],
    [["premises", "commands/premises/more.ts"], 1, /and whether "id-1" is that is not known: [^]*and whether a string is that is not known[^]*`by` 13:7: its types are kept by 2 of 3 calls, and not by\n +13:105\n +`k` has to be bigint, and can be 2: made 13:114\n\n +only with what the types say: `Cell.value` 2:71, `later` 10:7, `\(function\)` 10:78, `\(function\)` 10:100\n$/],
    // (what in a value is not of the type: of one that is open for what it keeps)
    [["check", "commands/what_speaks_against_it.ts"], 1, /10:7 [^\n]+\n[^\n]+\n +its \.last\.v can be undefined\n[^]*16:7 [^\n]+\n[^\n]+\n +its \.n can be "a"\n[^]*6:7 [^\n]+\n[^\n]+\n +its \.at\.y can be "2"\n[^]*7:7 [^\n]+\n[^\n]+\n +its \.tags\[\.\.\.\] can be 1\n[^]*8:7 [^\n]+\n[^\n]+\n +its \.name can be undefined\n[^]*9:7 [^\n]+\n[^\n]+\n +its \["a b"\]\.y can be null\n/],
    [["check", "commands/what_speaks_against_it.ts"], 1, /13:7 [^\n]+\n[^\n]+\n +its \[1\] can be undefined\n[^]*13:45 [^\n]+\n[^\n]+\n +its \[1\] can be "a"\n[^]*13:79 [^\n]+\n[^\n]+\n +its \[\.\.\.\] can be 2\n[^]*14:7 [^\n]+\n[^\n]+\n +its \.value can be "x"\n[^]*14:55 [^\n]+\n[^\n]+\n +its \.ok can be false\n/],
    [["check", "commands/what_speaks_against_it.ts"], 1, /16:64 [^\n]+\n[^\n]+\n +its \.n comes from a getter that never gives anything\n[^]*18:7 [^\n]+\n[^\n]+\n +its \[Symbol\.iterator\] can be "x"\n[^]*18:112 [^\n]+\n[^\n]+\n +its \.x can be undefined\n[^]*18:141 [^\n]+\n +it can be "a"\n +made[^]*19:7 [^\n]+\n[^\n]+\n +its \.a can be 5\n/],
    [["check", "--library", "rules/not_told_apart_by_a_name.ts"], 1, /nor as one type of a union something with a name that only another of them has: `a`;/],
    [["check", "--library", "rules/what_a_box_of_anything_is_made_for.ts"], 1, /,\n +nor uses of one of these, where `instanceof` alone says that it is one, what has to do with its type parameters: `Box`;/],
    [["check", "--library", "rules/listeners_of_what_callers_hand_over.ts"], 0, /nor for one of these one that is not the library's own, or that has more than its type tells of: `Server`[,;]/],
    [["check", "--library", "commands/unions_that_nobody_can_change.ts"], 0, /says it has \(a copy would\s+not have that\);\n +they only look/], [["check", "--library", "commands/what_callers_may_store.ts"], 1, /would\s+not have that\),\n +and stores nothing into a thing of one type of a union that only another of them allows;\n/], [["check", "--library", "commands/what_callers_may_store.ts"], 1, /3:1 [^\n]+\n[^\n]+\n +its \.ok can be true or false\n[^]*as long as/], [["check", "--library", "commands/what_callers_may_store.ts"], 1, /5:45 [^\n]+\n[^\n]+\n +its \[\.\.\.\] can be a number\n[^]*6:1 [^\n]+\n +it can be an external any\[\]\n +its \[\.\.\.\] can be something from outside the program\n/],
    [["check", "--library", "commands/what_is_looked_for.ts"], 1, /would\s+not have that\),\n +nor hands over, gives back or throws as `unknown` or `any`, by itself or in something else, where\n +`name` or `tags` is looked for, something that is changed afterwards or that has one of the module's own things in it;\n +they only look/],
    [["check", "--library", "commands/much_is_looked_for.ts"], 0, /where\n +`a`, `b`, `c`, `d`, `e` or another name is looked for, something that is changed afterwards or that has one of the module's own things in it;/],
    [["check", "--library", "rules/every_element_of_a_list_is_asked.ts"], 0, /,\n +nor, where `every` is asked of a list, one that is changed afterwards or that has one of the module's own things in it;/],
    [["check", "--library", "rules/not_every_element_is_that.ts"], 1, /it can be an external any\[\]\n[^]*it can be an external \(number \| null\)\[\]\n/],
    [["check", "--library", "rules/what_guards_of_unknown_do_not_ask.ts"], 1, /it can be an external \{ \[key: string\]: any \}\n[^]*it can be an external \{ name: string; \[key: string\]: any \}\n/],
    [["check", "--library", "rules/written_out_and_nothing_else_known.ts"], 1, /it can be an external \{ type\?: null \| string /],
    [["check", "--json", "commands/what_speaks_against_it.ts"], 1, /"value": "the object made at 6:17",\s+"against": "\.at\.y can be \\"2\\""/],
    // (what the answer is about, and what it takes for granted)
    [["check", "--json", "commands/premises/entry.ts"], 1, /"format": "touchstone check 1"[^]*"at": "kept.ts:1:8"[^]*"library": false,\s+"tested": false,\s+"classes": false,\s+"files": \[\s+\{\s+"file": "kept.ts",\s+"bytes": 545,\s+"sha256": "bb6c3c6260b89bb68627f30fbd532377e3b8ce5c39dc7bd06f277b42dd3d4185"/],
    [["check", "--json", "--library", "commands/premises/kept.ts"], 1, /"library": true,\s+"tested": false/], [["check", "--json", "--tested-casts", "--classes", "commands/with_a_cast/entry.ts"], 0, /"library": false,\s+"tested": true,\s+"classes": true/],
    [["check", "--library", "commands/exact/never.ts"], 1, /never\.ts: \d+ goals, \d+ proved, 1 never reached, 1 open from 1 cause\n[^]*\n +2:92 /],
    [["check", "commands/exact/entry.ts"], 1, /2:7 [^\n]+\n[^\n]+\n +its \.b can be "x"\n/], [["premises", "commands/premises/against.ts"], 1, /3:1\n +`p` has to be P, and can be the object made at 3:6, whose \.at\.x can be "1": made 3:6\n/], [["premises", "--json", "commands/premises/against.ts"], 1, /"value": "the object made at 3:6",\s+"against": "\.at\.x can be \\"1\\"",\s+"route"/],
    // (from where each function is called, by the expression there or by what the library does with it)
    [["calls", "commands/calls/entry.ts"], 0, /`half` under.ts:1:25\n +entry.ts:6:19 +called\n[^]*`twice` under.ts:2:14\n +entry.ts:6:16 +called\n +entry.ts:6:29 +called by `Array.prototype.map`, as argument 1\n +entry.ts:6:48 +called by `Function.prototype.call`\n +entry.ts:6:69 +called by `Function.prototype.apply`\n +entry.ts:6:93 +called by `Function.prototype.bind`\n +entry.ts:6:116 +called by `Reflect.apply`, as argument 1\n +entry.ts:10:39 +called\n\n/],
    [["calls", "commands/calls/entry.ts"], 0, /`Under.constructor` under.ts:5:3\n +entry.ts:3:56 +called by `super`\n +entry.ts:5:54 +called by `new`\n\n +`Under.big` under.ts:6:7\n +entry.ts:7:17 +read\n +entry.ts:7:29 +read\n +entry.ts:9:9 +read\n\n +`Under.big` under.ts:7:7\n +entry.ts:7:1 +stored in\n +entry.ts:7:17 +stored in\n\n +`Under.toString` under.ts:8:3\n +and code from outside may call it\n\n +`Under.\[Symbol.iterator\]` under.ts:9:4\n +entry.ts:8:39 +called by the library or the language\n\n +`given` under.ts:12:17\n +entry.ts:8:23 +called\n/],
    [["calls", "commands/calls/entry.ts"], 0, /`handed` under.ts:13:14\n +entry.ts:11:1 +called by `JSON.parse`, as argument 2\n +entry.ts:13:1 +called by `JSON.parse`\n +entry.ts:14:1 +called by `Promise.prototype.catch`, as argument 1\n[^]*`\(function\)` entry.ts:10:15\n +entry.ts:10:1 +called by `Map.prototype.forEach`, as argument 1\n\n +never called: `Under.alone` under.ts:10:3\n/],
    [["calls", "commands/calls/again.ts"], 0, /`A.g` 4:7\n +15:12 +read\n +15:50 +read\n\n +`A.f` 5:7\n +10:24 +read\n\n[^]*`A.\[Symbol.toStringTag\]` 6:7\n +12:24 +called by `toString`\n\n +`A.\[Symbol.iterator\]` 7:7\n +11:34 +read\n\n/],
    [["calls", "commands/calls/around.ts"], 0, /`get` 3:41\n +5:13 +called by the library or the language\n\n +`get` 6:51\n +7:13 +called by the library or the language\n/],
    [["calls", "commands/calls/every.ts"], 0, /`m` 3:7\n +5:13 +called\n +7:49 +called\n[^]*`kept` 3:66\n +and code from outside may call it\n\n +`get` 4:51\n +5:13 +called by the library or the language\n +7:49 +called by the library or the language\n[^]*`get` 10:40\n +11:20 +called by the library or the language\n[^]*something is called of which nothing is known[^\n]+\n +3:11 +called by the library or the language\n +5:1 +called by the library or the language\n +13:7 +called\n$/],
    [["calls", "--library", "--json", "commands/premises/kept.ts"], 0, /"library": true[^]*"name": "magnitude",\s+"at": \{\s+"file": "kept.ts",\s+"start": 7,\s+"end": 72,[^}]*\},\s+"named": [^}]*\},\s+"outside": true,\s+"calls": \[\]\s+\}[^]*"unknown": \[/],
    [["calls", "--json", "commands/calls/entry.ts"], 0, /"status": "complete"[^]*"bytes": 629,\s+"sha256": "f131226dd93891e22eec3718ca3de4efc2d072952ac241b3f1380bf49058776a"[^]*"start": 15,\s+"end": 65,\s+"line": 1,\s+"column": 16\s+\},\s+"named": \{\s+"file": "under.ts",\s+"start": 24,\s+"end": 28,\s+"line": 1,\s+"column": 25\s+\},\s+"outside": false,\s+"calls": \[\s+\{\s+"at": \{\s+"file": "entry.ts",\s+"start": 388,\s+"end": 395,\s+"line": 6,\s+"column": 19\s+\},\s+"how": "call"\s+\}\s+\][^]*"by": "Array.prototype.map",\s+"receiver": \{\s+"file": "entry.ts",\s+"start": 398,\s+"end": 404,[^}]*\},\s+"arguments": \[\s+0\s+\]/],
    [["calls", "--json", refused], 3, /"status": "cannot tell"[^]*"functions": null,\s+"unknown": null[^]*"why"/], [["calls", refused], 3, /cannot tell/], [["calls", "--json", deep], 3, /"fault": "[^"]+",\s+"gaps": \[\],\s+"format": "touchstone calls 1",\s+"functions": null/], [["calls", "--observe", closed], 2, /Exit status/],
    [["ir", closed], 0, /class B extends P/], [["info", `${open}:900:1`], 2, /no such place/], [["info", open], 2, /Exit status/],
    [["check", "open/nowhere.ts"], 2, /no such file/], [["check", "open"], 2, /not a file/], [["check", "commands/common.cts"], 2, /not a module in TypeScript/],
    // (a place of a program of several modules is one of the file that it names)
    [["info", "joined/lines_that_end/other.ts:3:46", "in", "joined/lines_that_end/entry.ts"], 0, /variable `y`, which has to be A\n[^]*  B, by/], [["info", "joined/lines_that_end/other.ts:9:1", "in", "joined/lines_that_end/entry.ts"], 2, /no such place/],
    [["info", "joined/names_that_meet/first.ts:1:1", "in", "joined/lines_that_end/entry.ts"], 2, /no module of/], [["info", "joined/lines_that_end/entry.ts:6:7"], 0, /entry.ts:6:7  `new B\(\)`\n  B, by/],
    [["check", "--observe", "commands/where_it_is/entry.ts"], 3, /as the modules.*did something else: a fault of touchstone/],
    // (what a generator was handed, and what its `yield*` passed on as it was, is said so)
    [["check", "commands/told_of_generators.ts"], 1, /handed to the generator 5:37[^]*it can be what a generator function gives[^]*it can be B\n +made 10:74, returned 10:58, passed on by `yield\*` 11:14\n/],
    // (`x!.k` throws by itself where there is no x: that is said, and is no open goal. `return x!` hands it on)
    [["check", "commands/may_be_nothing.ts"], 1, /2 open from 2 causes/], [["check", "--may-throw", "--observe", "commands/may_be_nothing.ts"], 1, /, 1 open from 1 cause, and 1 may throw\n[^]*may throw, as JavaScript does by itself where there is nothing:\n +2:55  the assertion `m.get\(k\)!` has to be non-null, and can be undefined\n +under Node: \d+ values seen, all of them expected/],
    [["check", "--tested-casts", "commands/may_be_nothing.ts"], 0, /proved, if 1 is tested as the program runs, and 1 may throw\n/], [["check", "--first", "--may-throw", closed], 2, /Exit status/],
    [["check", "--write=out.ts", closed], 2, /Exit status/], [["check", "--may-throw", "--write=out.ts", closed], 2, /Exit status/], [["check", "--tested-casts", "--write=", closed], 2, /Exit status/], [["check", "--tested-casts", "--write=out.ts", closed, open], 2, /Exit status/],
    [["check"], 2, /Exit status/], [["check", "--nonsense", closed], 2, /Exit status/], [["nonsense", closed], 2, /Exit status/],
  ];
  const run = (args: string[], env: Record<string, string> = {}): { status: number | null; text: string; out: string } => {
    const p = spawnSync(process.execPath, [here("../src/cli.ts"), ...args], { encoding: "utf8", cwd: here("."), env: { ...process.env, ...env } });
    return { status: p.status, text: p.stdout + p.stderr, out: p.stdout };
  };
  // (the places in the text of the program, as tests/commands/shown/expected.txt has them: with --write that is written anew)
  piece("touchstone check --pretty", () => {
    const p = spawnSync(process.execPath, [here("../src/cli.ts"), "check", "--pretty", "commands/shown/entry.ts", "commands/shown/places.ts", "commands/elements/kept.tsx"], { encoding: "utf8", cwd: here("."), env: { ...process.env, [WORKER]: undefined, FORCE_COLOR: undefined } });
    const is = p.stdout, file = here("commands/shown/expected.txt");
    if (write) writeFileSync(file, is);
    const should = readFileSync(file, "utf8").split("\n"), at = is.split("\n").findIndex((line, i) => line !== should[i]);
    if (p.status !== 3 || is !== should.join("\n")) fail("touchstone check --pretty", `${p.status}, and ${at < 0 ? "less than is expected" : `line ${at + 1} is ${is.split("\n")[at]}, not ${should[at]}`}${p.stderr}`);
  });
  for (const [args, status, prints, env] of commands) piece(`touchstone ${args.join(" ")}`, () => {
    const p = run(args, env);
    if (p.status !== status || !prints.test(p.text)) fail(`touchstone ${args.join(" ")}`, `exit status ${p.status}, expected ${status}; it prints ${JSON.stringify(p.text.slice(0, 200))}`);
  });
  piece("the memory that it takes", () => {
    // (the heap may have 300 MB: what stands beside it counts too, and where that is not enough less is told apart)
    const most = `process.on("exit", () => console.error("most:", Math.round(process.resourceUsage().maxRSS / 1024)));`;
    const p = run(["check", "commands/much_to_tell_apart.ts"], { NODE_OPTIONS: `--max-old-space-size=300 --import=data:text/javascript,${encodeURIComponent(most)}` }), mb = Number(/most: (\d+)/.exec(p.text)?.[1]);
    if (p.status !== 1 || !/the variable `x` has to be A/.test(p.text) || !(mb < 560)) fail("the memory that it takes", `exit status ${p.status}, with ${mb} MB; it prints ${JSON.stringify(p.text.slice(0, 200))}`);
  });
  piece("touchstone check --json", () => {
  const j = run(["check", "--json", "--observe", closed, open, refused, deep]);
    try {
      const all = JSON.parse(j.out) as { status: string; causes: number; goals: { verdict: string; kind: string; name: string; at: string; to: string }[]; gaps: unknown[]; fault?: string }[];
      for (const x of all) if (new Set(x.goals.map((g) => [g.kind, g.name, g.at, g.to].join())).size !== x.goals.length) fail("touchstone check --json", "two goals that nothing tells apart");
      if (all.map((x) => x.status).join() !== "proved,open,cannot tell,cannot tell" || all.map((x) => x.causes).join() !== "0,1,0,0" || j.status !== 3 || !all[3]!.fault || !all[1]!.goals.some((g) => g.verdict === "open") || all[2]!.gaps.length === 0) fail("touchstone check --json", `another answer: ${j.out.slice(0, 200)}`);
    } catch (e) { fail("touchstone check --json", `not JSON: ${(e as Error).message}`); }
  });
  piece("tests/confirm.ts", () => { for (const w of confirms()) fail("tests/confirm.ts", w); });
  piece("tests/practical.ts", () => { for (const w of practicalTests()) fail("tests/practical.ts", w); });
  piece("touchstone check --write", () => {
    const dir = mkdtempSync(join(tmpdir(), "touchstone-written-")), to = join(dir, "out.ts"), at = "touchstone check --write";
    const write = (f: string, status: number, prints: RegExp, there: boolean): void => {
      const p = run(["check", "--tested-casts", `--write=${to}`, f]);
      if (p.status !== status || !prints.test(p.text) || existsSync(to) !== there) fail(at, `${f}: exit status ${p.status}, ${existsSync(to) ? "written" : "not written"}; it prints ${JSON.stringify(p.text.slice(-300))}`);
    };
    // (what has no answer, and what lacks a test, is nothing to be run)
    write(refused, 3, /not written: /, false);
    write("rules/cast_where_it_is_stored.ts", 3, /not written: .*\n +no test can be put at 8:7: something is stored there\n +no test can be put at 9:2: /, false);
    write("commands/not_written.ts", 3, /not written: .*\n +no test can be put at 5:2: something is stored there\n +no test can be put at 6:4: something is stored there\n +no test can be put at 9:36: a chain goes on behind it\n +no test can be put at 13:53: its classes cannot be named in one place\n$/, false);
    write("commands/with_a_cast/entry.ts", 0, /if 1 is tested[^]*written with 1 test: /, true);
    const again = run(["check", to]), node = spawnSync(process.execPath, ["--no-warnings", to], { encoding: "utf8" });
    if (again.status !== 0 || !/goals, \d+ proved(, \d+ never reached)?\n$/.test(again.text)) fail(at, `what is written is not proved: ${again.text.slice(0, 300)}`);
    if (node.stdout !== "kept\nundefined\nTypeError\n") fail(at, `what is written does something else: ${node.stdout}${node.stderr}`);
    const toNN = join(dir, "nonnull.ts");
    const nnWrite = run(["check", "--tested-casts", `--write=${toNN}`, "commands/with_a_nonnull.ts"]);
    if (nnWrite.status !== 0 || !/written with \d+ tests?: /.test(nnWrite.text) || !existsSync(toNN)) fail(at, `with_a_nonnull.ts: exit status ${nnWrite.status}; it prints ${JSON.stringify(nnWrite.text.slice(-300))}`);
    // (where JavaScript throws by itself there is no test, and without `--may-throw` that is open)
    if (!/console\.log\(\(box\?\.inner\)!\.c\);/.test(readFileSync(toNN, "utf8")) || run(["check", toNN]).status !== 1) fail(at, "with_a_nonnull.ts: a test stands where JavaScript throws by itself");
    const nnAgain = run(["check", "--may-throw", toNN]), nnNode = spawnSync(process.execPath, ["--no-warnings", toNN], { encoding: "utf8" });
    if (nnAgain.status !== 0 || !/goals, \d+ proved(, \d+ never reached)?, and 1 may throw\n/.test(nnAgain.text)) fail(at, `written nonnull is not proved: ${nnAgain.text.slice(0, 300)}`);
    if (nnNode.stdout !== "ok 1\nok t:ok\nundef true 2\nnull true 3\nchain undefined\nparen-chain true\nasi 1\n") fail(at, `written nonnull does something else: ${nnNode.stdout}${nnNode.stderr}`);
    rmSync(dir, { recursive: true, force: true });
  });
  piece("tests/review/questions.py", () => {
  // the questions for a reader show parts of the checker by their names
  const asked = mkdtempSync(join(tmpdir(), "touchstone-questions-")), q = spawnSync("python3", [here("review/questions.py"), asked], { encoding: "utf8" });
  rmSync(asked, { recursive: true, force: true });
  if (q.status !== 0) fail("tests/review/questions.py", q.stderr.trim().split("\n").at(-1) ?? "it does not run");
  });
}

const met = new Set<string>(), lines: string[] = [];
let failed = 0, passed = 0;
const say = (ws: readonly string[]): void => { for (const w of ws) { failed++; console.log(`FAIL  ${w}`); } if (ws.length === 0) passed++; };
const made = await shared(pieces.length, (k): Made => {
  const [name, does] = pieces[k]!; let more: ReturnType<typeof does> = undefined;
  wrong = [];
  try { more = does(); } catch (e) { fail(name, `it stops: ${(e as Error).stack}`); }
  return { ...more, wrong };
}, (m, k) => {
  say(m.wrong);
  if (first && failed) { console.log(`first: ${pieces[k]![0]}`); process.exit(1); }
});
for (const m of made) { for (const w of m.met ?? []) met.add(w); if (m.line) lines.push(m.line); }
wrong = [];
if (!names && !again) refusals(met);
// (tests/mutants.py names the test that has seen a fault: one that is not there would see none, and all the others are asked then)
for (const n of names ?? []) if (!pieces.some(([name]) => name === n)) fail(n, "there is no test of this name");
if (pieces.length === 0) fail("tests/run.ts", "there is nothing to be done");
say(wrong);
if (write) writeFileSync(here("open/expected.txt"), lines.join("\n"));
forget();
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
