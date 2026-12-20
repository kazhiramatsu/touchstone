#!/usr/bin/env python3
"""Does the proof hold the kernel to the rules?  Each mutant is a fault a hand-written kernel could have (the first
four are the ones that its first version did have): the kernel with the fault must not be provable.

    python3 tests/mutants.py [NAME...]

Works on a copy of the project; nothing here is changed. Exit status 1 when a faulty kernel is proved."""
import pathlib, shutil, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent.parent
K = "Touchstone/Kernel.lean"
# (name, the kernel's text, the faulty text)
MUTANTS = [
    ("new of a function is passed over", "      | .fn _ _ | .outside => false\n", "      | .fn _ _ => true\n      | .outside => false\n"),
    ("a store into something without a rule is passed over", "  | .throws => true\n  | .unknown => false\n\n/-- Instruction `n` of context", "  | .throws => true\n  | .unknown => true\n\n/-- Instruction `n` of context"),
    ("an object stored as an array's length runs nothing", "  | .length => coercible c (c.seen p x s)", "  | .length => true"),
    ("a method without a rule is passed over", "gives p c x plainVals d\n  | .unknown => false", "gives p c x plainVals d\n  | .unknown => true"),
    ("a tag that cannot be read lets nobody through", "  | .tag k _ => (readSet p c a k).isSome\n", "  | .tag _ _ => true\n"),
    ("a construct without a rule is passed over", "  | .norule _ => false", "  | .norule _ => true"),
    ("a missing argument is forgotten", "      | (q, none) => (c.seen p y q).contains .undef) &&", "      | (q, none) => true || (c.seen p y q).contains .undef) &&"),
    ("a call's `this` is forgotten", " && decide (e < y) && sub [a] (c.seen p y fn.self) &&", " && decide (e < y) &&"),
    ("what a call gives is forgotten", "    gives p c x (c.seen p y fn.ret) d", "    true"),
    ("an element may be missing is forgotten", "      | .elem => (c.seen p x d).contains .undef &&\n          match j with", "      | .elem =>\n          match j with"),
    ("a class evaluated twice is taken for one", "fun e => mayInst p a.sort e.sort b\n", "fun e => mayInst p a.sort e.sort b && (b || !(match e, a with | .cls q, .inst r _ => p.isSub r q | _, _ => false))\n"),
    ("the engine's own errors are forgotten at a catch", "  | .catch d => sub c.thrown (c.seen p x d) && sub plainVals (c.seen p x d)", "  | .catch d => sub c.thrown (c.seen p x d)"),
    ("an object's toString run by an operator is forgotten", "(invokeOk p c 0 none a \"toString\" [] none && invokeOk p c 0 none a \"valueOf\" [] none)", "invokeOk p c 0 none a \"valueOf\" [] none"),
    ("a parent's field initializers are forgotten", "          (p.chain q).all (fun r =>", "          [q].all (fun r =>"),
    ("the library handed an object of the program is passed over", "  | .lib d args => args.all (fun s => allPlain (c.seen p x s)) && sub plainVals (c.seen p x d)", "  | .lib d _ => sub plainVals (c.seen p x d)"),
    # what tells calls apart
    ("a call may enter another function's context", "    decide (c.ctxs[y]? = some (f, e)) && decide (e < y) &&", "    decide (e < y) &&"),
    ("a context may be around itself", "decide (c.ctxs[y]? = some (f, e)) && decide (e < y) &&", "decide (c.ctxs[y]? = some (f, e)) &&"),
    ("a literal's text chooses the context", "    let y := c.enterAt x n f e a.whole\n", "    let y := c.enterAt x n f e a\n"),
    ("a place of a function around is looked for inside", "if p.homeOf q = f then x else if _ : e < x then c.at p q e else 0", "if p.homeOf q = f then x else if _ : e < x then x else 0"),
    ("the module's run may be another function's", "  decide ((c.ctxs[0]?.map (·.1)) = some 0) && coercedOk p c", "  coercedOk p c"),
    ("only the module's run is gone through", "(List.range c.ctxs.size).all (ctxOk p c)", "[0].all (ctxOk p c)"),
    ("a goal is asked of one context", "  (List.range c.ctxs.size).all fun x =>\n    (c.stands x q).all fun", "  [0].all fun x =>\n    (c.stands x q).all fun"),
    ("nobody says where a class is evaluated", " && (c.evalsOf q).contains x &&", " &&"),
    ("a method is made in one evaluation of its class", "    | some (r, g) => (c.evalsOf r).map (.fn g)", "    | some (r, g) => ((c.evalsOf r).take 1).map (.fn g)"),
    ("a constructor is made where the class below is", "  | some (r, h) => (c.evalsOf r).all", "  | some (_, h) => (c.evalsOf q).all"),
    ("`super(...)` runs nothing", "  | .super o q args => (c.seen p x o).all fun a => ctorOk p c x n q a args", "  | .super _ _ _ => true"),
    ("a list that has ended has all the rest", "  | _ :: _, [] => false", "  | _ :: _, [] => true"),
    ("any primitive stands for a literal of every kind", "  | .const q => ks.contains q.kind\n", "  | .const _ => !ks.isEmpty\n"),
    ("a literal is left out where its kind is not there", "[.num, .str, .bool, .other].filter (T.contains <| .prim ·)", "[.num, .str, .bool, .other]"),
    # an array's elements
    ("what stands at a known index is not among the elements", "Bool := f (c.elemsOf a) && (c.fieldsOf a).all fun e => f e.2", "Bool := f (c.elemsOf a)"),
    ("what may stand at any index does not at a known one", "if namesElement k then own ++ c.elemsOf a else []", "if namesElement k then own else []"),
    ("an index that is not known stores nothing", "          | _ => sub (c.seen p x s) (c.elemsOf a)\n", "          | _ => true\n"),
    ("a known index stores nothing", "          | .const q => sub (c.seen p x s) (c.fieldOf a q.text)\n", "          | .const _ => true\n"),
    ("an index that is not known reads only what may stand anywhere", "          | _ => everyElem c a (sub · (c.seen p x d))\n", "          | _ => sub (c.elemsOf a) (c.seen p x d)\n"),
    ("an array in a text asks only the elements that may stand anywhere", "(a.sort != .arr || everyElem c a (coercible c)) &&", "(a.sort != .arr || coercible c (c.elemsOf a)) &&"),
    ("what a thing has itself is not asked for", "  | .values d o => (c.seen p x o).all fun a => everyElem c a (sub · (c.seen p x d))", "  | .values _ _ => true"),
    ("`typeof` says of nothing that it is something else", "  | .typeof t => mayTypeof a.sort t b", "  | .typeof t => mayTypeof a.sort t b && a != .undef"),
]
wanted = sys.argv[1:]
source = (HERE / K).read_text()
survived = 0
with tempfile.TemporaryDirectory() as tmp:
    work = pathlib.Path(tmp) / "kernel"
    shutil.copytree(HERE, work, symlinks=True)
    for name, text, fault in MUTANTS:
        if wanted and not any(w in name for w in wanted):
            continue
        if source.count(text) != 1:
            sys.exit(f"the kernel no longer has the text this mutant changes: {name}")
        (work / K).write_text(source.replace(text, fault))
        run = subprocess.run(["lake", "build", "Touchstone.Sound"], cwd=work, capture_output=True, text=True)
        out = run.stdout + run.stderr
        if run.returncode == 0:
            survived += 1
            print(f"PROVED   {name}")
        elif "Building Touchstone.Kernel" in out and "Touchstone/Sound.lean" not in out:
            sys.exit(f"the mutant does not compile, so it says nothing: {name}\n{out}")
        else:
            case = next((l for l in out.splitlines() if l.startswith("error: Touchstone/Sound.lean")), "")
            print(f"refuted  {name}   ({case.split(': ', 1)[1].split(':')[1] if case else '?'})")
print("every faulty kernel fails its proof" if survived == 0 else f"{survived} faulty kernels were proved")
sys.exit(1 if survived else 0)
