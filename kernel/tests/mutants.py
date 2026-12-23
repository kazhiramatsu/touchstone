#!/usr/bin/env python3
"""Does the proof hold the kernel to the rules?  Each mutant is a fault a hand-written kernel could have (the first
four are the ones that its first version did have): the kernel with the fault must not be provable.

    python3 tests/mutants.py [-jN] [--shard I/N] [NAME...]   (-jN: N faults at a time; --shard 2/3: the second third)

Works on copies of the project; nothing here is changed. Exit status 1 when a faulty kernel is proved."""
import pathlib, queue, shutil, subprocess, sys, tempfile, threading

HERE = pathlib.Path(__file__).resolve().parent.parent
K = "Touchstone/Kernel.lean"
# (name, the kernel's text, the faulty text)
MUTANTS = [
    ("new of a function is passed over", "      | .fn h e => newOk p c x n d h e args\n", "      | .fn _ _ => true\n"),
    ("new of something from outside is passed over", '      | .outside => handedOk p c x .undef args (some d)\n', '      | .outside => true\n'),
    ("new of a function of the library's is passed over", "  | .library | .unknown => false\n", "  | .library | .unknown => true\n"),
    ("what `new` makes of a function is nowhere", "      (c.seen p x d).contains a && callOk p c x (some n) h e a args none &&\n", "      callOk p c x (some n) h e a args none &&\n"),
    ("a function is not called by `new`", "      (c.seen p x d).contains a && callOk p c x (some n) h e a args none &&\n", "      (c.seen p x d).contains a &&\n"),
    ("what stands under a function's `prototype` nobody inherits from", "        | .links => (c.linksOf a).contains w\n        | .nothing => true\n        | .unknown => false) &&\n      match p.fns", "        | .links => true\n        | .nothing => true\n        | .unknown => false) &&\n      match p.fns"),
    ("anything may stand under a function's `prototype`", "        | .links => (c.linksOf a).contains w\n        | .nothing => true\n        | .unknown => false) &&\n      match p.fns", "        | .links => (c.linksOf a).contains w\n        | .nothing => true\n        | .unknown => true) &&\n      match p.fns"),
    ("an object that a function returns is not what `new` gives", "      | some fn => sub ((c.seen p (c.enterAt x (some n) h e a) fn.ret).filter (!·.sort.noThing)) (c.seen p x d)\n", "      | some _ => true\n"),
    ("nothing stands under a function's `prototype` from the beginning on", "      (c.fieldOf (.fn g x) \"prototype\").contains proto && (c.fieldOf proto \"constructor\").contains (.fn g x))", "      (c.fieldOf proto \"constructor\").contains (.fn g x))"),
    ("a function's prototype has no `constructor`", "      (c.fieldOf (.fn g x) \"prototype\").contains proto && (c.fieldOf proto \"constructor\").contains (.fn g x))", "      (c.fieldOf (.fn g x) \"prototype\").contains proto)"),
    ('a store into something without a rule is passed over', '  | .throws => true\n  | .unknown => false\n\n/-- The kind of the text', '  | .throws => true\n  | .unknown => true\n\n/-- The kind of the text'),
    ("an object stored as an array's length runs nothing", "  | .length => coercible c (c.seen p x s)", "  | .length => true"),
    ("a method without a rule is passed over", '  | .out => handedOk p c x b args d\n  | .unknown => false', '  | .out => handedOk p c x b args d\n  | .unknown => true'),
    ("a tag that cannot be read lets nobody through", "  | .tag k _ | .number k _ => (readAll p c a k).isSome\n", "  | .number k _ => (readAll p c a k).isSome\n"),
    ("a construct without a rule is passed over", "  | .norule _ => false", "  | .norule _ => true"),
    ("a missing argument is forgotten", "    | (q, none) => (c.seen p y q).contains .undef) &&", "    | (q, none) => true || (c.seen p y q).contains .undef) &&"),
    ("a call's `this` is forgotten", ' && decide (e < y) && sub S (c.seen p y fn.self) &&', ' && decide (e < y) &&'),
    ("what a call gives is forgotten", "    gives p c x (c.seen p y fn.ret) d", "    true"),
    ("an element may be missing is forgotten", "      | .elem => (c.seen p x d).contains .undef &&\n          match j with", "      | .elem =>\n          match j with"),
    ("a class evaluated twice is taken for one", 'fun e => mayInst p a.sort e.sort b || !(found p c a).isEmpty ||\n', 'fun e => mayInst p a.sort e.sort b && (b || !(match e, a with | .cls q, .inst r _ => p.isSub r q | _, _ => false)) || !(found p c a).isEmpty ||\n'),
    ("the engine's own errors are forgotten at a catch", '  | .catch d => sub c.thrown (c.seen p x d) && sub foreignVals (c.seen p x d)', '  | .catch d => sub c.thrown (c.seen p x d)'),
    ("an object's toString run by an operator is forgotten", 'coercers.all fun k => invokeAll p c 0 none a a k (p.hinted k) none)', 'coercers.all fun k => k == "toString" || invokeAll p c 0 none a a k (p.hinted k) none)'),
    ("a parent's field initializers are forgotten", "          (p.chain q).all (fun r =>", "          [q].all (fun r =>"),
    ("the library handed an object of the program is passed over", '  | .lib d args => args.all (fun s => goneOut p c (c.seen p x s) && (!', '  | .lib d args => args.all (fun s => (!'),
    # what tells calls apart
    ("a call may enter another function's context", "    decide (c.ctxs[y]? = some (f, e)) && decide (e < y) &&", "    decide (e < y) &&"),
    ("a context may be around itself", "decide (c.ctxs[y]? = some (f, e)) && decide (e < y) &&", "decide (c.ctxs[y]? = some (f, e)) &&"),
    ("a literal's text chooses the context", '  entered p c x (c.enterAt x n f e a.whole) f e [a] args d\n', '  entered p c x (c.enterAt x n f e a) f e [a] args d\n'),
    ("a place of a function around is looked for inside", "if p.homeOf q = f then x else if _ : e < x then c.at p q e else 0", "if p.homeOf q = f then x else if _ : e < x then x else 0"),
    ("the module's run may be another function's", "  decide ((c.ctxs[0]?.map (·.1)) = some 0) && coercedOk p c", "  coercedOk p c"),
    ("only the module's run is gone through", "(List.range c.ctxs.size).all (ctxOk p c)", "[0].all (ctxOk p c)"),
    ("a goal is asked of one context", "  (all.getD q []).all (·.all (allowed p c cs))", "  ((all.getD q []).take 1).all (·.all (allowed p c cs))"),
    ("nobody says where a class is evaluated", " && (c.evalsOf q).contains x &&", " &&"),
    ("a method is made in one evaluation of its class", "  | some (r, g) => (c.evalsOf r).map (.fn g)", "  | some (r, g) => ((c.evalsOf r).take 1).map (.fn g)"),
    ("a constructor is made where the class below is", "  | some (r, h) => (c.evalsOf r).all", "  | some (_, h) => (c.evalsOf q).all"),
    ("`super(...)` runs nothing", "  | .super o q args => (c.seen p x o).all fun a => ctorOk p c x n q a args", "  | .super _ _ _ => true"),
    ("a list that has ended has all the rest", "  | _ :: _, [] => false", "  | _ :: _, [] => true"),
    ('any primitive stands for a literal of every kind', '  | .const q => ks.contains q.kind && q.made q.kind\n', '  | .const q => !ks.isEmpty && q.made q.kind\n'),
    ('a primitive stands for a text that no program makes', '  | .const q => ks.contains q.kind && q.made q.kind\n', '  | .const q => ks.contains q.kind\n'),
    ("a literal is left out where its kind is not there", "[.num, .str, .bool, .other].filter (T.contains <| .prim ·)", "[.num, .str, .bool, .other]"),
    # accessors, classes as objects, `super`
    ("a getter is not called", "  readOk p c x a k d && callsOk p c x (some n) (gettersAll p c a k) a ⟨[], none⟩ (some d)", "  readOk p c x a k d"),
    ("a setter is not called", "  callsOk p c x (some n) (settersAll p c a k) a ⟨[s], none⟩ none &&\n", ""),
    ("where a class has an accessor the object has nothing of its own", "      (c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)", "      (inherited p c a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)"),
    ("a tag behind a getter is what it was", "  | .tag k q => !(gettersAll p c a k).isEmpty ||\n", "  | .tag k q =>\n"),
    ('what a getter gives is called without being read', 'callsOk p c x n (methodVals p c a k) b args d && getsOk p c x n (gettersOf p c a k) b args d &&', 'callsOk p c x n (methodVals p c a k) b args d &&'),
    ("a class has only what it has itself", "  | .cls q => (classesUp p q).flatMap (c.fieldOf · k)\n", "  | .cls _ => c.fieldOf a k\n"),
    ("a property is defined where it cannot be", '\n      definesOn p a.sort k && sub (c.seen p x s) (c.fieldOf a k)\n', '\n      sub (c.seen p x s) (c.fieldOf a k)\n'),
    ("a property of a computed name is defined where it cannot be", "      | some ks => ks.all fun k => definesOn p a.sort k && sub", "      | some ks => ks.all fun k => sub"),
    ("a property of any name is defined where it cannot be", "      | none => definesAny p a &&\n          sub (c.seen p x s)", "      | none =>\n          sub (c.seen p x s)"),
    ("a property whose name nobody knows is forgotten where it is defined", "      | none => definesAny p a &&\n          sub (c.seen p x s) (c.elemsOf a ++ if kindOf j = .num ∨ kindOf j = .other then c.numberedOf a else [])", "      | none => definesAny p a"),
    ("a property of any text is kept with those of numbers where it is defined", "(c.elemsOf a ++ if kindOf j = .num ∨ kindOf j = .other then c.numberedOf a else [])", "(c.elemsOf a ++ c.numberedOf a)"),
    ("the name of what is defined is asked for no text", '  | .defineIndex o i s => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (c.seen p x i).all fun j => coercible c [j] &&\n', '  | .defineIndex o i s => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (c.seen p x i).all fun j =>\n'),
    ("what a field holds is asked of nobody", "  | .own d o k => (c.seen p x o).all fun a => sub (c.fieldOf a k ++ protoMethods p c a (some k)) (c.seen p x d) &&\n", "  | .own d o _ => (c.seen p x o).all fun a =>\n"),
    ("an instance's own getter is not called", "  | .inst q _ | .proto q => madeBy c (p.getter q k) ++ c.getterAt a k", "  | .inst q _ | .proto q => madeBy c (p.getter q k)"),
    ("an instance's own setter is not called", "  | .inst q _ | .proto q => madeBy c (p.setter q k) ++ c.setterAt a k", "  | .inst q _ | .proto q => madeBy c (p.setter q k)"),
    ("what an object's own accessor is made of is asked of nobody", "  | .accessor d o k b => (c.seen p x o).all fun a => sub (ownAccessors c a k b ++ protoAccessors p c a k b) (c.seen p x d) &&\n", "  | .accessor d o _ _ => (c.seen p x o).all fun a =>\n"),
    ("an accessor under any name is none", "  | none => ((if get then c.gettersAt a else c.settersAt a).map (·.2)).flatten", "  | none => []"),
    ('a getter is taken for a setter', '  | some k => if get then c.getterAt a k else c.setterAt a k', '  | some k => if get then c.setterAt a k else c.getterAt a k'),
    ("what `super.k` reads is forgotten", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)", "  callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)"),
    ("the getter that `super` names is not called", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)", "  readOk p c x b k d"),
    ("a getter that `super` names runs with what has it for `this`", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) b ⟨[], none⟩ (some d)"),
    ("`super` finds nothing that the prototypes above were given", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)", "  sub (.undef :: methodVals p c b k) (c.seen p x d) && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)"),
    ("`super` runs no getter that a prototype above was given", "  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)", "  readOk p c x b k d && callsOk p c x (some n) (c.getterAt b k) a ⟨[], none⟩ (some d)"),
    ("`super.k()` calls nothing", "      invokeAll p c x (some n) b a k args (some d)", "      true"),
    ("what `super.k()` calls runs with what has it for `this`", "      invokeAll p c x (some n) b a k args (some d)", "      invokeAll p c x (some n) b b k args (some d)"),
    ("`super.k()` is the method that the object itself has", "      invokeAll p c x (some n) b a k args (some d)", "      invokeAll p c x (some n) a a k args (some d)"),
    ("`valueOf` gives what it was found on", "  | .self => gives p c x [b] d", "  | .self => gives p c x [a] d"),
    # an array's elements
    ("what stands at a known index is not among the elements", "Bool := f (c.elemsOf a) && (c.fieldsOf a).all fun e => f e.2", "Bool := f (c.elemsOf a)"),
    ("what may stand at any index does not at a known one", 'cat (c.elemsOf a) (if a.sort ≠ .arr', 'cat [] (if a.sort ≠ .arr'),
    ("an index that is not known stores nothing", "          | _ => sub (c.seen p x s) (c.elemsOf a)\n", "          | _ => true\n"),
    ("a known index stores nothing", "          | .const q => sub (c.seen p x s) (c.fieldOf a q.text)\n", "          | .const _ => true\n"),
    ("an index that is not known reads only what may stand anywhere", "          | _ => everyElem c a (sub · (c.seen p x d))\n", "          | _ => sub (c.elemsOf a) (c.seen p x d)\n"),
    ("an array in a text asks only the elements that may stand anywhere", "(a.sort != .arr || everyElem c a (coercible c)) &&", "(a.sort != .arr || coercible c (c.elemsOf a)) &&"),
    # rest parameters and spreads
    ("an element keeps its index when it is moved", "sub e.2 (c.fieldOf t (toString (to + (j - drop))))", "sub e.2 (c.fieldOf t (toString j))"),
    ("an element that is left out is in the way", "    | some j => decide (j < drop) || ", "    | some j => decide (j ≤ drop) || "),
    ("what may stand at any index is not moved", "  sub (c.elemsOf u) (c.elemsOf t) && (c.fieldsOf u).all fun e =>\n    match", "  (c.fieldsOf u).all fun e =>\n    match"),
    ("the elements behind the arguments come to no parameter", "        (fn.params.drop args.fixed.length).zipIdx.all fun q => sub (c.fieldOf u (toString q.2)) (c.seen p y q.1)) &&", "        true) &&"),
    ("the first parameter has the first element", "(fn.params.drop args.fixed.length).zipIdx.all", "fn.params.zipIdx.all"),
    ("what is beyond the parameters is gone", "((args.fixed.drop fn.params.length).zipIdx.all fun s => sub (c.seen p x s.1) (c.fieldOf t (toString s.2))) &&", "true &&"),
    ("the elements beyond the parameters are gone", "          moved c u t (fn.params.length - args.fixed.length) (args.fixed.length - fn.params.length)", "          true"),
    ("a call may take its arguments from anything", "S.all fun u => decide (u.sort = .arr) && f u", "S.all fun u => decide (u.sort ≠ .arr) || f u"),
    ("the library is handed an array's elements unseen", '  | some m => (c.seen p x m).all fun u => everyElem c u (goneOut p c)', '  | some _ => true'),
    ("a hole in an array is nothing to a spread", "        | .elems => (c.elemsOf t).contains .undef && moved c u t drop to", "        | .elems => moved c u t drop to"),
    ("a text has nothing to spread", "        | .chars => (c.elemsOf t).contains (.prim .str)", "        | .chars => true"),
    ("something from outside has nothing to spread", '        | .plain => sub (c.comes p) (c.elemsOf t)', '        | .plain => true'),
    ("what an object has under names that nobody knows stays behind", "  sub (c.elemsOf u) (c.elemsOf t) &&\n  (c.fieldsOf u)", "  (c.fieldsOf u)"),
    ("an object's properties stay behind", '  (c.fieldsOf u).all (fun e => but.contains e.1 && e.1 != Cert.numbered || sub e.2 (c.fieldOf t e.1)) &&', '  true &&'),
    ('what an accessor gives in a spread is gone', '        | some fn => sub (c.seen p (c.enterAt x (some n) g i u.whole) fn.ret) (keptAt c t e.1)', '        | some _ => true'),
    ("behind a setter alone is the library's function", '  | .library => some (.undef :: .outside :: (heldOf', '  | .library => some (.outside :: (heldOf'),
    ("a spread runs no accessor", "    | .fn g i => callOk p c x (some n) g i u ⟨[], none⟩ none &&\n", "    | .fn g i =>\n"),
    ('what can only be stored is not there', '  (c.settersAt u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered || (keptAt c t e.1).contains .undef) &&', '  true &&'),
    ("data from outside has no properties", ' && (u.sort != .outside && u.sort != .shared || sub (answer p c u) (c.elemsOf t))', ''),
    ("anything may be given what another thing has", "decide (t.sort = .obj) && (c.seen p x s).all (assignOk p c x n t · but)", "(c.seen p x s).all (assignOk p c x n t · but)"),
    ("what a thing has itself is not asked for", "  | .values d o => (c.seen p x o).all fun a => everyElem c a (sub · (c.seen p x d)) && sub (protoMethods p c a none) (c.seen p x d) &&\n", "  | .values d o => (c.seen p x o).all fun a =>\n"),
    # names that nobody knows, and the library's own
    ("a name that nobody knows is nobody's", '    (namesAll p c a).all (fun k => !maySpell w k || getOk p c x n a k d) && (c.seen p x d).contains .undef &&', '    (c.seen p x d).contains .undef &&'),
    ('a name that nobody knows is none of those that nobody knew', '      sub (c.elemsOf b) (c.seen p x d) && sub (c.numberedOf b) (c.seen p x d)', '      sub (c.numberedOf b) (c.seen p x d)'),
    ('what is stored under a number is under no name that nobody knows', 'sub (c.elemsOf b) (c.seen p x d) && sub (c.numberedOf b) (c.seen p x d)', 'sub (c.elemsOf b) (c.seen p x d)'),
    ("a text is a number's", '(c.elemsOf a ++ if w = .num ∨ w = .other then c.numberedOf a else [])', '(c.elemsOf a ++ c.numberedOf a)'),
    ('what is stored under a name that nobody knows runs no setter', '    (namesAll p c a).all (fun k => !maySpell w k || storeOk p c x n a k s) &&\n', ''),
    ("what the library's classes are given is theirs alone", "    (match a with\n      | .cls q => !p.fromOutside q && !p.isLibrary q\n      | .proto q => !p.isLibrary q\n      | .fn f _ => p.makes f != .library\n      | _ => true) &&\n", "    (match a with\n      | .proto q => !p.isLibrary q\n      | .fn f _ => p.makes f != .library\n      | _ => true) &&\n"),
    ("what is stored on the library's prototypes is theirs alone", "    (match a with\n      | .cls q => !p.fromOutside q && !p.isLibrary q\n      | .proto q => !p.isLibrary q\n      | .fn f _ => p.makes f != .library\n      | _ => true) &&\n", "    (match a with\n      | .cls q => !p.fromOutside q && !p.isLibrary q\n      | .fn f _ => p.makes f != .library\n      | _ => true) &&\n"),
    ("what is stored on the library's functions is theirs alone", "    (match a with\n      | .cls q => !p.fromOutside q && !p.isLibrary q\n      | .proto q => !p.isLibrary q\n      | .fn f _ => p.makes f != .library\n      | _ => true) &&\n", "    (match a with\n      | .cls q => !p.fromOutside q && !p.isLibrary q\n      | .proto q => !p.isLibrary q\n      | _ => true) &&\n"),
    ("one of the library's classes may be given a property under a name nobody knows", "  a.sort.bag && match a with | .proto q | .cls q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true", "  a.sort.bag && match a with | .proto q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true"),
    ("one of the library's prototypes may be given a property under a name nobody knows", "  a.sort.bag && match a with | .proto q | .cls q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true", "  a.sort.bag && match a with | .cls q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true"),
    ("one of the library's functions may be given a property under a name nobody knows", "  a.sort.bag && match a with | .proto q | .cls q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true", "  a.sort.bag && match a with | .proto q | .cls q => !p.isLibrary q | _ => true"),
    # R2a: a class's prototype as a value
    ("a prototype has none of its class's methods", "  | .inst q _ | .proto q => madeBy c (p.method q k)\n  | _ => []", "  | .inst q _ => madeBy c (p.method q k)\n  | _ => []"),
    ("a prototype's constructor is not its class", "  | .inst q _ | .proto q => [.cls q]", "  | .inst q _ => [.cls q]"),
    ("a class's prototype is what it has stored under the name", '  | .proto => some (protoVals a)', '  | .proto => some (heldOf p c a k)'),
    ("an instance inherits from nothing", "  | .inst q _ => [.proto q]\n", "  | .inst q _ => []\n"),
    ("a prototype inherits from the library's alone", '  | .proto q => match p.parent q with | some r => [.proto r] | none => [.shared]', '  | .proto _ => [.shared]'),
    ("a class inherits from the library's alone", '  | .cls q => match p.parent q with | some r => [.cls r] | none => [.shared]', '  | .cls _ => [.shared]'),
    ("what comes from outside inherits from nothing that it holds", ' && (a.sort != .outside || sub (c.comes p) (c.seen p x d))\n', '\n'),
    ("a prototype's getters are not its class's", "  | .inst q _ | .proto q => madeBy c (p.getter q k) ++ c.getterAt a k", "  | .inst q _ => madeBy c (p.getter q k) ++ c.getterAt a k"),
    ("what a prototype has itself of its class is none of its methods", "sub (c.fieldOf a k ++ protoMethods p c a (some k)) (c.seen p x d)", "sub (c.fieldOf a k) (c.seen p x d)"),
    ("all that a prototype has itself is none of its class's", "everyElem c a (sub · (c.seen p x d)) && sub (protoMethods p c a none) (c.seen p x d)", "everyElem c a (sub · (c.seen p x d))"),
    ("a prototype has no accessor of its class's own", "sub (ownAccessors c a k b ++ protoAccessors p c a k b) (c.seen p x d)", "sub (ownAccessors c a k b) (c.seen p x d)"),
    ("a prototype's accessors under any name are those under none", "((k.map ([·])).getD (memberNames p q)).flatMap", "((k.map ([·])).getD []).flatMap"),
    ("what a generator inherits from is the prototype of a class", '(match a with | .inst q _ => !p.isHidden q || (c.seen p x d).contains .shared | _ => true) && sub (protosOf p a)', 'sub (protosOf p a)'),
    # R2b: what a prototype loses is looked for above it
    ("what a prototype has lost it has still", "      | .above q => (c.linksOf a).contains (match q with | some q => .proto q | none => .undef)\n", "      | .above _ => true\n"),
    ("what a prototype has lost is nowhere, though there is a class above", "(match q with | some q => .proto q | none => .undef)", "(match q with | some _ => .undef | none => .undef)"),
    ("what a prototype with no class above it has lost it has still", "      | .above q => (c.linksOf a).contains (match q with | some q => .proto q | none => .undef)\n", "      | .above q => match q with | some q => (c.linksOf a).contains (.proto q) | none => true\n"),
    ("a prototype loses what all objects have without a word", " | none => .undef)\n      | .unknown => false\n", " | none => .undef)\n      | .unknown => true\n"),
    ("a prototype is read under its class's names alone", "      | .proto q => memberNames p q\n", ""),
    ("a function of the library's is read under the names of every function alone", "      | .fn f _ => ownStatics p f\n", ""),
    ('an object that names a property is asked for nothing', '      | .key => (c.seen p x d).contains .undef && coercible c [j] &&', '      | .key => (c.seen p x d).contains .undef &&'),
    ('nor one that names what is stored', '      | .key => coercible c [j] &&\n          match keysOf j with\n          | some ks => ks.all (storeOk', '      | .key =>\n          match keysOf j with\n          | some ks => ks.all (storeOk'),
    ('an object put among numbers is asked for nothing', '      | .number => coercible c (c.seen p x s)', '      | .number => true'),
    ("a library's class is called without a word", '  | .call d g self args => outsideAll p c x (c.seen p x g) (c.seen p x self) args (some d) &&\n', '  | .call d g self args =>\n'),
    ("a library's function found in an object is called without a word", '  outsideOk p c x (heldOf p c a k ++ inherited p c a k) b args d &&\n', ''),
    ('what an object has under numbers stays behind', 'but.contains e.1 && e.1 != Cert.numbered || sub e.2', 'but.contains e.1 || sub e.2'),
    ('numbers come from nowhere', '  (u.sort != .nums || sub flatVals (c.elemsOf t))', '  true'),
    ('an array of numbers has nothing to spread', '        | .numbers => (c.elemsOf t).contains (.prim .num)', '        | .numbers => true'),
    ('what stands under any number does not under a known one', "(if a.sort ≠ .arr ∧ namesElement k = true then c.numberedOf a else [])", "[]"),
    # what tests say of a number, and what stands in an array of them
    ("what equals a symbol is that one", "if k = q.kind ∧ k ≠ .other then e else a", "if k = q.kind then e else a"),
    ("a number is what it has been compared with, equal or not", "fun e => if b then a.meet e else a", "fun e => a.meet e"),
    ("a text that is known is like a number that a test let through", "  | .const q => q.made .num && T.any fun", "  | .const q => q.made q.kind && T.any fun"),
    ("a value is let through that is not at its place", "  | .value t => (S.filter (·.mayNumber t b)).map", "  | .value t => (S.filter (·.mayNumber t true)).map"),
    ("an array of numbers forgets what is stored under another name", "  | .flat => sub (c.seen p x s) flatVals\n  | .throws", "  | .flat => true\n  | .throws"),
    ("an array of numbers forgets what is stored under a name that nobody knows", "    | .nums => sub (c.seen p x s) flatVals\n", "    | .nums => true\n"),
    ("an array of numbers forgets what is stored under undefined", "      | .flat => sub (c.seen p x s) flatVals\n", "      | .flat => true\n"),
    ("an array of numbers has a number under undefined", "      | .flat => sub flatVals (c.seen p x d)\n", "      | .flat => (c.seen p x d).contains .undef && (c.seen p x d).contains (.prim .num)\n"),
    ("what is taken over of an array of numbers is numbers", "  (u.sort != .nums || sub flatVals (c.elemsOf t))", "  (u.sort != .nums || (c.elemsOf t).contains (.prim .num))"),
    ("nothing is ever there", "  | .there q => !(c.seen p x q).isEmpty\n", "  | .there _ => false\n"),
    ("two texts make a number", "  | true, [l, r] => (c.seen p x l).any (·.sort != .prim .str) && (c.seen p x r).any (·.sort != .prim .str)", "  | true, [_, _] => false"),
    ("no bigint comes of two", "      (!(args.all fun s => (c.seen p x s).any (·.sort.mayBig)) || (c.seen p x d).contains (.prim .other)) &&\n", ""),
    ("what a class has from its beginning on is there whatever else is", "  | .born => some (heldOf p c a k)", "  | .born => some []"),
    ("`typeof` says of nothing that it is something else", "  | .typeof t => mayTypeof a.sort t b", "  | .typeof t => mayTypeof a.sort t b && a != .undef"),
    ("a number is like others though it does not give all of their answers", "      | .like us => us.all fun u => q.answer u.1 == some u.2\n", "      | .like us => us.any fun u => q.answer u.1 == some u.2\n"),
    ("one answer in common is enough", "      | .like us => us.all fun u => ts.any (implies · u)\n", "      | .like us => us.any fun u => ts.any (implies · u)\n"),
    ("what a test has said of a number holds though it came out otherwise", "(S.filter (·.mayNumber t b)).map (·.asked (t, b))", "(S.filter (·.mayNumber t b)).map (·.asked (t, true))"),
    ("of a text it is known what a number has been asked", "  | prim .num => like [t]\n", "  | prim _ => like [t]\n"),
    ("a number of which something is known equals every other", "  | const x, like ts | like ts, const x => !truth || x.kind = .num && ts.all fun t => (const x).mayNumber t.1 t.2\n", "  | const x, like ts | like ts, const x => truth || x.kind = .num && ts.all fun t => (const x).mayNumber t.1 t.2\n"),
    ("two sets of bits have to be the same to go together", "  | (.bits m i, true), (.bits n j, true) => decide (i &&& n = j &&& m)\n", "  | (.bits m i, true), (.bits n j, true) => decide (i = j)\n"),
    ("what is known of other bits speaks against a test", "=> !(decide (m &&& n = n) && decide (i &&& n = j))", "=> !(decide (i &&& n = j))"),
    ("between two bounds there is no room for one number", "(.least n, false), (.least m, true) => decide (m < n)", "(.least n, false), (.least m, true) => decide (m + 1 < n)"),
    ("bits that are not known are 0", "    if m &&& n = n then decide (i &&& n = j) == b else", "    if m &&& n = m then decide (i &&& n = j) == b else"),
    ("the farther bound implies the nearer one", "  | (.least m, true), (.least n, true) => decide (n ≤ m)\n", "  | (.least m, true), (.least n, true) => decide (m ≤ n)\n"),
    ("of two answers about bits one is forgotten", "(.bits (m ||| n) (i ||| j), true) :: ts", "(.bits (m ||| n) i, true) :: ts"),
    ("of two upper bounds the farther one stays", "(.least (if m ≤ n then m else n), false) :: ts", "(.least (if m ≤ n then n + 1 else m + 1), false) :: ts"),
    ("0 or anything is 0", "((m ^^^ i) &&& (n ^^^ j)), i ||| j)", "((m ^^^ i) ||| (n ^^^ j)), i ||| j)"),
    ("1 and anything is 1", "  | .and, (m, i), (n, j) => ((i &&& j) ||| ((m ^^^ i) ||| (n ^^^ j)), i &&& j)", "  | .and, (m, i), (n, j) => ((i ||| j) ||| ((m ^^^ i) ||| (n ^^^ j)), i ||| j)"),
    ("one bit that is known is enough for `^`", "  | .xor, (m, i), (n, j) => (m &&& n, (i ^^^ j) &&& (m &&& n))", "  | .xor, (m, i), (n, j) => (m ||| n, (i ^^^ j) &&& (m ||| n))"),
    ("what is no number is 0 to a bitwise operator", "  | like ts => bitsIn ts\n  | _ => (0, 0)", "  | like ts => bitsIn ts\n  | _ => (4294967295, 0)"),
    ("two bigints make a number", "(other || !(a.sort.mayBig && b.sort.mayBig))", "true"),
    ("what comes of `|=` is not stored", "          | .field => bitsOk op S (c.seen p x y) (c.fieldOf a k)\n", "          | .field => true\n"),
    ("what comes of `|=` does not come out", "      | some S => bitsOk op S (c.seen p x y) (c.seen p x d) &&\n", "      | some S =>\n"),
    ("`|=` goes past an accessor", "(gettersAll p c a k).isEmpty && (settersAll p c a k).isEmpty &&\n      match readAll", "(gettersAll p c a k).isEmpty &&\n      match readAll"),
    ("`|=` on what has no rule is passed over", '          | .throws | .out => true\n          | _ => false\n      | none => false', '          | _ => true\n      | none => false'),
    ("a long list is not looked at", "    S.all table.contains\n", "    S.all fun _ => table.size > 0\n"),
    ("what the library gives its classes is not kept", "  | .preset o k s => (c.seen p x o).all fun a => a.sort.bag && sub (c.seen p x s) (c.fieldOf a k)\n", "  | .preset o k s => (c.seen p x o).all fun a => a.sort.bag\n"),
    ("the library gives what keeps nothing", "  | .preset o k s => (c.seen p x o).all fun a => a.sort.bag && sub (c.seen p x s) (c.fieldOf a k)\n", "  | .preset o k s => (c.seen p x o).all fun a => sub (c.seen p x s) (c.fieldOf a k)\n"),
    ("a store under a name nobody knows reaches one of the library's classes", "      | .cls q => !p.fromOutside q && !p.isLibrary q\n", "      | .cls q => !p.fromOutside q\n"),
    ("an instance finds nothing that its prototypes were given", "  | .own => some (.undef :: (methodVals p c a k ++ heldOf p c a k ++ inherited p c a k))", "  | .own => some (.undef :: (methodVals p c a k ++ heldOf p c a k))"),
    ("a constructor that a prototype was given is not found", "  | .made => some (classVals a ++ heldOf p c a k ++ inherited p c a k)", "  | .made => some (classVals a ++ heldOf p c a k)"),
    ("what a name of the library's finds on a prototype above is lost", '  | .library => some (.undef :: .outside :: (heldOf p c a k ++ inherited p c a k ++ sharedOf p a k))', '  | .library => some (.undef :: .outside :: (heldOf p c a k ++ sharedOf p a k))'),
    ("what a prototype above has under a getter runs nowhere", "  | .inst q _ | .proto q => madeBy c (p.getter q k) ++ c.getterAt a k ++ (protosAbove p a).flatMap (c.getterAt · k)", "  | .inst q _ | .proto q => madeBy c (p.getter q k) ++ c.getterAt a k"),
    ("what a prototype above has under a setter is not called", "  | .inst q _ | .proto q => madeBy c (p.setter q k) ++ c.setterAt a k ++ (protosAbove p a).flatMap (c.setterAt · k)", "  | .inst q _ | .proto q => madeBy c (p.setter q k) ++ c.setterAt a k"),
    ("a call does not find a method that a prototype was given", "  callsOk p c x n (heldOf p c a k ++ inherited p c a k) b args d &&", "  callsOk p c x n (heldOf p c a k) b args d &&"),
    ("`in` does not see what the prototypes were given", "(c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (gettersOf p c a k).isEmpty &&", "(c.fieldOf a k).isEmpty && (gettersOf p c a k).isEmpty &&"),
    ("a name that is worked out is not looked for in the prototypes", "  | .inst q s => .inst q s :: (p.chain q).map .proto\n", "  | .inst q s => [.inst q s]\n"),
    # R3: an object is given another prototype
    ("what has been made the prototype of a thing is nobody's", "      | .links => (c.linksOf a).contains b\n", "      | .links => true\n"),
    ("a thing that has no rule is made a prototype without a word", "      | .links => (c.linksOf a).contains b\n      | .nothing => true\n      | .unknown => false", "      | .links => (c.linksOf a).contains b\n      | .nothing => true\n      | .unknown => true"),
    ("nobody looks further up than the first prototype that was given", " && allIn (found p c b) e.2\n", "\n"),
    ("anything may have been given a prototype", "c.finds.toList.all fun e => e.1.sort.bag && e.2.all", "c.finds.toList.all fun e => e.2.all"),
    ("nothing is found in what has been made a prototype", "  (c.links.toList.all fun e => allIn e.2 (c.findsOf e.1)) &&\n", ""),
    ("anything may have been given as a prototype", " fun b => (b.sort.bag || b == .undef) && allIn (found p c b) e.2", " fun b => allIn (found p c b) e.2"),
    ("nobody asks whether what is found from what is found is", "coercedOk p c && linksOk p c && (List.range", "coercedOk p c && (List.range"),
    ("an instance finds what it was given itself, and not what its class's prototype was", "(a :: protosAbove p a).flatMap c.findsOf", "c.findsOf a"),
    ("a property is not looked for where another prototype may have it", "  if (found p c a).isEmpty || !inheritsAt p a.sort k then readSet p c a k\n", "  if true then readSet p c a k\n"),
    ("what has another prototype still finds what it did", "    some (.undef :: (a :: found p c a).flatMap fun b => (readSet p c b k).getD [])", "    some ((a :: found p c a).flatMap fun b => (readSet p c b k).getD [])"),
    ("what cannot be read in another prototype is not there", "  else if (a :: found p c a).all fun b => (readSet p c b k).isSome then", "  else if true then"),
    ("a getter in another prototype runs nowhere", "  (a :: found p c a).flatMap (gettersOf p c · k)", "  gettersOf p c a k"),
    ("a setter in another prototype runs nowhere", "  (a :: found p c a).flatMap (settersOf p c · k)", "  settersOf p c a k"),
    ("a class's setter gets it though the thing may have another prototype", "      (c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)", "      (c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty || sub (c.seen p x s) (c.fieldOf a k)"),
    ("a class's setter gets it though a prototype was given a value in its place", "      (c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)", "      (c.fieldOf a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)"),
    ("a name that is worked out is none of another prototype's", "    (namesAll p c a).all (fun k => !maySpell w k || getOk p c x n a k d)", "    (namesOf p c a).all (fun k => !maySpell w k || getOk p c x n a k d)"),
    ("what another prototype has under a name that nobody knows is not found", "    ((a :: found p c a).flatMap (lookedUp p)).all fun b =>\n", "    (lookedUp p a).all fun b =>\n"),
    ("what is stored under a name that is worked out runs no setter of another prototype", "    (namesAll p c a).all (fun k => !maySpell w k || storeOk p c x n a k s)", "    (namesOf p c a).all (fun k => !maySpell w k || storeOk p c x n a k s)"),
    ("a method in another prototype is not called", "  (a :: found p c a).all (invokeOk p c x n · b k args d)", "  invokeOk p c x n a b k args d"),
    ("`instanceof` says of what has another prototype what it did", 'fun e => mayInst p a.sort e.sort b || !(found p c a).isEmpty ||\n', 'fun e => mayInst p a.sort e.sort b ||\n'),
    ("`in` says of what has another prototype what it did", "  | .has k => mayHave p a.sort k b || !(found p c a).isEmpty ||\n", "  | .has k => mayHave p a.sort k b ||\n"),
    ("nobody is told of a prototype that a thing was given", '      sub (c.linksOf a) (c.seen p x d) && (a.sort', '      (a.sort'),
    ("the home of a method is not there", "  | .home d q => (c.seen p x d).contains (.proto q)", "  | .home _ _ => true"),
    ("`new.target` is nothing", "      | .inst q _ => (c.seen p x d).contains (.cls q)\n", "      | .inst _ _ => true\n"),
    ("in a function `new.target` is nothing", "      | some (f, e) => p.makes f != .objects || (c.seen p x d).contains (.fn f e)\n", "      | some _ => true\n"),
    ("`super.k` reads in anything for another", "  | .getSuper d o u k => (c.seen p x u).all fun b => b.sort.upper && ", "  | .getSuper d o u k => (c.seen p x u).all fun b => "),
    ("`super.k()` calls the method of anything for another", "  | .callSuper d o u k args => (c.seen p x u).all fun b => b.sort.upper && ", "  | .callSuper d o u k args => (c.seen p x u).all fun b => "),
    ("an instance that has another prototype is still one", " p.isSub r q && (c.linksOf (.inst r s)).all (isProtoOf (q :: p.upTo r q)) &&\n", " p.isSub r q &&\n"),
    ("and so is one that inherits from a class above the one asked for", "(isProtoOf (q :: p.upTo r q))", "(isProtoOf (p.chain r))"),
    ("and one whose class's prototype has another", " &&\n      (p.upTo r q).all fun r' => (c.linksOf (.proto r')).all (isProtoOf (p.parent r').toList)\n", "\n"),
    ("of the prototypes between the two only the first is asked", "      (p.upTo r q).all fun r'", "      ((p.upTo r q).take 1).all fun r'"),
    ("a prototype on the way inherits from any above it", "(isProtoOf (p.parent r').toList)", "(isProtoOf (p.chain r'))"),
    ("any prototype is that of a class on the way", "  | .proto q => cs.contains q\n", "  | .proto _ => true\n"),
    ("anything is the prototype of a class on the way", "  | .proto q => cs.contains q\n  | _ => false\n", "  | .proto q => cs.contains q\n  | _ => true\n"),
    # accessors under names that are worked out, what a getter gives and is called, and the library's own questions
    ('what only one thing gives an operator is asked by its method alone', 'coercers.all fun k => invokeAll p c 0 none a a k (p.hinted k) none)', 'coercers.all fun k => k == toPrimitive || invokeAll p c 0 none a a k (p.hinted k) none)'),
    ('`[Symbol.toPrimitive]` is called with nothing', 'invokeAll p c 0 none a a k (p.hinted k) none)', 'invokeAll p c 0 none a a k ⟨[], none⟩ none)'),
    ('a getter whose value is called does not run', '    | .fn g e => callOk p c x n g e a ⟨[], none⟩ none &&\n        match p.fns[g]? with', '    | .fn g e =>\n        match p.fns[g]? with'),
    ("a getter may give a function of the library's to be called", '            outsideOk p c x R a args d && callsOk p c x n R a args d', '            callsOk p c x n R a args d'),
    ("what a getter gives is not called", '            outsideOk p c x R a args d && callsOk p c x n R a args d', '            outsideOk p c x R a args d'),
    ("what a getter gives is called with none of the arguments", '            outsideOk p c x R a args d && callsOk p c x n R a args d', '            outsideOk p c x R a args d && callsOk p c x n R a ⟨[], none⟩ d'),
    ("the library's `toString` asks for no tag", '  (k != "toString" || callsOk p c x n (gettersAll p c b toStringTag) b ⟨[], none⟩ none) &&\n', ''),
    ('an accessor that may be under any name is under none', '  cat ((l.lookup anyName).getD []) (if num then (l.lookup numbered).getD [] else [])', '  if num then (l.lookup numbered).getD [] else []'),
    ('an accessor that may be under any number is under none', '  cat ((l.lookup anyName).getD []) (if num then (l.lookup numbered).getD [] else [])', '  (l.lookup anyName).getD []'),
    ('a function gets an accessor under any name', 'definesAny p a && !isFn a', 'definesAny p a'),
    ('what is read under any name runs no accessor', '    callsOk p c x (some n) (gettersAll p c a "0") a ⟨[], none⟩ (some d) &&\n', ''),
    ('what is stored under any name runs no accessor', '    callsOk p c x (some n) (settersAll p c a "0") a ⟨[s], none⟩ none &&\n', ''),
    ('what a rest leaves out may be all accessors that have no name', '  (c.gettersAt u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered || e.2.all fun', '  (c.gettersAt u).all (fun e => but.contains e.1 || e.2.all fun'),
    ('what a rest leaves out may be all setters that have no name', '  (c.settersAt u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered || ', '  (c.settersAt u).all (fun e => but.contains e.1 || '),
    ('what an accessor without a name gives is copied to no element', 'if k = Cert.anyName then c.elemsOf t else c.fieldOf t k', 'c.fieldOf t k'),
    ("a name of an accessor that is worked out runs nothing", '  | .accessorIndex o i s get => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (c.seen p x i).all fun j => coercible c [j] &&\n', '  | .accessorIndex o i s get => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (c.seen p x i).all fun j =>\n'),
    ('an accessor under one of several names may stand on anything', '      | some ks => ks.all fun k => accessorOn p a.sort k && sub ((c.seen p x s).filter isFn) (Cert.under l k)', '      | some ks => ks.all fun k => sub ((c.seen p x s).filter isFn) (Cert.under l k)'),
    ('an accessor under one of several names is nowhere', '      | some ks => ks.all fun k => accessorOn p a.sort k && sub ((c.seen p x s).filter isFn) (Cert.under l k)', '      | some ks => ks.all fun k => accessorOn p a.sort k'),
    ('an accessor under any name may stand on anything', '      | none => accessorsAny p a && sub ((c.seen p x s).filter isFn) (Cert.loose l', '      | none => sub ((c.seen p x s).filter isFn) (Cert.loose l'),
    ('an accessor under any name is nowhere', '      | none => accessorsAny p a && sub ((c.seen p x s).filter isFn) (Cert.loose l (kindOf j = .num ∨ kindOf j = .other))', '      | none => accessorsAny p a'),
    ('an accessor under any name is kept as one under a number', '(Cert.loose l (kindOf j = .num ∨ kindOf j = .other))', '(Cert.loose l true)'),
    ("a getter under a name that is worked out is a setter", '      let l := if get then c.gettersAt a else c.settersAt a', '      let l := if get then c.settersAt a else c.gettersAt a'),
    ("new of one of the library's own things is passed over", '      | .shared => false\n', '      | .shared => true\n'),
    ("what the library keeps nobody finds again", 'foreignVals ++ (c.gone p ++ c.stands 0 p.kept)', 'foreignVals ++ c.gone p'),
    ("what has gone out does not come back", 'foreignVals ++ (c.gone p ++ c.stands 0 p.kept)', 'foreignVals ++ c.stands 0 p.kept'),
    ("the `this` of code from outside has not gone out", '  sub [a] (c.outs p) && args.fixed.all', '  args.fixed.all'),
    ("what code from outside is called with has not gone out", ' && args.fixed.all (fun s => sub (c.seen p x s) (c.outs p)) &&\n', ' &&\n'),
    ("what a spread hands to code from outside has not gone out", '    | some m => (c.seen p x m).all fun u => everyElem c u (sub · (c.outs p))) &&\n', '    | some _ => true) &&\n'),
    ("what code from outside gives is only its own", '  gives p c x (c.comes p) d\n', '  gives p c x foreignVals d\n'),
    ("the library's own things are called like any code from outside", '|| !S.contains .shared && handedOk p c x a args d', '|| handedOk p c x a args d'),
    ("what is handed to the library and is given on is lost", ' && (!(c.seen p x s).contains .shared || (c.seen p x d).contains .shared)) &&\n', ') &&\n'),
    ("no object has a `constructor` that a made text names", 'decide (a.sort ≠ .obj) && (leadsToPrototype k || leadsToShared k)', '(leadsToPrototype k || leadsToShared k)'),
    ("what everything has of the library's is something from outside", 'if sharedAt p a.sort k then [.shared] else []', '[]'),
    ("above the library's own things is something from outside", '  | .outside | .shared => sharedVals\n  | _ => [.shared]', '  | .outside | .shared => foreignVals\n  | _ => [.shared]'),
    ("nothing from outside is of a class that has gone out", '      decide (a.sort = .outside) && (c.gone p).any (·.sort = e.sort)\n', '      false\n'),
    ("what something from outside is given has not gone out", '  | .define o k s => (c.seen p x o).all fun a => if a.sort = .outside then sub (c.seen p x s) (c.outs p) else\n', '  | .define o k s => (c.seen p x o).all fun a => if a.sort = .outside then true else\n'),
    ("a getter that something from outside is given has not gone out", '  | .getter o k s => (c.seen p x o).all fun a => if a.sort = .outside then sub (c.seen p x s) (c.outs p) else\n', '  | .getter o k s => (c.seen p x o).all fun a => if a.sort = .outside then true else\n'),
    ("a setter that something from outside is given has not gone out", '  | .setter o k s => (c.seen p x o).all fun a => if a.sort = .outside then sub (c.seen p x s) (c.outs p) else\n', '  | .setter o k s => (c.seen p x o).all fun a => if a.sort = .outside then true else\n'),
    ("what something from outside is given under a made name has not gone out", '  | .defineIndex o i s => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (', '  | .defineIndex o i s => (c.seen p x o).all fun a =>\n      ('),
    ("an accessor that something from outside is given under a made name has not gone out", '  | .accessorIndex o i s get => (c.seen p x o).all fun a =>\n      (a.sort != .outside || sub (c.seen p x s) (c.outs p)) && (', '  | .accessorIndex o i s get => (c.seen p x o).all fun a =>\n      ('),
    ("what is stored on something from outside has not gone out", '  | .out => sub (c.seen p x s) (c.outs p)\n  | .flat', '  | .out => true\n  | .flat'),
    ("what is stored on something from outside under a made name has not gone out", '    | .outside => sub (c.seen p x s) (c.outs p)\n    | _ => false', '    | .outside => true\n    | _ => false'),
    ("what is stored on something from outside by an index has not gone out", '      | .plain => a.sort != .outside || sub (c.seen p x s) (c.outs p)\n', '      | .plain => true\n'),
    ("what is put into an array from outside has not gone out", '      | .plain => sub (c.seen p x s) (c.outs p)\n      | .numbers', '      | .plain => true\n      | .numbers'),
    ("the library's own things have nothing in them", ' &&\n      (a.sort != .shared || sub sharedVals (c.seen p x d))\n  | .coerce', '\n  | .coerce'),
    ("the library's own things have nothing of their own", ' &&\n      (a.sort != .shared || sub sharedVals (c.seen p x d))\n  | .accessor', '\n  | .accessor'),
    ("the library's own things have no accessors", ' &&\n      (a.sort != .shared || (c.seen p x d).contains .shared)\n', '\n'),
    ("nothing is to be had by iterating the library's own things", '      | .library => sub sharedVals (c.seen p x d)\n', '      | .library => true\n'),
    ("nothing is to be had by spreading the library's own things", '        | .library => sub sharedVals (c.elemsOf t)\n', '        | .library => true\n'),
    ("only the first context of many calls is looked at", '  (ys.map (·.1)).eraseDups.all fun y =>', '  ((ys.map (·.1)).eraseDups.take 1).all fun y =>'),
    ("each of many calls is of nothing", ' entered p c x y f e ((ys.filter (·.1 == y)).map (·.2)) args d\n', ' entered p c x y f e [] args d\n'),
    ("a literal's text chooses the context of many calls", '  let ys := S.map fun a => (c.enterAt x n f e a.whole, a)\n', '  let ys := S.map fun a => (c.enterAt x n f e a, a)\n'),
    ("only the first `this` of many goes out", 'outsideOk p c x S a args d && (!S.any (fun g => callsLibrary p g.sort) || sub T (c.outs p))\n', 'outsideOk p c x S a args d\n'),
    ("of many calls only what each is of goes out", 'outsideOk p c x S a args d && (!S.any (fun g => callsLibrary p g.sort) || sub T (c.outs p))\n', '(!S.any (fun g => callsLibrary p g.sort) || sub T (c.outs p))\n'),
]
args = sys.argv[1:]
share, shares = (int(x) for x in args.pop(args.index("--shard") + 1).split("/")) if "--shard" in args else (1, 1)
wanted = [a for a in args if not a.startswith("-j") and a != "--shard"]
jobs = max([int(a[2:]) for a in args if a.startswith("-j")], default=1)
source = (HERE / K).read_text()
todo, survived, stale = queue.Queue(), [], []
for n, (name, text, fault) in enumerate(MUTANTS):
    # (the others are looked for all the same: a run takes long)
    if source.count(text) != 1:
        stale.append(name)
        print(f"the kernel no longer has the text this mutant changes: {name}", flush=True)
    elif n % shares == share - 1 and (not wanted or any(w in name for w in wanted)):
        todo.put((name, text, fault))


def work_off(work):
    while True:
        try:
            name, text, fault = todo.get_nowait()
        except queue.Empty:
            return
        (work / K).write_text(source.replace(text, fault))
        run = subprocess.run(["lake", "build", "Touchstone.Sound"], cwd=work, capture_output=True, text=True)
        out = run.stdout + run.stderr
        if run.returncode == 0:
            survived.append(name)
            print(f"PROVED   {name}", flush=True)
        elif "Building Touchstone.Kernel" in out and "Touchstone/Sound.lean" not in out:
            stale.append(name)
            print(f"the mutant does not compile, so it says nothing: {name}\n{out}", flush=True)
        else:
            case = next((l for l in out.splitlines() if l.startswith("error: Touchstone/Sound.lean")), "")
            print(f"refuted  {name}   ({case.split(': ', 1)[1].split(':')[1] if case else '?'})", flush=True)


with tempfile.TemporaryDirectory() as tmp:
    copies = [pathlib.Path(tmp) / f"kernel{n}" for n in range(jobs)]
    for work in copies:
        shutil.copytree(HERE, work, symlinks=True)
    threads = [threading.Thread(target=work_off, args=(work,)) for work in copies]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
print(f"{len(survived)} faulty kernels were proved" if survived else f"{len(stale)} faults say nothing" if stale else "every faulty kernel fails its proof")
sys.exit(1 if survived or stale else 0)
