#!/usr/bin/env python3
"""Does the proof hold the kernel to the rules?  Each mutant is a fault a hand-written kernel could have (the first
four are the ones the prototype did have): the kernel with the fault must not be provable.

    python3 tests/mutants.py [NAME...]

Works on a copy of the project; nothing here is changed. Exit status 1 when a faulty kernel is proved."""
import pathlib, shutil, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent.parent
K = "Touchstone/Kernel.lean"
# (name, the kernel's text, the faulty text)
MUTANTS = [
    ("new of a function is passed over", "      | .fn _ | .outside => false\n", "      | .fn _ => true\n      | .outside => false\n"),
    ("a store into something without a rule is passed over", "  | .throws => true\n  | .unknown => false\n\n/-- The call of function", "  | .throws => true\n  | .unknown => true\n\n/-- The call of function"),
    ("an object stored as an array's length runs nothing", "  | .length => coerceOk c s", "  | .length => true"),
    ("a method without a rule is passed over", "  | .plain => args.all (fun x => allPlain (c.stands x)) && gives c plainVals d\n  | .unknown => false", "  | .plain => args.all (fun x => allPlain (c.stands x)) && gives c plainVals d\n  | .unknown => true"),
    ("a tag that cannot be read lets nobody through", "      | some S => S.all fun w => (c.stands q).all fun e => !w.mayEq e b || (c.stands d).contains a\n      | none => false", "      | some S => S.all fun w => (c.stands q).all fun e => !w.mayEq e b || (c.stands d).contains a\n      | none => true"),
    ("a construct without a rule is passed over", "  | .norule _ => false", "  | .norule _ => true"),
    ("a missing argument is forgotten", "      | (q, none) => (c.stands q).contains .undef) &&", "      | (q, none) => true || (c.stands q).contains .undef) &&"),
    ("a call's `this` is forgotten", "    c.isRun h && (c.stands fn.self).contains a &&", "    c.isRun h &&"),
    ("an element may be missing is forgotten", "      | .elem => (c.stands d).contains .undef && sub (c.elemsOf a) (c.stands d)\n      | .key", "      | .elem => sub (c.elemsOf a) (c.stands d)\n      | .key"),
    ("a class evaluated twice is taken for one", "      !mayInst p a.sort e.sort b || (c.stands d).contains a", "      !(mayInst p a.sort e.sort b && (b || !(match e, a with | .cls q, .inst r => p.isSub r q | _, _ => false))) || (c.stands d).contains a"),
    ("the engine's own errors are forgotten at a catch", "  | .catch d => sub c.thrown (c.stands d) && sub plainVals (c.stands d)", "  | .catch d => sub c.thrown (c.stands d)"),
    ("an object's toString run by an operator is forgotten", "    (!a.sort.bag || (invokeOk p c a \"toString\" [] none && invokeOk p c a \"valueOf\" [] none))", "    (!a.sort.bag || invokeOk p c a \"valueOf\" [] none)"),
    ("a parent's field initializers are forgotten", "          (p.chain q).all (fun r =>", "          [q].all (fun r =>"),
    ("the library handed an object of the program is passed over", "  | .lib d args => args.all (fun x => allPlain (c.stands x)) && sub plainVals (c.stands d)", "  | .lib d _ => sub plainVals (c.stands d)"),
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
