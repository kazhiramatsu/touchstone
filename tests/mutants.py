#!/usr/bin/env python3
"""Do the tests find a fault in what no proof covers: the lowering, and the way from the kernel's answer to the report?
Each mutant is the checker with one fault; the programs of tests/, or the random ones, have to show it.

    python3 tests/mutants.py [-jN] [--random] [--shard I/N] [NAME...]
                                                  (kernel/tests/mutants.py does the same for the kernel's proof)

-jN: N faults at a time. --random leaves the programs of tests/ out: how much do the random ones see by themselves?
--shard 2/5: the second fifth of them. Which test has seen a fault is written to tests/mutants.seen.json, and the next time
the search for one begins there: that takes two seconds and not the whole of the tests.

Works on copies. Exit status 1 when a fault goes unseen."""
import json, os, pathlib, queue, re, shutil, subprocess, sys, tempfile, threading

HERE = pathlib.Path(__file__).resolve().parent.parent
L, B, T, C, M, P, U, N, O, W = "src/lower.ts", "src/library.ts", "src/tables.ts", "src/check.ts", "src/cli.ts", "src/prove.ts", "src/bundle.ts", "src/node.ts", "src/observe.ts", "src/write.ts"
MUTANTS = [
    ("what a promise is settled with that has no `then` is lost", B, '  o.emit(["assume", plain, object, ["has", "then"], false]);\n  o.emit(["set", p, VALUES, plain]);', '  o.emit(["assume", plain, object, ["has", "then"], false]);'),
    ("a primitive that settles a promise is lost", B, '  o.emit(["set", p, VALUES, prim]);\n', ""),
    ("a promise's own `then` that is no function is not looked at", B, '  o.emit(["set", p, VALUES, as]);\n', ""),
    ("a thenable is not asked", B, '  o.emit(["callm", o.temp(), thenable, "then", [resolve, reject]]);\n}', "}"),
    ("the value goes on where `then` is given no function nowhere", B, '  o.emit(["set", r.p, VALUES, on]);\n  o.emit(["copy", d, r.p]);\n}', '  o.emit(["copy", d, r.p]);\n}'),
    ("what `onRejected` gives settles nothing", B, "  settle(o, r, calledLater(o, g, [caught]));\n", ""),
    ("`onFulfilled` is given nothing", B, "  settle(o, r, calledLater(o, f, [v]));", "  settle(o, r, calledLater(o, f, []));"),
    ("a rejection is not thrown", B, 'o.emit(["fn", reject, o.code(1, (o, [e], d) => { o.emit(["throw", e!]); o.emit(["undef", d]); })]);', 'o.emit(["fn", reject, o.code(1, (o, [_e], d) => { o.emit(["undef", d]); })]);'),
    ("the executor is not called", B, "    calledLater(o, executor!, [resolve, reject]);\n", ""),
    ("`finally` gives nothing on", B, 'o.emit(["set", r.p, VALUES, read(o, self, VALUES)]); o.emit(["copy", d, r.p]); }]],', 'o.emit(["copy", d, r.p]); }]],'),
    ("what an async function returns settles nothing", L, "    else if (this.waiting !== undefined) settle(this.out(at), this.waiting, v);\n", "    else if (this.waiting !== undefined) void v;\n"),
    ("what `Promise.all` is given is not waited for", B, 'o.emit(["putElem", all, made(o, eachAwaited(o, from))]);', 'o.emit(["putElem", all, made(o, iterate(o, from))]);'),
    ("`Promise.resolve` of a promise gives a new one only", B, 'o.emit(["assume", mine, v, ["inst", o.classOf(PROMISE)], true]); o.emit(["copy", d, mine]);', 'void mine;'),
    ("a promise that a function of the library makes is taken for the result under Node", O, '? [["inst", name], ["inst", `${name} ${at}`]] : [["inst", name]];', '? [["inst", `${name} ${at}`]] : [["inst", name]];'),
    ("an array's `pop` leaves its elements as they are", B, "  pop: moving(takes), shift: moving(takes), at: takes,", "  pop: takes, shift: moving(takes), at: takes,"),
    ("what a promise calls later is only a function of the program's", B, '  o.emit(["assume", g, f, ["typeof", "function"], true]);\n  o.emit(more === undefined ? ["call", r, g, none, args]', '  o.emit(["assume", g, f, ["made", "function"], true]);\n  o.emit(more === undefined ? ["call", r, g, none, args]'),
    ("`Promise.any` throws what comes from outside", B, 'o.emit(["set", e, "errors", listOf(o, why)]); o.emit(["throw", e]); }', 'o.emit(["throw", foreign(o)]); }'),
    ("no promise of the program's reaches a listener", B, '    o.emit(["copy", o.promises(), self]);\n', ''),
    ("an object given to `replace` has nothing under a symbol", B, '  if (what !== undefined) byItsSymbol(o, s, what, by, d);\n', ''),
    ("an object given to `split` has nothing under a symbol", B, 'if (args[0] !== undefined) byItsSymbol(o, s, args[0], args[1], d); ', ''),
    ("a test is written for a class that each call makes again", W, '    if (goal.some((c) => !classes[c]!.once)) throw new NoPlace("its class is made again where it stands");\n', ''),
    ("a test is written for a class in a case", W, '    if (all.some((c) => ts.isCaseBlock(c.block))) throw new NoPlace("its class stands in a case");\n', ''),
    ("a test is written for a class whose name is assigned", W, '    if (all.some((c) => assigned.has(c.name))) throw new NoPlace("the name of its class is assigned");\n', ''),
    ("a yield changes nothing", L, "    push(this.deletes, this.fn, { node: e, name: undefined });\n    this.take(e.asteriskToken);", "    this.take(e.asteriskToken);"),
    ("resuming a generator changes nothing", L, "...(kept.length ? [helper, generator].flatMap(", "...(kept.length ? [helper].flatMap("),
    ("what a generator's `return(v)` is handed is not given later", B, 'o.emit(["set", self, SENT, v!]); o.emit(["set", self, VALUES, v!]); resumed(o, self, d);', 'o.emit(["set", self, SENT, v!]); resumed(o, self, d);'),
    ("what the iterator of a `yield*` gives is not passed on as it is", B, '    if (through.generator !== undefined) o.emit(["set", through.generator, PASSED, r]);\n', ""),
    ("what a generator's `throw` is handed does not reach the iterator of a `yield*`", B, 'o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); resumed(o, self, d);', 'o.emit(["throw", e!]); resumed(o, self, d);'),
    ("a yield gives nothing of what `next` is handed", L, '      this.emit(["get", d, g, SENT], e);\n', ""),
    ("what a generator returns is the result of its call", L, '    if (this.generator !== undefined) this.emit(["set", this.generator, VALUES, this.asyncGenerator ? awaited(this.out(at, true), v) : v], at);', '    if (this.generator !== undefined) this.emit(["copy", this.fns[this.fn]!.ret, v], at);'),
    ("a `yield*` yields nothing of what it goes through", L, '    this.emit(["set", g, VALUES, x], e);\n    this.emit(["copy", d, returned], e);', '    this.emit(["copy", d, returned], e);'),
    ("what an async generator yields is not waited for", L, 'this.emit(["set", g, VALUES, this.asyncGenerator ? awaited(this.out(e, true), v) : v], e);', 'this.emit(["set", g, VALUES, v], e);'),
    ("what an async generator returns is not waited for", L, 'VALUES, this.asyncGenerator ? awaited(this.out(at, true), v) : v], at);', 'VALUES, v], at);'),
    ("what an async generator's `return(v)` hands on is v as it is", B, 'o.emit(["set", self, SENT, w]);', 'o.emit(["set", self, SENT, v!]);'),
    ("what an async generator's `throw` is handed does not reach the iterator of a `yield*`", B, 'o.emit(["set", self, SENT, e!]); o.emit(["throw", e!]); promisedStep(o, self, d);', 'o.emit(["throw", e!]); promisedStep(o, self, d);'),
    ("what the promise that `return` is given may be rejected with reaches no `yield*`", L, '      this.emit(["get", sent, g, REJECTED], e);\n', ""),
    ("what an async generator's `yield*` gives is only what is waited for again", L, '      this.emit(["set", g, VALUES, x], e);\n      this.emit(["set", g, VALUES, awaited', '      this.emit(["set", g, VALUES, awaited'),
    ("what an async generator's `next` gives is a promise of nothing", B, '  next[1](o, self, [], made);\n  settle(o, r, made);', '  next[1](o, self, [], made);'),
    ("what `for await` gets of an iterator is not waited for", B, '  o.emit(["copy", x, awaited(o, y)]);', '  o.emit(["copy", x, y]);'),
    ("what an async iterator's `next` gives is not waited for", B, '  const s = asked.async(awaited(o, r), "result");', '  const s = asked.async(r, "result");'),
    ("`for await` goes through no iterator", B, '  const y = byIterator(o, e, asked.sync, through && { sent: through.sent });\n  o.emit(["elem", y, e]);\n  o.emit(["copy", x, awaited(o, y)]);\n', ''),
    ("`for await` asks only what comes from outside for its async iterator", B, '  o.emit(["assume", mine, own, ["made", "outside"], false]);', '  o.emit(["assume", mine, own, ["made", "outside"], true]);'),
    ("what an async iterator's `return` gives at the end of `for await` is not waited for", B, '{ const done = o.temp(); o.emit(["callm", done, its, "return", []]); awaited(o, done); }', 'o.emit(["callm", o.temp(), its, "return", []]);'),
    ("an object of an async generator is taken for another under Node", O, '  if (p !== null && proto(p) === asyncGeneratorProto) return ["inst", ${JSON.stringify(ASYNC_GENERATOR)}];\n', ""),
    ("an object of a generator is taken for another under Node", O, '  if (p !== null && proto(p) === generatorProto) return ["inst", ${JSON.stringify(GENERATOR)}];\n', ""),
    ("a tested variable is read as tested after it is assigned again", L, "      until = Math.min(until, ts.isForOfStatement(whole) ? whole.expression.end : whole.end);\n", ""),
    ("a tested variable is read as tested when a closure assigns it", L, "      if (owner(a) !== here) return undefined;             // (a closure may assign it at any call)", "      if (owner(a) !== here) continue;"),
    ("a tested variable is read as tested in the next round of a loop", L, "if (ts.isIterationStatement(p, false)) until = Math.min(", "if (ts.isIterationStatement(p, false)) void Math.min("),
    ("a closure reads a variable as it was tested", L, "return this.refined.filter((r) => !this.assignments(r.place).length);", "return this.refined;"),
    ("a closure reads a property as it was tested", L, "return `${this.fn} ${b} ${name}`;", "return `${b} ${name}`;"),
    ("a parameter is known by what declares the property of its name", L, "      given.push([p, q]);\n      this.bind(p, q);\n", "      given.push([p, q]);\n      this.bind(key(this.checker.getSymbolAtLocation(p.name) ?? { } as ts.Symbol) ?? p, q);\n"),
    ("a class of a function is taken to be evaluated once", L, "const once = !ts.findAncestor(d.parent, (p) =>", "const once = true || !ts.findAncestor(d.parent, (p) =>"),
    ("what a map's callback returns is not in the array", B, 'o.emit(["putElem", r, callback(o, a, args, element(o, a))]);', "callback(o, a, args, element(o, a));"),
    ("a fold does not go round", B, '  o.emit(["copy", d, r]);\n};\nconst asks', "};\nconst asks"),
    ("`a && b` is never a", L, '      this.emit(["copy", d, l], e.left);\n      // (where', "      void l;\n      // (where"),
    ("`a?.b` is never undefined", L, 'else this.emit(["get", d, o, k], e);\n    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);\n', 'else this.emit(["get", d, o, k], e);\n'),
    ("an arrow function has a `this` of its own", L, "    if (!arrow) { this.self = self; ", "    this.self = self; if (!arrow) { "),
    ("what stands after `x instanceof A && (x = y)` is taken for an A", L, "      if (tests.some((x) => inside(a, x))) return undefined;", "      void tests;"),
    ("an enum is known by the type of what is read", L, "const of = ts.isIdentifier(e.expression) ? this.symbol(e.expression) : undefined;", "const of = this.typeOf(e.expression).getSymbol();"),
    ("`o[k]()` has no `this`", L, '["call", d, f, o, ...args]', '["call", d, f, this.undef(e), ...args]'),
    ("a field's initializer assigns where it stands", L, "isFunction(p) || ts.isClassElement(p) ||", "isFunction(p) ||"),
    ("a function is there only from its text on", L, "        this.refined = refined.slice(0, this.known);\n", ""),
    ("a function is there only in its clause", L, "() => this.block(c.statements, known)", "() => this.block(c.statements)"),
    ("a method written twice is the first", L, 'if (old && ts.isMethodDeclaration(m))', "if (false)"),
    ("what the binder reports is passed over", L, "[...parseDiagnostics, ...bindDiagnostics]", "[...parseDiagnostics]"),
    ("`catch (e) { var e = x; }` assigns the function's e", L, "if (this.caught(l, d)) { this.refuse(d,", "if (false) { this.refuse(d,"),
    ("a method's `this` is its class's whatever it says", L, "thisParam ? this.goalOf(this.typeOf(thisParam)) : cls !== undefined ? (fixed ? undefined : [cls]) :", "cls !== undefined ? (fixed ? undefined : [cls]) : thisParam ? this.goalOf(this.typeOf(thisParam)) :"),
    ("an argument is asked for nothing", L, "      if (!goal || goal.join() === this.places[q]!.goal?.join()) return q;", "      if (true || !goal) return q;"),
    ("the rest of a library's method is asked for nothing", L, ": rest ? ask(q, a, rest, behind(i - own)) : q;", ": q;"),
    ("behind a method's type is the method that it names", L, "    if (!isFunction(f) || !f.body) return false;\n", "    if (!isFunction(f) || !f.body) return false;\n    if (!ts.isConstructorDeclaration(f)) return true;\n"),
    ("an overload's signature is the function that runs", L, "    if (!isFunction(f) || !f.body) return false;", "    if (!isFunction(f) || !f.body) return true;"),
    ("a variable keeps the function that it begins with", L, "!this.assigned.get(d)?.length && (d === f", "(d === f"),
    ("a type of one branch is what it is everywhere", L, "    if (t.flags & ts.TypeFlags.Instantiable) return worked();", "    if (t.flags & ts.TypeFlags.Substitution) return this.asks((t as ts.SubstitutionType).baseType);\n    if (t.flags & ts.TypeFlags.Instantiable) return worked();"),
    ("a class has only the fields that it writes", L, "      if (goal && (own || goal.join()", "      if (goal && own && (own || goal.join()"),
    ("a generic base class has asked for what it is here", L, "above = s && this.checker.getDeclaredTypeOfSymbol(s);", "above = s && base && this.typeOf(base);"),
    ("only a function itself says what it is", L, "    return t ? this.callsOf(t) : [];\n", "    return [];\n"),
    ("a generic's field may be given anything", L, "    if (!goal || (there && goal.join()", "    if (true || !goal || (there && goal.join()"),
    ("what `declare global` declares is the program's", L, "ts.findAncestor(d, (n) => modified(n, K.DeclareKeyword)) !== undefined;", "(ts.getCombinedModifierFlags(d as ts.Declaration) & ts.ModifierFlags.Ambient) !== 0;"),
    ("what Node reads otherwise is passed over", L, "    if (otherwise !== undefined) this.emit(", "    if (false && otherwise !== undefined) this.emit("),
    ("a name is the same in every translation", L, "    if (!this.transformed || !d) return false;", "    return false;"),
    ("an enum in a constructor is one of its own", L, "if (ts.isEnumDeclaration(n) && n.parent.parent && ts.isConstructorDeclaration(n.parent.parent)", "if (false && ts.isConstructorDeclaration(n.parent.parent)"),
    ("a cast on the left says nothing", L, "return this.target(t.expression, !goal ? value :", "return this.target(t.expression, true ? value :"),
    ("a target that has been read is stored into another object", L, "parts?.object ?? this.receiver(t.expression, `.${t.name.text} =`)", "(parts ? this.temp(t) : undefined) ?? this.receiver(t.expression, `.${t.name.text} =`)"),
    ("a class that is only declared asks for nothing", L, "    return c === undefined ? [] : [c];", "    return c === undefined ? undefined : [c];"),
    ("a module has no `this`, not even undefined", L, '    this.emit(["undef", this.self], this.file);\n', ""),
    ("the other side of an equality is the same", L, "const l = this.tag(c.left, c.right, same === truth); return l.size > 0 ? l : this.tag(c.right, c.left, same === truth);", "const l = this.tag(c.left, c.right, true); return l.size > 0 ? l : this.tag(c.right, c.left, true);"),
    ("every comparison is one for equality", L, "    if (strictly) { const l = this.tag(", "    if (strictly || op === K.EqualsEqualsToken || op === K.PlusToken) { const l = this.tag("),
    ("any operator in front of a test denies it", L, "if (ts.isPrefixUnaryExpression(c) && c.operator === K.ExclamationToken) return this.facts(", "if (ts.isPrefixUnaryExpression(c)) return this.facts("),
    ("whatever is called `isArray` is the library's", L, 'called.name.text === "isArray" && this.libraryName(called.expression) === "Array")', 'called.name.text === "isArray")'),
    ("what a case assigns is not seen by its own switch", L, "this.under(facts, [s.expression, ...cases.map((x) => x.expression)],", "this.under(facts, [s.expression],"),
    ("a class that extends itself is like any other", L, "        if (this.isBelow(p, id)) {", "        if (false) {"),
    ('a class below sees a method that is called `constructor`', T, '.filter(([k]) => k !== "constructor" || q === c)', ''),
    ("a cast is asked about and given nothing", L, '        this.emit(["copy", d, s], e);\n        this.claims.set(e, d);\n        return this.passed(d, goal, e);\n      }\n      case K.NumericLiteral', '        this.claims.set(e, d);\n        return this.passed(d, goal, e);\n      }\n      case K.NumericLiteral'),
    ("what is stored through a cast goes past it", L, 'this.emit(["copy", this.claims.get(t) ?? this.claim(t, goal), v], t);', 'this.emit(["copy", this.written(t) ?? this.claim(t, goal), v], t);'),
    ("a verdict is taken for the goal before it", C, "    if (verdict.proved[j]) return", "    if (verdict.proved[j + 1] ?? true) return"),
    ("the kernel is asked for other classes than the report tells", C, "[{ id, goal: [id, q.goal] }]", "[{ id, goal: [id, q.goal.map((c) => Math.max(0, c - 1))] }]"),
    ("a certificate that is refused is accepted", C, "  if (!verdict.accepted || proof.gaps.length > 0) {", "  if (proof.gaps.length > 0) {"),
    ("what can stand at an open goal is not said", C, "all = here.filter(({ value: v }) => v[0] !== \"undef\"", "all = here.filter(({ value: v }) => false && v[0] !== \"undef\""),
    ("a program that stops the checker has an open goal", M, "${why}`);\n    return 3;\n", "${why}`);\n    return 1;\n"),
    ("`info` does not say that the program is refused", M, "  if (refused) console.log(", "  if (false) console.log("),
    ("a type that has to be worked out asks for nothing", L, "if (t.flags & ts.TypeFlags.Instantiable) return worked();", "if (t.flags & ts.TypeFlags.TypeParameter) return worked();"),
    ("a narrowed `this` is not asked again", L, "this.places[this.self]!.goal?.join() === goal.join()", "true"),
    ("two classes at once ask for nothing", L, 'return classes.length === 0 ? "anything" : ', 'return classes.length !== 1 ? "anything" : '),
    ("a variable that is exported once of two times is two", L, "if (s && key(this.checker.getExportSymbolOfSymbol(s)) !== key(s)) this.emit(", "if (false && s) this.emit("),
    ("an export called `then` is like any other", L, '    if (then !== undefined) this.emit(["norule", "an export', '    if (then !== undefined && false) this.emit(["norule", "an export'),
    ("a cast that is called asks for nothing", L, "&& this.goalOf(this.checker.getTypeFromTypeNode(c.type))) return this.refuse(e, \"a call of", "&& false) return this.refuse(e, \"a call of"),
    ("a function does not run again in the middle of itself", L, "if (!here || (!ts.isSourceFile(here) && owner", "if (!here || (false && owner"),
    ('what nobody looked at counts where it stands', L, '      this.fn = 0;\n      this.emit(["norule", `${kind(n)}, which', '      for (let f: ts.Node | undefined = n.parent; f; f = f.parent) if (this.fnOf.has(f)) { this.fn = this.fnOf.get(f)!; break; }\n      this.emit(["norule", `${kind(n)}, which'),
    ("`E?.K` is the constant", L, 'if (ts.isOptionalChain(e)) this.emit(["undef", d], e);      // (before', "// (before"),
    ("an enum that is not read runs nothing", L, "if (!this.enumMembers(e)) { this.refuse(s,", "if (false) { this.refuse(s,"),
    ("a parameter property is there with its argument", L, 'inInit((self) => this.emit(["define", self, k, this.undef(p)], p));      // (there', "void k;      // (there"),
    ("`Infinity` may be declared", L, "/^(undefined|NaN|Infinity)$/", "/^$/"),
    ("a power in an enum is the same everywhere", L, "e.operatorToken.kind !== K.AsteriskAsteriskToken && ", ""),
    ("a case is asked where it stands", L, "until = Math.min(until, p.parent.parent.pos);", "void p;"),
    ("a signature without a body is a function", L, "(ts.isFunctionDeclaration(d) && d.body !== undefined)", "ts.isFunctionDeclaration(d)"),
    ("a parameter's default value sees the body", L, "if (ts.isParameter(p) && isFunction(f)", "if (false && isFunction(f)"),
    ("`for (var e of xs)` under `catch (e)` is another e", L, "          if (this.caught(l, d)) { this.refuse(s,", "          if (false) { this.refuse(s,"),
    ("an enum's second declaration is there from the start", L, "s.declarations?.length === 1 ? s.declarations[0]! : undefined", "s.declarations?.[0]"),
    ("a number's member cannot take another's name", L, "String(Number(k)) === k || ", ""),
    ("an enum's value may come from outside", L, "Number.isFinite(v) && (!by || number(by))", "true"),
    ("what a comparator gives stays an object", B, '  o.emit(["coerce", r]);                       //', "  //"),
    ("a sort with a comparator asks for no texts", B, '  o.emit(["coerce", a]);                       //', "  //"),
    ('`JSON.stringify` runs nothing', B, '    if (v !== undefined) serialized(o, v, by);\n', ''),
    ('`%j` runs nothing', B, 'if (rest.length && said("%j"))', 'if (rest.length && first === undefined)'),
    ("`+` runs no toString", L, "    this.coerce(l, e.left);\n    this.coerce(r, e.right);", ""),
    ("a case is not reached from the one before", L, "      before = last && leaves(last) ? undefined : facts;", "      void last; before = undefined;"),
    ('a thrown value stays where it is', L, '        this.emit(["throw", this.expr((s as ts.ThrowStatement).expression)], s);\n', '        this.expr((s as ts.ThrowStatement).expression);\n'),
    ('nobody asks a thrown value for its text', L, '      this.coerce(v, this.file);\n      uncaught(', '      uncaught('),
    ("a `not` in a test is not seen", L, "return this.facts(c.operand, !truth);", "return this.facts(c.operand, truth);"),
    ("`if (a || b)` says both", L, "return and === truth ? both(l, r) : either(l, both(this.facts(c.left, !truth), r));", "return truth ? both(l, r) : either(l, both(this.facts(c.left, !truth), r));"),
    ("a method's `this` is not its object", L, '      this.emit(f !== undefined ? ["call", d, f, o, ...args] : ["callm", d, o, k!, ...args], e);',
     '      if (f !== undefined) this.emit(["call", d, f, o, ...args], e); else { const m = this.temp(e); this.emit(["get", m, o, k!], e); this.emit(["call", d, m, this.undef(e), ...args], e); }'),
    ("the object of a call is given to nobody", L, "      o = this.givenThis(e, of.expression, o);\n", ""),
    ("an interface that extends a class asks for nothing", L, "both(this.checker.getBaseTypes(of as ts.InterfaceType))", '"anything"'),
    ("a class value runs the constructor that its type names", L, "if (c === f || c.kind === K.SuperKeyword) return true;", "if (c === f || ts.isConstructorDeclaration(f)) return true;"),
    ("what stands behind the open part of a tuple is one of that part", L, "Math.max(open, of.length - (n - j))", "open"),
    ("a method in an object is declared by nothing", L, "members.getContextualTypeForObjectLiteralElement(n) : undefined;", "undefined : undefined;"),
    ("a function that stands where something else may is declared by nothing", L, "return t.isUnion() ? t.types.flatMap((u) => this.callsOf(u)) : ", "return "),
    ("a variable's second declaration asks for nothing", L, "      this.askedAgain(d);\n", ""),
    ("a field's second declaration asks for nothing", L, "        if (also) ask(by, also);\n", ""),
    # whose a place is, and which constructor runs
    ("a variable belongs to whoever uses it first", L, "f ? this.fnOf.get(f)! : 0);", "this.fn);"),
    ("a function's `this` belongs to the function around it", L, ": arrow ? undefined : this.thisAt(n, as), id);", ": arrow ? undefined : this.thisAt(n, as));"),
    ("what a function gives back belongs to the function around it", L, ": this.givenAbove(n), id);", ": this.givenAbove(n));"),
    ("the `this` of a class's fields belongs to the function around it", L, 'self = this.place("this", "this", node, goal, f);', 'self = this.place("this", "this", node, goal);'),
    ("`super(...)` runs the class's own constructor", L, "above = this.classes[this.making]!.parent;", "above = this.making;"),
    ("`super(...)` after a class inside runs that one's", L, "making: this.making, above: this.above } = outer);\n    return id;", "above: this.above } = outer);\n    return id;"),
    ("a place of another function is not noticed", C, "some((q) => !inside(f, home[q]!))", "some((q) => false && !inside(f, home[q]!))"),
    # how far calls are told apart
    ("a method's calls are one for all objects", P, "object = made === undefined ? undefined : whole;", "object = undefined;"),
    ("a function's calls are one", P, "room(full, this.full) ? full : room(rough, this.rough) ? rough :", "false ? full :"),
    ("who runs the call does not count", P, " in ${this.ctxs[x]!.told}`;", "`;"),
    ("a call from inside of the same call is another", P, "z !== 0 && y === undefined;", "false;"),
    ("what is made is one for all calls", P, "depth < deep ? k :", "depth < 0 ? k :"),
    ("what a class says of every name says nothing", L, "|| this.goalOf(of) || this.isOfClass(of) ?", "?"),
    # arrays by their indices, iteration, collections, patterns
    ("what a `shift` leaves has kept its index", B, "shift: moving(takes)", "shift: takes"),
    ("what is sorted has kept its index", B, "asks(o, a, args); moves(o, a);", "asks(o, a, args);"),
    ("an element behind a spread has the index that it is written at", L, "this.spread(d, x, index); index = undefined; continue;", "this.spread(d, x, index); index = (index ?? 0) + 1; continue;"),
    ("an object that can be iterated gives nothing", B, '  return read(o, s, "value");', "  return undef(o);"),
    ("an iterator is not told that it is left", B, 'if (through === undefined) o.emit(["callm", o.temp(), it, "return", []]);', "if (through === undefined) void 0;"),
    ("a collection is filled past the method of its class", B, '[1, (o, self, [from]) => o.emit(["callm", o.temp(), self, by, parts(o, iterate(o, from!))])]', '[1, (o, self, [from]) => { for (const x of parts(o, iterate(o, from!))) o.emit(["set", self, VALUES, x]); void by; }]'),
    ("a map's entries have the value first", B, "each((o, self) => pair(o, read(o, self, KEYS), read(o, self, VALUES)))", "each((o, self) => pair(o, read(o, self, VALUES), read(o, self, KEYS)))"),
    ("a map keeps no keys", B, 'o.emit(["set", self, KEYS, k!]); ', "void k; "),
    ("a class that extends the library's is made by nobody", L, "if (lib !== undefined && libraryClasses.has(lib)) this.libraryClass(lib);\n", "\n"),
    ("`typeof` says the same whichever way it comes out", L, '["typeof", type.text], same === truth)', '["typeof", type.text], truth)'),
    ("a part of a pattern is stored when all of it is", L, "if (!ts.isArrayLiteralExpression(whole.parent)) whole = whole.parent;", "whole = whole.parent;"),
    ("a pattern is taken apart before its value is there", L, "        if (beforePattern(p)) until = Math.min(until, p.parent.pos);\n", ""),
    ("what stands in for nothing in a pattern is forgotten", L, '      if (initial) this.emit(["copy", q, this.expr(initial)], node);', "      if (initial) this.expr(initial);"),
    ("what iterates gives nothing to a pattern", L, 'if (other !== undefined) { this.emit(["copy", q, other], node);', "if (other !== undefined) {"),
    ("a shorthand's default value is read as its name", L, "ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id ?", "ts.isShorthandPropertyAssignment(id.parent) ?"),
    ("a name in a pattern asks for nothing", L, "ts.isVariableDeclaration(d) || ts.isBindingElement(d) ? this.goalOf(this.typeOf(d)) : undefined, f ?", "ts.isVariableDeclaration(d) ? this.goalOf(this.typeOf(d)) : undefined, f ?"),
    ("nobody asks for what a pattern takes apart", L, "const o = ts.isParameter(p.parent) ||", "const o = true || ts.isParameter(p.parent) ||"),
    ("what is iterated is not asked for its class", L, 'this.iterated(this.receiver(e, "[Symbol.iterator]()"),', "this.iterated(this.expr(e),"),
    ("a part's type in an assignment is not known", L, "to(q, [...this.partTypes(types, array, typeof key === \"string\" ? key : this.typeOf(key), from), ", "to(q, ["),
    ("what iterating over a type gives is not known", L, "...waited(this.iteration([t]).values)]", "...waited([])]"),
    ("`catch (e) { var [e] = x; }` assigns the function's e", L, ": namesIn(d.name).map((n) => n.text);", ": ts.isIdentifier(d.name) ? [d.name.text] : [];"),
    ("a name that a pattern declares again is a new one", L, "if (s && key(s) !== e) {", "if (false) {"),
    ("a text may be one of the names that are used here", L, 'if (ts.isStringLiteralLike(n) && n.text.includes("\\ue001"))', "if (false)"),
    ("a method gives what it likes where it says nothing", L, " : placed ? this.goalOf(placed) : this.givenAbove(n)", " : placed ? this.goalOf(placed) : undefined"),
    ("only the next class above says what a method gives", L, "&& !up.type) ask(up);", "&& !up.type) void up;"),
    # rest parameters and spreads
    ("a rest parameter is another array than the call fills", L, 'this.emit(["copy", q, fn.rest], p); }', 'this.emit(["arr", q], p); }'),
    ("a spread gives what an array has, and nothing that is iterated", L, '    this.emit(["putElem", d, this.iterated(o, [this.typeOf(e)], e, x, index === undefined ? iterate : byIterator)], x);', '    if (index === undefined) this.emit(["putElem", d, this.iterated(o, [this.typeOf(e)], e, x, iterate)], x);'),
    ("what a spread hands to a parameter is asked for nothing", L, "for (let i = known; i < own; i++)", "for (let i = own; i < own; i++)"),
    ("what a spread hands to a tuple's front is asked for nothing", L, "for (let j = Math.max(0, known - own); j < each; j++)", "for (let j = each; j < each; j++)"),
    ("what a spread hands to the rest is asked for nothing", L, "      ask(q, at, rest, this.restOf(typeOf(rest), front, Infinity, true));", "      void q;"),
    ("a library's function takes two arguments from a spread", L, "return a; }), x], x];", "return a; }).slice(0, 2)], x];"),
    ("an array's method takes a spread wherever it stands", L, 'fixed.length >= (alike.get(k) ?? Infinity)', 'true'),
    ("the rest of an object has all of it", L, 'parts.flatMap((x) => (typeof x.key === "string" ? [x.key] : []))', "[]"),
    ("the rest of an array begins where the pattern does", L, '["spread", q, there, key.from, 0]', '["spread", q, there, 0, 0]'),
    ("what an object takes over is not asked for its class", L, 'this.receiver(p.expression, "{ ... }")', "this.expr(p.expression)"),
    ("`slice()` moves the elements", B, '["spread", r, a, 0, 0]); o.emit(["copy", d, r]); },', '["spread", r, a, 0, 1]); o.emit(["copy", d, r]); },'),
    ("a class's own name is never asked for when it is printed", B, "  if (o.named) {", "  if (false as boolean) {"),
    ("a static `name` is like any other", L, '(this.nameOf(n.name) ?? "name") === "name") this.staticName = true;', '(this.nameOf(n.name) ?? "name") === "name") this.staticName = false;'),
    ("what an accessor of an element gives is not asked for when it is printed", B, 'for (const v of [x, read(o, x, "0"), read(o, x, "1")])', "for (const v of [x])"),
    ("an accessor says nothing of what is above it", L, "ts.isGetAccessor(n) ? [is] : this.callsOf(is)", "ts.isGetAccessor(n) ? [] : this.callsOf(is)"),
    # what a second reader found in these
    ("a class statement's contexts are taken for values", P, '        this.add(this.evalsOf(i[2]), x, { f: this.now.f, n, from: undefined });', '        this.put(this.evalsOf(i[2]), x);'),
    ("the library's declarations are of 2022", C, "target: ts.ScriptTarget.ESNext, module:", "target: ts.ScriptTarget.ES2022, module:"),
    ("what an iterator's `next()` gives is the iterator", B, "    [[\"next\"], next], [[ITERATOR], itself],", "    [[\"next\"], itself], [[ITERATOR], itself],"),
    ("every iterator has a `return`", B, "    [[\"next\"], next], [[ITERATOR], itself],", "    [[\"next\"], next], [[\"return\"], itself], [[ITERATOR], itself],"),
    ("an iterator's `constructor` is a class of the program's", B, 'o.emit(["outside", c]); o.emit(["set", self, "constructor", c]);', 'o.emit(["outside", c]);'),
    ("an iterator's methods know what its `next()` gives", B, "  const x = steps(o, self), r = o.temp();\n  o.emit([\"call\", r, args[0]!,", "  const x = read(o, self, VALUES), r = o.temp();\n  o.emit([\"call\", r, args[0]!,"),
    ("what is iterated is not told when it is left", B, 'if (through === undefined) o.emit(["callm", o.temp(), it, "return", []]);', 'if (through !== undefined) o.emit(["callm", o.temp(), it, "return", []]);'),
    ("`flatMap` wants something to iterate", B, "copied(o, iterate(o, r), steps(o, r))", "iterate(o, r)"),
    ("printing runs nothing", B, "  const kinds = [\"Map\", \"Set\"].filter((k) => o.names(k)),", "  const kinds: string[] = [],"),
    ('printing shows only what it is given', B, '  const all = copied(o, ...vs);\n  o.emit(["values", all, all]);\n', '  const all = copied(o, ...vs);\n'),
    ("a printed collection's size is a number", B, '  o.emit(["coerce", read(o, m, "size")]);\n', ""),
    ('what nobody catches is not shown', L, '      uncaught(this.out(this.file), v);\n', ''),
    ("what stands in for nothing has no type", L, "...(initial ? [this.typeOf(initial)] : [])], 0);", "], 0);"),
    ("of two tuples the first says what a part is", L, "return types.flatMap((t) => (t.isUnion() ? this.apart(t.types)", "return types.flatMap((t) => (t.isUnion() ? this.apart(t.types.slice(0, 1))"),
    ("an array has no part under a number's name", L, "(/^\\d+$/.test(name) ? t.getNumberIndexType() : undefined) ??", ""),
    ("nobody asks for an iterator", L, 'return by(this.out(at), o, (q, what) => (what === "iterator" ? this.relied(e, q, iterators, ".next()") :', 'return by(this.out(at), o, (q, what) => (what === "iterator" ? q :'),
    ("nobody asks for an async iterator", L, 'Asked => (q, what) => (what === "iterator" ? this.relied(e, q, iterators, ".next()") :', 'Asked => (q, what) => (what === "iterator" ? q :'),
    ("nobody asks for what an iterator gives", L, ': this.relied(e, q, results, ".value")));', ": q));"),
    # accessors, what a class has itself, private names, `super`
    ("a setter is lost", L, "half === 2 ? f : null, half === 3 ? f : null]", "half === 2 ? f : null, null]"),
    ("the second of a pair of accessors is lost", L, 'else if (old?.[1] === "accessor") old[half] = f;', 'else if (old?.[1] === "accessor") void f;'),
    ("a field is stored by the setter of the class above", L, 'this.emit(["define", self, k, m.initializer', 'this.emit(["set", self, k, m.initializer'),
    ("what a getter gives is what its own text says", L, "const said = n.type ?? (ts.isGetAccessor(n) ?", "const said = n.type ?? (false && ts.isGetAccessor(n) ?"),
    ("an accessor that only a type has is asked like a function", L, "if (ts.isAccessor(d) && d.body) continue;", "if (ts.isAccessor(d)) continue;"),
    ("a static field is asked for nothing", L, "const goal = fixed ? this.goalOf(this.typeOf(m)) : undefined;", "const goal = undefined as number[] | undefined;"),
    ("what is stored in a class below is asked in the one above", L, "const there = field && !modified(field, K.StaticKeyword) && ", "const there = field && "),
    ("a static method has an instance for its `this`", L, "(fixed ? undefined : [cls])", "[cls]"),
    ("nothing runs what is static", L, 'this.emit(["call", this.temp(n), t, d, []], n); }', "}"),
    ("`super.m()` runs the method of the object's own class", L, '["getSuper", d, this.self, up.parent, k]', '["get", d, this.self, k]'),
    ("`super.m()` has no `this`", L, 'this.emit(["call", d, this.superMember(of, k), this.self, ...args], e);', 'this.emit(["call", d, this.superMember(of, k), this.undef(e), ...args], e);'),
    ("a private name is the same in every class", L, "`\\ue001${id}${n.text}`", "`\\ue001${n.text}`"),
    ('a class is not asked for its iterator', B, 'it = o.temp();\n  for (const t of ["object", "function"]) o.emit(["assume", object, e', 'it = o.temp();\n  for (const t of ["object"]) o.emit(["assume", object, e'),
    ('a class is not asked for its async iterator', B, 'r = o.temp();\n  for (const t of ["object", "function"]) o.emit(["assume", object, e', 'r = o.temp();\n  for (const t of ["object"]) o.emit(["assume", object, e'),
    ('one map is as good as another', P, 'collection && this.way.sites > 0 ? COLLECTIONS :', 'collection && this.way.sites > 0 ? 1 :'),
    # what a third reader found in these
    ("nobody asks whether an iterator has ended", B, '  const s = asked(r, "result");\n  read(o, s, "done");', '  const s = asked(r, "result");\n  //'),
    ("nobody asks whether an async iterator has ended", B, '  const s = asked.async(awaited(o, r), "result");\n  read(o, s, "done");', '  const s = asked.async(awaited(o, r), "result");\n  //'),
    ("Node asks nothing of an error that nobody catches", B, "  for (const k of UNCAUGHT) if (o.accessors.has(k))", "  for (const k of UNCAUGHT) if (false as boolean)"),
    ("an error's message stays what it is", B, '  o.emit(["set", own, "message", prim(o, "str")]);\n', ''),
    ('Node asks nothing of an object that it prints', B, 'asked = PRINTED.filter((k) => o.accessors.has(k)),', 'asked: string[] = [],'),
    ("`super.m?.()` is never undefined", L, '        if (ts.isOptionalChain(e)) this.emit(["undef", d], e);\n        return d;\n      }\n      let o', "        return d;\n      }\n      let o"),
    ("a class is shown by its own name alone", L, 'if (this.staticName) this.emit(["get", this.temp(t), sup, "name"], t);', ""),
    ('the size of a Map is a field of its own', B, '  ["Map", { outside: true, getters: sized, ctor:', '  ["Map", { outside: true, fields: [0, (o, self) => o.emit(["set", self, "size", prim(o, "num")])], ctor:'),
    ("the field is asked for what an accessor gets", L, " && !(k !== undefined && this.accessors.has(k)) ? field", " ? field"),
    ("what an accessor of a literal gives is asked for nothing", L, " : placed ? this.goalOf(placed) : this.givenAbove(n)", " : this.givenAbove(n)"),
    ("what an accessor of a literal is given is asked for nothing", L, "this.goalOf(placed && !p.type ? placed : this.typeOf(p))", "this.goalOf(this.typeOf(p))"),
    ("what an object is given by an accessor of its type is asked for nothing", L, "field || (d && ts.isAccessor(d)) || this.goalOf(of)", "field || this.goalOf(of)"),
    ("what a type adds to a class itself is asked for nothing", L, "this.goalOf(of) || this.isOfClass(of) ?", "this.goalOf(of) ?"),
    ('a property of a name that nobody knows is undefined', P, 'if (w === "str") this.flow(this.any(v), to);', 'if (w === "str") this.put(to, this.flat[0]!);'),
    ('what is stored under a name that nobody knows is nowhere', P, '    this.flow(this.to(s), w === "str" ? this.anyOf(v) : this.fieldOf(v, NUMBERED));\n', ''),
    ('an object as a name is asked for nothing', P, 'this.asks(x, this.to(i[3]));', ''),
    ('what is deleted by an object is not asked for its name', L, 'else this.coerce(this.index(o.argumentExpression), o);', 'else this.index(o.argumentExpression);'),
    ('a function forgets what is stored under a number', T, 'case "inst": case "obj": case "cls": case "fn": return "key";', 'case "inst": case "obj": case "cls": return "key"; case "fn": return "plain";'),
    ('numbers forget what is stored under `undefined`', T, 'return k === "num" ? "number" : k === "bool" ? "key" : "flat";', 'return "number";'),
    ('`Array.from` gives its function no `this`', B, 'o.emit(["call", y, f, self ?? undef(o), [x, prim(o, "num")]]);\n      o.emit(["assume", none', 'o.emit(["call", y, f, undef(o), [x, prim(o, "num")]]);\n      o.emit(["assume", none'),
    ('`Array.from` sees nothing in what cannot be iterated', B, '  o.emit(["index", x, from, prim(o, "num")]);\n', ''),
    ('`Object.assign` stores nothing but in literals', B, '      o.emit(["setIndex", other, name, owned(o, s)]);\n', ''),
    ('`Object.assign` makes properties where there is a setter', B, 'if (o.accessors.size) o.emit(["setIndex", literal, name, owned(o, s)]); else o.emit(["assign", literal, s, []]);', 'o.emit(["assign", literal, s, []]);'),
    ('`Object.assign` gives a primitive back as it is', B, '    o.emit(["copy", d, wrapper]);\n', '    o.emit(["copy", d, alone]);\n'),
    ('`Object.values` runs no accessor', B, 'o.emit(["copy", d, listOf(o, owned(o, v))]); return true; },\n  "Object.entries"', '{ const x = o.temp(); o.emit(["values", x, v]); o.emit(["copy", d, listOf(o, x)]); } return true; },\n  "Object.entries"'),
    ('an object with any prototype is an object without one', B, 'return args.length === 1 && said[0] === null; },', 'return true; },'),
    ("a symbol of Node's is a symbol like any other", B, '&& Boolean(said) && !said!.startsWith("nodejs."),', '&& Boolean(said),'),
    ('what `JSON.parse` is given to call is not called', B, '    if (by !== undefined) {\n      // (it is given each value', '    if (by === undefined) {\n      // (it is given each value'),
    ('what a timer is given is not handed on', B, 'if (f !== undefined) later(o, f, args, others(o, more)); if (ms', 'if (f !== undefined) later(o, f, []); if (ms'),
    ('an array of numbers is made of nothing but numbers', B, 'const x = elements(o, from); o.emit(["coerce", x]); return x;', 'const x = elements(o, from); return x;'),
    ('an error forgets its cause', B, '      has(o, self, "cause", read(o, object, "cause"));\n', ''),
    ('an error that is printed is not asked for its cause', B, 'for (const k of ["stack", ...OF_AN_ERROR]) o.emit', 'for (const k of ["stack"]) o.emit'),
    ("a class of the library's has nothing itself", L, 'for (const k of statics ?? []) {', 'for (const k of [] as string[]) {'),
    ("nothing of the library's classes comes from outside", L, 'once: true, outside: outside === true, born: [] };', 'once: true, outside: false, born: [] };'),
    ("`new` alone calls a class of the library's", T, 'callsLibrary(a: AVal): boolean { return a[0] === "outside" || (a[0] === "cls" && this.p.classes[a[1]]!.outside); }', 'callsLibrary(a: AVal): boolean { return a[0] === "outside"; }'),
    ("a library's function as a value gives nothing", L, 'if (!call(into, args, fn.ret, [], more)) into.emit', 'if (!call(into, args, into.temp(), [], more)) into.emit'),
    ("a library's function as a value asks its arguments nothing", L, 'const [args, more] = this.oneByOne([[], fn.rest!], this.file);', 'const [args, more] = [[this.undef(this.file)], undefined];'),
    ('what comes from outside is asked as an array', L, 'if (!method && !(test[0] === "made" && test[1] === "outside" && kinds.some(([, m]) => m))) continue;', 'if (!method) continue;'),
    ('a name that two modules have stays as it is', U, 'const name = free ? text : fresh(text);', 'const name = text === "default" ? fresh(text) : text;'),
    ("an inner name may be what a module's comes to be called", U, 'const meets = [...(by.get(s) ?? [])].some(', 'const meets = false && [...(by.get(s) ?? [])].some('),
    ('what a module ends with goes on in the next', U, '    write("\\n;\\n", f, f.text.length, f.text.length);\n', '    write("\\n", f, f.text.length, f.text.length);\n'),
    ('`{ x }` loses its name with x', U, 'short ? `${n.text}: ${t}` : t', 't'),
    ('a default is another name for a variable that changes', U, 'if (e && tops.has(e) && !assigned.has(e) && once(e)) continue;', 'if (e && tops.has(e) && once(e)) continue;'),
    ('a default is another name for a `var` that is declared again', U, 'if (e && tops.has(e) && !assigned.has(e) && once(e)) continue;', 'if (e && tops.has(e) && !assigned.has(e)) continue;'),
    # what a fourth reader found: in the one text of several modules,
    ("a function that a namespace has gets no `this`", U, "ts.isDeleteExpression(n.parent) || asksThis(n, ended(x)) ||", "ts.isDeleteExpression(n.parent) ||"),
    ("a module that imports itself knows its names by one name", U, ".some(([g, as]) => inner.get(g)!.has(text)", ".some(([g, as]) => g !== s.declarations?.[0]?.getSourceFile() && inner.get(g)!.has(text)"),
    ("a namespace is a module's default like another thing", U, "const spaces = [...(c?.name ? [c.name] : []), ", "const spaces = ["),
    ("a `var` in a statement is nobody's", U, "  if (inner.length) return inner;\n", ""),
    ("an enum's member is no name in it", U, "      if (ts.isEnumMember(n) && (ts.isIdentifier(n.name) || ts.isStringLiteralLike(n.name))) own.add(n.name.text);\n", ""),
    ("a line goes on where an export is taken out", U, 'if (ts.isExportDeclaration(s)) { patch(s.getStart(f), s.getEnd(), ";"); continue; }', 'if (ts.isExportDeclaration(s)) { patch(s.getStart(f), s.getEnd(), ""); continue; }'),
    ("a line goes on where an import is taken out", U, 'if (!spacesAsValues(s)) patch(s.getStart(f), s.getEnd(), ";");', 'if (!spacesAsValues(s)) patch(s.getStart(f), s.getEnd(), "");'),
    ("what is imported for its type is there as a value", U, "|| (!isOfType(n) && typeOnly(s)))) t = fresh(n.text);", ")) t = fresh(n.text);"),
    ("the entry's `then` is lost with its export", L, 'const then = joinOf(this.file)?.exported("then") ?? ', "const then = "),
    # in fields with computed names and in `super`,
    ("a field with a computed name is asked for nothing", L, "          if (!goal) return;\n", "          void goal; if (goal !== null) return;\n"),
    ("a field with a computed name holds what it begins with", L, '          if (known) this.emit(["index", q, self, i], m);\n', ""),
    ("what a field with a computed name begins with is asked for nothing", L, '          this.emit(["copy", q, v], m);\n          if (known)', '          this.emit(["undef", q], m);\n          if (known)'),
    ("a field under a symbol is asked for by another name", L, '["own", q, o, k] : ["index", q, o, this.prim("other", by)]', '["own", q, o, k] : ["own", q, o, name]'),
    ("the name of a field is a text already", L, "        this.coerce(i, m.name);\n", ""),
    ("`super` in the name of a field is the field's", L, "        this.above = above;\n        const i = this.expr(m.name.expression)", "        const i = this.expr(m.name.expression)"),
    ("a field with a computed name is stored", L, '["defineIndex", self, i, v]', '["setIndex", self, i, v]'),
    ("a class above of the library's has no method of its own", L, " : this.classes[c]!.members.some(([name]) => name === k)", " : false"),
    ("an error above has no name", L, 'if ((k === "name" || k === "message") && this.upFrom', 'if (k === "message" && this.upFrom'),
    ("`Symbol` is a function like any other", L, 'return (lib === "Symbol" ? undefined : this.libraryValue(lib, e))', "return this.libraryValue(lib, e)"),
    ("a symbol of the library's is a name like any other", L, "ownSymbols.has(n.text) && !ts.isPartOfTypeNode(n)", "ownSymbols.has(n.text) && false && !ts.isPartOfTypeNode(n)"),
    ("a text that names one of them is one like any other", P, 'if (ownSymbols.has(k) && this.vals[v]![0] === "outside") this.gap(', 'if (false) this.gap('),
    ("such a text becomes any text where there are many", P, "maySpell(v[1], v[2]) && !ownSymbols.has(v[2]) ?", "maySpell(v[1], v[2]) ?"),
    # what tests say of properties
    ("a call leaves every property as it is", L, "return id === undefined ? is({ any: true }) : is({ calls: [id] });", "return id === undefined ? undefined : is({ calls: [id] });"),
    ("a method of something that nobody knows leaves every property as it is", L, '        return is({ names: SIZED.has(i[3]) ? ["size"] : [], guards: [guard(i[2], ...object, ...kept),', '        return is({ guards: [],  may: [] }) ?? is({ names: SIZED.has(i[3]) ? ["size"] : [], guards: [guard(i[2], ...object, ...kept),'),
    ("what a collection is given or loses leaves its size as it is", L, 'return is({ names: SIZED.has(i[3]) ? ["size"] : [], guards:', 'return is({ names: [], guards:'),
    ("what turns an object into a text runs nothing", L, 'case "coerce": return is({ guards: [guard(i[1], ...object)] });', 'case "coerce": return undefined;'),
    ("an index runs nothing", L, 'case "index": return numbered ?', 'case "index": return true ? undefined : numbered ?'),
    ("the `map` of an iterator has called its function when it is there", L, "...(kept.length ? [helper, generator].flatMap(", "...(kept.length ? [generator].flatMap("),
    ("what a class does when it is written is nothing", L, 'default: return is({ any: true });\n    }\n  }\n  /** The same', 'default: return undefined;\n    }\n  }\n  /** The same'),
    ("an element that is stored leaves the length as it is", L, "names: isIndexed(i[2]) ? [i[2], INDEX] : [i[2]]", "names: [i[2]]"),
    ("what is stored where numbers are kept is asked for nothing", L, "guards: isIndexed(i[2]) ? [guard(i[3], ...object)] : [] });", "guards: [] });"),
    ("what stands further on in a loop runs after it", L, "if (ts.isIterationStatement(p, false)) { const once = onlyOnce(p); return !once || !inside(at, once); }", ""),
    ("a case further on asks when its turn has come", L, "if (ts.isCaseBlock(p)) return p.clauses.some(", "if (ts.isCaseBlock(p)) return false && p.clauses.some("),
    ("what is taken apart is evaluated where it stands", L, "return by !== undefined && inside(n, by);", "void by; return false;"),
    ("the end of a `for` comes before its body", L, "    if (loop && inside(n, loop.statement)) return true;\n", ""),
    ("a getter in the midst of a name gives the same again", L, 'return this.accessors.has(this.pathOf.get(b)?.names.at(-1) ?? "") ? undefined : this.path(b, of.name, e);', "return this.path(b, of.name, e);"),
    ("the getter of a tag leaves the object where it was", L, "? a.expression.end : a.end) }]]);", "? a.end : a.end) }]]);"),
    ("what is taken away is still there", L, "        push(this.deletes, this.fn, { node: e, name: ts.isPropertyAccessExpression(o)", "        if (false) push(this.deletes, this.fn, { node: e, name: ts.isPropertyAccessExpression(o)"),
    ("what stands at a place of another function is asked for here", L, "guards.push(f === undefined ? g : () => this.shared(f, g));", "guards.push(g);"),
    ("what a function that is called stores is forgotten", L, "for (const c of e.calls) if (!met.has(c)) { met.add(c); for (const x of this.effects(c)) add(x, c); }", ""),
    ("a field that is only declared is there", L, "(ts.isPropertyDeclaration(m) && isOnlySaid(m))) { this.takeAll(m); continue; }", "false) { this.takeAll(m); continue; }"),
    ("an instance is born with a field that is only declared", L, "!modified(m, K.StaticKeyword) && !isOnlySaid(m)) {", "!modified(m, K.StaticKeyword)) {"),
    ("what is not undefined is undefined", L, "if (none) return same === truth ? one(", "if (none) return true ? one("),
    ("a comparison with null says nothing", L, "const none = [l, r].find((e) => e.kind === K.NullKeyword || this.isUndefined(e));", "const none = [l, r].find((e) => this.isUndefined(e));"),
    ("`x.k |= y` leaves the property as it was", L, 'case "update": return is({ names: [i[3]] });', 'case "update": return undefined;'),
    ("two bits that are not 0 are both 1", L, "(t[1] & (t[1] - 1)) === 0 && (t[2] === 0 || t[2] === t[1])", "(t[2] === 0 || t[2] === t[1])"),
    ("a class with an accessor has the property itself", L, "classes.reduce((q, c) => some(q, this.classPlace(c, t), false), object)", "object"),
    ("what an accessor makes of `|=` does not come out", L, '      this.emit(["copy", d, y], t);\n    }\n    return true;', "    }\n    return true;"),
    ("`~` of a bigint is a number", L, '      this.emit(["assume", d, this.prim("other", e), ["there", big], true], e);\n', ""),
    ("behind `else if` the first test says nothing", L, "        c = ran;\n", "        c = undefined;\n"),
    ("a branch that returns is entered in any case", L, '        this.returned(this.guarded(r.expression ? this.expr(r.expression) : this.undef(s), s), s);', '        this.returned(r.expression ? this.expr(r.expression) : this.undef(s), s);'),
    ("what is made in a branch is made in any case", L, 'if (this.refined.length && (i[0] === "call" || i[0] === "callm" || i[0] === "new")) {', "if (false) {"),
    ("a known number is the only one", T, "  if (t[1] === \"bits\" && u[1] === \"bits\" && t[0]) return cut(t[2], u[2]) === u[2] ?", "  if (t[1] === \"bits\" && u[1] === \"bits\" && t[0]) return true ?"),
    ("what a getter calls is forgotten", L, "for (const c of [...e.calls, ...may.map((m) => m.calls)]) if (c !== undefined) met.add(c);", ""),
    ("only one class has the accessor", L, "for (const c of new Set(classes)) this.emit(", "for (const c of classes.slice(0, 1)) this.emit("),
    ("the methods of a collection are the library's whatever it has been given", L, "...(kept.length ? [own(i[2], i[3])] : []), ", ""),
    ("a name that is another for the kernel has no accessor", L, 'i.some((x) => typeof x === "string" && x.includes("\\ue000"))) return is({ any: true });', "false) return is({ any: true });"),
    ("a store leaves the property of that name as it is", L, "all.names.some((k) => names.includes(k) || (k === INDEX", "all.names.some((k) => (k === INDEX"),
    ("a getter changes nothing", L, 'is(accessor(i[2], i[3], ts.isGetAccessor));', "undefined;"),
    ("a getter of an object changes nothing", L, "this.looseAccessors.has(k) ? { any: true } :", "this.looseAccessors.has(k) ? {} :"),
    ("a setter changes nothing but what it is called", L, "is({ ...accessor(i[1], i[2], ts.isSetAccessor), names:", "is({ names:"),
    ("a getter gives the second time what it gave", L, "    for (const of of this.unsteady(o, name, e)) this.emit(raw(d, of), e);\n", ""),
    ("what comes from outside gives the second time what it gave", L, 'return [part(["made", "outside"]), ...', "return [..."),
    ("a tag read through a name is what it is now", L, "(this.asking || this.steady(is.q, whole, e)) ? is : undefined;", "true ? is : undefined;"),
    ("the `this` of a method is that of the one inside of it", L, "(is.q !== this.self || here(d) === here(e)) &&", ""),
    ("what is assigned behind a name's declaration changes nothing", L, "a.end <= d.pos || (a.pos >= e.end && !first(a) && !ts.findAncestor(a,", "a.end <= d.pos || (!ts.findAncestor(a,"),
    ("what runs first though it stands behind is taken to run later", L, "(a.pos >= e.end && !first(a) && !ts.findAncestor(a,", "(a.pos >= e.end && !ts.findAncestor(a,"),
    ("what is assigned in a loop behind a test changes nothing", L, "ts.isIterationStatement(p, false) && inside(e, p) && !inside(d, p.statement)", "false"),
    ("a name in the head of a loop is read anew in each round", L, "inside(e, p) && !inside(d, p.statement)", "inside(e, p) && !inside(d, p)"),
    ("what falls into a clause comes only from the test", L, "facts = before ? either(before, own) : own;", "facts = own;"),
    ("a clause holds what was tested though one above has changed it", L, "clauses.slice(begin).flatMap((x) => [...x.statements]), () =>", "[...c.statements], () =>"),
    ("a function that another may stand for is asked what it tests", L, "if (!s || !d || this.assigned.get(d)?.length) return undefined;", "if (!s || !d) return undefined;"),
    ("of two functions of one name the first is there", L, "written.length === 1 ? written[0] : undefined;", "written[0];"),
    ("a function's `this` is its first argument", L, 'f.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this")).entries()', "f.parameters.entries()"),
    ("what is called in parentheses gets no `this`", L, "        while (isAround(of.parent)) of = of.parent;\n        const g = of.parent;", "        const g = of.parent;"),
    ("a parameter that is a property is there before the fields are", L, "    for (const k of given) names.delete(k);\n", ""),
    ("a function's test says the same when it comes out false", L, "if (ts.isCallExpression(c)) return this.told(c, truth) ?? new Map();", "if (ts.isCallExpression(c)) return this.told(c, true) ?? new Map();"),
    ("`x <= n` says the same as `x < n`", L, " || (by === K.LessThanEqualsToken && truth) ? m + 1 : m;", " ? m + 1 : m;"),
    ("`x > n` that comes out false says `x < n`", L, "least = (by === K.GreaterThanToken && !truth) || ", "least = "),
    ("`x > n` is `x >= n + 1`, which no fraction between them is", L, "(by === K.GreaterThanToken && !truth) || (by === K.LessThanEqualsToken && truth) ? m + 1 : m;", "by === K.GreaterThanToken || by === K.LessThanEqualsToken ? m + 1 : m;"),
    ("undefined is less than a number, or is not", L, 'return said(n === undefined ? r : l, ["least", least], up === truth, !up && !truth, !up && !truth);', 'return said(n === undefined ? r : l, ["least", least], up === truth, false, !up && !truth);'),
    ("NaN is less than a number, or is not", L, 'return said(n === undefined ? r : l, ["least", least], up === truth, !up && !truth, !up && !truth);', 'return said(n === undefined ? r : l, ["least", least], up === truth, !up && !truth, false);'),
    ("an error's stack that a key asks for is made by nobody", L, ': guard(i[3], ...object), stack(i[3])] });', ': guard(i[3], ...object)] });'),
    ("what is under a path is asked of the path in the steps of a `for`", L, "this.holds(this.pathOf.get(q)?.base ?? q, tests, [f.statement]) === Infinity)), tests, [i]", "this.holds(q, tests, [f.statement]) === Infinity)), tests, [i]"),
    ("`|=` through a cast is not asked of what it stores", L, "stores(op) && !claimsAround(e.left) && this.inOne(", "stores(op) && this.inOne("),
    ("a class below `Promise` is taken for one of the program's", L, '        if (lib === PROMISE) { this.refuse(t.expression, "a class below Promise"); continue; }\n', ''),
    ("a mask asks for any of its bits", L, 'said(m[0], ["bits", m[1], n >>> 0], same === truth, false)', 'said(m[0], ["bits", m[1], 0], same !== truth, false)'),
    ("a constant of two is the first of them", L, "case K.BarToken: return l | r;", "case K.BarToken: return l;"),
    ("what something has been compared with it is also where it was not equal", L, '[[{ test: ["same", this.constantAt(c!, v)], truth, from }]]', '[[{ test: ["same", this.constantAt(c!, v)], truth: true, from }]]'),
    ("a number is what it was asked though it did not come out so", L, 'out.set(own, [[{ test: ["value", ...t], truth: came, from }]', 'out.set(own, [[{ test: ["value", ...t], truth: true, from }]'),
    ("undefined does not come out of a comparison", L, '...(missing ? [[{ test: ["typeof", "undefined"] as Test, truth: true, from }]] : [])', ""),
    ("a method of a text or an array never gives undefined", L, 'this.emit(["assume", t, q, ["typeof", "undefined"], true], e); return t; };', "return t; };"),
    ("each field is there from the beginning", L, "      whole &&= e === undefined || harmless(e);\n", ""),
    ("a field that is taken away is there from the beginning", L, "!this.deleted.has(k) && !this.deleted.has(\"any\")", "true"),
    ("a field that the class below declares anew is what it was above", L, "store(k, m.initializer); else names.delete(k);", "store(k, m.initializer);"),
    ("the callback of an array of numbers is not called", B, 'filter: (o, a, args, d) => { callback(o, a, args, element(o, a)); o.emit(["nums", d]); },\n  forEach', 'filter: (o, _a, _args, d) => { o.emit(["nums", d]); },\n  forEach'),
    # casts that are tests
    ("a cast that is a test lets its classes' likes through", L, "private passed(q: number, goal: number[], e: ts.Node): number {\n", "private passed(q: number, goal: number[], e: ts.Node): number {\n    goal = goal.slice(0, 0);\n"),
    ("what a generic function gives is no test", L, "const d = this.call(c), goal = this.tested ?", "const d = this.call(c), goal = false ?"),
    ("a cast that may throw is proved", C, '"tested" : "open"', '"proved" : "open"'),
    ("the process has its arguments under one name", L, "if (this.processBy.size > 1) this.emit", "if (this.processBy.size > 2) this.emit"),
    ("a class has no name that is worked out", L, '(this.nameOf(n.name) ?? "name") === "name"', 'this.nameOf(n.name) === "name"'),
    # and in what the library and Node do with what they are given
    ("the options of an error are an object", B, 'for (const t of ["object", "function"]) o.emit(["assume", object, options!', 'for (const t of ["object"]) o.emit(["assume", object, options!'),
    ("the first line of a stack is there from the beginning", B, 'for (const k of ["name", "message"]) o.emit(["coerce", read(o, e, k)]); }', "void read(o, e, \"name\"); }"),
    ("a stack is a text", B, 'for (const k of ["stack", ...OF_AN_ERROR]) o.emit', "for (const k of OF_AN_ERROR) o.emit"),
    ("nobody asks how long a message is", B, '    for (const k of ["name", "message"]) o.emit(["coerce", read(o, read(o, e, k), "length")]);\n', ""),
    ("a reviver is told a name and a value", B, '[prim(o, "str"), foreign(o), foreign(o)]]);\n      o.emit(["lib", o.temp(), [r]]);', '[prim(o, "str"), foreign(o)]]);\n      o.emit(["lib", o.temp(), [r]]);'),
    ("the wrapper of a primitive has nothing", B, '    for (const s of from) o.emit(["setIndex", wrapper, prim(o, "num"), owned(o, s)]);', "    void wrapper;"),
    ("nobody knows what text a symbol has that is made of something else", B, '&& Boolean(said) && !said!.startsWith', '&& said !== undefined && !(said ?? "").startsWith'),
    ("what nobody catches goes nowhere", B, 'for (const k of ["uncaughtException", "uncaughtExceptionMonitor", "unhandledRejection"])', "for (const k of [] as string[])"),
    ("nobody is told of a listener", B, '  o.emit(["lib", o.temp(), [where("newListener"), where("removeListener")]]);\n', ""),
    ("a timer does not keep what it is given", B, 'o.emit(["lib", d, args]); return true; };', 'o.emit(["outside", d]); return true; };'),
    ("a timer that is taken back is not looked at", B, 'o.emit(["lib", o.temp(), args]); o.emit(["undef", d]); return true; };', 'void args; o.emit(["undef", d]); return true; };'),
    ("an error is cloned without being asked", B, '  read(o, e, "stack");\n}', "}"),
    ("a path is a text however it is asked for", N, 'unless("str", "numbers")', 'asks("str")'),
    ("a command always gives its output", N, 'unless("numbers", "str", "undef")', 'unless("numbers", "str")'),
    ("bytes are made of elements alone", N, '      o.emit(["lib", o.temp(), [other]]);\n', ""),
    ("the options of a thread are a literal's", N, "data(o, [but, other]);", "data(o, [but]);"),
    ("the immediate does not keep what it is given", N, 'o.emit(["lib", d, args]); return true; }], ["clearImmediate", forgets]', 'give(o, d, "outside"); return true; }], ["clearImmediate", forgets]'),
    ("a method is there whatever comes behind it", O, 'typeof f === "function" && !hasOf(fns, f) &&', 'typeof f === "function" &&'),
    ("the modules do what their one text does", O, "apart: modules !== undefined && ", "apart: false && modules !== undefined && "),
    ("the memory is enough", P, "if (cramped()) throw NO_ROOM;", "if (cramped() && false) throw NO_ROOM;"),
    ("a place is one of the text that the modules have become", M, "whole ? whole.position(file, there) : there : undefined", "there : undefined"),
    ("a spread stands for one argument", L, "(ts.isSpreadElement(a) ? this.lengthOf(this.typeOf(a.expression)) : 1), 0);", "1 + 0 * this.lengthOf(this.typeOf(a)), 0);"),
    ("what is cast on the left is not tested", W, "if (ts.isBinaryExpression(p) && p.left === e && p.operatorToken.kind === K.EqualsToken) return p.right;", ""),
    ("a test is written where a pattern stores", W, "if (stored || ts.isDeleteExpression(p) || !l.valueOf.has(n)) throw", "if (stored || ts.isDeleteExpression(p)) throw"),
    ("the function of a test stands where its class is not", W, "at: inner ? inner.by.end : file.end", "at: file.end"),
    ("a class is named where something else has its name", W, "if (inner && all.some((c) => declared.get(c.name) !== 1)) throw", "if (false) throw"),
    ("a class is named where it is not known", W, "if (!inside(place.node, block)) throw", "if (false) throw"),
    ("a test for two classes asks for one", W, "...names.map((c) => `x instanceof ${c}`)", "...names.slice(0, 1).map((c) => `x instanceof ${c}`)"),
    ("what ends behind what begins there", W, "(a.end === 0 ? -1 : b.end === 0 ? 1 : b.end - a.end)", "(b.end - a.end)"),
    ("a program without all of its tests is written", M, "if (without.length) {", "if (false) {"),
    ("an object that nobody got has all that it was to have", O, "!knownTo(whole, o)", "knownTo(whole, o)"),
]
args = [a for a in sys.argv[1:] if a != "--random"]
share, shares = (int(x) for x in args.pop(args.index("--shard") + 1).split("/")) if "--shard" in args else (1, 1)
wanted = [a for a in args if not a.startswith("-j") and a != "--shard"]
jobs = max([int(a[2:]) for a in args if a.startswith("-j")], default=1)
random_only = "--random" in sys.argv
env = dict(os.environ, TOUCHSTONE_KERNEL=str(HERE / "kernel/.lake/build/bin/touchstone-kernel"), TOUCHSTONE_JOBS="1")
HINTS = HERE / "tests/mutants.seen.json"
hints = json.loads(HINTS.read_text()) if HINTS.exists() else {}
sources = {path: (HERE / path).read_text() for path in (L, B, T, C, M, P, U, N, O, W)}
todo, unseen = queue.Queue(), []
for n, (name, path, text, fault) in enumerate(MUTANTS):
    if sources[path].count(text) != 1:
        sys.exit(f"{path} no longer has the text this mutant changes: {name} ({sources[path].count(text)})")
    if n % shares == share - 1 and (not wanted or any(w in name for w in wanted)):
        todo.put((name, path, text, fault))


def seen_by(work, name):
    def answer(*command):
        return subprocess.run(command, cwd=work, env=env, capture_output=True, text=True, timeout=600)
    if not random_only:
        run = answer("node", "tests/run.ts", "--first", "--kept", *(["--begin", hints[name]] if name in hints else []))
        if run.returncode:
            first = re.search(r"^first: (.*)$", run.stdout, re.M)
            if first:
                hints[name] = first[1]
            return "the programs of tests/" if "under Node" in run.stdout else "what tests/ expects"
        if answer("node", "tests/forms.ts", "plain").returncode:
            return "the places of tests/forms.ts"
    for grammar in ("flow", "names", "data", "classes", "mixed", "anew", "keys", "narrow", "asked", "born", "flags", "yields", "awaits", "streams"):
        if answer("node", "tests/snippets/run.mjs", grammar, "8").returncode:
            return f"random snippets ({grammar})"
    for first in range(1, 201, 100):
        run = answer("node", "tests/fuzz.ts", "100", str(first))
        if "WRONG" in run.stdout or "SILENT" in run.stdout or "stopped" in run.stdout or run.returncode not in (0, 1):
            return f"random programs {first}-{first + 99}"


def work_off(work):
    while True:
        try:
            name, path, text, fault = todo.get_nowait()
        except queue.Empty:
            return
        (work / path).write_text(sources[path].replace(text, fault))
        try:
            by = seen_by(work, name)
        except subprocess.TimeoutExpired:
            by = "a checker that does not stop"
        (work / path).write_text(sources[path])
        if not by:
            unseen.append(name)
        print(f"{'seen by ' + by if by else 'UNSEEN':40} {name}", flush=True)


with tempfile.TemporaryDirectory() as tmp:
    copies = [pathlib.Path(tmp) / f"touchstone{n}" for n in range(jobs)]
    for work in copies:
        shutil.copytree(HERE, work, symlinks=True, ignore=shutil.ignore_patterns(".git", ".lake", "node_modules"))
        (work / "node_modules").symlink_to(HERE / "node_modules")
    # (what the programs do under Node is written down once: it is not the checker's affair)
    subprocess.run(["node", "tests/keep.ts"], cwd=copies[0], env={**env, "TOUCHSTONE_JOBS": str(jobs)}, check=True)
    # (a test that fails anyway would see every fault)
    if not random_only and subprocess.run(["node", "tests/run.ts", "--first", "--kept"], cwd=copies[0], env=env, capture_output=True).returncode:
        sys.exit("the tests fail without a fault too")
    threads = [threading.Thread(target=work_off, args=(work,)) for work in copies]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
known = {m[0] for m in MUTANTS}
HINTS.write_text(json.dumps({k: hints[k] for k in sorted(hints) if k in known}, indent=1, ensure_ascii=False) + "\n")
sys.exit(1 if unseen else 0)
