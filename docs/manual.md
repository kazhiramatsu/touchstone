# The manual

What each command and option asks and answers, the lists that `--json` gives, and what is not covered. [README.md](../README.md) is the way in,
[DESIGN.md](../DESIGN.md) has the decisions.

- [Running it](#running-it)
- [What it answers](#what-it-answers)
- [Which places it asks about](#which-places-it-asks-about)
- [Only classes](#only-classes)
- [Libraries](#libraries)
- [Casts that are tests](#casts-that-are-tests)
- [Automatic boundary validators](#automatic-boundary-validators)
- [ESLint filtering, SARIF, and dead-code audit](#eslint-filtering-sarif-and-dead-code-audit)
- [For a proof about a function](#for-a-proof-about-a-function)
- [For a compiler](#for-a-compiler)
- [What a proof rests on](#what-a-proof-rests-on)
- [What it does not do yet](#what-it-does-not-do-yet)
- [Tests](#tests)

## Running it

It needs Node 23.6 or later, and Lean 4 through [elan](https://github.com/leanprover/elan) to build the kernel once. It
runs from its repository; there is no package to install.

```
git clone https://github.com/kazhiramatsu/touchstone && cd touchstone
npm install
npm run kernel                           # builds kernel/.lake/build/bin/touchstone-kernel and checks the proof

node src/cli.ts check FILE...            # --observe compares with Node, --json gives a list for programs, --tested-casts, --may-throw and --first see below
                                         # --classes and --library too
                                         # (of a program of several modules: the one that Node is started with)
node src/cli.ts info FILE:LINE:COL       # what can stand there
node src/cli.ts ir FILE                  # the program as the checker sees it
```

| exit status | |
|---|---|
| 0 | no goal is open |
| 1 | a goal is open, or proved in part |
| 2 | called wrongly |
| 3 | cannot tell, or `--observe` saw a value that the answer does not have |

In a terminal `check` shows each place that is open, or has no rule, in the text of the program, as compilers do. What is asked for stands at
`^^^`; `---` are the steps by which the value comes there, in their order, in whichever file they are:

```
error: the cast `s as Circle` has to be Circle
 --> shapes.ts:4:13
  |
3 | export function radius(s: Shape): number {
  |                        - 2: goes into `s`
4 |   const c = s as Circle;
  |             ^^^^^^^^^^^ it can be Shape
 ::: entry.ts:2:20
  |
2 | console.log(radius(new Shape()));
  |                    ----------- 1: made here
  |
  = and so are open: the variable `c` shapes.ts:4:9; the object of `.radius` shapes.ts:5:10
```

Where the answer goes to a file or to another program it is a line for each place, with its line and column, and without colours.
`--pretty` and `--plain` ask for the one or the other (`NO_COLOR` and `FORCE_COLOR` are heeded). What is listed beside the open places (what
has to be tested, what may throw, where a library breaks the form) is one line each in both. A program reads `--json`.

A `tsconfig.json` that has the file among its own is read for how modules are found and for `noUncheckedIndexedAccess` and
`exactOptionalPropertyTypes` (`--project=PATH` names another). `strict` is always on, and `target` and `lib` are touchstone's:
without them null would be in every type, or a name of the library's an `any`, and nobody would be asked. A class's fields are the
language's own. Where `tsconfig.json` has them written as assignments (`useDefineForClassFields`, or a `target` before ES2022) and
that would make another thing of one, there is no rule.

## What it answers

| | |
|---|---|
| proved | nothing else can stand there |
| in part | what is asked for is proved, but the type says more than that ([below](#what-is-proved-in-part)) |
| open | something else can, as far as the program shows: what it is, what in it is not of the type (`its .at.x can be "1"`), and by which way it first came |
| never reached | the function never runs in this file; that is no proof, for another file may call it (`--library`) |
| cannot tell | the program uses something without a rule; the report has the place, and never a guess. Where that is only one of the things that may happen there, it has also what is so as long as that one does not |

Some goals are reported though nothing is wrong, and that cannot be mended for good: whether an arbitrary index is within an array is a
question that no program answers of every program. touchstone tracks initial dense array lengths (for literals, tuples, and
pairs from `Map` and `Object.entries`), bounds-checked reads of arrays and strings under `0 <= i < xs.length` (including cached lengths, length equalities,
interprocedural non-negative integer helpers, and loop-exiting mutations when nothing shrinks the array in between), and in-bounds writes under `0 <= i <= xs.length` (including `xs[0] = v`,
`xs[xs.length] = v`, and `xs[xs.length - k] = v`, which leave a dense array hole-free when nothing shrinks it before the store), while unchecked `xs[i]` stays open unless a test stands before it. (With `--library` the same holds of the arrays that callers hand over, and
a place where the module leaves a hole in one, as `xs.length = 5` may, is open. So is a list of the module's own that may have a hole, where callers get it.) The calls of a function are told apart (what one is given does not mix
with what another is), but not without end, and not for a class that is declared in a function. Local variables and one-level
properties (including pure class getters and round-trip setters) follow control-flow-sensitive reaching values across branches,
loops, switches, and `try`/`catch`/`finally` until an intervening write or effect may invalidate them. An array has the first of its elements under their
indices until something moves them, and a `Map` is one bag of keys and one of values: after `m.has(k)`, `m.get(k)` gives one of
those, and never nothing, until something may have been taken out. Of a number it is known which one
it is, what tests have asked of it, and which of its bits `|`, `&`, `^` and `~` have left as they were, but of other
arithmetic only that a number comes out: behind `if (type.flags & Flags.Union)` a class whose flags come from `flags * 2`
may still stand.

### What is proved in part

Of some types no look at a value can tell all: the type of a text with a pattern (`` `a${string}` ``), what the library gives
(an iterator, a `PropertyDescriptor`), a
function that is the library's own, a text or a number with a brand
(`string & { __brand: "path" }` says that it has a property, and none has it), a `RegExpExecArray` or `RegExpMatchArray`
from a pattern with capturing groups (a group without a match is `undefined`, and TypeScript types the array as `string[]`), a `never[]`
(which TypeScript says of an empty list before anybody has said what comes into it: `new Box([])`), and a pure numeric enum where a
number arrives that is no member (`Kind.A + 1`). There a part is asked for — that it is a text, an object of the library's of
that kind, a list, or a number — and the answer is "in part", never "proved". Exact enum members still prove as "proved", and so does what is
put together of flags (`flags | NodeFlags.X`, `~NodeFlags.X`): where one member of an enum is written with a shift or as others put
together, the type is taken to mean every whole number of 32 bits that has only bits of its flags, or all bits but some of these. With
string enums, mixed enums, plain unions of numbers (`1 | 2 | 3`), with what is no number, and with an unexpected `undefined` the
answer stays "open".
The exit status is that of an open goal.

A function type is asked for a function only. What a call of it gives is asked at the call ("what comes of `f(x)`"), and
what it is given at the function's own parameters.

## Which places it asks about

Asked are the places where a type is declared or relied on:

- a function's parameters, its `this` and its result, as the function declares them or the place where it stands, and of
  a method that does not say what it gives, as the classes and interfaces above it do; methods and accessors are
  functions;
- variables, with the names that a pattern binds;
- the fields of classes, with those that an interface or a generic base class gives them, and what classes have
  themselves (`static`);
- casts and `satisfies`;
- the object of every member access, and what a pattern takes apart, `for..of` and `...` iterate or `{ ...o }` takes over;
- what a call or a field is given, where the type there asks for more than the function or the class itself: a
  generic's, a method's, an overload's, a function type's, a class value's (`new Kind(x)`), a class's index signature, a
  name that a type adds to a class; what comes of a call, where the signature says more than the function does. The object before the dot is given to a call too, where the signature says what its
  `this` is.

An interface that extends a class counts as the class. A class in a function is a new class at every call; which of the
calls made an instance is not asked, as TypeScript's types do not ask it.

Not asked are:

- `any`, `unknown` and what TypeScript cannot say: everything is of those;
- which of its overloads a function answers to, and what a function type says of its parameters: the function's own are asked;
- a value on its way, which only passes through an expression of the type (`const v: { a: string } = make()`) or is put
  into an array or into an object without a class: it is asked where it is taken out and used;
- what is stored under a class's index signature through a value of another type (`(open as any).x = v`): there is no
  field that could be asked;
- what a type parameter stands for in one call, inside of a generic function or class: it asks there for what its
  constraint does, and the type `this` for its class (with `--library`, `kept as T` is said to be proved "in part" at most). So of `f<A>()` with `function f<T>(x: T = new B() as T)` only what
  comes out is asked, where it is used.

## Only classes

`--classes` asks which class it is of all that is typed by classes, lets undefined and null through as any of them, and asks for
nothing else. That is what a compiler needs that reads an object by its layout, and a large program can be proved so today.

## Libraries

A function that nobody calls in the file is never reached, which says nothing of who will call it. `--library` takes what the
module exports to be called from outside, as its types allow: functions and constructors are called, methods too, properties
are read and stored, classes are extended, and the functions that are handed in give what their types say.

The proof then rests on a few things more, and the report says so: that whoever calls it keeps to its types, that they put nothing in
place of a method that an object has, that they take nothing out of an array or a dictionary that the module has given them (`pop`,
`delete`; TypeScript would let them), that nobody hands over, or gives back, one object under two types that do not agree, that what
they hand over neither changes nor calls back by being read or made a text, that it has itself what its type says, and does not inherit it
(`{ ...o }` would leave that out), that it is no function, no array and nothing of the library's where the type tells of none (`{ a: number }` is none), and that
a `Map` or a `Promise` is one of the library's own. Where the module takes an `{ a: string }` for an `{ a: string; b?: number }`, as TypeScript lets it, they hand over
nothing for the first that has something under `b`: the report says for which names that matters. What the module imports from a package, or `declare` says is there, is what its declaration says,
and so is what the environment has and no rule here tells of (`crypto.subtle`, `document`),
and keeps to its types as callers do; the report names where it has something from, and the places where the module takes something out of a list or a dictionary that it has from there, as its own callers are asked not to do. A function of theirs whose type says `x is T` or `asserts x` is right about that, and
changes nothing while it looks; those that are asked are named too. Where the module looks into something that they hand over or give back as `unknown`
(`typeof x.name === "string"`), what it has found must stay so: nobody changes that thing afterwards. Where something
stays open, the module may give them a thing that is not of its type, and they may hand that on: what is proved holds until then.
(An array that is a `string[]` here and a `(string | number)[]` there may hold a number after any call, and TypeScript finds
nothing wrong with it. Nor does it with a getter that gives undefined every other time.)

TypeScript's types are not sound, and are not meant to be. So the answer for a library begins with the places where the module itself does not keep
to the form in which its types can be believed: a cast that nothing has tested, something `any` that is taken for what is asked for, `x!`, `xs[i]`
without a question, a type guard, a method that is put in place of another, a `readonly` that a wider type forgets, and others
(`src/form.ts` has them all). A linter would list every one of them. Here only those are listed from which something open comes, and of each open goal it is
said from which; the rest are counted, and do no harm. Where an open goal has none of them on its way, TypeScript lets it through by itself
(`if (this.x !== null) { f(); this.x.y }`), or it cannot be shown here.

A function of the library that nobody calls, as far as can be seen, is asked for all the same: for arguments of the types that it declares. The report names those functions.

## Casts that are tests

```
$ node src/cli.ts check --classes --tested-casts --write=OUT.ts FILE
FILE: 125534 goals, 122141 proved, 2970 never reached, if 423 are tested as the program runs
  ...
  written with 423 tests: OUT.ts
    checked again as it stands: without them it is the program, and with them nothing is open that was not
$ node src/cli.ts check --classes OUT.ts
OUT.ts: 125559 goals, 122599 proved, 2960 never reached
```

A large program has casts that nothing can show to hold. With this option touchstone answers another question: what holds
of the program if `x as A`, with a class A, throws a `TypeError` where x is no A, and not null or undefined, and (outside
`--classes`) if `x!` throws a `TypeError` where x is null or undefined? Then a wrong value ends there
and spoils no place after it. The casts and non-null assertions that can throw are listed, and the others are proved like everything else. The same
goes for what a generic function gives for its `T` (`held.get<A>("a")`), which is a cast that nobody has written. Outside
`--classes` a cast to an enum of numbers is a test as well: `JSON.parse(text) as Kind` throws where it is none of the members, or,
for flags, where it has some of the bits that are no flags, and not all. The exit status counts these as no open goals. The test for a class is
`instanceof`, which a prototype can deceive: a cast that lets through what was made with `Object.create(A.prototype)` is open.

`--write` puts those tests into the program: `x as A` becomes `$isA(x) as A`, `$isA` gives back what it is given or
throws, and a tested `x!` becomes `(x ?? $isNonNull())!`, where `$isNonNull` throws the engine's `TypeError` without
evaluating `x` twice or losing `this` on `a!.m()`. What it writes is one file of TypeScript, whatever modules the program has, and what was said of it holds of that
file without a cast being taken for a test.

`x!.name` needs no test: where x is undefined or null JavaScript throws there by itself, and so it does at `x![i]`, `for (... of x!)`, `[...x!]` and
`const { a } = x!`. Nothing wrong gets any further then, but it is an error all the same, so these places have a list of their own:

```
  may throw, as JavaScript does by itself where there is nothing:
  2:39  the assertion `m.get(k)!` has to be non-null, and can be undefined
```

`return x!` hands x on, so that one is tested. `check --may-throw` asks this of a program without tests: what may throw by itself is told, and is no open
goal; every other cast and `x!` has to hold. A compiler that goes by the answer has to keep what it does itself about undefined at the places in that list.

Nobody has to believe that either. Before the file is written, two things are asked of its text: that it is the program, letter
for letter and read in the same way, once the tests are taken out, each of which stands around a whole expression and gives back
what it is given or throws; and that the same check, run again on the text with `--may-throw` and without `--tested-casts`, finds nothing
open that was not open before. If one of them does not hold, nothing is written, and the exit status is 3. The second check takes about as
long as the first, and no more memory. Neither says that the file does what you want where a test throws: that is a
`TypeError` which the program did not have.

Without a test anywhere there is a third question: what goes wrong first? Under `--first` a value that is plainly none of what
the type of a place allows (a function where a list is said to be, an instance of another class) goes no further than that place.
So a wrong value is one open goal, and not one at each place that it could get to, which in a large program soon are all of them.
What is said then holds of the program as it is, until something of another kind than its type says stands at one of the places
that are told; what comes of that is not told. Undefined and null go through everywhere.

## Automatic boundary validators

`touchstone guard [--write=OUT.ts] [--library] [--project=PATH] [--json] FILE` extends `--tested-casts` to structural
TypeScript types at untrusted boundaries (such as `JSON.parse(raw) as Config`): primitives, literal unions, arrays, tuples,
structural objects (including optional and recursive fields), classes, and open `!` non-null assertions.

Already-proved casts and `!` assertions are left untouched. Each synthesized validator checks the incoming `unknown` value
without adding `as` casts and returns a validated value, and `guard` re-checks the rewritten file through the unmodified Lean
kernel before writing it (`format: "touchstone guard 1"` for `--json`).

## ESLint filtering, SARIF, and dead-code audit

- **SARIF 2.1.0 (`check --sarif`, `dead --sarif`, `eslint --sarif`)**: emits SARIF 2.1.0 for GitHub Code Scanning and VS Code
  SARIF Viewer, encoding counterexample value-flow routes as `codeFlows`/`threadFlows` and downstream open goals as
  `relatedLocations`.
- **Proof-guided ESLint filter (`eslint [OPTIONS] <eslint.json|-> <entry.ts>`)**: reads ESLint JSON (`npx eslint -f json`),
  suppresses `@typescript-eslint` type-unsafety warnings (`no-non-null-assertion`, `no-unsafe-*`, `no-explicit-any`,
  `consistent-type-assertions`, `no-unnecessary-type-assertion`) when the Lean-verified proof guarantees the site is safe,
  attaches counterexamples to confirmed warnings, keeps non-type rules untouched, and adds root-cause soundness bugs ESLint
  missed. Fail-closed: if touchstone reports `cannot tell`, no warning is suppressed. Supports `--json` (`touchstone eslint 1`),
  `--eslint-json` (drop-in ESLint JSON), and `--sarif`.
- **Dead-code audit (`dead [--library] [--project=PATH] [--json] [--sarif] FILE...`)**: uses the kernel-certified call graph
  (`calls`) and reachability verdicts (`unreached`) to report functions, methods, constructors, getters, setters, and typed
  places inside live code that can never execute (`format: "touchstone dead 1"` for `--json`).

## For a proof about a function

A tool that proves a function against a contract, "for every `x: bigint` ...", takes for granted that whoever calls it hands over
a bigint. TypeScript does not see to that. `premises` says of each function whether every call in the program does, and if not,
which do not. Then a contract that has been proved holds at the others.

```
$ node src/cli.ts premises tests/commands/premises/entry.ts
  `magnitude` kept.ts:1:17: its types are kept by 1 of 2 calls, and not by
      entry.ts:5:19
        `x` has to be bigint, and can be -5: made entry.ts:3:31, kept in .by entry.ts:5:29
```

With `--library` the exported functions are also called by somebody who keeps to their types, for a module that has no program around
it. `--json` gives the same to another tool.

A library of several modules is taken as one program. `check --library --apart FILE` asks each module that the file reaches by itself, and takes what it has from the others for what that is declared to be. That is
much faster, one module of which nothing can be told leaves the others their answers, and where all are proved the whole is, as long as they keep towards each other what is asked of callers.

A contract may ask for more than a type can say, as that a divisor is not 0. Then it has to be shown at every place that calls the function.
`calls` lists them, by whatever name or callback the function is reached there:

```
$ node src/cli.ts calls tests/commands/calls/entry.ts
  `twice` under.ts:2:14
      entry.ts:6:16  called
      entry.ts:6:29  called by `Array.prototype.map`, as argument 1
      entry.ts:6:48  called by `Function.prototype.call`
```

What stands there as called, called by `new` or by `super`, gets the arguments that are written there. What the library or the language calls gets what these
hand over, there or from then on (a listener, a trap). "Code from outside may call it" is said where a function has gone where nobody
follows it, and of what makes a text or a number of an object. Where something is called of which nothing is known, that is said as well:
at any other place nothing is called but what is listed for it, and the library.

`--json` gives a list with one entry for each file that was asked for:

| | |
|---|---|
| `format` | `touchstone calls 1`, with another number when what a reader goes by has changed |
| `status` | `complete`, or `cannot tell`: then `functions` and `unknown` are `null`, and `fault` and `gaps` say why. An empty list says that there are none |
| `library` | whether `--library` was asked for |
| `files` | the modules of the program: `file`, seen from the first one's folder, and the `bytes` and the `sha256` of what stands on the disk |
| `functions` | of each its `name`; where it stands (`at`, without an `export` before it) and where its name does (`named`, the place by which `premises` calls it); whether code from `outside` may call it; and its `calls` |
| `calls`, `unknown` | the place (`at`), and `how` it is called there: by the expression itself (`call`, `new`, `super`, and `get` and `set` for accessors), or by the `library`. Then `by` is the function of the library's, `receiver` what that is a method of, and `arguments` as which of the arguments written there the function can stand, from 0; `by` and `receiver` are `null` where there is none or it is not known |
| a place | `file`, and its bytes in UTF-8 from `start`, the first in the file being 0, up to but not including `end`; `line` and `column` count from 1, as an editor does |

## For a compiler

A compiler that reads a field by its class's layout has to know that the object is an instance of that class. `check --json` says of every place whether it is: a type that
names a class of the program is asked for by that class, and another one with the same fields is none. There is one entry for each file that was asked for:

| | |
|---|---|
| `format` | `touchstone check 1`, with another number when what a reader goes by has changed |
| `status` | `cannot tell`: then the goals say nothing, and `fault` and `gaps` say why. With `provided: true` they say what is so as long as nothing in `gaps` happens, and their `verdict` is `provided` instead of `proved` |
| `unkept` | with `--library`, where the module takes something out of what it has from elsewhere (`from`) that whoever calls a library is asked to leave there: `cut`, `hole` or `lost` |
| `library`, `tested`, `classes`, `first` | whether `--library`, `--tested-casts`, `--classes` or `--first` was asked for (and `apart: true`, if it is one of several modules, each by itself): the answer holds as long as callers keep to their types, or of the program with its tests in it, or of classes alone, or as far as the first wrong value |
| `files` | the modules of the program: `file`, seen from the first one's folder, and the `bytes` and the `sha256` of what stands on the disk |
| `goals` | of each where it stands (`at`, up to `to`): line and column from 1, with the file in front where there are several; its `kind`, as `parameter`, `variable`, `this`, and `receiver` for the object of `name`; what it `asks` for; and the `verdict` |

## What a proof rests on

```
program ──> the values and where they go ──> what can stand at each place ──> the kernel ──> proved, or not
            src/lower.ts, src/library.ts     src/prove.ts                      kernel/
            read, and compared with Node     believed by nobody                proved in Lean
```

`proved_sound` in [`kernel/Touchstone/Sound.lean`](../kernel/Touchstone/Sound.lean) says: whatever may stand at a proved
place under the rules of [`kernel/Touchstone/Rules.lean`](../kernel/Touchstone/Rules.lean) is of the type that is asked for there
(`HasTy` in that file says what that is). The proof uses no `sorry` and no axiom but Lean's three usual ones.

Three things it does not cover: that those rules are JavaScript's, that the translation from the syntax tree says what the
program says, and that the type that is asked for is the one that TypeScript has there. All are tested against Node. `--observe` runs the program with the value of every expression recorded
and holds each against the answer, and runs it as Node itself translates it, which should do the same. Three things are
assumed: that no program puts one of seven texts (`__proto__`, `prototype` and `constructor` among them) together as it runs
and takes it for the name of a property, that none gets at the library's own symbols but by writing their names or in the traps of
a proxy, and that code which nobody here has read calls, reads and stores what it likes, but gives nothing another prototype and
changes nothing of the library's, and no class's prototype but one that the program hands it. See [DESIGN.md](../DESIGN.md), "What is trusted", for the whole list.

## What it does not do yet

It reads ES modules, those of the program as one text, and takes them as TypeScript translates them; `export =` and `import x = require("./m")` too,
where a module does nothing that depends on being required. JSX is the calls that it stands
for, where the program names the function (`jsxFactory`, `@jsx h`, or a `React` that is imported). Where other tools are
known to make something else of it, it has no rule: a power in an enum, a variable called `Infinity`, or a line without
its `;` that goes on when Node blanks out the types below it.

A program that uses something without a rule gets "cannot tell", and today that is one in seventeen: 57 of the 994 in the
conformance tests of [garnet](https://github.com/kazhiramatsu/garnet) ([which, and why](../DESIGN.md#the-programs-without-an-answer)). Without rules so far are JSX by `react/jsx-runtime`, `import()` of a module that the program or Node may have, a module's
namespace as a value, classes that extend something else than a class or a function of the text, an error, a `Date`, a collection, `String` or `EventEmitter`, what `bind` gives as the class above another, namespaces in blocks, the library's functions as tags, the library's symbols but for the
iterators', `toPrimitive`, `toStringTag`, `hasInstance`, `isConcatSpreadable`, `dispose` and `asyncDispose`, what an array is given under one of the
library's symbols or as its `constructor`, another prototype for an array, a function or a class, an array or one of the library's own things as the prototype of what is there already (`Object.prototype` has a rule), what a program stores on the library's
own things, on its classes or their prototypes, defines there or deletes from there under a name that the library looks for itself
or beside a module of Node's (`Array.prototype.map = f`; not `Array.prototype.x = 1`), or stores as a promise's own `constructor`, a class's
own `toString` that is deleted from a prototype with none above it, and an accessor that an object of
the library's gets, or a function under a name that is worked out.
[`tests/refused/forms.ts`](../tests/refused/forms.ts) has a line for each form.

What comes from outside is not followed: the answer of a server, what a module without a source here has, and all of Node but
what programs for its command line use most (`src/node.ts`). It may call what it has got hold of with anything else that it has,
and it is no instance of a class: where one is asked for, the goal is open. JavaScript beside the program, of which there are only
the types, or which a `require` loads, has got hold of all that the program's modules export, as it may import them. (That a package does not is taken for granted.)

Large programs are possible where their casts are taken for tests. A TypeScript compiler of 180,000 lines
([tsc-ts](https://github.com/vercel-labs/tsc-ts), with some sixty lines changed) has its answer in 39 seconds:
asked for its classes (`--classes`) nothing is open (125,907 goals), and 414 of its 2,885 casts to classes are left to be tested. With these tests written down every goal of it
is proved, it did the same as before with 750 of TypeScript's test programs, and it takes about 1% longer. As it stands, with casts that let
everything through, more comes together in it than there is room for. Asked for all its types (`--tested-casts`), and with further lines changed
([a fork](https://github.com/kazhiramatsu/tsc-ts/tree/touchstone): each field of its checker has a value before the constructor calls anything, and
`expectParent(node)` and a few others ask in one place what `node.parent!` took for granted in many), it has 197,879 goals:
187,018 proved, 59 in part, 8,396 never reached, 31 open, 618 at which JavaScript throws by itself, and 1,757 tested. Of its 10,757 functions 10,404 are
called only with what the types of their parameters say, 2 are not proved to be, and 351 are never called. The fork does the same as before with
some 12,400 of TypeScript's test programs.

[DESIGN.md](../DESIGN.md) has the slices in which this is to grow, and what was measured. The first user is to be garnet, a
compiler from TypeScript to C: where a class type is proved it can read a field by its layout and leave out the test.

## Tests

```
node tests/run.ts                        # the programs of tests/, each against Node as well, and the command itself
node tests/library.ts                    # every function of the library, with an object at every position (--functions: with a function)
node tests/forms.ts                      # every way to write a class type, at every kind of place: is one not asked?
node tests/properties.ts 100 1           # random programs: what must not change the answer, and does it not?
node tests/bundle.ts DIR|ENTRY...        # do several modules do the same as one text, and has it the same types?
node tests/apart.ts [NAME...]            # does a module by itself get the same answer beside the others as beside their declarations?
node tests/snippets/run.mjs flow 10      # a thousand random snippets (also: names, data, classes, mixed, anew, keys, narrow, asked, born, flags, called, linked, made, shown, worked, decorated, titled, handed, spaces, returned, based, yields, awaits, streams)
node tests/fuzz.ts 500 1                 # 500 random programs, through the kernel and Node: is an answer ever wrong?
node tests/proxied.ts 300 1              # the same question for random programs with proxies
node tests/fixtures.ts DIR...            # the same question for existing programs
node tests/lies.ts DIR...                # was a type wrong under Node at a place that nothing is said of?
python3 tests/mutants.py -j4             # do the tests see a fault in the translation or the report? (four at a time)
python3 kernel/tests/mutants.py -j4      # does the proof see a fault in the kernel?
npm run mutate                           # the same for every small change to the text (hours; .github/workflows/mutation.yml)
```

The first three take half a minute together. All but the last run on GitHub at every push.

A change to the checker begins with [CLAUDE.md](../CLAUDE.md): how a construct is added, and what has gone wrong here.
