import Lean.Data.Json
import Touchstone.Kernel
/-!
# Reading a program, its certificate and its goals

Nothing here is proved: what the kernel is asked about is the program this file read. So it refuses whatever is not
exactly the form it expects, and `ofProgram` gives the program back as it was understood, which the tests compare with
what was sent (`touchstone-kernel echo`).

The input is JSON, a value to a line: the name of each part in a line of its own, and then its entries, some of them in
an array in each line, and an empty array behind the last. (As one value a large program's certificate would take several
times the memory that the kernel needs for it.)
-/
namespace Touchstone.Json

open Lean (Json)

abbrev M := Except String

/-- The value in the next line. -/
def line (h : IO.FS.Handle) : IO Json := do IO.ofExcept (Json.parse (← h.getLine))

/-- The next part has this name. -/
def part (h : IO.FS.Handle) (name : String) : IO Unit := do
  let j ← line h
  unless j == .str name do throw (.userError s!"`{name}` is not there, but {(j.compress.take 100)}")

/-- Goes through the entries of a part, up to its end. -/
partial def entries (h : IO.FS.Handle) (f : α → Json → M α) (a : α) : IO α := do
  let some_ ← IO.ofExcept (← line h).getArr?
  if some_.isEmpty then return a
  entries h f (← IO.ofExcept (some_.foldlM f a))

/-- All entries of the part with this name. -/
def all (h : IO.FS.Handle) (name : String) (f : Json → M α) : IO (Array α) := do
  part h name
  entries h (fun a j => do pure (a.push (← f j))) #[]

/-- The part with this name that is one value. -/
def one (h : IO.FS.Handle) (name : String) (f : Json → M α) : IO α := do
  part h name
  IO.ofExcept (f (← line h))

def nat (j : Json) : M Nat := j.getNat?
def opt (j : Json) : M (Option Nat) := if j.isNull then pure none else some <$> nat j
def optKey (j : Json) : M (Option String) := if j.isNull then pure none else some <$> j.getStr?
def list (f : Json → M α) (j : Json) : M (List α) := do (← j.getArr?).toList.mapM f
def array (f : Json → M α) (j : Json) : M (Array α) := do (← j.getArr?).mapM f

def kindNames : List (String × PKind) := [("num", .num), ("str", .str), ("bool", .bool), ("big", .big), ("sym", .sym)]

def kind (j : Json) : M PKind := do
  let s ← j.getStr?
  match kindNames.lookup s with
  | some k => pure k
  | none => throw s!"not a kind of primitive: {s}"

def prim (k t : Json) : M Prim := do pure ⟨← kind k, ← t.getStr?⟩

def numeric : List Json → M Numeric
  | [.str "bits", m, i] => do pure (.bits (← nat m) (← nat i))
  | [.str "least", n] => do pure (.least (← n.getInt?))
  | [.str "whole"] => pure .whole
  | j => throw s!"not what a number is asked: {(Json.arr j.toArray).compress}"

/-- What a number was asked, and what came out: `[true, "bits", 4, 4]`. -/
def answer (j : Json) : M Answer := do
  match (← j.getArr?).toList with
  | .bool b :: t => pure (← numeric t, b)
  | _ => throw s!"not an answer: {j.compress}"

def bitwiseNames : List (String × Bitwise) := [("or", .or), ("and", .and), ("xor", .xor)]

def bitwise (j : Json) : M Bitwise := do
  match bitwiseNames.lookup (← j.getStr?) with
  | some op => pure op
  | none => throw s!"not a bitwise operator: {j.compress}"

def propTest (j : Json) : M PropTest := do
  match (← j.getArr?).toList with
  | [.str "truthy"] => pure .truthy
  | [.str "typeof", .str t] => pure (.typeof t)
  | [.str "arr"] => pure .arr
  | [.str "inst", q] => pure (.inst (← nat q))
  | _ => throw s!"not a property test: {j.compress}"

def test (j : Json) : M Test := do
  match (← j.getArr?).toList with
  | [.str "inst", q] => pure (.inst (← nat q))
  | [.str "has", .str k] => pure (.has k)
  | [.str "tag", .str k, q] => pure (.tag k (← nat q))
  | [.str "same", q] => pure (.same (← nat q))
  | [.str "there", q] => pure (.there (← nat q))
  | .str "number" :: .str k :: t => pure (.number k (← numeric t))
  | [.str "prop", .str k, pt] => pure (.prop k (← propTest pt))
  | .str "value" :: t => pure (.value (← numeric t))
  | [.str "arr"] => pure .arr
  | [.str "sparse"] => pure .sparse
  | [.str "typeof", .str t] => pure (.typeof t)
  | [.str "truthy"] => pure .truthy
  | [.str "made", .str "outside"] => pure (.made .outside)
  | [.str "made", .str "shared"] => pure (.made .shared)
  | [.str "made", .str "literal"] => pure (.made .literal)
  | [.str "made", .str "function"] => pure (.made .function)
  | [.str "made", .str "numbers"] => pure (.made .numbers)
  | [.str "made", .str "prototype"] => pure (.made .prototype)
  | [.str "made", .str "theirs"] => pure (.made .theirs)
  | [.str "made", .str "library"] => pure (.made .library)
  | [.str "made", .str "maker"] => pure (.made .maker)
  | [.str "made", .str "bound"] => pure (.made .bound)
  | [.str "made", .str "typed"] => pure (.made .typed)
  | [.str "unsaid", .str k] => pure (.made (.unsaid k))
  | [.str "isa", t] => pure (.made (.isa (← nat t)))
  | [.str "born", .str k] => pure (.made (.born k))
  | [.str "body", f] => pure (.made (.body (← nat f)))
  | _ => throw s!"not a test: {j.compress}"

/-- The places of the arguments, and behind them that of the array whose elements follow, where there is one. -/
def args : List Json → M Args
  | [qs] => do pure ⟨← list nat qs, none⟩
  | [qs, m] => do pure ⟨← list nat qs, some (← nat m)⟩
  | _ => throw "not the arguments of a call"

def instr (j : Json) : M Instr := do
  match (← j.getArr?).toList with
  | [.str "prim", d, k] => pure (.prim (← nat d) (← kind k))
  | [.str "const", d, k, t] => pure (.const (← nat d) (← prim k t))
  | [.str "undef", d] => pure (.undef (← nat d))
  | [.str "null", d] => pure (.null (← nat d))
  | [.str "op", d, args, plus] => pure (.op (← nat d) (← list nat args) (← plus.getBool?))
  | [.str "bitwise", d, l, r, op] => pure (.bitwise (← nat d) (← nat l) (← nat r) (← bitwise op))
  | [.str "update", d, o, .str k, y, op] => pure (.update (← nat d) (← nat o) k (← nat y) (← bitwise op))
  | [.str "fn", d, f] => pure (.fn (← nat d) (← nat f))
  | [.str "cls", d, c, sup] => pure (.cls (← nat d) (← nat c) (← opt sup))
  | [.str "obj", d] => pure (.obj (← nat d) 0)
  | [.str "obj", d, sh] => pure (.obj (← nat d) (← nat sh))
  | [.str "arr", d] => pure (.arr (← nat d) 0 0)
  | [.str "arr", d, len] => pure (.arr (← nat d) (← nat len) 0)
  | [.str "arr", d, len, sh] => pure (.arr (← nat d) (← nat len) (← nat sh))
  | [.str "outside", d] => pure (.outside (← nat d))
  | [.str "typed", d, tid] => pure (.typed (← nat d) (← nat tid))
  | [.str "nums", d] => pure (.nums (← nat d))
  | [.str "lib", d, args] => pure (.lib (← nat d) (← list nat args))
  | [.str "copy", d, s] => pure (.copy (← nat d) (← nat s))
  | [.str "assume", d, s, t, b] => pure (.assume (← nat d) (← nat s) (← test t) (← b.getBool?))
  | [.str "get", d, o, .str k] => pure (.get (← nat d) (← nat o) k)
  | [.str "set", o, .str k, s] => pure (.set (← nat o) k (← nat s))
  | [.str "own", d, o, .str k] => pure (.own (← nat d) (← nat o) k)
  | [.str "accessor", d, o, k, b] => pure (.accessor (← nat d) (← nat o) (← optKey k) (← b.getBool?) false)
  | [.str "accessor", d, o, k, b, .bool up] => pure (.accessor (← nat d) (← nat o) (← optKey k) (← b.getBool?) up)
  | [.str "protoOf", d, o] => pure (.protoOf (← nat d) (← nat o))
  | [.str "relink", o, s] => pure (.relink (← nat o) (← nat s))
  | [.str "home", d, c] => pure (.home (← nat d) (← nat c))
  | [.str "target", d, o] => pure (.target (← nat d) (← nat o))
  | [.str "delete", o, k] => pure (.delete (← nat o) (← match k with | .null => pure none | k => some <$> k.getStr?))
  | [.str "shrink", o] => pure (.shrink (← nat o))
  | [.str "define", o, .str k, s] => pure (.define (← nat o) k (← nat s))
  | [.str "preset", o, .str k, s] => pure (.preset (← nat o) k (← nat s))
  | [.str "getter", o, .str k, s] => pure (.getter (← nat o) k (← nat s))
  | [.str "setter", o, .str k, s] => pure (.setter (← nat o) k (← nat s))
  | [.str "setter", o, .str k, s, .bool b] => pure (.setter (← nat o) k (← nat s) b)
  | [.str "getSuper", d, o, u, .str k] => pure (.getSuper (← nat d) (← nat o) (← nat u) k)
  | [.str "index", d, o, i] => pure (.index (← nat d) (← nat o) (← nat i) false)
  | [.str "index", d, o, i, .bool b] => pure (.index (← nat d) (← nat o) (← nat i) b)
  | [.str "setIndex", o, i, s] => pure (.setIndex (← nat o) (← nat i) (← nat s) false)
  | [.str "setIndex", o, i, s, .bool b] => pure (.setIndex (← nat o) (← nat i) (← nat s) b)
  | [.str "setIndex", o, i, s, .bool b, but] => pure (.setIndex (← nat o) (← nat i) (← nat s) b (← list (·.getStr?) but))
  | [.str "defineIndex", o, i, s] => pure (.defineIndex (← nat o) (← nat i) (← nat s))
  | [.str "accessorIndex", o, i, s, .bool get] => pure (.accessorIndex (← nat o) (← nat i) (← nat s) get)
  | [.str "elem", d, o] => pure (.elem (← nat d) (← nat o))
  | [.str "putElem", o, s] => pure (.putElem (← nat o) (← nat s))
  | [.str "putNamed", o, s] => pure (.putNamed (← nat o) (← nat s))
  | [.str "spread", o, s, drop, to] => pure (.spread (← nat o) (← nat s) (← nat drop) (← nat to))
  | [.str "assign", o, s, but] => pure (.assign (← nat o) (← nat s) (← list (·.getStr?) but))
  | [.str "values", d, o] => pure (.values (← nat d) (← nat o))
  | [.str "coerce", s] => pure (.coerce (← nat s))
  | .str "call" :: d :: f :: self :: as => pure (.call (← nat d) (← nat f) (← nat self) (← args as))
  | .str "callm" :: d :: o :: .str k :: as => pure (.callm (← nat d) (← nat o) k (← args as))
  | .str "callSuper" :: d :: o :: u :: .str k :: as => pure (.callSuper (← nat d) (← nat o) (← nat u) k (← args as))
  | .str "new" :: d :: f :: as => pure (.new (← nat d) (← nat f) (← args as))
  | .str "super" :: o :: c :: as => pure (.super (← nat o) (← nat c) (← args as))
  | [.str "throw", s] => pure (.throw (← nat s))
  | [.str "catch", d] => pure (.catch (← nat d))
  | [.str "norule", .str w] => pure (.norule w)
  | _ => throw s!"not an instruction: {j.compress}"

def member (j : Json) : M (Key × Member) := do
  match (← j.getArr?).toList with
  | [.str k, .str "method", f] => pure (k, .method (← nat f))
  | [.str k, .str "accessor", g, s] => pure (k, .accessor (← opt g) (← opt s))
  | _ => throw s!"not a member of a class: {j.compress}"

def makesNames : List (String × Makes) :=
  [("objects", .objects), ("nothing", .nothing), ("generators", .generators), ("library", .library), ("bound", .bound), ("unknown", .unknown)]

def makes (j : Json) : M Makes := do
  match makesNames.lookup (← j.getStr?) with
  | some m => pure m
  | none => throw s!"not what a function makes: {j.compress}"

def fn (j : Json) : M Fn := do
  pure { name := ← (← j.getObjVal? "name").getStr?, self := ← nat (← j.getObjVal? "self"),
         params := ← list nat (← j.getObjVal? "params"), rest := ← opt (← j.getObjVal? "rest"),
         ret := ← nat (← j.getObjVal? "ret"), code := ← array instr (← j.getObjVal? "code"),
         makes := ← makes (← j.getObjVal? "makes"),
         born := ← (match j.getObjVal? "born" with | .ok v => list (·.getStr?) v | .error _ => pure []) }

def flag (j : Json) (k : String) : Bool := ((j.getObjVal? k).toOption.bind (·.getBool?.toOption)).getD false

def cls (j : Json) : M Class := do
  pure { name := ← (← j.getObjVal? "name").getStr?, parent := ← opt (← j.getObjVal? "parent"),
         members := ← list member (← j.getObjVal? "members"), init := ← opt (← j.getObjVal? "init"),
         ctor := ← opt (← j.getObjVal? "ctor"), once := ← (← j.getObjVal? "once").getBool?,
         outside := ← (← j.getObjVal? "outside").getBool?, born := ← list (·.getStr?) (← j.getObjVal? "born"),
         -- (written only where there are some: a checker that knows of none sends none)
         statics := ← (match j.getObjVal? "statics" with | .ok v => list (·.getStr?) v | .error _ => pure []),
         library := flag j "library", hidden := flag j "hidden" }

def propEntry (j : Json) : M (Key × Bool × TypeId) := do
  match (← j.getArr?).toList with
  | [.str k, .bool opt, t] => pure (k, opt, ← nat t)
  | _ => throw s!"not an object type property: {j.compress}"

def madeNames : List (String × Made) :=
  [("outside", .outside), ("shared", .shared), ("literal", .literal), ("function", .function), ("numbers", .numbers), ("prototype", .prototype), ("theirs", .theirs), ("library", .library), ("maker", .maker), ("bound", .bound), ("typed", .typed)]

def made (j : Json) : M Made := do
  let s ← j.getStr?
  match madeNames.lookup s with
  | some m => pure m
  | none => throw s!"not a way to be made: {s}"

def ofMade (m : Made) : Json := .str ((madeNames.find? (·.2 = m)).map (·.1) |>.getD "?")

def ty (j : Json) : M Ty := do
  match (← j.getArr?).toList with
  | [.str "any"] => pure .any
  | [.str "never"] => pure .never
  | [.str "undef"] => pure .undef
  | [.str "null"] => pure .null
  | [.str "object"] => pure .object
  | [.str "prim", k] => pure (.prim (← kind k))
  | [.str "lit", k, t] => pure (.lit (← prim k t))
  | [.str "like", ts] => pure (.like (← list answer ts))
  | [.str "cls", cs] => pure (.cls (← list nat cs) none)
  | [.str "cls", cs, sh] => pure (.cls (← list nat cs) (← opt sh))
  | [.str "arr", elem] => pure (.arr (← nat elem))
  | [.str "tuple", elems, rest] => pure (.tuple (← list nat elems) (← opt rest))
  | [.str "obj", props, idx] => pure (.obj (← list propEntry props) (← opt idx))
  | [.str "fn", thisTy, params, rest, ret] => pure (.fn (← nat thisTy) (← list nat params) (← opt rest) (← nat ret))
  | [.str "fn", thisTy, params, rest, ret, to] => pure (.fn (← nat thisTy) (← list nat params) (← opt rest) (← nat ret) (← list nat to))
  | [.str "made", m] => pure (.made (← made m))
  | [.str "ctor", cs] => pure (.ctor (← list nat cs))
  | [.str "union", ts] => pure (.union (← list nat ts))
  | [.str "inter", ts] => pure (.inter (← list nat ts))
  | _ => throw s!"not a type: {j.compress}"

def program (h : IO.FS.Handle) : IO Program := do
  pure { fns := ← all h "fns" fn, classes := ← all h "classes" cls, home := ← all h "home" nat, hint := (← all h "hint" nat)[0]?,
         out := ← one h "out" nat, kept := ← one h "kept" nat, given := ← one h "given" nat, shapes := ← all h "shapes" (list (·.getStr?)),
         types := ← all h "types" ty }

/-- A goal: the place, and the declared type ID it must satisfy. -/
def goal (j : Json) : M (PlaceId × TypeId) := do
  match (← j.getArr?).toList with
  | [q, tid] => pure (← nat q, ← nat tid)
  | _ => throw s!"not a goal: {j.compress}"

def aval (j : Json) : M AVal := do
  match (← j.getArr?).toList with
  | [.str "undef"] => pure .undef
  | [.str "null"] => pure .null
  | [.str "const", k, t] => pure (.const (← prim k t))
  | [.str "prim", k] => pure (.prim (← kind k))
  | .str "prim" :: .str "num" :: t :: ts => do pure (.like (← (t :: ts).mapM answer))
  | [.str "fn", f, x] => pure (.fn (← nat f) (← nat x))
  | [.str "cls", c] => pure (.cls (← nat c))
  | [.str "inst", c, s] => pure (.inst (← nat c) (← nat s))
  | [.str "proto", c] => pure (.proto (← nat c))
  | [.str "obj", s] => pure (.obj 0 (← nat s))
  | [.str "obj", s, sh] => pure (.obj (← nat sh) (← nat s))
  | [.str "arr", s] => pure (.arr 0 0 (← nat s))
  | [.str "arr", s, len] => pure (.arr (← nat len) 0 (← nat s))
  | [.str "arr", s, len, sh] => pure (.arr (← nat len) (← nat sh) (← nat s))
  | [.str "nums"] => pure (.nums 0)
  | [.str "nums", s] => pure (.nums (← nat s))
  | [.str "outside"] => pure .outside
  | [.str "typed", tid] => pure (.typed (← nat tid))
  | [.str "shared"] => pure .shared
  | _ => throw s!"not a value: {j.compress}"

/-- The certificate: its values in a table, the sets of them in another. (What has one set in the certificate has one list
in memory, which `sub` sees.) -/
def cert (h : IO.FS.Handle) : IO Cert := do
  let vals ← all h "vals" aval
  let val (j : Json) : M AVal := do
    match vals[← nat j]? with
    | some v => pure v
    | none => throw "a value that is not in the table"
  let sets ← all h "sets" (list val)
  let set (j : Json) : M (List AVal) := do
    match sets[← nat j]? with
    | some s => pure s
    | none => throw "a set that is not in the table"
  let rows {α : Type} (name : String) (f : α → List Json → Option (M α)) (a : α) : IO α := do
    part h name
    entries h (fun a j => do (f a (← j.getArr?).toList).getD (throw s!"not an entry of `{name}`: {j.compress}")) a
  let named (name : String) : IO (Std.HashMap AVal (List (Key × List AVal))) := rows name (fun m r => match r with
    | [a, .str k, s] => some do let a ← val a; let s ← set s; pure (m.insert a ((k, s) :: m.getD a []))
    | _ => none) {}
  let ctxs ← rows "ctxs" (fun a r => match r with
    | [f, e] => some do pure (a.push (← nat f, ← nat e))
    | _ => none) #[]
  let enter ← rows "enter" (fun m r => match r with
    | [x, n, f, e, a, y] => some do let a ← val a; let y ← nat y; pure (m.alter (← nat x, ← opt n, ← nat f, ← nat e) fun own => some ((own.getD {}).insert a y))
    | _ => none) {}
  let outer ← rows "outer" (fun m r => match r with
    | [f, e, y] => some do pure (m.insert (← nat f, ← nat e) (← nat y))
    | _ => none) {}
  let site ← rows "site" (fun m r => match r with
    | [x, n, s] => some do pure (m.insert (← nat x, ← nat n) (← nat s))
    | _ => none) {}
  let place ← rows "place" (fun m r => match r with
    | [x, q, s] => some do pure (m.insert (← nat x, ← nat q) (← set s))
    | _ => none) {}
  let of (name : String) : IO (Std.HashMap AVal (List AVal)) := rows name (fun m r => match r with
    | [a, s] => some do pure (m.insert (← val a) (← set s))
    | _ => none) {}
  let fields ← named "field"
  let elems ← of "elems"
  let anys ← of "anys"
  let getters ← named "getters"
  let setters ← named "setters"
  let links ← of "links"
  let finds ← of "finds"
  let thrown ← one h "thrown" set
  let coerced ← one h "coerced" set
  let evals ← rows "evals" (fun m r => match r with
    | [c, xs] => some do pure (m.insert (← nat c) (← list nat xs))
    | _ => none) {}
  let deleted ← rows "deleted" (fun m r => match r with
    | [a, ks] => some do pure (m.insert (← val a) (← list optKey ks))
    | _ => none) {}
  let shrunk ← one h "shrunk" set
  let apart ← rows "apart" (fun m r => match r with
    | [a, ks] => some do pure (m.insert (← val a) (← list (·.getStr?) ks))
    | _ => none) {}
  let below ← rows "below" (fun m r => match r with
    | [a, b] => some do pure (m.insert (← nat a, ← nat b))
    | _ => none) ∅
  let apartTypes ← rows "apartTypes" (fun m r => match r with
    | [a, b, n] => some do pure (m.insert (← nat a, ← nat b) (← nat n))
    | _ => none) {}
  pure { ctxs, enter, outer, site, place, fields, elems, anys, apart, getters, setters, links, finds, thrown, coerced, evals, deleted, shrunk, below, apartTypes }

-- the program as it was understood

def ofNat (n : Nat) : Json := .num n
def ofNats (ns : List Nat) : Json := .arr (ns.map ofNat).toArray
def ofOpt : Option Nat → Json
  | some n => ofNat n
  | none => .null
def ofKind (k : PKind) : Json := .str ((kindNames.find? (·.2 = k)).map (·.1) |>.getD "?")
def row (op : String) (rest : List Json) : Json := .arr (.str op :: rest).toArray

def ofNumeric : Numeric → List Json
  | .bits m i => [.str "bits", ofNat m, ofNat i]
  | .least n => [.str "least", .num ⟨n, 0⟩]
  | .whole => [.str "whole"]

def ofAnswer (t : Answer) : Json := .arr (.bool t.2 :: ofNumeric t.1).toArray

def ofBitwise (op : Bitwise) : Json := .str ((bitwiseNames.find? (·.2 = op)).map (·.1) |>.getD "?")

def ofPropTest : PropTest → Json
  | .truthy => row "truthy" []
  | .typeof t => row "typeof" [.str t]
  | .arr => row "arr" []
  | .inst q => row "inst" [ofNat q]

def ofTest : Test → Json
  | .inst q => row "inst" [ofNat q]
  | .has k => row "has" [.str k]
  | .tag k q => row "tag" [.str k, ofNat q]
  | .same q => row "same" [ofNat q]
  | .there q => row "there" [ofNat q]
  | .number k t => row "number" (.str k :: ofNumeric t)
  | .prop k pt => row "prop" [.str k, ofPropTest pt]
  | .value t => row "value" (ofNumeric t)
  | .arr => row "arr" []
  | .sparse => row "sparse" []
  | .typeof t => row "typeof" [.str t]
  | .truthy => row "truthy" []
  | .made (.unsaid k) => row "unsaid" [.str k]
  | .made (.isa t) => row "isa" [ofNat t]
  | .made (.born k) => row "born" [.str k]
  | .made (.body f) => row "body" [ofNat f]
  | .made m => row "made" [.str (match m with
      | .outside => "outside" | .literal => "literal" | .function => "function" | .numbers => "numbers"
      | .prototype => "prototype" | .theirs => "theirs" | .library => "library" | .maker => "maker" | .bound => "bound" | .typed => "typed"
      | .shared => "shared" | .unsaid _ => "unsaid" | .isa _ => "isa" | .born _ => "born" | .body _ => "body")]

def ofArgs (as : Args) : List Json := ofNats as.fixed :: as.more.toList.map ofNat

def ofInstr : Instr → Json
  | .prim d k => row "prim" [ofNat d, ofKind k]
  | .const d q => row "const" [ofNat d, ofKind q.kind, .str q.text]
  | .undef d => row "undef" [ofNat d]
  | .null d => row "null" [ofNat d]
  | .op d args plus => row "op" [ofNat d, ofNats args, .bool plus]
  | .bitwise d l r op => row "bitwise" [ofNat d, ofNat l, ofNat r, ofBitwise op]
  | .update d o k y op => row "update" [ofNat d, ofNat o, .str k, ofNat y, ofBitwise op]
  | .fn d f => row "fn" [ofNat d, ofNat f]
  | .cls d c sup => row "cls" [ofNat d, ofNat c, ofOpt sup]
  | .obj d sh => row "obj" (if sh = 0 then [ofNat d] else [ofNat d, ofNat sh])
  | .arr d len sh => row "arr" (if sh != 0 then [ofNat d, ofNat len, ofNat sh] else if len = 0 then [ofNat d] else [ofNat d, ofNat len])
  | .outside d => row "outside" [ofNat d]
  | .typed d tid => row "typed" [ofNat d, ofNat tid]
  | .nums d => row "nums" [ofNat d]
  | .lib d args => row "lib" [ofNat d, ofNats args]
  | .copy d s => row "copy" [ofNat d, ofNat s]
  | .assume d s t b => row "assume" [ofNat d, ofNat s, ofTest t, .bool b]
  | .get d o k => row "get" [ofNat d, ofNat o, .str k]
  | .set o k s => row "set" [ofNat o, .str k, ofNat s]
  | .own d o k => row "own" [ofNat d, ofNat o, .str k]
  | .accessor d o k b up => row "accessor" ([ofNat d, ofNat o, (match k with | some k => .str k | none => .null), .bool b] ++ if up then [.bool true] else [])
  | .protoOf d o => row "protoOf" [ofNat d, ofNat o]
  | .relink o s => row "relink" [ofNat o, ofNat s]
  | .home d c => row "home" [ofNat d, ofNat c]
  | .target d o => row "target" [ofNat d, ofNat o]
  | .delete o k => row "delete" [ofNat o, match k with | some k => .str k | none => .null]
  | .shrink o => row "shrink" [ofNat o]
  | .define o k s => row "define" [ofNat o, .str k, ofNat s]
  | .preset o k s => row "preset" [ofNat o, .str k, ofNat s]
  | .getter o k s => row "getter" [ofNat o, .str k, ofNat s]
  | .setter o k s b => row "setter" (if b then [ofNat o, .str k, ofNat s, .bool true] else [ofNat o, .str k, ofNat s])
  | .getSuper d o u k => row "getSuper" [ofNat d, ofNat o, ofNat u, .str k]
  | .index d o i b => row "index" (if b then [ofNat d, ofNat o, ofNat i, .bool true] else [ofNat d, ofNat o, ofNat i])
  | .setIndex o i s b but => row "setIndex" ([ofNat o, ofNat i, ofNat s] ++ if !but.isEmpty then [.bool b, .arr (but.map .str).toArray] else if b then [.bool true] else [])
  | .defineIndex o i s => row "defineIndex" [ofNat o, ofNat i, ofNat s]
  | .accessorIndex o i s get => row "accessorIndex" [ofNat o, ofNat i, ofNat s, .bool get]
  | .elem d o => row "elem" [ofNat d, ofNat o]
  | .putElem o s => row "putElem" [ofNat o, ofNat s]
  | .putNamed o s => row "putNamed" [ofNat o, ofNat s]
  | .spread o s drop to => row "spread" [ofNat o, ofNat s, ofNat drop, ofNat to]
  | .assign o s but => row "assign" [ofNat o, ofNat s, .arr (but.map .str).toArray]
  | .values d o => row "values" [ofNat d, ofNat o]
  | .coerce s => row "coerce" [ofNat s]
  | .call d f self as => row "call" (ofNat d :: ofNat f :: ofNat self :: ofArgs as)
  | .callm d o k as => row "callm" (ofNat d :: ofNat o :: .str k :: ofArgs as)
  | .callSuper d o u k as => row "callSuper" (ofNat d :: ofNat o :: ofNat u :: .str k :: ofArgs as)
  | .new d f as => row "new" (ofNat d :: ofNat f :: ofArgs as)
  | .super o c as => row "super" (ofNat o :: ofNat c :: ofArgs as)
  | .throw s => row "throw" [ofNat s]
  | .catch d => row "catch" [ofNat d]
  | .norule w => row "norule" [.str w]

def ofMember : Member → List Json
  | .method f => [.str "method", ofNat f]
  | .accessor g s => [.str "accessor", ofOpt g, ofOpt s]

def ofTy : Ty → Json
  | .any => row "any" []
  | .never => row "never" []
  | .undef => row "undef" []
  | .null => row "null" []
  | .object => row "object" []
  | .prim k => row "prim" [ofKind k]
  | .lit q => row "lit" [ofKind q.kind, .str q.text]
  | .like ts => row "like" [.arr (ts.map ofAnswer).toArray]
  | .cls cs none => row "cls" [ofNats cs]
  | .cls cs (some sh) => row "cls" [ofNats cs, ofNat sh]
  | .arr elem => row "arr" [ofNat elem]
  | .tuple elems rest => row "tuple" [ofNats elems, ofOpt rest]
  | .obj props idx => row "obj" [.arr (props.map fun (k, opt, pt) => .arr #[.str k, .bool opt, ofNat pt]).toArray, ofOpt idx]
  | .fn thisTy params rest ret to => row "fn" ([ofNat thisTy, ofNats params, ofOpt rest, ofNat ret] ++ if to.isEmpty then [] else [ofNats to])
  | .made m => row "made" [ofMade m]
  | .ctor cs => row "ctor" [ofNats cs]
  | .union ts => row "union" [ofNats ts]
  | .inter ts => row "inter" [ofNats ts]

def ofProgram (p : Program) : Json :=
  .mkObj [
    ("fns", .arr (p.fns.map fun f => .mkObj ([("name", .str f.name), ("self", ofNat f.self), ("params", ofNats f.params),
      ("rest", ofOpt f.rest), ("ret", ofNat f.ret), ("code", .arr (f.code.map ofInstr)),
      ("makes", .str ((makesNames.find? (·.2 = f.makes)).map (·.1) |>.getD "?"))] ++
      (if f.born.isEmpty then [] else [("born", .arr (f.born.map (.str ·)).toArray)])))),
    ("classes", .arr (p.classes.map fun c => Json.mkObj ([("name", .str c.name), ("parent", ofOpt c.parent),
      ("members", .arr (c.members.map fun (k, m) => .arr (.str k :: ofMember m).toArray).toArray), ("init", ofOpt c.init),
      ("ctor", ofOpt c.ctor), ("once", .bool c.once), ("outside", .bool c.outside),
      ("born", .arr (c.born.map (.str ·)).toArray)] ++ (if c.statics.isEmpty then [] else [("statics", .arr (c.statics.map (.str ·)).toArray)]) ++ (if c.library then [("library", Json.bool true)] else []) ++
      (if c.hidden then [("hidden", Json.bool true)] else [])))),
    ("home", .arr (p.home.map ofNat)), ("hint", ofNats p.hint.toList), ("out", ofNat p.out), ("kept", ofNat p.kept), ("given", ofNat p.given),
    ("shapes", .arr (p.shapes.map fun ks => .arr (ks.map .str).toArray)),
    ("types", .arr (p.types.map ofTy))]

end Touchstone.Json
