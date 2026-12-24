// Which names a program may put on the library's own things, for everything to find (`Meant.common`).
import ts from "typescript";
import { OF_AN_ERROR, PRINTED, UNCAUGHT } from "./library.ts";
import { namesElement, unmadeNames } from "./tables.ts";

/** Every name that something of the language has when the program begins (a getter there is not asked for its value, and `process` may be behind one). */
const reachable = (): ReadonlySet<string> => {
  const names = new Set<string>(), seen = new Set<unknown>();
  const walk = (v: unknown, deep: number): void => {
    if ((typeof v !== "object" && typeof v !== "function") || v === null || seen.has(v) || deep > 4) return;
    seen.add(v);
    for (const k of Reflect.ownKeys(v)) {
      if (typeof k === "string") names.add(k);
      const { value, get, set } = Object.getOwnPropertyDescriptor(v, k) ?? {};
      for (const w of [value, get, set]) walk(w, deep + 1);
    }
    walk(Object.getPrototypeOf(v), deep + 1);
  };
  walk(globalThis, 0);
  for (const v of [process, Buffer, "", 0, true, 0n, Symbol.iterator, [][Symbol.iterator](), new Map().keys(), new Set().keys(), ""[Symbol.iterator](), "".matchAll(/a/g), (function* () { })(), (async function* () { })(), async () => { }, new Error("")]) walk(Object(v), 0);
  return names;
};
/** What Node's own functions look for in what they are given, or in options that they make themselves, and no declaration here has. */
const OPTIONS_OF_NODE = ["showHidden", "depth", "colors", "customInspect", "showProxy", "maxArrayLength", "maxStringLength", "breakLength", "compact", "sorted", "getters", "numericSeparator", "stylize", "seen", "budget", "ref", "signal", "type", "data", "buffer", "encoding", "code", "errors", "cause",
  // (`process` has these only once somebody has said them)
  "noDeprecation", "throwDeprecation", "traceDeprecation", "traceProcessWarnings"];
/** What the library is said to look for by the declarations that TypeScript has of it: all that the language's have, and of the web's what
 *  is an option of something that Node has as well. */
const OF_THE_WEB = /^(Request|Response|Headers|Fetch|Abort|(\w*Event|EventListener|AddEventListener)(Options|Init)$|TextDecode|TextEncode|StructuredSerialize|Blob|File|Queuing|Stream|Readable|Writable|Transform|Underlying|Performance|URL|Compression)/;
const declared = new WeakMap<ts.SourceFile, ReadonlySet<string>>();
function declares(f: ts.SourceFile): ReadonlySet<string> {
  let names = declared.get(f) as Set<string> | undefined;
  if (names) return names;
  declared.set(f, names = new Set());
  const language = !/dom|webworker|scripthost/.test(f.fileName.slice(f.fileName.lastIndexOf("/")));
  const walk = (n: ts.Node, all: boolean): void => {
    if (ts.isInterfaceDeclaration(n)) all ||= OF_THE_WEB.test(n.name.text);
    if (all && (ts.isTypeElement(n) || ts.isClassElement(n)) && n.name && "text" in n.name) names!.add(n.name.text);
    ts.forEachChild(n, (c) => walk(c, all));
  };
  walk(f, language);
  return names;
}
let theirs: ReadonlySet<string> | undefined;
/** Does the library look for the name nowhere, so that nothing of its own does another thing when the program puts something under it where
 *  everything finds it? (What it hands to code from outside that may look for it: `withCommon`. Of Node's modules nobody knows that.) */
function isFree(k: string, declarations: readonly ts.SourceFile[], file: ts.SourceFile): boolean {
  if (!/^([A-Za-z$]|__)[\w$]*$/.test(k) || /^(true|false)$/.test(k) || namesElement(k) || k in Object.prototype) return false;
  if (file.statements.some((s) => ts.isImportDeclaration(s) || ts.isImportEqualsDeclaration(s) || ts.isExportDeclaration(s) && s.moduleSpecifier)) return false;
  theirs ??= new Set([...reachable(), ...OPTIONS_OF_NODE, ...PRINTED, ...UNCAUGHT, ...OF_AN_ERROR]);
  return !theirs.has(k) && !unmadeNames.has(k) && !declarations.some((f) => declares(f).has(k));
}
const declarationsOf = (program: ts.Program): ts.SourceFile[] => program.getSourceFiles().filter((f) => program.isSourceFileDefaultLibrary(f));
const askedOf = (declarations: readonly ts.SourceFile[], file: ts.SourceFile) => (k: string): boolean => isFree(k, declarations, file);
/** That question for one program. (Who asks it later holds the declarations by it, and neither the program nor the checker, which has all types.) */
export const freeIn = (program: ts.Program, file: ts.SourceFile): ((k: string) => boolean) => askedOf(declarationsOf(program), file);
