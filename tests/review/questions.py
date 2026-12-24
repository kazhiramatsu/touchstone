#!/usr/bin/env python3
"""Questions about the parts that no proof covers, for a reader who did not write them.

    python3 tests/review/questions.py DIR        writes one question a file, and schema.json for the answers

Each shows one part of the lowering, the library or the tables as it stands, and asks which behaviour of JavaScript it
leaves out, with a small program for each suspicion. A reader finds more with one part and one question than with the whole
of it, and needs nothing but the text: the programs of the answer are run here, with tests/review/judge.ts.

With Codex, for one of them:
    codex exec -s read-only --skip-git-repo-check -C EMPTY_DIR --output-schema DIR/schema.json -o OUT.json - < DIR/02_switch.md
"""
import json, pathlib, re, sys

R = str(pathlib.Path(__file__).resolve().parent.parent.parent) + "/"
if len(sys.argv) != 2:
    sys.exit(__doc__)
OUT = pathlib.Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
low = open(R + 'src/lower.ts').read()
def part(*names):
    """The methods of these names with their comments, as they stand."""
    out = []
    for name in names:
        m = re.search(r'(?:  /\*\*(?:(?!\*/).)*\*/\n)?  (?:private )?' + re.escape(name) + r'(?:<\w+>)?\(.*?(?:\n  \}\n|\}\n(?=\n|  /\*\*|  private|  //))', low, re.S)
        assert m, name
        out.append(m.group(0).rstrip())
    return '\n'.join(out)
def top(start, end): i = low.index(start); return low[i:low.index(end, i)].rstrip()
tables = open(R + 'kernel/Touchstone/Tables.lean').read()
rules = open(R + 'kernel/Touchstone/Rules.lean').read()
def between(s, a, b): i = s.index(a); return s[i:s.index(b, i)].rstrip()

COMMON = '''I maintain a static analysis for TypeScript. For every expression of a program it computes which values can be there at run time: instances of which classes, which functions, which literals. Its first step writes the program down as a list of value flows for each function, with no order between them:

  ["copy", to, from]   ["get", to, object, name]   ["set", object, name, from]   ["index", to, object, index]
  ["call", result, function, this, args]   ["callm", result, object, methodName, args]   ["new", result, class, args]
  ["super", this, class, args]          the constructor of the class runs on an object that is there
  ["getSuper", to, this, object, name]   ["callSuper", result, this, object, methodName, args]   `super.k` and `super.k(...)`: what
                                        the object has, read and called for `this`
  ["home", to, class]                   the prototype of the class: what it inherits from `super` names in the class's methods
  ["target", to, this]                  `new.target`, in a constructor
  ["assume", to, from, test, outcome]   a copy that lets through only what passed the test
  ["coerce", x]                         x becomes a primitive, which may run its toString or valueOf
  ["define", object, name, from]        the object gets a property of its own, whatever its class has under the name
  ["preset", object, name, from]        what the library puts there itself: its classes' statics, its iterators' constructor
  ["getter", object, name, function]   ["setter", object, name, function]        `{ get k() { } }`, and what is static
  ["spread", array, iterable, drop, at]   the iterable's elements from index `drop` on come to the array from index `at` on
  ["assign", object, from, names]       `{ ...from }`, but for these names
  ["values", to, object]                all that the object has itself
  ["protoOf", to, object]               what the object inherits from: Object.getPrototypeOf, `__proto__`
  ["relink", object, other]             from here on the object inherits from the other, or from nothing where that is null
  ["delete", object, name]              `delete object.k`: the object's own property goes (null: of whatever name)
  ["own", to, object, name]             what the object itself has under the name, whatever it inherits
  ["accessor", to, object, name, get]   the function of the object's own accessor, its getter or its setter (null: under any name)
  ["setIndex", object, index, from]     `object[index] = from`; ["defineIndex", ...] and ["accessorIndex", object, index, function, get]
                                        give the object a property of its own under such a name
  ["elem", to, iterable]   ["putElem", array, from]   ["undef", to]   ["prim", to, kind]   ["const", to, kind, text]
  ["fn", to, function]   ["cls", to, class, parent]   ["obj", to]   ["arr", to]   ["nums", to]: an array of numbers
  ["outside", to]                       something that no code of the program has made, or that has gone to such code before
  ["lib", to, args]                     code that nobody has read gets the args, and gives something from outside
  ["throw", from]   ["catch", to]       to gets all that the program throws anywhere, and the engine's errors
  ["norule", why]                       no translation: the analysis gives no answer for the program

The list has to cover everything the program can do under JavaScript's rules (strict mode, an ES module, Node 25). It may say too much, but never too little. Declared types and casts are not relied on.

I would like a second pair of eyes on one part of this: %(area)s.

%(code)s

%(notes)s

%(question)s

For each thing you suspect, write one small self-contained TypeScript program that shows it when it runs. Each declares `class A { a = "a"; }`, lets a value that is not an instance of A get to a place that the program types as A, through the behaviour in question, and prints the property `a` there, so that it prints `undefined`. No imports, at most 25 lines, only syntax that Node 25 runs with --experimental-transform-types, and only constructs that the code above does not answer with "norule" or refuse(...). Each program is about a different rule of the language, the most likely ones first, ten at most.

You need not run anything and there are no files to look at: I will run the programs and compare. If the code seems complete to you, say so in the remarks, and give the few programs you would test it with.
'''
Q = 'Which behaviour of JavaScript in this area does the code leave out: a value that the language moves somewhere, or code that it runs, for which nothing is written?'
def ts(s): return '```ts\n' + s + '\n```'
def lean(s): return '```lean\n' + s + '\n```'
P = {}
P['01_after_a_test'] = dict(area='how a variable is read after a test of it',
  code=ts(top('/** What is known where one', '/** What a test let through') + '\n' + top('/** Does control never go on', '/** The instruction with its texts') + '\n' + part('facts', 'tag', 'holds', 'refine', 'under', 'read', 'block')),
  notes='`assignments(q)` gives every place in the text where the variable is assigned after its declaration (`=`, `+=`, `++`, a `for..of` head, a `var` with an initializer). `under` is used for the branches of `if` and `?:`, the right side of `&&`, `||` and `??`, and the bodies of `for` and `while`. Inside an arrow function only variables that are never assigned are still read as tested; a function declaration is written with what was known where its block begins (`known`).',
  question=Q + ' Think of loops, labels, closures, nested functions, combined conditions, the order in which things are evaluated, and of what each test really tells about the value.')
P['02_switch'] = dict(area='the switch statement',
  code=ts(part('switch', 'tag', 'holds') + '\n' + top('/** What is known where one', '/** What a test let through') + '\n' + top('/** Does control never go on', '/** The instruction with its texts')),
  notes='`under(facts, tests, region, body)` writes `body` with the variables of `facts` read as what the tests let through. `tag` says what it means that the discriminant was equal to a case.',
  question=Q)
P['03_calls'] = dict(area='function and method calls', code=ts(part('call', 'receiver', 'lowerFunction')),
  notes='`take(node)` marks a node as translated; whatever is not taken is refused at the end. `["super", this, class, args]` runs the constructor that makes an instance of the class, its own or the nearest above, with that `this`. A missing argument is undefined. `arrayCalls` holds the array methods, each written out in the same instructions.', question=Q)
P['04_parameters_and_variables'] = dict(area='functions, their parameters and the declaration of variables', code=ts(part('lowerFunction', 'declarations', 'caught', 'bindName', 'variable', 'bind', 'unseen')),
  notes='A variable has one place for all it ever holds. `checker` is TypeScript\'s type checker, used here to find the declaration that a name refers to.', question=Q)
P['05_classes'] = dict(area='classes', code=ts(part('classLike', 'overHome', 'superMember', 'privateName', 'fields') + '\n    // in call(), for `super(...)`:\n' + low[low.index("    if (c.kind === K.SuperKeyword) {"):low.index("    const lib = this.libraryPath(c), known")]),
  notes='The rule for `new C(...)`: it makes an instance of C, runs the function of field initializers of C and of each of its ancestors with that `this`, then C\'s constructor with the arguments, or where it has none the nearest one above; `super(...)` does the latter for the parent class. Reading a property of an instance gives every value ever stored under the name, the nearest method of the name in the chain of classes, and undefined.', question=Q)
P['06_operators'] = dict(area='operators and assignments', code=ts(part('unary', 'binary', 'target', 'property', 'element')),
  notes='`["op", d, operands, plus]` gives a number, a bigint where an operand may give one, and for `+` a string where an operand may give one.', question=Q + ' Think also of the value that each expression itself has.')
P['07_names'] = dict(area='what a name refers to', code=ts(top('/** Only declared', 'const isFunction') + '\n' + part('refuseMisread', 'namedOtherwise', 'symbol', 'inProgram', 'unseen', 'libraryName', 'isUndefined', 'identifier', 'elsewhere', 'stranger', 'noVariable', 'variable')),
  notes='The names are resolved by TypeScript\'s checker (`getSymbolAtLocation`). Type-level declarations leave nothing at run time. A name that nothing in the program declares, and one of the library\'s that nobody has written out here, is something from outside (`stranger`), or where it may not be there at all that or nothing. What gives no answer says `refuse`.',
  question='Where is the declaration that TypeScript finds for a name not the variable that JavaScript reads or writes there? Think of hoisting, the scopes of parameters, function and class names, blocks, catch clauses, and of declarations that are erased.')
P['08_statements'] = dict(area='loops, exceptions and the other statements', code=ts(part('statement')),
  notes='`["catch", d]` gives every value that the program throws anywhere, and errors of the engine. `["throw", x]` is the statement.', question=Q)
P['09_library'] = dict(area='the array methods and the functions of the library', code=ts(open(R + 'src/library.ts').read()),
  notes='A function that is not listed is taken for code that nobody has read: it gets its arguments and `this`, may do with them, now or later, whatever any code can do, and gives something from outside, which may be all that such code has been given before.', question=Q + ' Think of what each function passes to a callback, what it returns, and which of its arguments it converts.')
P['10_properties'] = dict(area='the rules for properties, elements and calls by name',
  code='These are tables over the sort of a value (undefined, a primitive, a function, a class, an instance of class c, an object literal\'s object, an array, something from outside such as parsed JSON):\n\n' + lean(between(tables, '/-- The members every object has', 'end Touchstone')) + '\n\nand these are the rules that use them:\n\n' + lean(between(rules, '  -- properties by name', '  | call {')),
  notes='An `outside` value is one that no code of the program has made; what the program has given away and may get back from there stands beside it at every place. `shared` is one of the library\'s own things, such as `Object.prototype`. `unknown` means that the analysis gives no answer. The lowering replaces the array\'s common methods before these rules are asked.',
  question='Which entry of a table, or which rule, is not what JavaScript does: a read, a store, an index, an iteration or a call by name that can give or run something that is not listed?')
P['11_places'] = dict(area='which places it checks',
  code=ts(part('goalOf', 'lowerType', 'classesOf', 'receiver', 'variable', 'given', 'givenThis', 'runs', 'stored', 'declaredAs', 'thisAt', 'fields') + '\n  // in lowerFunction:\n' + '\n'.join(l for l in part('lowerFunction').split('\n') if 'goal' in l or 'this.place(' in l) + '\n  // for `x as T`:\n    const goal = this.goalOf(this.checker.getTypeFromTypeNode(c.type));'),
  notes='A place with a goal is checked: whatever the analysis finds there has to be an instance of one of the goal\'s classes, or undefined or null. A place without a goal is not checked.',
  question='Which place that a program types with a class gets no goal, or a goal that is not the type that is written there, so that a wrong value in it is not reported?')
P['12_report'] = dict(area='the way from the proved answer to what the user reads',
  code=ts(open(R + 'src/check.ts').read() + '\n// ----- src/report.ts\n' + open(R + 'src/report.ts').read()),
  notes='`ask` gives for each goal, in the order in which they were sent, whether it is proved. The search tells the calls of a function apart (contexts): a place has values in each, and the answer is about all of them. `after` names the goal that this one is open because of.',
  question='Where can a goal that is not proved be told as proved, or not be told at all? Where can the text or the JSON say something that the answer does not?')
P['13_translations'] = dict(area='whether Node runs the program that TypeScript translates',
  code=ts(open(R + 'src/translations.ts').read()),
  notes='The analysis is of the program as TypeScript translates it. Where Node, which blanks the types out, would run something else, the program has to be refused.',
  question='Which program does Node run otherwise than TypeScript\'s translation of it, and the comparison finds no difference?')
P['14_whose_variables'] = dict(area='which call of a function the variables belong to that some code uses',
  code='These are the calls as the rules know them:\n\n' + lean(between(rules, 'mutual', 'namespace Value') + '\n\n' + between(rules, '  | fn {a n d g}', '  /-- `extends` is followed') + '\n' + between(rules, '  | call {', '  -- exceptions:')) +
    '\n\nand this is where the translation says whose a variable is (`home`, the last argument of `place`; without it the function that is being written):\n\n' + ts(part('place', 'variable', 'bind', 'lowerFunction', 'classLike')),
  notes='`p.at q a` finds the call whose variable `q` is for the code that runs in the call `a`, going out from there by the calls in which the functions were made. `evaluated c a`: the call `a` has run the statement of class `c`, and so made its methods, its constructor and the function of its field initializers.',
  question='Where does JavaScript let code see the variables, the `this`, the arguments or the result of another call than these rules say? Think of closures in default values, field initializers and `extends`, of classes declared in functions and loops and handed from one call to another, of recursion through several functions, and of functions that a library calls.')
library = open(R + 'src/library.ts').read()
P['15_patterns'] = dict(area='destructuring: patterns in declarations, parameters, loops, `catch` and on the left of an assignment',
  code=ts(top('/** The pattern that an assignment may have', 'function push<K, V>') + '\n' + part('takeApart', 'partsOf', 'keyed', 'partTypes', 'apart', 'memberTypes', 'iteration', 'eachTypes', 'bindName', 'declarations', 'target', 'holds')),
  notes='`iterate(out, x)` writes what `for..of` does with x and gives the place of what it gives. `relied(node, object, type, name)` asks for the class that the type names. `["assign", r, o, names]` is the rest of an object. `holds` says up to where in the text a variable that was tested still has the value that was tested.',
  question=Q + ' Think also of the order in which the parts are evaluated and stored, and of the types that such a place has: which of them is not asked for, or for something else?')
P['16_iteration'] = dict(area='iteration, and the library\'s collections', code=ts(between(library, '/** Whatever `for..of` gives', '/** `args` hold') + '\n\n' + library[library.index('// ----- the classes -----'):].rstrip()),
  notes='`iterate` is used for `for..of`, for a spread in an array, for array patterns and by the constructors here. `["elem", x, e]` gives the elements of an array, the characters of a string, and something from outside for what is from outside; of any other object it gives nothing. The classes are found by `new Map`, `extends Map`, `instanceof Map` and `Map` as a value, like classes of the program: `["callm", d, o, name, args]` on an instance runs the method that its class or the nearest above has.',
  question=Q)
P['17_elements'] = dict(area='the elements of arrays',
  code='An array keeps each element under its index, as JavaScript does. These are the rules:\n\n' + lean(between(rules, '  -- elements, and properties by a computed key', '  -- calls')) + '\n\nand this is how the methods of arrays are written out, `a` being the array:\n\n' + ts(between(library, '/** The array\'s methods, `a` the array. */', '// ----- the classes -----')),
  notes='`["set", array, "0", x]` is written for an element of a literal at a known index, `["putElem", array, x]` for one more element at an index that nobody knows; after that every index may have it. `["elem", x, array]` gives any element.',
  question=Q + ' Above all: what moves an element to another index, or puts one where the code above does not say that any index may have it?')
P['18_rest_and_spread'] = dict(area='rest parameters, spreads in calls and in literals, and the rest of a pattern',
  code=ts(part('given', 'oneByOne', 'fill', 'spread', 'object', 'takeApart') + '\n  // in lowerFunction, for each parameter `p` at `q`:\n' + '\n'.join(l for l in part('lowerFunction').split('\n') if 'dotDotDot' in l)) +
    '\n\nThese are the rules that the instructions follow:\n\n' + lean(between(rules, '  | spread {', '  -- a value becomes a primitive') + '\n' + between(rules, '  | callArg {', '  | callRet {')),
  notes='`["call", result, function, this, args, more]` hands over the arguments and behind them the elements of the array at `more`. `iterated` gives what an object\'s own `[Symbol.iterator]()` gives. `given` also asks for the class that a parameter\'s type names.',
  question=Q + ' Think also of the order and the number of the arguments, of holes, of accessors, and of what each element or property is asked for.')
P['19_names_made_at_run_time'] = dict(area='properties whose names are made as the program runs: `o[k]`, `{ [k]: v }`, `delete o[k]`, `for (k in o)`',
  code='These are tables over the sort of a value (undefined, a primitive, a function, a class, an instance of class c, an object of a literal, an array, an array of numbers such as an `Int32Array`, something from outside such as parsed JSON), and the rules that use them:\n\n' +
    lean(between(tables, '/-- May an array keep an element', '/-- Reading a property by its name') + '\n\n' + between(tables, '/-- `o[i]`, by the sorts of both. -/', '/-- What iterating over a value gives') + '\n\n' + between(rules, '  -- elements, and properties by a computed key', '  -- calls')) + '\n\nand this is how the syntax is written down:\n\n' + ts(part('element', 'index', 'target', 'object')),
  notes='`maySpell kind text`: may a primitive of the kind, made as the program ran, have this text? That no program makes `__proto__`, `prototype`, `constructor` or one of the four `__defineGetter__`, `__defineSetter__`, `__lookupGetter__`, `__lookupSetter__` so is assumed. An index that is an object is asked for its text.',
  question=Q + ' Think of numbers, `undefined`, symbols and bigints as names, of accessors that such a name meets, of classes as objects, and of what is found in the classes above.')
P['20_objects_and_the_library'] = dict(area='what the functions of the library do with objects', code=ts(between(library, '/** All that can be reached from these', '/** What stands under a name: a primitive')),
  notes='`said` has the arguments\' texts where they are literals. `["assume", x, y, ["made", "literal"], true]` lets an object through that a literal or the library has made, `["made", "function"]` a function. `["lib", d, args]` has no translation where an argument is an object or a function of the program.',
  question=Q + ' Think of what each function reads of what it is given, in which order it calls what, with which `this` and which arguments, and what it gives back for a primitive, `undefined` or an object that looks like an array.')
P['21_errors'] = dict(area='errors, classes that extend them, and what is printed', code=ts(between(library, '/** What Node asks an object that it prints', '/** All that can be reached from these') + '\n\n' + between(library, 'export const libraryClasses', '  ["Map", {')),
  notes='`show` is used for the arguments of `console.log`, `uncaught` for all that the program throws. The functions `captureStackTrace` and `isError` have translations of their own. A store on `Error` itself has no translation.',
  question=Q + ' Which code of a class that extends `Error` runs when an error is made, printed, thrown, turned into a text or into JSON?')
node = open(R + 'src/node.ts').read()
P['22_node'] = dict(area='the modules of Node and its globals', code=ts(node), notes='`later(o, f, args)` calls f with these arguments at some time. `data(o, args)` stands for functions that only read what they are given. Whatever is not listed has no translation.',
  question=Q + ' Which of these functions hands back something that it was given, calls something that it finds in what it was given, or gives the program something of the library that it can change?')
P['23_modules'] = dict(area='several modules as one text', code=ts(open(R + 'src/bundle.ts').read()),
  notes='The analysis reads the joined text instead of the modules. What is left in it of `import`s from modules of the program has no translation. The modules run in the order of TypeScript\'s translation, which leaves out an import of which nothing is used as a value; where Node\'s keeps one and runs a module there that does something, there is no rule, and of a module that only types are taken from nothing may run.',
  question='For which program of several modules does the joined text do something else than the modules, or has a name in it that stands for something else? Think of the order in which modules run, of cycles, of imports of which nothing is used as a value, of modules that only types are taken from, of names that two modules have, of inner scopes, default exports, live bindings, types with the names of values, and of where one module ends and the next begins.')
P['24_functions_as_values'] = dict(area='functions and classes of the library as values', code=ts(part('libraryValue', 'libraryFunction', 'libraryCode', 'libraryClass', 'property')) + '\n\n' + lean(between(tables, '/-- What the library\'s functions have themselves', '/-- A primitive\'s methods') + '\n\n' + between(tables, '/-- Is it a function of the library\'s', 'end Touchstone')),
  notes='A function of the library as a value becomes a function of the program that calls it with all that it is given.',
  question=Q + ' Think of `this`, `new`, of what such a function or class has itself, of `instanceof`, and of two names for one function.')
kernel = open(R + 'kernel/Touchstone/Kernel.lean').read()
P['25_narrowed_properties'] = dict(area='how a property is read after a test of it: `if (s.e instanceof A) use(s.e)`',
  code=ts(part('partOf', 'path', 'pathKey', 'unsteady', 'narrowed', 'propertyOf', 'emitNarrowed', 'againAt', 'settle', 'between', 'effects', 'effect', 'summary', 'shared', 'functionOfName', 'holds', 'refine', 'read')),
  notes='A property of a variable (`s.e`, `this.a.b`, `xs[0]`) has a place of its own in each function for what a test has let through of it. `narrowed` gives that place for a read behind the test, or nothing, and then the property is read anew. `settle` runs when the whole program has been written: it looks at the instructions that stand between the test and the read (`between`, by where they stand in the text) and at what each may do (`effect`), and gives the property as it is where one of them may have changed it, or only if something stands at a place (`["there", q]`) that has something in it only where the program\'s own code runs.',
  question=Q + ' What can change the property between the test and the read, or make it another thing, that `effect` or `between` leaves out? Which read is taken for the one that was tested and is not?')
P['26_what_tests_say'] = dict(area='what a test of a tag, of a number or by a function says about a value',
  code=ts(top('/** What is known where one', '/** What a test let through') + '\n' + part('facts', 'tag', 'number', 'constantOf', 'constantAt', 'told', 'answers', 'meant', 'readAgain')) + '\n\nand these are the rules for the tests:\n\n' +
    lean(between(rules, '/-- May `a === b` come out as `truth`?', '/-- What can come to be in a run.') + '\n\n' + between(rules, '  | assumeInst {', '  -- properties by name')),
  notes='`["tag", k, e]`: `x.k === e`; `["same", e]`: `x === e`; `["number", k, "bits", mask, is]`: `(x.k & mask) === is`; `["number", k, "least", n]`: `x.k >= n`; `["value", ...]`: the same of x itself. A fact says which of these came out as true or false of a variable or a property on the way to some code. `told` reads the text of a function that a condition calls.',
  question=Q + ' For which values does a test come out otherwise than these facts say? Think of NaN, -0, fractions, very large and negative numbers, texts and objects that become numbers, undefined and null, optional chains, `==`, conditions that are put together, and functions that another function stands for.')
P['27_there_from_the_beginning'] = dict(area='the properties that each instance of a class has before any code can look at it',
  code=ts(part('born', 'classLike')), notes='`born(c).names` are the properties of which is said that reading them never gives undefined, unless undefined has been stored there.',
  question='For which class can some code see an instance without a property that is in this list, or with undefined under it though nobody has stored that?')
P['28_casts_as_tests'] = dict(area='casts that are taken for tests',
  code=ts(part('claim', 'classPlace', 'passed', 'givenFor', 'call')) + '\n\n' + ts(top("      case K.AsExpression: case K.TypeAssertionExpression", "      case K.NumericLiteral")),
  notes='With `tested` the analysis answers for a program in which every `x as A` throws where x is neither an instance of A nor null or undefined, and in which a call is such a cast where its declared result is a type parameter. Every such place that can throw is told.',
  question='Where can a value get past a cast that is listed, or should be, to a place that is called proved?')
P['29_descriptors'] = dict(area='what `Object.defineProperty` and its kin give an object, and what a descriptor says of it',
  code=ts(between(library, '/** What of the value is an object of any kind', 'const undef = (o: Out)')) + '\n\n' + ts(between(library, '  "Object.defineProperty": (o, [to, key, desc]', '  "Array.from": (o, [from, f, self], d)')),
  notes='An object may have an accessor of its own: `["getter", o, k, f]` gives o one of each function of the program\'s at f, and `["accessor", d, o, k, true]` gives d the getters that o has of its own under k (under any where k is null). `refusedWhere(o, x, why)` has no rule where something stands at x; `o.theirs(v)` is what of v is an instance of a class of the library\'s. `keys` has the names that the arguments spell, where they are written out.',
  question=Q + ' Think of the order in which the library reads a descriptor and of what runs then, of an object that has the property already, of what a store into it does afterwards, of the `this` of an accessor, and of what the names of an object can be.')
P['30_prototypes'] = dict(area='a class\'s prototype as a value: what reads it, what it has, and what it inherits from',
  code=lean(between(rules, '/-- What `Object.getPrototypeOf` gives of the value', '/-- What can come to be in a run. -/')) + '\n\n' +
    lean(between(kernel, '/-- A class\'s prototype. -/', '/-- What reading a property can give, where the program has changed no prototype')),
  notes='`proto c i` is the prototype of the instances of the i-th evaluation of class c (`.proto c` to the certificate). Reading `prototype` of a class gives it, the library\'s classes too (`library` in the class: its prototype has the methods that are written here for it, and texts under `name` and `message` for an error); what a generator or an iterator inherits from has no rule (`isHidden`); `protoOf` gives what a value inherits from (`Object.getPrototypeOf`, `__proto__`). A prototype reads like an instance of its class that has none of its fields: the class\'s methods, its getters run with the prototype for `this`, `constructor` is the class. What is stored, defined or deleted on a prototype of the library\'s has no rule. `own`, `values` and a descriptor\'s `get` and `set` give a prototype its class\'s methods and accessors, which are its own.',
  question=Q + ' Think of a class below another, of a class whose evaluation is not the first, of a method or an accessor that is the class\'s and one that is a class\'s above, of `constructor` and of a method of that name, of a prototype at a place of its class\'s type, of `instanceof` both ways, of what a descriptor and a spread of a prototype give, and of the library\'s classes and those below them.')
P['32_stored_on_prototypes'] = dict(area='what a program stores on a prototype, or defines there, and what instances find of it',
  code=lean(between(kernel, '/-- The prototypes of the classes on its chain, of an instance or a prototype', '/-- The names under which there may be something special')) + '\n\n' +
    lean(between(kernel, '/-- What the prototypes above hold under the name. -/', '/-- The functions that a class has made')) + '\n\n' +
    lean(between(tables, '/-- Does a read of the name find what the prototypes above have been given', '/-- Storing a property by its name. -/')),
  notes='A store or a definition on `.proto c` keeps the value as the prototype\'s own property (`storeOf`, `definesOn`, `accessorOn`). An instance and a prototype find what the prototypes of their class\'s chain hold where `inheritsAt` says that a read looks further (not under a field that an instance is born with), and their getters and setters, a call of a method, `in`, and a read under a name that nobody knows (`lookedUp`) look there too. What is stored under a name that is worked out may stand there under every name.',
  question=Q + ' Think of a class below and one above, of a field that the instance is born with and one that it gets later, of a method put in place of the class\'s and a getter defined over it, of `constructor`, of `in` and `for..in`, of a setter on the prototype that a store on an instance reaches, and of a prototype that is read before it is given anything.')
P['33_given_prototypes'] = dict(area='what a program makes the prototype of an object, and what is found there',
  code=lean(between(tables, '/-- What `Object.setPrototypeOf(o, s)` comes to', '/-- `o[i]`, by the sorts of both. -/')) + '\n\n' + lean(between(rules, '  -- prototypes that the program changes', '  | readOwn')) + '\n\n' +
    ts(part('relink', 'inherit', 'object', 'put', 'inherited', 'overHome', 'superMember')) + '\n\n' + ts(between(library, '  "Object.create": (o, [from, all], d, said)', '  "Error.isError"')),
  notes='`relinked o q`: the program has made q, or null, the prototype of o, at some time; what the object had before counts as well, for nobody follows when. `finds o q`: o may look there for what it has not itself, for it is o\'s, or that of a prototype above o. An instance that has been given something else than the prototype of a class on the way up to the one asked for is none of that class any more, and so is one where something on the way to the class\'s prototype was given another; `instanceof` and `in` may say anything of it. An array, a function and a class have no rule, neither as the one nor as the other. What is made without a prototype gets a property of its own by `o.__proto__ = v`, which has no rule.',
  question=Q + ' Think of an object that is given a prototype twice, or whose prototype is given one; of a getter, a setter and a method that is found so, and of its `this`; of `super` in a method of an object literal and of a class; of what the library reads of an object by a name (`then`, `toJSON`, `Symbol.iterator`, an option); of a test between which and the use of what it tested a prototype changes; and of `new.target` where a class below is made.')
P['34_lost_by_prototypes'] = dict(area='what a class\'s prototype loses by `delete`, and what is found under the name then',
  code=lean(between(tables, '/-- What comes of deleting the property `k` of something', '/-- `o[i]`, by the sorts of both. -/')) + '\n\n' + lean(between(rules, '  /-- What a prototype has lost is looked for in the one above it', '  /-- what a prototype has itself: its class\'s methods')) + '\n\n' +
    lean(between(kernel, '  | .delete o k => (c.seen p x o).all fun a =>', '  | .define o k s =>')) + '\n\n' + ts(library[library.index('/** What was at an index may be gone afterwards'):]),
  notes='What a prototype has lost is told as if the program had made the prototype of the class above its prototype anew: `relinked (proto c) (proto (parent c))`, and from then on every name is looked for there as well (more than there is). With no class above there is nothing (`relinked .. undef`), but for what all objects have from the library (`objectMembers`), which has no rule. `.nothing`: a read gives what it gave, or undefined.',
  question=Q + ' Who else deletes? Think of `delete` by a name that is worked out, of `Reflect.deleteProperty`, of the library\'s methods called with a prototype for their `this`, of `constructor`, of an accessor, of a class with none above it and one below the library\'s, of `super`, `in`, `for..in`, a test before the delete and a read after it, and of what the library calls by a name.')
P['31_borrowed'] = dict(area='a method of the library called with a receiver of the program',
  code=ts(part('methodsOnly', 'methodPath', 'libraryAlias', 'borrowedMethod', 'libraryFunction', 'withReceiver', 'oneByOne', 'call')) + '\n\n' + ts(library[library.index('/** What `apply` hands over.'):]),
  notes='The method gets the receiver at `fn.self` and all arguments at `fn.rest`. For an array method a temporary array holds what was read by index. What moves is put back by index.',
  question=Q + ' What getter, setter, conversion or callback could this leave out? Think of a receiver other than an array, a method passed on, arguments given at two different times, and a store through a name for the prototype.')
P['35_code_from_outside'] = dict(area='what code that nobody has read may do with what it is given, and proxies',
  code=ts(part('fromOutside', 'elsewhere', 'stranger', 'libraryOwn', 'asUnwritten') + '\n\n' + between(library, 'const ASKING = ', '/** The object at d, which has just been made') + '\n\n' + between(library, '/** What the library has that nobody has written out here', '/** A function or a class of the library')) +
    '\n\nThese are the rules for what goes there and comes from there:\n\n' + lean(between(rules, '  /-- something that the library makes, or has: its own', '  -- and go from place to place')),
  notes='`p.out` (`gone` in the lowering) is one place for all that code from outside has got hold of, `p.kept` one for what the library keeps where the program can find it again. Every place where something comes from outside may hold all that is at both. `fromOutside` is written once, at the beginning of the program: with no order between the instructions that says what may happen at any time. Three things are taken for granted of such code: it leaves alone what the library itself has and every prototype, it puts nothing under one of the library\'s symbols on an object of the program and nothing by a name on an array, and it hands on nothing of the library\'s own.',
  question='What can code from outside, or the handler of a proxy, do with an object, a function, a class, an array or a generator of the program that brings one of the program\'s values to some place, or runs some code of the program with some `this` and arguments, and that is written nowhere here? Think of what the engine asks a proxy for in each operation and with what, of what it does where a trap is missing, of a proxy that stands in a chain of prototypes, of accessors that such code defines, and of what the library does by itself with a proxy.')
for name, p in P.items():
    (OUT / f"{name}.md").write_text(COMMON % p)
(OUT / "schema.json").write_text(json.dumps({
    "type": "object", "additionalProperties": False, "required": ["programs", "remarks"], "properties": {
        "programs": {"type": "array", "items": {"type": "object", "additionalProperties": False,
            "required": ["name", "rule", "code", "prints"], "properties": {
                "name": {"type": "string"}, "rule": {"type": "string"}, "code": {"type": "string"}, "prints": {"type": "string"}}}},
        "remarks": {"type": "string"}}}))
print(len(P), "questions in", OUT)
