# touchstone

[![checks](https://github.com/kazhiramatsu/touchstone/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/kazhiramatsu/touchstone/actions/workflows/checks.yml)

## What is touchstone?

**touchstone proves where a TypeScript program's types hold at run time, and traces concrete counterexamples where they do not.**
For every typed location—parameters, variables, fields, casts, receivers, and return values—touchstone checks whether a value outside
the declared type can reach it during execution. Every proof is verified by a small, standalone kernel written in
[Lean 4](https://lean-lang.org), whose soundness theorem is machine-checked by Lean itself.

```
$ node src/cli.ts check area.ts
area.ts: 19 goals, 16 proved, 3 open from 1 cause

error: the cast `shape as Circle` has to be Circle
  --> area.ts:7:18
   |
 6 | function area(shape: Shape): number {
   |               ----- 3: goes into `shape`
 7 |   const circle = shape as Circle;
   |                  ^^^^^^^^^^^^^^^ it can be Square
...
10 | console.log([new Circle(), new Square()].map(area));
   |             -------------------------------------- 2: goes on as an element
   |                            ------------ 1: made here
   |
   = and so are open: the variable `circle` 7:9; the object of `.radius` 8:20
```

Named after the stone used to distinguish real gold from lookalikes, touchstone runs directly from this repository on standard
TypeScript source files and fails closed (`cannot tell`) whenever it encounters a construct without a verified rule.

## Why touchstone?

TypeScript's type system is intentionally unsound, and wrong values slip past `tsc` even without `any` or casts: mutable arrays are
covariant (`Dog[]` aliases `Animal[]`), unchecked indexing (`xs[i]`) returns `undefined` past the end, and `JSON.parse` produces
whatever type the caller asserts. At run time nothing fails at the boundary—the program keeps running with missing fields or `NaN`.

touchstone is built around four principles:

- **Follow values, not annotations.** Reachable values are traced from their allocation sites across calls, fields, arrays, getters,
  prototypes, and promises—never taken on faith from type annotations.
- **Don't trust the solver.** Finding a whole-program value-flow invariant is complex and bug-prone. Instead, the solver emits a
  certificate checked by a small Lean kernel whose soundness is formally proved.
- **Fail closed, never guess.** Whenever a program uses an unsupported feature, touchstone reports `cannot tell` with the exact
  location instead of silently assuming safety.
- **Zero lock-in.** Plain TypeScript in, plain TypeScript out—no custom annotations or dialect. Where a static proof isn't possible,
  touchstone can synthesize minimal runtime checks and re-verify the result.

## Quick Start

**Requirements:** Node.js 23.6+ and Lean 4 (via [elan](https://github.com/leanprover/elan)) to build the kernel once. No global
install is required.

```bash
git clone https://github.com/kazhiramatsu/touchstone && cd touchstone
npm install
npm run kernel        # builds the Lean kernel and checks its soundness proof
```

**Your first check.** `tsc` accepts the program below without error, yet at run time it prints `[ 3.141592653589793, NaN ]`:

```ts
// area.ts
class Shape { readonly kind: string; constructor(kind: string) { this.kind = kind; } }
class Circle extends Shape { radius = 1; constructor() { super("circle"); } }
class Square extends Shape { side = 2; constructor() { super("square"); } }

function area(shape: Shape): number {
  const circle = shape as Circle;
  return Math.PI * circle.radius ** 2;
}
console.log([new Circle(), new Square()].map(area));
```

`node src/cli.ts check area.ts` pinpoints the root cause, the value that violates the cast, and the exact flow path (shown above).
Once you guard the cast on `shape.kind`, every goal is proved:

```ts
// area2.ts (same classes and console.log call as area.ts)
function area(shape: Shape): number {
  if (shape.kind === "circle") return Math.PI * (shape as Circle).radius ** 2;
  return (shape as Square).side ** 2;
}
```

```
$ node src/cli.ts check area2.ts
area2.ts: 21 goals, 21 proved
```

### Commands

| Command | Purpose |
|---|---|
| `check FILE...` | Prove every typed location in an entry file and its imported modules (`--json`, `--sarif`, `--pretty`, `--plain`) |
| `check --library FILE...` | Check a library assuming external callers respect its exported signatures |
| `check --tested-casts --write=OUT.ts FILE` | Insert runtime tests for unproved class/enum casts and `!`, then re-verify |
| `check --observe FILE` | Run the program under Node and verify every runtime value against the proof |
| `guard [--write=OUT.ts] FILE` | Synthesize minimal zero-dependency runtime boundary validators for open casts (structural objects/JSON, primitives, literals, arrays, tuples, unions, classes, `!`) and re-verify via the Lean kernel |
| `eslint REPORT ENTRY` | Filter ESLint JSON (`npx eslint -f json`, file or `-` for stdin): suppress proved-safe `@typescript-eslint` warnings, attach counterexamples to unsafe ones, and surface soundness bugs ESLint missed |
| `dead FILE...` | Lean-verified dead-code audit: unreachable functions/methods (across callbacks and dynamic calls) and unreachable places in live code (`--library`, `--json`, `--sarif`) |
| `info FILE:LINE:COL` | Inspect the exact set of values that can reach a single expression or declaration |
| `premises FILE`, `calls FILE` | Export call-site type-compliance (`premises`) and complete sound call graphs (`calls`) for external verifiers |

### Verdicts and exit codes

Every typed goal receives one of five verdicts:

| Verdict | Meaning |
|---|---|
| `proved` | No value outside the declared type can reach this location |
| `in part` | The runtime-observable portion is proved, but the type states stronger static constraints (e.g., template literal patterns, branded types, or library-internal objects; [full list](docs/manual.md#what-is-proved-in-part)) |
| `open` | A value outside the declared type may reach this location (reported with its origin, flow path, and downstream impact) |
| `never reached` | The enclosing code is proved unreachable in this program (use `--library` for exported APIs) |
| `cannot tell` | The program uses a construct without a verified rule; the exact location is reported |

Exit codes: `0` all proved / clean, `1` open goal / partial proof / dead code / surviving ESLint error, `2` invalid CLI invocation,
`3` `cannot tell` or `--observe` mismatch. See [`docs/manual.md`](docs/manual.md) for every option and JSON schema.

## Examples

### Soundness bugs without casts

```ts
// dogs.ts
class Animal { name = "?"; }
class Dog extends Animal { bark(): string { return "woof"; } }
class Cat extends Animal { purr(): string { return "prrr"; } }

function adopt(animals: Animal[]): void {
  animals.push(new Cat());
}

const dogs: Dog[] = [new Dog()];
adopt(dogs);
for (const dog of dogs) console.log(dog.bark());   // TypeError: dog.bark is not a function
```

```
$ node src/cli.ts check dogs.ts
dogs.ts: 19 goals, 11 proved, 4 never reached, 4 open from 2 causes

error: the variable `dogs` has to be Dog[]
  --> dogs.ts:10:7
   |
10 | const dogs: Dog[] = [new Dog()];
   |       ^^^^ it can be the array made at 10:21
   |                     ----------- made here
   |
   = its [...] can be Cat
   = and so is open: the object of `[Symbol.iterator]()` 12:19

error: the variable `dog` has to be Dog
  --> dogs.ts:12:12
   |
 7 |   animals.push(new Cat());
   |                --------- 1: made here; 2: goes into `items`
...
12 | for (const dog of dogs) console.log(dog.bark());   // TypeError: dog.bark…
   |            ^^^ it can be Cat
   |                   ---- 3: goes on as an element
   |
   = and so is open: the object of `.bark()` 12:37
```

### Untrusted JSON and automatic boundary validators (`guard`)

An unchecked `JSON.parse` cast leaves every downstream use open:

```ts
// config.ts
import { readFileSync } from "node:fs";

interface Config { port: number; host: string; }

function load(file: string): Config {
  return JSON.parse(readFileSync(file, "utf8")) as Config;
}
console.log(load("config.json").port + 1);
```

`touchstone guard` synthesizes minimal, zero-dependency validators **only** for casts and `!` assertions that are actually
open (leaving already-proved casts untouched), and re-verifies the output through the unmodified Lean kernel:

```
$ node src/cli.ts guard --write=config.guarded.ts config.ts
config.ts: 1 boundary guard generated (3 validators) — open goals 3 -> 0 (proved, Lean-verified)
  7:10  claim (Config) -> $guard_Config(...)

  written: config.guarded.ts
```

You can also validate the boundary by hand, and touchstone proves every goal without extra wrappers:

```ts
// config_checked.ts
import { readFileSync } from "node:fs";

interface Config { port: number; host: string; }

function load(file: string): Config {
  const c: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (typeof c === "object" && c !== null && "port" in c && typeof c.port === "number"
    && "host" in c && typeof c.host === "string") return { port: c.port, host: c.host };
  throw new Error(`${file} is no configuration`);
}
console.log(load("config.json").port + 1);
```

```
$ node src/cli.ts check config_checked.ts
config_checked.ts: 9 goals, 9 proved
```

For programs that only need lightweight `instanceof` / numeric-enum / `!` guards on class casts, `check --tested-casts --write=OUT.ts`
rewrites just the unproved casts (e.g., `$isCircle(shape) as Circle`) and re-checks the rewritten file before writing it out:

```
$ node src/cli.ts check --tested-casts --write=area.tested.ts area.ts
area.ts: 19 goals, 18 proved, if 1 is tested as the program runs

  to be tested:
  7:18  the cast `shape as Circle` has to be Circle, and can be Square
  written with 1 test: area.tested.ts
    checked again as it stands (--may-throw): without them it is the program, and with them nothing is open that was not
```

### Checking libraries (`--library`)

In a library entry point nothing calls the exported functions internally. `--library` models arbitrary well-typed external callers:

```ts
// initials.ts
export function initials(names: string[]): string {
  return names.map((name) => name[0]!.toUpperCase()).join("");
}
```

```
$ node src/cli.ts check --library initials.ts
initials.ts: 13 goals, 12 proved, 1 open from 1 cause

  the module does not keep to the form in which types can be believed at 1 place:
    3:30  `name[0]!` is taken to be there

error: the object of `.toUpperCase()` has to be string
 --> initials.ts:3:30
  |
3 |   return names.map((name) => name[0]!.toUpperCase()).join("");
  |                              ------- made here
  |                              ^^^^^^^^ it can be undefined
  |
  = for the form is not kept at 3:30
```

An empty string in `names` produces `undefined` at `name[0]`. Below the error, the report also prints the exact caller assumptions
the library proof relies on.

### CI workflows: ESLint filtering, SARIF, and dead-code audits

```bash
# Suppress proved-safe @typescript-eslint warnings (e.g. bounds-checked arr[i]!), enrich unsafe ones
# with counterexamples, and surface hidden soundness bugs ESLint missed (fail-closed on "cannot tell"):
npx eslint -f json src/app.ts | node src/cli.ts eslint - src/app.ts

# Emit SARIF 2.1.0 with interactive dataflow codeFlows for GitHub Code Scanning and VS Code:
node src/cli.ts check --sarif src/app.ts > results.sarif

# Audit unreachable functions, methods, getters, and branches using the Lean-certified call graph:
node src/cli.ts dead --library src/index.ts
```

### Feeding proofs to compilers and function verifiers

Proofs exported via `check --json` tell AOT compilers like [garnet](https://github.com/kazhiramatsu/garnet) (`garnet --prove` /
`garnet --prove=guard`) where class layouts, non-null receivers, native arrays, and numbers are guaranteed so runtime guards can be
safely eliminated.

For function-level verification tools that assume callers pass valid types, `premises` checks every call site and `calls` exports
the complete sound call graph:

```ts
// ratio.ts
export function ratio(a: number, b: number): number { return a / b; }
const asked: { by: number } = JSON.parse('{ "by": "2" }');
console.log(ratio(1, 2), ratio(3, asked.by));
```

```
$ node src/cli.ts premises ratio.ts
ratio.ts: 1 function, 0 called only with what the types say, 1 also with something else

  `ratio` 2:17: its types are kept by 1 of 2 calls, and not by
      4:26
        `b` has to be number, and can be undefined: made 4:35
        `b` has to be number, and can be "2": made 3:31, kept in .by 4:35
```

## What sets touchstone apart

- **Proofs, not heuristics.** Linters flag every `as` and `!` indiscriminately. touchstone proves which ones are safe, suppresses
  false positives, and pinpoints the few that can actually fail.
- **Root-cause counterexample traces.** Downstream failures are grouped under their root cause, showing where the bad value was
  created and every hop it took to reach the failing type.
- **Formally verified kernel.** `proved_sound` in [`Sound.lean`](kernel/Touchstone/Sound.lean) proves that any value reaching a
  `proved` goal under [`Rules.lean`](kernel/Touchstone/Rules.lean) satisfies its declared type—with zero `sorry` and no custom axioms.
- **Continuously tested against Node.** Because JavaScript semantics cannot be proved inside Lean, touchstone runs real programs,
  random fuzz suites, and library-method matrices under Node (`--observe`), verifying that no runtime value ever escapes the certificate.
- **Real JavaScript semantics.** Prototype mutations, getters/setters, proxies, generators, `async`/`await`, symbols, and standard
  library callbacks are modeled explicitly—or rejected with `cannot tell`.
- **Machine-readable outputs for tooling.** Native integrations for AOT compilers (`check --json`), GitHub Code Scanning / IDEs
  (`--sarif`), ESLint pipelines (`eslint`), dead-code elimination (`dead`), and formal function verifiers (`premises`, `calls`).

## Performance

| Workload | Time | Result |
|---|---:|---|
| `dogs.ts` above (Apple M5 laptop) | 0.7 s | 19 goals |
| [tsc-ts](https://github.com/vercel-labs/tsc-ts) (~180k LOC TypeScript compiler, ~60 lines adjusted), `--classes` | 39 s | 125,907 goals: 0 open with 414 of 2,885 class casts tested |
| [tsc-ts fork](https://github.com/kazhiramatsu/tsc-ts/tree/touchstone), full type checking | — | 197,879 goals: 187,018 proved, 8,396 never reached, 1,757 tested, 618 may-throw, 59 in part, 31 open |

With those 414 cast checks inserted into `tsc-ts`, all 750 TypeScript compiler test cases produced identical output at ~1% runtime
overhead; every proved site costs zero at run time.

Analysis time depends on call-graph complexity, not line count alone: heavily higher-order modules with mutually recursive callbacks
can take minutes or hit analysis limits (see below).

## Compatibility & Limitations

### Precision and false positives

An `open` verdict is conservative, not necessarily a bug. Static analysis cannot decide arbitrary arithmetic or array bounds in
general: `xs[i]` is proved inside `0 <= i < xs.length` (when nothing shrinks `xs`), but remains `open` without a visible bounds
check. Arithmetic expressions (outside constant/bitwise flag tracking) widen to `number`.

### Language and runtime coverage

touchstone supports TypeScript ES modules, classic JSX (`React.createElement`), the ECMAScript standard library, and common Node.js
CLI modules. `strict` checking is always enforced; `tsconfig.json` is respected for module resolution and strictness options such as
`noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.

| Corpus | Outcome |
|---|---|
| 994 garnet conformance programs | 57 `cannot tell` ([breakdown](DESIGN.md#the-programs-without-an-answer)), 0 unsound proofs |
| 222 popular npm package modules (standalone `--library`, 2 min cap) | 88 proved, 80 open, 8 in part, 25 `cannot tell`, 21 timeout |

Most `open` results on external npm modules reflect current solver precision limits (correlated overload/generic types, complex
definite-assignment patterns) rather than actual library bugs.

**Currently unsupported (`cannot tell`):** dynamic `import()`, namespace objects as first-class values, `react/jsx-runtime` automatic
JSX transform, subclassing most built-in classes, and monkey-patching built-in library methods. See the
[complete list](docs/manual.md#what-it-does-not-do-yet).

### Trusted computing base

Three boundaries sit outside the Lean proof and are validated by differential testing against Node:

1. **Semantics fidelity:** the kernel's rules match JavaScript/Node behavior.
2. **Lowering fidelity:** translating TypeScript ASTs into the kernel IR preserves program semantics.
3. **Type extraction:** the IR goal type matches TypeScript's declared type.

In `--library` mode, proofs also assume well-behaved callers (respecting exported types and not mutating/aliasing structures in ways
TypeScript permits but libraries do not expect). See [`DESIGN.md`](DESIGN.md#what-is-trusted) for the full trust assumptions.

## How it works

```
program ──▶ value-flow IR ───────────────▶ abstract search ───────▶ Lean kernel ──▶ verdict + trace
            src/lower.ts, src/library.ts   src/prove.ts             kernel/
            tested against Node            untrusted                proved in Lean
```

1. **Lower.** Translates TypeScript modules and modeled standard-library / Node APIs (`src/lower.ts`, `src/library.ts`, `src/node.ts`)
   into a small value-flow IR.
2. **Search.** Computes context- and flow-sensitive value sets (`src/prove.ts`) across branches, loops, fields, arrays, and calls,
   emitting a self-contained proof certificate.
3. **Verify.** The Lean kernel (`kernel/`) validates the certificate in a single pass. Any solver bug causes the certificate to be
   rejected (`cannot tell`) rather than producing a false proof.
4. **Report.** Emits verdicts, root-cause counterexample traces, SARIF, ESLint filters, dead-code audits, or Lean-verified guards.

See [`DESIGN.md`](DESIGN.md) for architecture details and [`docs/manual.md`](docs/manual.md) for the full CLI specification.

## Development & License

```bash
node_modules/.bin/tsc -p .                        # type-check touchstone
node tests/snippets/run.mjs flow 10               # 1,000 random flow snippets vs. Node
node src/cli.ts check --observe FILE              # check and compare one program against Node
```

Full CI runs 39 jobs on GitHub Actions covering unit tests, conformance suites, differential fuzzing, library-method matrices,
garnet's test corpus, and mutation testing of both the solver and the Lean kernel. See [`docs/manual.md`](docs/manual.md#tests) for
test commands and [`CLAUDE.md`](CLAUDE.md) for contributor guidelines.

[MIT](LICENSE)
