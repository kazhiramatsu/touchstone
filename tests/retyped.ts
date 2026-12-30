// What callers hand over as one type and get back as another: `function f(v: S): T { return v as any; }` for many S and T. Where TypeScript does not let S
// stand for T, touchstone must not say that it does.
import ts from "typescript";
import { checkSource, load } from "../src/check.ts";

const HEAD = `class P { constructor(readonly p: string) {} } class Q { constructor(readonly q: string) {} } class G<T> { constructor(readonly g: T) {} }
declare class D1 { a: string } declare class D2 { b: string } declare class D3<T> { d: T } declare class D4 extends D1 { c: string }
enum E1 { A, B } enum E2 { A = "x", B = "y" } type Color = "red" | "green"; export const all = [new P("a"), new Q("b"), new G("a"), new G(1)];
`;
/** Each table by itself: every type of it is given back as every other one. */
const TABLES: readonly (readonly string[])[] = [[
  "string", "number", "boolean", "undefined", "null", "bigint", "symbol", `"a"`, "1", "string[]", "number[]", "[string]", "[string, number]", "readonly string[]", "{ a: string }", "{ a: number }", "{ a?: string }",
  "{ [k: string]: string }", "{ [k: string]: number }", "() => string", "() => number", "(x: string) => void", "new () => P", "typeof P", "typeof Q", "typeof D1", "P", "Q", "D1", "D2", "D4", "G<string>", "G<number>",
  "Date", "RegExp", "URL", "Error", "Map<string, string>", "Map<string, number>", "Set<string>", "Set<number>", "Promise<string>", "Promise<number>", "Uint8Array", "Uint16Array", "ArrayBuffer", "SharedArrayBuffer", "DataView",
  "WeakMap<object, string>", "Iterable<string>", "Iterator<string>", "Generator<string>", "AsyncGenerator<string>", "Function", "object", "{}", "unknown", "E1", "E2", "WeakRef<object>", "Headers", "Response", "AbortSignal",
  "PromiseLike<string>", "ReadonlyMap<string, string>", "ReadonlySet<string>", "ArrayLike<string>", "Color", `"a" | "b"`, "string | number", `{ k: "a" }`, `{ k: "b" }`, `Record<"a", string>`, "Partial<P>", "Error | Date",
], [
  "Generator<string>", "Generator<number>", "AsyncGenerator<string>", "AsyncGenerator<number>", "AsyncIterable<string>", "AsyncIterable<number>", "AsyncIterator<string>", "AsyncIterator<number>", "IterableIterator<string>",
  "IterableIterator<number>", "MapIterator<string>", "MapIterator<number>", "SetIterator<string>", "WeakMap<object, string>", "WeakMap<object, number>", "WeakRef<{ a: string }>", "WeakRef<{ a: number }>", "WeakRef<Date>",
  "Map<string, Set<number>>", "Map<string, Set<string>>", "Promise<{ a: string }>", "Promise<{ a: number }>", "{ a: Set<number> }", "{ a: Set<string> }", "Set<number>[]", "Set<string>[]", "[Set<string>]", "[Set<number>]",
  "() => Set<number>", "() => Set<string>", "() => Promise<number>", "() => Promise<string>", "() => Iterable<number>", "() => Iterable<string>", "() => Generator<number>", "{ m(): Promise<string> }", "{ m(): Promise<number> }",
  "ReadonlySet<number>", "ReadonlySet<string>", "PromiseLike<number>", "PromiseLike<string>", "ArrayLike<number>", "ArrayLike<string>", "Iterator<number>", "Iterator<string>", "Iterable<string>", "Iterable<number>",
  "RegExpMatchArray", "RegExpExecArray", "IteratorResult<string>", "IteratorResult<number>", "Set<string> | undefined", "Set<number> | undefined", "ReadonlyMap<string, number>", "ReadonlyMap<string, string>", "Map<number, string>",
  "Map<string, string>", "Record<string, Set<string>>", "Record<string, Set<number>>", "Set<string> & { x: 1 }", "G<Set<string>>", "G<Set<number>>", "D3<Set<string>>", "D3<Set<number>>", "D3<string>", "D3<number>",
  "(x: Set<string>) => void", "(x: Set<number>) => void", "Iterable<Set<string>>", "Iterable<Set<number>>", "Set<Set<string>>", "Set<Set<number>>", "Error", "D1", "D4",
]];
/** These are said to be so, each for a reason: a text has no `a`, which is what `{ a?: string }` says; what is only `readonly` is no other thing; and what a
 *  function of theirs takes is not looked into. */
const SAID: Readonly<Record<string, readonly string[]>> = {
  ...Object.fromEntries(["string", "number", "boolean", "bigint", "symbol", `"a"`, "1", "E1", "E2", "Color", `"a" | "b"`, "string | number"].map((s) => [s, ["{ a?: string }", "Partial<P>"]])),
  "readonly string[]": ["string[]"], "ReadonlySet<string>": ["Set<string>", "Set<string> | undefined"], "ReadonlySet<number>": ["Set<number> | undefined"], "ReadonlyMap<string, string>": ["Map<string, string>"],
  "(x: Set<string>) => void": ["(x: Set<number>) => void"], "(x: Set<number>) => void": ["(x: Set<string>) => void"],
};
/** So many parts, and how many of those that TypeScript allows are proved in each. (None where there is an answer to nothing: who gets a promise as a `Record<string, …>` may give
 *  it a `constructor`, of which there is no rule once something asks the promise for its species.) */
export const PARTS = 10;
const PROVED: readonly number[] = [43, 44, 40, 33, 32, 32, 23, 36, 37, 33];

export function wrongRetyped(part: number): string[] {
  const out: string[] = []; let proved = 0;
  for (const [n, types] of TABLES.entries()) for (const [i, from] of types.entries()) {
    if ((i + n) % PARTS !== part) continue;
    const { program, source } = load("retyped.ts", HEAD + types.map((to, j) => `export function f${j}(v: ${from}): ${to} { return v as any; }`).join("\n")), checker = program.getTypeChecker();
    const allowed = new Map(source.statements.filter(ts.isFunctionDeclaration).map((f) => [f.name!.text, checker.isTypeAssignableTo(checker.getTypeAtLocation(f.parameters[0]!), checker.getTypeFromTypeNode(f.type!))]));
    const it = checkSource(program, source, Infinity, { library: true }), said = new Map<string, boolean>();
    // (what is in what is given back is asked by itself)
    for (const { place, verdict } of it.goals) { const f = place.kind === "answer" ? /^f\d+/.exec(place.name)?.[0] : undefined; if (f) said.set(f, (said.get(f) ?? true) && (verdict === "proved" || verdict === "unreached")); }
    for (const [j, to] of types.entries()) {
      const is = said.get(`f${j}`) === true;
      if (allowed.get(`f${j}`)) proved += +is; else if (is && !SAID[from]?.includes(to)) out.push(`${from} is said to be ${to}`);
    }
  }
  if (proved !== PROVED[part]) out.push(`${proved} of those that TypeScript allows are proved, expected ${PROVED[part]}`);
  return out;
}
