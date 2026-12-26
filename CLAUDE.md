# touchstone: working guide

Read `README.md` for what it is and `DESIGN.md` for the decisions and the slices. Code, comments, documents and commit
messages are in English.

## Adding a construct

1. **Rules**: what JavaScript does with it, in `kernel/Touchstone/Rules.lean` (and `Tables.lean` where it depends on the
   sort of a value). Ask first whether the instructions there are can say it: the array's methods are spelled in the IR
   itself, and `Map` is a class written in it (`src/library.ts`). A construct that needs no rule needs no proof. A class
   of the library's needs every method that Node's has, with `norule` for what has no translation: one that is missing
   would count as a call that throws.
2. **Kernel and proof**: `Kernel.lean`, `Sound.lean`, `Json.lean`; `npm run kernel`. No `sorry`, no new axiom.
3. **Prover**: the same in `src/prove.ts` and `src/tables.ts`. A mistake there is refused, never believed.
4. **Lowering**: `src/lower.ts`. `take` every node that is translated; `refuse` what is not. Each refusal needs a line
   in `tests/refused/forms.ts` or a program beside it: `tests/run.ts` fails for one that no program meets.
5. **Tests**: a program in `tests/rules/` with the goals that stay open on its first line, worked out by hand before the
   checker is asked (the goals that are proved in part on its last), and one in `tests/refused/` for a form that has to be refused; a program of several modules in
   `tests/joined/`; a line in `tests/forms.ts` for a new kind of place, or for a new way to name a class; a function of
   Node's with what it takes in `tests/library.ts`; the construct in a grammar of `tests/snippets/` and in that of
   `tests/fuzz.ts`; a fault in `tests/mutants.py` or `kernel/tests/mutants.py` if one can be thought of.

## What has gone wrong here

- **An empty set is an instance of everything.** A flow that is forgotten makes a goal proved, not open. Look at what a
  new case leaves out before looking at what it gives.
- **What is kept under one name and asked for under another is proved.** A field under a symbol was asked for by the name
  that TypeScript has for it, and `f[0] = x` on a function went nowhere. Whoever adds a store has to say where a read finds
  it (`tests/tables.ts` stores and reads back).
- **A type that cannot be asked for whole is asked for in part, and the report says so.** Whoever adds a case to `lowerType` in
  `src/lower.ts` has to say with `looseTy` what is left out. Asked for less without a word, or for `any` in its place, is a wrong "proved".
- **What a stranger may do with a library is found by going through what it can reach**, not by a list of forms: a method two
  objects down, a field that can be stored, a class that can be extended. Each that was left out was a wrong "proved" (`as_a_library_*` in
  `tests/rules/`).
- **A type crept in as evidence.** Anything asked of the checker in the lowering beyond "which declaration does this
  name mean" is suspect. `goalOf` and `typeOf` are for goals.
- **What was tested may be gone, or not be there yet**: assigned in the rest of the condition, by a closure, by a `new`
  that runs a field's initializer, by a `case` below the `default`, in the round before, by the same function called
  again, by the part of a pattern before (`[x, y = x] = [v]`), by the value that a pattern to its left takes apart
  (`holds`); read by a function that is declared below the test and called above it (`known`). Where the text stands is
  not when it runs.
- **TypeScript's symbols are not JavaScript's variables** where a name is declared twice, where a declaration leaves
  nothing at run time (`inProgram`), or where JavaScript does not look (`unseen`). What the binder reports is refused;
  what only the type checker would report (a method written twice) the lowering has to see itself.
- **An enum is an object that its statement fills in**, not a list of constants (`enumValues`).
- **The text is not yet the program.** TypeScript, Node without the types and Node's own translation can make three
  programs of one text (`src/translations.ts`, `namedOtherwise`). `--observe` says when they do not do the same. Of
  several modules they make another order too: TypeScript's translation leaves out an import of which nothing is used as
  a value, `import {}` among them, and Node runs the module there (`kept` and `otherwise` in `src/bundle.ts`).
- **Code runs without a call**: every conversion to a primitive is a line of `tests/rules/conversions.ts`, with an
  object of its own. A shared object would hide the one that is forgotten. Whatever iterates goes through `iterate`
  (`src/library.ts`), which calls what the program has for it. Since a read can run an accessor every read counts that the
  library makes of what it is given, also one whose value nobody wants: `done` of what an iterator gives, the `href` of
  what is printed, the `stack` of what nobody catches.
- **A table of what is refused lets the rest through.** Tables list what is allowed.
- **Two things that are one here are one to every question.** An iterator and what its `next()` gives had been one class,
  which saved a little: then `"next" in r` is true, and `r.constructor` the class and not `Object`. Whoever leaves a
  difference out has to go through `in`, `instanceof`, `constructor`, what can be stored on it, and what replaces a method.
- **A function is an object.** The library asks one for its `toString`, its `toJSON`, its `then`, its elements and its length like
  any other (`node tests/library.ts --functions`), a program puts there what it likes, and what `new` makes of one inherits
  from what stands under its `prototype`. What asks for `typeof x === "object"` alone has to say why no function is meant.
- **What the library does is in its source, not in its manual.** `console.log` iterates a `Set`, by the method that its
  class has; `process.binding("natives")` has Node's own text. Ask of each function what it reads beside what it is for,
  what it keeps of what it is given and where the program finds that again (`timer._timerArgs`), and which values it calls
  the program with that the program has made itself (a listener of `uncaughtException`).
- **A spread hands over any argument**: an entry that looks at its third argument gets it from `f(...xs)` too (`more`).
- **Nothing that a program names is evaluated here.** Looking up what stands under a path of Node's ran a getter of the
  program's name in the checker's own process: only paths that have an entry are looked up (`src/node.ts`).
- **A name that replaces another has to be asked for all that may catch it** (`src/bundle.ts`): inner variables, an enum's
  members, a `var` in a statement, globals, the module itself when it is its own import.
- **What has no type is asked for nothing.** The library's declarations that the checker loads have to have everything that
  is translated (`tests/parts.ts`).
- **Numbers of two kinds** (contexts and values) go through the same holders in `src/prove.ts`: what looks a number up has
  to know which it is.
- **What a function has seen stays as long as anything that was made in it.** The way from the joined text back to its modules
  was made inside `joined`, and so TypeScript's first program, its trees and its checker stayed until the end. What lives on is
  made outside (`places` in `src/bundle.ts`), and what one part alone needs is in the hands of that part (`read` in
  `src/check.ts`). `process.memoryUsage()` behind `letGo()` says what is left.
- **A place that nobody asks about is silent, not open**, and the comparison with Node does not see it. `tests/lies.ts`
  does. It says a second time what a type asks for and where: keep it apart from the lowering, or it agrees with it.
- **"Another place asks for the same" is a claim** about where the value goes. A field that asks itself was trusted with
  what is stored, and an accessor of a class below took it: the field never had it.
- **No answer must not look like one.** A crash, a refused program (`info`), a comparison that failed: each has to say
  so and has the exit status 3.
- **A variable is one call's.** Every place belongs to a function (`home`), and code sees the one of the call that made
  it. What runs without having been made where it is called (a constructor behind `super(...)`, a field's initializer, a
  method) was made where its class statement ran, and that may have been another call.
- **What holds only as long as nothing is stored is asked of the instructions** (`effect`), which say all that runs, and not of the
  text a second time. A new instruction may do anything until it is listed there.
- **What is written once for all may not take what holds where it is first needed.** The library's code is written where a
  program first names it, inside whatever branch that is; a `new` in it guarded by that branch's test was a wrong "proved"
  (`writing` clears the facts).
- **The IR has no time: what runs later is written as if it ran at once.** A generator's body is lowered at its call, so
  each point where other code runs while it waits (a `yield`, and a `next`, `return` or `throw` from outside) has to be a
  call of anybody in `effect`, or what was tested on one side is read as tested on the other.
- **What the kernel keeps open on purpose is open everywhere.** It reads any method as one that may be gone (the program
  may delete it), so asking whether a promise's `then` is a function let every promise be its own value. What only the
  program can have written is asked with `own`.
- **What survives the mutation run is a test that nobody wrote**, until it is shown to change nothing. Of the survivors of
  52298f3..802be6c a reader found thirty that make a wrong "proved" (`tests/rules/changed_out_of_sight.ts` and three more),
  of those of 47f2793..ff24d4e thirty more (`tests/rules/settled_in_odd_ways.ts` and four more), of those of
  ff24d4e..bcfd711 forty (`tests/rules/iterated_by_their_types.ts` and nine more), and on the way three wrong answers of
  the checker itself.
  Where the survivors stand close together, a test that makes programs at random and compares with Node sees more of them than
  a reader does ("Random programs held to Node" in DESIGN.md): extend one of those first, and ask `node tests/unseen.ts
  REPORTS PROGRAM[,PROGRAM...]` what it sees. A condition that no such program needs decides nothing: take it out.
- **A fault that a program shows can hide in a file of several.** To the checker a getter of one block runs wherever
  another block reads by a key that a variable holds, and the goal that the fault would prove is open for that; and where
  any object has an accessor under a name, nothing under that name is narrowed anywhere. Each test that is made of such a
  program is run against its fault before it goes in, and a narrowing is tested under a name of its own; a refusal in code
  that nothing calls is no gap, so a test of one calls it. `tests/mutants.py` asks `tests/run.ts`, `tests/forms.ts`, the
  grammars and the random programs, not `tests/library.ts`: a fault that only that sees is unseen. What is added to a file
  hides one too: a step that the fault left out was taken after all for the new lines' sake, and 6899ea2 was red. After a
  change of a test ask what it has seen before (`python3 tests/mutants.py --by refused/prototypes.ts`).
- **The library reads some of its own objects without asking them**: a promise's `constructor` as `for await` takes it. What
  the program gives such an object of its own (an accessor by `Object.defineProperty`) is not seen there, and has no rule.
- **The library may make a text that `maySpell` assumes no program makes**: `Object.getOwnPropertyNames` of a function has
  `prototype`, that of a class's prototype `constructor`, and a text of JSON whatever somebody wrote there. What makes texts out of
  something that the program does not write out counts among the names that are written (`unmade` in `src/lower.ts`).
- **A prototype has its class's members as its own**, where an instance has them from its class: what asks for an object's
  own properties (`own`, `values`, a descriptor's `get` and `set`) gives a prototype its class's methods and accessors, or
  what a descriptor of `C.prototype` gives is lost.
- **What the classes declare is not what a prototype has.** `super` had rules of its own for the first, and the lowering a
  shortcut that asked the text, so what a program stores on a prototype was found by `x.m()` and not by `super.m()`. What
  looks something up goes through the rules that everybody's lookup goes through.
- **A new sort of value is asked every question that the old ones are.** What runs the accessors of a class was "what is an
  instance of it", until the class's prototype was a value, which runs them too and is no instance (`runsAccessor`). Whoever
  adds a sort goes through every `["inst", ...]` and `["made", ...]` of the lowering and the library.
- **What a delete takes from a prototype lets the class above answer.** The kernel knows no order and takes no method away. A
  delete says that the prototype of the class above has been made this one's anew (`lossOf`), and what looks something up has
  to look there as well (`finds`).
- **The library's prototypes hold more than is written here** (`src/library.ts`, `texts` for an error's `name` and `message`): its
  own symbols among it, and members that a copy takes along. What lists or copies what an object has itself
  (`Object.getOwnPropertySymbols`, `Object.assign`, a spread, `%o`) has a rule only where all of it is written.
- **What every object inherits from is a value too.** `Object.getPrototypeOf({ })` gave it as something from outside, and what a
  program may do to data from outside (a delete, a store by a number, `push`) it did there to every object. Where the library
  hands over something of its own that others look into, it is `shared`.
- **What nobody has written out is not harmless for that.** Functions of the library's without a rule are taken for code that
  nobody has read, and some do more than such code is taken to do: `util.inherits`, all of `node:vm`. A name that is new in
  Node, or that no program here has used, has to be looked at for that (`UNLIKE`), and not only what is called by its name: a
  function gets to such code as a value, and to `f.call.call(g, o, x)` without a word in the text.
- **What goes out goes out by one way in a test.** Once anything has gone out it is called with all that has, and a class that got
  there twice hides the fault of either way. Each way of getting there gets a class of its own, and code from outside in a program
  hides what goes wrong without any (`outsideCalls`): that needs a program in which nobody else's code is there.
- **A line whose fault no program shows is not needless for that.** One in `runsTheirs` said that the traps of a proxy run though
  nothing of the program's has gone out. No program needed it, for they all had a proxy of an object of their own, and it went;
  a proxy of a `URL` was a wrong "proved" from then on. Before such a line goes, write the program that it was meant for.
- **What a thing has from the beginning stands in no certificate**: a class's `name` and `length` and its prototype's `constructor`
  are answers to a read (`readOf` in the tables). A rule that lists, copies or counts what a thing has itself finds
  nothing of them, and has to ask for them by their names.
- **What a class declares need not be what stands there**: a descriptor puts a value in an accessor's place, and makes a method
  one that is counted. A rule for "the member that the class has" says what holds once something was defined over it.
- **An oracle can take a prototype for an instance.** The recorder asked what a value inherits from before what it is, and
  named `Sub.prototype` an instance of `Base`; `tests/lies.ts` walked a value's chain from the value itself. Neither had met a
  prototype at a place before R2a.
- **A key that the library hands over may be one that the program writes out.** The symbols that
  `Object.getOwnPropertySymbols` lists are an object's own, an iterator's among them, and to the kernel a symbol names a
  numbered field: an iterator copied by its symbol went unseen, and the loop over the copy was "never reached". Where a
  program can come by such a symbol, a key that may be a symbol may be that one (`iteratorNames` in `src/lower.ts`).
- **A class's name is not there while the class is made.** Its static fields and blocks run before the name of a
  declaration stands for it, and before a `const` that is given the class expression has it: a test that names the class,
  in a function that they call, throws where the cast would not (`runs` in `src/write.ts`). `tests/held.ts` asks that the
  program with its tests written down ends as the one with its casts as tests does.
- **A test that something is no instance of a class lets nothing through where the class is never made**: what holds the
  class is empty, and the test asks it. `x.k |= y` left out the instances of the classes with an accessor `k` so, and lost
  the store of every object where such a class stood in a function that never ran. Leave out only what is made at the top of
  the module, which is always there (`inOne`); everywhere else write the read and the store.
- **How far things are told apart must not depend on types**, but for the way that says so: `tests/properties.ts` puts `any` in
  the place of every type. A budget that is counted in instructions does, if types add some.
- **The recorder can make the lowering's mistake**, and then the comparison agrees. A program that prints something else
  with its values recorded fails the tests (`changed`), and so does one that ends early (`ended`): what comes after the
  error was not compared. It reads nothing from the program's objects, under whatever name: that could run something.
- **All that the kernel asks of a number is whether it is at least n**, and NaN is never: the side of `x < n` or `x <= n`
  that comes out false holds NaN, which `x >= n` leaves out (`NAN`), and `x > n` is no `x >= n + 1` of a fraction. Saying
  less where the program's numbers are whole ones costs nothing in tsc-ts.
- **The library asks an object for its symbols where no name is written**: `replace` and `split` call what an object has
  under `Symbol.replace` and `Symbol.split`, which `Symbol("x").constructor.replace` names. Where something is stored under a
  name that nobody knows, those may be among it (`byItsSymbol`).
- **Node is what the answers are held to, and V8 is not the specification.** Given a rejected promise inside a `yield*`, an
  async generator's `return` hands the reason to the iterator's `next` in V8 and to its `throw` in the specification; the
  rules have to have both. Written from the specification alone that was a wrong "proved": try the corners under Node.
- **What a function of the library gives may have been there before**: `Promise.resolve(p)` gives p. The recorder named it
  as made where it came back, and its earlier holders then saw a promise that the certificate does not have there; it
  names now only what it has not seen.
- **Two texts that become one** in Lean (lone surrogates): everything that goes to the kernel goes through `spell`.
- **Taking code out is a change too.** What no test misses may still keep something from breaking: of what was cut in
  one go four things did (an assignment to a name without a declaration, `super` recorded as a value, what is read in
  `(x) = x.next`, a table that only `tests/properties.ts` used). Look for users in `tests/` too, read what is left, and
  run everything below before it goes out.
- **A test that fails anyway sees every fault.** `tests/mutants.py` runs the tests without one first.
- **Changing an expectation is a claim.** Before `node tests/run.ts --write`, read every line that changes.
- **A run that was kept is of the text that ran then.** `node_modules/.cache/touchstone` keeps what each program of `tests/`
  showed by the program's text and the recorders, not by the checker, so that a faulty checker reads the same runs: the
  program that `--write` makes of it is another text after a change of the writer or of what is tested. `tests/held.ts`
  runs that one again where its text is not the kept one; whatever else a change makes the checker write needs the same.
- **What a program catches and prints as a boolean is no difference to the tests.** A test that a cast throws a TypeError
  and not a ReferenceError passed on the faulty writer while the program caught the error and printed `e instanceof
  TypeError`: the certificate has a boolean there either way. Let the error end the program: how it ends is compared.
- **A refusal in the kernel's tables refuses the lowering as well.** When `definesOn` refused the library's classes, the
  lowering's own `define` of their statics went with it, and every program with an `Error` or a `Promise` had no rule: what
  the library writes itself has an instruction of its own (`preset`).
- **Before refusing what a program gives the library's objects, look at what the model reads already.** `settle` calls a
  promise's own `then` (`callm`), iteration an iterator's own `next`: refusing every name of a member took those programs
  away. Make the model call what the specification calls (`catch` and `finally` invoke `then`), and refuse only what it does
  not follow (a promise's own `constructor`).
- **Two calls for the two cases of a value each need their case.** `finally` called `then` for an `onFinally` that is a
  function and for one that is none, from the same receiver, and the second hid every fault of the first: filter the
  receiver by the case (`there`).
- **A question about a real object shares it with every other question.** `tests/tables.ts` reads and stores on one
  `A.prototype` for all of them: once a prototype took stores, what one question stored the next one read. Put back what a
  question changes there (a class's and a prototype's are deleted or restored).
- **A step that waits for something to appear waits in `lacking`.** A second set for the steps that wait for a prototype to be
  given something cost tsc-ts 4% of its time, an insertion at every read of every instance; the steps that wait for an
  accessor are the same steps.
- **A goal that undefined opens hides every other fault there**: `const x: A = h.p` with an `h.p` that may be undefined is open whether or
  not a B comes too. A test of what else comes says `A | undefined`. (Some thirty faults were seen by nothing once types were asked whole.)
- **To show that something does not go out takes an object of no class**: `const x: any = { p: 1 }; ...; const a: A | undefined =
  x.q;`. Once x is out there something from outside stands under each of its names, and the goal is open. An instance of a class shows
  nothing, for it goes out with whatever holds it, and what comes from outside passes `instanceof` as well.
- **A handler hears what the program never writes.** The library asks a proxy for its symbols, and a trap that stores under the key
  it was told (`o[k] = f`) has made of `o` something that `instanceof` asks. Whoever takes for granted that a name has to be
  written has to ask who else says it.
- **What the kernel does for each two things of a set it has to do for the set.** Of a program of 55 lines the prover had its answer in
  two seconds, and the kernel took a minute to check it: it looked at every pair of what had gone out, for every name. After a change that
  puts more into sets measure the kernel by itself.
- **A fault that replaces part of a line breaks when the line grows.** A faulty kernel that does not build says nothing, and
  the hosted run fails on it. After a change of the kernel run all of its faults (`python3 kernel/tests/mutants.py -j4`,
  ten minutes), not only those of the change.

## A second reader

Whoever wrote a change to the lowering, the library or the rules does not see what it leaves out.
`tests/review/questions.py` writes one question for each part as it stands, for a reader who has nothing but the text;
`tests/review/judge.ts` runs the programs of the answers. A new part gets a question of its own there.

## Before a commit

A minute on one's own machine: `npx tsc -p .`, `node tests/run.ts`, `node tests/library.ts`, `node tests/forms.ts`, and after a
change to the kernel `npm run kernel`. After a change to the lowering, the library or the rules also `node tests/fixtures.ts`
over garnet's programs ("wrong" and FAULT stay at 0), and the faults in `tests/mutants.py` that the change is about, by their
names, with those that a changed test has seen (`--by`). The hosted run takes garnet's main, which may have programs that
`~/dev/garnet`'s checkout, on another branch, has not: take them from there (`git -C ~/dev/garnet fetch origin main` and
`git -C ~/dev/garnet archive origin/main tests/conformance/exhaustive | tar x -C DIR`), as 4ca5e97 was red on one of them.
The tests share their work among processes (`tests/share.ts`), and what a program has shown under Node is kept as long as it
would be recorded in the same way (`tests/kept.ts`). So are the kernel's answers, by the kernel and all that it was sent.

Everything else runs on GitHub at every push, side by side (`.github/workflows/checks.yml`, about a quarter of an hour), with a
new seed for what is random. Push, go on with something else, and read it later: `gh run list --workflow checks.yml`, `gh run
view ID --log-failed`. What is red there is mended before anything else is pushed.

Before a version is called done, by hand: `gh workflow run mutation.yml -f since=COMMIT`, with the commit that was last looked
at in this way. `npx mutator --since COMMIT` does the same on one machine, for hours. A change to the text that no test notices
either needs a test, or the code can go, or it is written down with its reason (`npx mutator accept KEY... --reason "..."`).
