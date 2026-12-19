# touchstone

A touchstone tells gold from what only looks like it. This one is for TypeScript's class types: for every place that a
program types with a class, it asks whether something that is no instance of the class can stand there at run time.

TypeScript lets that happen without a cast. An `A[]` is written through an alias typed `P[]`, an override takes a
narrower parameter, an overload promises what its implementation does not give; and a cast is believed whatever it says.

```ts
class P { id: number = 0; }
class A extends P { items: number[] = [1, 2]; name: string = "a"; }
class B extends P { pad: string = "pad"; items: number[] = [7]; }
function head(a: A): string {
  return a.items.length + ":" + String(a.name);
}
const ps: P[] = [new A(), new B()];
let out = "";
for (const p of ps) out += head(p as A) + ",";
```

```
$ node src/cli.ts check tests/open/wrong_downcast_to_parameter.ts
tests/open/wrong_downcast_to_parameter.ts: 8 goals, 4 proved, 4 open

  10:33  the cast `p as A` has to be A
      it can be B
        made 8:27, an element 10:1, `p` 10:12
      and so are open: the parameter `a` 5:15; the object of `.items` 6:10; the object of `.name` 6:40
```

With `if (p instanceof A)` in front of the call everything is proved. A test of a tag does as well: behind
`if (node.kind === Kind.Call)` the cast `node as Call` is proved when no other class's constructor stores that kind.

## What "proved" means

Types are only ever the question. The answer comes from what the program does: what it makes, where values go and what
it tests. A small kernel written in Lean checks the answer, and Lean has checked a proof about the kernel
(`proved_sound` in `kernel/Touchstone/Sound.lean`): whatever may stand at a proved place under the rules of
`kernel/Touchstone/Rules.lean` is an instance of the class, or undefined or null. A class in a function is a new class
at every call; which of the calls made the instance is not asked, as TypeScript's types do not ask it.

Asked are the places where a class type is declared or relied on: parameters and `this`, variables, fields, declared
results, casts, what a generic is given, and the object of every member access. A value that only passes through an
expression of the type on its way to a place with another (`const v: { a: string } = make()`) is not asked.

Two things that proof does not cover: that those rules are JavaScript's, and that the translation from the syntax tree
(`src/lower.ts`) says what the program says. Both are tested against Node: `--observe` runs the program with the value
of every expression recorded and compares. See [DESIGN.md](DESIGN.md), "What is trusted".

## Running it

Node 23.6 or later, and Lean 4 through [elan](https://github.com/leanprover/elan) to build the kernel once:

```
npm install
npm run kernel                           # builds kernel/.lake/build/bin/touchstone-kernel and checks the proof
node src/cli.ts check FILE...            # --observe compares with Node, --json for programs
node src/cli.ts info FILE:LINE:COL       # what can stand there
node src/cli.ts ir FILE                  # the program as the checker sees it
```

Exit status: 0 every goal proved, 1 a goal is open, 2 called wrongly, 3 cannot tell.

## What it does not do yet

It reads one file that imports nothing, as an ES module, and takes it as TypeScript translates it; where other tools are
known to differ (a power in an enum, a variable called `Infinity`) it has no rule. A program that uses something without
a rule gets "cannot tell" and the place, never a guess; today that is most programs (745 of garnet's 941 fixtures).
Without rules so far: accessors, static and private members, patterns, rest parameters and spread arguments, generators
and `async`, class expressions, `Map` and `Set`, and most of `Object`.

Some goals are reported though nothing is wrong. Functions are looked at once for all their callers (a constructor once
for every class), so a method that returns `this` to a class and to its subclass mixes the two. And only what a tag's
test lets through counts, not what it rules out: in the `else` of `if (node.kind === Kind.Name)` a Name may still stand,
since an object can be looked at before it has its kind.

## Tests

```
node tests/run.ts                        # the programs of tests/, each against Node as well
node tests/snippets/run.mjs flow 10      # a thousand random snippets (also: names, data, classes): is a value missing?
node tests/fuzz.ts 500 1                 # 500 random programs, through the kernel and Node: is an answer ever wrong?
node tests/fixtures.ts DIR...            # the same question for existing programs
python3 tests/mutants.py                 # do the tests see a fault in the translation?
python3 kernel/tests/mutants.py          # does the proof see a fault in the kernel?
```
