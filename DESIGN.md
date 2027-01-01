# Design

For whoever works on touchstone. What is asked, what was decided and why, what is trusted, and what comes next.

## The question

For every place that has a type (a parameter, a method's `this`, a variable, a field, a result, a cast, the object of a member
access, what comes of a call): can anything that is not of the type stand there at run time?

- **proved**: no.
- **in part**: no value stands there that is not what was asked for, but the type says more than was asked ("Whole types" below).
- **open**: yes, as far as the program shows: what it can be, the way it first came, and what else it opens on that way.
  (It may get there by another one too, and then that stays open when the first is mended.)
- **unreached**: the function never runs.
- **cannot tell**: the program uses something there is no rule for.

It began with classes, for which undefined and null were let through (`--classes` still asks so), because garnet, the
compiler this grew out of, reads an object through its class's layout, where a wrong answer is another object's memory and not
a wrong value.

## Decisions, and why

**Types are goals, never evidence.** A value's possible classes come from what the program makes, where values go and
what it tests. An annotation, a cast, a type guard's signature or an overload's result say only what is to be shown.
Every fault of garnet's facts about classes came from believing one of them. One use of a type as evidence got into the
lowering all the same (`F.Call` was taken for an enum's constant because `F` was typed so), and it made a wrong
"proved". Where the search spends its room they may say: a function with a type parameter has its calls told apart where
those of others are not. A type that lies there costs an answer and never makes a wrong one.

**An IR of its own, made from the syntax tree.** garnet's IR does not serve: a cast leaves no trace in it, its
instructions have no positions, and its operations are about speed. The price is a second translation that has to be
right. The IR is also where another front end can come in later: two lowerings can be compared by what they write.

**No control flow in the IR.** A program is a list of value flows for each function, and what a branch tested is an
`assume`, a copy that happens only where the test came out so. Any instruction may run at any time, so loops and
exceptions need no rules. What this gives up is order. A variable assigned twice holds both values everywhere, except
that the lowering reads a tested variable as tested up to where it is next assigned (`holds` in `src/lower.ts`).

**The search is not trusted, its result is checked.** `src/prove.ts` goes on until nothing is added and hands over a
certificate: every place, property and array with all it can hold. The kernel goes over the program once and asks of
each instruction whether the certificate allows it. Three analyses in garnet kept what they had when their rounds ran
out; such a certificate is refused here.

**Calls are told apart by the certificate, not by the rules.** To the rules every call is a run of its own, without end.
A certificate has finitely many contexts and says which of them a call enters; the kernel asks only that it keeps to
that. So how far calls are told apart is the search's affair: it can be changed without a word of proof, and a bad
choice costs an answer and never makes a wrong one. ("Calls told apart" below has how it is done.)

**The rules are written, and the kernel proved, in Lean 4.** `Rules.lean` is what a person has to agree with: one rule
for each thing a program can do with a value. `Sound.lean` proves that a certificate the kernel accepts holds everything
the rules allow and that nothing without a rule can happen. `kernel/tests/mutants.py` puts 431 faults into the kernel,
four of them made by hand in the prototype: none can be proved. A Lean proof for each program instead would be a term as
large as the program; one theorem about the kernel covers them all.

**What has no rule is refused.** The tables in `Tables.lean` are total, so a case nobody thought of is one somebody
wrote `unknown` for. In the lowering every node that is translated is taken, and what is left untaken at the end is
refused: a modifier or a token nobody thought of stops the program instead of passing as if it were not there.

**Something from outside is code that nobody here has read, and what that may do is written down.** Whatever goes out to it,
as an argument, as a `this` or as what is stored in one of its things, stands at one place of the program from then on, and
whatever comes from there may be any of that. What such code does with it is no rule of the kernel: the lowering writes it
out in instructions, as it does with a function of the program's (`fromOutside` in `src/lower.ts`). What it is taken to leave
alone is among the things that are assumed, below. Only the library's own things, which there is once for all of a program
(`Object.prototype`, `Math`, `Object` itself), are another sort of value (`shared`): to call one or to store there has no rule,
for `Object.defineProperty` is among them, and `Function`, which makes code of a text.

**An instance of a class is one that its `class` statement has made, at whichever call.** A class in a function is a new
class at every call, with the same fields and the same text. TypeScript's types do not tell the calls apart, so to ask
for the one of this call would report what no type has promised and nobody can mend. What follows: for a class in a
function "proved" says nothing about `instanceof`, which can still come out false, and whoever takes the proofs must not
leave such a test out because of one.

**Lean 4 and not AnTT.** AnTT is a Rust library, but by its own documents an unmaintained research preview, untested on
macOS, where it has neither its cache nor its proved kernel. The proof is made once, on a developer's machine. Taken
from AnTT is what a user sees: a goal with what stands against it, and an exit status of its own for "cannot tell".

## What is trusted

| | by what |
|---|---|
| the kernel follows the rules | proved; trusted are Lean's kernel and compiler, the C compiler, and three axioms every Lean proof may use (`propext`, `Classical.choice`, `Quot.sound`) |
| the kernel reads the program it was sent | `TOUCHSTONE_ECHO=1` compares the two, in the tests always |
| the rules are JavaScript's | read by people, compared with Node |
| the lowering, what the functions of the library and of Node do (`src/library.ts`, `src/node.ts`) | read by people, compared with Node |
| that the one text of several modules is the program (`src/bundle.ts`), and the call that an element of JSX stands for (`src/jsx.ts`) | `tests/bundle.ts` compares what both do and the type of every expression; `--observe` runs the modules too |
| that a proxy asks its traps what the language says, and in every place where one is not followed is said to have no rule (`src/proxies.ts`) | `tests/proxied.ts` compares random programs with Node, and `tests/rules/followed_*` say what each trap is told |
| that every place is asked about, for what its type says (`lowerType` in `src/lower.ts` makes the type that is asked for) | written a second time (`tests/lies.ts`), and the two compared under Node |
| what a name refers to | TypeScript's checker |
| that Node runs what TypeScript translates | the two texts are compared (`src/translations.ts`) where Node blanks the types out; its own translation of enums and parameter properties is only run beside the other |
| the way from the kernel's answer to the report (`src/check.ts`, `src/report.ts`, `src/frame.ts`, `src/cli.ts`) | its tests: an open goal that is lost there is a wrong answer too |
| the prover, the way shown for an open goal | nothing depends on them |

**Three things are assumed, and nothing tests them.** The first: no program makes one of seven texts as it runs and takes it for
the name of a property, `__proto__`, `prototype`, `constructor`, and `__defineGetter__`, `__defineSetter__`, `__lookupGetter__`
and `__lookupSetter__` (`maySpell` in `Tables.lean`). Without that every `o[k] = v` with a text for `k` could change what
another object has, and every `o[k]` could be one of the library's own things: no program that has one could be answered.
What the program writes out is no such text, wherever it goes. Where it makes a new text of `"__proto__"` or of one of the four
(`String(k)`, `k.trim()`, a `toString` that gives it) and asks for a name that it has worked out, there is no rule (`spelledAnew` in
`src/check.ts`). `"prototype"` and `"constructor"` are words of many a message: a new text made of those is taken for none of the seven,
and so is a part of a longer text (`"a,__proto__".split(",")[1]`). Nor are the names of a thing: where the program asks for all of them
(`getOwnPropertyNames`, `getOwnPropertyDescriptors`, `ownKeys`) or reads a text of JSON that it does not write out, whatever
lists names lists `prototype` and `constructor` too, if they stand there (`unmade` in `src/lower.ts`). A text that comes from
anywhere else, out of a file or `process.argv`, is taken to be none of the seven.

The second: no program gets at the symbols by which the library asks an object what it does but by writing their names, or as
the trap of a proxy, which is told them: that is followed ("Code that nobody has read, as built"). `Symbol("x").constructor[k]`
with a `k` that was put together as it ran would be another way, and so would code from outside that hands over one that the
program does not write. Written out, all but the six that are names here (`SYMBOLS` in `src/ir.ts`) are refused, and so is
`Symbol` as a value, but for those that are words of their own (`replace`, `split`, `match`, `matchAll`, `search`):
`Symbol("x").constructor.replace` is that symbol. A function of the library that asks an object for one of those calls what the
object has under a name that nobody knows (`byItsSymbol`), or has no rule for an object of the program. A text like
`"hasInstance"` is followed, and has no rule where something from outside is asked for it: a compiler for JavaScript has such
texts, and means no harm. Node has symbols of its own (`inspect.custom`), which come to a program as any other thing of a
module's does. Of those nothing is assumed: any symbol may be one.

The third: code that nobody here has read does with what it gets hold of what `fromOutside` writes down, and no more. Such code
is what a module without a source here has, what `new Function` makes, and every function of the library's that has no rule of
its own. It reads and stores under any name, calls and makes whatever can be called, throws and catches, and does so at any
time. But it gives nothing another prototype, and changes nothing of the library's, and no class's prototype in a program that
never gets hold of one itself. In one that does (`stub(A.prototype, "m", f)`) it adds and replaces there under any name, and
takes nothing away. It puts
nothing on the program's things under one of the library's symbols (nor has a class of its own below one of the program's
anything there), and gives an array no accessor, and nothing under a name that every array has (`xs.map = f`). It hands the
program none of the seven texts and none of the library's own things, and neither does a proxy that it has made. A text that it
runs has none of the program's names in it, and it imports nothing of the program's, but where it is JavaScript beside the program. Of
that somebody reads only the types: it has got hold of all that the program's modules export (`besides` in `src/bundle.ts`), for an
`import { take } from "./entry.ts"` in there is as good as one in the program, and until 2026-12-29 such a program was wrongly proved.
The same goes for what is loaded by a `require` that is not the program's own (`requires`).
A package may not do so, which is taken for granted. The functions of the library's that do
more have no rule, or only where the program calls them by their names (`UNLIKE` in `src/library.ts`: `eval`,
`Object.setPrototypeOf`, `util.inherits`, all of `node:vm` and `node:module`, and a few more). Proxies that record what is done
to them, given to 1,758 of Node's functions, showed which others belong there. Where the program lets one that has a rule get
there, that is called with all that is there (`DOING_MORE`).

The comparison with Node (`src/observe.ts`) runs the program with the value of every expression, parameter and `this`
recorded by what made it, and looks for each in the certificate. The program also runs as it is and has to print the
same. The recorder once lost the `this` of `o["m"]()` just as the lowering did, and nothing showed.

It cannot see a place that nobody asks about. `tests/lies.ts` can: it knows nothing of the lowering, looks at every
value whose type TypeScript's checker takes for a class, and wants an open goal for each that is no instance. Its first
run, over 33 ways to write such a type at 51 kinds of places (`tests/forms.ts`), found that nobody asked for the
arguments of `xs.push(v)`, of an overload's signature or of a function's type. But it looks only where somebody has
thought of looking: a reader who worked at the same time named those three, and five more kinds of places.

Three more tests do not wait for a run to take the right path. The tables are held to Node for every sort of value and
every name that a library object has (`tests/tables.ts`), the library's functions with an object at every position
(`tests/library.ts`). And `tests/properties.ts` holds the checker to itself on random programs: with `any` for every
type each expression has the same values, more program after it takes none away, writing the same thing in another way
changes nothing, and from a certificate that the kernel accepts no value can be taken.

The faults in `tests/mutants.py` are ones that somebody thought of. `npm run mutate` makes every small change to the
text instead (`@mizchi/mutator`) and asks for each whether a test fails. Its runner is Vitest, so
`tests/asked.ts` asks there what `tests/run.ts` asks here (`tests/held.ts` has both); what a program shows under
Node is kept in a file, by places in its text: thousands of changed checkers cannot each run every program again.

In the first run (2026-12-20) 598 of 2,049 changes went unnoticed. None of them showed a wrong answer, but most a test
that was missing: nothing held the report word for word, no test assigned a tested variable by `^=`, or took an object
out of an array inside its own class. Others showed a condition that decided nothing, and it is gone: special cases
for `super`, for writing to an enum, for what the `default` of a `switch` rules out. One was a limit: a type nested
more than twenty deep was asked for nothing, without a word. 26 are left that no answer can show, and
`mutator.accepted.json` has their reasons. mutator counts a run that is out of time as a fault that a test has seen: in the
run of 2026-12-24 1,764 of some 2,150 were, and it was green all the same. The version then in use (0.5.9) took the loading of
the test file for a part of the time that a run may take, and after each run that was late it loaded everything anew. 0.5.14
does not, and `tests/ran.ts` fails a run of which more than a quarter is late. In the run of 2026-12-26 no fault was tried:
one of the tests failed without any, which each of the twenty machines found out after some fifty minutes. The checks at every
push now run the tests under Vitest too, and they stand in four files (`tests/checker.*.test.ts`), which run side by side.
To start the kernel took nearly half of a test's time, and a fault leaves most of what it is sent as it was: its answers are
kept as well (`tests/kept.ts`), but where the checks at every push ask the tests themselves.
`tests/parts.ts` tests what no program brings out: a kernel that answers otherwise, a place that the lowering forgets to
write.

A run shows what happens in it and no more. After 941 fixtures and 1,900 random programs had passed, reading the
lowering and the rules line by line brought up some fifty ways to a wrong "proved" or to a place that nobody asks about.
The author found about a third of them, readers who had not written it the rest. Two rounds went over versions that
their author thought finished: the first found fifteen, ten of them by more than one reader on their own, the second
seventeen more, three of them twice, and then six when one of its readers went on. The reader of the change that tells
calls apart found nothing wrong in it, and five more kinds of places that nobody asked about.

- What was tested was read as tested although it had been assigned: in the condition itself, by a field's initializer,
  by a `case` that stands below the `default` it is asked before, by the same function called again in between; or it
  was read by a function declared below the test and called above it. Where the text stands is not when it runs.
- Names that TypeScript and JavaScript take differently: a member or a parameter declared twice, `var e` under
  `catch (e)`, a signature that no body follows, a type's name, an enum's type on another object, `const Infinity`.
- Enums, which are no constants but objects that a statement fills in: read before it has run, declared in parts, stored
  under a number that is another member's name, computed differently by different tools.
- Values that went nowhere: the `this` of `o["m"]()`, a later parameter used by a function in a default value, a field
  that is there and undefined before its value comes.
- Code that runs without a call: `xs.length = object`, what a comparator gives back, `%j`, an enum's statement, a
  method's decorator, an exported `then`.
- Places that nobody asked about, so that nothing was open: `this` with a type of its own or behind a type guard, two
  classes at once (`A & B`), a cast that is called or assigned to, `satisfies`, an argument (the object before the dot
  too) whose signature is not the function's own, a field that a class has from an interface or a generic base class,
  what is stored under a class's index signature or under a name that a type adds to a class, a function that only the
  type of its place declares (that of a variable, an index signature, a union), a class that is only declared itself
  (`declare class`), an interface that extends a class, a type that has to be worked out first (`T & object`, or `A | T`
  where T can only be undefined), what stands behind the open part of a tuple, and the second of two declarations.
- The way from `x.constructor` to `Object.defineProperty`, `xs["0"]()`, and a method called `constructor`, which no
  class below sees: these were holes in the rules. The proof holds whatever the rules say.
- Another program than the one that was read: Node blanks types out, and the line above them goes on below them; its own
  translation of an enum or a parameter property takes some inner names for outer ones, in the case of a `switch` an
  enum's too; TypeScript forgets the `let` of an enum in some constructors; what a `declare global` declares is Node's and
  not the program's; Node runs a module where an import of it takes only types, and TypeScript's translation does not.
- What the library and Node do beside what they are for: the first line of a stack is made when the stack is first read, from
  the name that the error has then, a timer keeps what its function is to be given, a listener of `uncaughtException` gets
  what the program has thrown, and the options of an error may be a class.
- The one text of several modules: a name that an enum's member or a `var` in a loop catches there, a line that goes on where
  an `export` has been taken out, the `this` of a function that is called as a namespace's.
- Answers that were lost on the way to the reader: two goals that each passed the other's wrong value were counted as
  open and never shown, the exit status of a crash was that of an open goal, and `info` listed what it had for a program
  that had been refused.

The random programs had been weaker than they looked: 7 of 10 ended at their first error, and nobody had looked; and
with few classes a value that is missing is hidden by another of its class. They run to their ends now, a test that ends
early fails, and the snippets that one of the readers wrote (`tests/snippets/`) give every object a class of its own.
What follows from all this: a change to the lowering or the rules is read by someone who did not write it, better by two
who do not know of each other.

## What garnet will do with it

(Tried on 2026-12-30: garnet's exporter reads `check --json`, holds the digests of `files` against what it compiles, and believes the class of a parameter and of the object of a
resolved call only where the goal there is proved. Then all nine programs under its `tests/open_cases/typed_receivers/` print what V8 prints, of which four did not before. The rest of this
section is from before that.)

Facts for each place, by its position in the source. A proved parameter or `this` is read by its layout without a test;
one that is not proved is tested and falls back to the property's name. That closes garnet's open cases (`tests/open`
here) and costs nothing where the proof holds. Or it tests the casts that are listed under `--tested-casts` ("Casts that are
tests" below), with a TypeError where JavaScript goes on, and believes all else.

Speed is no reason for it. With every test of a receiver left out garnet runs 0 to 3% fewer instructions on five real programs (measured on
2026-12-28), so the proofs could give no more than that. What is left is that its answers are right. Of the nine programs under garnet's
`tests/open_cases/typed_receivers/`, whose answers are wrong because a value is not of its type, `touchstone premises` names the call that
breaks the type in eight. In the ninth no call hands over anything wrong: a `B` comes out of an array that one variable holds as `A[]` and another
as `P[]`, and `show()` is called on it. That `check` says, of the variable and of the receiver. A compiler that takes the method by the
receiver's type needs those goals too, and not only those of the arguments.

## Measured

| | |
|---|---|
| (what follows was measured for classes alone, before whole types were asked for) | |
| garnet's 14 open programs | all reported, at the places where the wrong value arrives; mended, all proved |
| garnet's conformance fixtures, 994 programs | 914 answered and compared, none wrongly (6,276 goals, 5,533 proved or never reached; 4,980,000 values seen); 57 "cannot tell"; 23 do not run by themselves or not within 20 seconds (more or fewer with the machine). 90 of the 914 have open goals |
| random programs that run to their ends | 5,900, of which 3,900 answered, none wrongly |
| random snippets, each object of its own class, in functions, methods, constructors, fields and other places | 45,000 with 770,000 values seen, none missing; then 18,000 with 290,000 for the numbers of bits (`flags` among them), 1,900 with 19,000 for generators (`yields`), 1,800 with 17,000 for promises (`awaits`), 7,200 with 50,000 for async generators and `for await` (`streams`), 2,600 with 41,000 for functions called with a `this` that is given to them (`called`), 5,500 with 31,000 for objects given another prototype (`linked`), 2,100 with 9,000 for what functions make (`made`), 5,000 with 1,300 for what is printed (`shown`, of which Node asks for little), and 2,700 with 17,000 for names that are worked out (`worked`) |
| TypeScript's own test programs, with calls added | 5,500 compared, 1,038,000 values seen, none missing |
| random programs held to themselves (`tests/properties.ts`) | 1,600, and 26,000 of the IR: nothing changes the answer that must not |
| random programs of several modules whose names meet | 1,200, none of which does something else as one text |
| values that their types do not have: 34 ways to write the type, 181 kinds of places | 7,101, all reported |
| the tables, every sort of value and every name | 350,000 questions to Node, nothing left out |
| the functions of the library and of Node and the methods of their classes, an object at every position | 695 programs, 344,000 values seen, none missing; with a function at every position 683 programs and 564,000 values |
| the kernel | 1,114 lines, its rules, tables and the form of programs 1,834, the proof 4,734 |
| tsc-ts, 180,000 lines in its modules, with sixty of them changed and its casts as tests | 91,055 goals: none open, 2,244 never reached, 422 casts to be tested (of 2,885 to classes; before the numbers of bits it was 583). 30 seconds, of which the kernel has 5, and 1.8 GB |
| the same with those tests written into it (`--write`), asked without an option | 89,730 goals, all proved or never reached, in 48 seconds (32 of the tests in the form for a cast that may run before its class is made). Under Node it gives the same as before for 750 of TypeScript's test programs with three sets of options each, so none of the casts is a lie there; with 10 MB to check it takes 1% more instructions |
| the same with casts that let everything through | no room for all that comes together: "cannot tell" after 60 seconds, with 2.2 GB |

### The programs without an answer

After the last changes 57 of garnet's 994 programs are "cannot tell" (2026-12-24). A program stands where its first reason is; most have several.

| What they do | Why there is no rule | Programs |
|---|---|---|
| A class below one of the library's that has no rule (`Array`, `Promise`, buffers, `Symbol`), and `Symbol.species` as a value | The library makes further objects with the class that the species names, and calls its constructor. Every method that does so would need a rule of its own. | `arrays/length_store_and_copies`, `stdlib/array_species`, `stdlib/console_inspect`, `stdlib/resizable_buffers`, `stdlib/bigint_typed_arrays`, `stdlib/iterator_helpers`, `classes/dynamic_builtin_bases`, `classes/dynamic_classes`, `classes/super_chain`, `classes/super_computed_and_new_values`, `classes/builtin_subclass_override`, `stdlib/typed_array_subclass_length` |
| A promise's own `constructor`, or a promise with another prototype | `then` asks it for the species as well. | `node/util`, `classes/private_check_receivers`, `stdlib/promise_protocol`, `async/for_await_sync_abrupt_constructor` |
| Something is stored in place of what the library itself looks for (`Map.prototype.set = f`, `Array.prototype[1] = v`, `globalThis.Array = x`, a string method put on a function of the library's) | What the library's other functions do changes with it, and the rules say what those do. | `arrays/prototype_elements`, `arrays/known_array_locals`, `stdlib/copy_fast_paths`, `stdlib/builtin_edges`, `stdlib/builtin_edges3`, `stdlib/builtin_edges4`, `stdlib/global_this_edges`, `coercion/primitive_and_builtin_values`, `iteration/array_iterator_replaced`, `classes/known_callee_guards`, `proxy/typed_collection_receiver`, `node/buffer_elements_by_number` |
| An accessor of an object of the library's, or what it inherits is replaced | The same, for an object that the library has made. | `classes/method_site_cache_dyn`, `maps_sets/copy_entries`, `stdlib/typed_array_reflection` |
| Another prototype for an array or a primitive's wrapper, or one that is an array; an array's own `[Symbol.iterator]` where the program goes through it | An array's methods and elements are found by its kind, not by what it inherits from. | `objects/object_create_prototype_argument`, `objects/primitive_wrapper_chain`, `objects/absent_reads_polymorphic`, `objects/absent_site_records`, `iteration/iterator_close_protocol`, `iteration/array_own_iterator` |
| Another prototype for a class, or its `prototype` as a property that is defined | Where `super` and `new` find what they need is fixed by the text. | `classes/static_super_relinked`, `classes/static_super_assign`, `classes/static_prototype_key` |
| A property called `__proto__` | A place of that name and the prototype would have to be told apart wherever a name is worked out. | `objects/literal_proto_keys`, `objects/proto_literal_member` |
| The `prototype` of a generator function or of a function without one | What a generator gives inherits from it. That needs new rules in the kernel and their proofs. | `functions/generator_function_objects`, `functions/prototype_not_an_object`, `classes/extends_proxy_non_constructor` |
| A function or an object of the library's that has no rule is called, made or handed over as a value (`Symbol`, `Symbol.prototype.constructor`, a proxy of a prototype) | Each needs its own rule. | `coercion/symbol_prototype`, `symbol/symbol_read_as_property_bag`, `regexp/regexp_protocol`, `iteration/iterator_objects_state`, `arrays/generic_receivers`, `stdlib/builtin_edges2`, `classes/static_constructor_method`, `classes/proxy_construct_new_target`, `proxy/proxy_enumeration_traps`, `node/process_os` |
| Tools that make JavaScript of TypeScript differ in what it means | The answer would hold for one of them only. | `objects/namespace_live_members` |
| Not TypeScript's syntax | This one stays so. | `classes/super_read` |

Before anything was built, estimates over tsc-ts (247,000 lines) and five projects: 99.4% of tsc-ts's flows into typed
positions are sound as they stand, 89 to 97% of the others'. Of its 1,978 casts that narrow to a class, tags settle
1,247 when 13 classes hold theirs to what their constructors mean (a check in each), 60 otherwise. The other projects
have 35 (hono), 12 (yaml), 6 (vue), 2 (rxjs) and 0 (zod) casts to look at.

How many goals are reported open in a large program though nothing is wrong was the largest risk of not believing any type.
In tsc-ts it is none, where its casts are tests: of 203 places in which a wrong value stood first the last was gone when the
checker followed tests better and fifty lines said what they had only meant.

## Slices

1. **The smallest whole.** Done (2026-12-19): one file, the language without most of its classes' features.
2. **Calls told apart.** Done (2026-12-20), but for the goals of one call: what `T` stands for in `f<A>()`. The places
   inside of a generic are asked today only for its constraint, and garnet compiles a generic once for each type that it
   is used with.
3. **The language**, in the order of what tsc-ts uses. Done (2026-12-20): iteration, `Map` and `Set`, patterns; all that a
   class can have; rest and spread; arrays of numbers, errors, `Object`'s functions, names made at run time, what programs
   for the command line use of Node, several modules; generators, promises and async functions, async generators and
   `for await` (2026-12-21). To come: methods with computed names, and what looks behind an object (below,
   "Reflection"). What to mind:
   - A Proxy of an A passes `instanceof A` and has none of an A's layout. It is a value of its own sort, which every
     such test lets through and no class type accepts: the most dangerous thing to take for an instance in garnet.
4. **A large program**: tags as ranges and bits (`flags & F`), what a tag's test rules out, type guards by their bodies,
   casts that are tests; tsc-ts whole; numbers of bits and the functions that choose by them. Done (2026-12-21) but for the last
   422 casts, which are tested. 60 of them ask for a type's class where that comes out of a table (`sideOf`), 43 for an element of
   a list of nodes, which all lists have together, 23 for a parent; the others for what another variable's test says
   (`t1.flags === t2.flags`), what a request from outside says, or what only the program's author knows.
5. **garnet takes the facts.**
6. **The next questions**: undefined and whole types. Done (2026-12-24), including initial tuple/array lengths and
   bounds-checked indexing ("Whole types" below). To come: relational array invariants, frozen objects.

## Calls told apart

A function used to be looked at once for all its callers: `tag() { return this; }`, called for a Builder and for a Sub,
gave both to both, and a constructor had to be written out once for every class that runs it, or every class would have
had every tag.

- **The rules have activations.** An activation is named by how it came to be: it is the module's own run, or "what
  instruction n of activation a calls: function f, which was made in activation e, with v for `this`". A value stands at
  a place of an activation. A closure knows the activation that made it, and a place of a function around it is found by
  going out from there. For that the program says of each place whose it is (`home`): the lowering is trusted with it,
  the comparison with Node sees a value that is missing because of it, and `src/check.ts` refuses a program in which
  code uses a place of a function that is not around it.
- **A function that a class statement makes belongs to a call that has evaluated the statement**: to any of them, for
  nothing here tells the evaluations of a class apart. That holds for the constructor that `super(...)` runs too, which
  is made where the class above was evaluated and not where the one below was. The first version had that wrong, and a
  class taken from one call into another made a wrong "proved" (`tests/rules/constructor_of_another_call.ts`).
- **Objects get their names from the certificate**, by the instruction and the context that make them, and so do
  instances: a `Box` filled with an A and one filled with a B have a field each.
- **The proof is an induction over the rules, as before.** The name of an activation has everything in it that the
  certificate's choice of a context depends on, so the context of an activation is a function of its name.
- **How far**: calls are told apart by the instruction that calls and by who runs it, a method's also by the object.
  A small function can have hundreds of such contexts and a large one four; then come as many by the instruction or the
  object alone, and then one for the rest. A call from inside of the same function's call stays in its context, so a
  recursion is one with the call that began it. Where all this comes to too many values, or to more memory than Node has
  been given, the search begins again and tells less apart, and in the end nothing.
- **What is made of what is made ...** `again(): Kept<T> { return new Kept(this.value); }` gives things without an end. From
  the fourth on they are one for each call of the program's own code (`first` in `src/prove.ts`), and so are those of a class
  that has more instances than are told apart by themselves. With `--library` such a call is one method of one type, so
  another of a `Kept<number>` is not mixed with another of a `Kept<string>` (2026-12-31).
- **Not told apart**: the evaluations of a class, what is thrown (one set for the program), and before and after.

Two fixtures that were open though nothing is wrong are proved by it, and nothing that was proved is lost. In a large
program it hardly matters: of the parser of tsc-ts in one file (34,000 lines, 11,500 goals) the same six goals stay open
with it and without, and of the whole compiler hardly fewer. What mixes values there are type guards that are functions
and tags that are tested as ranges or bits, which is slice 4. (Both were counted as if everything in them had a rule.)

That was too soon to say. Where nothing is told apart, one function in tsc-ts hands everything on:
`merged<T>(source: T, target: T): T`, called for a path and for a table of paths, gives both to both, and from there it
goes into every path. So between telling all calls apart and none there is a way that goes by the types (2026-12-20): told
apart are the calls of what its types leave open, a type parameter, `any` or several signatures, the objects of classes
with type parameters, and what is made in them. For the rest the types say by themselves what comes together, and telling
it apart cost room and gained nothing. tsc-ts then stays clean four times as long.

**Objects told apart once** (2026-12-30). A class of lists whose `map`, `slice` and `concat` each make a new list has so many of them when objects are told apart by the object whose
method has made them, and that by the one before it, three times over, that small modules from npm had no room for it. The way by the types then took 45 seconds and gigabytes, for there
the types leave nearly everything open, and what was left was too rough: of yallist, 400 lines, nothing could be said after 215 seconds. Now objects are told apart once before that, and
yallist takes one second: 397 of its 408 goals are proved, 5 in part, 4 are open and 2 are never reached. And the way by the types gets no more room than 200 values for
each instruction, but three millions at least.

In the search a value goes once along each way that leads on from where it is kept, and an instruction that looks at values
is taken up again for the new ones alone. Before, whoever had read a place went through all of it whenever it grew, and
tsc-ts ended in five minutes instead of one.

## Iteration, `Map` and `Set`, patterns

The first part of slice 3, in one go: `for (const [k, v] of m)` needs all of it.

- **An array's elements are properties under their indices**, as they are in JavaScript. A certificate says of an array
  what stands at an index that is known, and what may stand at any. `push`, and whatever moves elements (`shift`, `sort`,
  `splice`), puts them under "any". It is there for pairs: without it the key of an entry comes out as its value, and
  every `v` of a `Map<string, A>` is open. Which indices are worth telling apart is the search's affair: the first eight.
- **Iterating is written out as the language has it**: `x[Symbol.iterator]()`, `next()`, `value`, and `return()`, by
  instructions that were there. Only what the library iterates itself, an array, a string and what comes from outside, has
  a rule (`elem`). To send each the right way the rules got the test `typeof x === "..."`, which programs make anyway.
  Beside that stands what the library goes through by itself (`elem`): lists, texts, and what comes from outside. Of what callers hand over only a list is among
  these (`ofLists`, 2026-12-30): an instance of a class or an object has its iterator, which is called for it. Before that `for (const i of o)` with `o` of a class of the module's own gave anything.
- **`Map` and `Set` are classes, written in the IR** (`src/library.ts`) as the array's methods are: a property that holds
  all keys, one that holds all values, and what each method does with them. Nothing had to be proved for it, and
  `class Names extends Map`, `x instanceof Map` and `m.get` as a value are what they are for any class. What `m.values()`
  gives is one more such class, what its `map` gives another, and its `next()` gives an object each time. (They had been
  one thing, which answered wrongly whoever asked `"return" in it` or took the `constructor` of a result.) Each class has
  the names that Node's has, and no other; what is not translated says so when it is called. The names of the two
  properties begin with U+E001, and a program with that character in a text is refused.
- **Printing runs code.** Node shows what it prints with all that can be reached from there, and asks each `Map` and `Set`
  in it for its size and its elements, which a class that extends them can have written itself. So what is printed or
  thrown is gone through (`values`, an instruction for all that a thing has itself), wherever the program has a `Map` or a
  `Set`.
- **A pattern is reads and copies.** Each part is stored before the next is read, and all of them after the value to
  their right has been evaluated, which stands behind them in the text: what was tested ends accordingly.
- **Asked are** the names that a pattern binds, for what their types say, and the object that is taken apart or iterated,
  as the object of a member access is: garnet reads both by their layouts. So are an iterator and what its `next()` gives,
  where their types are classes. In an assignment TypeScript says of a part only what it is for, so its types are worked out
  here (`partTypes`): all that it may have.
- **Any text stands for each.** Where more than a thousand different literals come together the certificate says "any
  text", and the kernel takes that for all of them. In a large program every text gets to where a path goes: that was
  four fifths of what was kept.
- **In the search** the functions of these classes are told apart by the object alone, and without a limit: what `m.get`
  gives depends on nothing but `m`. Constructors are told apart by the class that is made in any case: what one hands to
  `super(...)` is most often the tag by which that is known. The search goes from fine to coarse in three steps now,
  each with more room. The first tells what is made in methods of methods apart, as the result of an iterator's `next()`
  is.

For tsc-ts this means that nothing in it that has to do with `Map`, `Set` or patterns is without a rule, and that the
price of the coarsest way shows: values get through maps now, and of its 88,000 class-typed places 29% have something in
them that their types do not let in (as if everything in it had a rule; of its parser alone six of 11,500 do). What mixes
them are tags: of several classes of nodes the certificate knows no more than that their `kind` is a number, since the
scanner packs it into one, and then a test of the tag lets all of them through. That is slice 4.

## Generators

A generator is iteration seen from the inside: what it yields is what its `next()` gives.

- **Its body runs at the call.** The IR has no time: a generator function makes an object of a class of the library's
  (`(generator)`, `src/library.ts`) and gives it, and its body is lowered as if it ran then. What it yields and returns
  the object keeps under one name, which each `next()` gives in a result of its own; what `next(v)`, `return(v)` and
  `throw(e)` are handed it keeps under another, which is what a `yield` comes out as. What `return(v)` is handed is also
  given later: a `finally` that yields leaves it to the next `next()` (garnet's conformance tests found that).
- **A `yield` is a call of anybody.** While a generator waits the program goes on, so what was tested of a property before
  a `yield` is read anew behind it, as behind a call of a function that nobody knows. Of a variable nothing changes: one of
  the generator's own is assigned by the generator alone, unless a closure assigns it, and then no test of it holds
  anywhere (`holds`). From the other side it is the same: `next()`, `return()` and `throw()` of a generator run its code.
- **`yield*` is a loop that hands on what its generator is handed**, to the iterator's `next`, `return` and `throw`, and
  passes on the results of these as they are: they are the generator's own results, and may have more than `value` and
  `done`. It comes out as what the iterator returns, which for an array or a text is undefined.
- **Not yet**: a `yield` in a parameter's default value (where there is no generator).
- **Asked of it**: a grammar of random snippets of its own (`yields`: what a generator yields and is handed, and a property
  that is tested on one side of a `yield` or of a `next()` and read on the other), nine faults in `tests/mutants.py`,
  and TypeScript's and garnet's test programs that have generators (250 and 90), which Node runs as the certificate says.

## Promises and async functions

- **A promise is an object of a class of the library's** (`Promise`, `src/library.ts`). What it is fulfilled with it keeps
  under one name, and the functions that settle it are made for it when it is made: a function that the library makes as
  it runs sees the places of the code that makes it, as a closure does (`Out.code`). A rejection is thrown, and whoever
  catches anything gets what is thrown.
- **Settling is the language's resolution.** A primitive, undefined and an object without `then` are the value. Of a
  thenable `then` is called, later, with the promise's own functions; a promise of the library's is one, whose `then` gives
  what it holds. Where `then` is no function the thenable is its own value. Of a promise only an own `then` can be such:
  the library's is a function, but the kernel takes any method that is read for one that may be gone (the program may have
  deleted it), and that would let every promise be its own value.
- **An async function's body runs at its call**, and settles the promise that the call gives with what it returns. An
  `await` comes out as what a promise made there is settled with, and is a call of anybody: what was tested before it is
  read anew behind it. The functions given to `then` are called later and without a `this`; what is no function is passed
  over, and the value goes on.
- **A class below `Promise` has no rule**: what the methods of one of its promises give is made by the constructor that the
  promise has, and its `then` may be another's.
- **Told apart** are a promise's `then`, `catch` and `finally` by the promise and by the instruction that calls them, where
  the methods of the other classes of the library's are by the object alone: what `then` gives depends on its function.
- **What `Promise.all` and `Promise.allSettled` give of a list stands where its promise stood** (2026-12-28, `allOf` in `src/library.ts`), for as
  many places as the list's type tells of: in `const [a, b] = await Promise.all([one(), two()])` each of the two may have been any of
  the two, and undefined. As with a spread nothing is taken from the type: a place that the list lacks is undefined in what is given, and what
  is behind them, or comes from something that is no list, stands in any place. What the library makes on the way (the two functions of a promise,
  what `withResolvers` gives, what tells of a promise that has settled) has its names from the beginning on, and `status` says which.
- **Under Node** a promise that no `new` of the program makes is Node's, and is compared by its class; the functions that
  settle one are Node's too, and are compared as something from outside.
- **Asked of it**: a grammar of its own (`awaits`: what is waited for, settled, rejected and caught, and a property that is
  tested on one side of an `await` or of a call of an async function and read on the other), fourteen faults in
  `tests/mutants.py`, and the test programs of TypeScript and of garnet that have promises (623 and 113).

## Async generators and `for await`

- **An async generator is a generator whose results are promises.** Its object is of a class of the library's
  (`(async generator)`): its `next`, `return` and `throw` give a promise of what a generator's give, and what it yields or
  returns is waited for first. `[Symbol.asyncIterator]` is a name as `[Symbol.iterator]` is, which no text can spell; the
  kernel takes it for a private name, so that whether something has it stays open.
- **`for await` waits before each round and at its end**, so what was tested before the loop is read anew in its body, as
  behind an `await`. Of an object's own async iterator each result is waited for, and its value is what it is; an object
  without one goes through its iterator, and each value is waited for. What comes from outside is not asked for an async
  iterator (the tables say nothing of what that gives): it gives what comes from outside, as by its iterator.
- **An async generator's `yield*`** goes through such an iterator, hands on what it is handed, and yields what that gives
  without waiting for it again; what it returns with is waited for. What `return(v)` is handed is waited for before it goes
  anywhere (the specification's AsyncGeneratorUnwrapYieldResumption). Where v is rejected, the specification hands the
  reason to the iterator's `throw` and V8 to its `next`: both are handed whatever may be thrown, where a thenable was given
  to `return`. Written from the specification alone, that was a wrong "proved", which a random snippet found.
- **Asked of it**: a grammar of its own (`streams`: what an async generator yields and is handed, what `for await` and
  `yield*` go through, and a property that is tested on one side of a `yield`, an `await` or a round and read on the
  other), sixteen faults in `tests/mutants.py`, and the test programs of TypeScript and of garnet that have them (73 and 35).

## What a class has

The second part of slice 3: accessors, `static`, `#names`, class expressions and `super.k`.

- **A class has members**, each a method or an accessor, and an instance finds the nearest. Reading or storing a property
  may call a function now, so those two instructions are calls as well, and a test of a tag behind a getter lets
  everything through: what it gives this time is not what it gave when it was asked.
- **Defining is not storing.** A field, a property of a literal and an element of an array are defined, whatever the
  class above has under the name, where `o.k = v` runs a setter. The two had been one instruction as long as there was no
  difference.
- **A class is an object too**: it has properties and accessors, and those of the classes above it until something is
  stored on it. What is `static` is defined on its value by a function that runs once, with the class for its `this`.
- **What a class has itself it has from its beginning on** (`statics`, `staticsOf`, 2026-12-28), and reading that is never undefined: its methods
  and accessors, and its fields as long as none of what they begin with does anything with the class but to read what is there already, or to
  give something that holds it. Outside of the class nobody can name it before it is done. (`static it = new Box()` makes an instance on the
  way: a constructor that asks that for its `constructor`, or runs a method of it, may ask the class for what is not there yet, also where
  another class does it that was handed the instance: `leadsToClass`.) Until then `Box.a` with `static a = 1` was said
  to be undefined perhaps, wherever it was read. The classes below find it there, unless it is deleted (`readDeletedStatic`).
  `tests/born.ts` makes such classes at random and looks at them under Node. It found that `static { this.a = 1; ... } static a;` leaves nothing in `a`.
- **What a function or an object is given right behind it, it has from its beginning on** (`soonGiven`, 2026-12-30): `const run = () => ...; run.cancel = ...;`,
  `return Object.assign(run, { cancel })`, `function f() { } f.version = "1";`, `const o = {} as T; o.a = 1; o.b = 2;`. Until then reading such a name counted as undefined.
  The kernel knows for each function the names that it is born with (`Fn.born`, `givenNames`), as for a class; an object has them in its shape.
  The lowering says it where nobody can have looked in between, and tells that by the text of the block: a variable or a function of the block that names the thing has it, and so has what names
  one of these. A statement in between may make such ones and store them in the thing, but not call one or put it anywhere else; whatever names none of them may run. The name of any accessor of the program ends it, as that may look.
  So does a prototype that a literal gives, a use of the module as a value, and an export to a module that is not read.
  A cast such as `{} as T` is then proved, though the object has not got its names where that stands: what is meant is what anybody can see of it, as of `this` in a constructor.
  `tests/born.ts` makes such functions at random (`wrongSoon`). It found two ways by which something got out: `{ a: (kept = () => o.b) }` where the thing is made, and a later argument of `Object.assign`.
  Not followed: what is stored under an `if`, by `Object.defineProperty`, or behind a statement that reads the thing (`o.list.length`).
  `--first` asks for none of these names anywhere (`soon`), since the test would stand where the thing has not got them yet.
- **`accessor x = 1` is a getter and a setter that nobody wrote** (`pairOf`), over a private field that no program can name (2026-12-28).
- **A private name is a name that only one class has.** Nothing from outside has one (2026-12-28), but for what a
  constructor of a class above has returned: `x.#k` throws where there is none, and the lowering asks what remains (`emit`). So what is not there gives
  nothing, not undefined (`isSharp`), and none is ever deleted.
- **The name of a class may stand for nothing while that is made.** Where a private member of its instances names the class (`#m() { return C; }`),
  TypeScript 5.9 translates every `C` in it (to ES2022) to a variable that gets the class only when it is done: `static it = new C()` throws then, and
  `static self = C` is undefined. What asks for the name so early, or shows the class to somebody, has no rule (`namedTooEarly`).
- **A field is asked for what the object's own property holds** (`own`), an instruction that no program has. Asked by an
  ordinary read, a type would have run the getter of another class, and types are never evidence.
- **Node reads by name what it prints**, and an accessor can have the name: the `href` of an object, as it might be a URL,
  the `name` of its class and of those above it, and of what nobody catches its `name`, `stack` and `message` (not with `--library`: whoever calls catches it). Which
  names these are the tests ask Node itself (`tests/run.ts`), for the next version may have others. An object of which no
  `constructor` says whose instance it is is shown with the last of its prototypes, and that is asked the same (`unnamed` in
  `src/library.ts`).
- **An object may lack what its class has.** A private method comes to an instance when the classes above have made it, so
  `#m in this` can be false in their constructors, and it is for what another evaluation of the class has made.
- `super.k` is what the prototype of the class above has (`getSuper`), and `super.k()` a call of that (`callSuper`), with
  `this` as it is. In what is static it is a read of the class above.

## Rest and spread

The third part of slice 3: `(...xs) =>`, `f(a, ...xs)`, `[a, ...xs]`, `{ ...o }` and `{ a, ...rest } = o`.

- **A call hands over its arguments and, behind them, the elements of an array.** From the first spread on nobody knows
  which argument is which, so the lowering puts all that follows into an array made for the call. What stands in front
  still goes to its parameter: in `error(node, message, ...args)` the `args` are no nodes.
- **As many as the function says that it takes are handed over one by one all the same** (2026-12-28, `oneAfterOther` in `src/lower.ts`): in
  `pair(...ab)`, `pair.apply(null, ab)`, `pair.call(null, ...ab)`, `pair.bind(null, a)(b)` and `Reflect.apply(pair, null, ab)`. Every parameter
  got any element of the array, and undefined with it, for the array of a call does not know how long it is. Now the lowering reads the first
  ones by their index, from the list itself where the spread is of an array and is the last of the call, and hands over the rest of them behind
  that. How many it reads is told by types, and nothing is taken from them: a list that is shorter gives undefined there, which is what a
  parameter has that gets nothing, and what a function takes beyond its type comes from the rest. The one thing that may be too much is the
  undefined that a function of the library is handed so (`xs.push(...ys)` is told of its own way).
- **A rest parameter whose type is a tuple has parameters in front** (2026-12-28): `(...args: [A, B]) => pair(...args)` takes two, and its array has
  them from the beginning on. One that is handed less has undefined there, which the array then lacks: that is asked of `args` as of any tuple.
- **So has one that is only handed on** (2026-12-29, `handedOn`): `(...a) => f(...a)`, `f.apply(this, a)`, as every debounce, log and memo has it. The first
  four are parameters of their own then, whatever the type says, and `f` gets undefined only for what the call has left out. The array itself has
  undefined at their places all the same, for nobody can tell what was left out from an undefined that was written there. So it is not done where the
  function goes through the list or its type has no undefined.
- **A rest parameter's array is made by the function**, by an instruction like any other, and the rule for calls puts what
  is beyond the parameters into it, each at its index there. Which index that is takes arithmetic on names (`"3"` becomes
  `"1"`), and the kernel a lemma: the text of a number reads as that number.
- **An object may have something under a name that nobody knows**, as an array at an index: what comes from outside has
  properties without saying which, and `{ ...JSON.parse(s) }` takes them over. The certificate says of an object what may
  stand under any name, next to what stands under each that is known.
- **What every object has is found by a text as well** (2026-12-28, `ofDictionary` in `src/lower.ts`). For the rules, `o[k]` with a text
  gives something from outside there, and that is whatever has ever gone out: one object that was asked for a method's name mixed all of
  hono's routers. The lowering lets that on only where the object may keep such a thing itself, an accessor of its own may give it, or the
  program has put something above the object or on all objects. Else it says what stands there: one function for `toString` and the five
  others that a text may name, which does what they do; one for what every function has and one for what every array has, which do what code
  from outside does; and nothing for what `Object.create(null)` has made. That an object inherits nothing is kept on it under a name that no
  text of a run is: a store by a text is none under that name (`bares`). And what a caller has put there by its type is told from what may be
  anything (`strange`): it goes on as what it is, and that the object keeps such a thing does not let the other through.
  What callers hand over as a dictionary is asked by itself (2026-12-31): it has what its type tells of, and with `data = {}` beside it that would come from outside as well.

- **`{ ...o }` is what `o` has itself**: the fields of an instance and none of its methods, and what its own accessors
  give, which are called for it. One that can only be stored leaves a property that is undefined; that was missing, and
  a random program found it.
- **A copy has the names that the type of what is copied says** (2026-12-28, `keepsNames` in `src/lower.ts`): `{ ...o, n: 1 }`,
  `Object.assign({}, o)`, `const { n, ...rest } = o`. The kernel knows of an object which names it has from its beginning on, and of a copy
  it knew none, so every type of a copy stayed open: tsc-ts has hardly any, ordinary programs have them everywhere. The type is no proof
  that the name is there, so the lowering reads the name of `o` and stores what comes, and takes the name away again (`delete`) where `o` may
  not have it itself: an object that lacks it, an instance that finds it in its class, an error's `message`, which is not counted, and what is
  from outside. A name is left out where `defineProperty` may have hidden it from a spread, and with `Object.assign` where a setter above the
  object may take the value. At first undefined was stored in those cases and the name stayed. That was right for as long as nobody asked
  for the name; but since `"k" in x` tells objects apart by the names they were born with, `"m" in { ...new C() }` was wrongly said to hold
  for a method `m` of `C`, and the code for the other case never to run (2026-12-29: a random program found it). Of what a caller hands over a copy has
  what the type tells of, but not what such a thing has by its class: that `{ ...c }.m` is a function was wrongly "proved" for a `c: C` of theirs, and
  the same for a `Map`'s `get`. Which types those are is known in the end (`byClass`), and a value is one of them by its own type (`isa`), not by that of
  the variable it is copied from.
- **`Object.assign(this, options)` gives each its own** (2026-12-28, `toldBy` in `src/lower.ts`): into an instance, a function or an object with a
  setter it put every value under every name, for the kernel has no rule for a copy into those. Now the source is copied into an object of
  its own first, and what that has under each name that the type of any argument tells of is stored under that name. What it has besides
  goes under every name but those: a type need not tell of all that is there. That the names come from types takes nothing away then.
  The instruction `setIndex` has the names that its key is none of (`but`: the rule applies to no key among them, and the library lists the ones
  that it has stored by themselves). An object, an instance and a caller's thing keep such values apart from what they have under any name
  (`othersOf` and `apart` in the certificate; a class, a function and an array still take them under any), so the fields that the types tell of
  hold, and `(k as any).other` may be anything that came. Before that every field of `K` was open after `Object.assign(this, d)`. Where a type tells
  of fewer names than the class has methods, the rest may stand in place of one of these, and calling it is open.
- **A getter and a setter that are written together are one property** (2026-12-28, `beside` of the instruction `setter`): a setter takes the
  place of what stood under its name, so the kernel's `deleteSetter` has a read give undefined there, and that was so of every `{ get v() { … },
  set v(x) { … } }`. The lowering now says where a getter comes with the setter (`besideGetter`), and there nothing is taken away. It does not
  say so where something between the two is spread, or has a name that is worked out: that may have taken the getter's place. What `Object.defineProperty`
  defines has the descriptor's `value` only where that may have no function under `get` (`none` in `defined`, asked of what stands there and
  not of the text), and it is undefined where the descriptor has a setter alone: so nothing has to be taken away for that one either.
- **What is spread before a name that is written out is gone there** (2026-12-28): `{ ...state, kind: "busy" }` has no other `kind`. The
  copy leaves the name out, which it can for `{ a, ...rest } = o` anyway; that the name is read all the same, and an accessor runs, is a
  step of its own. Nobody sees the object before it is whole, so nobody can tell.
- **What comes with a type may have more than the type tells of** (`--library`, 2026-12-28). `{ ...src, x: 1n }` with a `src` that a caller
  hands over had anything under every name, for that `src` may have a property that nobody has told of. Now the copy has what the type says
  under each name that it tells of, and under all others what it says of all names, or anything. The certificate keeps this apart
  (`other`, and in `apart` the names that it does not stand under), and a reader of a name that is not listed there gets it: so
  `{ y: 1n, ...src }` is still not proved to have a bigint `y`, and `const m: { more?: bigint } = { ...src }` stays open, where a type parameter stands for
  the type of `src` (of any other type callers promise that it has nothing there: "What a type does not tell of"). What the caller's
  object only inherits a copy would not have. That it has everything itself is one more promise, and the report says so.
  What the library gives an error, its message among it, is not listed, and nobody can promise that it is: a copy of an `Error` of theirs has none of it (`handedClass`), though TypeScript says so.
- **`structuredClone`** (2026-12-31) made one object and one list for all that is in what it clones, so a clone of what callers hand over was anything at all. Where the type tells of data alone (`isData`: nothing
  under a symbol, nothing that an instance finds in its class or the library has given), a clone is one more thing that callers could hand over by that type, and is taken for one. What a literal or a list of the
  program's has made is cloned by itself, the literal name by name, and all that is in there as one of its kind, as before. Where it holds itself its clone is both, for a store by the one way is found by the other.

## The library, Node, and names that nobody knows

The last part of slice 3 so far, by what tsc-ts uses: arrays of numbers, errors, `Object`'s functions, files and threads, and
`o[k]` where `k` is any text.

- **What a function does with what it is given is written in the IR**, call by call (`src/library.ts`, `src/node.ts`): what it
  reads of it, what becomes a text or a number, which function it calls with what, now or later. Each can so be held against
  Node with an object at every position. A function that has no entry is refused, and an entry is there when some program
  has needed it.
- **Where a function does more than anybody would follow, only plain things go in.** A timer keeps its arguments, a thread's
  options are asked for names that only Node's text tells, and `Buffer.from` asks an object for four ways to be bytes. To
  follow these gains no answer that somebody has wanted.
- **A function of the library as a value is one of the IR's**, which takes any number of arguments and does what a call does.
  `Number.parseInt` is `parseInt` there too: what stands under two names is compared in Node.
- **An error is an instance of a class**, like a `Map`, but there are some that the program has not made. So what comes from
  outside may be one, `instanceof` may say either of it, and nothing is stored on such a class.
- **Arrays of numbers are a sort of value**: what is stored there becomes a number, and nothing of the program's stays there.
- **An index that nobody knows may spell any name.** To read by it gives all that the thing has and calls all its getters, to
  store by it calls all its setters. What is stored so is kept for itself: under any text, or under a number or a symbol,
  which no written name but a number reaches. Otherwise one `o[k] = v` would have put `v` into every field of every object
  that comes there.
- **A field whose name is worked out is defined too** (`defineIndex`), whatever accessor has that name. A type says which
  field it is only for a name that it knows, so such a field is asked for where it is written as well.

## Several modules

`src/bundle.ts` puts the modules of a program behind each other, in the order in which they run, and everything else here
reads one text.

- **One text, and not one lowering for many files**: the places, the comparison with Node and the reports stay what they
  were. Each piece of the text knows its module and its position there, and what is reported is named by those.
- **It is the modules' own text**, but for `import` and `export`, which go, and for names that would meet: those get a
  number behind them. Nothing is printed anew, for the types and casts are what is asked, and what Node makes of the
  lines is compared. Where a name may mean another thing than in its module, an inner one, an enum's member or a global, it
  is another name as well.
- **`ns.x` is the x of that module**, and so is what stands at the end of a path of modules (`api.tools.money.Money`, where `api` hands on
  `export * as tools`; `spaceAt`, 2026-12-28). Every name on the way has to be there as a value: one that is imported or handed on for its
  types alone gives nothing as the program runs, and has no rule.
- **A type that TypeScript does not find is refused** (`refuseUnfound`, 2026-12-27). To TypeScript it is `any`, so nothing was asked where it
  stands. That was no matter of programs with errors alone: where a module has an enum with `import type` and names a member of it in a
  type (`type Few = Kind.A | Kind.B`), the one text called it by a name that nothing declares, and what stood at a `Few` was wrongly
  proved whatever it was. The name is right now (`isOfType` in `src/bundle.ts`), and one that got lost another way would be told.
- **What one text cannot say is refused**: a namespace as a value, or one whose function looks at its `this` (by a
  `this` parameter too, and in what a class in it runs as it is made), and `import()` of what may be a module of the program's or of Node's. A module of which only types are
  used does not run, and stands in front: what in it would do something that anyone could see has no rule. The modules
  run in the order of TypeScript's translation, which leaves out an import of which nothing is used as a value; Node's
  keeps it (`import { type T }`, `import {}`) and runs the module there. Where that module has not run yet and does
  something, which order is the program depends on who translates it, and that has no rule.
- **A module that another requires** (2026-12-28). `export =` and `import x = require("./m")` are CommonJS: `x` is what `m` assigns, and as one
  text it is another name of it. That is the same where the assignment is the last thing that runs in its module, where the requires stand
  before all else, and where nobody can see that there are modules: `this`, `module`, `exports`, `require`, a circle that finds a module half
  done, an `export =` with something behind it, a namespace or a list of names taken of what is assigned have no rule (`asRequired`). Node is
  asked by a small loader (`src/modules.mjs`), since it runs no such file itself.
- **An element of JSX is the call that it stands for** (`src/jsx.ts`, 2026-12-28): `<a b={c}>d</a>` is read as
  `(h("a", { b: c }, "d") as JSX.Element)`, with `h` for what `@jsx`, `jsxFactory` or `reactNamespace` names, by TypeScript's own rules. TypeScript
  asks an element what `JSX` declares, and neither what `h` takes nor what it gives: here the function's parameters are asked for what
  stands in the element, and the cast for what the function gives. The text between two tags and the characters by their names (`&amp;`)
  are what TypeScript makes of them, for it is asked. A function in an element has its parameters' types from what `JSX` says; `satisfies`
  keeps them, and where one is another type in the call all the same, the element stays. An element that stays has no rule: where a module
  is imported that nobody here has read (`jsx: "react-jsx"`), where a name of the function is not found, where an accessor is spread there.

## What tests say

Slice 4, the first part. In a compiler nearly every class type rests on a test, and few of those are `instanceof`.

- **A tag may be a range or a few bits of a number**: `kind <= LastToken`, `(flags & Flags.Union) !== 0`, with the constants
  worked out that stand there. The rules say it of whole numbers; what else a number can be comes out both ways.
- **Numbers that are put together bit by bit** (`t.flags |= Flags.Resolved`): what is known of each bit comes through `|`, `&`,
  `^` and `~` (`bitwise`), and `x.k |= y` is one instruction (`update`): what one object has is read and stored into that one, so
  that of several classes that may stand at x none gets the flags of another. A number is named in the certificate by the
  answers it gives: which bits are what, at least what, less than what. The rules leave open what 32 bits make of a number that
  is no whole one, and what it is at least (`Numbers`): the proof holds whatever that is.
- **A function that chooses by a number or a text what it makes** gives each call only what that call can get: in
  `if ((flags & Mapped) !== 0) return new MappedType(flags)` the `new` and the `return` happen only where something has come
  through the test (`there`, the copy that the test made), and the calls of such a function are told apart. Code that is
  written once for all, the library's, is written without what holds where it is first needed (`writing`).
- **So does a function whose types leave open what comes back** (2026-12-28), and a proxy's `get`: in `(k: string): any => (k === "a" ? 7 : "x")` a
  call with "a" gets the 7 alone. What a branch gives or assigns is there only where something has come through its test (`guarded`). Where the types
  say what comes back, a call gets what they say, and nothing is told apart. In `k in o ? o[k] : "none"` each of the names that a proxy may be asked for
  is looked at by itself (`Proxies.named`). It does not matter what is tested: a tag (`c.kind === "x"`), a name (`"a" in x`), a class, or a part that
  the parameter is taken apart into (`isChoice`).
- **What is equal to undefined or null is nothing at all**, and what is not equal to the one may be the other: the kernel has
  one value for both.
- **What an object is born with it has, to `in` too** (`assumeHasDeleted`, `assumeHasShrunk`, 2026-12-28): where `"a" in x` says no, `{ a: 1 }`
  does not go on, unless its `a` may have been deleted, or it is an array that has been made shorter. So `in` tells the members of a union
  apart. A class whose fields may be asked for before they are all there is born with none of them, as for a read, and a private name may be
  another evaluation's of the class.
- **A test that a function makes says the same where the function is asked**, as long as no other function can stand there:
  `isCall(node)` is read like the text of `isCall`, through `if`, `switch` and the calls in it. Its declared type
  (`node is Call`) is not looked at. So is a test of what was read before (`const { kind } = node`).
- **What a test has let through of a property is what is read of it behind**: `if (s.e instanceof A) use(s.e)`, unless
  something may have been stored there in between. The first version asked the text for that, with a table of what runs
  nothing. A reader found thirteen ways past it: a getter in a template, the name of an error whose stack is first asked
  for, an iterator's `map` that calls its function later, two arrays of numbers over one buffer. Now the instructions are
  asked when all of them have been written (`settle`). They have to say all that runs anyway, so there is one account of
  that and not two. Where one of them runs the program's code only for some value (an object that becomes a text), the
  property is read anew only if such a value stands there (`there`, the one test that no program makes): a `+` between
  two numbers costs nothing. What comes from outside, or has a getter under the name, is read anew each time.
- **A number that equals a constant is that one, and one that came out of a comparison is like it.** Two more names for a
  value in a certificate: in `case Kind.ForIn: case Kind.ForOf: return new For(kind)` the instance has one of two kinds, and
  behind `kind <= LastToken` it has none of those above, though nobody knows which it has.
- **The `else` of a tag says something where the tag is always there.** An object can be looked at before it has its kind, and
  then it has none of them. But most constructors store it before they hand `this` to anybody: the lowering says which
  properties each instance of a class is born with, and reading one of those is never undefined. Nobody sees `this` where a constructor
  asks it for its `constructor`, or calls `Object.setPrototypeOf(this, ...)`, `Object.defineProperty(this, ...)` or `Error.captureStackTrace(this)`
  (`showsNobody`, 2026-12-31): until then the usual `this.name = this.constructor.name` of a class for errors made every field of
  the classes below it "can be undefined".

## A certificate of a large program

tsc-ts keeps 17.9 million values in 840,000 places and properties, and these are 38,000 different sets: what goes on from
place to place is the same at all of them. So a certificate has the sets once, and for each place the number of one. The
kernel reads each into one list, and sees by the address that a list is in itself (`withPtrEq`, which Lean wants a proof
for). Going through the goals context by context had been the rest of its time: it goes through the places once now. All of
that took it from 75 seconds to 7.

The search has all of those values while it goes on, and with them 4.6 million ways from place to place and a million
instructions that wait for more. With an object for each of these the process had 4.3 GB. They are numbers now, and what is
known of each stands in rows of whole numbers (`src/numbers.ts`), 680 MB of them at the end:

- **The values of a place are a list of numbers**, in one piece of memory that all lists share, with a table behind each longer
  list that finds a number in it. A list that grows moves; where too much is left between them they move together. The piece
  itself grows where it is (`ArrayBuffer.prototype.resize`): copied into a larger one each time, it left as much behind.
- **How a value came is written once for all that came together** (an arrival): 1.3 million times and not 17.9.
- **What is of no use any more is let go of where that is known** (`letGo`): behind TypeScript's check, behind the lowering,
  and before the kernel begins. Node by itself waits until as much again has come.
- **The kernel reads its input in parts**, a JSON value in each line. As one value it took 740 MB, and now 310. (With 1,000 entries in a line
  Node kept 120 MB of those lines while the kernel worked. It is 100.)

So tsc-ts takes 1.8 GB at most, the kernel's part among it, where it had been 5.0, and no more time. The largest parts of
what is left are the lists of values (142 MB, since half of them only say whose they are; 265 before), the syntax tree (240, from which the report takes its places) and the
instructions (95).

## Casts that are tests

`--tested-casts` answers for another program than the one that Node runs: one in which each `x as A` throws where x is
something else than an A, null or undefined, a call that gives a `T` is such a cast to what T is there, and (when not
under `--classes`) each testable `x!` throws a `TypeError` where x is null or undefined.

- **It is a few lines of the lowering**, a test like `instanceof` behind each cast (`passed`) and `typeof !== "undefined"` /
  `!== null` behind each testable `x!` (`canTestNonNull`), and nothing in the kernel.
  Nobody has to believe that a cast or `!` holds: what is left to be tested is told, and whoever leaves one of them out has no proof.
  Non-null assertions that cannot be checked without changing JavaScript semantics — optional chains (`a?.b!.c`, `a?.b!?.c`),
  write targets (`x! = v`, `x!++`, `[x!] = ...`, `delete a.b!`), `typeof`/`extends` operands, and callees (`a.b!()`, `` a.b!`t` ``,
  `super.m!()`, `new C!()`, where calling/constructing nullish already throws) — are excluded by the same shared `canTestNonNull`
  predicate in both lowering and `--write`, so the checked assumptions and emitted checks match identically.
- **A cast to an enum of numbers is a test too** (2026-12-27, not under `--classes`): `numbersOf` says what comes through, which is
  each member, or for flags every whole number of their bits, and undefined and null where the type has them. An enum with a member
  that is worked out is none, for nobody has said which numbers those are. Such a cast asks for all that the type says, where a
  goal of an enum is otherwise content with a number: `Number(text) as Kind` was proved in part and is now tested, and what comes
  after it is proved. `--write` has it as `x === 0 || x === 1` and `typeof x === "number" && (x | 0) === x && (x & ~F) === 0` (of a large
  enum `x >= first && x <= last` at the end); for that the lowering reads `(x | 0) === x` as what it says of x.
- **Where JavaScript throws by itself there is no test** (2026-12-30). At `x!.k`, `x![k]`, `for (... of x!)`, `...x!` and `const { k } = x!` a value that is not there
  gets no further (`throwsThere` in `src/lower.ts`), so a test would only do the same a moment earlier. The lowering is the same as with a test, which is
  what the kernel sees; the verdict is `throws` and not `tested`, `--write` puts nothing there, and the recorder puts no test into the run either: undefined
  is seen at `x!` itself, and nowhere behind it. What stands between the two runs before the throw (`x![f()] = g()`). That spoils nothing: the kernel's
  rules follow every instruction of a function that runs, in whatever order, and what a `catch` finds in a variable is all that is stored in it before and after.
  It is a verdict of its own because it promises less than a proof does: no value goes wrong, but the program may end there. A compiler may not
  take from it that x is there. `--may-throw` (`Meant.mayThrow`) asks for this alone, with no cast taken for a test, and is what a written text is asked
  with; without either option `x!.k` is open as before. In the source of tsc-ts 874 of the 4,013 `!` have one of these forms.
- **That makes large programs possible.** A cast lets everything through, so one that cannot be shown to hold spoils all that
  comes after it, also where no value ever comes that should not: in tsc-ts everything came together until there was no
  room. With the tests the search ends by itself after ten seconds.
- **The comparison with Node runs that other program**: the recorder puts the tests in. What throws there has to be among
  those that are told, and what stood anywhere until then in the certificate.
- **`--write` makes it a program of its own** (`src/write.ts`), with a function for each set of classes that is asked for:
  `$isA(x) as A`, and `(x ?? $isNonNull())!` for each tested `x!`, where `function $isNonNull(): never { while (true) (null as any).$isNonNull; }`
  throws the engine's `TypeError` without evaluating `x` twice, without shadowing collisions with a user `TypeError`, and without introducing
  a `new TypeError` into `out` or invalidating narrowed facts. The lowering unwraps `x ?? f()` in narrowing (`nonNullUnwrap`) whenever `f`
  is a zero-arg synchronous non-generator function declaration that syntactically never returns, so rewritten conditions like `(t.flags ?? $isNonNull())! & F.Union`
  preserve the same narrowing as `t.flags! & F.Union`. The class test function's parameter is a `T | {} | null | undefined`: from that TypeScript still knows what it gives,
  and nobody has claimed yet that it is an A. (Nothing is asked of a call that is given to such a parameter: `givenAsAnything`.) Asked without the option, the checker has to find every one of those tests in
  the text, follow it like any other and come to the same answer. `tests/run.ts` wants that of each program it has, and so
  holds the option to what it says. There is no test for a cast where a pattern or a loop stores something, and none for a
  class that cannot be named there, that each call makes again (`instanceof` would not let through an instance of another
  call's), that stands in a case (another case may run first) or whose name is given something else, nor where the program has
  a `TypeError` of its own, which the test would throw; then nothing is written, and the places are told. Where the cast may
  run before its class is made, the name of the class throws a ReferenceError and not the test's TypeError: there the test
  catches what `instanceof` throws, as nothing is an instance of the class yet. A function declaration runs wherever its
  name is called, any other function where it is made, and a member of the class itself once the class has been made, but
  for what the class runs as it is made: from that the writer knows where the plain test does.

- **What is written is confirmed each time** (`src/confirm.ts`, 2026-12-26), so that `src/write.ts` need not be believed.
  `undone` walks the program's tree and that of the text side by side, takes out what has been added (calls of the added
  functions, those functions, and a semicolon in front of a parenthesis), and wants the rest to be the same tree and the same
  letters; an added function has to be one that can only give back its argument or throw (`gives`, `throws`), and a test may
  stand only where the value alone is asked for (`valued`). `worse` holds the second answer to the first, place by place.
  Of the first only the places are kept until then: tsc-ts takes twice the time (110 s) and as much memory as before (2.6 GB).
  `tests/confirm.ts` has texts with something wrong in them, and every program of the tests is confirmed too.
- **The first run on tsc-ts found something**: after `(tp as T).target` the lowering knows that tp is not undefined, and after
  `($isT(tp) as T).target` it did not, so three goals were open in what was written. A call of a function that `gives` is now
  looked through like `x ?? f()` (`givenBack`), but not where `instanceof` may run code of the program's (a
  `[Symbol.hasInstance]`, a proxy).

## What a proof takes for granted

`premises` answers for each function whether the calls keep to the types of its parameters (2026-12-28). Verifiers of functions in
TypeScript prove a contract for every input of the declared types, and say so: a call that hands over something else is outside of
what they have proved. A compiler that reads a parameter by its type believes the same. Whether it is so only the whole program says,
and that is what touchstone has always asked, place by place. This is the same answer by the function and by the call, and it is what
touchstone is for from here on; that every program of others gets an answer is no goal any more.

- **"Holds" is the kernel's word** (`src/premises.ts`). Either the goal of the parameter is proved, or for each call that of the place
  that it hands over: the kernel takes any place with any type for a goal, so it is asked of these too. The types are whole here: a
  parameter that is proved in part is not one that a proof may rely on (`` `id-${string}` ``: of `"id-1"` it says that it does not know).
- **The calls come from the certificate**: what enters each context of the function, and by which instruction. Where that does not
  say what each parameter gets (a spread, `f.call(o, x)`, `Reflect.apply`), what stands at the parameter in that context counts, and the
  call is never said to keep to the types, unless the parameter is proved. When something is wrong at a parameter and no call has
  brought it there, that is a fault of touchstone and no answer.
- **`this` is asked for as well**, where the function has a type for it.
- **What in a value is not of the type is said** (`against`, 2026-12-29), here and in `check`: `its .ok can be false`. The report named the object alone before. The prover looks for it
  where the kernel has said no: down to the first thing that is wrong itself, not along what comes back to a value that is being asked for. Of a union it takes
  the member that has the fewest against it; where two of these speak of one name it says both values (`.ok can be true or false`). It is a
  help for reading, and no verdict hangs on it.
- **What it does not say**: that a result keeps to its type (`check` does), that the built-ins are the original ones, that there is
  enough stack, or anything of numbers beyond their types. And the two proofs are not one: that a function's contract holds at a call which
  keeps to its types is said by neither kernel, but by whoever reads both answers.

Two things came out of trying it on several hundred small programs that were written for such a verifier. **Of bigints comes a bigint**:
arithmetic had given "a number" beside it whatever stood there, and a bigint and a number throw. The rules `opNum`, `opAdd` and
`Bitwise.Gives` say so now, and the kernel is proved to keep to them. **An array that a caller hands over has the library's methods**
(`--library`): what `xs.map(f)` calls `f` with is what stands in `xs`, by its type, and what it gives is a new array. Before, it was
anything. So it is assumed that whoever calls hands over no array with a `map` of its own that does something else.

**From where a function is called** is the other half of what such a verifier has to know (`calls`, `src/calls.ts`, 2026-12-29): a contract that asks for more
than a type says has to be shown at every place that calls the function, and TypeScript finds only those that name it.

- **That the list is whole is the kernel's word**: every call in every run enters a context as `enter` or `outer` says. A function without a place and without
  "outside" is never called. Where there is no answer there is no list, which is something else than an empty one (`null`).
- **How it is called there the lowering says** (`direct`, `libraryBy`): by the expression itself, with what is written there for the arguments, or by the
  library, and then by which of its functions and as which argument of those that are written there. What it does not know it leaves out.
- **Whatever runs has to be written down, though nothing comes of it**: a getter that only reads fields gives the same again after a test of what it
  gives, so the second reading took the value of the first and the place was missing (`emitNarrowed`). What a method of the library's reads of the object
  that it is called for (`super.toString()` its `Symbol.toStringTag`) is called by that method, and what `super.f()` reads before it calls it is read.
- **What the library calls it may call later**, and the place is the one that has handed the function over: a listener, what `then` gets, a trap. What
  makes a text or a number of an object has no place, and counts as code from outside, as whatever a function meets where nobody follows it does.
- **Where something is called of which nothing is known** (`unknown`) the prover says, which has to hand over what is given there to code from outside, or
  the kernel refuses its certificate. At any other place nothing is called but the functions that have it in their lists, and the library's.
- **The place in bytes** is counted in the file as it stands on the disk, with the mark that it may begin with, and the file's digest says which that was.

`tests/called.ts` holds it to V8: every function tells from the stack who has called it, and that place has to be in the list as what it is, under
the name that V8 has for the library's function.

## What goes wrong first

`--first` answers for the program that Node runs, up to a point (2026-12-28). A program of others has a few values that are not
what their type says: hono's `handlers[method]` gives the function that every object has for the method "toString", where the
type says a list. Without a test it goes wherever such a list goes, is indexed, called, stored, and gives something from outside each
time; with two of hono's routers in one program everything had come together and there was no answer. Most of what is written in
TypeScript keeps to its types, so what is worth to be known is where it first does not.

- **It is a pass over what has been lowered** (`src/first.ts`), and nothing in the kernel. The place with the goal keeps it and
  holds all that gets there. Behind it stands a new one, which takes what passes a test (`typeof`, `Array.isArray`, `in`, `instanceof`, as
  far as the type names something of the kind), and which everybody reads.
- **What is said**: the first value of a run that a type does not allow stands at one of the open places. Until then every step
  of the run is one of the program with the tests, so all that is proved holds. After that nothing is said, and a place that is
  proved may well be wrong because of an open one.
- **What does not pass is always told** (`heldBack`), also where the type allows it: a function without a property is a
  `Record<string, number>`. So nothing depends on what `ways` makes of a type. It may be content with too much (what passes and is
  not allowed is open, and goes on), or with too little (that is open too).
- **Undefined and null pass everywhere.** TypeScript gives them itself where the types have none (`xs[i]`), programs test for them, and
  whoever does anything else with them throws.
- A class of a function's own is another in each of its calls. A place outside of that function lets everything through.
- **The comparison with Node ends there as well.** The recorder asks the same of what gets to such a place and of what is
  read from it, and at the first value that does not pass it writes down what it has and records no more. The place has to be an open one.
  The elements of a list that is spread into a call are no such place, for nothing can be written between the list and them: where
  the program's own function takes them its parameter has one.
  What a pattern takes apart in a list of parameters has no expression that could be asked: the recorder gives it a name
  there and takes it apart where the body begins.

## Reflection

Designed (2026-12-21); R1 built the same day. Of garnet's 941 programs 473 could not be told, and 77 of them for this alone: what looks
behind an object, and `Proxy`. The reasons, by how many of the 941 have each: `Object.defineProperty` 87, `.prototype` of a
class 69, `getOwnPropertyDescriptor` 58, `getPrototypeOf` 51, `Object.create` of something else than null 50,
`setPrototypeOf` 46, `new Proxy` 45, `getOwnPropertyNames` 40, `Object.prototype.toString.call` 37.

**What the rules assume, and what of it goes.** An instance finds its methods and accessors in its class, which nothing
changes; a class is the only thing an instance inherits from; an object has accessors of its own only where a literal or a
class statement wrote them; no value is the prototype itself. Each of these becomes a fact that the program's instructions
make, so that a program which never looks behind an object makes none of them, and its answer stays what it is: the
slices below are measured on the 941 programs and on tsc-ts, which have to keep every answer that does not depend on what
they add.

**Decisions.**

- **A prototype is a value**: `proto c i`, the prototype object of the i-th evaluation of class c. `C.prototype` reads it,
  `Object.getPrototypeOf` and `__proto__` give it. It has the class's members, then what is stored or defined on it, then
  what the prototypes above have; its `constructor` is `cls c i`. An instance of c reads, calls and stores through what its
  class's prototype and those above it have been given, beside what the class wrote (both: a "may" fact cannot take the
  class's method away, and `readAbsent` gives undefined for what a `delete` took). `Sub.prototype instanceof Base` holds; no
  class type accepts a prototype, for it has none of an instance's fields.
- **What an object inherits from is a fact where the program changes it**: `relinked o p`, made by `Object.setPrototypeOf`,
  `__proto__ =`, `Reflect.setPrototypeOf`, `Object.create(p)` and `Reflect.construct` with another `newTarget`. A read, a
  call and a store on o go through p as well (an accessor found there gets o for its `this`), and `o instanceof C` may come
  out either way. A goal does not accept an instance that has been given anything else than the prototype of a class on the
  way up to the one asked for: its methods may be another's, which is what garnet would call. The kernel's `allowed` asks the
  certificate for that.
- **A descriptor is what the lowering takes apart.** `Object.defineProperty(o, k, d)` reads `value`, `get` and `set` of d as
  the library does (by `[[Get]]`, so d's own getters run), and writes `define`, `getter` and `setter` of o. That o may get an
  accessor is no longer a literal's and a class's alone (`accessorOn`): an instance and a prototype may too, and their reads
  ask `getterOwn` already. `writable`, `enumerable` and `configurable` take nothing away from what may stand anywhere, and
  what a store into a property that cannot be written throws is an error of the engine's, which every `catch` has
  (`catchEngine`): they are read, and kept by nobody. Where one that is written out says nothing of a value (`{ enumerable: false }`)
  what is there from the beginning (`born`) stays what it is, and only what may not be there yet is undefined. `getOwnPropertyDescriptor(o, k)` makes an object whose `value` is what
  o's own property holds (of a prototype, the class's method too), whose `get` and `set` are o's own accessors, a new
  instruction (`accessorOf d o k get`), and is undefined as well. `getOwnPropertyNames`, `getOwnPropertySymbols` and
  `Reflect.ownKeys` give lists of texts and symbols, as `Object.keys` does.
- **A proxy is a value of its own sort**, `proxy a n j`, with its target and its handler as facts. Every instruction on a
  proxy calls the trap that the handler may have (a read of the handler's property of that name) with the target, the
  name and the proxy, and does to the target what it would do without one: a read gives both what the trap gives and what
  the target has. `p instanceof C` may come out either way, and no class type accepts a proxy. This is the slice that
  touches every rule of the kernel, and goes last of those that are the program's. (It needed no rule of its own in the end: "Proxies that nobody
  else gets hold of", below.)
- **The library's prototypes as values** (`Object.prototype.toString.call(x)`, `Array.prototype.map.call(xs, f)`,
  `Object.prototype.hasOwnProperty.call(o, k)`) are functions of the library with a receiver that the program gives: they
  belong to the functions of the library as values, and what is stored into one of the library's prototypes stays
  refused (it would show in every object, and no rule follows that).
- **What stays refused**: a prototype that the program spells by a name it makes as it runs (`maySpell`), and a store into the library's
  prototypes.

**Slices**, each with its rules, the kernel's check and its proof, the prover, the lowering, and tests in `tests/rules`,
`tests/refused`, `tests/library.ts` and the grammars; of the 77 programs each frees, as far as the reasons say:

| | what | instructions and values | frees, alone | frees, with those above |
|---|---|---|---|---|
| R1 | descriptors: `defineProperty`, `defineProperties`, `getOwnPropertyDescriptor(s)`, `getOwnPropertyNames`, `getOwnPropertySymbols`, `Reflect`'s of these | `accessor`; accessors of instances and classes | 26 | 26 |
| R2 | prototypes as values: `C.prototype`, `getPrototypeOf`, `__proto__` read | `proto c i` | 8 | 37 |
| R3 | prototypes that change: `setPrototypeOf`, `Object.create(p)`, `__proto__ =`, `Reflect.construct` | `relink`, `relinked o p` | | 50 |
| R4 | `Proxy`, `Proxy.revocable` | `proxy d t h`, `proxy a n j` | | 56 |
| R5 | the library's prototypes as receivers' functions | (the library's) | | 77 |

R1 comes first because it frees most alone and changes the fewest rules: own accessors exist, and only where they may stand
changes. R2 is what R1 needs for a prototype (`Object.defineProperty(C.prototype, ...)`), and R3 needs R2's values. Each slice
begins with programs written by hand for what it must not let through (a method stored on a prototype after the test of a
property, a getter defined on an instance that stores what was tested, a relinked instance passed to a parameter of its
class), and ends with the reader's questions (`tests/review/questions.py`) for its part.

**R1, as built** (2026-12-21). An instance may have accessors of its own beside its class's (`accessorOn`, and `gettersOf` and
`settersOf` in the kernel), and `accessor d o k get` gives a descriptor its `get` and `set`: the object's own accessors under
the name, or under any. `Object.defineProperty`, `defineProperties`, `getOwnPropertyDescriptor(s)`, `getOwnPropertyNames`,
`getOwnPropertySymbols` and `Reflect`'s `defineProperty`, `getOwnPropertyDescriptor`, `ownKeys`, `has`, `get`, `set`,
`deleteProperty`, `isExtensible` and `preventExtensions` have rules (`defined` and `descriptor` in `src/library.ts`). Still
refused: an accessor of a function from outside, under a name that is worked out, of an array's element (which has one now, below), and of
an object of the library's, which the library itself reads without asking (a promise's `constructor`); `Reflect.get` and `Reflect.set`
with a receiver of their own, which a spread may hand them; and the names of a function, which have `prototype` among them
(what may be counted leaves it out: `Object.keys`). Of the 941 programs 20 more are answered (cannot tell 473 to 453) and none
otherwise; tsc-ts answers as it did, in the same memory: a holder for an instance's own accessor is made only where an
instance has one.

The symbols that `Object.getOwnPropertySymbols` and `Reflect.ownKeys` list may be those that the program writes out, an
iterator's among them, and the kernel takes a symbol for a numbered field. Where a program asks for them, a key that may be a
symbol may be the key of an iterator's method as well, which is what the lowering already did where a program names
`Symbol.iterator` as a value (`iteratorNames` in `src/lower.ts`); R1 as first built left it out, and the loop over an
iterator copied by its symbol was "never reached" (`tests/rules/symbols_that_the_library_lists.ts`).

**R2a, as built** (2026-12-21): what reads a prototype. A class's prototype is a value, `proto c i` (`.proto c` to the
certificate): `C.prototype` reads it, and `Object.getPrototypeOf`, `Reflect.getPrototypeOf` and a read of `__proto__`
(`protoOf`) give it of an instance, and the prototype or the class above of a prototype or a class. It has the class's
methods and accessors, which run with it for `this`, and the class for its `constructor`; what asks for an object's own
properties (`own`, `values`, a descriptor's `get` and `set`) has the class's too, for they are the prototype's own.
`Sub.prototype instanceof Base` holds, `Base.prototype instanceof Base` does not, and no class type takes it. Still without a
rule, for R2b: what is stored, defined or deleted on a prototype (`delete` is now an instruction, so that the kernel sees one
on a prototype: the class above would answer for the method that went); and the prototype of one of the library's classes,
or of a class below one (`library` in a class), which has what the library has put there (`Error.prototype.message` is a
text). The recorder asked what a value inherits from before what it is, and so took `Sub.prototype` for an instance of
`Base`, and did not know the functions of a class's accessors, which a descriptor of a prototype gives; `tests/lies.ts`
walked a value's chain from the value itself, and took a class's prototype for an instance in the same way. Of the 941
programs 4 more are answered (cannot tell 384 to 380), none wrongly; most of the others that read a prototype store on one,
or call a method's `.call`.

**R2b, as built** (2026-12-22): what a program stores on a prototype of the program's classes, or defines there, under a
name that it writes. The prototype keeps it as any object keeps its own properties, and every instance of the class and of the
classes below it, and every prototype below, finds it where it has nothing of its own under the name (`inherited`,
`protosAbove` and `inheritsAt` in the kernel: a field that an instance is born with hides the prototype's): a read, an
accessor that runs on a read or a store, a call of a method, `in`, and a read under a name that nobody knows, for which an
instance and a prototype are looked up in the prototypes above (`lookedUp`). The rules are the classes' own for what is above
them (`readAbove`, `getterAbove`, `invokeAbove`), over the chain of prototypes. Left for a second part, below: a store on a
prototype under a name that is worked out, a delete there, and the prototypes of the library's classes. TypeScript types `C.prototype`
as a `C`, which it is not: where one stands in such a place the goal is open. Of the 941 programs 4 more are answered
(cannot tell 372 to 368), all four with such a prototype where a class is asked for; tsc-ts answers as it did, in the same
memory and within 2% of the time (the prover looks only at the prototypes that have been given something, and a step that
waits for one waits with those that wait for an accessor).

What R2 left out as it was first published, and what each of the three was: a question whose answer had been the same as long
as nothing but a class statement gave a prototype anything, and no prototype was a value. `super.m()` had rules of its own, for
what the classes above declare, and did not find what the program had put on their prototypes. The lowering took
`super.toString()` for the library's where no class above writes one. And what may change a property between a test of it and
the next read (`effect` and `unsteady` in `src/lower.ts`) asked whether an instance of the class with the accessor is there,
when the class's prototype runs the accessor too (`C.prototype.k`) and is no instance of it. Each was a wrong "proved". `super.k`
is now a read of the prototype of the class above, and `super.k()` an `invoke` on it that has a `this` of its own: four rules
where there were eight, and what a prototype comes to have in a later slice `super` has as well. tsc-ts answers as it did,
for 4% more instructions and the same memory, half of it for asking who runs an accessor (1,276 places there).

A fourth was found on 2026-12-23: where no class above has a `toString`, `super.toString()` was a text to the lowering and nothing
else. The library's runs the getter that the object has under `Symbol.toStringTag`. It is the borrowed method now
(`Object.prototype.toString.call(this)`), and so is what else all objects have.

What else deletes (found on 2026-12-22, while a rule for a delete was thought about): `Reflect.deleteProperty(C.prototype, "m")`
and a borrowed `pop` (`Array.prototype.pop.call(C.prototype)`) take a method away as `delete C.prototype.m` does, and the next
`c.m()` runs the method of the class above. The lowering had written `delete` for the operator alone, so both were a wrong
"proved" since prototypes became values. Every function of the library's that deletes from what it is given now writes it.

What the library reads of its own classes and instances without asking (found by a review of 524fc29). A program has no rule
for defining or storing anything on one of the library's classes (`Error.prepareStackTrace`, which V8 calls; `Promise.resolve`,
which `Promise.all` calls): the kernel's `definesOn`, `accessorOn` and `storeOf` now take the program and refuse them, also
under a name that nobody knows. What the library itself has given its classes the lowering writes with an instruction of its
own, `preset`, which the program's text never makes. Of an instance the model reads what the program has given it where the
specification does: `catch` and `finally` call the promise's `then`, which may be one of the program's, and what settles a
promise with one calls its `then` too; only a promise's own `constructor`, a value or a getter, has no rule, for `then` and
`finally` ask it for the species that makes the promise that they give (`ownConstructor` in `src/library.ts`).

**A `this` that is given, as built** (2026-12-22): `f.call(o, x)`, `f.apply(o, xs)`, `f.bind(o, x)` and `Reflect.apply(f, o, xs)`
of any function, where R5 had them for the library's methods alone (`withReceiver` in `src/lower.ts`). Of the 984 programs 81
had one of these and were refused for it, more than for any other single thing, and no rule of the kernel is new: a call has
had a place for its `this` from the beginning. What had to be decided is whose `call` it is. A function had nothing of its
own then, for no rule let a program give it a property, so the `call` of what was made as a function is the library's (since
it can be given one, that is called too: see below). Whatever else may stand before the dot, an object or an instance with a method of the name, or a
class with a static one, is asked for what it has, as in any `o.m()`. So it is with `xs.push.apply(xs, ys)`: an array, a text
and a number have nothing of their own under a name that is written, and what stands there is the library's (`methodsOf`). This
is asked only where what is read is called with a `this` somewhere, because an array's method that may be called with anything
makes less known in the rest of the program (`borrowedArrays`), and most objects that have `keys` or `values` have a field of
that name. Of a name of the library's (`Math.max.apply(null, xs)`, `console.log.bind(console)`) and of a literal with nothing in
it (`[].slice.call(x)`) the text says which function it is.

Two things about names came with it. A name that a constant holds (`const k = "push"`) is as good as one that is written. And a
method by a name that nobody knows gives, of a text, a number, a truth value or a symbol, something of the library's, if what
it is given is plain, so that only the objects and functions that may stand there are asked for all they have.

Without a rule are still: `call` on a class; the `call` of a function by a name that is worked out, and two of the three in a row
(`f.call.call(f, o)`); what an object, a date or a pattern has from the library, read as a value (`o.hasOwnProperty.call(o, k)`),
for there the kernel gives the object's own or something from outside; and functions of the library's that make what their
`this` is (`Array.from.call(C, xs)`). Of the 984 programs 31 more are answered (cannot tell 383 to 352), none wrongly.
The recorder had no name for a private method that is read and not called there, which looked like a fault of the checker
(`tests/rules/private_methods_as_values.ts`). tsc-ts keeps its answer: of its 779,000 instructions 317 are new.

**R3, as built** (2026-12-22): prototypes that change. `Object.setPrototypeOf` and `Reflect.setPrototypeOf`, `Object.create`
with an object and with descriptors, `{ __proto__: p }`, `o.__proto__ = p`, `Reflect.construct(C, args)`, `new.target`, and
`super` in the methods of an object literal have rules. What had to be decided:

- **What is made a prototype once is one from the beginning and for good.** `relink o p` says that the program has made p the
  prototype of o at some time, and o finds from then on whatever p has, and what p finds itself (`finds`), beside what its class
  gives it. A rule that knew when would need an order of instructions, which this kernel has nowhere. The certificate has for
  each thing the set of all that it may find something in (`links`), and the kernel sees that the set is closed; what reads,
  calls, stores or asks by a name asks those as it asks the thing itself.
- **No goal takes an instance that inherits from something else now**: neither one that has been given something else itself
  than the prototype of a class on the way up to the one asked for (that was let in with the second part of R2b), nor one of
  whose classes, up to there, has a prototype that was given another. Its methods may be another class's. The report says so
  (`Low, which inherits from something else since 7:1`).
- **`in` may come out either way for everything that was given a prototype.** So did `instanceof` until 2026-12-31. It says yes now where the class's
  prototype, or that of a class below it, is among what the thing finds, or an instance of one of them (`mayFindInst` in `Tables.lean`), and may still say
  no to all of them. An object of a literal and null say nothing of any class: what `Object.create(null)` or `Object.create({})` gives is an instance of none.
- **A function that gets another `prototype` before anybody can look never had the first one** (2026-12-31, `hasProto`): `function F() { }` and
  `F.prototype = p;` right behind it.
- **What a function makes has nothing above it while nobody can put anything there** (2026-12-31, `isBare` in `src/lower.ts`). Any `new` of a function of
  the program's was taken for something that gives an object another prototype, and with that every object of the program could be an instance of any class of the
  library's. `F.prototype = Object.create(null);` (path-to-regexp makes its dictionaries so) is none of that, and neither is a function whose `prototype`
  the program does not name: not as a property, a key, a class's field, or in a text, and it neither lists names nor asks for `getPrototypeOf` or `__proto__`.
  Before, a program that made such a name as it ran (`"proto" + "type"`, the first assumption above) was open all the same, by accident. It is proved now, on
  that assumption.
- **What `Reflect.construct(C, args, f)` makes inherits from `f.prototype` for the constructor of `C` too**, whatever stands there (2026-12-31, `below` in
  `src/library.ts`): the program's own functions and classes with what is static there, and an array or something from outside with anything.
- **To the kernel undefined and null are one value, and here they are two**: `o.__proto__ = null` leaves an object without a
  prototype, `o.__proto__ = undefined` does nothing. What is left without one still finds in the model what it found before,
  which is more than it does. But the accessor `__proto__` is itself something that an object inherits, from the prototype of
  all objects: a chain that ends before that has nothing under the name, so a read gives undefined, and a store makes a
  property that is called `__proto__`. That has no rule (`maySpell`); the lowering marks what may be without a prototype
  (`BARE`), and only where such a thing may stand is the store refused.
- **`super.k` is a read of what the method's home inherits from** (`home`, `protoOf`), in a class as in an object literal, so
  what a program puts there `super` finds. Where the class has none above it, that is what all objects inherit from.
- **`new.target` is the class of `this`** (`target`), or whatever `Reflect.construct` has been told to make something for (`newTargets`): until
  2026-12-28 the class itself was all that it was wrongly said to be then.
- **A test finds more than a class type means.** `Sub.prototype instanceof Base` holds, and so does it of an object made with
  `Object.create(Base.prototype)`, but neither is a `Base`. So a cast to which one of these may come is no longer one of those
  that a test makes good (`--tested-casts`): it is open, and what passes is told. Since R2 made prototypes values the
  first of these had been counted as tested, which was wrong.
- **What the library reads of an object it finds above it too**: the options of a function, the fields of a descriptor, what
  `JSON.stringify` and `console.log` call.

Without a rule are an array, a function, a class and what comes from outside, as the thing that is given a prototype and as
the prototype; a promise that was given another one, where it is waited for; and an accessor that is defined on an instance
whose prototype has changed, where the program names a class of the library's.

The recorder had to learn three things. An object is what it was when it was made, whatever it inherits from by the time that
somebody looks (`tests/lies.ts` had to learn the same of the classes whose fields it asks an object for). The test that it
puts in for a cast has to be `instanceof`, and had been a question for the model's name of the value. And what a derived
class's constructor was given has to be written down before the arguments of `super(...)` are worked out, for one of them may
assign the parameter; a random program found that, and it had nothing to do with prototypes.

Asked of it: a grammar of random snippets (`linked`), in which each object says in its constructor which class it is of,
44 faults in the checker and 27 in the kernel. Of the 984 programs 22 more are answered (cannot tell 352 to 330), none
wrongly, and tsc-ts keeps its answer.

**The second part of R2b, as built** (2026-12-22): the prototypes of the library's classes, what a prototype is given under a
name that is worked out, and what it loses. It came after R3 because what is lost needs R3's facts.

- **The library's prototypes are values as a class's are** (`Error.prototype`, `Object.getPrototypeOf(new Map())`, and those
  of the program's classes below them). What the library has put there are the functions that are written here for the class
  (`src/library.ts`), and texts under `name` and `message` for an error (`texts`). So `Map.prototype.set.call(m, k, v)`, a
  getter out of a descriptor and an object that inherits from `Error.prototype` go by the rules that were there. The library
  looks on these prototypes itself, where no instruction says so, and so nothing is stored, defined or deleted on them, and
  they get no other prototype (`storeOf`, `definesOn`, `accessorOn`, `lossOf`, `relinkOf`). What a program puts on the
  prototype of its own class below one of them the library finds, for it calls it by its name (`new Map(entries)` calls `set`).
- **A generator inherits from its function's `prototype`, and an iterator from an object without a name**: `hidden` says so of
  the classes that stand for them here, and `Object.getPrototypeOf` of one has no rule.
- **A name that is worked out may be any**: a prototype keeps what it is given so where any object keeps it.
- **What a prototype has lost is looked for in the class above it.** The model cannot take a method away (a "may" fact stays),
  so `delete C.prototype.m` says that the prototype of the class above has been made the prototype of `C.prototype` anew
  (`lossOf`, `deleteProto`): from then on everything is looked for there too, beside what C has. That is more than there is,
  for every name and not for m alone; a fact for each name would have to go through every rule that finds something. Where
  there is no class above there is nothing (`deleteTop`), but for the names that all objects have from the library, which
  stand there under no name that the model has: that has no rule. What the class has not declared changes nothing by going.
  The prover looks for what is found elsewhere only where a program changes prototypes, which costs time; when it comes to
  such a delete in one that does not, it begins again and looks (`LOST`).
- **An instance that has been given the prototype of a class above its own is still one of that class.** The constructor of an
  error class does so in most programs that extend `Error` (`Object.setPrototypeOf(this, Base.prototype)`), and does it to the
  instances of the classes below as well. A goal for `Base` takes them now, one for the class below does not, for they have
  none of its methods left. That a class's own constructor sets it right again afterwards the model does not see, having no
  order. For this the certificate says what a thing was given (`links`) beside all that is found from there (`finds`): the
  first is what a goal asks, and it had been open after every delete in a class two below.

Two wrong answers of the published version were found on the way, both of a "never reached": the `constructor` of an async
generator is an object under Node and had been the class, a function; and `console.log` makes a text of the `name` and the
`message` of whatever inherits from an error, which runs their `toString` where the thing was not made as an error.

A review by someone who had not written it found eight more causes of a wrong "proved", five of them in the published version
too (*), and a ninth came out while they were mended:

- **A value that stands in an accessor's place** (*). `Object.defineProperty(C.prototype, "k", { value })` takes the place of an
  accessor `k` that C or a class above declares, and what is stored under the name then is the object's own. The rules gave it
  to the setter alone, unless the object had something of its own there. Now a store reaches the object too where a prototype
  above it has been given a value under the name (`setInherited`, and `storeOk` in the kernel).
- **The symbols of the library** can be had from its prototypes (`Object.getOwnPropertySymbols(Date.prototype)`), and what is
  put under one of them the library calls where no call is written. Listing those of a prototype of the library's has no rule,
  as with those of a function.
- **What is counted** (*). `TextEncoder` and `TextDecoder` are the only classes here whose members a copy takes along, and whose
  instances have something under symbols; copying one has no rule. And a descriptor that says `enumerable: true` makes a method
  or an accessor that a class declares one that is copied (`defined`).
- **What printing asks** (*): `name` of a prototype below `Error.prototype`; what a class below one of the library's has put in
  the place of `buffer` or `encoding`; and for a `%o` what stands on the prototypes.
- **`finally` borrowed for what is no promise** makes an object of the class that this finds as its `constructor`: no rule.
- **What every object inherits from** (*) comes from `Object.getPrototypeOf({ })` as something from outside. Of data from outside
  a program may delete, store by a number, and call `push`; done to that it changes every object. A program that asks what
  something inherits from has no rule for these three on something from outside. (Since "Code that nobody has read" it is a
  value of its own, and these three have no rule for that one alone.)
- **A function that was deleted from an object of the library's** (*; `delete Math.max`) was still taken to be there.

The reviewer's random programs found the first, and those of `tests/snippets` had not: the grammar `linked` puts values over
accessors now, and makes what is declared one that is counted.

A second review, of the slice after this one, found three more that the published version has as well:

- **What there is from the beginning stands in no certificate**: a class's `name` and `length` and the `constructor` of its
  prototype are given to who reads them, and are nobody's property. A descriptor that says `enumerable: true` of one, and
  nothing else, makes it one that is copied; now it puts it there (`defined`).
- **Node shows a prototype that nobody has given it to show**, where no `constructor` names the object's class: a getter runs with
  the prototype for its `this`.
- **What nobody catches becomes a text where showing it throws**: its `stack`, or its `name` and its `message`. The recorder had
  not seen that, for it wrote down what it knew when the program ended, and Node shows what nobody has caught after that. From
  then on it tells at once whatever is new, and a program of `tests/rules` may say that it ends early.

What was looked through after that is what Node runs to print and to say that an argument is wrong. An instance of a class below
each of the library's is printed in `tests/run.ts` now, and the names that Node asks for have to be those of `src/library.ts`.
And a grammar of random things to print (`shown`: accessors, methods and values under those names, on what is printed, on what
that holds, on the prototypes of both and on their classes) found two more in its first minutes, published as well:

- **`%o` shows a class with its `prototype`, and that with its `constructor`**, and asks both what it asks of everything. (Later the
  same grammar found that it does so where an object inherits from the class itself: it shows what stands on that with the object.)
- **A promise that has been rejected is shown with why** (2026-12-30). What was thrown was not among what is printed with it, so a
  `[Symbol.hasInstance]` or `[inspect.custom]` that Node asks there was wrongly said never to run.
- **An object is shown with the first class on the way up whose name is not ""**, one that an accessor called `constructor` hides
  included, and what that class gives for its name becomes a text. The rules asked the class that the object itself finds.

Without a rule still: an accessor on the prototype of a class below the library's, or under a name that is worked out; and
`Object.prototype`, `Array.prototype` and `Function.prototype`, which are no class's that is written here, as values. Asked
of it: 87 new faults in the checker and 14 in the kernel, deletes and the library's prototypes in the grammar `linked`, and
of `tests/tables.ts` what is found under each name once it has been deleted. Of the 984 programs six more are answered
(cannot tell 330 to 324), none wrongly; tsc-ts keeps its answer, its time and its memory.

**A function is an object, as built** (2026-12-22): what `new` makes of a function, its `prototype`, and what else a program puts
on it. (Until then `new` of a function had no rule, nor had anything that is stored on one.)

- **What `new` makes of a function is an object and no instance.** It is the object of the place where `new` stands, as a literal's
  is that of the literal; the function gets it for `this`; and it finds more in whatever stands under the function's `prototype`,
  as if it had been given that by `Object.setPrototypeOf` (`newObj`, `newCalls`, `newLinks`). If the function returns an object
  that comes as well (`newGives`). No goal for a class takes such an object, whatever its `prototype` is.
- **The kernel is told of each function what `new` makes of it** (`Makes` in `Program.lean`), for the text shows it: an object, of a
  `function`; nothing, of an arrow function, a method or an async function, for the call throws; nothing of a generator, whose
  `prototype` nobody follows; and of one of the library's functions there is no rule.
- **`new` of what `bind` gives is written out** (`construct` in `src/library.ts`, 2026-12-28): the kernel has no rule for it either (`Makes.bound`). The
  code of a bound function is called with a `this` that nobody else has, an object that is born with a name of the checker's own (`ANEW`), and does
  `new` of what it was made of, with the arguments bound and given. Under its `prototype` stands nothing but what the program puts there. A text
  will not do for that `this`: the name of any function that goes out is one, so that code from outside would have it as well.
  Only a program in which the types tell of a function's `bind`, or tell nothing, has its `new` taken apart like this (`bindsOne`): in tsc-ts,
  which has a method of its own called `bind`, 7,777 values more were open otherwise, as a call is not known to write to new things alone. If a
  cast hides that a `bind` is that of a function, `new` of what it gives has no rule.
- **A `function` has a `prototype` from the beginning on**, an object with the function for its `constructor` (`fnProto`, `fnMade`),
  and may be given another. As everywhere, what stood there once stands there for good: an object that was made before still
  finds what is put there later, which is more than it does.
- **What else is put on a function is kept as with any object.** Its `name` and its `length` cannot be stored either, but the rules
  say that they are, which is more than there is. The library reads its own functions itself, so nothing may be put on those,
  as with its classes. `f.call(o)` is written out as the call that it makes, and what a program puts on the function under
  `call`, `apply` or `bind` is called as well; an accessor there has no rule. `bind` itself asks the function for its `length` and
  its `name`, which may be accessors, and printing one shows the object that its `name` is.
- **Type arguments behind a function that is not called with them** (`const f = pair<number, string>`) leave nothing, as a cast does (`src/around.ts`).
- **What a function is called is a text, and how many parameters it has a number** (`ofFunctions`): `C.name`, `f.length`,
  `x.constructor.name`. No store changes them, so that nothing else is read there, unless the program anywhere has a static member of
  that name, defines one or deletes one, or does so under a name that is not known; then it is left at what is said of any object. So it is
  for a function from outside, to which that may have been done. It is said where a member is read. Where a type asks for it
  (`(x: { name: string }) => …`, given a class) the kernel finds nothing under the name, and the goal is open.
  `tests/snippets/titled.mjs` asks random functions and other things for both, in programs that do one of these things or none.
- **In a function `new.target` is the function or undefined**, or what something is made for, as in a class. Whether `new` has called it is a question of the call, and the
  contexts do not say it.
- **`x instanceof f` may come out either way for any object.** What stands under `prototype` when it is asked nobody knows. Where
  there is no `prototype` the question throws.
- **A timer gives its function back** (`setTimeout(f)._onTimeout`), so one with something on it has no rule there.

The first try put these facts on every function, which cost tsc-ts 23 MB. They are there now only where the program says `new` to
something that is not named as a class, or takes the name `prototype` for a property of such a thing (a variable called so, or
a text that is compared with it, as a compiler has them, is not that): what else a function may be asked for has a rule anyway.

Without a rule are still: a class that extends a function (which has one now, below); `Reflect.construct` with a third argument; an array, a function, a class
or something from outside as a function's `prototype`, as for any object; and the names that a function has itself
(`Object.getOwnPropertyNames(f)`), `prototype` among them. Asked of it: 47 new faults in the checker and 13 in the kernel, the
functions of every kind in `tests/tables.ts` and in the random programs of the IR, and a grammar of random snippets (`made`). Of the
984 programs 23 more are answered (cannot tell 324 to 301), none wrongly; tsc-ts keeps its answer and its memory, and takes 1% longer.

**Names that are worked out, as built** (2026-12-23): members of classes and literals whose names the program works out,
`arguments`, and what an object says of itself under the library's symbols. (Until then a program with one of them had no
answer.)

- **A member whose name is worked out stands under every name that this may spell.** A method and a value are defined there as
  `Object.defineProperty` does it. An accessor needed an instruction of its own (`accessorIndex`): the kernel keeps it under a
  name that no property has (`anyName`, and `numbered` where the name can only be a number's or a symbol's), and every question
  for a name looks there as well (`under`). A function can get none so, for its `call`, `apply` and `bind` are written out as
  the calls that they make.
- **What a getter gives may be called.** `o.m()` with an accessor `m` runs that and calls what it gives (`invokeGets`); if that
  is one of the library's functions there is no rule.
- **`arguments` is one object for every call, there from the beginning on.** It has what the parameters were given, and what
  came beyond them, by numbers; asking for its `callee` throws. An arrow function sees that of the function around it. What is
  stored in it does not come back into the parameters, for modules are strict. In a script that may not be strict it does, and
  `callee` is the function: there is no rule for either (`sharesArguments`).
- **Six of the library's symbols are names** (`SYMBOLS` in `src/ir.ts`): those of the two kinds of iterators, `toPrimitive`,
  `toStringTag`, `hasInstance` and `isConcatSpreadable`. Where the program puts one in a variable, every symbol that nobody knows may be it
  (`aliased` in `src/lower.ts`).
- **`[Symbol.toPrimitive]` is asked beside `toString` and `valueOf`** wherever an object becomes a primitive (`coercers`). It is
  told which one is wanted, and that is one of three texts in a place of the module's own (`hint`). **`[Symbol.toStringTag]`** is
  asked by the library's `toString`, and by printing.
- **`x instanceof C` calls what C has under `[Symbol.hasInstance]`** (`instance` in `src/library.ts`), which may say of anything
  what it likes: in a program that names the symbol, `instanceof` tells nothing of `x`.
- **Node asks for these names too when it prints**: a thing for its tag, and each `constructor` on the way up whether the thing is
  an instance of it. The grammar `shown` found that, and that Node makes an object of its own to show a `TextEncoder` by.

Without a rule are still: an accessor that a function gets under a name that is worked out; the other symbols (`species`,
`unscopables` and so on), and `const { iterator } = Symbol`; `instanceof` with what `bind`
made, in a program that names `hasInstance`; a private name in a literal; and `arguments` in a field's initializer or a static
block, where TypeScript does not take it either. Asked of it: 76 new faults in the checker and 22 in the kernel, the names in
`tests/tables.ts` and in the random programs of the IR, and a grammar of random snippets (`worked`). Of the 984 programs 31 more
are answered (cannot tell 301 to 270), none wrongly; tsc-ts keeps its answer, its time and its memory.

**`using`, as built** (2026-12-23): `using x = v` asks v for its `[Symbol.dispose]` and calls it for v (`disposed`), `await using` for its
`[Symbol.asyncDispose]` first, whose promise it waits for.

- **When that happens needs no word**: at the end of the block or of the round of the loop, whichever way that is left, and it stands where the
  thing is declared. What a test inside of the block has found out holds no longer than the block, and between a test in front of it and a
  read behind stand both places.
- **What is thrown there may come with what was being thrown before**: an Error whose `error` and `suppressed` may be whatever is
  thrown anywhere, as an AggregateError's `errors` are.
- **An iterator and an async generator have one from the library**, which calls their `return`.
- **`DisposableStack` and `AsyncDisposableStack`** (2026-12-28, `stackOf` in `src/library.ts`) keep a function for each thing that `use`, `adopt` and
  `defer` are given, and call them when they are disposed of: so what a test has found out before `defer` holds behind it, and not behind `dispose`.
  Each of the three is told apart by where it is called, as a promise's `then` is, or what one adopts would go to the function of another. `move`
  gives a new stack with the same functions. An error that comes with another one is a `SuppressedError` now, a class below `Error` like the rest.

The other symbols that came with it: a variable may have the name of one (`const asyncIterator = ...`), which no property has got; one that Node does
not have (`Symbol.observable`) is undefined; and `Symbol.species` is a symbol like one of the program's as the name in a literal, for whatever the
library would ask for it, an array, a promise, a buffer or a pattern, has the library's own constructor or no rule. **Who gives one of
those a constructor of the program's, or lets a class extend it, has to follow what stands under `Symbol.species` there.**

Asked of it: 10 new faults in the checker. 5 programs are proved by it.

**Small forms, as built** (2026-12-23):

- **`import(name)`** of what no module of the program's or of Node's can be (`cloudflare:workers`): it comes from outside, or the promise is
  rejected. Under a path or a bare name may stand a module of the program's, and what Node's have is known by their names: neither has a rule.
- **A name that nothing declares** may be assigned: in a module that throws, and in a script it is a name on the global object from then on.
- **A class whose name is assigned** has what is static itself (`classLike`): until then it was put on whatever the name stood for.
- **An accessor where the program gives something another prototype**: all that has got one passes the test for an instance of any class, so
  every accessor there was refused as one of the library's. Its classes have a mark now that their instances alone find (`THEIRS`).
- **`Object.getOwnPropertyDescriptors(f)`** shows a function's `prototype`.
- **`Object.getOwnPropertySymbols(x).length`** gets hold of no symbol, so x may be one of the library's own things.

Without a rule stay: an own property with the name `__proto__` (`{ ["__proto__"]: x }`), which the kernel has not got: a spread copies it and
`Object.assign` gives another prototype by it; `prototype` of a generator function, which it has not got either; and an accessor on a
thing of the library's own, which the library may read itself. Asked of it: 10 new faults in the checker. 6 programs are proved by it.

**Code that nobody has read, as built** (2026-12-23): what comes from outside and what goes there, `Proxy`, and the library's functions
that have no rule. (Until then whatever could have handed a function or an instance to such code had no answer.)

- **What has gone out stands at one place** (`out` in `Program.lean`, E here), and what comes from outside is something of its own
  or any of that. A call of something from outside hands it the `this` and the arguments, a store into one of its things what is
  stored there, and it catches what the program throws.
- **What it does with E the lowering writes out** as if it were a function of the program's (`fromOutside`): it reads what is there
  under any name, through accessors too, and what each thing inherits from; calls all with all, for `this` and for the
  arguments; says `new` to it; stores all in all; throws, and catches. What that gives is E's as well. The kernel has no rule
  for this, and what it is taken to do can be read in twenty lines. They are written only for a program of which something
  goes out that is more than plain, which is seen when the program has been looked at once: then it is lowered again, until
  the certificate says nothing that the lowering has not reckoned with (`mistaken` in `src/check.ts`). Of tsc-ts nothing goes out that would ask for it.
- **All such calls of a function are one context** (`outer` in the certificate). Told apart by what they hand over they came to
  thousands, and none of them knows more than the others. What a call hands over and gives the kernel looks at once for all
  that enter one context (`callAll`): a program of 55 lines in which 234 things go out has two million such calls, and with
  each of them looked at by itself its answer took 46 seconds instead of two.
- **A function that has gone out may be called with anything.** So its parameters and its `this` are open where they are typed
  with a class. That is no fault of the checker's: nobody has read the code that calls it.
- **What the library keeps is a place of its own** (`kept`, K): the function of a timer, a listener. The program can find it again
  (`setTimeout(f)._onTimeout`), but nobody calls it with more than the library does.
- **What comes from outside may be an instance of a class of the program's**, where the class has gone out: `x instanceof A` lets it
  through, and `x` is still something from outside, which no class type takes. What such code has made of a class below one of
  the program's is that too. But the program's constructor runs for it as well, and its methods find it at `this`: so what such
  code makes with `new` may have another `constructor` and another prototype than the class has, and `new.target` is a class of
  theirs, or the proxy through which it was called (`madeThere` in `src/lower.ts`).
- **Whether anybody else's code is there makes a difference.** In a program that calls only what is known here, a thing from
  outside is the library's, and its `map`, `concat` or `on` do what the library's do (`outsideCalls`). Where there is code that
  nobody has read, they may do anything (`strangers`): a stream has a `map` that gives a stream.
- **A function of the library's without a rule is such code** (`unwritten` in `src/library.ts`), called by its name or handed on as a
  value. Every name of Node's modules is known by its path, for some do more than that ("What is trusted").
- **Of some of them more is known than of such code**: what `Uint8Array` makes has rules, so has `Buffer.from`, and functions and
  iterators inherit from what `Function` and `Iterator` have. As a value such a function is one of the library's own things
  (`isKnown` in `src/node.ts`): what a program puts on it or on its prototype, or makes that inherit from, would change what
  the rules say, and has none.
- **What fills or changes what it is given may be given a class's prototype.** `Array.from` and `Array.of` put their elements on what
  their `this` makes: a program that has one as a value, or calls one for something, is taken to do so wherever such code says
  `new` (`fills`).
- **A function of the library's is there once**, and something from outside may be another name for it: after `[].push.k = v` there is
  something under `Array.prototype.push.k`. In a program that puts anything on a thing from outside, itself or by a call of such code
  for one (`puts`), every function of the library's that is read may be something from outside as well (`alsoPut`).
- **What is called for an array of numbers or for one of the library's own things may put a name on it** (`EventEmitter.call(bytes)`), and
  these have no names here. So a call of something from outside with one of them for its `this` has no rule (`named` in
  `src/check.ts`); any other array keeps what it is given. Only the certificate knows where that is so, and the kernel does not ask. What the language itself has and is called by its path puts
  nothing there (`OF_THE_LANGUAGE`). `call`, `apply` and `bind` themselves are the exception: as a value, one of them is called for a function and calls that
  for its first argument (`most.call.apply(most, [Map, 5])`). So where the program has got hold of one, by its name or by one that is
  worked out, a call of something from outside for something from outside has no rule either, if any of these things is handed on anywhere.
- **A proxy is something from outside, too** (since 2026-12-28 only one that somebody else may get hold of: see below). Its target has gone out. Its handler has not: whoever does something with the
  proxy, its traps are called with the handler for `this`, the target, any name, and anything that has gone out, and what they
  give comes out of the proxy (`proxied`). So a proxy passes `instanceof A` and no type takes it for an A, which is what the
  slice R4 above wanted a sort of value and a rule for each instruction for. A proxy of a prototype, or of one of the library's own
  things, has no rule: what is stored through it is stored there.
- **A trap is told the library's symbols**, for whoever asks the proxy what it does asks for them: `Symbol.toPrimitive` where it
  becomes a text, `isConcatSpreadable` where it is added to an array. No text of the program has them, and what a handler stores
  under one may say of an object what it is (`o[k] = f` in a trap, and then `x instanceof o`). So a program with a proxy has a place for
  these symbols (`saying` in `src/lower.ts`), and what is stored under a name that may come from there stands under each of them
  (`sayThemselves`).
- **A class's prototype may get anything where such code has it**, accessors too, in a program that gets hold of one anywhere
  (`changes`). It mattered once by which way it had gone there, but there are too many: a list, a promise, what a function throws.
- **Something new below an array, a function, a class or a thing from outside** (`Object.create(xs)`, `{ __proto__: f }`) is one
  more thing from outside (`below`). So is what an accessor gives that comes from there, and it gets the object that it is asked
  for.
- **What a text of JSON says is known where the program writes the text out**, and any other says primitives, objects and arrays.
  `process.env` has texts alone, whatever is stored there.
- **Names that the library lists** are the texts that a program makes, and those two of the seven that may stand there. A
  function has a `prototype` among them, a class's prototype a `constructor`.
- **What a test has said of a property holds until somebody may have stored there, and code from outside may do that wherever it is
  asked for anything.** `if (o.p === undefined) { x.now; f(o.p); }`: the getter of a thing from outside runs, or its `toString`, its
  iterator, a trap of a proxy, and calls what of the program's it has got hold of; and so does `console.log`, which puts a
  listener on its stream and calls the one that wants to know of such. So whatever is asked for something between a test and the
  read behind it is asked whether it comes from there (`looksInto`, `runsTheirs`), and there is a place that has something in it
  where the program has given such code anything to call (`ours`). What it has got hold of itself it may have given an accessor,
  which gives something else at every read: of that a test says nothing at all (`unsteady`). A thing of the library's does more by
  itself than its name says: `url.hash = o` makes a text of `o`, and `re.flags` asks for `re.global`, which the program may have given an
  accessor. Such a store or read counts as running anything, in a program that has stored an object in something from outside, or has given
  something from outside an accessor or another prototype (`writeRare`).
- **What shows itself** (`shownByItself`): Node asks what it prints how that is to be done, under `inspect.custom`. The program gets that
  symbol by its path, out of a pattern, by a text (`Symbol.for`), out of a list. So whatever is stored under a name that is worked out
  and may be a symbol is stored under that one as well, where something is printed (`showThemselves`).
- **What a module of Node's has under a name** may be a function, an object, or a text or a number, which is asked for by its path
  when the program is read (`kindThere`). A text may be another one on another machine, or none.

What was a wrong "proved" on the way, and was found by reading and by programs that were written to bring it about: a name out of
`getOwnPropertyNames(A.prototype)` or out of JSON under which something is stored, where the program never writes that name;
`util.inherits`, which was taken for a function like any other as long as no program here had named it; and
`(() => 1).call.call(Object.setPrototypeOf, Object, o, B.prototype)`, in which the function gets to the library by a way that no text
shows. Hence the lists of what does more, and hence every module of Node's is known by name. And `new.target`: the class itself,
until the random programs written for this slice (`handed` in `tests/snippets`: real code from outside that plays with whatever it
gets, and proxies with random traps) called a class through a proxy; reading on from there found the class of theirs below one
of the program's. In the 2,000 snippets after that nothing was missing, and three more were found by reading: what a test had said of
a property, a text of a module's that was taken for an object, and `inspect.custom` under another name. No snippet had a test,
something in between and a read; the grammar has that now (`again`), and lists of ways to write each of the three, 1,200 programs, were
run besides. A fourth came and went on the way: a proxy of something from outside, whose traps run though nothing of the program's
has gone out. The fifth stayed longest: `const f: any = Uint8Array; f.prototype.other = x` was a store on something from outside, and
`new Uint8Array(1).other` was undefined all the same. It showed when faults in the checker that no test noticed any more were
looked at one by one: a rule that is missing was a refusal before, and is an answer now, a worse one.
Looking on from there found more of the kind before any of it was released: a name put on `[].push`, on an array or on what all
arrays inherit from by a constructor of Node's, a prototype thrown to such code. The recorder could have shown the first. It took a
function of the library's for what the certificate said, and now asks as well whether something may have been put on it, and it
tells the library's own things from what else comes from outside.

Where much goes out and each of it may have any function for an accessor under any name (a trap `defineProperty` that hands on
to `Reflect.defineProperty` is enough), each read is one call for each two of them, and that for each of the names that it may ask
for. One of the snippets did not end in eight minutes. Where a thing has more than eight a step of its own goes through them, once
for all those names (`accessAt` in `src/prove.ts`), and it takes nine seconds. The kernel had the same to do, and took a minute for
what the prover had found in two seconds. It looks once at what many things have in common now: what a thing gives under any name is a set
that the certificate says (`anys`) and the kernel checks by itself, and where more than thirty-two things are asked for a name the
lists that they have there are gone through, most of them once (`getEach`, `invokeEach`, `getAnyEach`). A way that asks more than so much of
the prover it gives up (`LOOKS` in `src/prove.ts`), and tries one that tells less apart. One value that stands for all that has gone
out would do away with the rest; the certificate has none.

Without a rule are still: a class that extends something that is no class, and one whose constructor returns a value (which has one now, below); the
library's prototypes and namespaces, asked for what is not written here (`globalThis.f()`, `Object.prototype.k = v`); a module
as a value; a symbol of the language's that is not written out. Asked of it: 240 new faults in the checker and 32 in the
kernel, and the grammar `handed`. Of the 984 programs 98 more are answered (cannot tell 270 to 172), none wrongly.

**What an array has under a name, as built** (2026-12-23): `m.index` of a match, `list.extra = v`. (Until then such a store had no
rule.)

- **It is kept apart from the elements.** Whoever goes through the array (a loop, a spread, a rest parameter, its methods)
  finds the elements alone, and whoever lists its keys, copies it into an object or describes it finds both. So the
  certificate has two sets for what stands where nobody knows: under any number, as before, and under any other name
  (`looseOf`). What a number, undefined or null spells is always a name of an element (`namesElement`): `xs[-1]` and `xs[0.5]`
  are among them, which is more than is true.
- **It was given nothing under a name that every array has** (`arrayKeeps`): what `push`, `for..of` or `String(xs)` do is written out where
  they are used, and nobody asked the array for a `map` of its own. So there was no rule for `xs.map = f`, nor for a name that is worked
  out and may be such a one (they have one now, below). `toJSON`, `then` and `next`, which no array has, are asked for as of any object.
- **Code from outside may put anything it has on an array** and on an array of numbers (`putNamed`, `numsGiven`), but under those names.

Asked of it: 27 new faults in the kernel and 10 in the checker, the tables, the random programs of the IR, and the grammar `handed`, whose code
from outside gives arrays names now. Of the 984 programs 18 more are answered (cannot tell 173 to 155, before the functions of the library's were followed), none wrongly.

**What stands in place of an array's method, as built** (2026-12-23): `xs.map = f`, `xs[k] = v` with a text that nobody knows, also where it
is defined and in the trap of a proxy (`Reflect.set(t, k, v, r)`).

- **A text may be any name**: an element's, one that every array has, its length, or another. What is stored so gets to all four
  (`takesAny`), and as a length it is asked for a number. What stands under a name that arrays have is kept apart from the others (`taken`,
  and TAKEN in src/ir.ts), for only the program puts anything there: that code from outside does not is assumed, as before.
- **The program is written again for it.** The certificate says whether any array gets something in place of what every array has
  (`given` in check.ts, `Meant.owns`). If one does, whoever calls an array's method calls what the array has itself as well (`ownly`): also
  who reads the method first, `String(xs)` its `join`, `toLocaleString` that of the arrays inside, and `Buffer.from(xs)` its `valueOf`. That
  some other place asks for one the rules cannot say, so this list is trusted, like the rest of what the library does.
- **A text of an array is the kernel's** (`arrayCoercers`): wherever one is made of it, its own `[Symbol.toPrimitive]`, `valueOf`, `toString`
  and `join` are called.
- **A proxy without a trap hands all on**: what the program stores on something from outside is taken for stored on every array that has gone
  out, in a program that names `Proxy`. (That code from outside puts nothing there itself is still assumed.)
- **Not under one of the language's symbols** (`xs[Symbol.iterator] = f`): each loop, spread and pattern would have to ask for it. A
  proxy's trap may be told one and store under it, so what the program names anywhere, or a trap is told by the language, counts, and so
  does what `Object.assign` and `Object.defineProperties` copy. Nor
  under `constructor`, by which the array's methods choose what they make.

Asked of it: 9 new faults in the kernel and 20 in the checker, and a hundred small programs beside Node.

**The rest of `super`, as built** (2026-12-23): `super.k = v`, `super[k]` with a name that is worked out, and an accessor in what is
static. All of it is the lowering's, and the kernel knows nothing more than before.

- **`super.k = v` is not `this.k = v`.** What it asks for a setter is what stands above the method's home. Where nothing there has one
  `this` gets a property of its own, and an accessor that its class has under the name is not asked. The IR says both of every
  such store (`superStore`): which it is depends on what stands above when it runs.
- **What stands above is walked through, one after the other** (`allOver`): the setter may stand two above, and have come there
  by `Object.defineProperty`, which no instruction for a class knows.
- **A name that is worked out may be any that is there.** `super[k]()` may call what all objects have from the library, and that
  asks `this`: a getter under `Symbol.toStringTag`, a `toString` of its own (`LOOKING`).

Asked of it: 22 new faults in the checker, every form in which something is stored (`tests/forms.ts`), and stores through `super` in the
grammar `classes`.

**The library's prototypes as values, as built** (2026-12-23): `Object.prototype`, `Array.prototype`, `Function.prototype` and those of the
primitives, and of the other classes that every engine has and nobody has written out here. The kernel knows nothing new.

- **Such a prototype is one of the library's own things**, as `Object.getPrototypeOf([])` was before. It can be read, compared, kept, handed
  to functions of the program and asked for its methods. What is stored on it every array and every object finds: that is told below.
- **Code from outside is not to have it.** Such code may do with it what the program may, and nobody would see it. What the program hands
  to such code, puts into something that has gone out, gives back to it or throws at it is looked at for the library's own things
  (`fromOutside`), and where it has got one the answer is "cannot tell" (`named` in src/check.ts). The same goes for a function of the
  library's without a rule, and for what a proxy's trap gives (`holding`). That last was a fault before: a trap could give away
  `Object.getPrototypeOf([])`, and what was stored on it then was taken for something stored on a thing from outside.
- **What is made from one by `Object.create` is an object of the program's** that finds more above it. The methods it has from there put
  things on it (`Object.create(Array.prototype).push(x)`), and so code from outside has got hold of it.
- **A method called for the prototype by its path** (`Array.prototype.push(x)`) puts its arguments on the prototype. It had none for its
  `this` before.
- **What an array has lost it finds in `Object.prototype`.** Only `toLocaleString` is another there: it asks for the array's text, and that
  asks each element for its `toString`. Nobody had followed that before. All the others give what the arrays' own do, or throw.

Refused still: `WeakRef.prototype`, `EventEmitter.prototype` and the like, whose class is code that nobody has read, so that they can be got
from there without anyone knowing them for the library's; and to make such a prototype the prototype of an object that is there already, for
which the kernel would need a rule.

**What a program puts on the library's own things, as built** (2026-12-23): `Object.prototype.k = v`, a getter for `Array.prototype`,
`Promise.k = v`. Everything may find that. The kernel knows nothing new, for what it would have to know is said in the program that it gets.
In such a program it was wrongly lost until 2026-12-30 that undefined had been put into a map, a set, a promise or a generator (the note of it was written only
where nothing of the kind is looked for everywhere). Every other batch of the random snippets is such a program now.

- **There is one place for each name** (`withCommon` in `src/lower.ts`), with one for its getters and one for its setters. What is stored on
  any of the library's own things, on one of its classes or their prototypes, goes there. Every read, call, store and test by the name is
  written with what stands there beside what it was, for whatever is asked, and so is every one by a name that is worked out. What inherits from
  what nobody asks: an array's `k` may be found in an object. That is more than is true, and costs nothing in programs that do no such
  thing. An extra prototype of everything in the rules would have said the same, with a case in each of thirty rules and their proofs.
- **Which names these are the certificate says** (`Meant.common`). The program is written without any first. Where something of the library's
  gets a name for which there is no rule the program is written again with that name. If one is overlooked the kernel still has no rule for it,
  so nothing depends on that search.
- **Only names that the library itself never looks for** (`isFree` in `src/common.ts`): none that anything of the language has, none that
  TypeScript's declarations of it have or those of the web's options, and none of Node's options that are known here. Otherwise
  `Object.prototype.get = f` would be in every descriptor. Beside a module of Node's there is no such name, as nobody has a list of what those read.
- **A test of such a name says nothing** of what it asked, and a property that has it is read anew each time. A class's own field by the name may
  still be taken for what everything has.
- Code from outside finds it too, so it has gone out.

Refused still: an index or a symbol on one of these (`Array.prototype[1] = v`: every method of an array finds it in a hole), a name that is put
together as the program runs, and `Object.assign(Object.prototype, o)` and `Object.defineProperties`, which take the names out of an object.

Asked of it: 25 new faults in the checker.

**The length of an array, defined** (2026-12-23): `Object.defineProperty(xs, "length", ...)` does to an array what `xs.length = n` does: the
value is asked for a number, and whoever gives it an accessor gets an error. An array of numbers has its length from its prototype and
gets a property of its own that hides it (below).

**An array's accessors, as built** (2026-12-23): `Object.defineProperty(xs, 0, { get, set })`, under any name. The kernel has none for an
array, and needs none (`ofArrays` in src/library.ts):

- **What the getter gives stands in the array**, under the name. So every method, loop, spread and pattern finds it, and the getter is
  called once where it is defined, for no instruction has a time.
- **The setter is called with all that the array may have there.** What is stored stays there as well, which is more than is true.
- **It may run wherever an element is read or stored** (`effect`): what a test has said does not hold beyond a loop over an array, a
  pattern, a spread, a method that only compares the elements, or the next step of an iterator, in a program that gives anything an accessor under a number.
- **Its `this` is the array.** Where something else asks, there is no rule: what inherits from such an array (`named` in check.ts) and
  `Reflect.get` and `Reflect.set` with a receiver. Code from outside, a proxy among it, finds the functions on the array under names of
  their own (ARRAY_GETTERS), and so does a descriptor.

Asked of it: 12 new faults in the checker, and 60 small programs beside Node.

**What an array of numbers is given by a definition** (2026-12-23) is there as if it were stored: a primitive, under a name that is written
out. A read of its `length` gives a number, so only a number may be defined there, by a descriptor in which one sees a `value`
(`onNumbers`). A store to a private member that it does not have is an error, and gives it none. Refused stay an object or a function
under any name, an accessor, and a name that is worked out.

**Functions, classes and `Object.prototype` as prototypes, as built** (2026-12-23), of an object, an instance or a class's prototype:

- **A function and a class of the program's are objects like others here** (`relinkOf`). Whoever inherits from one asks it for each name as it
  would be asked itself, and where that has no rule (`prototype` of a generator) there is none. No other rule and no proof changed.
- **`Object.setPrototypeOf(o, Object.prototype)`, written so, gives `o` a new empty object** (`atTop` in `src/lower.ts`): all that such a one
  has it finds up there. `Object.getPrototypeOf` says that it may be `Object.prototype` as well. By another name that object is any of the
  library's, and there is no rule for those.

Refused still: an array, something from outside or one of the library's as a prototype, and any new prototype for an array, a function or a
class. What an array has from the library many rules say without asking what it inherits from, and a class that inherits from something else
has another `super()`: each needs rules of its own, and few programs do it.

Asked of it: 4 new faults in the checker.

**What a constructor returns, as built** (2026-12-23). `return o` in a constructor makes `new` give `o`, if that is an object, and
makes it the `this` of every constructor below. This is the lowering's alone too.

- **The class keeps what its constructor returns, under a name of its own** (`RETURNS`), and a class below finds that as it
  finds what is static. Every `new` of such a class may give what is there, or the instance: which of them, and by which call,
  nobody says. What is no object is left out: it changes nothing, or is an error in a class with one above it.
- **In a constructor below, `this` is a place of its own** (`thisOf`): the instance, or what was returned for it. The constructor
  above is still given the instance.
- **What was returned gets the fields and the private members of the classes below**, and is no instance of any. So what is
  known of an instance that has just been made is not said of it: its fields are stored on an object that may have had them.
  A private accessor may run on it, and is therefore not taken to give the same twice.
- `Reflect.construct` gives it as `new` does. Code that nobody has read is given all that a class has, and so this too.

An array that is returned to a class with private names stays without a rule, as anything else that is to have one there.

Asked of it: 12 new faults in the checker, and a grammar, `returned`: the classes of `classes`, of which some have a constructor
that returns an instance of another, what it was given, an object written there or a primitive.

**A private name on anything, as built** (2026-12-23). `o.#x` and `#x in o` had a rule only where TypeScript knew the type of `o`.
They mean the nearest class around them that declares the name, which the text says by itself, so that is what is asked now.
(What a class extends stands outside of it.) All that a class in a function makes, however often it is evaluated, has one name:
that `#x in o` is false therefore says nothing of an instance, as before. Without a rule stays a name in an object literal, and
an array that is given one.
The type of a generic class asks for its private names too, and until 2026-12-29 it did so by the name as it is written, which nothing has: every
`const s = new Stack<string>()` of a class with a `#items` was wrongly left open.

**What an expression gives is extended, as built** (2026-12-23): `extends mixin(B)`, a variable, a parameter, what a function
gives. A class has one parent in the IR, and the kernel accepts a class only where nothing but that parent is extended.

- **The certificate says which class it is** (`Meant.bases`). At first such a class has no rule, but what it extends is followed
  all the same; where that is one class, of the program's or of the library's, the program is written again with it as the parent.
  That goes on until nothing more is found, as a mixin's class may be what another extends.
- **Nothing depends on it being right.** Written again, more may come to stand there, and then the kernel has no rule for it.
- **A function whose end is never reached gives no undefined** from there any more. (Undefined is null here, and null can be
  extended, by a class without a parent that behaves like no other.)

**What is extended may be one of several, or a function, as built** (2026-12-23). `Meant.bases` is a list now.

- **A class for each class above it** (`copies`): a mixin that is used for two classes is two, which have everything in common but their
  parent. `super(...)` hands each constructor the instances of its own. Which of them is made where, the class above says by a hidden name
  (`IS`), as it has to be told apart there and not by the kernel. Twelve at most: a mixin that is used in a loop on what it gives has no rule.
- **The kernel does not ask what else is extended there**, as it does for a class with one parent, so the checker does (`strayBases`): null
  (which is undefined here), something from outside, a proxy have no rule. What cannot be extended throws, and makes no class.
- **A property that is extended** (`extends N.C`) is asked for what somebody has put there (`extendable`). Where that is nothing yet it is
  undefined, and extending it throws; null would have been put there.
- **A class that extends itself**, or one that extends it, is never made, as long as nothing else gets into the circle.
- **A function above a class** (`belowFunction`): `super(...)` calls it for the instance, and what it returns is what `new` gives. Its
  `prototype` is above that of the class. In the IR the class has no parent, so it is given what the function holds, name by name,
  and whoever asks what it inherits from is given the function (`foundAbove`).

- **`EventEmitter` and `String` above a class** (`UNREAD`): nobody has read them, so what they are called for, `super(...)` among it, is a
  call of something from outside with the instance, and under any name the class, its prototype and `super` have anything that is from
  outside (`hasAnything`). That their constructors give back the instance is taken from what they are, so it is these two alone, where
  the class names them itself: an array, a pattern or an object of the library's has more to it that a rule asks for.

What it does not tell apart: `super.m()` in a mixin calls the method of each class above for all the instances, so `this` there may be said to
be an instance of the other. Without a rule stay a proxy, what `bind` gives, what comes from outside, null, and a function whose
`prototype` may be null. Of the library's classes those that had none
have none now: arrays, promises, typed arrays, `RegExp`, `String`.

Asked of it, with the names above: 8 new faults in the checker, and a grammar, `based`. Of what may be one of several, a function, or one that nobody has read: 30 more faults.

**The `prototype` of a class is written, as built** (2026-12-23). `C.prototype = v` throws in a module, so the store is for all
that stands there but the classes, the library's among them (`put`). What a function has it keeps as before. An array
or something from outside that becomes the prototype of an object that is there already has no rule: the kernel has none
(`relinkOf`), and for `Object.create`, which makes the object, there was one before.

**Enums that are objects, as built** (2026-12-23): an enum that is handed on or stored into, two declarations of one name, a member
that is worked out. Until then a member was its constant and the enum itself was nothing.

- **An enum is an object where somebody needs one** (`enumObject`): under each name the value, and under each number the name. A
  second declaration fills in the object of the first. In a function there is another object for each call. As long as an enum is only
  asked for its members, or looked into (`E[k]`, `Object.keys(E)`), its members stay the constants that they were.
- **Before its statement has run it is undefined** at the top of the program, where JavaScript has a `var`. Everywhere else it has a `let`, and who asks too
  early gets an error. Where nothing above the statement can ask for it, it is never undefined (`runsFirst`, 2026-12-29).
- **Where one statement writes it all and works out nothing, it has all of its names from the beginning** (`writtenOut`), for nobody sees the object before that.
- **A member spells a name** (`ofEnum`): `{ [Color.red]: x }` has the property `0`. What `o[k]` gives under a name that is known is what `o.k` gives: the
  rules had put undefined to it whatever `o` has, so every `Record<Color, T>` that is asked for `o[color]` was wrongly left open.
- **A member that is worked out is followed where both translations give the same** (`computes`): TypeScript and Node write another
  text for `this`, for a member that is named before it is there, for one that ran something and is named again, and for a text that
  is put together. Such a member has no rule, nor has an enum that is assigned.
- A program that stores into its enum does something else in Node's own translation, which has the constant in the place
  of `E.a` where TypeScript reads it. TypeScript's is checked, as everywhere.

Asked of it: 22 new faults in the checker. Of the programs that had no answer for their enums alone 6 are proved.

**Namespaces, as built** (2026-12-23): a namespace was a declaration without a rule.

- **It is an object that its statement fills in** (`space`), as an enum is, and where a function, a class or an enum has the name
  it fills that in (`filled`). One in another is a property, and so the declaration fills in what is there by that name, whoever put it
  there.
- **A variable that it exports is a property and nothing else** (`spaceOf`), whether it is read as `N.v` or as `v`. So every `v`
  within is read from the object and stored into it, and `v()` is a call with the namespace for `this`. A function, a class or an enum that
  it exports is a variable of the body too, and gets into the object where its statement stands.
- **A bare name for what *another* declaration of the namespace exports** is `N.v` as TypeScript writes it, and Node leaves the name. Where
  nothing else is called so the read throws there, and what `N.v` gives is all that may come of either (`isNothing`, 2026-12-28).
- **What the two translations write differently else has no rule**: such a name that a variable outside or a global has too, or that is stored to
  or asked for its type, a namespace in a block, one with something in it that has its name, a pattern whose names are exported (`const [a] = xs` is read by a number, or as an iterator does). Without one are also a
  function that is exported and assigned, `export { a }`, and `import a = N.b`.

Asked of it: 22 new faults in the checker, and the grammar `spaces`, whose snippets were run in both translations besides. 5 programs are
proved by it.

**Tagged templates, as built** (2026-12-23): a tag is called as any function is, with its `this` where it is a member (`call`). What it
gets first is an array of the texts as they are read, with `raw`, another of them as they are written (`texts`). Both are made once for their
place in the program, so the module makes them, not the function that they stand in. That they are frozen is not said: a store
that throws in Node changes them here, which is more than is true. A text that cannot be read (`\u{}`) is undefined there. Of the
library's functions `String.raw` alone is followed as a tag.

Asked of it: 6 new faults in the checker, and tags in the grammar `spaces`. 2 programs are proved by it.

**The library's functions by other names, as built** (2026-12-23): `const f = Math.max` and `[Object.keys].map((f) => f(o))` were followed
already. Now a pattern takes them out of what has them as well (`const { keys } = Object`), a constant that holds `Object`, `Array` or
`Number` calls them (`const O = Object; O.keys(o)`), and what the global object has is what its bare name says (`globalThis.Math`), as nobody
can store either.

- **Only those of a list** (`TAKEN`). For `defineProperty`, `setPrototypeOf`, `getOwnPropertySymbols` and their like the program is looked
  through before anything of it is followed, for every place where they are named with what has them. One that comes by another way
  would not be seen there, so it has no rule.
- **A name that is worked out is split** (`byName`): where `Object[level]` may be one of the list, it is that function; what else the name
  may be is asked of the library's own thing as before. A text of which nobody knows which it is may name any, so only names that the
  program writes out come through.
- **`({}).constructor` is `Object`** (`makerOfLiteral`), as nothing can be stored where an empty literal finds that.
- **A descriptor has what the object has itself.** A literal's object has a `constructor` only where the program has put one there, so
  `getOwnPropertyDescriptor(o, k)` does not give the library's for it.
- A library's class behind `globalThis` (`new globalThis.Map()`) has none either.

Asked of it: 11 new faults in the checker. 6 programs are proved by it. The others that wait for such a call have the function from
a prototype of the library's, or under a name that no text of the program is.

**Names on the global object, as built** (2026-12-23): `(globalThis as any).kept = x` had no rule, as `globalThis` is one of the library's own
things. A name under which Node has nothing is the program's own (`ownName`), and what it puts there stands in an object of the checker's.

- **Only where one sees all that is asked of the global object** (`seenThere`): a name that is written out, whether there is one (`"k" in g`),
  or a constant that holds it. Whoever hands it on, works out a name or calls a function on it (which gets it for its `this`) finds what is
  stored by a way that is not followed, and then nothing is stored there at all, as before. So does who asks a namespace for
  such a constant that it exports (`N.g`).
- **A bare name that is only declared** (`declare var told`) is the same property. The environment is said to have it, so what is read there may
  come from outside as well. Without a declaration the bare name has no rule.
- Code that nobody has read finds the global object by itself. Where there is some it is given what is stored, and what is read may be its own.

Asked of it: 8 new faults in the checker. 9 programs are proved by it.

**Small ones, as built** (2026-12-23): `import.meta` as a value is something from outside, one for the module. Where the program asks it only for
`url`, `filename` or `dirname` these are texts, and where it hands it on or stores there they are what such an object has. `debugger` does
nothing. `process.noDeprecation = true` is for Node alone (of another value than `true` or `false` there is no rule), and `atob` and `btoa` give a text.
What the global object has of the library's is that by a constant and by a cast as well (`const g = globalThis as any; g.Math`).

Asked of it: 5 new faults in the checker. 5 programs are proved by it.

**A large program in less time, as built** (2026-12-24): tsc-ts took 59 seconds with 2.2 GB, and takes 30 with 1.8 GB. The answer is the same.

- **The kernel goes through the contexts side by side** (`checkBy`): each context is asked by itself, so four hands take them. `checkBy_eq` proves
  that together they say what `check` says, and `proved_sound` is as it was. A small program has one hand.
- **What a name stands for is asked of TypeScript once** (`oneVariable`): it was asked 9 million times for 400,000 names.
- **A module is translated only where that is needed** (`clearly`): the translation was asked for nothing but which imports stay. Most say that
  themselves, and what is not plain is still TypeScript's to say. `which imports stay` in tests/parts.ts holds the one to the other.
- **The search asks less often** what cannot have changed: a test of a property that has let a value through once always will, and most instances have
  been given no accessor. A program of more than 500,000 instructions begins with the way that has room for it.
- **A step that tests a property does not begin from nothing each time** (`askProperty`): it was done ten times over for eleven million values. What it
  has let through is there, and what it has refused is refused as long as no holder that it looked at has more (`Refusal`). That was 1.5 of 12 seconds.
- **A holder that has everything from one other has no list of its own** (`share` in src/numbers.ts): it says whose values it has and how many. Half of
  the eighteen million values were such copies. When something else comes, or it is asked for a value that has come there since, it gets its own.
- **How a value came is looked up without a copy** of all that stand beside it (`came`): that was 2.5 of the 3.6 seconds that the report took.
- **Nothing of the lowering holds TypeScript's checker** once it is done (`freeIn`): one question that is asked later did, and 300 MB with it.

**The kernel in less time, as built** (2026-12-31). A program of 300 lines in which everything gets out took the kernel 148 seconds and takes 11; a
module of jose's took more than 100 and takes 12. The answer is the same, and the proof says so.

- **The hands get instructions, not contexts** (`ctxOkBy`): the run of a module is one context, and it may be longer than all others together. The
  instructions that are refused are looked for in the same way.
- **What has been found of two lists is not looked at again** (`subAgain`): a thousand objects hold a few lists, and a copy of each into each asked the
  same thing a million times. A list is known by where it is in memory. What is remembered is not the answer alone but the lists with a proof that the
  one is in the other, and that they are the two that are asked about is looked at once more: so nothing is believed because of an address.
- **A call of which the certificate says nothing apart is asked once for all things that it may be made on** (`callAll`, `invokeEach`): they all run it in
  the context of the function's own.

Asked of it: 9 new faults in the kernel.

**Neither does a run that is compared take the certificate apart** (`compare` in src/observe.ts): one list of values stands under thousands of names. It
copied the list for each of them, 4 GB for the program above; now it puts a list together when a run has seen something under such a name, and once.

**Libraries in less room, as built** (2026-12-30). Callers can hand back all that they have ever got from a library, wherever it takes something of
theirs. Nine of ten values that the search kept for one were copies of that one set, and most of the big sets were what a test had let through of it. A
library of five hundred lines ran out of room for telling its calls apart, and one of a thousand did not come to an end.

- **A few holders are bases** (`based`): what code from outside has got hold of, what it keeps, what is thrown. Another holder does not copy what is
  there, but says that all of it is there, now and later (`WHOLE`). An edge hands that on as it is.
- **What a test lets through of a base is a base again** (`part`): there is one for all who ask the same of the same, wherever they do, and in whatever
  order they ask it. But a test that may give another value than it is asked of (`truthy`, `same`) is the beginning of something new, for `if (x)`
  before `if (x === 1)` does not come to the same as after it.
- **It stops where there would be too many**: there is one for each choice of tests that somebody makes. After twelve tests one behind the other, or
  two where there are two thousand bases, values are gone through one by one as before (`divides`). Nobody is told of a base in which there is nothing.
- **What callers' functions do is searched once** (`Apart.one`), not once for each place that calls them: it is said by their types alone.
- **`===` is asked once for each sort of thing** (2026-12-31, `crossSame`), not for each two of the things at its places. Where a module compares what callers handed over with what they
  handed over, there were thousands at either, and a small library spent six tenths of its time on asking the same of every two. All instances, functions and classes answer alike there,
  and all from outside; one that a literal has made is only the same as itself.
- **Where code from outside may put whatever it has, calls are not told apart** (`crowded`): `p.then(…)` of a promise that callers have had in hand
  may be any function that the library has given out, and which one is called from where says nothing. For neverthrow that were 75,000 contexts.
  Each of them is entered in a step of its own (`oneByOne`), so that not all are gone through again when there is one more.
- **A base that is a part of another whose whole is there goes no further** (`isWithin`, 2026-12-31): `if (o.kind !== "a") o = on ? o : x;` leaves both in one place, and seven such lines one behind the
  other left a hundred bases there, of which each was gone through beside each.
- **What has gone out is called together** (2026-12-31, `calledTogether`, `crossCalls`): under each name of each object that callers have had in hand may stand any function that has gone out. An
  instruction that calls such a method went through each two of them, 400 objects and 400 functions, in each context. Now it goes once through the functions, and once through the objects: what code
  from outside runs is called with everything that has gone out in any case, and what callers' own functions are handed goes by their types to one place for all.
- **Who goes through all accessors of a thing goes through those that something has given it** (2026-12-31, `installed`). Asking a thing for an accessor by its name makes a place for the answer, and a
  thing that has gone out is asked for a hundred names. `{ ...a }` went through all these empty places, and began anew with each new one: one module of jose did that 370,000 times, and did not come to an
  end in two minutes. Now it takes 24 seconds, and the search need not fall back to a coarser way.
- **That something came from outside is still known behind the tests that the entry asks** (`behind`): the entry takes apart what callers have, by what made it, before it calls it. The functions of
  the module that are left then were taken for calls that tell something, and each got a context for each of twenty places in the entry.
- **All things are one name** (`crossNames`): `o[k]` with an object as `k` asks that for a text, of which nobody knows more. It is looked up once and not for each object.
- **A step that has begun anew six times takes each thing by itself** (`byItself`), so that afterwards only the one begins anew of which there is more.
- **The first round is over when something gets out** (`unmet`): a module is lowered as if nothing did, and again when something does. The search used to go to its end before that was looked at.
- **What nobody calls is added where the last search ended** (`from`, 2026-12-31): the module is lowered once more with the functions that nobody calls called by whoever imports it. That program is larger, so
  a way of the search that had no room for the one before is not tried again.
- **The way back of a value may go round** (`back`): what has come to a place with a whole may be in the whole of another base by the time that somebody asks where it is from, and that may have it from here.
  So the way is looked for, and not followed: a report of which values come from where, for two libraries of a few lines, took all the room there was.

None of this is trusted. The certificate lists for each place all that can stand there, as it did, and the kernel goes through it: a whole that has been
lost on the way is a certificate that it refuses. yallist has the same answer in a search of half a second, where the first way ran out of room after
2.6 seconds. What still does not fit are libraries whose types name each other round about (neverthrow, superstruct): there it is no longer the values
that are too many but the contexts, and what is spread from all that callers have.

**It is not better for all** (the survey of npm modules on GitHub, one run each, ten minutes for a module). Between d8755ab and 47f7209 htmlparser2 went from 24 to 14
seconds, but signal-exit from 33 to 93, domhandler from 36 to 143, foreground-child from 107 to 268 and uuid from 14 to 24; and jose (95), path-to-regexp (43),
neverthrow (143) and minimatch (494), which had come to an end, no longer do. Which of the changes in between it is has not been measured (the guards of callers are among
them), nor what telling fewer calls apart (`crowded`) changes of it.

TypeScript 7 was measured for this. It runs in a process of its own, and a question costs 0.04 ms, while the lowering asks for one name at a time:
that would take longer than all of the lowering does. Asked for many names at once it is about as fast as 5.9 is.

**Proxies that nobody else gets hold of** (2026-12-28) are followed. Until then what a proxy gave was from outside, and so no type of it could
be shown: `new Proxy(box, {})` had no `box.a: number`. Most proxies that a program makes stay with it.

- **A proxy is an object of the program's that is born with two names of the checker's own**: what it stands for (`BEHIND`) and whom it asks
  (`ASKS`, `src/proxies.ts`). The kernel has no rule for it. It has one more test, `["born", k]`: is this an object or a list
  that was made with something under the name, or an instance or a class whose fields give it something there from the start? The lowering splits every instruction that reads, stores, asks or deletes with it: for the proxies the
  handler's trap is called, for the handler, with the target, the name and the proxy, as the language does it; where the handler has nothing there the
  same is done with the target, with the proxy for `this` of whatever runs; and for all else the instruction is what it was.
- **An object that has a proxy under a name** passes a test of what stands there (`o.b instanceof B`, `typeof o.b === "function"`, `Array.isArray(o.b)`)
  wherever the proxy itself does: `instanceof` asks a trap, and the other two ask what stands behind it. Until 2026-12-30 such an o was wrongly left out,
  and what is done with it behind the test was said never to run. And `p[k]`, `p[k] = v` ask k for a text before any trap of p runs; that was missed
  where k is an object with a method of its own for it, or a proxy itself. The random programs found the first, the second came with the
  forms added for that.
- **What a proxy keeps to is asked of its getters.** Where the kernel asks an object whether it keeps to a type, or how it becomes a text, it runs
  the object's getters. So a proxy is given one under each name that its type tells of, that of its target, and that of the place where it is put,
  and each asks the trap. Under a name that only other types in the program tell of it is given one that is not known: it is no answer to those.
- **A proxy of an instance is an instance** to whoever asks for one of the class (`behindToo` in `src/lower.ts`), and to a method that is called for it:
  what stands behind it is one, the handler has no `getPrototypeOf`, so that `instanceof` finds the class, and under each name that the class tells of
  the proxy gives what the class says. A private name it need not have: `this.#x` throws there. (That a getter which always throws gives nothing
  the kernel believes where it has run for the thing.) Where callers of a module hand over instances of the class a proxy is none: the type would
  let them hand over proxies too. What one place in the text makes, a factory, has its getters in common: when one handler gives a name
  something else, all of its proxies are open.
- **Where one goes any further the program is lowered once more**, with every proxy taken for something from outside, as before. That is so where one
  gets to code from outside or to whoever calls the module, to a function of the library's that is not said here to do with a proxy what the language
  does, is spread, listed or walked through, is a prototype or is extended, stands for another proxy, an array of numbers or a function that is called,
  or is thrown and caught by nobody. All of these are gathered at one place (`lost`), and the certificate says whether anything has come there.
  So nothing depends on seeing beforehand where a proxy goes.
- **`console.log` asks a proxy nothing**, and shows what stands behind it; and so it is followed there. (It does read `target[0]`, to see whether the
  proxy has been revoked: `tests/proxied.ts` found that by a getter under `0`.)

`tests/proxied.ts` makes random programs with proxies, and asks them of Node. What stays imprecise: `k in o` for a name that
the types do not tell gives what both branches give; and a proxy whose trap gives `t[k]` for any `k` is lost where it becomes a text, for `k` may be
`hasOwnProperty`.

**Decorators** (2026-12-28) are what TypeScript makes of them at ES2022 (`decorate` in `src/lower.ts`); Node has none of its own yet. The kernel knows nothing of
them: they are calls, and what they give is stored.

- **Each is called with what stands there by then and with a new object that tells it of the member**: its kind, its name, whether it is static or private, and
  functions that ask any object for it. The last one is called first. A function that it gives takes the place of the method, the getter or the setter, and what
  stood there stays where it gives none; for a field, the function makes the first value of the one that is written.
- **What `addInitializer` is given runs with the instance, or with the class**, that of a method before the first field, that of a field with it, and that of a class
  at the end. There not every field is there yet. As most decorators add nothing, and most of what they add does not look at its `this`, the program is lowered
  as if none did, and the certificate says of which classes and fields that was wrong (`Meant.adds`). Then it is lowered once more.
- **Inside a class with decorators of its own its name is another one**, undefined until these have run, and may be so wherever it is read there.

Without a rule stay a decorator that puts something else in the place of a class, one of a private method or accessor, one taken from the library, an enum or `globalThis`, one with a `bind` of its own, `super`,
`arguments`, `await`, `yield` or a private name in the expression, a decorated class with a static `name`, decorators beside a proxy, and those of before
(`experimentalDecorators`). What a decorator replaces counts as something that the method may still be: one that gives another type than the
method had is open though the first never runs. `tests/snippets/decorated.mjs` makes such classes at random and looks at them under Node.

## Whole types

What is asked for is a type of a small language (`Ty` in `Program.lean`): any, never, undefined, null, the five kinds of
primitives and their literals, an object of any kind, a class, an array, a tuple, an object with properties and an index, a
function, unions and intersections. `HasTy` in `Rules.lean` says when a value is of one, and is as much a thing to agree with
as the rules are. Types may go round in a circle (`interface Node { next: Node }`), so it is said to a depth: a value is of a type
if it is for every depth. `lowerType` writes the types of TypeScript in it, and is trusted like the rest of the lowering.

- **What is asked is every pair of a value and a type, once.** From the values at the goals the pairs that they lead to are
  gathered (`justified` in `Kernel.lean`, believed by nobody), and the kernel looks at each: it is allowed if what it leads to is
  among them (`closedAllowed`). `proved p c goals` answers for the whole list of goals, and `proved_sound` is about each. One
  such set for each goal was the first way, and tsc-ts did not come to an end with it.
- **undefined and null are two values, and a bigint and a symbol two kinds.** All four had been two. `x == null` has both, `x === null`
  and `typeof x === "undefined"` one.
- **What the type says beyond that is "in part".** Where a type can be asked for only in part, the lowering says what is asked
  (`looseTy`) and what all of it would be (`Lowered.whole`). If the first is proved and the second is not, the answer is "in part":
  a text with a pattern, an unnamed symbol, a type of the library's that nobody can tell by its making, a type that goes on
  without an end (`interface N<T> { next: N<N<T>> }`, past three times; and past two hundred where several name each other).
- **What a tuple's type names has to be there.** An array that may lack an element (`[] as any` for a `[number, number]`, or one that
  is popped) has undefined under that index, and is asked for that. Until 2026-12-26 only what was there was asked, and such an
  array was wrongly "proved"; the read of the element was open, so nothing behind it was.
- **An index signature asks for a thing.** `"s"` and `1` are no `{ [k: string]: T }`, though they keep nothing that speaks against it; of
  an object from outside, of the library's own, or of an array of numbers nobody knows what stands under its names, so it is one only
  where T is `any`. (Before, each of these was wrongly "proved" too.)
- **A function type asks for a function.** What the function is given and gives is asked where it is called: for what comes
  of the call there is a goal at each call whose signature says more than the function does (`answer`). To call every function
  once for each of its types instead showed calls that no program makes, and spoiled what the function stored.
- **`-1` is a constant** like `1`, and so are `~5` and `-2n`. (`-0` is only some number: its text would be that of `0`.)
- **`typeof x` is one of eight texts**, so `typeof x === "strng"` lets nothing through.
- **Only a test for a value makes a function one whose calls are told apart** (`tells`). With null and undefined apart nearly every
  function tests for something, and tsc-ts had more contexts than there was room for.
- **An iterator's answer** is read once for `done` and once for `value`, and what it gives when it is done is no element. What a generator returns
  is kept apart from what it yields.

**`--library`** puts one more function into the program that does what a stranger may (`emitLibraryEntry`): it calls what is exported
with values that are of the parameters' types and nothing more is known of (`typed` in the rules), reads every property and
goes on with what it finds, stores what its type allows, puts into arrays, maps and sets, extends each class, also with methods
of its own that keep to the types above them, and gives functions for functions. A stranger's function calls what it was given.
It puts nothing in place of a method that an object has, though TypeScript lets it (`api.get = f`, where `get` is written as a method): every
call of a method of what is exported would give no more than its type says. The report says that this is taken for granted.
Nor does it call one on something else: `t.get.call({ x: 5 })` and `{ x: 5, get: t.get }.get()` are right by the types where `get` says nothing of its `this`, and `return this.x` gives 5
there under the type string. The report did not say so until 2026-12-30. (Where a method says what its `this` is, it is called on whatever is that.)
Strangers store in the elements of a tuple as well, behind its named ones too, and under any name where there is an index
signature, and call what they find there. That was forgotten at first, and `pair[0] as Mine` wrongly "proved" for an exported
`[A, string]`; `tests/theirs.ts` found it. They keep to the types in this too: after a stranger's call a tuple still has the
elements that its type names. (`pair.reverse()`, which TypeScript lets through, breaks that promise.)
What says of its `this` what it is they call on anything of that type, and a method that says so on what it is a method of as well: `f(this: any)` may have
anything there. Until 2026-12-30 that was taken for a function that says nothing of its `this`, which is called on undefined: what stood behind `this.a` was wrongly
said never to run. `m(this: { a: string })` was only called on its own object.
**Properties that the module deletes** (2026-12-29). `delete (x as any).a`, `delete x[k]` and `Reflect.deleteProperty(x, "a")` on something that a
stranger has handed over were forgotten until then: `x.a` was wrongly "proved" to be what the type of `x` says, through a copy and a
pattern too, and the stranger was not told that it is missing from then on. Whatever a type tells of can be `deleted` now (`readTypedLost`
in the rules, `typedLost` in the kernel), and the place that holds the thing is asked for it. A property that may be missing by its type,
as in `delete x.b` with `b?: string`, is as before: TypeScript lets nobody delete another without a cast.
**Lists get shorter, and holes** (2026-12-28). A stranger who has got hold of an array takes things out of it as well: that was forgotten
until then, and `if (kept.length > 0) { g(); return kept[0]!; }` wrongly "proved" where `kept` had been handed out. The random modules of
`tests/theirs.ts` never took anything out, and never asked whether something was there; they do now. The other way round the module may
do something to a list of the stranger's after which nothing stands where the type says that something does: `delete xs[0]`,
`xs.length = 5`, `xs[i] = v` behind the end, `t.pop()` of a `[A, ...A[]]`. TypeScript lets all of it through, and what was read there
later wrongly counted as an `A`. Now that place is asked for it (`leave`: "what is left behind by `xs.length`"). Whoever reads a list whose type
has undefined finds nothing there next; for the others see "What is stored wrongly" below. Taking something out of a list whose type names no element, a store that is known to be within it, or at its
end, and `xs.length = 0` leave no hole. The strangers promise the same in turn: they leave no hole in an array and make no tuple shorter.
For the reads this means that a stranger's list has what its type says up to its end: `xs[i]` is an element where the bound is known to
hold, as it is for the module's own arrays (what whoever calls the module may do in between is looked for in the same way), and `t[0]` is
the first of a tuple. Which of the values that stand there are such lists the test `isa` tells, by their types.
**What the module has given is left whole** (2026-12-30). That strangers take things out of the module's lists (above), and delete from its
dictionaries, made `kept[0]!` open in every module that gives a list out, though hardly any program does it. So it is one more thing that the
strangers promise, and the report and the README say so. It is stronger than the types: TypeScript lets anybody `pop` from a `string[]`. Whether
it asks too much is to be seen with the modules that many use; if so, it goes again. What stays as it was:
- the module may itself take something out of what they hand on, by whatever type (`f<T>(xs: T[])` gets their `string[]`), and that may be its
  own (`theirsDoneTo` in `src/lower.ts`). Where it does so anywhere, all that it has given out may be shorter;
- what they have made themselves they may make shorter whenever code of theirs runs;
- they may delete a property that may be missing by its type, and take things out of a `Map` or a `Set`: `get` says already that there may be nothing.
**What is stored wrongly in a stranger's thing is told where it is stored** (2026-12-31). A thing of a stranger's is known by its type alone, so
what the module stored in one was found in every other of that type: one `node.next = undefined!` opened 130 of the 150 goals of a module
that takes a tree apart. The report says of an open goal that the rest holds until then, and that is what is done now for undefined and null, and for a hole
that is left in a list: the place where it is stored is open, and what strangers hand over is by its type elsewhere (`intoTheirs`, `leave`). What the module has made itself is
followed as before, and has it from then on. The place that is stored into has to ask for that: a field of a package's class asks nobody by itself, and one of the
module's own classes tells only of the instances that are made here, so with `--library` both are asked at the store. Where the type has undefined itself nothing is told, and
the hole is there for whoever goes through the list. Another wrong value (`o.name = 5 as any`) still goes into everything of theirs by that type. `passed` takes the whole
assignment for what is stored into: until then the report said of `o.name = s!` that the form is kept.
**A hole in a list that callers get is told** (2026-12-31). `const xs = ["a"]; xs[n] = "b"; return xs;` wrongly counted as a `string[]` for whoever called it: no element in
it is anything else, but whoever goes through it finds undefined, and hands that on as a text. The module's own loops had been told of such a hole, and callers not, so everything
behind a function that takes a `string[]` was wrongly "proved" too. Now a list of the module's own that may have a hole is asked for undefined where callers get it by a type whose elements are never that
("what comes of `f: [...]`"). In a `T[]` nobody asks, as nobody asks of an `any` that is put there. A store at a place that a tuple of theirs always has, or right
behind those, leaves none (`behind` in `Left`: until then `t[1] = v` was open for a `[string, string]`). The report names the store that has left the hole (`Step.through`, `holesOf`),
where it said until then that the form is kept.
**The form in which types can be believed** (2026-12-30, `src/form.ts`). What may be done to a library, by its own text or by its callers, has no end, and
to follow all of it was a race: of 44 kinds of wrong answers that `--library` gave between two versions of `main`, 20 began with the module itself doing what no type can
survive, and 6 with callers who do. So the question is put in another order. First: does the module keep to a form in which types can be believed, and where does it not?
Then: what holds. `broken` lists the places where TypeScript takes somebody's word (`any`, `as`, `!`, `is`, an index) or lets through what makes a type wrong (`delete`, a
hole, a method that is replaced, a `readonly` that is forgotten). `passed` says which of them an open goal has on its way, by the nodes of its route.
- The list goes by the types and the text, like a linter, and nothing that is proved rests on it: the prover follows what comes of such a place as before. It is there to say
  *where*. A kind that is missing in it leaves a goal without a reason, and proves nothing.
- What a pattern takes out of a list, or by a name that only an index signature tells of, is taken to be there as `xs[0]` is (`takenOut`, `takenInto`, since 2026-12-31: until then the
  report said that the form is kept there). What has an initial value is not, nor is what a tuple names.
- The prover takes from it what a linter cannot: the places from which nothing open comes are only counted.
- Of 419 open causes in the 78 fixtures of what `--library` had wrong, 365 have such a place on their way. Most of the others are holes that show where the list is gone through
  (the place itself is another cause), what TypeScript lets through by itself, and what cannot be shown here.
- What TypeScript lets through by itself, with none of this in the text, is no part of the form yet: a property that was tested and is changed by a call before it is read, a
  field that is read before it is set, `next()` without a value. The form is the one that is meant when these are in it as well.
**What nobody calls** (2026-12-30, `Meant.alone`). Of the 44 kinds of wrong answers above, seven were functions that were said to be "never reached", though a way led there that
nobody had thought of. With `--library` a function that never runs is no longer passed over: when nothing else is left to be found out, the program is written once more with somebody
who calls it, with arguments of its parameters' types. A method is called for what its class says (what is private is read of the instances that there are), a member of a literal for the
literal, a static method for the class; a class that nobody makes is made; and what comes of it goes to callers, so that a generator runs. The report names them.
- In 32 small modules of the usual kind there was none (of 64 functions); in the 292 fixtures of `--library` 20 of 2,300.
- What takes a `never` nobody can call, and `assertNever` is not asked for.
- It finds what is wrong *in* such a function. That it may run between a test and a read elsewhere is not known from it, for nobody knows where the way that was not seen would lead through.
- A *branch* that never runs is still said to be "never reached".
- What is wrong in there spreads: where it stores what its types let in, whoever reads that is open too. The random modules therefore have no helpers any more that they do not call.
- Every fixture of `--library` says at its end what of it nobody calls. Without that a function that callers no longer reach by some way, as when Node shows a thing, would be asked all the
  same, and 17 faults were no longer seen.

**Types that differ in the names of their type parameters** (2026-12-30, `butForNames` in `src/lower.ts`). Each time that TypeScript reads `map<R>(f: (x: T) => R): List<R>` it makes an R of its
own, so that a `List` has a `map` that gives another `List`, and so on: four deep, or after 200 of them, `lowerType` took what came next for anything at all, and one `any` among what callers have
opens everything. neverthrow had 1.5 million types before it was stopped. Now a type is written out but for what its type parameters are called, and types that are written alike are one.
- What a type parameter extends is written with it, and so is what stands beside it in a union: `Box<Thing | R>` lets callers change a `Thing`, and `Box<R>` does not.
- An alias is written as its name with its arguments. One that is declared in a function is left as it is: nothing says there what stands for the type parameters of that function.
- `R extends Ordered<R>` has no end, and is written as "the type so many levels further out".
- An instance of a class whose type arguments are type parameters was asked for as an instance alone (`this.v = 1 as any` in a `Box<R extends string>` was wrongly not reported where the
  `Box` was given out). Now its fields are asked for where the type parameter extends something that the class does not say.

**What `instanceof` says of a class with type parameters** (2026-12-30, `untold` in `src/lower.ts`). Callers who have an instance of an exported `List<T>`, by whatever type, can ask
`x instanceof List`, and TypeScript then says `List<any>`. So they were taken to push anything into any list of the module's, and each `List<number>` that was given out was open. That is
one more thing that they promise, and the report says so where it matters: where `instanceof` alone tells them of a thing, they do nothing with it that has to do with its type parameters.
What its type says besides they may do: call `clear()`, and store into a field `n: number | string`.

**The prototype of a class that a caller hands over** (2026-12-30, `named` in `src/check.ts`). `(C.prototype as any).push = 5`, or `by.prototype.getTime = f` of what comes as `any`, was wrongly passed over: what was known
of the instances, by whatever type they come, was "proved" still. Now there is no rule for such a prototype. It may be compared, and of what comes as `any` something may be read there. Of
`typeof A`, where `A` is a class of the program's, the type says whose prototype it is, and what is put there is found as before.

**What a library has from elsewhere** (2026-12-30, `byDeclaration` in `src/lower.ts`). What a module imports from a package that is not read could be anything, and do anything: with one such import
nearly all of it was open. Yet whoever calls the module is already taken at the word of its types, and a package is no other than a caller: the module hands something over, and gets something. So with
`--library` it is what its declaration says, and keeps to its types as callers do; the same for what `declare const`, `declare function` and `declare class` say is there. The report names each module and
each name, for now the answer rests on them too. Without `--library` nothing is believed, as before: there the packages run with the program.
- The module is asked at each call that what it hands over is of the type which the package declares, also where a cast hides that.
- What the environment has and no rule here tells of (`crypto.subtle`, `statfsSync`, `document`, `new BroadcastChannel()`) is told by its declaration in the same way (2026-12-31, `ofEnvironment`), and
  the report names it. Not what belongs to the language, whose functions do what no type tells of (`Object.assign`), nor what has all of that in it (`window`, `self`), nor what runs a text as a program
  (`node:vm`). What is in such a thing is read there, for the program may have changed it: `(screen as any).width = "wide"` is found by `screen.width`. A few functions had a rule for what they are given
  and none for what they give (`path.parse`, `os.cpus`): these give what their declaration says (`BY_TYPE` in `src/node.ts`).
  `globalThis.fetch` is `fetch`, and what `process` has without a rule is told by its declaration too (`process.getuid?.()`): nothing can be put on either. Something can be put on `process.stdout`, so
  what is read there may be that. `console`, `crypto` and `performance` have rules by their paths (`console.log`), but not where the module has one of them as a value (`log: Log = console`): then that is
  what is declared of it, and all that is in it is looked for in there, for the module or who gets it may have put something in its place.
- What the package gets it may do with what its type allows: `clear(box)`, declared as `(x: { n?: number }) => void`, may take the `n` out of a `{ n: number }`, and that is reported at `box`.
- A call may run what it is handed, and does something nobody sees: what a test has said before it is asked again behind it.
- What `new` makes of a class of theirs with several signatures, or with type parameters, is told for each call by the one that TypeScript has chosen, as the result of a call has been.
- When a program is run, a function that a package has got from it comes back from there under its own name; the certificate knows it by its type. That is no contradiction: what somebody
  may do with a thing by its type is all in the certificate, whatever thing it is (`compare` in `src/observe.ts`).
- `export { x } from "package"` and `export * from "package"` hand on what the package says of it (2026-12-31): nothing of it runs here, and the report names the package among what is taken at its word.
- An accessor that has a setter alone gives undefined when it is read, whatever its type says: `h.heard` with `set heard(f: (n: number) => void)` is no function (2026-12-31, `onlySet`). TypeScript lets one read it.

**What a module does to what it has from elsewhere** (2026-12-31, `src/keeps.ts`). Whoever calls a library promises a few things that TypeScript does not ask for, and a module that has something from a package is one who
calls a library. Its answer takes for granted that the package keeps to its types, and the package does that as long as the module keeps those promises. So the report has the places where it does not: where it makes a list
shorter, leaves a hole in one, or takes away what the type says to be there (an entry of a dictionary, a name that is not optional) that it may have from there. It names the package. The verdicts of the goals are not changed by it:
what is wrong then is wrong in the package.
- What a package gives are the types that stand in the type of what is imported: what is in it, what its functions give, and what they hand to a function that they are given. What it is only given is not among them.
- A typed value does not say who has handed it over. Of a `string[]` that callers hand over and a package has too it is said that it *may* be the package's.
- Where the type lets undefined in anyway nothing is lost, and nothing is told.
- Not looked at yet, of the same promises: a method that is read by itself and called on something else, a list, a function or a `Map` that is handed over where the type tells of none, and an object with more than its type
  tells of. (That a method is replaced is a break of the form, and told as that.) With these, and the names that each module's report asks for, modules that are asked one by one could be put together to an answer for all of them.

**Each module by itself** (2026-12-31, `--library --apart`, `Meant.singly`). Modules that import each other become one text (`src/bundle.ts`), and the answer is one for all of them. For a library of some size that takes long,
or never ends, and one place without a rule leaves all of it without an answer. With `--apart` each module that the file reaches is asked by itself, as a library: what it has from another one is what that is declared to be, or
what TypeScript has worked out for it, as with a package. The other module is asked for exactly that where it stands, and each is asked what it hands to the others. So where all of them are proved the first value that is not
what its type says would have to come from a module that has been given one, and there is none before the first. (domutils: 8 modules in 4 seconds, 1,073 of 1,253 goals proved. As one program it had no answer after 10 minutes.)
- That is so as long as the modules keep towards each other what callers are asked to keep, and the report says so once, for all of them. `unkept` looks at a part of it, and the list above says which.
- `unkept` has one kind more here: something is put on what every module has (`globalThis.last = n`). By itself another module cannot know of it.
- Modules that import each other in a ring may call one of them before it has run. A `const`, a `let` and a `class` throw then, and a `var` is asked for undefined anyway where it stands. An `enum` or a `namespace` is undefined: in a
  ring that is added to it, for the module that has it and for those that import it. An import of types only makes no ring.
- The summary at the end gives the sum of the goals, and names the modules of which nothing can be told. The exit status is that of the worst one, and 1 where something is not kept.
- The answer must not depend on what stands in the other modules, only on what they are declared to be. `tests/apart.ts` asks each module of `tests/joined` and `tests/commands/apart` twice, beside the others as they are and
  beside what TypeScript writes as their declarations, and wants the same answer. (It found that the instances of another module's classes had no fields, and that `same(1)` was open where `same<T>(x: T)` does not write that
  it gives a `T`.)
- A module that exports something without a name (`export default 1`), or in which an element of JSX is a call, is written out by `src/bundle.ts` first, as one text of this module alone.
- What this loses: what one module knows of the values of another. `const LIMIT = 5` is a `5` there by its type, but a function that never gives `undefined` though its type allows it is taken by its type.

**A class that extends one from elsewhere** (2026-12-31, `standsBelow` and `writeTold` in `src/lower.ts`). `class SignJWT extends JWTClaimsBuilder` and `class Bus extends EventEmitter` had no rule, and
with them a module had no answer at all. With `--library` a class stands now for the one above, made of what is declared of it:
- Its instances have what the declaration says from the time on that `super(...)` has returned: the fields, the accessors (which may give something else each time, whatever has been stored there), and methods
  that take and give what they say, call the functions that they are handed, and may throw anything. What the class itself has (`static of(...)`) is there from the beginning. What is `abstract` is not there.
- An instance has more from there than that: nobody knows what `Object.keys(this)` gives, or `(this as any).more`.
- The package has the instance, by the type of its own class: so it may call `taken(text)` of the class below with every text that its own `taken` takes, and store any label into it. That is where
  an override that takes less is found, which TypeScript allows for a method.
- What `super(...)` hands over is asked for by the signature that TypeScript has chosen for it, and for `new` of a class without a constructor of its own the same.
- What the program puts in place of such a method is called there, and what a class below has in place of it.
- `const Base: new () => Less = Shelf; class Books extends Base` is a class below Shelf, and the package calls what Shelf says, though `Less` does not tell of that. Where Shelf has type parameters
  and `Base` says none it is not known which instances those are: no rule.
- The answer rests on one promise more, which the report makes with the names of those classes: while one of these makes an instance it shows it to nobody and calls nothing that a class below has, and it gives back
  no other object. A constructor that calls a method of the class below, before the fields of that are there, breaks it (as it does in one program, where that is looked at).
- Of the library's own classes this is so for `EventEmitter` alone: `Map` and the errors have rules of their own, and an array, a promise or a buffer has in it what no declaration tells of.
- What cannot be shown yet: a class's own type parameter handed up (`class Same<T> extends Box<T>`: what comes back for T is something from outside), a class that callers hand over as what is to be extended,
  and `x instanceof Shelf`, which tells nothing of an `x: unknown`.
- When such a program is run, what a package keeps in an instance beside what it declares is no contradiction, nor is a function of the package that the program has read from an instance (`compare` in `src/observe.ts`).

**Names beside an index signature** (2026-12-31, `namedBeside` in `src/lower.ts`). In `{ exp?: number; [name: string]: unknown }` the index signature allows callers to store a text under a name that they have
worked out, and that name may be "exp": TypeScript does not look. So every `claims.exp` was open. Callers now store nothing so under a name that the type tells of, where its type is not one that takes all that
the signature allows, and the report names those. What they store under the name itself is of its type, and what the module stores is asked as before.
Nor do they store into an array of numbers that they have as something else (`inNumbers`), as when `x as Record<string, unknown>` gives them back what they have handed over as `unknown`: for that there is no rule (the name may be a
number's or not), and all of the module was without an answer. The report says so where they can have one. By a type that is a list's or a tuple's nobody has one who has not been given it by a cast, and of
`string[] | Uint8Array` an array of numbers is the second alone: they put no text on it. (Every module of jose that takes a key by `CryptoKey | JWK | Uint8Array` was without an answer for that.)

**What a type does not tell of** (2026-12-31, `src/beside.ts`, `moreOf` and `spreadInto` in `src/lower.ts`). TypeScript takes an `{ alg: string }` for a `{ alg: string; crit?: string[] }`, though the thing may have
anything under `crit`, and `{ ...given, ...more }` for what has all that `given` tells of, though `more` may have something else under one of those names. That is no mistake of the module's, and hardly ever one of its
callers': of jose's `general/decrypt.ts` 424 of 470 goals were open for that, most of them. So callers promise one thing more: that an object has nothing under a name that its type does not tell of, where something of that type is taken
here for something of a type that does. The report names those names, and where there are none it says nothing of it.
- `besides` looks through the text for what is taken for what: an expression where another type is expected, what a list, a promise, a dictionary or a function has in it, a class for the one above it, what is spread
  into an object or put there by `Object.assign`, and what is taken for something that is taken for a third. What it misses leaves a goal open and proves nothing. A cast counts where TypeScript had let it through without one.
- A caller's thing has then a `crit?: never` in its type, the same that is there for a name that `in` asks for (`parting`).
- Nothing is promised of what bounds a type parameter, or is in it: whoever calls `f<T extends A>(x: T)` chooses a type that may well tell of more, and has broken nothing. Nor of a `{}` or an `object`.
- What is spread from such a thing has nothing under those names, not even undefined, so that what was there stays. Which values that is so for is asked of each value by its own type, and not by the type of the
  expression. It has no `toString`, `valueOf` or `[Symbol.toPrimitive]` of its own either where the type tells of none (a copy with one runs code of the caller's when it is made a text, which they promise not to have).
- A thing that is taken for a dictionary (`f(claims)` with `f: (all: Record<string, unknown>) => void`) may have something stored into it under any name. Under those for which its own type has something else they store nothing.
- What is the module's own is followed as before: an object of its own that has more than its type tells of is found, whatever is promised.
- Two such places are breaks of the form, and are told as that: something with an index signature that is taken for what has a name of its own beside others (`names`; an `unknown` under "crit" may be anything), and an
  overload that says more than the function itself does (`overload`: nobody checks the one against the other).
- What cannot be shown yet: a function `(x: B) => void` that is given back as an `(x: A) => void`. By what goes in there the callers promise it, but the function may be called here with something else.

**What a library throws** (2026-12-31). Whoever calls catches it, and it is among all that they have got hold of: what they may ask of that they may ask of this. Until then it was also shown as Node shows what nobody has caught,
and a `throw` of what a package had given as `unknown` was asked for its `name`, its `message` and its `cause`, whatever it was: with an error class of the module's own all of it was open.

**A text that is offered** (2026-12-31). `"red" | (string & {})` and `"red" | (string & { _?: never })` are what one writes to be offered the "red" where any text will do. There is no more to such a type than that it is a text, and so it
is lowered: as an intersection, what callers handed over by it was not shown to be of it.

**What a function takes, where its type says nothing of that** (2026-12-30, `takesAny` in `src/lower.ts`). `each(f: (x: T) => void)` of a `Box<T>` was asked for a function that takes anything
at all, since a T is read as `any`: with a `Box<string>` given out, every `f: (x: string) => void` of a caller's was open, though TypeScript lets it through for a good reason. Now such a parameter
(one whose type is `any`, or has a type parameter in it that is not the function's own; the same for `this` and for all the rest) is asked for nothing. Nothing is lost by that: what a function
takes is asked at each call, by the function that comes there. `wrong(xs, f)`, which calls a caller's `(x: string) => string` with 1, is open at that call.
- `unknown` says that the function takes anything, and is asked for as before. So are the parameters beside the open one, and what the function gives.
- What callers hand over as an `(x: T) => void` still takes whatever it is given.

**A thing of the module's under a type of the library's** (2026-12-30, `backAgain` in `src/lower.ts`). Callers hand over none but the library's own dates, maps, sets, lists, patterns and
promises, which call nobody of theirs. But the module may have made the thing, with a method of its own, and have given it away: `const e = new Date(0); e.getTime = change; return e`, or an
instance of a `class D extends Map` with a `get`. When a caller handed that back, `d.getTime()` between a test and a read was wrongly taken to run nothing, and so was the text or the number that is
made of an object of the module's with a `toString`, a `valueOf` or a `[Symbol.toPrimitive]`; what the test had said was wrongly "proved" still. Now, where something of theirs is asked by such a
name, what the module itself has put there on what they have got hold of runs as well (`putOnThose`): on lists, on instances of the library's class, and on what has all that the type tells of
(`likeThose`; for that the program has to name every symbol that the type has). A thing that comes back as the library made it runs nothing.
- This takes nothing from what was known: a module that puts no method on what it gives away is read as before.
- What callers hand over as a `RegExp` is now made here, as a promise is. Known by its type alone, `s.search(r)`, `s.matchAll(r)` and `r instanceof RegExp` were open. `s.match(r)![0]` still is:
  nobody can say yet that the first of the groups is always there.
- What a function puts under a symbol that callers hand over, and is of a type that they choose as well (`r[k] = o[k]` with `T[K]`), is theirs: when they have the thing shown, that runs nothing they
  could not have called themselves (`isTheirs`). It was taken for a function of the module's, by which all of the module's own went out.
**Symbols from whoever calls** (2026-12-28). A `symbol` that they hand over may be one of the language's: `store(Symbol.iterator)`. The kernel
takes a symbol that nobody knows for a numbered field, so `o[key] = f` was not seen by the loop over `o`, and what that gives wrongly
"proved"; with `Symbol.hasInstance` `x instanceof C` was wrongly said never to be true. Where the certificate says that such a symbol names
something, the module is lowered once more (`Told`, `mistaken`): what is read by it may be what the module has under one that it names
itself, and what is stored by it is stored under each of the eight. A symbol of the module's own, whose type is that symbol alone
(`const own = Symbol()`), is none of them. So `Reflect.ownKeys` of what they hand over has a rule now, as its symbols are no more than that.
What is exported is asked of the module and not of the words before a declaration (2026-12-28): `export *`, `export * as ns`, `export { ns }`,
a namespace, a pattern, what is exported under another name or taken from another module, `export =`. Until then these were not
looked at, and a function that only such a one hands out was wrongly said never to run. A name that is exported and that nobody can follow
is refused ("an export that nobody could follow").
What this does not do, and so assumes: that one object is handed over under two types that do not agree. TypeScript lets a
`string[]` be a `(string | number)[]`, and whoever keeps both may break any promise that a library makes about it. That is a
limit of the types and not of the search. A method that is found in an object from outside is code that nobody has read.
And (since 2026-12-28) that what they hand over does nothing by being read: a getter there that gives undefined every other time keeps to
its type too, and behind `if (c.next)` nothing was known of `c.next` for that reason, which is how everybody writes. So what a test has
found of a property of theirs holds until the program stores under the name, or something of theirs is called, which may do whatever
the caller can: change the object, and call what the module exports. The last had been forgotten (`if (v.x) { c.cb(); v.x.length }` was
wrongly "proved" where an exported function changes `v.x`). The report says under which promises it holds.

**What strangers hand over is looked at by its type, and what they are given is looked at inside** (2026-12-28). A `Map`, a `Set` and a
promise of theirs are made for the program with what the type says in it, an iterator and an iterable give what `next` says (`stepsOf` in
the kernel's tables), and a method that their type marks with `?` gives what its type says where it is there. Before, all of these gave
anything. In the other direction what stands in a map, a set, a promise, an iterator or a generator that the module gives has to be what
the type says of it: they take it out. That had been asked of nobody, so a `Map<string, number>` with a text in it was wrongly "proved".
A finished iterator of theirs gives what `TReturn` says each time that it is asked: a generator that is asked once more gives undefined,
which its type does not say either, and nobody asks.

**What they have been given comes back** (2026-12-28, `handedBack` in `src/lower.ts`). Where a type says nothing (`unknown`, `any`, a type
parameter) they may hand over whatever they have got hold of, and one of their functions may throw it: what is exported, what a function
gives, throws or hands to one of theirs, whatever its type, and what is in that. Only what had gone to code that nobody keeps to a type
came back before, so what stands behind `if (x instanceof Mine)` for an `x: unknown` was wrongly said never to run. For the kernel this is
what the library keeps (`kept`), which comes wherever something from outside does. It is not what is `gone`: they do no more with it than its
type lets them, and where an exported class says by `instanceof` what it is they do that. Four things are taken for granted here, and the
report says so: what they have as `unknown` or `any` they only look into and hand back; they change nothing that every program has
(`Map.prototype.get`, be it given to them as an `{ name: string }`); they catch what is thrown to them; and of an error they ask its name,
its message and its stack, as Node does.

**What a method of theirs is handed** (2026-12-28) was `gone`, as if no type were kept to there: after `router.add(path, handler)` for a
`Router` of theirs the handler could be called with anything, and hono's router over others had no answer at all. A type of a function has
places now, one for `this`, one for each parameter and one for all behind them (`Ty.fn … to` in the rules), to which goes what a function of
that type is handed, in place of `out`; and there `emitLibraryEntry` does what the type of the parameter lets them. The places belong to
the type, so that all functions of one type share them. A type of which nobody says where it goes keeps `out`, and so does one with several
signatures that say different things: which of them a call means the rules do not ask. (`signatures` in `Tables.lean`. What such a one gives was
taken from the first of them: after `const g: (x: number) => string | number = h.f` for `{ (x: string): string; (x: number): number }` a test for
a number was wrongly said never to be passed. It gives anything now, unless all say the same.) So a missing entry makes a verdict worse and not wrong; that what goes to a place is used there as the type
allows is the lowering's to do, as everything is that strangers do, and `tests/theirs.ts` asks it.

**And it has to be what their type says** (2026-12-29). Where the program calls such a function by its own type the arguments are asked for at
the call, but `(f as any)("b")`, `(m as any).set("a", "b")` on a `Map<string, number>` of theirs and `Reflect.apply(f, undefined, ["b"])` were
asked for nothing anywhere, and wrongly "proved". Now each of those places is asked for the type of the parameter. For that everything has to
arrive there that is handed over: texts and numbers did not, since code from outside has them in any case (`v.foreign = false` in the rules), and
what a call leaves out did not become undefined. In the rules a place that belongs to a type (`asks`) takes both now; `out` and `given` go on
as before. Of several signatures it is enough that one allows it, and what stands behind the parameters nobody asks. `tests/callers.ts`
has the functions that it hands over look at what they get.

**What one gives for this call** (2026-12-28, `givenHere` in `src/lower.ts`). `<T>(x: T) => T` said of its result that it is anything, and so
did `then` of a `PromiseLike` of theirs, after which nothing could be told of a module that waits for one. TypeScript knows what the type
parameters stand for at each call, and which of several signatures is meant. So the lowering makes the call itself: it hands each argument to
somebody who does with it what the parameter's type says for this call, and takes what the result's says. That is right only where what
is handed over says what a type parameter stands for: in `get<T>(k: string): T` and `on<T>(k: string, f: (x: T) => void)` whoever calls chooses
it, and no function can keep to that. Those are casts with another name, and what comes of them is anything as before (`gives` looks for a
value of the type parameter in what is handed over, through aliases and interfaces).
A function that they hand over by itself was one with a text of its own here, which gave this or that where its signatures differ: it is
known by its type now, as one in an object of theirs is, and is asked at each call. What it gives them when they call it is no matter of
the program's (`notTheirs`). One that stands in place of a method of the program's keeps its text, for there the program calls it for each thing that has it.
A method that a type of theirs has from one of the library's may be the library's own. It keeps to its type too, but where the type says
`any` (`thisArg`) what is handed over is with somebody of whom nothing is known.

**What the program puts into a thing of theirs** (2026-12-28) goes to `given` in the rules, and is asked for where they get at it:
`thingsOfTheirs` goes through all types that something of theirs may have, however deep it is in there or whatever gives it, and lets them
read, call and go on with what the program has put there, under each name by its type. A name that a type of the library's says of
(`date.getTime = f`) is with somebody of whom nothing is known, and so is one under a symbol of the program's own. The fields of an
instance that they have made were asked of nobody: a class's fields are asked for where the program makes one. So `c.n = "a" as any` for
a `c: C` of theirs was wrongly said to be of no consequence. Those are goals of their own now, and are shown only where something is put there.

**What they hand over may be the program's own** (2026-12-28). A thing of theirs is known by its type alone, and where the type did not
say what stood under a name the program was wrongly said to find nothing there: `(x as Dog).bark` behind an `x: Animal` that the module
itself had given as an `Animal`, and `d.#p` for every `d` of theirs. A read, store or call there looks at what they have got hold of too
that has the name, and a private name at the instances of its class (`theirThings`, `theirOnes`; the test `unsaid` in the rules).
Three names no type has to tell of, for every object has them: `hasOwnProperty`, `propertyIsEnumerable` and `toString` (`OF_EACH`). Called on a
thing of theirs they give a truth value and a text, as TypeScript says. It is promised that nobody puts something in place of a method, and a
`toString` of theirs that gives a text and calls nobody is as good as the library's. What the program itself has put there is still asked, and
a `toString` that is handed something is one of which nobody knows anything.

**A thing of theirs is what its type says, and may have more** (2026-12-29). A function, a `Map`, a `Set` and a promise that a caller hands over by
itself were made here before, as things of the program's that have nothing but what is written there: `(f as any).tag` and `"tag" in f` were
wrongly said to be undefined and false. One inside of an object of theirs (`{ cache: Map<string, number> }`) was known by its type only, which
said nothing but the class, so nearly every use of it was open. And what stood in it was asked of nobody when it was given back by another type:
a `Map<string, A>` in an object of theirs wrongly "proved" as a `Map<string, B>`. Now a map and a set are known by their type wherever they
come from, and that says what is in them and what each method takes and gives (`handedParts`); what is in one that is given back is asked for
(`kept` in `goes`). A function is what its type says. Where it has several signatures they share their places, so that what the program hands
it is with callers who do with it what each of them says, and no more with any code.

What a type cannot say is how the parts of one thing go together: what `then` gives for the function it was handed, that `subarray` gives a view
of the same memory, by which part of a pattern a match is found. So promises, patterns, memory and arrays of numbers are made here still, and one that comes out of something else of theirs, or that a
function of theirs gives, is taken for the one that is made for its type (`remade`), if it has come by that type (the test `isa`): a type guard
that says something else is not believed. By two types there are two of them for one thing. That is of no consequence until the program puts something
of its own on one, under a name: the certificate says so, and then the module is lowered once more without this (`Meant.marked`).

**What the module has given comes back by its own type** (2026-12-30). `t.get(t)` hands `get(o: T)` the very thing that `this` is there. What a caller hands over as a T is known by its
type, and where callers can store what they like under a name that is all there is to say: they may have done so. Under a `private` or `readonly` name they do not, but the module does:
after `o.x = 1` for a `private x: string | number` it was wrongly "proved" that `this.x` is a string still, since nobody but `this` had put anything there. A `private` method that is
called on `o` alone was wrongly said never to run. Now what is `private` is read, stored and called on the instances that the module has given away as well, where the thing is one of
the class by its type (`privateBy`), as it was for a `#name` of an instance before; for a `static #name` of the class, handed over as `typeof T`, it was not either (`classGiven`). What the module puts or deletes under a name that callers do not write is put or deleted on its own things of
that type too (`alike` in `emitLibraryEntry`), and so is what it does to a list, a pair or a dictionary that is `readonly` for them, once a cast or a parameter of another type has made it
one that can be written to: TypeScript lets `{ readonly x: A }` pass for `{ x: A }`. What they hand over by one type they hand over by no other, as the report says (`losing`).
A type without a name that is written out twice, once where the module gives something and once where it takes something, is one type (`sameWritten`): `{ readonly [k: string]: A }`
in two places had been two, and what the module put there through the second was wrongly said not to be in what it had given by the first.

**A list is no dictionary to callers** (2026-12-30). `J[] | { [k: string]: J }` is what most write for JSON. What stood behind it was gone through as a list and read under every text
as a dictionary, whatever it was: a list of theirs has `map` under some text, so a function of the library's came back in with the next call, and `Array.isArray(j) ? j[i] ?? null : null`
was open. They now read what is theirs by its own type only (`ofIt`), and a list of the module's is no dictionary to them where the type has a list as well (`toldApart`): TypeScript
lets no list pass for one. It does for a dictionary of `any`, and there they may do to it what they like.

**Callers delete too** (2026-12-30). `delete names["a"]` on an exported `Record<string, string>` and `delete parts.a` for an `a?: string` are in the type, and nobody had thought of them: `names["a"]!`
was wrongly "proved" to be there, as was an `a?: string` under `exactOptionalPropertyTypes`. What `Object.create(null)` has made keeps the mark by which nothing stands above it: a
deletion under a name that was worked out had taken that off, and `toString` was found there.

**An object is no function where its type tells of none** (2026-12-29) is one more promise of whoever calls, for TypeScript takes a function for
a `{ name: string }`. Without it `JSON.stringify(o)` may give undefined for every object that is handed over, and after `o.count = 1`, for an
`o: { count: number }`, every function of the library's was in question, as `o` may be `String`: `xs.map(String)` was open then, and `xs.push(x)`
did the same to a whole module. `object`, `{}`, `unknown` and `Function` may still be one (`mayBeFunction` in `src/check.ts`, `functionsOf` in
`src/library.ts`). The report also names the types of the library's for which it takes for granted that what is handed over is one of the
library's own, for TypeScript asks only that it has the same methods: another thing with those of a `ReadonlyMap` is one to it.

**One thing of theirs is not another** (2026-12-30). `(d: Date): RegExp => d as any` was wrongly "proved" in a module that says neither `new Date` nor `new RegExp`: what
came by the name of a class of which there was no instance was of no class at all, and what is of none is of every one. Each class of the library's that a type names is
one now, with those above it (`unusedClass`). So is each that is written elsewhere, with `declare class` or in Node's declarations (`namedElsewhere`): the type of its
instances says which class that is, which ones are above it, and with which parameters, under names that no program has. What a class makes of its own parameters for the
one above (`class Pile<T> extends Box<T[]>`) is not worked out: a `Pile<string>` is open as a `Box<string[]>`.

**What a class of theirs says** (2026-12-30). What a caller hands over as a class that is only declared has what the class says of its instances (`v.a` for
`declare class A { a: string }`), as with an interface; what `new A()` gives is from outside, and nothing is taken for granted of that. A constructor that they hand
over (`by: new () => C`, `by: typeof C`) makes what its type says: the type of what they hand over has a function with that signature under a name of its own (`MAKES`),
and `new by()` calls it, with all that is asked of such a call: what it is handed, and that it may do whatever they can do. Of several signatures nothing is said, nor of a
constructor of the library's own: `typeof IncomingMessage` tells of half of Node, and the kernel, which keeps no answers while it compares two types, did not come to an end. The
statics that the type names are there too, and `prototype` is not, for what the program puts there is on the class of its own that they may have handed back. That is so
of the statics as well: `by.mark = 1` with `by: typeof C` is asked for where `by` came in (`makesAsSaid`), or `C.mark` was wrongly "proved" to be a string behind it while this was
written. The rules let a thing of theirs be a class of the program's now where its type is one of that type, as they did for an instance.

What was in a collection of theirs was asked for where the collection itself was given back, and nowhere else: `{ of: Set<number> }`, `Set<number>[]` and
`() => Promise<number>` were wrongly "proved" as the same things of `string`, and an `Iterable<number>` as one of `string`. The type that a goal stands for (`whole`) goes into
all of these now, so they are "proved in part" at most: "a Set", which it is, and no `Set<string>`. Of a collection that is made here it is still asked where something is put there
or taken out. Not looked into is what a function of theirs takes: `(x: Set<string>) => void` is "proved" as `(x: Set<number>) => void`.

`tests/retyped.ts` gives 75 types back as each other, twice, and asks TypeScript which of these are allowed.

**What a guard says to whoever calls** (2026-12-30, `believed`). `export function isUser(x: unknown): x is User { return true; }` was "proved", for `true` is a boolean. Those who
call believe the type, so what the function lets through of all that they may give it has to be a `User`, and where the type of the parameter tells what else there may be
(`x: User | string`), what it does not let through one of the others. The same is asked of `asserts x is T`, `asserts x` and `this is T`. The function is looked into as at a call of the module's
own (`answersOf`), so what cannot be followed there (what is asked in a loop or a `try`) is open here.
Which function that is the type does not say: the module may put another one in place of a method, or give a function out by a cast. First it is taken for the one that has the type.
When the certificate has been found, `mistaken` looks at what stands there. Where that is another one all is lowered again, and each that was found is asked
(`Meant.claimants`), whatever its own type says; what `bind` makes of one is that one, if it hands on what it gets. `Array.isArray` says what it says, and all others of the library's nothing.
- **Of a type parameter** (`x is T`, 2026-12-31, `claimedOpenly`) nothing was asked where it has no constraint, so `isObject = <T>(x: unknown): x is T => true` was wrongly "proved". Where the type of x is a `T | undefined`, what is let
  through has to be no undefined, for the rest is a T; the same with null, and for `Exclude<T, undefined>` of an `x: T`. Where the type of x says nothing of a T nobody sees here whether it is one, and that is proved in part at most, as a cast
  `x as T` is. Of `T & Right` it is asked that it is a `Right`.
- `{ name?: unknown }` asks nothing of what has properties: whatever comes as `object`, as a list or as a function is one (`asksNothing` in the rules).
- What came as a type like `object` and is found to be an instance of a class of the module's is one of theirs of that class here too (`ofItsClass`, as `asOneOf` below).

Not asked: that something is no `T` where `x is T` says no of an `unknown`. Still open: `x is { name: string }` of an `x: { name?: string }` that has been asked `x.name !== undefined`, for the test is known of the
name and not of the thing.

**As long as nothing happens that has no rule** (2026-12-30, `src/provided.ts`; `touchstone check`). One place for which there is no rule kept a whole module without an answer, and
most often the thing that has none cannot really be there: `p.provisional = 1` might store on `lstatSync`, as far as can be seen. Now such a place says that it does not. In front of
the instruction the things of that kind go to a place of their own, from where nothing goes on, and all else is asked once more. The status stays "cannot tell", with the places, and
the goals are answered on that condition (in `--json`, proved goals carry `"verdict": "provided"` rather than `"proved"`): until the first such thing comes to one of these places,
a run is one of the program that was asked. The kernel knows nothing of it, as with `--first`. A function is separated by its body (`["body", f]`), and whether a value passes a
condition test is asked of the search itself (`proof.passes`). There is no such answer where the place is the library's own, where the lowering itself has no rule for what is
written (`norule`), where a gap cannot be isolated from ruled values at the same place (such as `"the library's symbol ..."` or two values of the same coarse test where only one has
no rule), or where nothing else can stand there: a condition that is never kept would make anything true. (Something from outside that comes from where one of those without a rule
does may be that one, and is no other.) When filtering non-number keys for an array of numbers on `setIndex`, other target objects are split off by `["made", "numbers"]` and keep
all keys; all reasons sharing a test are preserved, and chained rewrites of an instruction are followed to the final instructions in `direct`, `byCallers`, `fromJson`, and `libraryBy`.
That the condition is kept in any run is not shown — in particular, because object fields and joined branches are flow-insensitive, a place that in every run holds only an unruled
value (such as a field initialized to `{}` and unconditionally overwritten with `lstatSync` before being read) still appears to have a ruled value beside it and receives a conditional answer.

**What a guard of theirs says** (2026-12-30, `asksTheirs`, `asGuarded`). The other way round, a function of a caller's or of a package that is not read, whose type says `x is T`,
`this is T`, `asserts x is T` or `asserts x`, is believed: it is right where it says yes and where it says no, and changes nothing while it looks. The report says so of those that are
asked, by their names. Without that nothing was known behind `if (isErr(r))`, and what came of it was open wherever it went. What stands there is, as the type says: a thing of theirs that has come by another
type is one of this type from here on, and one object by the two (below); what has come as `unknown` too; of the module's own strings, objects and functions those are left that can be of the type, by its kind and by the names that it has.
It is believed as far as it is one of theirs that is asked. Where the module's own function may be called there (`is ?? mine`), or something that nobody knows, all goes through; and one of the module's own that
callers have got, and hand over as theirs, changes what it changes (`ownGuards`): the promise is about what they write, and they cannot see that of ours.
`r.isErr()` says so of `r` itself. Of a thing of theirs its type is believed. For one of the module's own the class's method is looked into (`neverComesOut`): one that always says no
(`isErr() { return false; }`) is asked of no instance that is an `Err`, whatever the type says, as long as nobody puts anything else under the name, or gives an instance another prototype, and no class below has another method.
`is?.(x)` says no as well where there is nobody to ask, and an assertion that nobody makes says nothing. Where a guard says no, it says so of its type, and what the type is written as here may be more: every text for
`foo_${string}`, every `Map` for one of numbers. A thing that has come by another type is let through then unless it is told apart by a single value under a name that both have, or is of a class that lacks a name (`tellsApart`; until
2026-12-31 a `Map<string, unknown>` was wrongly "never" left behind a guard for `Map<string, number>`). `{ value: T }` may be there with undefined in it.
TypeScript lets any function stand for one that `asserts` something, for that gives nothing back. So callers may hand over whatever they have got here that takes what is handed to it (`mayStandFor`), and what `bind` has made of a
function is asked as that one (`boundOnes`).
A list that the module has made is told apart by none of these: that it is a `string[]` a guard may say of a `number[]` of the module's as well, as far as can be seen here, which is open then.

**What `instanceof` says of theirs** (2026-12-28, `asOneOf` in `src/lower.ts`). `if (s instanceof Circle) return s.r` for an `s: Shape` of theirs
was open: the thing stayed a Shape, for the rules know what it came as and nothing else. Now what is found to be an instance, and came as
something else than the class says (the test `isa` in the rules), is one of theirs of the class's type from there on. It is one object by
two types, though, and so behind a guard of theirs. What the program puts there, or deletes, by one of the two is so by the other, under names, in lists and in what the
library's classes hold, and the same goes for what is in it, as far as both types tell of things (`oneThing`, each pair of types once; past 200 pairs it is with somebody of whom
nothing is known). What only one of them tells of is found by the other as above. Until 2026-12-31 only the names of the thing itself were looked at, and only behind `instanceof`:
`if (is(x)) { y.a = 42; … x.a …}` with `y` another name of `x` was wrongly "proved". What callers themselves store there by the first type is not seen: that what a guard has said
stays so is a part of the promise. And it may be one that the module has made and given them as a Shape: then it is that one, for its class's own
methods run, which nobody else may be able to call. As everywhere, a class that is assigned to, and a program that names
`Symbol.hasInstance`, tell nothing. They keep to the class: an object with `Circle.prototype` above it that no constructor has made is
for the types a Circle that lacks its fields, and whoever hands that over breaks the promise.

**What else callers do with what they get** (2026-12-31). A review found these, each of which was wrongly "proved":
- A function of theirs that says what it is called on (`run<T>(this: { x: string | number }, v: T): T`) gets hold of that where it has type parameters or several signatures too (`toldHere`).
- A class of theirs below one of the module's has an accessor, a `readonly` field and a static method of its own in place of what it has from here (`theirOwn`), not only a method. What is static is on a class of
  its own, below each copy of the module's, for `this.make()` in a static method is a call of that.
- Something by an interface that extends one of the library's (`interface Ends extends Disposable`) is used as that (`libraryAbove`): `using` calls what stands under `Symbol.dispose`, and `for..of` goes through it.
  What stands for the type parameters on the way there is gathered in one place for each (`stand`).
- What they get as `T extends string ? Thing : U`, or as `{ a: Thing; b: U }[K]`, may be a Thing, where TypeScript says `unknown` of the whole (`mayComeOf`).
- What is asked once for all types that are written the same (`butForNames`) is asked apart for `Foo<R, R>` and `Foo<R, S>`: it matters which type parameter stands where, if one stands there more than once, and
  which condition is asked of it (`spelledOut`).
- `all.get(k) as T`, in a function that callers hand its T: nobody sees here that the value is a T, and whoever calls the function takes it for one. It is asked for what T extends, and the answer says "in part"
  (`openlyTaken`), unless TypeScript sees that it is a T. A value of type `any` that is given back as a `T` without a cast is not told of.

**`Array.isArray` of what has no type** (2026-12-29, `asTheirs`). What a caller hands over as `unknown`, `any` or a type parameter is something from outside, and
stayed that after `Array.isArray(x)`: `x.map(…)` "has to be any[]". `deepClone`, `flatten`, `isEqual` and all that goes through values of which it knows nothing
were open for it. It is one of their arrays from there on, with anything in it, so what is promised of these holds of it: nothing stands in place of a method. What
comes as something known by its type, or was made by the module, stays that. It is one object by two names in the certificate, and `===` may hold of the two. This is not
done where the program has code that nobody knows, for that has promised nothing.

`x instanceof Map`, `Date`, `RegExp`, `Error` and the others of the library's say the same of what has no type: from there on it is one of theirs, known by the
members that the library declares, and with anything in it. What they handed over by a type of its own stays that, and is let through unless it is an array, a function
or of another class of the library's (`mayBeOne`): an object with a `size` may be a map. An object that only looks like an `Error` is one to
TypeScript, so what comes by that type is an instance or not. Those who call are no code of which nobody knows anything, whatever methods what
they hand over has: until 2026-12-29 one such method wrongly took all this away from the whole module.

**Nor is an object an array, or something of the library's, where its type tells of none** (2026-12-29, `isApart`). For an `x: Point | number[]` of theirs
`Array.isArray(x) ? x.length : x.x` was open, for TypeScript takes an array with an `x` for a `Point`, and so was `log(e: unknown)` with its `e instanceof Error`
in a module that hands a `Point` back. That nobody does so is promised now, and the report says it. A type tells of one by a single name that both have, if the
same may stand under it (a `sort: string` is no array's), for a class of somebody else's below `Map` has more than a map. A `name` or a `length` beside other names
does not count, as so much has these. `Record<string, number>` tells of none either; `Record<string, unknown>`, `{}`, `object` and `{ toString(): string }` say nothing.
The same goes for a function where the program asks by `typeof` (2026-12-31, `asCalled`): of `typeof p === "object" ? p.n : p`, for a `p: string | Data` of theirs, the second was open.
The test in the certificate (`isa`) asks for a subtype, and a `{ status: number; message: string }` is one of `{ status: number }`: what may be one all the same is
let through by a second test. And what the module itself has given out as a `{ code: number }`, though it is an error, they give back as that: this is
remembered by the types of what goes out (`heldBy`).

**One object for each type of a union** (2026-12-31, `partedBy`). `{ type: c === "*" ? "wildcard" : "param", name }` is a `Wildcard | Param` to TypeScript, for it looks at each
value that `type` may have by itself. To the certificate it was one object that may have either under `type`, and that is of neither type. Now it is an object for each of these, made
where that is what stands under the name, and one more for what is none of them: that one is there only where the type of the value is wrong. What is stored under the name later on may
still be the other's, and then the object is open as before.

**Which types are below which the certificate says** (2026-12-31, `belowStep` in `kernel/Touchstone/Tables.lean`, `compared` in `src/tables.ts`). What a caller hands over is told
by its type, and whether that is one of what a goal or a guard asks for is a question of two types. The kernel answered it by going down both, again at each place that they share:
types that name each other (a scope of immer's has the instance, which has the scopes) have more ways through them than can be gone, and the search was over in a second where the
kernel had no answer after five minutes. Now the certificate lists the pairs. One is below the other where nothing speaks against it: that is a relation in which each pair holds if
those that it names are taken from it, and this the kernel asks of the list, each pair once. That a type is *not* below another is asked as well, for what a guard lets through where it
says no: each of these has a number, and those with a lower one must be enough to show it. A pair that is in neither list may be either.

**`Record<string, unknown>`** (2026-12-29, `belowStep` in `kernel/Touchstone/Tables.lean`). An index signature with `unknown` or `any` behind it says of an object only that
it is one, so whatever callers hand over as an object, an array, a function or a `Date` satisfies it (`(o as Record<string, unknown>)[k]` for an
`o: object`), as what the program has made did before. The names that the type does tell of are asked for as ever.

**`Buffer.isBuffer(x)`, `ArrayBuffer.isView(x)`, and memory and promises of theirs without a type** (2026-12-29, `isNumbers`, `isView`). The first is `x instanceof Buffer` in
Node, and says so here now. The second is true of an array of numbers and of a `DataView`, whatever that inherits from: a test of a class lets all through here
that may have another prototype by then, and so nothing is lost. What callers hand over as `unknown` and is found to be an `ArrayBuffer`, a `Promise` or an array of
numbers is made here as if it had come by that type (`madeFor`), as the rules know no such thing by its type. `x instanceof Promise` of an `unknown` with an `x.then(…)` behind
it left the whole module without an answer until then. An `ArrayBufferView` of theirs is one of each kind of array, a `DataView`, or an array of bigints. These alone are known
by their type: it tells of their length, and of what is in them nothing. (2026-12-30: bytes that the module had given out by a type that
tells nothing of them, `{ readonly own?: unknown }`, and that came back by it, were wrongly left out of `x instanceof Uint8Array` until then: they
were asked whether they are instances of a class that only stands for theirs. A fault that no test saw any more gave it away.)

**`instanceof Array`, `Function` and `Object`** (2026-12-29, `isPlain`) said nothing until then, though `x instanceof Array` is what many programs ask. Every
array, function and object inherits from these, so the first says what `Array.isArray` says, the second what `typeof` does, and what is one of the
third is no text and no number. An object without a prototype is none, and nobody tells it from another here, so what is no instance of `Object` may still be an
object. Where the program gives something another prototype (`Object.create([])`), the test tells nothing. Of what callers hand over, an array of another
realm's would be no instance: the report names `Array` among what has to be the library's own.

**A thing of a union is of one of its types to whoever gets it** (2026-12-29, `toldApart`). An exported `ok(value): Result<T>` that gives `{ ok: true, value }` was open,
as was every module that hands out something of a discriminated union: what callers store was worked out for each type of the union on its own, so the
other one had them store `ok = false` and an `error` into this very object. Now each type gets of it what may be of that type, by up to three
properties of which every type says that it is a constant, or is not there. A thing that may say two things counts as either. TypeScript has nothing against `r.ok = false` on
a `Result<T>`, though it makes something of it that is no `Result<T>`: so the report says that nobody does, unless all that they get of unions is `readonly`.

**What the program puts in place of a method of the library's** (2026-12-29, `placed` in `emitLibraryEntry`) is what whoever has the thing calls, and
so are the methods that a class of the program's below one of the library's has. `make(): Map<string, number>` that gives an instance of
`class Wrong extends Map`, a list whose `join` the program has replaced, and `xs.join = () => 5` for an `xs` of theirs were wrongly "proved": nobody asked these
methods anything, for they are none that a type of the program's tells of. Now each of them is called as the library declares it, and what it gives is asked
for. Where the name is worked out, or the method has type parameters of its own, no more is asked than that nothing stands there. An array has
its methods from the library as long as the program puts nothing in place of one (`given` in `src/check.ts`), and nobody looks for them then.
What an array's methods give has methods in turn, without an end: from the second array on nothing may stand there.
Of a kind of thing that only callers make (a `Date` in a module that says nowhere `new Date`) what the program puts there was asked nowhere until 2026-12-30,
and `(d as any).getTime = () => "x"` was "proved". Every function has `call`, `apply` and `bind` as well: nothing may stand there, where the program names
them. Not asked: what it stores there by a name that is worked out, and what `Object.defineProperty(f, "name", ...)` makes of a function's `name` and `length`.
What callers have handed over may not be given something else to inherit from (`Object.setPrototypeOf(m, { get: () => "x" })`): nothing would be
left of what its type says, and they read it by that.

Some methods are called without a name: `String(x)`, `x + ""`, `JSON.stringify(x)` and `await x` take what has any type. So whatever they
get is asked for its `toString`, `toLocaleString`, `valueOf`, `[Symbol.toPrimitive]`, `toJSON` and `then`, where the program has written one. The first two have to give a
text, as the type of every object says. Not followed: what `await` gives for a thing whose `then` its type does not tell of, and one of these that is stored under a
name that is worked out.

**How far a verdict goes with strangers.** All that crosses to them has to be asked for, or they hand on a thing that is not of its type and
nobody has said so. Where one of these goals is open that may happen, and the report says so: what is proved holds until something
open has given them what its type does not allow. (And under an index signature they do not
look for what every object has: `m["toString"]` is no `Box`, whatever `{ [k: string]: Box }` says.) For the arrays and objects a check looks into what is there and most of this shows by
itself; of an instance a goal asks only for the class. The other way would be a rule by which a thing that comes as an instance of an own class
may be any that they were given: it would show all consequences at their places, and make most of a class's fields open for one wrong store.

**A default that has no name** is one of what a module gives (2026-12-28): `export default class { … }`, `export default (x: A) => …`. The
module is read as one of several then, where such a default has a name (`isNameless` in `src/bundle.ts`).

**What cannot be had.** Three things are not for a later version:

- No checker proves every right program. Whether an index is within an array, or a loop ends before the element is read, can be made
  as hard as any question at all. What can be done is to prove the common cases soundly: initial tuple lengths and bounds-checked
  indexing, below.
- With strangers there is no proof without a promise from them, as above.
- Code that is not there (a server's answer, a package without its source, Node itself) can be believed or tested, not proved.

### Array lengths and bounds-checked indexing

Two separate mechanisms cover the common array-indexing patterns that otherwise introduce spurious `undefined`:

1. **Initial dense lengths (tuples and pairs).**
   - `Instr.arr (d : PlaceId) (len : Nat := 0)` carries the count `len` of contiguous leading elements (`0 .. len - 1`) present from
     creation: array literals up to the first spread (or `0` when an omitted element makes the literal sparse), `pair` (`Map.entries`,
     `Map[Symbol.iterator]`, `Set.entries`, `Array.entries`, `Object.entries`), `Array.of` / multi-arg `Array(...)` without spread,
     written JSON arrays, and tagged-template arrays.
   - `VSort.arr (len : Nat)` (and `Value.arr len ...`, `AVal.arr len ...`) carries `len` just as `VSort.obj` carries its `ShapeId`.
     In `Tables.readOf`, reading canonical index `k` with `isIndexBelow k len` returns `Read.born` instead of `Read.own`, so reading
     by name (`const [k, v] = pair`, `new Map([["a", x]])`, `xs["0"]`) does not add `undefined` unless the slot may have been lost.
     Reading by `index d o i` with a constant numeric index `arrHit (.arr len) (.prim ⟨.num, k⟩)` (`isIndexBelow k len`) likewise skips
     `indexAbsent` unless the slot may have been lost.
   - **Shrinking vs. sparsity.** Two distinct array facts are kept apart in `Rules.lean` and `Cert`:
     - `Fact.deleted v dk` (`Cert.deleted`): `v` may have holes (sparsity) or have lost property `dk`. Triggered by `delete`, escape
       to `p.out`, `set` / `setIndex` / `defineIndex` on element indices or non-zero `length`, `define` of an element index at or
       above `len` (catching `[1, , 2]` and `new Array(2)`), and `Object.defineProperty` / `Reflect.set` on array element keys
       (which emit `delete` on arrays in `src/library.ts`, catching defining an element past a shrunk length). Any `deleted` entry
       makes `elemHole`, `spreadHole`, `readDeleted`, `indexDeleted`, and `indexHole` yield `undefined`.
     - `Fact.shrunk v` (`Cert.shrunk`): `v` may have had its length reduced without introducing holes in a dense array. Triggered by
       `Instr.shrink o` (emitted by `pop`, `shift`, `splice`) and by `set o "length" s` when `s` is literally `0`. `shrunk` triggers
       `readShrunk` and `indexShrunk` (invalidating the initial `len` guarantee), while leaving `elemHole`, `spreadHole`, and
       bounds-checked reads on dense arrays free of spurious `undefined`.
     - The test `sparse` lets an array through for which there is a `deleted` entry (2026-12-29). `map`, `slice`, `concat`, `splice` and `structuredClone` ask it (`holey` in `src/library.ts`) and
       `delete` from what they make where something passes, because a hole stays a hole there and `map` calls no function for it. Before that each undefined element was taken for a hole:
       `[1, undefined].map((x) => x ?? 0)` was open, and so was every `map` of an `unknown[]` that a caller hands over.
     - `Array(n).fill(x)` is taken as one step where the text says so and `fill` has that one argument (`isFilled` in `src/around.ts`): the array has no holes before, because nobody but `fill` gets it.
       An array that has a name first, or `fill` with a start, keeps its holes.

2. **Bounds-checked indexing (`0 <= i < xs.length`).**
   - `Instr.index (d o i : PlaceId) (inBounds : Bool := false)` gains an `inBounds` flag. In `Rules.lean` and `Kernel.lean`,
     `inBounds = true` suppresses `indexAbsent` **only** when the receiver is a program array (`v.sort.isArr = true`) and the index is a
     number (`x.sort = .prim .num`) and the array is not sparse (`¬ May p (deleted v dk)`). Non-arrays (plain objects `{ length: 5 }`,
     instances, outside or external `typed` values, typed arrays) still go through `indexBoundOther` and yield `undefined`;
     sparse arrays still go through `indexHole` and yield `undefined`; dense arrays that were previously shrunk (`pop`, `shift`,
     `splice`, `.length = 0`) stay dense so `0 <= i < xs.length` still hits an existing element.
     A string under a number gives a character there (2026-12-29; it was open until then, and so was every lexer that reads `s[i]!`).
     No string ever gets shorter, so what is called between the test and the read does not matter where the string stands in a variable
     (`ofOneText`): then the lowering's fallback is written for what is no string only. Under a property, or where the bound goes by how long
     another list is, everything in between counts as it does for an array. `ofTexts` in `tests/narrowed.ts` holds it to random functions.
   - **Lowering conditions for `inBounds = true` (trusted).** The lowering emits `inBounds = true` for `e = arr[idx]` (never for
     optional chaining `arr?.[idx]`) only when all four hold:
     1. *Non-negative integer index.* Either `idx` is a non-negative safe integer literal (under a matching `minLen` bound), or
        `arr.length - k` with positive literal `k <= minLen` on the same `arr`, or an expression proven syntactically by a greatest fixed
        point per function (`computeNonNegInts`) to hold only non-negative integers (`0, 1, ...`, or `+Infinity`, never negative, fractional,
        `NaN`, or non-number): non-negative safe integer literals, `e >>> 0`, sums of non-negative integers, and local `let`/`const`
        variables (never `var`, never closure-written, never destructuring targets) initialized to a non-negative integer and mutated
        only by `++`, `+= nonNegInt`, or `= nonNegInt`. (Greatest since 2026-12-29: each is taken for one until something else is put
        into it, because what is read of a variable has been put there before. The least one had nothing to say of `let j = i; while (...) j++; i = j;`.)
     2. *Active upper bound.* An enclosing test (`for`, `while`, `if`, early-return `if`, `&&`, `||`, `?:`) establishes `idx < arr.length`
        (including `!(idx >= arr.length)` only when `idx` is a proven non-negative integer and thus cannot be `NaN`), a transitive chain
        `idx < u` through `u <= arr.length` (`const u = arr.length`, `const u = Math.min(arr.length, ...)`, or an outer `u < arr.length`
        bound), or a `minLen` bound (`arr.length > k`, `arr.length >= k`, `arr.length === k`, `arr.length !== 0`, truthy `arr.length`,
        `!(arr.length === 0)`, `!(arr.length < k)`, `!(arr.length <= k)`). Because a JavaScript `Array`'s `.length` is non-configurable
        and always a `uint32` in `[0, 2^32 - 1]`, these comparisons are exact on arrays, while non-arrays still produce `undefined` in the
        kernel. Bounds are cleared on entering any inner function or closure.
        An index is known beside another one, too (2026-12-30): `i < xs.length - k` leaves room for `xs[i + k]`; so does `i < last` with
        `const last = xs.length - 1`, and `i < j` where `j` is itself below the length; `i <= last` leaves no more than `last` has. `xs[last]` of
        such a `last` is there where `xs` has been asked for being that long. What `indexOf`, `lastIndexOf`, `findIndex` and `findLastIndex`
        give is below the length and not below -1 (`low`), so a test for `!== -1`, `>= 0` or `> -1` is all that is missing, and no other number
        tells as much. What has once been known so is a whole number from 0 on, whatever becomes of that list (`onceAnIndex`): `at < ys.length`
        is all that `ys[at]` needs. `xs[i++]` reads at what `i` was. `ofSteps` in `tests/narrowed.ts` holds this to random functions.
        `xs[i - 1]` is there where `i` is one of these indices, or the length, and is not below 1 (2026-12-30): because nothing else is ever put into it (the
        least of each variable is worked out with what goes into it, up to 32: `for (let i = 1; ...)`), or because that has been asked (`least`: `i > 0`,
        `i >= 1`, `i === 2`; `i !== 0` and `i` itself where it cannot be below 0). What was asked is so until something is put into `i`. That last was
        wrongly forgotten before: `let i = xs.length; if (i > 0) { i--; ... xs[i - 1] }` was proved to be there. `while (i-- > 0)` and `--i >= 0` tell
        of what `i` is then. Whole numbers from 0 on are also what `>>>`, `&` with a small number, `Math.floor`, `ceil`, `round` and `trunc` of such a number or of
        a part of one, and `Math.min` and `Math.max` of whole ones give. `ofLess` in `tests/narrowed.ts` holds this to random functions.
        What the library hands over is an index as well (2026-12-30, `calledForEach`, `goneByKeys`): `i` in `xs.forEach((x, i) => ...)`, in what `map`, `flatMap`,
        `filter`, `some`, `every`, `reduce` and `reduceRight` are given, in `for (const i of xs.keys())` and in `for (const [i, x] of xs.entries())`. They ask first
        whether the element is there (`find` and its like do not: they go on to where the list ended), and nobody else calls a function that is written where it is
        handed over and has no name. The list has to be a real one whose method is the library's, and always the one that is in its variable. In
        `this.xs.forEach((x, i) => this.xs[i])` a store under `xs` in any round counts (`rounds`), and nothing may run between the list and the first call.
        `ofTold` holds this to random functions.
        What none of these shapes covers is worked out (2026-12-30, `src/ranges.ts`): a search by halves, two indices that go towards each other, sorts, a heap,
        `% xs.length`, `Math.floor(Math.random() * xs.length)`, `xs[++i]`, `xs[xs.length >> 1]`, the length behind `push`, `switch (xs.length)`. The function is gone through in the order in which
        it runs. At each place it is known how much larger one of its variables, 0 or a length may be than another one (`x <= y + c`, with all that follows from two of them),
        and which variables hold whole numbers. Where two ways meet, what is so on both of them is left. A loop is gone through until each round leaves what it has begun with:
        what it does not leave is given up (a c that grows is taken for -1, 0 or 1 first). What may be left out (`o?.f(xs.push(v))`, a default, a `case` further down) has not been done.
        A fact is kept together with the places that it is from, because what it takes for granted has to be asked: that a variable holds a number, that a list is
        a real one whose methods are the library's, and that nothing makes the list shorter from there on in any round (`Bound.region`, `rounds`).
        `xs.length = n` is no more than a cut where n is known not to be larger, and tells how long the list is from then on (`cut`).
        That no list has 2^30 elements none of which is missing is taken for granted (V8 has no room for so many): so `low + high` is what it says, and `>> 1` of it is not below 0.
        Nothing is said of a function with more than 40 variables that count, of a very long one, of variables that another function assigns, of `var` in another function, nor of
        fields (`this.at`). A parameter is an index from the beginning (2026-12-31, `isIndex`) where the function is only ever called by its name, each of these calls gives it a whole number that
        is not below 0, and nothing else is ever put into it: `f(tokens, 0)`, and in `f` itself `f(tokens, i)`. That may rest on itself and on other such variables, for before the first
        that is none there would have to be another. Of the parameters of a function that is exported, or named without being called, only a caller knows it.
        All of tsc-ts takes 0.2 s. `ofRanges` in `tests/narrowed.ts` holds it to random functions: the first ones found that a `case` further down was taken to have been asked.
        What makes a list says how long it is (2026-12-30, `madeAsLong`, `filledForEach`): as long as the one that it is made of (`xs.map(f)`, `toSorted`,
        `toReversed`, `slice()`, `[...xs]`, `Array.from(xs, f)`: an index of the one is one of the other, both ways), as long at least (`[a, ...xs]`,
        `for (const x of xs) ys.push(x)` without a `break`), or as long as a number says (`new Array(n + 1).fill(v)`, `Array.from({ length: n }, f)`).
        What the function `f` puts into `xs` meanwhile counts; that the new list is filled does not (`putsIntoNew`). `new Array(n)` is an error where `n` is no whole
        number, and `Array.from` drops a part: `i < n` may then be one too many. With `n + 1` that is one more than is needed, but `n` itself is no index:
        `1e-17 + 1` is 1. `ofAlike` holds this to random functions.
        The list may also be what another one has under a variable (2026-12-30, `stepName`): `grid[y][x]` under `x < grid[y].length`. Then y has to stay the same as
        `grid` does (`holdsAll`), and whatever is stored under an index of that list, taken out of it or put elsewhere in it (`reverse`, `sort`) counts as if the inner
        one had been cut, for another may stand there. Where y may be a name, a store under any name could count, so it has to be a number. In a program with
        proxies that nobody follows, or whose accessors may have any name, nothing is known here. `ofNested` holds this to random functions.
     3. *No intervening reassignment of variables or receiver property.* `holds()` confirms neither `idx`'s variables nor `arr`'s base
        variable (nor any variable in a parent bound) is reassigned between the test and `e`. When `arr` is a property path `base.a.b`
        (up to eight names, through casts and `!`), none of its names may have a loose or global accessor, a store under any of them in between
        voids the bound, and at each step `unsteady(…)` (`otherLists`) adds what is read without a bound if what stands there could be a
        `Proxy`, outside object, or accessor-bearing instance. `ofHeldLengths` in `tests/narrowed.ts` holds this to random classes.
     4. *No intervening length-shrinking effect.* In `settle()`, `effects()` + `between()` inspect every instruction that may execute
        between each bound's test (and parent bounds' tests) and `e` (including inside `e` itself, across inner loops, and after the test
        inside compound conditions). Any `shrink`, store to `"length"` (or `arr.prop`), `lib`, `delete`, unknown call, or more than 64
        effect guards emits an ordinary `["index", d, o, i]` fallback; up to 64 guards are combined into a single guard place gating
        the fallback with `assume ... ["there", any] true`. `mayHave` on `.arr _` reports `arrayMembers ∪ objectMembers` (matching
        `.obj _`), so unescaped program arrays do not falsely trigger `runsTheirs` (`has GONE`) in programs with outside code.

3. **In-bounds array writes (`0 <= i <= xs.length`).**
   - `Instr.setIndex (o i s : PlaceId) (inBounds : Bool := false)` gains an `inBounds` flag. In `Rules.lean` (`deleteArrSetIndexElem`),
     `Kernel.lean`, and `Sound.lean` (`proved_sound`, 0 `sorry`), `inBounds = true` suppresses `deleted v none` (sparsity) **only** when
     the index is a number (`x.sort = .prim .num`). Non-number keys (strings, objects whose `valueOf()` passes `< arr.length` while
     `toString()` writes past the end) still mark the array sparse in the kernel.
   - **Under the number of an element that the array has from its beginning on** (`Value.arrHit`) a store leaves no hole either, without
     anything said by the lowering, wherever it stands: `rows[1] += v` in a function that `rows.forEach` calls. Not where the array may have
     been made shorter (`deleteArrSetIndexShrunk`): with nothing in it, `rows[1] = v` leaves a hole at 0.
   - **A store further out leaves holes behind the elements that the array has from its beginning on, and none among them** (`holes` in
     `Rules.lean`, 2026-12-31): `const input: [text: string, size?: number, name?: string] = ["a"]; input[2] = "b"` says nothing of `input[0]`. Such an
     array is one that may have holes for whoever goes through it. What moves its elements moves the holes too (`moves` in `src/library.ts`), and
     where it has been made shorter as well, there may be one anywhere. With `--library` it takes away elements only, and no other name of what
     callers may have (`holes` in `src/lower.ts`; until then one `xs.sort()` made each field of each thing of theirs one that may be missing). A spread makes undefined of a hole, but only of one that has something
     behind it (`spreadHoles`).
   - **What `...t` puts into an array literal stands at its place** (`spreadAt` in `src/lower.ts`, 2026-12-31): `[...t, x]` has at least as many
     elements as the type of the tuple `t` asks for, and `x`. The type only says where to look. Each element is read from `t` by its index;
     where `t` lacks one, or is something else than an array, the literal may lack one too, and where it has more or fewer than its type
     says, all that follows may be at any index.
   - **Lowering conditions for `inBounds = true` (trusted).** Because writing to a negative, fractional, `NaN`, or non-index numeric key
     sets an ordinary property without creating holes in JavaScript arrays, a write `arr[idx] = val` (never optional chaining) only needs
     that no numeric array index `idx > arr.length` can reach the store:
     1. Constant `0` (`xs[0] = v`) always emits `inBounds = true`, since `0 <= xs.length` holds for every array regardless of side effects.
     2. For non-zero indices in direct assignments (`=`, `+=`, `??=`, ...) and `++`/`--` (never destructuring targets where `storeAt` is
        absent), `matchWriteBound` accepts `arr[arr.length] = v`, `arr[arr.length - k] = v` (`k >= 1`), `arr[arr.indexOf(...)]` /
        `lastIndexOf` / `findIndex` / `findLastIndex` (inline or via `declBounds`, checking effects from `call.pos` and guarding that `arr`
        is a real program `Array` with no own overriding method), any live read bound (`lt` / `minLen`, including dense array literal
        declarations and break-free `while` loop exit negations `while (arr.length <= idx) ...`), constant `k <= minLen`, `le`
        (`const n = arr.length` / `Math.min`, filling loops `for (let i = start; i < limit; i++) arr.push(x)`, or monotonically decreasing
        `let end = arr.length`), `decLt` (backwards loop variables `let i = arr.length - k` with monotone decrements `i--`/`i -= k`),
        `writeLe` (any plain variable `q < arr.length` / `q <= arr.length`; `matchBound` for reads ignores `writeLe`), and any of those
        transferred across a zero-arg `ys = xs.slice()` copy (`copyOf`, including lazy copy-on-write `let ys = undefined; ... ys = xs.slice()`)
        or `lenLe` (`xs.length <= ys.length`), where `noGrow` rejects intervening `INDEX` growth of `xs` while allowing direct writes on
        the freshly copied `ys`. A pattern reads by these bounds too (2026-12-31, `partInRange`): `const [, x] = xs` after `xs.length > 1` takes
        what `xs[1]` would. Only in a declaration, and only behind plain names: an initial value in front of it, or a target that is a property, may run something.
     3. Property receivers `base.prop` (and `base["prop"]` / `base.#prop`) emit `unsteady(base, prop)` fallbacks as unbounded `setIndex`,
        and `settle()` verifies `boundedWrites` (and `boundedLengths` for `.length = n`, `["length"] = n`, `.length -= k`, `.length--`
        truncations, which lower real program arrays with numeric `n <= arr.length` to `shrink` and fall back to `set "length"` for
        non-arrays, outside arrays, non-numbers, or invalidated bounds) against every effect on `storeAt` itself or `between(e.node, b, storeAt)`
        across the full bound chain (`parent` and `also`), skipping only the target's own store (`e.selfSet === target`).
        A length that is stored in each round of a loop is not one of these where the bound was asked in front of the loop (`runsAgain`): the round
        before may have left a smaller one, and what the array is made longer by is not there. (Found 2026-12-27 by `tests/narrowed.ts`; until then it
        was wrongly proved to have no holes.)
        What an effect does to an array says something of a bound only if that array is one of the bound's (`touched`, `sameArray`): the summary of a
        call says where the arrays stand that it puts something into, takes something out of or cuts, and the bound holds unless one of its own may be
        among them, which the prover answers. An array that is made has one name, so two with different names are never the same (`maySame` in the
        kernel). Without that `log.push(s)` in a call took away what was known of every other array. The arrays that a call may make shorter are kept
        apart from those that it only puts something into (since 2026-12-30: `Summary.cuts`; until then a call that filled one list and popped
        another had cut both), and so are the things that it stores into under a name that a text spells (`Summary.spelt`), each with the place where
        that text would stand (`ofElsewhere` in `tests/narrowed.ts`).
        What is called is often not written there: `f()` with a parameter, `this.says()` with a function in a field, `rules[k]()`,
        `handlers.get(k)()`. Until 2026-12-30 anything might happen then, and `if (keep(xs[i])) ... xs[i]!` was a test at run time. Now the lowering looks
        for the functions that come there (`likely`: through arguments, stores under the name, what is put into a list or a map, results), and takes what
        these do for what the call does, each where it does stand there (the test `["body", f]` of the rules: is this a function with that code?).
        Nobody has to believe that it found them all: anything else that can be called and stands there ends what is known (`Runs.others`), and that is
        the prover's to answer. So a rest parameter, which `likely` does not follow, or what `bind` made costs a proof and gives no wrong one. What a
        class has lost by `delete` is looked for in the class above it, so a static method is asked for as before where one class is below another.
        One answer had been right only because such calls ended everything: `this.all[k]` for `k` of `Object.keys(this.all)`, where `all` is a getter that
        gives another object each time. That is asked for by itself now (`unsteady`, fixture `names_listed_of_a_getter`). Fresh unescaped
        local arrays (`[...]` or `realArr.slice(...)` with no closure references and no escape/mutation before `storeAt`, checked by
        `freshUnescaped`) ignore external calls' length effects while still checking real-array guards and dynamic-key `noNumber` guards.
        For array/library callback calls (`xs.findIndex((x) => ...)`), `resolveSingleFn` resolves single-writer IR callee places (forbidding
        parameters, `this.again` targets, and `this.bounded` targets) so pure callbacks do not force `any: true`. On invalidation,
        `settle()` emits an unbounded `setIndex` or `set "length"` (directly if `changed` or `> 64` guards, or with receiver gated by
        `assume guarded of ["there", guard] true`). In `effect(setIndex)`, the value-coercion guard (`guardNums`) fires only when the
        receiver can be a TypedArray (`["made", "numbers"]`) and the stored value is an object.

4. **What is made shorter while the library goes through it** (2026-12-30; until then what is said below to be undefined was wrongly proved to be
   there). `find`, `findIndex`, `findLast` and `findLastIndex` ask for each element up to the length that there was in the beginning: what the function
   they call has taken out meanwhile comes to it as `undefined`. `map` leaves a hole in what it gives. The other methods of an array leave out what is
   gone. Those of an array of numbers never do: each of them hands over `undefined` once the bytes are gone (`resize`, `transfer`, `transferToFixedLength`,
   or a `structuredClone` that takes them along).
   - The kernel keeps no order, so it cannot say that a list was cut *meanwhile*. The lowering does (trusted): a model asks for `o.cut(list)`, and `settle()`
     puts something there if an effect of the call may cut that very list: the same `checkBound` as for an index, with the call as the place where the bound
     was asked and as the one where it is used. `resize` and its like are a `shrink` of the buffer, which the kernel passes over (a buffer is no array).
   - Where a list has to be a real one for something to be said of its length (`xs.length === ys.length`, `const at = xs.indexOf(x)`, `const ys = xs.slice()`),
     one that a caller hands over is as good as one that is made here: callers have promised to put nothing in place of a method (2026-12-30). What `pop` and
     `shift` leave of such a list stands under numbers, not under any name (`numberedOf` in `putElem` of the checker; the rule always said so).
   - In `--library` a list that a caller hands over may be one that the module has given out before, or one that the caller cuts through the module; and it is
     none that the module keeps for itself. What a caller does to it without the module is one of the promises that the report names.
   - A list of numbers is none of texts, unless there is nothing in it, and then nothing can be taken out (2026-12-31, `areApart` and `mayBeOf`). So a module that has a `names.pop()` on a
     caller's `string[]` leaves alone what goes through a `number[]` or a `Date[]` of theirs, and what it gives them as one. Two types are apart where they are of different kinds (text, number, ...),
     or where the one is of an object that needs something no text has (a text is a `{ length: number }` too). Of two types of objects nothing is said: one object may be of both. Nor of a type parameter.

### Narrowing false opens for whole types

Several lowering and kernel refinements remove common false `undefined` and mixed-array reports without trusting TypeScript types:

- **Per-class `born` accessor checks.** Constructor-initialized fields (`born` in `src/lower.ts`) previously stopped whenever *any*
  unrelated class in the program declared an accessor of the same name (`this.accessors`). Now `born` checks only accessors on the
  class itself and its related subclasses/superclasses (`classAccessors`), plus `looseAccessors` for accessors that cannot be tied
  to a class (literals, `Object.defineProperty`, computed accessor names, dynamic bases, prototype relinking).
- **Syntactic non-falling control flow (`exits`) and exhaustive constant `switch` fallthrough (`emitFallthrough`).** Functions whose
  body syntactically cannot fall off the end — `switch` with `default` where every clause exits, `for (;;)` / `while (true)` without
  reachable `break`, `try`/`catch`/`finally` where all paths exit, or labeled blocks — omit the implicit `return undefined` at function
  end without consulting TypeScript's `never` type. When a function can only fall off the end through `switch` statement(s) with no
  `default` whose clauses all exit without breaking and whose `case` labels are finite pure constants, `emitFallthrough` guards the
  implicit `undefined` with `assume ... ["same", k] false` across all case values so exhaustive constant switches emit `undefined` only
  when an unmatched discriminant can reach them. For `switch (typeof x)` it is x of which each `case` says that it is of no such kind.
- **Class members (`Read.member`).** In `Tables.lean` and `Rules.lean`,
  reading a method or getter defined on a class or its ancestor returns `Read.member` rather than `Read.own`, so reading a class getter
  on a non-relinked instance does not emit a spurious `undefined` unless the member may have been deleted (`readDeleted`).
- **Definite assignment (`definitelyAssigned`).** For an
  uninitialized local `let x: T;` (never `var`, exported, generator, or `async`), `definitelyAssigned` checks syntactically that every
  control-flow path assigns `x` before any read or closure capture (ignoring TypeScript's `!` and definite-assignment checks) and omits
  the initial `undefined`. (A variable that nobody assigns at all keeps it.)
  What stands in `new Promise((resolve) => { x = resolve; })` is done at once (2026-12-29, `stepsAtOnce`): so what `let resolve!: …` holds is never undefined behind it, nor are the
  fields that a constructor stores in there. That goes as far as it does nothing but store what it is given, or a function: nobody hears of what
  it throws, and what stands behind that is not done.
- **What is waited for has been read before (2026-12-29, `after`).** `yield* this.left`, `await this.p` and an async generator's
  `return this.xs.length` read the property first and wait then, so what others do meanwhile does not take away what was tested in
  front. An async generator waits once more at its end: that stands at the last brace, and not at the whole body.
- **What a class of the library's has itself is there from the beginning (2026-12-29).** `Date.now`, `ArrayBuffer.isView` and the like
  are among the `statics` of their class, as the methods of the program's own classes are, so `now: () => number = Date.now` is a
  function. A `delete` takes them away as it does there.
- **What `console.log`, a template and `JSON.stringify` run (2026-12-29, `stacked`, `coerces`, `show`).** Any of them between a test and a read took away what
  had been tested as soon as the program named a class of errors (the `stack` of whatever is shown is read, and V8 may make it then), where
  `console.log` was given something first that is no text written out (what follows a `%o` is shown with what stands on its prototypes), and where an
  object was made a text. Now a `stack` counts only of what may be an error; what follows is shown so only behind a text; what the library's own
  prototypes have is not looked through, unless the program has put something there; and an object or array that the program writes out runs
  something only where it has something under one of the names that are asked for: `toString`, `valueOf`, `Symbol.toPrimitive`, `toJSON`, and an
  accessor for `Symbol.toStringTag`. In `--library` the last does not hold: a caller may have put it there.
  And what is a text, a number or a truth value however it comes out (`isPrimitive`: `"name"`, `typeof x`, `a + b`) has nothing in it that is asked for:
  before, `console.log("a")` was written out as a walk through all that the program has, once for each function around it, and one function of the
  library's took a second and more with a class whose `name` is a getter.
- **What gives a part its name becomes a text, also where the object is only being made (2026-12-29).** In `{ [k]: 1 }` the object that k is has its
  `toString` called. That was wrongly thought to be asked for elsewhere; only a `console.log` beside it had hidden it.
- **A method that is borrowed changes what it is called for (2026-12-29, `changing`).** `Map.prototype.set.call(m, k, v)`, `set.bind(m)` and
  `xs.forEach(Set.prototype.add, s)` change `m.size` as `m.set(k, v)` does: the function that stands for the method says so itself, as whoever calls it
  need not know what it is. Of the other classes any such call for an object ends what was known. (`m.size === 1` was wrongly taken to hold still.)
- **Copy-on-write array helper splitting (`returnsArrayParam`).** In `leftOpen()`, functions that syntactically perform array operations
  on a parameter and directly return that parameter are split by call site (`"calls"`), preventing a caller that mutates the returned
  slice from polluting read-only arrays passed at other call sites without inspecting TypeScript types.

- **Which fields each instance has before any code can look at it (`born`).** `constructing` goes through a constructor as it runs: the one
  above, the fields, the statements, each branch of an `if` by itself. A field that is stored counts as long as what is being
  made (`Growing`) goes nowhere. It may be stored in one of its own fields, by itself, inside a function, or handed to a `new` of a
  class that is known (`strictClass`) and whose constructor, looked at in the same way with what it is given, only stores it as
  well (`onlyKeeps`). Such a field is `holding`: it may be given on, and not read. Everything else that names the thing has to be
  `harmless`: a read of a field that is there, a store, or a call of a method that does no more itself (`harmlessMethod`; that no class
  can have got another method under the name is asked at the end, and otherwise all of it is done again without). This was
  three analyses that each asked part of it in its own words; two hundred of their conditions could be changed without a test
  seeing it, and most decided nothing.
- **A class below one of the library's has its own fields from the beginning on, too** (2026-12-28, `MADE_ALONE` in `src/library.ts`): every field of
  `class Failure extends Error { constructor(readonly code: string) { … } }` was one that may be undefined, for the lowering knew nothing of what
  the constructor above does with the thing. An error's, a date's and a stack's show it to nobody (V8 asks an error for its `name` when somebody
  reads its `stack`). A collection's calls `this.set` or `this.add` for what it is given: where the class, or one below it, may have a method of its own
  there, nothing is said, as before. An error has its `name`, `message` and `stack` from the beginning on as well. `tests/born.ts` has such
  classes among its random ones; it also puts the classes with a method whose name is worked out into a program of their own, for one of
  them had kept the lowering from trusting any class's methods in all of the others.
- **In-bounds array writes without holes (`setIndex` `inBounds`, `matchWriteBound`, `boundedWrites`).** Writing `xs[i] = v` where
  lowering proves `0 <= i <= xs.length` (`0`, `xs.length`, `xs.length - k`, loop `i < xs.length` / `i <= xs.length`, or `minLen`
  including dense literals and break-free `while` exit bounds) and `settle()` verifies that no interfering effect changed the array
  length or key between the bound check and the enclosing assignment (guarding any non-number key or TypedArray value coercion)
  emits `setIndex` with `inBounds = true`. Both the TypeScript prover and the Lean kernel suppress sparsity on `setIndex` when
  `inBounds` is true and the key value is a number.
- **Precise effect summaries across array ops, constructors, and class methods (`isNumberKey`, `new`/`super`, `callm`, `summary`).**
  - `numbered` in `effect()` now uses `isNumberKey(k)` (`k === NUMBERED || (k !== "" && String(Number(k)) === k)`) instead of
    `isIndexed(k)`, so an unrelated class declaring `get length()` no longer poisons `index`, `setIndex`, `elem`, `spread`, and
    `putElem` across the entire program with `any: true` while still catching every numeric-string accessor (including negative,
    fractional, `NaN`, and `Infinity`).
  - `effect()` handles `new` (internal iterator classes, zero-arg `Map`/`Set`/`WeakMap`/`WeakSet`, `TextEncoder`, `Date` with
    argument coercion guards, `Error` subclasses with 0–1 argument coercion guard, and `strictClass` program classes via
    `ctorCalls` collecting all ancestor `init` functions and the resolved constructor) and `super` (resolving superclass `ctor`),
    falling back to `any: true` whenever any ancestor is dynamic, a function, unread, or a library class.
  - When `protoSafe()` confirms class prototypes are never relinked, proxied, read via `get("prototype")` / `Object.getPrototypeOf` /
    `Reflect.getPrototypeOf` / `__proto__`, mutated via computed prototype methods, or exposed to outside code or `--library` callers,
    `callm` dispatches non-`KEEPING` program class methods (`methodDispatchFor`) using receiver class types purely as a precision hint:
    every class outside the dispatched `good` subset is caught by chained `inst(c, false)` guards, any own shadowing property by
    `own(o, k)`, any unsafe overriding subclass below `good` by `inst(badSub, true)`, and any dynamic `C[dynKey]` indexing a class
    when `"prototype"` is unmade by `protoIndexedGuard()`. Remote call-graph guards in `summary()` collapse into a single module-level
    place so deep helper calls do not trip the 64-guard fallback limit.
- **Which method a name stands for (2026-12-30, `methodUnder`).**
  - `HttpError.is(e)`, `this.isIt(x)` and what a namespace exports told nothing of `e`, for a guard was only looked for under the name of a function or a constant.
    Now the function is the one that the text has under that name, if it is written once. That another may stand there is not looked for beforehand: where the
    call is, the name is read once more, and when there is an answer `mistaken` looks at what came there (`Lowered.standing`). If that is anything but this one
    function, or undefined, where the call throws, the module is lowered again without taking this name for a guard (`Meant.others`).
  - The same is asked for a method that is called between a test and a read. In `--library` any call of a method ended what had been found of `this.x` as soon as
    something in the module came from callers, `this.skipSpaces()` in a parser included: what they hand over as an instance may be one of a class below. But only what is
    of their making may be that (`linksKeep`), and a method that is `private` has no other below it in a program without errors in its types. So one that is called on what
    they hand over by the type of the class (`o.nop()`, `this.next.nop()`) is followed as well (`privately`), and only what is there by another type may run anything.
- **`Map`/`Set` stored-`undefined` cause tracing and guarded accessor summaries (`slotOrigin`, `guardedBy`).**
  - In `src/prove.ts`, `slotOrigin()` restores the origin edge when `assume d, undef, [there, there], true` replays a stored `undefined`
    recorded in a library slot's `" is undefined"` sentinel (`slot()` in `src/library.ts`), pointing it back to the slot's field holder so
    `route()` and `passed()` trace `for (const [k, v] of m)` / `m.keys()` / `m.values()` / `for (const x of s)` loops back to the
    upstream `undefined` cause without altering the certificate.
  - `accessed()` and strictly iterative `guardedBy()` summarize class accessors whose bodies reach guarded effects without `any: true`
    (deduplicating `(id, calls)` pairs in `e.may.classes`), gating their module-level guard by `assume(conj, g, ["there", runsAccessor], true)`
    so unrelated receivers do not suffer false invalidation while own shadowing and overriding subclasses still invalidate cleanly.
- **Preserving narrowing across non-mutating library calls, finite callbacks, and disjoint writes (`coerces`, `resolveFns`, `freshPlaceInfo`, `guaranteedClass`).**
  - `emit()` propagates `libraryPlaceNames` across `guarded()` on `new`, so zero-argument `new Map()` / `new Set()` / `new Error()` inside narrowed branches keep their known library constructor identity.
  - `effect("new")` handles 1-argument `Map`/`Set`/`WeakMap`/`WeakSet` from built-in containers (guarding relinks, prototype writes, `everywhere` iterators/adders, `Symbol.iterator` accessors, subclass overrides, `HELPER`/`GENERATOR` iterators, own `Symbol.iterator`/`next`, and numeric getters/`strangers` on entry reads) and 2-argument `Error` (guarding `cause` accessors and proxies).
  - `coerces(q)` checks `["has", "toString"]` and excludes `["made", "outside"]` before branching on `["arr"]` and recursively flattens nested array elements via fixed point (falling back to `guard(q, ...object)` when numbered accessors, own array properties, relinks, strangers, or `everywhere` array coercers exist). `Atomics.*` only coerces non-TypedArray arguments, `new TypedArray(from, ...)` only iterates object/function `from`, and `sort`/`toSorted` only coerces elements when the comparator is omitted or `undefined`.
  - `effect("call")` resolves finite sets of functions and parameters (`resolveFns`, instantiated at call sites via exact `calledParamsOf` fixed point in `summary()`), guards library-emitted internal calls (`libCallInstrs`) by `typeof === "function"`, and dispatches `get`+`call` method calls (`methodDispatchFor`, adding overriding accessor subclasses to `badSubs` and supporting `requireHint` on `KEEPING` names). `fnOwnGuard()` and `fnSummaries` memoize and collapse per-function guards.
  - `settle()` tracks write targets (`WriteSite`) to preserve narrowing across writes to freshly allocated objects (`freshPlaceInfo`, `returnsFresh` fixed point, `preExistingInFn`, `disjointFresh`, `isFreshAfter`) and across distinct classes separated via Law of Excluded Middle on a `guaranteedClass` (an unconditional `cls` instruction in `fn 0` with a single class copy).
  - What stands at a place is asked of all that writes there, and one of the writers is not there yet when `settle()` begins: where what is known of a
    variable may be known no more, whatever the variable has stands there too. Until 2026-12-29 nobody asked for that one. So after
    `let m = {}; const g = () => { m = z; }; g();` the program's `m` was still taken for a thing that had only just been made, a store
    into it changed nothing of `z`, and a call of a variable was one of the function that it had had before. It stands among the
    writers now (`initSettleState`), and whoever asks before all is written is refused. `ofSwapped` in `tests/narrowed.ts` holds it to random functions.
- **Unified flow-sensitive reaching-values analysis (`FlowEnv`, `FlowWays`, `FlowSlice`).** Replaces the three separate ad-hoc refinements (`refineAssigned`/`finalValues`, `refineWritten`, `refineInitialized`) with a single forward reaching-values analysis tracking both local variables (`isFlowLocal`: owned by `this.fn`, no closure assignments) and 1-level properties (`isFlowProp`: `this.k` or `b.k` where `b` is a flow local or never reassigned, including dot, bracket, parenthesized, destructuring, and compound logical stores).
  - Control flow merges normal and abrupt completions (`""`, `break`, `continue`, labeled exits, `return`, `throw`) uniformly across `if`/`else`, `&&`/`||`/`??`/`?:`/`??=`/`||=`/`&&=`, `switch` (including fallthrough and `O(N)` negative case guards), `for`/`while`/`do`/`for..of`/`for..in` (loop-header phis `openLoopPhis`/`closeLoopPhis` with back-edge closure, omitting redundant phis for initialized block-scoped loop accumulators), labeled blocks, and `try`/`catch`/`finally` (`flowTryStack` recording pre- and post-write throw states and `mergeAfterFinally` preserving unmodified pre-`try` entries).
  - The way of `?:` that is written `false` is none where the whole holds, and the one written `true` none where it fails: `a ? b : false` tells
    where it holds what `a && b` tells there (`neverSo`, and `facts` for a guard's body; 2026-12-30).
  - Entries (`FlowLeaf` / `FlowUnion`) are materialized lazily on read (`materializeFlow`) and collapse complementary branches of total non-throwing predicates (`isTotal`, excluding throwing property/call tests) back to their shared ancestor entry to keep lowered IR compact.
  - Property stores narrow only in syntactically strict scopes and exclude `"length"` (`canStoreNarrowProp`; TypedArray numeric keys and class accessors are guarded by `unsteady()`, borrowed prototype methods by `methodsOf()` in `emitNarrowed`, and base mutations during RHS evaluation by `flowEpoch`). Every narrowed property read carries per-leaf `FlowSlice` invalidation windows (`from`, `skip` intersecting mutually exclusive sibling branches on merge, checked only after loop back-edge checks in `between()`) verified by `settle()`.
  - What runs in some cases only is no more certain for standing inside an expression: the default of a pattern's part or of a parameter, and the arguments and the
    index behind a `?.` (`mayBeLeftOut`), join what they assign with what was there before. Until 2026-12-27 they did not, and `o?.m(x = new A())` proved `x` an A where `o` is undefined.
  - What is read behind a `?.` may be undefined or null, whether its type says so or not (2026-12-29). In a project without `noUncheckedIndexedAccess`
    `xs[i]` has the type of an element, and `xs[i]?.f()` was asked for one there though it is right in any case.
  - Behind `x ??= v`, `x ||= v` and `x &&= v` a local is what was given or what has passed the test: these ask the very thing that they assign, and before they do.
  - `o.a.b` is narrowed where `a` is a field here and a getter in some other class: it is read again as it stands if a getter may have run for `a`. Two getters deep it is not.
  - A variable that others may assign, one from outside of the function or one that a function in it assigns, is known in the same way (since 2026-12-28, `isKept`):
    what a test or a store has left there holds until something runs that assigns it, which `settle` asks as it does for a property (the effects of a function
    name the variables that it assigns, `keptName`). So `function f() { if (!kept) return 0; return kept.v }` is proved, and is not with `reset()` in between.
    A property of such a variable (`kept.next`) is gone with either of the two. A `const` that holds what a property of it was says nothing of the variable later on.
    Round a loop that assigns the variable nothing is known but what is tested in it. `ofOthers` in `tests/narrowed.ts` holds it to random functions.
    What the checker itself asks runs nothing: a field is also asked for what a getter would give that the library had put there, and since that
    is a call in the rules, a field with a type wrongly counted as one that calls every getter of its name (`onlyAsks`).
  - `x[k]` is known like `x.k` where `k` is a parameter or a variable that nobody assigns again (since 2026-12-28, `byVariable`): it has a name of its
    own there, after that variable. So `if (table[k] === undefined) table[k] = 1; return table[k];` is proved. A store under any name may be one under
    this one (`matchName`), and so may an accessor of any class; an object as `k` may say another name each time, so what it is of is read anew.
    An element that is stored under a number, and a property that is stored under a name, leave it if what they are stored in is not `x` (`sameArray`).
    What `x[k]` runs may be any accessor that a lookup from `x` gets to (since 2026-12-31, `sees` in the kernel): the program may have defined it on what it has
    made the prototype of `x`, on the prototype of a class, or on a class above. Until then only what `x` has itself and the instances of a class that declares one
    were asked, and `if (h.p === undefined) { x[k]; f(h.p!); }` was wrongly proved where the getter that stores in `h` stood any further up.
    Nothing is known where more than instances of classes may have an accessor (`looseAccessors`), and nothing of `x[k].a` beyond the value that `x[k]` had. `ofKeys` in `tests/narrowed.ts` holds it to random functions.
    What a `for` counts (2026-12-31, `isOneValue`) is such a variable in what the loop runs, where only the head puts something into it: each round has one of its own, which
    gets what it has before the round begins, for the functions that the round makes as well. In the head itself `xs[i]` is one element before `i++` and another behind it.
  - What is stored two names deep is known as well (since 2026-12-29, `followedBase`): after `x.a.k = v`, `x.a.k` is v until something may have
    changed the one or the other, and where `x.a` may have become another thing before the store was done it is whatever that has (`storedThere`).
    So `if (!Array.isArray(this.lists[k])) this.lists[k] = []; this.lists[k].push(v);` is proved. Three names deep nothing is followed.
    Where a test asks a function, `if (is(x.a))`, what that says of `x.a.k` is said of what stands there at the call, not at the place in that
    function where the path is written (`propNode`).
  - What is stored under a text may have any name (`Effect.texts`), and changes what it is stored in, and what has that for a prototype. Until
    2026-12-29 it ended all that was known of any property and of any array's length, so a class that keeps a table (`this.seen[k] = 1`) had
    nothing proved behind a store into it. Now it ends what is known of the things that it may be stored in, which the prover knows (`sameArray`), as long
    as nothing gets another prototype (`linksStay`); where something may, it still ends everything. An object or an array that is written out and an
    instance of a class are told apart there, which the kernel's rule for `same` had not done (`toldApart`). It runs an accessor where that has one.
    What `Object.assign` puts into an object is stored under any name as well, unless the object has only been made to take it (`{ ...x }`).
  - Of what has gone out to code from outside it is said that this may have put something under any name (`GONE`). What the program itself puts
    under a text is there, too, and was taken for the same: now something from outside has to stand there.
  - Where a thing has been asked for a property by its name it is there (since 2026-12-29, `askedFor`, `isThere`): by `Object.hasOwn(x, k)`,
    `x.hasOwnProperty(k)`, `Object.prototype.hasOwnProperty.call(x, k)` and `k in x`. What `x[k]` gives is then something that the x keeps itself, and
    undefined only where that is kept there; of `k in x` it may as well be what stands above, `toString` among it. So
    `if (Object.hasOwn(this.rows, k)) return this.rows[k]!` is proved. This is so of an object that a literal makes, and of what a caller
    hands over: that has under each name of its own what a copy of it would have. Of anything else, and where a method `hasOwnProperty` of its
    own may have answered, it is what the read gives. A function stands there only where the object keeps one itself: that `toString` might
    be what a caller has put there by the type of a list is no reason to let it through. Nothing gets another prototype there (`linksStay`). A
    literal and a function are told apart by the kernel's rule for `same` as well now. `ofOwned` in
    `tests/narrowed.ts` holds it to random functions.
  - What a Map or a WeakMap has for a key is followed (since 2026-12-29, `entryOf`, `isIn`): after `if (m.has(k))`, after `m.set(k, v)` and in a
    loop over `m`, `m.keys()` or `m.entries()`, `m.get(k)` gives one of the values that the map keeps, and undefined only where that is kept there, until
    `delete` or `clear` may have taken something out (`LESS`); what a test has said of `m.get(k)` itself holds until something is put in as well. The
    key is a literal or a variable with one value, and not yet a property (`m.has(x.id)`). This is so of the library's own methods: where the
    map may have one of its own, a class below `Map` replaces one, or the thing is no map at all, `noMap` holds something and nothing is known. That
    asks whether the program changes a prototype, which only the end of the lowering knows, so there is a place for it that is filled then
    (`linksChange`). In a program with a class below `Map` a call of a map's method may run that class's, so a loop over the keys loses there
    what it knows with the next such call. `ofMaps` in `tests/narrowed.ts` holds it to random functions.
  - A private name was called by another name where the statements behind a test were looked through than where the test stood, so what
    `if (this.#x !== undefined)` says was lost with the end of its statement. A class has its number now before anything is asked (`prepare`).
    `ofHidden` holds it to random functions.
  - A constant that has got a function of the library's is another name of it (`takenAs`): `const { hasOwn } = Object`,
    `const slice = Array.prototype.slice`, `const { log } = console`. A pattern took only the functions of a list before (`TAKEN`), and
    asked for all that the library's object has, and what a constant had got was called as a function that nobody knows. Now each name stands for
    its path (`takenApart`). What changes something of everything, `Object.setPrototypeOf` and
    the like, is looked for by its own path only, and has no rule under another name (`mayBeTaken`).
  - A method that an array borrows, `xs.push.apply(xs, ys)` or `Array.prototype.slice.call(xs, 1)`, does what it does as the array's own. Until
    then it went by the index, and might have put anything anywhere in it. For everything else it does so still, `arguments` among it.
  - What `node:fs/promises` gives is a promise of what the function of `node:fs` that waits gives (`inPromise`).
  - Where `x?.k` or `x?.m()` has given something else than undefined there was an x (since 2026-12-28, `linksOf`), and what `x?.k` has given is `x.k`. So
    `if (c?.next?.v === 1) return c.next.v` and `if (s?.startsWith("a")) return s.length` are proved. That it has given undefined, or not the constant, says
    nothing of x. What is known counts from where x was read, so what `m` stores is looked at as well. `ofPast` in `tests/narrowed.ts` holds it to random functions.
  - A test of `x = v` tells of `x` (2026-12-29, `justGot`), so `while ((m = re.exec(s)) !== null)`, `if ((m = f()))`, `(p = f()).kind === "a"` and `Array.isArray(m = f())` narrow
    as TypeScript has them. A test goes for the value that the variable got there, and each test says of which assignment that is (`given`): where tests of two values
    meet, or another assignment stands in the same condition, nothing is known. That a variable has got a value before it is read (`definitelyAssigned`) is asked for each
    outcome of a condition by itself, because `a && (x = v)` has assigned x only where it is true. It tells of x only: in
    `if ((m = f()).a) return m.a.b` nothing is known of `m.a` where it is read again.
    Where one way through a test knows more than another, but another function may have changed the variable on the one and not on the other, the two are kept apart
    until the variable is read (`joinFlowEntries`): joined, they forgot that nothing had run on the other.
  - What stands in a variable at the head of a loop is what it had before and what the ways back have, not all that the loop stores (`openLoopPhis`). Where a loop
    stored everything that the variable ever got, all of it was taken (2026-12-29), so `while ((m = m.next)) f(m.v)` was open for the null that ends it. That is
    still done where TypeScript knows no more of the variable anywhere in the loop than what it is declared as (`isLessIn`), for there it comes to the same.
  - An abstract accessor runs nothing. `JSON.stringify` gives undefined only for undefined, a function and a symbol, where there is a `toJSON`, and with a function that is asked for each value.
  - What the library says more exactly now, each of which had fed a pool with undefined or with anything: what a spread hands to `push`, `unshift`, `concat`, `splice`
    and `toSpliced` is put there one by one, and where there is none nothing is; `Array.from` gives undefined only for a hole and of what has a `length` and no
    iterator; `split` by a pattern that is written there without a group gives texts alone, and `split` alone, at a text that is not empty or at a pattern that finds
    nothing in `""`, one of them at least: `[0]`, `[parts.length - 1]`, `pop()`, `shift()`, `at(0)` and `at(-1)` are there; such a pattern, an `ArrayBuffer` and a `SharedArrayBuffer` are objects;
    `ConcatArray<T>` is an array. An abstract accessor is no field that somebody would have to fill, and of a branded text (`string & { __brand: "path" }`), which
    nothing can be, it is asked that it is a text: that is proved in part.
  - Four more ways in which a store between a test and a read was wrongly left out, found on the same day by the random snippets and by `ofOrder` in `tests/narrowed.ts`:
    - What a function makes is fresh to that function only. The answer was kept without the function that asks, and a closure that stores into what the function around it has made
      was taken for one that makes its own.
    - Text order is not the order of evaluation (`runsBehind`): a pattern or the variable of a `for..of` is assigned behind the right side, a `for`'s last part runs behind its body,
      and `default` runs behind the `case`s below it.
    - What is left out in this round of a loop (`skip`) may have run in the one before, where what is known has been so since before the loop.
    - A store into an object is a store into all that have it as a prototype. Two objects made side by side are apart only where nothing is given a prototype, and the instances of a
      class are apart from the rest only where nobody can get hold of the class's prototype.
  - `constants()` inherits never-reassigned narrowed locals from `this.flow` into closures, while hoisted `FunctionDeclaration`s inherit only block-entry `flowKnown`. Verified against Node via `tests/narrowed.ts` (expanded with strict mode, `&&=`, `for` incrementors, labeled `break`/`continue`, bracket/destructuring writes, `delete`, and self-assigning RHS) and `tests/ways.ts`.
- **Pure class getters and round-trip setters (`accessorPurity`, `inspectPureGetterBody`, `inspectRoundTrip`, `getterDeps`).**
  - When a class getter `get k()` (`classAccessors`, excluding `looseAccessors`/`everywhere`) only reads non-indexed, non-loose-accessor fields rooted at `this`, immutable locals/constants/enums, and non-coercing control flow (`===`, `!==`, `!`, `typeof`, `&&`, `||`, `??`, `?:`), `accessorPurity(k)` separates pure getter classes from impure classes on a per-class basis (`unsteady` runs `runsAccessor` only for `impure` classes on tests, or `nonRoundTrip` classes on strict-mode stores `fromStore`).
  - For each pure getter class, `unsteady()` guards every intermediate receiver hop against `made outside`, `has GONE` (when `strangers`), and accessors (`runsAccessor` on every read field, including setters when `fromStore`), guards round-trip method helpers with `own(inst, helperMethod)`, and emits a discarded `["get", tmp, inst, name]` when `fromStore` is true so the getter body remains reachable with `this = inst`.
  - `inspectRoundTrip()` recognizes strict-mode `(get k, set k)` pairs whose setter stores the bare parameter directly (`this.f = v`, `this.f1.f2 = v`) or lazily initializes a plain `strictClass` holder (`if (this.f1 === undefined) this.f1 = new H();`, `??=`, standalone strict function helper `extra(this)`, or unoverridden class method helper `this.rareOrNew()`, with optional `v === def && this.f1 === undefined` skip guard).
  - `againAt()` attaches `getterDeps` (pure getter classes, all read field names, and `needsProtoSafe` when relying on a method helper). In `settle()`, writes/deletes to any backing field in `getterDeps.names` (without `of` aliasing separation, only skipping fresh callee or post-narrowing allocations) or `!protoSafe()` / dynamically indexed classes invalidate via `runsAccessor(of, k, pureClasses, true)` so unrelated plain classes with the same property name are unaffected while backing-field mutations invalidate the pure getter cleanly.
- **Expanded in-bounds array indexing, interprocedural non-negative indices, and loop-exiting mutations (`addLenLe`, `fnNonNegReturn`, `exitsLoop`).**
  - `declBounds()` tracks exact-integer (`isInt`) and non-negative (`nonNeg`) `le` bounds for cached length declarations (`const n = xs.length`, `xs["length"]`, and conditional length subtractions `xs.length - (flag ? 1 : 0)` / `flag ? xs.length - 1 : xs.length`), allowing `boundsOf()` (`addVarMin`) to record bounds on `n > 0`, `n >= k`, `!(n <= 0)`, `n === k`, and (only when `nonNeg` holds) `n !== 0` / `if (n)`, proving `xs[n - k]` in `matchBound()`.
  - `addLenLe()` handles both bidirectional length equalities (`a.length === b.length`, `!(a.length !== b.length)`) and negated comparisons (`!(b.length < a.length)`), guarding the smaller receiver with `realArrayGuards(..., allowStr = true)` so real `Array` and `string` lengths are accepted while `TypedArray` (resizable via `SharedArrayBuffer.grow` and shadowable via `Object.defineProperty`), `arguments`, and plain objects stay open.
  - `fnNonNegReturn()` computes an interprocedural summary of pure non-async, non-generator functions (requiring `leaves(body)`, no bare `return`, and unmodified parameters) that return non-negative integers whenever required parameter indices are non-negative integers. `computeNonNegInts()` uses these summaries for standalone calls (`calledByName`) and unoverridden `this.m(...)` / `this["m"](...)` class methods (guarded by `inst(copies, false)`, `own(this, mName)`, and `needsProtoSafe`), as well as real `Array`/`string` `.length` initializers.
  - `before()` skips loop-carried ordering (`exitsLoop(n, p)`) for mutations inside a statement of loop `p` whose `ways()` contains only unconditional exits (`return`, `throw`, or unlabeled `break`) with no enclosing `try`, `switch`, or inner loop between that statement and `p`, so break-exiting mutations such as `if (...) { a.length = i; break; }` do not invalidate reads on the current or earlier iterations.
- **Pure numeric enums as `in part` (`enumSymbolOf`, `pureNumericEnum`, `lowerNumericEnum`, `whole`).**
  - Full pure numeric enums (regular, `const`, single-member, computed, merged, and flattened inside unions like `SyntaxKind | undefined`,
    never string enums, mixed numeric+string enums, plain numeric literal unions `1 | 2 | 3`, single members of multi-member enums like
    `SyntaxKind.Identifier`, or proper member subsets) lower to `["prim", "num"]` as `least` and the exact union of their numeric member
    literals as `all` (`looseBy` with `whole: false`).
  - **Flags** (`flagsOf`): where a member is written with `<<` or `|`, `all` is not the literals but `["like", answers]`: a whole number of 32
    bits that has only bits of the flags, or every bit that is none of theirs as well. That is all that `|`, `&`, `^` and `~` can put
    together: TypeScript gives `A | B` and `~A` the type `number` and takes that for the enum, so a program cannot be meant otherwise. A bit
    is a flag's that is a member by itself or is in one that is written so (`(1 << 27) - 1`); a member that is written out and has others (`Six = 6`
    beside `One = 1 << 0`) is one of the enum, and no more. An enum that only has 0, 1, 2, 4 written out is not taken for
    flags: nothing says that it is no list of sizes. (Until 2026-12-28 one member such as `~Flags.A` or -1 kept an enum from being flags, and
    `~Flags.A` itself was proved in part.)
  - `for (let k = Kind.First; k <= Kind.Last; k++)` goes through an enum: what `k++` makes there is a whole number, no less than the first and no more
    than the one behind the last, where nothing else assigns to `k` (`counted`). What `Math.max` and `Math.min` give is one of the numbers that they
    are given, and any number only where one of these is none (`outermost`). (Both 2026-12-28. What came of them was a number before, and no member.)
  - Of `|`, `&` and `^` the rules said which bits the result has, not that it is the whole number with these bits (`Gives`, `Prim.ofWord`). With
    that the kernel has the number itself where all bits are known (`kind | 0`, `result &= related`), and otherwise `whole` beside the bits.
    What a loop puts together would be a number for each set of flags: the prover counts those that an operator makes with those of which
    only something is known, and goes on with what they have in common after eight (`combined`, `FEW`), those with the highest bit apart from
    those without. Where many numbers have come through a test it says of each only the test's answer, and which bits no flags have that have
    all of its (`roughly`): until 2026-12-28 that was forgotten, and what a compiler hands down as its mode was flags no longer.
  - **Large enums** (`rangeOf`): with more members than a place holds one by one in a large program (32), and every number between the first
    and the last one a member, `all` is `at least the first, less than the last + 1, whole`. Where a place gets too many of its numbers,
    the prover says that of them (`inCommon`), and also of one that a test has asked where there are many (`roughly`). An operator that
    changes no bit (`x | 0`, `x ^ 0`, `x & -1`) gives a whole number back as it is, with all that is known of it: that is a rule of the
    kernel's (`AVal.bitwise`, `ofWord_same`), without which `keywords.get(text) | 0` was any number. A smaller enum stays a list of its
    members, for a `switch` that has them all has to leave none over.
  - Consequently, places receiving only exact enum members remain `proved`, places receiving other numbers (`kind + 1`, a number that was
    read from somewhere) become `in part` (never `proved`, including inside library generic arguments via
    `hasNumericEnum` and nested `looseBy` wrappers such as `IteratorResult<[string, SyntaxKind]>` via transitive `whole()` expansion),
    and places receiving non-numbers or unexpected `undefined`/`null` remain `open`. Keeping `whole: false` preserves soundness in
    `--library` mode (`contract()`), where external TypeScript callers may pass any `number` to a numeric enum parameter.
- **Patterns.** `RegExp` is one of the library's classes (`libraryClasses`), so a pattern that stands in a variable, a field or an array is the
  program's thing and not something from outside: nothing gets out by it, and nothing that has got out comes back. A class below it is refused, and so is an
  accessor that an instance is given by its own descriptor.
  - Whoever uses a pattern calls its `exec`, which may be the program's, asks for its `flags` and its `lastIndex`, and makes texts of what it is given
    (`executed`, `copiedPattern`). A getter under the name of a flag is run by whoever asks for `flags`, so where the program has one the getter `flags` is read as the
    program's too.
  - How a pattern was written is known where it stands, and of one that a `const` holds from its beginning (`patternOf`): how many groups it has, which of
    them every match has (`sure`: no other way leads around them, and they may not be left out), their names, and the flags `g` and `d` (`analyzeRegex`; unknown under
    the flag `v`). `compile` writes it anew, and a property `flags` of its own says something else: from there on it is any pattern (`asWritten`).
  - `exec`, `match` without `g` and `matchAll` give a new array with `index`, `input`, `groups` and (with `d`) `indices`, and a group that need not find
    anything may be undefined in it; `match` with `g` gives texts or null. An array carries the names it is born with (`ShapeId` in `Instr.arr`, `VSort.arr`, `Value.arr` and `AVal.arr`): a read of one is
    never undefined until it is deleted, or the array gets out.
  - What is asked before a pattern is used holds afterwards (`effect`): making one runs what its arguments run, and `exec` and `test` do what is written out for them, unless
    something of the program's stands under these names.
  - A function that is given to `replace` is told the match, its groups, where it stands, the whole text and, if a group has a name, the groups by their names.
  - `RegExpExecArray`, `RegExpMatchArray` and `RegExpIndicesArray` say `string` of every element, which is more than is so: a value with a group that found nothing is
    proved in part, and what is read from it is asked where it is read.
- **Instances of the library's classes without a rule** (`THEIRS_ALONE`: `String`, `Number`, `BigInt`, `WeakRef` and more). The program
  makes none of its own things an instance of one, so after `x instanceof String` only something from outside is left, or what inherits from there. An empty class stands
  for each (`standIn`). `new` of one gives an object, whatever else is known of it, and `Object(x)` gives an object back as it is, a wrapper for any other value, and a
  new object for null and undefined.
- **A variable is settled for a function that is made after its last assignment** (2026-12-29, `settles` in `src/lower.ts`): `let s = m.get(k); if (!s) m.set(k, s = new Set());
  return () => s.size;` was open, because a function that is made in another one read of a variable whatever that ever has. TypeScript narrows such a variable in the
  function (since 5.4), and here it is read as it stands where the function is made. That is so if only the function around assigns it, in statements in
  front of the one that has the new function in it, and no loop goes round both, or one that has the variable anew each time. A declaration
  (`function f() {}`) is there before those statements have run, and is read as before.
- **A copy has the names of what the program copies** (2026-12-29, `namesIn` in `src/lower.ts`): of `{ ...o }`, `Object.assign({}, o)` and `const { a, ...rest } = o` it was known
  that the copy has a name only where the type of `o` says that name, so that under a type parameter or `any` everything read from the copy could be undefined. The names to
  ask for are now also those of what the program's calls hand over for the parameter. They are only guessed: each is read at the source, and what lacks one gives undefined.
  And `delete r[k]` with a name that is worked out took any name away. It takes one of the names away that `r` may well have, where `k` can be that, and
  any only where `k` can be something else (`deleteBy`). So `omit(o, "a").b` is known to be there.
- **The names of an object of a literal's are listed one by one** (2026-12-29, `shownNames` in `src/library.ts`): `Object.keys(o) as (keyof typeof o)[]` was open
  wherever it stood, for the names that an object has were any text. Now each name that the type of `o` tells of is listed if `o` has something
  under it, and any text only if `o` has something under another name. The type is trusted with nothing: it only says which names to ask for. So
  a type that says less than there is stays open, as does what no literal has made (an instance, an array, what comes from outside), and
  what everything has got from the program (`Object.prototype.x = 1`) is any text to `for..in`. An accessor is asked for by itself, because one
  that always throws gives no value by which it could be seen.
  Where the type is a type parameter's the names are those of what the program hands over for it (`namesIn`), as they are for a copy: `keys<T extends object>(o: T): (keyof T)[]`
  gives `"a"[]` for `{ a: 1 }`.
  `for..in` over an `any` lists none: there the names are only a guess, and to read each of them by itself told less of what a test in the loop had said.
- **What stands under the names of a type parameter** (2026-12-29, `underNames` in `src/lower.ts`). TypeScript tells of no name in `Record<K, V>` or `{ [P in keyof T]: V }` until it knows `K` and `T`,
  so such a type was read as `{}`: `{ [k]: "x" as any }` was wrongly said to be a `Record<K, number>`, and callers were wrongly said never to call what stands there. Now the type parameter is read as
  any text, as it is elsewhere. What stands for the type parameters of an alias (`Record`, `Partial`, `Pick`, those of the program) is found by the declaration of the alias; where that cannot be told
  (`V[]` in an alias to which a `V` is given that says more) the goal is proved in part. The same is said now of a type that speaks of what stands under symbols, or under some texts alone
  (`` [k: `on${string}`]: number ``), which nothing asks for. No goal says that the names of a type parameter are there.
- **What stands under a name that was listed.** After `for (const k of Object.keys(o))` the object has k itself, so `o[k]` is one of the values that it keeps, and not what all
  objects inherit under some name (`keyOfItself`, `ofItself`). The same holds of the names that `Object.getOwnPropertyNames`, `getOwnPropertySymbols` and `Reflect.ownKeys` list of an object of a literal's or of
  whoever calls a library (anything else has there what it does not count, a function its `name`), of a function that a method of that list is given, and of `for (const k in o)` where `o` is an
  object of a literal's. Who is told the list as well may change it, and gets no such answer. What the program deletes something of is read as before: its places are
  collected (`lessened`), and `===` tells one object that a literal has made from another (`maySame`: each has one name).
  Since 2026-12-29 the same holds of a property (`for (const k of Object.keys(this.all)) this.all[k]`, in a loop or in the function that a method of the list is given),
  as long as nothing in between may have put another thing there (`keptSinceListed`; `settle` asks, as it does of what a test has said of a property). And under
  `--library` it holds of what a caller hands over, which has there what `Object.values` would give, as long as no code from outside runs in between: that may delete it.
  Since 2026-12-30 the list may be put into a variable first (`const ks = Object.keys(o); ks.sort(); for (const k of ks) o[k]`, `keptList`): it is still a list of names of `o` where all that is
  done with it is to go through it, to ask for its length or an element, or to call a method that neither tells anybody of the list itself nor puts anything into it. What `sort` gives is
  the list itself. Whatever stands behind the listing may have run since. Where a function reads `o[k]` that is called for each name, that is code of the function around it: its effects are
  asked for there, and a place that all functions share says whether there has been any (`KeptSince.outer`; without that `g()` between the two lines was wrongly said to delete nothing).
  One name that is taken out of the list (`ks[i]!`, `ks.find((k) => ...)`, `ks.at(-1)`) is such a name too, or undefined: where that may be, `o[k]` is read as ever.
  `tests/narrowed.ts names` writes such modules at random, and calls them with things that somebody deletes something of now and then.
- **Found in a list, a set, a map or among the names of an object** (`foundAmong`): after `names.includes(x)`, `names.some((n) => n === x)`, `names.indexOf(x) !== -1`, `set.has(x)`, `map.has(x)`, `Object.hasOwn(o, x)`, `o.hasOwnProperty(x)` and `Object.keys(o).includes(x)`
  the x is the same as one of all that is ever kept there (the test `same` with a place that holds these; the kernel needed nothing new). So a guard `(s: string): s is Name => (NAMES as readonly string[]).includes(s)` is proved if nothing else is ever put into the list.
  Where the receiver may be something else, or have a method of its own under that name, or a prototype has changed, x is left as it was. `includes` and `has` find NaN, which `===` does not, so a number may still be NaN if the list may hold one.
  Of an object the names are known where a literal has made it; what it has besides those of its type leaves x as it was, and so does whatever callers hand over, as it may have more names than its type tells of. `x in o` also finds what every object inherits (`toString`) and says nothing.
  Asked only where the type of the list, the set or the object tells of single values (or its declaration writes them out) and that of x of more than these. `x === y` says the same with a y that is no constant, whatever its type is, if that leaves out some of what the type of x lets be there (until 2026-12-31 only where it told of single values). In a guard that is a method, `this` is what the guard is called on.
  `tests/narrowed.ts found` writes such programs at random, in which these lists and objects get something else now and then, or a method of their own.
- **`Object.create(p, Object.getOwnPropertyDescriptors(x))`** copies what x has itself: the values under any name, and an accessor only under the names under which the program gives
  accessors (`copied`). That nothing but objects of the program's comes there is taken for granted at first, and asked of the certificate (`Meant.strays`).
- **`JSON.parse` with a function** stores what that gives where the value stood, and deletes the property where it is undefined. That may be a thing of the program's, which the function
  has put there by its `this`.
- **What a program looks for in JSON (2026-12-29)** (`src/looks.ts`). `const v: unknown = JSON.parse(s); if (isUser(v)) v.name.length;` was open: one
  object stood for all that a text can say, and no test tells one thing from itself. The library now makes one object for each way in which one may be:
  as the function wants it, and for each name that it asks for one where something else stands there or nothing (`ways`, at most 32 for one call; of
  parts of parts as deep as is asked, 8 at most). Together they are all objects that there are, whatever the program asks, so a mistake in what it looks for costs a proof and
  gives none. The same goes for the elements of lists and for `.json()` of a response, there for all that any call of `json` is asked.
  `JSON.parse` with a function has one object still.
  - A function that `asserts x is T` is asked what is so when it comes back, as one that `x is T` is asked what is so when it says yes.
  - What is known of `x.a.b` says of `x.a` and of `x` that they are ones that have that (`andAbove`): the tag is what stands there. That rule of the kernel
    takes two things for equal only where they may be the same one (`maySame`), as `===` itself does. Not under a name that a getter answers, which would be
    asked once more, nor under one that is worked out.
    It is what stood there when it was read (`everStands`). In `if (s.e.kind === ((s.e = new B()), 1))` it was read before the comparison stored
    another: what stands there when the answer is known passed the test nowhere, and so the `s` itself was wrongly said to be nothing. The random
    programs of `tests/snippets` found it.
  - `xs.every(isUser)` tells a caller's lists apart (`listsOfAny`): those that have no other elements than the function may say yes to, and all the others, which have a
    name that no program has (`toldBy`), as the texts of tags do. What the function may say yes to is known only where it is asked, so the types of the elements are filled in at the
    end (`sayEvery`): of `string | number | … | { name: string } | …` those are left that may pass one of its paths, and what is not plain passes. A text or a number that
    the function compares with (`x === "admin"`) is a type of its own there, beside "another text". It works for a parameter of type `unknown[]`, `T[]` or `unknown`, for what stands under a name,
    and for lists of lists. That it came out as false says nothing: the list may have become one of the first kind since.
  - A list that has just come out of `JSON.parse` is told apart too (2026-12-30, `everyOne`): the library makes two there, one that holds only elements that
    the function may say yes to (`jsonEvery`), and one that holds any and has the name of what it lacks (`lacks`), as objects have. Which of the two a list is may be decided
    afterwards. If `every` once says yes of it, take it for the first from the beginning: what it was made with and what is still there passes, for the elements are asked
    with all that is ever put into them; what was there and is gone by then may be missing in the first, and that would be wrong. So nothing may have been stored between
    `JSON.parse` and the test into the list, under the name it stands under, or into what the function looks at in turn (`fresh`, asked as in `again`). Behind such a store the
    test says nothing: `if (!Array.isArray(v.a)) { const w = v; v.a = list; if (v.a.every(f) && v === w) … }` would be said never to run. If `every` says yes
    of a list never, it is the second. Under a name the same makes objects of two ways (`v.items.every(isItem)`), at any depth, and a third where it is no such list; that something stands
    there at all is a test of its own, because nothing says of a thing without `items` that it lacks one (`["prop", k, ["typeof", "undefined"]]`).
    One function tells a list apart, the first that is found: what a second one says goes through. Lists that the program has made itself, a copy among them, go through as well.
    `ofListed` in `tests/narrowed.ts` holds this to random functions.
  - The other lists that the module has made itself go through whatever `every` says, so one that it gives out and that may come back as `unknown` is open where it does not
    fit. What the elements are is what callers are taken to leave as it is: they change no such list afterwards, which the report says. If the module itself puts
    something into a caller's list that has the same type (`elements` in `src/check.ts`), nothing is told apart: `keep(xs)` and `add(xs)` may get the same one.
  - A rest parameter, a list under a name of a declared type (`x.items` with `x: { items: unknown[] }`), and what a function that asks itself finds in the parts of parts say nothing yet.
- **What callers show (2026-12-30, `shownByCallers`).** With `--library`, whatever is thrown and not caught was taken to be anything that callers have, for they may throw that themselves, and Node shows it. So one
  `throw` in a module had all of its things shown, and where one of these holds what callers have put there (`Object.assign(it, change)`), nothing was known any more: 431 of 437 goals of a small class around a `Map` were
  open, now 22 are, all of them rightly (`{ id: next++, ...input }` gets the `id` of an `input` that has one). On the other hand a module without a `throw` was wrongly told that `[inspect.custom]()` and
  `get [Symbol.toStringTag]()` never run, though callers may write `console.log(x)` with whatever they have. Now only what the module throws is shown as thrown, and what callers have is always shown.
  - Who says how he is shown is called by callers with what he says that he takes, and by Node with a number for the depth (null only from `inspect` and `console.dir`, which can be told so; never undefined, as was taken
    before), with `InspectOptions` and `inspect` where the function names these types of Node's, and with something from outside otherwise.
  - A symbol that the program makes by `Symbol(...)` or `Symbol.for("...")` is not the one under which Node asks, nor one of the language's (`ofItsOwn`, `symbolMade`).
  - Not followed: callers who show something by `inspect(x, { depth: null })` give null to a function that says `depth: number`, as Node's own types do. That is taken to be against the types.
  - Each class with a `static [Symbol.hasInstance]` is asked about everything that callers have, not only about its instances: no test of the kernel's says whose instance something is where the class answers itself.
- **What is stored in a caller's thing under a number (2026-12-30, `underAny` in the kernel, `storeAny` in `src/prove.ts`).** `xs[i] = xs[j]` in a caller's `any[]` had no rule, and in a `T[]` it opened all that
  callers have: the store counted as one under any name, `indexOf` and `Symbol.iterator` among them. It now stands under the names of numbers alone, as it already did in what the program has made itself. A symbol and a
  bigint count as numbers here, and a text may still be any name.
- **When an assignment stores (2026-12-30).** `if (from.a !== undefined) to.a = from.a.trim();` was open where the two may be one object, for the store was taken to happen where its target stands, in
  front of what is read. It happens when the rest has been worked out (`effect` in `src/lower.ts`), and what a pattern stores when that has been read which it takes apart (`runsBehind`). What a loop does with an iterator
  it does before a round and when it is left: `for (const v of m.values()) if (v.n !== undefined) return v.n;` was open, because `next` of a caller's iterator was taken to run between the two. `ofCopied` in
  `tests/narrowed.ts` holds this to random functions.
- **A part that was asked for before the thing itself (2026-12-30, `askedSince` in `src/lower.ts`).** `if (!e.by) return 0; if (e.type === "c") return e.by.at.x;` was open: what is known of
  `e.by` was read of `e` as it was when that was asked, and the later test of `e` did not come to it. Where `e` has been asked for something since, the same tests are now put to what stands under
  the name in what is left of `e`. That they still hold is asked as before (`settle`), from where each of them stands. Only a test of what `e` is counts, and not what has been found of its
  other parts: with these a random program was lowered to 830,000 instructions in place of 490,000, and none was proved by it. Through another name (`const by = e.by`) nothing is said of `e.by`.
- **Methods of theirs between a test and a read (2026-12-29, `asksNobody` in `src/lower.ts`).** With `--library` every method called on what a caller hands over ended what was known of
  all their things, for their code may change them: `typeof x.a === "string" && ys.includes(1) ? x.a : ""` was open. Under the type of a list, a `Map`, a `Set`, a `Date` or a `RegExp` they
  hand over none but the library's own, which the report says already, and most of its methods call nobody. Those are named one by one (`BY_THEMSELVES`, `LISTED`); a list that is
  sorted or joined makes its elements texts, so these have to be texts or numbers by their type, and so has what a date or a pattern is given.
  - What a method of a list calls (`ys.some(f)`) is followed where the list is. What `forEach` of a map or a set calls is not, and it still ends what is known.
  - The program may have put a function of its own there (`m.get = …`), so what stands under the name is read, and runs where it is the program's; `test` of a pattern calls its `exec`. After
    `Object.setPrototypeOf` on a caller's thing (`equips`) nothing is left out.
  - `y.run()`, `i.next()` and functions of theirs end what is known, as they should. That a list, an iterator or a generator of theirs changes nothing when it is gone through is now
    said in the report by that word.
- **A text or a number where a type asks for what it has (2026-12-29, `sayPrimitives` in `src/lower.ts`).** `f("abc")` is right by TypeScript for `f(s: { length: number })`, and so are
  `{}`, `{ toString(): string }` and `Iterable<string>` for a text. With `--library` that was not thought of: in `typeof s === "string" ? … : …` the first branch was wrongly said to
  be never reached. In a program of its own `shown(1)` was open under `{ toFixed(n: number): string }`, as the kernel knows of no method of a number what it gives. Such a type is
  now written out once nothing is asked of the types any more: it is that of an object, or of one of the primitives that have every name it requires and that TypeScript takes for it.
  The parts of an intersection stay as they were and it is written out as a whole, since a text may be of one part and not of the other. Under a class of the program's callers hand
  over what the class has made, and `x.valueOf()` of a number still gives a text or a number once it is added to something.
- **`get` of a table in a program that uses the net (2026-12-29).** With one `fetch` in it, tsc-ts had 7,587 open goals in place of 32. `Headers` and `URLSearchParams` have a `get`
  whose steps are written out, and what a call of `get` changes was asked of these too, each behind the question whether the thing is one. So what the program's own `Table.get` does
  stood behind such a question as well, was taken for more than it is, and ended `i < members.length`. For a day the type of the receiver said whether to ask (`ofAnother`). Since the
  method that is called is looked up (`methodUnder`) that makes no difference any more, not in tsc-ts either, and it has been taken out again.
- **What callers hand over of the library's, of which nothing is written here (2026-12-29, `handedAs`, `changedWith` in `src/lower.ts`).** `new Response(req.body)` was open with
  `--library`: a `ReadableStream` was anything at all, as is every interface and class of the library's or of Node's without a model. Of one that callers hand over is now known what
  its type says it has (`IncomingMessage`, `ServerResponse`, `EventEmitter`, `Socket`, `KeyObject`, `Element`, `Event`). It is worked out where it is asked for, since from an `Element`
  one comes to most types of the page. Where a goal asks for one of the page's the verdict stays "in part". These things have setters, and most of what they have is inherited: a copy
  of one (`{ ...req }`) has none of it for certain, and after `e.textContent = ""` everything that such a type says may be of more than one kind is asked for again. That a setter calls
  the program's own code back at once, as an element of the program's may, is what the report says callers do not hand over.
- **`"a" in x` where callers hand over a union (2026-12-29, `partedIn` in `src/lower.ts`, `mayHave` in `Tables.lean`).** With `--library`, for `x: { a: string } | { b: number }` both
  branches were open. That `"a" in x` is false says now that x is no `{ a: string }`: what gives something other than undefined is there. This is a rule of the kernel, and does not
  hold of names of elements, of private names, or once the module has deleted the name. That it is true says that x is no `{ b: number }`, as TypeScript takes it, though such a thing
  may have an `a` that its type does not tell of. That is asked of callers, and the report says for which names; only where the module asks `in` of a union of which some types have
  the name and others have not. What a constant keeps (`K in x`) is a name like one that is written out.
- **What a module looks for in what callers hand over (2026-12-29).** With `--library`, `export function nameOf(x: unknown) { return isUser(x) ? x.name : ""; }`
  was open for the same reason. A parameter of type `unknown` or `any` is given the types that together are everything (`partsOfAny` in `src/lower.ts`): the
  primitives, and for objects and for functions one type for each way in which one may be, by the names that the module looks for in it. The program's own
  things may be handed over too, and stand beside them.
  - A type says what stands under a name for good, and nobody who hands over something as `unknown` has promised that. So the report says it, with the names
    (`searched`, `kept` in `src/report.ts`). The program itself may break it: one thing may be handed over twice, looked into as one parameter and changed as
    the other. Where the program puts something on such a thing, on what it has found one to be, or on anything from outside, or lets it run a method of its
    own, the lowering is done again without the types (`touched` in `src/check.ts`). Storing an element is no such case: the elements are of no type here.
  - What is one of these and what is a map, an array or an instance is told by an `instanceof`, which says so of any of them.
  - `"name" in x` says no of a type that has `name?: never` (`mayHave` in the kernel). No type of a program's is that but under
    `exactOptionalPropertyTypes`: elsewhere undefined may stand there.
  - The `Record<"name", unknown>` that TypeScript adds behind an `in` is not asked of the object, for that has been asked.
  - `wrongHanded` in `tests/narrowed.ts` hands random things to random modules, now and then one of them twice. `tests/callers.ts` puts the names that a file
    looks for into what it hands over as `any`.
  - What comes in any other way is told apart where it is read (`asParts`): elements of `unknown[]`, what a caller's function gives, throws or hands to one of the module's, what
    has been waited for, `o.data`, `m.get(k)`, `r["user"]` of a `Record<string, unknown>`. It is not known by a type but `outside`, "something from outside of which nobody knows
    anything", beside whatever the module has made itself. In place of the `outside` stand the types, and the rest stays. What stands in a variable or a parameter is told apart by
    what is asked of that, and so is what a call gives (`x = f()`); under a name (`names`) and for elements read by an index or by a method (`elements`, `xs.filter(isUser)`) by what is
    looked for wherever the module reads one, for there is one type for all that is read under it (`everywhere` in `src/looks.ts`). What looks into its own parts (`depth(x.next)`) is
    told apart once (`endless`), and a function is asked once within its own answer (`AGAIN`): a guard of a tree with two branches took minutes when it was asked four deep.
  - What is written out tells things apart as well (`x.type === "add"`, `switch (x.kind)`, `x.ok !== true`; `Written` in `src/looks.ts`): each text, number or truth
    value that the module compares what stands under a name with is a kind of its own beside "a text". What is asked where one of them holds is asked of what has that
    one only (`cases`), so that five messages with three names each are five types and not two to the fifteenth. That what stands there is another text than `"add"` no type
    can say; so such a type is without a name that no program has (`toldBy`), and what the test lets through has that name or is none that callers hand over.
    What is the program's own never lacks it: a copy, or what inherits from such a thing, may have been given the text. Objects out of `JSON.parse` have a sign of
    their own (next).
  - Objects out of `JSON.parse` and out of `.json()` of a response are the program's own, and are made with the name of what does *not* stand there (`lacks`: "has
    something else than the text `"add"` under `type`"). The kernel knows it as any other name that a thing has had from the beginning; that nothing in the program
    is made with it and has the text all the same, and that nobody puts the text there later, is the lowering's to see to. So after the certificate has been found,
    `mistaken` looks at whatever the program stores, defines or puts in place of a prototype on such an object: where that may be the text (or a value of
    which nobody knows, or under a name of which nobody knows), all is lowered again and the sign counts for nothing (`Meant.retold`, one by one: that the program
    gives some of them `kind = "seen"` leaves `type === "add"` alone).
  - Where it counts for nothing, it still does for what has only just come out of JSON: `const m = JSON.parse(s); if (isAdd(m)) …`. Nobody else has got that
    object, so it is as it was made if nothing is stored under the names between there and the test, which is what is asked of any test and the read behind it
    (`again`). It goes with a variable that is not assigned to, a pattern without defaults, elements, `for`-`of`, `filter`, `?? {}`, and with the parameter of a
    function that is only ever called by its name, with nothing but a fresh `JSON.parse(…)` there (`declaredFrom`, `givenFresh`). A response counts as long as it
    comes from `fetch` in the same function, is only read or called, and no name `json` is ever stored under. A function that is called to ask may have put
    the tag there itself (`v.k = "x"; return v.k === "x"`), so what the call does comes before the test too (`itself`). For a day it did not: behind such a
    guard the thing was wrongly taken for none, and what followed was said to be proved, or never to run. `ofTagged` in `tests/narrowed.ts` holds all
    this to random functions.
  - **What callers store into JSON (2026-12-30, `asMade`).** `typeof v?.c?.n === "string" ? v : undefined` was open under `{ c: { n: string } }`, though `typeof v?.n` was not under
    `{ n: string }`. Who gets v may store something of its type into `v.c`. The rules know no order, so that may have stood there when it was asked for, and nobody can say of it that it is
    none of the other objects that came out of JSON. But what has just come out of JSON holds nothing of the callers'. So they are left out of what is taken to have stood there, as
    long as nothing is stored under the names between `JSON.parse` and the test (`again`). `wrongGiven` in `tests/narrowed.ts` lets callers store into JSON before that and behind it.
    It would be shorter if no object of the program's were ever the same as what callers hand over (`toldApart` in the kernel), and it would be wrong: in `is({ c: get(), v: "a" })` they
    hand back within a thing of their own what `get` gave them.
  - What an object keeps under names that nobody looks for is one object still that says nothing.
  - **What callers hand back out of JSON (2026-12-30, `OUT_OF_JSON`).** `isUser` was open beside `export const user = (s) => { const v: unknown = JSON.parse(s); if (isUser(v)) return v; … }`:
    callers may hand it a part of what they have been given, and that object says nothing of its names. With `--library` all that the module has read out of a text of JSON is made with a
    name of the checker's own, and such a thing is no longer among those that come back: what callers have made themselves is taken for any object, list or text at all, so for one like that too. That is so as long as the
    module itself changes nothing in there. Where it does (`last = v` and later `last.name = 5` between a test of what it is handed and the read) the two have to be one thing, and everything
    comes back as before (`rewritten` in `src/check.ts`, asked of the certificate). What callers change in it is written out where they are given it, as ever. `wrongHanded(…, true)` in
    `tests/narrowed.ts` holds this to random modules.
    What comes back as a part of something else (`{ d: any }`, `any[]`) is asked as before, and so are the module's own functions.
  - What has been told apart for one place comes to another where more is looked for, through `(x: any)` as through a list of `unknown`. If its type tells of all the
    names that are looked for there, it is one of them; if it tells of some, it may be any of them (`toldBefore`). Of an array of the callers' its type tells of no
    such name: where the program says nothing of what stands there, it may be any of them as well.
  - `Array.isArray(x.tags)` says of x which one it is, and so does `typeof x.run === "function"`: an object that is told apart from arrays has a sign of that in its type
    (`noList` in the kernel), and one with `call?: never` is no function. A function of the module's that only asks this is followed as any other guard.
  - What the library keeps for itself in a thing of the callers' (a name that no program has) puts nothing on it: else each `await` of a caller's promise would.
  - **What is found of the parts (2026-12-30, `sayMarks`).** In `isOrder(x) ? x.customer.address.city : ""` the guard finds what `x.customer.address` is, and `x` was open all the same: that what
    stands under `customer` passed a test is nothing that a type of `x` said. The types are now told apart once more when everything has been lowered. Of each there are two, one of things where
    it is so and one where it is not, and the second is without a name that no program has (`markOf`), as with the texts of tags; the test lets through what has that name or is none that callers
    hand over. Where all that may stand there passes, or nothing does, it stays one type. What the module has made itself never lacks such a name, so it goes through whatever has been found. And
    if the module puts something on such a thing, all is lowered again without this (`touched`).
    - Only those types are split that come to where the thing is read after the test: most of what is found is never asked for. There are 1,000 more at most (`MANY_KINDS`), and what is known
      where two tests hold together is cut to 400 paths (`PATHS`): beyond these a goal stays open.
    - A part that may be missing is told by `!("note" in x)` or `x.note === undefined` as well (`missing` in `src/looks.ts`). The same goes for the elements that `every`, `filter` and `find` are
      asked for, for `o.data` and for `this.data`. A list that `every` was asked of is told apart again where it is read out of a list or a property whose type says nothing of it.
    - **Many parts in one guard.** Each `if (x.port !== undefined && typeof x.port !== "number") return false;` leaves open which of two the part is. That was two ways of all that followed, and
      with eight such parts more than 400. Now it is said once of the thing, "what stands there is as one of the two has it", where the two sides differ in one part only and say the same besides
      (`eitherOf`). What each says besides has to be the same both ways round: compared one way only, a side that says something twice took a third thing of the other's with it. Where they
      differ in two parts, these go together and stay two ways: `(a is a number && b is) || (a is a text && b is)`.
    - The answers of a function are found by going through its statements once (`goesOn`): what is known where they come back with that answer, and what is known behind them. Of what is asked in a
      loop or a `try` nothing is said, but what was found before one holds behind it, and also where it comes back in there. A `break` out of anything but a loop or a `try` ends all that is known.
    - Types are told apart only by what somebody reads in the end (`counting`), and not by each step in which it has been put together.
    - What is asked of a part again after later tests of the thing (`askedSince`) goes back over all that has been found of the part. Each step is made once, and more than 32 of them (`REBASED`)
      are left as they were: without that, five conditions on one part took 25 seconds.
    - Open are still: what `JSON.parse` gave and a library gives back under a declared type.
    - Which type is below which is kept once the types change no more (`settled` in `src/tables.ts`), but not what rests on an answer that is still being looked for. The report writes a
      deep type down to where 600 characters are enough (`shortTy`).
- **What puts something on one of the library's functions.** A thing of Node's that is known by its type (`process.stderr`) is none of the program's, and as long as nothing of
  the program's has got out, a call for it puts nothing anywhere (`theirs` in `src/check.ts`). Before, `process.stderr.write("text")` made every function of the library's one
  that may carry anything.
- **`URL` and `URLSearchParams` (2026-12-29).** Each part of an address is a text, and a store into one makes a text of what is stored
  (`guardAddress`) and changes the others (`otherParts`): `u.href = ...` ends what was known of `u.hash`, of `u.origin` and of `u.searchParams.size`.
  So what is read after a store is not what was stored, as it is of other things: `port = "12ab"` gives "12" (`unsteady`). A type of
  another file may tell of an address that the program never names: then it is lowered again as one that does (`addresses`). `searchParams` is one object that belongs to
  the address (`SEARCHED`), and `append`, `set`, `delete` and `sort` change `size`, `search` and `href` (`SEARCHES`); of whose search it is
  nothing is asked, so they count for every address. Where the library is given an address it reads its parts and does not keep it
  (`addressed`): `existsSync(u)` leaves `u` what it was. The classes of `node:url` are the global ones. A class below one of them has no rule.
- **`fetch`, `Headers`, `Request`, `Response`, `Blob`, `File`, `FormData`, `AbortController` and `AbortSignal` (2026-12-29)** (`OF_THE_WEB`). What is
  read of a body comes later, as a text, bytes or what `JSON.parse` gives, and any method may have used the body: what was known of `bodyUsed` ends
  at a call. `headers` and `signal` are objects that belong to theirs. A form gives back the files that the program has put into it. The reason
  why a signal was stopped is whatever the program has told any signal, and whoever waits for a response or a body may be thrown it. Who listens is
  called for the signal. A class below one of them, and the symbols that Node keeps on a `Blob` or a signal, have no rule. The body as a stream,
  and the event, come from outside. A program that only mentions `fetch` has all of these classes, and loses nothing elsewhere by it: before a call
  of `get` or `slice` can end what is known, its receiver may be neither an array nor an object that is written out, as those have no such method.
- **Methods of what comes from outside (2026-12-29).** `x.on(...)`, `x.map(...)`, `x.postMessage(...)` of something from outside are taken for the
  library's (`outsideCalls`). Where the program itself puts something on such a thing under one of these names, or by a name that it works out, or gives
  it another prototype (`Meant.equips`), that may be the program's: before, `b.postMessage = () => 5; const n: undefined = b.postMessage()` was
  wrongly proved. With `--library` it may be the caller's, and gives anything, where not the library itself declares the method for the
  type (`asDeclared`; the report says of which types that is taken for granted). What listens to `process` is called with it for `this`.
- **`TypedArray` / `DataView` `.buffer` and `BufferSource` types (`ArrayBuffer`, `SharedArrayBuffer`, sited `nums`).**
  - `ArrayBuffer` and `SharedArrayBuffer` are modeled as `libraryClasses` (refusing subclasses via `extends`, and refusing `slice()` on buffers with an own `constructor` or relinked prototype via `ownConstructor` because `slice` consults `Symbol.species`), with `slice`, `resize`, `grow`, `transfer`, and `transferToFixedLength`.
  - `AVal.nums` carries an allocation site (`["nums", site]`) with a born `"buffer"` field and an own `"parent"` field (`readOf .nums "buffer" = .born`, `readOf .nums "parent" = .own`, `storeOf .nums "parent" = .field`, `definesOn .nums k = (k = "buffer" || k = "parent" || k = "\uE001slice")`), verified by `proved_sound` in `kernel/Touchstone/Sound.lean`. Escaping a `nums` value escapes its non-plain `.buffer` and `.parent` (`goneOut`), `getAny` includes own fields on `nums`, `storeAny` flows computed string/bool stores into `"parent"`, and `Object.defineProperty` on `"buffer"` mirrors into `"parent"` while `"parent"` writes directly so Node's `Buffer.prototype.parent` getter (`return this.buffer`) and plain TypedArray `.parent` properties remain sound.
  - Constructors (`new Uint8Array(...)`, `Buffer.from(...)`, `new DataView(...)`) and `structuredClone` preserve `ArrayBuffer` vs `SharedArrayBuffer` backing (or both when constructed from an unknown/outside value), Node `Buffer`-returning APIs (`Buffer.from`, `Buffer.alloc`, `Buffer.allocUnsafe`, `Buffer.concat`, `fs.readFileSync`, `realpathSync`, `mkdtempSync`, `readdirSync`, `spawnSync`, `execSync`, `execFileSync`) include a module-wide shared slab pool `ArrayBuffer` alongside a fresh `ArrayBuffer` and mark `SHARED_SLICE`, `subarray` preserves `.buffer`, `map`/`filter` propagate `SHARED_SLICE`, `slice` returns a fresh `ArrayBuffer` for plain TypedArrays while preserving `.buffer` for `Buffer` (tracked via `SHARED_SLICE`, or whenever prototypes are relinked), and `ArrayBufferView<T>`, `BufferSource`, `AllowSharedBufferSource`, `DataView<T>`, and generic `TypedArray<T>` types enforce their `.buffer` type argument.
  - **Each says which kind it is** (2026-12-28), in a private field that it is born with: `Uint8Array`, `Buffer` and the others were wrongly one
    thing before, "numbers", and a place of such a type was proved only in part. What `subarray`, `slice`, `map` and `filter` make is of the
    kind of what they were called for. `toReversed`, `toSorted`, `with` and `structuredClone` ask no class and make a `Uint8Array` of a
    `Buffer`. `instanceof Uint8Array` lets a `Buffer` through too, and of what is no array of numbers only what comes from outside or
    inherits from the prototype. An array of numbers gets no other prototype: there is no rule for that. The kernel keeps the kind with what a
    method makes (`invokeNumsSlice`). Under Node the recorder asks the getter of `Symbol.toStringTag`, which nobody can lie to.
  - What callers of a library hand over as an array of numbers, or as an `ArrayBuffer`, is made there as one of the library's
    (`theirs` in `emitLibraryEntry`), one for each kind that the type allows: so its methods give what they give of any. Inside an object of
    theirs it is still known by its type alone, and a method that is called for it gives anything.
- **Never-returning and fixed-return Node calls (`process.exit`, `process.abort`, `process.reallyExit`, `process.kill`, `Buffer.compare`).**
  - Direct non-optional calls to `process.exit`, `process.abort`, and `process.reallyExit` write an empty place (`never`) and terminate normal control flow in `ways`, `leaves`, `neverReturns`, `block`, and `statement`, enabling branch narrowing, definite assignment, non-null `??` unwrapping, and fallthrough elimination while keeping `try`/`catch`/`finally` reachable for argument errors or throwing `"exit"` listeners.
  - Because `effects()` already tracks every non-language library call in `called`, `process.exit` automatically invalidates narrowed properties whenever any listener or callback is held by the library (`this.ours`), while optional calls (`known` with `?.()`) also emit `undefined`. Any program that replaces these properties on `process` or `Buffer` (assignment, `Object.defineProperty`, `Reflect.set`, `Object.assign`) mutates `shared` and is refused by the kernel.
  - `process.kill` reads its arguments via `data` and returns literal `true`; `Buffer.compare` returns `-1 | 0 | 1`.
- **Node API return objects (`process.stdout`/`stderr`, `statSync`/`lstatSync`/`fstatSync`, `readdirSync`, `spawnSync`, `spawn`/`ChildProcess`, `cpuUsage`/`threadCpuUsage`/`memoryUsage`).**
  - `process.stdout` and `process.stderr` are modeled as `typed` external objects with optional `fd` (`1` / `2`, omitted in Worker threads), optional `isTTY: true`, optional `columns`/`rows: number`, and `write(...): boolean` (falling back soundly to `outside` for all unlisted properties/methods; bare `process` alongside `stdout`/`stderr` is refused as with `process.argv`).
  - `node:fs.Stats`, hidden `(BigIntStats)` (not `instanceof Stats`), `node:fs.Dirent`, and `node:child_process.ChildProcess` are modeled as `nodeClasses` (matched strictly by `@types/node` declaration paths, never by name alone; subclassing via `extends` is refused; `Dirent<T>` enforces its `.name` type argument; `Stats`/`BigIntStats` cache per-instance `Date` objects for `atime`/`mtime`/`ctime`/`birthtime` with getters and setters).
  - `statSync`/`lstatSync`/`fstatSync`, `readdirSync`, and `spawnSync` inspect options strictly from syntactic literals (never trusting asserted types, spreads, computed keys, `__proto__`, getters, or variables); non-literal options union all possible return shapes. `spawnSync` returns a 2-object union separating spawned results (with born `output` 3-element array and `stdout`/`stderr` per literal `encoding`/`stdio`, where `encoding: ""` produces `Buffer`) from spawn-failure results (`ENOENT`/`EACCES`, where `status`/`signal`/`output` are `null`, `stdout`/`stderr` are `undefined`, and `error` is a system `Error`).
  - `ChildProcess.prototype.{on,once,addListener,prependListener,prependOnceListener}` coerce event names, store registered listeners in a private slot for `emit`/`listeners`/`rawListeners`, track `"newListener"`/`"removeListener"` hooks in a second private slot, pass one per-instance shared `(Error)` for `"error"` and `(number | null, Signals | null)` (all 37 POSIX/Windows signals, with `WAYS[1].literals = 48`) for `"exit"`/`"close"` with `this = self`, and fall back to `outside` for other or dynamic event names.
  - Some of these ask themselves (2026-12-28). `stats.isFile()` calls `this._checkModeProperty` and makes a number of `this.mode`, and
    `stats.atime` makes a date of `atimeMs`; `child.once` calls `this.on`, and whatever happens is told by `this.emit`. A program that puts
    something of its own there was wrongly believed to be left alone. For the first there is a rule, the others are refused.
  - `process.cpuUsage`, `process.threadCpuUsage`, and `process.memoryUsage` read their arguments via `data` and return fresh plain objects with born `number` fields.
- **Closure-captured `for (let ...)` loop variables (`isImmutableForLet`, `holds`, `computeNonNegInts`).**
  - A `let` variable declared in a `ForStatement`'s initializer has a fresh per-iteration binding in JavaScript. Inside any function or class element strictly inside the loop body (`inside(here, loop.statement)`), if every assignment to the variable happens directly in `loop.incrementor` (`inside(a, loop.incrementor) && owner(a) === owner(loop)` — never in the body, condition, initializer, or any closure including closures in the incrementor), `holds` treats the captured variable as immutable (`Infinity`) and `computeNonNegInts` inherits guard-free non-negative integer facts from the enclosing scope.
  - This allows bounded array writes (`if (i < ys.length) ys[i] = t`), bounded reads (`ys[i]`), and value narrowings (`if (x instanceof A)`) inside closures created in `for (let ...)` bodies, while keeping `var`, outer `let`, body/condition/closure mutations, and closures in loop headers open.
- **Answers that constants keep (2026-12-29, `keepsAnswer`, `saidBy` in `src/lower.ts`).** `const is = typeof x === "string"; if (is) x.length`: TypeScript follows
  that since 4.4, and here it was open. What a condition says of each place is now kept with the constant, for both answers, and asked where the constant is.
  - Of a variable that is never assigned it holds as if it had been asked there, in other functions too. (There not of `instanceof` where the program changes prototypes.)
  - Of a property it held where it was asked. So it goes through one more step (`through` in a `FlowGuard`): what is known where the constant is asked, less what the
    answer rules out, unless something may have been stored since then (`settle`); if so, what is known there stays as it is. What has been stored since then is known
    better than what was asked before it.
  - Where a function is made behind the last assignment of a variable, nothing assigns to it any more as far as that function goes (`settles`). What a constant has said of
    it before that assignment was taken to be so there all the same, and so was `const { k } = o` of an o that is another by then: a wrong answer, found by `ofAnswers`.
    Both now ask for all assignments that there are (`allAssignments`).
  - Random functions that keep answers and ask them behind stores, in later rounds and in functions that run when all is over: `ofAnswers` in `tests/narrowed.ts`.
- **What a `filter`, a `find` or a `findLast` lets through (2026-12-29, `letThrough`, `answersOf`).** `xs.filter((x) => x !== undefined)` gives a `string[]`, says TypeScript
  since 5.5, and `xs.filter(isText)` ever since there are type guards. Here all that had been gone through was in what they give, and `xs.filter(…).map((x) => x.v)` was
  open. What a function says of its argument where it is called (`told`) is now also asked of the element that the method hands it: its text is what is believed, not its type.
  Not of a function that a caller has handed over, nor where the method is called by another (`filter.call(xs, f)`), nor of an iterator's `filter`, which is one for all calls.
- **What a call of the library's ends of what is known (2026-12-29).** Whatever is no part of the language itself may call what it keeps (`OF_THE_LANGUAGE`), so in a program with
  one listener or one timer every `path.join(…)` between `if (n.id !== undefined)` and `n.id` ended what the test had said, and so did every promise. Four things are told apart now:
  - *What runs later* (`Out.waits`, `postponed`). What a timer, a promise or an event calls is called where it is handed over, for that is where its arguments are known. It does
    not run there. It runs when all that is being run is over: whoever waits for that with `await` or `yield` knows nothing any more, as before. What the library keeps, and may
    call in between, is something else (`kept`, as in `process.exit()` and a listener for `exit`). The two functions that settle a promise are followed as well (`settlers`).
  - *What runs nothing of it* (`QUIET` in `src/node.ts`): a list of functions of Node's by their names, such as `fs.readFileSync`, `console.log`, `setTimeout`. What they are given
    they may still run, a `toString` or a getter. What prints, or listens to `process`, lets whoever listens for `newListener` know (`overheard`). None of this holds beside code that
    nobody knows, where the program has put anything on what is the library's, or where it makes proxies.
  - *What a class of the library's does by its methods* (`WRITTEN_OUT`), and what `new Promise(f)` does: it is written out here, so it is asked instead of being taken to do anything.
  - *What has no such method* (`found`): `JSON.stringify(x)` calls `toJSON` only where there is one.

  The list is a claim about Node which no program proves, so `tests/waiting.ts` runs it: 78 things that a program may do between a test and a read (`ACTS`) are run under Node
  one by one, where each says whether what was tested still holds, and what changes it may not be proved, whether nothing else is going on or a request, a promise, a timer or a
  listener is. Besides, random programs whose functions wait and run beside one another are held against what Node says.

  With this came the types of what `node:crypto`, `node:zlib` and `node:util` give. `digest("hex")` is a text and `digest()` is bytes, and a computed encoding may be either. A hash
  is known by where it was made (`hashes`), so one that comes from a variable that is assigned to, or on which the program has put a method (`Meant.equips`), is something from
  outside. `randomBytes(n, f)` gives nothing back, and `f` gets its error and its bytes later, either of which may be missing. A class of Node's that has no model is proved in part
  where something from outside is taken for one, and is what its type says where a caller hands it over. `util.inspect.defaultOptions = …` is refused: with it, every `console.log`
  may run getters.
- **What a method changes of a collection (2026-12-29, `SIZE`, `TELLS`, `readOf` in `src/lower.ts`).** `if (lists[k]) { seen.add(k); return lists[k]; }` was open: `add`
  counted as a store under the name `size`, and `k` may be that name. It is a store into `seen` now, as that of an element is one into its array, and the kernel is asked whether
  the one may be the other. In the same way `searchParams.append` changes `href` and `search` of an address only, and what reads a body `bodyUsed` of an answer or a request: in a
  program with a `Response` in it every call of any method had ended what was known of `lists[k]`. Where the thing is found by two steps (`grid[y][x]`, `rows[i].name`), each name
  that may be meant is asked of what it is read of, so `queue.push(…)` leaves `grid[y][x]` as it was. Two collections of one program are still not told apart by their places.
- **What is left of a truth value (2026-12-29, `settled`, `unlike` in the kernel).** `x !== undefined && x` has the type `string | false`, and the kernel said of what
  the test had not let through that it was a boolean, as it had been: every `cond && x` of a type that says `false` was open. A truth value that has come out true is now
  `true`, one that has not is `false`, a text that has not is `""`, and one that is not `false` (`x !== false`) is `true`. For that `maySpell`, which says what a primitive
  that is made as the program runs may be, says of a truth value that it is one of the two. A number that is not truthy may be `0`, `-0` or `NaN`, and stays any.
  `x === true` narrows a variable as `x === "a"` does (`truthOf`). Random truth values and texts under such tests: `ofTruths` in `tests/narrowed.ts`.
- **What a pattern has taken out of one of several objects (2026-12-29, `besides`).** `function f({ kind, payload }: Act)`, `const { data, error } = get()`, `const [k, x] = pair`:
  a test of the one name says of the others what they are, says TypeScript, for all of them stood in one object as it was taken apart. The names were variables of their own here, and
  each use of `payload` was open. Now what the test says is asked of the object that the pattern has taken apart (`takenOutOf`), the other part is read again of those that are
  left, and what the variable has must be the same as one of these (`of` in a `Path`; and `NaN`, which is the same as nothing). Only where the type is a
  union of objects or tuples, and of names that are never assigned and have no default. `t[0] === "n"` tells a tuple apart as `t.kind` does an object: the
  number of an element was not taken for a name. Random things that are taken apart, whose parts keep to the first or do not, change
  before and behind, and come out of loops, parameters and functions that run later: `ofTaken` in `tests/narrowed.ts`.
- **`switch (true)` (2026-12-29, in `tag`).** `case typeof x === "string":` says there what an `if` would say, and so does `(x === undefined) === true`. What is compared with
  `true` and is not that is falsy only where it gives nothing but `true` and `false` (`isAnswer`: comparisons, `!`, `&&` and `||` of such): `case x && x.k:` that
  has not been taken says nothing. A later case is asked for behind the others that have not been true (`case x === null: … case x.k === 1:`).

### Random programs held to Node

The mutation run of 2026-12-26 (since 39a4755) left 1,912 faults that no test sees, 1,713 of them in `src/lower.ts`: conditions of the
narrowings above, for each of which one would have to think of the program that needs it. So the tests that see them now make their
programs at random, run them, and compare: a place that has got a wrong value has to be open, and one that was reached may not be "never
reached". Each also says how many of the places that got nothing wrong are proved, for one seed: a fault that only makes the answer
less precise shows there.

| | what is made | what it is held to |
|---|---|---|
| `tests/ways.ts` | the body of a function: loops, labels, `try`, `switch` | where control may go from each statement |
| `tests/born.ts` | classes whose constructors hand `this` about, and such that do something with themselves while they are made | which fields an instance lacks when some code first sees it, which the class, and which names an object or a function that gets them right behind it |
| `tests/narrowed.ts` | tests of values, of indices, and calls between a test and the place that asks; objects under several names; what hangs two steps below them; stores into arrays; what runs in another order than it stands; lengths that are kept in variables, and loops that go down from them; accessors whose value is kept in another object; methods that only the object chooses, and what they store; variables that other functions assign; what a test says past a `?.`; indices less a number, those that the library hands over, and lists that are as long as another one or stand in one | what stands at the place |
| `tests/types.ts` | types and values | whether the value is of the type |
| `tests/proxied.ts` | proxies with random traps, and what may be done with a thing done with them and with what stands behind them | the values under Node, and whether a type is wrong that nothing is said of |
| `tests/theirs.ts` | modules, and importers that keep to their types | what the module's own code gets to see (`--library`) |
| `tests/called.ts` | (the programs of the tests) | from where V8's stack says that each function was called, against `calls` |
| `tests/apart.ts` | (the programs of several modules) | whether a module by itself gets the same answer beside the others as beside their declarations |
| `tests/brought.ts` | (written out in `brought.txt`) the ways in which a function comes to where it is called, with the ways in which it cuts a list | whether a list may be shorter than it was when its length was asked |
| `tests/callers.ts` | values of the types that the exports of any module ask for, and what callers do with what comes back | what each function is entered with, against what `premises --library` says of it, and what their own functions are handed |

`tests/callers.ts` (2026-12-28) takes programs that are there already: the fixtures that are judged as libraries, or any files that are named. It
was held to an earlier version first, in which it found eleven functions that were wrongly said never to be called. In the present one it found no
wrong premise, but two reasons for which a library had no answer at all: a name with half a character in it, and a module that exports nothing
that can be called.

They found four wrong answers: what strangers store in tuples and under index signatures, the tuples without their elements and the
texts for index signatures (above), and two faults of the rewriting while it was being written. A fifth, the assignments in
defaults and behind `?.` (above), was found with programs written by hand, for none of these made such a form; now they do. The next
four were found by `tests/snippets/`: a change of what is known between two places is to be run against that before anything else.
`tests/unseen.ts` asks of the faults that a mutation run has left which of them given programs show.

Which lines of `src/lower.ts` all of these reach is told by Node's own coverage (`NODE_V8_COVERAGE`). On 2026-12-27 `tests/narrowed.ts` got three
more kinds of programs (`lengths`, `held`, `sent`) for what none had reached, and they found two more wrong answers and a program without one:

- What `Math.min` gives was wrongly taken for a whole number, so with `const n = Math.min(xs.length - 1, x)` and x = 0.5 the element `xs[n]` was
  proved to be there. It is no more than each argument, and whole only where each is (`isInt`, and `decLt` only of a variable that is the length less something).
- Two calls that come to one store have each its own guard (`edgeGuard`: which of the methods of that name runs), and only the first was kept. Where that
  one never runs, the store was wrongly left out. The guards are joined now (`orGuard`).
- The prover takes the answer to a test of a property over from another step that has asked the same (`Refusal`), but that second step was not asked again when the property was
  deleted later. The kernel refused the certificate, so nothing wrong was said, but nothing at all either.

A tsconfig is taken for what finds the modules and for the two options that make the types say more (`TAKEN` in
`src/check.ts`). An option that weakens them is not: without `strict` null is in every type.

One option changes what a program does. Before the language had fields, TypeScript wrote them as assignments, and where the target is older than ES2022
it still does (`useDefineForClassFields`). touchstone takes them for the language's, and so does its comparison with Node. Until 2026-12-29 nothing was
said of it, so that a setter which such a field calls was wrongly said never to run. A field has no rule now where the two differ in what can stand
somewhere (`wasOtherwise` in `src/lower.ts`): above an accessor, without a value above a field of the same name, and where its value asks for `this` in a
class with parameter properties, which come first then. That an absent field is no key of its object matters to no type.

Where it stands (2026-12-30): with `--tested-casts` tsc-ts has 197,879 goals, 31 of them open and 1,757 tested; the day before, 2,912 were. Of those that are gone some
1,100 were `node.parent!`, `getName(node)!` and their like: the fork has functions now that ask in one place (`expectParent`, `expectName`, `visitExpected`), and
throw as `!` with its test did. A test runs as often as before, but it stands in some twenty places. Of those that are left 729 are elements of lists.

Where it stood on 2026-12-27: tsc-ts with `--classes --tested-casts` has 125,907 goals, none open, 414 casts to be tested. For all its types (`--tested-casts`) and with the fields of its checker given their values
first, it has 199,152 goals: 161,266 proved, 3,973 in part, 8,374 never reached, 21,945 open from 3,047 causes, and 3,594 tested (26,693 open before the passes above).
Most of what is open hangs together: the nodes of the transformers' trees (some 7,000 goals), and texts and paths (some 5,000 for undefined, and with them nearly all
that may be a number, for `undefined + undefined` is one). Each stays open until the last of the places is closed that it is fed from: 66 for the trees, and 9 for the texts and paths, of which there were 85 and 41 before an array was no other array (counted at 23,001).
The kernel is 1,552 lines, its rules, tables and the form of programs 2,633, the proof 6,693 (2026-12-28).

## Others

soundscript (April 2026) is a sound dialect in files of its own and leaves ordinary `.ts` alone; tsz's sound mode is a
stricter assignability check. Neither, as far as their documents say, follows a wrong value to where it ends up.
