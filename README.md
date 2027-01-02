# touchstone

[![checks](https://github.com/kazhiramatsu/touchstone/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/kazhiramatsu/touchstone/actions/workflows/checks.yml)

## What is touchstone?

**touchstone proves where a TypeScript program's types tell the truth, and shows where they do not.** For every place that has a type
it asks: can something that is not of the type stand there at run time? The answer is checked by a small kernel written in
[Lean](https://lean-lang.org), and Lean has checked a proof that the kernel keeps to its rules.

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

(A touchstone tells gold from what only looks like it.) It is an experiment: it runs from this repository, and says "cannot tell" of
what it has no rule for.

## Why touchstone?

TypeScript lets a wrong value through, and not only by a cast. An `A[]` is written through an alias typed `P[]`, `xs[i]` has the
type of an element and is undefined past the end, `JSON.parse` gives whatever its caller says. Nothing fails there: the program goes on
with an object that has no such field. Four principles:

- **Values are followed, types are not believed.** What can stand at a place is found from where values are made, through every call,
  field, array and promise that they go through.
- **Nobody has to believe the search.** The part that finds the answer is large and may be wrong. The kernel that checks it is small and
  proved.
- **Never a guess.** Where there is no rule, the report says "cannot tell" and names the place.
- **The program stays as it is.** No annotations, no other language. Where a proof is not to be had, a test can be written in instead.

## Quick Start

**You need** Node.js 23.6 or later, and Lean 4 through [elan](https://github.com/leanprover/elan) to build the kernel once. There is no
package to install.

```bash
git clone https://github.com/kazhiramatsu/touchstone && cd touchstone
npm install
npm run kernel        # builds the kernel and checks its proof
```

**The first program.** TypeScript finds nothing wrong with this, and it prints `[ 3.141592653589793, NaN ]`:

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

`node src/cli.ts check area.ts` says what can be wrong, where it was made and by which way it came (above). Ask for the kind first, and
the casts are proved:

```ts
// area2.ts, with the same classes
function area(shape: Shape): number {
  if (shape.kind === "circle") return Math.PI * (shape as Circle).radius ** 2;
  return (shape as Square).side ** 2;
}
```

```
area2.ts: 21 goals, 21 proved
```

| Command | What it does |
|---|---|
| `check FILE...` | asks of every place with a type; give the file that Node is started with, and its modules are read too (`--sarif` outputs SARIF 2.1.0 with dataflow `codeFlows`) |
| `check --library FILE...` | takes what the file exports to be called from outside |
| `check --tested-casts --write=OUT.ts FILE` | writes a test where a class/enum cast or `!` cannot be proved |
| `guard [--write=OUT.ts] FILE` | synthesizes minimal zero-dependency runtime boundary validators for open casts (structural objects/JSON, primitives, literals, arrays, tuples, unions, classes, `!`) and re-verifies through the Lean kernel |
| `eslint REPORT ENTRY` | filters ESLint JSON (`npx eslint -f json`, file or `-` for stdin): suppresses proved-safe `@typescript-eslint` warnings, attaches counterexamples to unsafe ones, and reports soundness bugs ESLint missed |
| `dead FILE...` | Lean-verified dead-code audit: unreachable functions/methods (across callbacks and dynamic calls) and unreachable typed places in live code (`--library`, `--json`, `--sarif`) |
| `check --observe FILE` | runs the program as well, and holds every value against the answer |
| `info FILE:LINE:COL` | what can stand there |
| `premises FILE`, `calls FILE` | for tools that prove functions: which calls keep to the types, and where every function is called |

The exit status is 0 where nothing is open, 1 where something is, 3 for "cannot tell". `--json` gives a list for programs.
[`docs/manual.md`](docs/manual.md) has every option.

## Examples

### A wrong type without a cast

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
  12:12  the variable `dog` has to be Dog
      it can be Cat
        made 7:16, `items` 7:16, an element 12:1
```

### What comes out of JSON

`return JSON.parse(text) as Config` is open, with everything that it can be. With questions in front, all of it is proved:

```ts
// config.ts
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
config.ts: 9 goals, 9 proved
```

### Automatic boundary validators (`guard`)

Instead of hand-writing Zod or Valibot schemas that duplicate your TypeScript interfaces, `touchstone guard` synthesizes minimal runtime validators **only** for casts and `!` assertions that are open (leaving already-proved casts untouched), and re-verifies the result through the unmodified Lean kernel:

```bash
node src/cli.ts guard --write=config.guarded.ts config.ts
# config.ts: 1 boundary guard generated (6 validators) — open goals 8 -> 0 (proved, Lean-verified)
```

### Proof-guided ESLint filtering & GitHub Code Scanning (`eslint`, `--sarif`)

```bash
# Suppress proved-safe @typescript-eslint warnings (e.g. safe arr[i]!), enrich unsafe ones with
# counterexamples, and surface hidden soundness bugs ESLint missed (fail-closed on "cannot tell"):
npx eslint -f json src/app.ts | node src/cli.ts eslint - src/app.ts

# Upload Lean-verified findings + interactive dataflow traces to GitHub Code Scanning / VS Code:
node src/cli.ts check --sarif src/app.ts > results.sarif

# Lean-verified dead-code audit across callbacks, methods, getters, and dynamic calls:
node src/cli.ts dead --library src/index.ts
```

### A library

Nobody calls a library's functions in its own file. `--library` takes every call that the types allow:

```ts
// initials.ts
export function initials(names: string[]): string {
  return names.map((name) => name[0]!.toUpperCase()).join("");
}
```

```
$ node src/cli.ts check --library initials.ts
error: the object of `.toUpperCase()` has to be string
 --> initials.ts:3:30
  |
3 |   return names.map((name) => name[0]!.toUpperCase()).join("");
  |                              ------- made here
  |                              ^^^^^^^^ it can be undefined
```

An empty name does it. The report also says what the answer takes for granted of the callers.

### A test where there is no proof

```
$ node src/cli.ts check --tested-casts --write=area.tested.ts area.ts
area.ts: 19 goals, 18 proved, if 1 is tested as the program runs
```

`area.tested.ts` is the same program with `$isCircle(shape) as Circle`, which throws a `TypeError` for a `Square`, where `area.ts` went on with
`NaN`. The written file is checked again before it is given out.

### Beside a proof about a function

A tool that proves "for every `b: number` ..." takes for granted that callers hand over a number. `premises` says whether they do:

```ts
// ratio.ts
export function ratio(a: number, b: number): number { return a / b; }
const asked: { by: number } = JSON.parse('{ "by": "2" }');
console.log(ratio(1, 2), ratio(3, asked.by));
```

```
$ node src/cli.ts premises ratio.ts
  `ratio` 2:17: its types are kept by 1 of 2 calls, and not by
      4:26
        `b` has to be number, and can be undefined: made 4:35
        `b` has to be number, and can be "2": made 3:31, kept in .by 4:35
```

## What sets touchstone apart

- **A linter that can say "never".** A linter lists every `as` and every `!`. touchstone lists those from which something wrong can come, and
  proves the others.
- **The way of the wrong value.** For each open goal: what it is, where it was made, by which way it came, and what else it opens. One
  cause is one entry, however many places it reaches.
- **A checked checker.** `proved_sound` in [`Sound.lean`](kernel/Touchstone/Sound.lean) says: what may stand at a proved place under the rules in
  [`Rules.lean`](kernel/Touchstone/Rules.lean) is of the type that is asked for there. The proof has no `sorry` and no axiom but
  Lean's three usual ones.
- **Rules that are held against Node.** That the rules are JavaScript's is no theorem, so it is tested: programs run under Node with
  every value recorded, and none may stand where the answer has none. Existing programs, random programs and every function of
  the library are run this way on GitHub, at every push to `main`.
- **JavaScript with its corners.** Prototypes that change, getters, proxies, generators, `async`, symbols, callbacks that the library calls: they
  are followed, or the answer is "cannot tell".
- **An answer for other tools.** `check --json` tells a compiler where it may read an object by its class's layout;
  [garnet](https://github.com/kazhiramatsu/garnet), a compiler from TypeScript to native code, can take it. `premises` and `calls` do the
  same for a prover.

## Performance

| | time | answer |
|---|---:|---|
| `dogs.ts` above, on a laptop (Apple M5) | 0.7 s | 19 goals |
| [tsc-ts](https://github.com/vercel-labs/tsc-ts), a TypeScript compiler of 180,000 lines (some sixty changed), its classes alone | 39 s | 125,907 goals, none open where 414 of its 2,885 casts to classes are tested |

With these 414 tests written into it, tsc-ts gave the same as before for 750 of TypeScript's test programs and took about 1% longer. The
proofs cost nothing as the program runs.

Asked for all its types, [a fork of tsc-ts](https://github.com/kazhiramatsu/tsc-ts/tree/touchstone) with further lines changed has 197,879 goals: 187,018
proved, 8,396 never reached, 1,757 tested, 618 at which JavaScript throws by itself, 59 in part and 31 open.

The time does not go by the lines alone. A module that hands out functions which call each other round about can take minutes, or have no
answer ([below](#compatibility--limitations)).

## Compatibility & Limitations

### What it answers

| | |
|---|---|
| proved | nothing else can stand there |
| in part | what is asked for is proved, but the type says more than any look at a value can tell (a text with a pattern, a brand, the library's own objects): [the list](docs/manual.md#what-is-proved-in-part) |
| open | something else can, as far as the program shows |
| never reached | the function never runs in this program |
| cannot tell | the program uses something without a rule; the place is named |

"Open" is no proof of a fault. Whether any index is within an array is a question that no program answers of every program:
`xs[i]` is proved behind `i < xs.length`, and open without a question. Of arithmetic only that a number comes out is known.

### What it reads

ES modules in TypeScript, JSX with a named function, the standard library, and what command-line programs use most of Node. `strict` is
always on; a `tsconfig.json` is read for how modules are found.

| Tried on | |
|---|---|
| garnet's 994 conformance programs | 57 "cannot tell" ([which, and why](DESIGN.md#the-programs-without-an-answer)), no wrong answer found |
| 222 modules of much used npm packages, each by itself, two minutes at most | 88 proved, 80 with something open, 8 in part, 25 "cannot tell", 21 without an end |

Most of what is open in those npm modules is touchstone's own weakness and no fault of theirs: how types belong together across overloads and
generics, and what holds before a variable is set, are what it knows least about.

**Without a rule so far:** `import()`, a module's namespace as a value, JSX by `react/jsx-runtime`, classes that extend most of the library's
own, methods of the library that a program replaces. [The whole list](docs/manual.md#what-it-does-not-do-yet).

### What a proof rests on

Three things are tested and not proved: that the rules are JavaScript's, that the translation says what the program says, and that the type
asked for is the one TypeScript has there. For a library it rests on the callers as well: that they keep to the types, and leave the
arrays and objects they are given whole. [DESIGN.md](DESIGN.md#what-is-trusted) has the whole list, and the three things that are assumed.

## How it works

```
program ──▶ the values and where they go ──▶ what can stand at each place ──▶ the kernel ──▶ proved, or not
            src/lower.ts, src/library.ts     src/prove.ts                      kernel/
            tested against Node              believed by nobody                proved in Lean
```

1. **Translation.** The program becomes a small language of values: what is made, stored, read, tested and called. `src/library.ts` and `src/node.ts` say
   the same of the library's and Node's functions.
2. **Search.** `src/prove.ts` finds for every place what can stand there. It tells the calls of a function apart, follows tests through branches
   and loops, and writes down its answer as a certificate: a list of what stands where, with which every step of the program agrees.
3. **Check.** The kernel goes through the certificate once. If something is missing on it, the certificate is refused, so a fault in the search
   costs an answer and never makes a wrong one.
4. **Report.** Each goal gets its verdict, and each open one the way by which the wrong value came.

[DESIGN.md](DESIGN.md) has the decisions and what was measured, [`docs/manual.md`](docs/manual.md) which places are asked about.

## Development & License

```bash
node_modules/.bin/tsc -p .                        # the types
node tests/snippets/run.mjs flow 10               # a thousand random snippets, against Node
node src/cli.ts check --observe FILE              # one program, against Node
```

Everything else runs on GitHub: 39 jobs, with the programs of `tests/`, random programs, every function of the library with an object at every position,
garnet's programs, and faults put into the checker and the kernel to see whether the tests find them.
[The manual](docs/manual.md#tests) has the commands. A change begins with [CLAUDE.md](CLAUDE.md): how a construct is added, and what has gone wrong here.

[MIT](LICENSE)
