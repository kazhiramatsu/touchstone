import Lean.Data.Json
import Touchstone.Kernel
/-!
# Reading a program, its certificate and its goals

Nothing here is proved: what the kernel is asked about is the program this file read. So it refuses whatever is not
exactly the form it expects, and `write` gives the program back as it was understood, which the tests compare with
what was sent (`touchstone-kernel echo`).
-/
namespace Touchstone.Json

open Lean (Json)

abbrev M := Except String

def nat (j : Json) : M Nat := j.getNat?
def opt (j : Json) : M (Option Nat) := if j.isNull then pure none else some <$> nat j
def list (f : Json → M α) (j : Json) : M (List α) := do (← j.getArr?).toList.mapM f
def array (f : Json → M α) (j : Json) : M (Array α) := do (← j.getArr?).mapM f

def kindNames : List (String × PKind) := [("num", .num), ("str", .str), ("bool", .bool), ("other", .other)]

def kind (j : Json) : M PKind := do
  let s ← j.getStr?
  match kindNames.lookup s with
  | some k => pure k
  | none => throw s!"not a kind of primitive: {s}"

def prim (k t : Json) : M Prim := do pure ⟨← kind k, ← t.getStr?⟩

def test (j : Json) : M Test := do
  match (← j.getArr?).toList with
  | [.str "inst", q] => pure (.inst (← nat q))
  | [.str "has", .str k] => pure (.has k)
  | [.str "tag", .str k, q] => pure (.tag k (← nat q))
  | [.str "arr"] => pure .arr
  | [.str "typeof", .str t] => pure (.typeof t)
  | _ => throw s!"not a test: {j.compress}"

def instr (j : Json) : M Instr := do
  match (← j.getArr?).toList with
  | [.str "prim", d, k] => pure (.prim (← nat d) (← kind k))
  | [.str "const", d, k, t] => pure (.const (← nat d) (← prim k t))
  | [.str "undef", d] => pure (.undef (← nat d))
  | [.str "op", d, args, plus] => pure (.op (← nat d) (← list nat args) (← plus.getBool?))
  | [.str "fn", d, f] => pure (.fn (← nat d) (← nat f))
  | [.str "cls", d, c, sup] => pure (.cls (← nat d) (← nat c) (← opt sup))
  | [.str "obj", d] => pure (.obj (← nat d))
  | [.str "arr", d] => pure (.arr (← nat d))
  | [.str "outside", d] => pure (.outside (← nat d))
  | [.str "lib", d, args] => pure (.lib (← nat d) (← list nat args))
  | [.str "copy", d, s] => pure (.copy (← nat d) (← nat s))
  | [.str "assume", d, s, t, b] => pure (.assume (← nat d) (← nat s) (← test t) (← b.getBool?))
  | [.str "get", d, o, .str k] => pure (.get (← nat d) (← nat o) k)
  | [.str "set", o, .str k, s] => pure (.set (← nat o) k (← nat s))
  | [.str "index", d, o, i] => pure (.index (← nat d) (← nat o) (← nat i))
  | [.str "setIndex", o, i, s] => pure (.setIndex (← nat o) (← nat i) (← nat s))
  | [.str "elem", d, o] => pure (.elem (← nat d) (← nat o))
  | [.str "putElem", o, s] => pure (.putElem (← nat o) (← nat s))
  | [.str "values", d, o] => pure (.values (← nat d) (← nat o))
  | [.str "coerce", s] => pure (.coerce (← nat s))
  | [.str "call", d, f, self, args] => pure (.call (← nat d) (← nat f) (← nat self) (← list nat args))
  | [.str "callm", d, o, .str k, args] => pure (.callm (← nat d) (← nat o) k (← list nat args))
  | [.str "new", d, f, args] => pure (.new (← nat d) (← nat f) (← list nat args))
  | [.str "super", o, c, args] => pure (.super (← nat o) (← nat c) (← list nat args))
  | [.str "throw", s] => pure (.throw (← nat s))
  | [.str "catch", d] => pure (.catch (← nat d))
  | [.str "norule", .str w] => pure (.norule w)
  | _ => throw s!"not an instruction: {j.compress}"

def method (j : Json) : M (Key × FnId) := do
  match (← j.getArr?).toList with
  | [.str k, f] => pure (k, ← nat f)
  | _ => throw s!"not a method: {j.compress}"

def fn (j : Json) : M Fn := do
  pure { name := ← (← j.getObjVal? "name").getStr?, self := ← nat (← j.getObjVal? "self"),
         params := ← list nat (← j.getObjVal? "params"), ret := ← nat (← j.getObjVal? "ret"),
         code := ← array instr (← j.getObjVal? "code") }

def cls (j : Json) : M Class := do
  pure { name := ← (← j.getObjVal? "name").getStr?, parent := ← opt (← j.getObjVal? "parent"),
         methods := ← list method (← j.getObjVal? "methods"), init := ← opt (← j.getObjVal? "init"),
         ctor := ← opt (← j.getObjVal? "ctor"), once := ← (← j.getObjVal? "once").getBool? }

def program (j : Json) : M Program := do
  pure { fns := ← array fn (← j.getObjVal? "fns"), classes := ← array cls (← j.getObjVal? "classes"),
         home := ← array nat (← j.getObjVal? "home") }

/-- A goal: the place, and the classes one of which an instance there has to be of. -/
def goal (j : Json) : M (PlaceId × List ClassId) := do
  match (← j.getArr?).toList with
  | [q, cs] => pure (← nat q, ← list nat cs)
  | _ => throw s!"not a goal: {j.compress}"

def aval (j : Json) : M AVal := do
  match (← j.getArr?).toList with
  | [.str "undef"] => pure .undef
  | [.str "const", k, t] => pure (.const (← prim k t))
  | [.str "prim", k] => pure (.prim (← kind k))
  | [.str "fn", f, x] => pure (.fn (← nat f) (← nat x))
  | [.str "cls", c] => pure (.cls (← nat c))
  | [.str "inst", c, s] => pure (.inst (← nat c) (← nat s))
  | [.str "obj", s] => pure (.obj (← nat s))
  | [.str "arr", s] => pure (.arr (← nat s))
  | [.str "outside"] => pure .outside
  | _ => throw s!"not a value: {j.compress}"

/-- The certificate: its values in a table, every set a list of places in it. -/
def cert (j : Json) : M Cert := do
  let vals ← array aval (← j.getObjVal? "vals")
  let val (j : Json) : M AVal := do
    match vals[← nat j]? with
    | some v => pure v
    | none => throw "a value that is not in the table"
  let set := list val
  let rows (name : String) : M (Array (List Json)) := do
    (← (← j.getObjVal? name).getArr?).mapM fun e => do pure (← e.getArr?).toList
  let wrong (name : String) : M Unit := throw s!"not an entry of `{name}`"
  let ctx (j : Json) : M (FnId × Ctx) := do
    match (← j.getArr?).toList with
    | [f, e] => pure (← nat f, ← nat e)
    | _ => throw "not a context"
  let mut enter := {}
  for e in ← rows "enter" do
    match e with
    | [x, n, f, e, a, y] => enter := enter.insert (← nat x, ← opt n, ← nat f, ← nat e, ← val a) (← nat y)
    | _ => wrong "enter"
  let mut site := {}
  for e in ← rows "site" do
    match e with
    | [x, n, s] => site := site.insert (← nat x, ← nat n) (← nat s)
    | _ => wrong "site"
  let mut place := {}
  for e in ← rows "place" do
    match e with
    | [x, q, s] => place := place.insert (← nat x, ← nat q) (← set s)
    | _ => wrong "place"
  let mut fields := {}
  for e in ← rows "field" do
    match e with
    | [a, .str k, s] =>
      let a ← val a
      fields := fields.insert a ((k, ← set s) :: fields.getD a [])
    | _ => wrong "field"
  let mut elems := {}
  for e in ← rows "elems" do
    match e with
    | [a, s] => elems := elems.insert (← val a) (← set s)
    | _ => wrong "elems"
  let mut evals := {}
  for e in ← rows "evals" do
    match e with
    | [c, xs] => evals := evals.insert (← nat c) (← list nat xs)
    | _ => wrong "evals"
  pure { ctxs := ← array ctx (← j.getObjVal? "ctxs"), enter, site, place, fields, elems, evals,
         thrown := ← set (← j.getObjVal? "thrown"), coerced := ← set (← j.getObjVal? "coerced") }

-- the program as it was understood

def ofNat (n : Nat) : Json := .num n
def ofNats (ns : List Nat) : Json := .arr (ns.map ofNat).toArray
def ofOpt : Option Nat → Json
  | some n => ofNat n
  | none => .null
def ofKind (k : PKind) : Json := .str ((kindNames.find? (·.2 = k)).map (·.1) |>.getD "?")
def row (op : String) (rest : List Json) : Json := .arr (.str op :: rest).toArray

def ofTest : Test → Json
  | .inst q => row "inst" [ofNat q]
  | .has k => row "has" [.str k]
  | .tag k q => row "tag" [.str k, ofNat q]
  | .arr => row "arr" []
  | .typeof t => row "typeof" [.str t]

def ofInstr : Instr → Json
  | .prim d k => row "prim" [ofNat d, ofKind k]
  | .const d q => row "const" [ofNat d, ofKind q.kind, .str q.text]
  | .undef d => row "undef" [ofNat d]
  | .op d args plus => row "op" [ofNat d, ofNats args, .bool plus]
  | .fn d f => row "fn" [ofNat d, ofNat f]
  | .cls d c sup => row "cls" [ofNat d, ofNat c, ofOpt sup]
  | .obj d => row "obj" [ofNat d]
  | .arr d => row "arr" [ofNat d]
  | .outside d => row "outside" [ofNat d]
  | .lib d args => row "lib" [ofNat d, ofNats args]
  | .copy d s => row "copy" [ofNat d, ofNat s]
  | .assume d s t b => row "assume" [ofNat d, ofNat s, ofTest t, .bool b]
  | .get d o k => row "get" [ofNat d, ofNat o, .str k]
  | .set o k s => row "set" [ofNat o, .str k, ofNat s]
  | .index d o i => row "index" [ofNat d, ofNat o, ofNat i]
  | .setIndex o i s => row "setIndex" [ofNat o, ofNat i, ofNat s]
  | .elem d o => row "elem" [ofNat d, ofNat o]
  | .putElem o s => row "putElem" [ofNat o, ofNat s]
  | .values d o => row "values" [ofNat d, ofNat o]
  | .coerce s => row "coerce" [ofNat s]
  | .call d f self args => row "call" [ofNat d, ofNat f, ofNat self, ofNats args]
  | .callm d o k args => row "callm" [ofNat d, ofNat o, .str k, ofNats args]
  | .new d f args => row "new" [ofNat d, ofNat f, ofNats args]
  | .super o c args => row "super" [ofNat o, ofNat c, ofNats args]
  | .throw s => row "throw" [ofNat s]
  | .catch d => row "catch" [ofNat d]
  | .norule w => row "norule" [.str w]

def ofProgram (p : Program) : Json :=
  .mkObj [
    ("fns", .arr (p.fns.map fun f => .mkObj [("name", .str f.name), ("self", ofNat f.self), ("params", ofNats f.params),
      ("ret", ofNat f.ret), ("code", .arr (f.code.map ofInstr))])),
    ("classes", .arr (p.classes.map fun c => .mkObj [("name", .str c.name), ("parent", ofOpt c.parent),
      ("methods", .arr (c.methods.map fun (k, f) => .arr #[.str k, ofNat f]).toArray), ("init", ofOpt c.init),
      ("ctor", ofOpt c.ctor), ("once", .bool c.once)])),
    ("home", .arr (p.home.map ofNat))]

end Touchstone.Json
