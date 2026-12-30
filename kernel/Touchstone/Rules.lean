import Touchstone.Tables
/-!
# The rules: which value can stand where

This file is what a reader has to agree with. `May p φ` says that `φ` can come to be in some run of the program `p`.
There is one rule for each thing a JavaScript program can do with a value, and nothing about how any of it is decided:
the kernel (`Kernel.lean`) is one way to decide, and `Sound.lean` proves that it leaves out nothing these rules allow.

Every call is an activation of its own, with places of its own. Beyond that the rules keep no order: a place of an
activation, or a property, holds every value it ever held, so what they allow is more than any one run does.

That the rules are JavaScript's is not proved. It is tested: programs run under Node with what stands at their places
recorded, and all of it has to be in what the kernel accepted.
-/
namespace Touchstone

/-- What is not said here of a number whose text is no whole one (`1.5`, `1e21`, `NaN`): what 32 bits make of it, and what it is
at least. Only that this is always the same, and that what is at least 5 is at least 4. The proof holds however it may be. -/
class Numbers where
  word : String → Nat
  least : String → Int → Bool
  down : ∀ s m n, n ≤ m → least s m = true → least s n = true

variable [Numbers]

mutual

/-- One run of a function's body. It is known by how it came to be, so two calls that differ in nothing of this are one
here, and share their places. -/
inductive Act where
  /-- the module's own -/
  | main
  /-- what instruction `n` of activation `a` calls: function `f`, which was made in activation `env`, with `self` for
  `this`. (`n` is none where no instruction does: a value is turned into a primitive.) -/
  | call (a : Act) (n : Option Nat) (f : FnId) (env : Act) (self : Value)

inductive Value where
  | undef
  | null
  | prim (p : Prim)
  /-- the function's value that activation `env` has made -/
  | fn (f : FnId) (env : Act)
  /-- the class value of the `i`-th evaluation of the class statement -/
  | cls (c : ClassId) (i : Nat)
  /-- an instance made by that evaluation's class value: the `j`-th that instruction `n` of activation `a` has made -/
  | inst (c : ClassId) (i : Nat) (a : Act) (n j : Nat)
  /-- the prototype of the instances of that evaluation's class value -/
  | proto (c : ClassId) (i : Nat)
  | obj (sh : ShapeId) (a : Act) (n j : Nat)
  | arr (len : Nat) (sh : ShapeId) (a : Act) (n j : Nat)
  /-- an array of numbers of the library's -/
  | nums (a : Act) (n j : Nat)
  /-- an object or a function of the library or of data that came in: it refers to nothing the program made -/
  | outside (i : Nat)
  /-- an external object constrained only by contract `tid` -/
  | typed (tid : TypeId) (i : Nat)
  /-- one of the library's own things, into which others look: `Object.prototype`, `Array`, `Math` -/
  | shared (i : Nat)

end

/-- The function that runs. -/
def Act.fn : Act → FnId
  | .main => 0
  | .call _ _ f _ _ => f

/-- Whose place `q` is for the code that runs in an activation: its own, or that of an activation around it. -/
def Program.at (p : Program) (q : PlaceId) : Act → Act
  | .main => .main
  | .call a n f env self => if p.homeOf q = f then .call a n f env self else p.at q env

namespace Value

def sort : Value → VSort
  | undef => .undef
  | null => .null
  | prim q => .prim q.kind
  | fn f _ => .fn f
  | cls c _ => .cls c
  | inst c _ _ _ _ => .inst c
  | proto c _ => .proto c
  | obj sh _ _ _ => .obj sh
  | arr len sh _ _ _ => .arr len sh
  | nums _ _ _ => .nums
  | outside _ => .outside
  | typed tid _ => .typed tid
  | shared _ => .shared

def plain (v : Value) : Bool := v.sort.plain

/-- Some primitive of the kind: nobody knows which. -/
def anyOf (v : Value) (k : PKind) : Bool :=
  match v with
  | prim q => q.made k
  | _ => false

/-- No primitive, or one that can be made as the program runs. -/
def fine (v : Value) : Bool :=
  match v with
  | prim q => q.made q.kind
  | _ => true

def foreign (v : Value) : Bool := v.sort.foreign && v.fine

/-- Is it undefined, null, or a primitive that can be made as the program runs? -/
def flat (v : Value) : Bool :=
  match v with
  | undef | null => true
  | prim _ => v.fine
  | _ => false

/-- What a method gives that gives primitives: one of its kinds, or undefined where it may. -/
def givenBy (v : Value) (k : Key) : Bool :=
  match v with
  | undef => (givenKinds k).2
  | prim q => (givenKinds k).1.contains q.kind && q.made q.kind
  | _ => false

/-- Is this the name that the value spells as an index? (Of a boolean it is not asked which it is. An object spells what
its `toString` gives.) -/
def spells : Value → Key → Bool
  | prim q, k => if q.kind = .bool then k = "true" || k = "false" else q.text = k
  | undef, k => k = "undefined"
  | null, k => k = "null"
  -- (the text that an object gives when it is asked is made then)
  | _, k => maySpell .str k

/-- May `a === b` come out as `truth`? Where the rules cannot tell (two objects, two symbols) it
may be either. `NaN` is equal to nothing. -/
def mayEq (a b : Value) (truth : Bool) : Bool :=
  match a, b with
  | prim x, prim y =>
    if x.kind = .sym && y.kind = .sym then true
    else (decide (x = y) && !(x.kind = .num && x.text = "NaN")) == truth
  | undef, undef | null, null => truth
  | undef, _ | _, undef | null, _ | _, null | prim _, _ | _, prim _ => !truth
  | _, _ => true

/-- Is the primitive value truthy (`Boolean(q)`)? -/
def _root_.Touchstone.Prim.truthy (q : Prim) : Bool :=
  match q.kind with
  | .bool => q.text == "true"
  | .str => !q.text.isEmpty
  | .num => q.text != "0" && q.text != "-0" && q.text != "NaN"
  | .big => q.text != "0" && q.text != "-0"
  | .sym => true

/-- May `Boolean(v)` come out as `truth`? -/
def mayTruthy (v : Value) (truth : Bool) : Bool :=
  match v with
  | undef | null => !truth
  | prim q => q.truthy == truth
  | outside _ => true
  | _ => truth

/-- What 32 bits make of the number. -/
def _root_.Touchstone.Prim.word (q : Prim) : Nat := (q.int.map bits32).getD (Numbers.word q.text)

/-- What the number answers. -/
def _root_.Touchstone.Prim.says (q : Prim) : Numeric → Bool
  | .bits mask is => decide (q.word &&& mask = is)
  | .least n => (q.int.map fun m => decide (n ≤ m)).getD (Numbers.least q.text n)
  | .whole => (q.int.map isInt32).getD false

/-- May the value come out of the test as `truth`? Undefined and null are 0 to `&`; to `>=` undefined is NaN (always false)
and null is 0; and neither is the number that `|` makes of it. (What is no number is made one first, and nobody says which.) -/
def mayNumber (v : Value) (t : Numeric) (truth : Bool) : Bool :=
  match v with
  | undef => match t with | .bits _ is => decide (is = 0) == truth | .least _ | .whole => !truth
  | null => match t with | .bits _ is => decide (is = 0) == truth | .least n => decide (n ≤ 0) == truth | .whole => !truth
  | prim q => if q.kind = .num then q.says t == truth else true
  | _ => true

/-- May a bitwise operator make the 32 bits `m` of the value? Undefined and null are 0 to it. What is no number is made one
first, and nobody says which. -/
def hasWord (v : Value) (m : Nat) : Prop :=
  match v with
  | undef | null => m = 0
  | prim q => q.kind = .num → m = q.word
  | _ => True

/-- May `q` come of the two? The number that has the 32 bits which they make; a bigint of two bigints. (A bigint and a number
throw.) -/
def _root_.Touchstone.Bitwise.Gives (op : Bitwise) (v w : Value) (q : Prim) : Prop :=
  (q.made .num = true ∧ v.sort ≠ .prim .big ∧ w.sort ≠ .prim .big ∧ ∃ m n, v.hasWord m ∧ w.hasWord n ∧ op.of m n < 4294967296 ∧ q = .ofWord (op.of m n)) ∨
  (v.sort.mayBig = true ∧ w.sort.mayBig = true ∧ q.made .big = true)

/-- Does a concrete value match one non-`any` inhabitant of a type contract? -/
def matchesInhabit (v : Value) : Inhabit → Prop
  | .undef => v = .undef
  | .null => v = .null
  | .prim k => v.anyOf k = true
  | .const q => v = .prim q
  | .typed t => ∃ i, v = .typed t i

/-- Does indexing an array of sort `s` by concrete value `x` definitely hit an initial element `k < len`? -/
def arrHit (s : VSort) (x : Value) : Option Key :=
  match s, x with
  | .arr len _, .prim q => if q.kind = .num && isIndexBelow q.text len then some q.text else none
  | _, _ => none

end Value

/-- The class whose chain an instance or a prototype finds what is above it in: its own. -/
def Value.chainOf : Value → Option ClassId
  | .inst c _ _ _ _ => some c
  | .proto c _ => some c
  | _ => none

/-- What `Object.getPrototypeOf` gives of the value, and `__proto__` reads, where the program has not made another one its
prototype: an instance's class's prototype, the prototype or the class above, or one of the library's. (An object may have been
made with none, and something from outside may have a property of that name itself, as `JSON.parse` makes one; of undefined and
null it throws.) -/
def Program.protoGives (p : Program) : Value → Value → Prop
  -- (its own class's, or that of another evaluation: see `relinkOf`)
  | .inst c _ _ _ _, w => ∃ i, w = .proto c i
  | .proto c _, w => (∃ q j, p.parent c = some q ∧ w = .proto q j) ∨ (p.parent c = none ∧ w.sort = .shared)
  | .cls c _, w => (∃ q j, p.parent c = some q ∧ w = .cls q j) ∨ (p.parent c = none ∧ w.sort = .shared)
  | .undef, _ | .null, _ => False
  | .obj _ _ _ _, w => w.sort = .shared ∨ w = .null
  | .outside _, w | .typed _ _, w | .shared _, w => w.foreign = true ∨ w.sort = .shared
  | _, w => w.sort = .shared

/-- Under this name an array has lost none of what it has had from its beginning on, but it may have holes behind that: one who goes through it may
find nothing at a place. No property has this name. -/
def holes : Key := "\uE001holes"

/-- What can come to be in a run. -/
inductive Fact where
  | runs (a : Act)
  /-- the value stands at the activation's place -/
  | stands (a : Act) (q : PlaceId) (v : Value)
  /-- the object's own property holds the value; an array's elements are properties under their indices -/
  | field (o : Value) (k : Key) (v : Value)
  /-- the object itself has an accessor: the function `g` made in `env` -/
  | hasGetter (o : Value) (k : Key) (g : FnId) (env : Act)
  | hasSetter (o : Value) (k : Key) (g : FnId) (env : Act)
  /-- reading the object's property calls that function, and storing it calls that function -/
  | getter (o : Value) (k : Key) (g : FnId) (env : Act)
  | setter (o : Value) (k : Key) (g : FnId) (env : Act)
  /-- who looks for the property in `o` may get to this getter, or setter, that the program has defined on some object. (What a class declares for its
  instances is on none.) -/
  | sees (o : Value) (k : Key) (get : Bool) (g : FnId) (env : Act)
  /-- the program has made `q`, or null, the prototype of `o` (or `o`, a prototype, has lost something, which is looked for in
  the one above it) -/
  | relinked (o q : Value)
  /-- so it has of `o` or of a prototype above that: what `o` has not itself it may find in `q`, or not at all -/
  | finds (o q : Value)
  /-- and that is what stands above it, with what that finds in its turn -/
  | above (o q : Value)
  /-- reading the property `k` of `o` gives `v` -/
  | read (o : Value) (k : Key) (v : Value)
  | thrown (v : Value)
  /-- the value is turned into a primitive -/
  | coerced (v : Value)
  /-- the activation has evaluated the class statement, and so has made the class's functions -/
  | evaluated (c : ClassId) (a : Act)
  /-- activation `a` calls the method `k` that `o` has, with `self` for `this` (`o` itself, but for `super.k()` and a method that
  `o` is asked for by what finds it there) and what stands at its places `args`; the result goes to its `d` -/
  | invoke (a : Act) (n : Option Nat) (o self : Value) (k : Key) (args : Args) (d : Option PlaceId)
  /-- it calls the function `f` made in `env`, with `self` for `this` -/
  | call (a : Act) (n : Option Nat) (f : FnId) (env : Act) (self : Value) (args : Args) (d : Option PlaceId)
  /-- it calls `g`, code from outside or a function of the library's that nobody knows more of -/
  | handed (g : Value) (a : Act) (self : Value) (args : Args) (d : Option PlaceId)
  /-- the value goes out to code from outside -/
  | gone (v : Value)
  /-- the value goes to somebody of whom a type says what they do with it: to the place `q` of the module's own -/
  | given (q : PlaceId) (v : Value)
  /-- code from outside may give the value: from a call, or as what something of its own has -/
  | comes (v : Value)
  /-- the object may have lost property `k` (or any property where `k = none`) by deletion, setter replacement or escape -/
  | deleted (o : Value) (k : Option Key)
  /-- the array may have had its length reduced (`pop`, `shift`, `splice`, `.length = 0`) without necessarily becoming sparse -/
  | shrunk (o : Value)
  /-- something the rules do not cover happens: nothing can be said of the program -/
  | unknown

open Fact

/-- `q` holds `v` for the code that runs in `a`. -/
abbrev Program.holds (p : Program) (a : Act) (q : PlaceId) (v : Value) : Fact := .stands (p.at q a) q v

inductive May (p : Program) : Fact → Prop where
  | main : May p (runs .main)
  -- values are made
  | prim {a n d k q} : May p (runs a) → p.instr a.fn n = some (.prim d k) → q.made k = true →
      May p (p.holds a d (.prim q))
  | const {a n d q} : May p (runs a) → p.instr a.fn n = some (.const d q) → May p (p.holds a d (.prim q))
  | undef {a n d} : May p (runs a) → p.instr a.fn n = some (.undef d) → May p (p.holds a d .undef)
  | null {a n d} : May p (runs a) → p.instr a.fn n = some (.null d) → May p (p.holds a d .null)
  /-- a number comes of what is no bigint, all of it: a bigint and a number throw -/
  | opNum {a n d args plus q} {v : PlaceId → Value} : May p (runs a) → p.instr a.fn n = some (.op d args plus) →
      (plus = true → ∀ x y, args ≠ [x, y]) → (∀ x ∈ args, May p (p.holds a x (v x))) → (∀ x ∈ args, (v x).sort ≠ .prim .big) →
      q.made .num = true → May p (p.holds a d (.prim q))
  /-- a text and anything are a text -/
  | opAdd {a n d x y v w q} : May p (runs a) → p.instr a.fn n = some (.op d [x, y] true) → May p (p.holds a x v) →
      May p (p.holds a y w) → v.sort ≠ .prim .str → w.sort ≠ .prim .str → v.sort ≠ .prim .big → w.sort ≠ .prim .big → q.made .num = true →
      May p (p.holds a d (.prim q))
  /-- (a bigint comes of bigints alone) -/
  | opBig {a n d args plus q} {v : PlaceId → Value} : May p (runs a) → p.instr a.fn n = some (.op d args plus) →
      (∀ x ∈ args, May p (p.holds a x (v x))) → (∀ x ∈ args, (v x).sort.mayBig = true) → q.made .big = true →
      May p (p.holds a d (.prim q))
  | opStr {a n d args x v q} : May p (runs a) → p.instr a.fn n = some (.op d args true) → x ∈ args →
      May p (p.holds a x v) → v.sort.mayStr = true → q.made .str = true → May p (p.holds a d (.prim q))
  | bitwise {a n d x y op v w q} : May p (runs a) → p.instr a.fn n = some (.bitwise d x y op) → May p (p.holds a x v) →
      May p (p.holds a y w) → op.Gives v w q → May p (p.holds a d (.prim q))
  | fn {a n d g} : May p (runs a) → p.instr a.fn n = some (.fn d g) → May p (p.holds a d (.fn g a))
  /-- a function that makes objects has one for them to inherit from, and that has the function for its `constructor`, unless it
  gets another at once -/
  | fnProto {a n d g j} : May p (runs a) → p.instr a.fn n = some (.fn d g) → p.hasProto g = true →
      May p (field (.fn g a) "prototype" (.obj 0 a n j))
  | fnMade {a n d g j} : May p (runs a) → p.instr a.fn n = some (.fn d g) → p.hasProto g = true →
      May p (field (.obj 0 a n j) "constructor" (.fn g a))
  | cls {a n d c sup i} : May p (runs a) → p.instr a.fn n = some (.cls d c sup) → (p.once c = true → i = 0) →
      May p (p.holds a d (.cls c i))
  | clsMade {a n d c sup} : May p (runs a) → p.instr a.fn n = some (.cls d c sup) → May p (evaluated c a)
  /-- `extends` is followed by something that is not the class the program text names -/
  | clsUnknown {a n d c s v} : May p (runs a) → p.instr a.fn n = some (.cls d c (some s)) → May p (p.holds a s v) →
      (∀ q i, p.parent c = some q → v ≠ .cls q i) → May p unknown
  | obj {a n d sh j} : May p (runs a) → p.instr a.fn n = some (.obj d sh) → May p (p.holds a d (.obj sh a n j))
  | arr {a n d len sh j} : May p (runs a) → p.instr a.fn n = some (.arr d len sh) → May p (p.holds a d (.arr len sh a n j))
  /-- something that the library makes, or has: its own, or what has gone out before -/
  | outside {a n d v} : May p (runs a) → p.instr a.fn n = some (.outside d) → v.foreign = true → May p (p.holds a d v)
  | outsideBack {a n d v} : May p (runs a) → p.instr a.fn n = some (.outside d) → May p (.stands .main p.out v) →
      May p (p.holds a d v)
  /-- an external value satisfying contract `tid` -/
  | typedVal {a n d tid h v} : May p (runs a) → p.instr a.fn n = some (.typed d tid) →
      h ∈ (inhabitOf p tid).2 → v.matchesInhabit h → May p (p.holds a d v)
  | typedAny {a n d tid v} : May p (runs a) → p.instr a.fn n = some (.typed d tid) →
      (inhabitOf p tid).1 = true → May p (comes v) → May p (p.holds a d v)
  | nums {a n d j} : May p (runs a) → p.instr a.fn n = some (.nums d) → May p (p.holds a d (.nums a n j))
  | lib {a n d args v} : May p (runs a) → p.instr a.fn n = some (.lib d args) → May p (comes v) → May p (p.holds a d v)
  /-- what the library is handed that the program made is code from outside's from then on -/
  | libHands {a n d args x w} : May p (runs a) → p.instr a.fn n = some (.lib d args) → x ∈ args →
      May p (p.holds a x w) → w.plain = false → May p (gone w)
  | libHandsNumsBuf {a n d args x v k w} : May p (runs a) → p.instr a.fn n = some (.lib d args) → x ∈ args →
      May p (p.holds a x v) → v.sort = .nums → (k = "buffer" ∨ k = "parent") → May p (field v k w) → w.plain = false → May p (gone w)
  /-- it may give back one of its own -/
  | libShared {a n d args x w} : May p (runs a) → p.instr a.fn n = some (.lib d args) → x ∈ args →
      May p (p.holds a x w) → w.sort = .shared → May p (p.holds a d w)
  -- Code from outside. What has gone out to it stands at the place `p.out` from then on, but for what it has in any case;
  -- what it may do with all that is written out by the lowering, for that place
  | goneHas {v} : May p (gone v) → v.foreign = false → May p (.stands .main p.out v)
  /-- what has gone to somebody whose type is known stands at that place. (It comes back from there where the lowering says so.) -/
  | givenHas {q v} : May p (given q v) → v.foreign = false ∨ asks p q = true → May p (.stands .main q v)
  /-- what it gives is its own -/
  | comesNew {v} : v.foreign = true → May p (comes v)
  /-- or has gone out to it before -/
  | comesBack {v} : May p (.stands .main p.out v) → May p (comes v)
  /-- or is what the library keeps -/
  | comesKept {v} : May p (.stands .main p.kept v) → May p (comes v)
  | handedSelf {g a self args d} : May p (handed g a self args d) → May p (given (takesAt p (callTo p g.sort) 0) self)
  | handedArg {g a self args d i x w} : May p (handed g a self args d) → args.fixed[i]? = some x → May p (p.holds a x w) →
      May p (given (takesAt p (callTo p g.sort) (i + 1)) w)
  /-- What is not handed over is undefined, but for what the last place is for: that is nothing then. -/
  | handedNone {g a self args d i} : May p (handed g a self args d) → args.fixed.length < i → i + 1 < (callTo p g.sort).length →
      May p (given (takesAt p (callTo p g.sort) i) .undef)
  /-- (which of those behind them it is nobody asks) -/
  | handedMore {g a self args d m u k w i} : May p (handed g a self args d) → args.more = some m → May p (p.holds a m u) →
      May p (field u k w) → args.fixed.length ≤ i → May p (given (takesAt p (callTo p g.sort) (i + 1)) w)
  | handedGives {g a self args d v} : May p (handed g a self args (some d)) →
      (∀ tid i, g = .typed tid i → callRet p tid = none) → May p (comes v) → May p (p.holds a d v)
  | handedTypedVal {tid i a self args d retTid h v} : May p (handed (.typed tid i) a self args (some d)) →
      callRet p tid = some retTid → h ∈ (inhabitOf p retTid).2 → v.matchesInhabit h → May p (p.holds a d v)
  | handedTypedAny {tid i a self args d retTid v} : May p (handed (.typed tid i) a self args (some d)) →
      callRet p tid = some retTid → (inhabitOf p retTid).1 = true → May p (comes v) → May p (p.holds a d v)
  /-- one of the library's own, but which? `Object.defineProperty` is among them, and `Function` -/
  | handedShared {g a self args d} : May p (handed g a self args d) → g.sort = .shared → May p unknown
  -- and go from place to place
  | copy {a n d s v} : May p (runs a) → p.instr a.fn n = some (.copy d s) → May p (p.holds a s v) → May p (p.holds a d v)
  | assumeInst {a n d s q b v e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.inst q) b) →
      May p (p.holds a s v) → May p (p.holds a q e) → mayInst p v.sort e.sort b = true → May p (p.holds a d v)
  | assumeTag {a n d s k q b v w e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.tag k q) b) →
      May p (p.holds a s v) → May p (read v k w) → May p (p.holds a q e) → w.mayEq e b = true →
      (b = true → w.sort.toldApart e.sort = true → w = e) → May p (p.holds a d v)
  /-- code from outside that has the class may have made something of its own an instance of it: a proxy of one is -/
  | assumeInstOut {a n d s q b v e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.inst q) b) →
      May p (p.holds a s v) → May p (p.holds a q e) → v.sort.isOutside = true → May p (.stands .main p.out e) →
      May p (p.holds a d v)
  /-- what the tag is cannot be said, so neither who passes the test -/
  | assumeTagUnknown {a n d s k q b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.tag k q) b) →
      May p (p.holds a s v) → readOf p v.sort k = .unknown → May p unknown
  /-- what a getter gives this time is not what it gave when it was asked -/
  | assumeTagGetter {a n d s k q b v g e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.tag k q) b) →
      May p (p.holds a s v) → May p (getter v k g e) → May p (p.holds a d v)
  | assumeSame {a n d s q b v e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.same q) b) →
      May p (p.holds a s v) → May p (p.holds a q e) → v.mayEq e b = true →
      -- (an object or an array that is made has one name, so what equals it has the same; and it is no instance)
      (b = true → v.sort.toldApart e.sort = true → v = e) → May p (p.holds a d v)
  | assumeValue {a n d s t b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.value t) b) →
      May p (p.holds a s v) → v.mayNumber t b = true → May p (p.holds a d v)
  | assumeThere {a n d s q b v e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.there q) b) →
      May p (p.holds a s v) → May p (p.holds a q e) → May p (p.holds a d v)
  | assumeNumber {a n d s k t b v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.number k t) b) →
      May p (p.holds a s v) → May p (read v k w) → w.mayNumber t b = true → May p (p.holds a d v)
  | assumeNumberUnknown {a n d s k t b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.number k t) b) →
      May p (p.holds a s v) → readOf p v.sort k = .unknown → May p unknown
  | assumeNumberGetter {a n d s k t b v g e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.number k t) b) →
      May p (p.holds a s v) → May p (getter v k g e) → May p (p.holds a d v)
  | assumeHas {a n d s k b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) b) →
      May p (p.holds a s v) → mayHave p v.sort k b = true → May p (p.holds a d v)
  | assumeHasDeleted {a n d s k v q} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) false) →
      May p (p.holds a s v) → May p (deleted v q) → (q = some k ∨ q = none) → readOf p v.sort k = .born ∨ readOf p v.sort k = .typedRead →
      May p (p.holds a d v)
  | assumeHasShrunk {a n d s k v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) false) →
      May p (p.holds a s v) → May p (shrunk v) → readOf p v.sort k = .born → May p (p.holds a d v)
  | assumeHasOwn {a n d s k v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) true) →
      May p (p.holds a s v) → May p (field v k w) → May p (p.holds a d v)
  | assumeHasGetter {a n d s k v g e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) true) →
      May p (p.holds a s v) → May p (getter v k g e) → May p (p.holds a d v)
  | assumeHasSetter {a n d s k v g e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) true) →
      May p (p.holds a s v) → May p (setter v k g e) → May p (p.holds a d v)
  | assumeHasInherited {a n d s k v c c' j w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) true) →
      May p (p.holds a s v) → v.chainOf = some c → c' ∈ p.chain c → May p (field (.proto c' j) k w) →
      May p (p.holds a d v)
  /-- what `instanceof` says where the program has changed what is above the thing is seen from that; what `in` says nobody follows -/
  | assumeInstFound {a n d s q b v e w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.inst q) b) →
      May p (p.holds a s v) → May p (p.holds a q e) → May p (above v w) → mayFindInst p w.sort e.sort b = true → May p (p.holds a d v)
  | assumeHasFound {a n d s k b v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.has k) b) →
      May p (p.holds a s v) → May p (finds v w) → May p (p.holds a d v)
  | assumeArr {a n d s b v} : May p (runs a) → p.instr a.fn n = some (.assume d s .arr b) → May p (p.holds a s v) →
      mayArr p v.sort b = true → May p (p.holds a d v)
  /-- (only an array that something has been taken out of, or that has been stored into behind its end, has a hole) -/
  | assumeSparse {a n d s v q} : May p (runs a) → p.instr a.fn n = some (.assume d s .sparse true) →
      May p (p.holds a s v) → v.sort.isArr = true → May p (deleted v q) → May p (p.holds a d v)
  | assumeDense {a n d s v} : May p (runs a) → p.instr a.fn n = some (.assume d s .sparse false) →
      May p (p.holds a s v) → May p (p.holds a d v)
  | assumeTypeof {a n d s t b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.typeof t) b) →
      May p (p.holds a s v) → mayTypeof p v.sort t b = true → May p (p.holds a d v)
  | assumeTruthy {a n d s b v} : May p (runs a) → p.instr a.fn n = some (.assume d s .truthy b) →
      May p (p.holds a s v) → v.mayTruthy b = true → May p (p.holds a d v)
  | assumePropTruthy {a n d s k b v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k .truthy) b) →
      May p (p.holds a s v) → May p (read v k w) → w.mayTruthy b = true → May p (p.holds a d v)
  | assumePropTypeof {a n d s k t b v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k (.typeof t)) b) →
      May p (p.holds a s v) → May p (read v k w) → mayTypeof p w.sort t b = true → May p (p.holds a d v)
  | assumePropArr {a n d s k b v w} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k .arr) b) →
      May p (p.holds a s v) → May p (read v k w) → mayArr p w.sort b = true → May p (p.holds a d v)
  | assumePropInst {a n d s k q b v w e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k (.inst q)) b) →
      May p (p.holds a s v) → May p (read v k w) → May p (p.holds a q e) → mayInst p w.sort e.sort b = true →
      May p (p.holds a d v)
  | assumePropInstOut {a n d s k q b v w e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k (.inst q)) b) →
      May p (p.holds a s v) → May p (read v k w) → May p (p.holds a q e) → w.sort.isOutside = true →
      May p (.stands .main p.out e) → May p (p.holds a d v)
  | assumePropInstFound {a n d s k q b v w e u} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k (.inst q)) b) →
      May p (p.holds a s v) → May p (read v k w) → May p (p.holds a q e) → May p (above w u) → mayFindInst p u.sort e.sort b = true →
      May p (p.holds a d v)
  | assumePropUnknown {a n d s k pt b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k pt) b) →
      May p (p.holds a s v) → readOf p v.sort k = .unknown → May p unknown
  | assumePropGetter {a n d s k pt b v g e} : May p (runs a) → p.instr a.fn n = some (.assume d s (.prop k pt) b) →
      May p (p.holds a s v) → May p (getter v k g e) → May p (p.holds a d v)
  | assumeMade {a n d s m b v} : May p (runs a) → p.instr a.fn n = some (.assume d s (.made m) b) →
      May p (p.holds a s v) → isMade p v.sort m = b → May p (p.holds a d v)
  -- prototypes that the program changes
  | relink {a n o s v w} : May p (runs a) → p.instr a.fn n = some (.relink o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → relinkOf p v.sort w.sort = .links → May p (relinked v w)
  | relinkUnknown {a n o s v w} : May p (runs a) → p.instr a.fn n = some (.relink o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → relinkOf p v.sort w.sort = .unknown → May p unknown
  | findsOwn {o q} : May p (relinked o q) → May p (finds o q)
  | findsAbove {o c c' j q} : o.chainOf = some c → c' ∈ p.chain c → May p (relinked (.proto c' j) q) → May p (finds o q)
  | aboveFound {o q} : May p (finds o q) → May p (above o q)
  | aboveMore {o q r} : May p (above o q) → May p (finds q r) → May p (above o r)
  -- properties by name
  /-- (where there is nothing above `q`, that is what reading it gives) -/
  | readFound {o q k v} : May p (finds o q) → inheritsAt p o.sort k = true → May p (read q k v) → May p (read o k v)
  /-- (and the thing no longer finds what it did, its class's `constructor` for one) -/
  | readLost {o q k} : isSharp k = false → May p (finds o q) → inheritsAt p o.sort k = true → May p (read o k .undef)
  | getterFound {o q k g e} : May p (finds o q) → May p (getter q k g e) → May p (getter o k g e)
  | setterFound {o q k g e} : May p (finds o q) → May p (setter q k g e) → May p (setter o k g e)
  /-- (a class's `prototype` is not to be stored over) -/
  | readOwn {o k v} : readOf p o.sort k ≠ .proto → May p (field o k v) → May p (read o k v)
  | readMethod {c i b m j k q g e} : p.method c k = some (q, g) → May p (evaluated q e) →
      May p (read (.inst c i b m j) k (.fn g e))
  | readAbsent {o k} : isSharp k = false → readOf p o.sort k = .own → May p (read o k .undef)
  | readLibrary {o k v} : readOf p o.sort k = .library → v.sort = .outside ∨ v = .undef → May p (read o k v)
  /-- (or another evaluation's: see `relinkOf`) -/
  | readMade {c i b m j i' k} : readOf p (.inst c) k = .made → May p (read (.inst c i b m j) k (.cls c i'))
  /-- a prototype has the class's methods, and its `constructor` is the class -/
  | readMethodProto {c i k q g e} : p.method c k = some (q, g) → May p (evaluated q e) →
      May p (read (.proto c i) k (.fn g e))
  | readMadeProto {c i k} : readOf p (.proto c) k = .made → May p (read (.proto c i) k (.cls c i))
  | readProto {c i k} : readOf p (.cls c) k = .proto → May p (read (.cls c i) k (.proto c i))
  | readNum {o k v} : readOf p o.sort k = .num → v.anyOf .num = true → May p (read o k v)
  | readSize {o k v} : readOf p o.sort k = .size → v.anyOf .num = true ∨ v = .undef → May p (read o k v)
  | readNone {o k} : readOf p o.sort k = .absent → May p (read o k .undef)
  | readPlain {o k v} : readOf p o.sort k = .plain → v.foreign = true → May p (read o k v)
  | readShared {o k v} : sharedAt p o.sort k = true → v.sort = .shared → May p (read o k v)
  /-- (such code may put any of it on an array of numbers, under a name) -/
  | readOut {o k v} : readOf p o.sort k = .plain → o.sort = .outside ∨ o.sort = .nums ∧ numsGiven k = true → May p (comes v) →
      May p (read o k v)
  | readTypedOpt {tid i k opt pt} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .known opt pt →
      opt = true → May p (read (.typed tid i) k .undef)
  | readTypedVal {tid i k opt pt h v} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .known opt pt →
      h ∈ (inhabitOf p pt).2 → v.matchesInhabit h → May p (read (.typed tid i) k v)
  | readTypedKnownAny {tid i k opt pt v} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .known opt pt →
      (inhabitOf p pt).1 = true → May p (comes v) → May p (read (.typed tid i) k v)
  | readTypedNum {tid i k v} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .num →
      v.anyOf .num = true → May p (read (.typed tid i) k v)
  | readTypedSize {tid i k v} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .size →
      v.anyOf .num = true ∨ v = .undef → May p (read (.typed tid i) k v)
  | readTypedAbsent {tid i k} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .absent →
      May p (read (.typed tid i) k .undef)
  | readTypedAny {tid i k v} : readOf p (.typed tid) k = .typedRead → propRead p tid k = .any →
      May p (comes v) → May p (read (.typed tid i) k v)
  | readStatic {o k v} : readOf p o.sort k = .static → v.foreign = true → May p (read o k v)
  /-- a class has what the classes above it have -/
  | readAbove {c i c' j k v} : readOf p (.cls c) k ≠ .proto → c' ∈ p.chain c → May p (field (.cls c' j) k v) →
      May p (read (.cls c i) k v)
  /-- an instance and a prototype find what the prototypes of their class and of those above it have been given -/
  | readInherited {o c c' j k v} : o.chainOf = some c → c' ∈ p.chain c → inheritsAt p o.sort k = true →
      May p (field (.proto c' j) k v) → May p (read o k v)
  -- a born property that may have been deleted (or escaped) may read undefined or fall back to its prototypes;
  -- an array that may have been made sparse (deleted, escaped, or assigned by index/non-zero length) may iterate undefined holes;
  -- an array that may have been shrunk (`pop`, `shift`, `splice`, `.length = 0`) loses its initial-length guarantee without becoming sparse
  /-- (what somebody hands over loses it as well, whatever its type says) -/
  | deleteOwn {a n o k v} : May p (runs a) → p.instr a.fn n = some (.delete o k) → May p (p.holds a o v) →
      v.sort.told = true → May p (deleted v k)
  /-- (a property that was there has no value any more, but for one that a getter given with it gives) -/
  | deleteSetter {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.setter o k s false) → May p (p.holds a o v) →
      v.sort.bag = true → May p (deleted v (some k))
  | deleteAccessorIndex {a n o i s v} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s false) →
      May p (p.holds a o v) → v.sort.bag = true → May p (deleted v none)
  | deleteGone {v} : May p (.stands .main p.out v) → v.sort.bag = true ∨ v.sort.isArr = true → May p (deleted v none)
  | shrinkArr {a n o v} : May p (runs a) → p.instr a.fn n = some (.shrink o) → May p (p.holds a o v) →
      v.sort.isArr = true → May p (shrunk v)
  | setArrLengthShrink {a n o s v} : May p (runs a) → p.instr a.fn n = some (.set o "length" s) →
      May p (p.holds a o v) → May p (p.holds a s (.prim ⟨.num, "0"⟩)) → v.sort.isArr = true → May p (shrunk v)
  | deleteArrSetLength {a n o s v w} : May p (runs a) → p.instr a.fn n = some (.set o "length" s) →
      May p (p.holds a o v) → May p (p.holds a s w) → v.sort.isArr = true → w ≠ .prim ⟨.num, "0"⟩ →
      May p (deleted v none)
  | deleteArrSet {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      v.sort.isArr = true → namesElement k = true → May p (deleted v none)
  /-- (not under the number of an element that the array has had from its beginning on, unless it has been made shorter. What is stored further out
  leaves what there has been from the beginning where it is, and holes behind that) -/
  | deleteArrSetIndexElem {a n o i s ib but v x} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → v.sort.isArr = true → indexOf v.sort x.sort = .elem →
      (ib = false ∨ x.sort ≠ .prim .num) → Value.arrHit v.sort x = none → May p (deleted v (some holes))
  | deleteArrSetIndexShrunk {a n o i s ib but v x} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → v.sort.isArr = true → indexOf v.sort x.sort = .elem →
      (ib = false ∨ x.sort ≠ .prim .num) → May p (shrunk v) → May p (deleted v none)
  | deleteArrSetIndexKey {a n o i s ib but v x k} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → v.sort.isArr = true → indexOf v.sort x.sort = .key →
      x.spells k = true → (namesElement k = true ∨ k = "length") → May p (deleted v none)
  | deleteArrDefine {a n o k s v len sh} : May p (runs a) → p.instr a.fn n = some (.define o k s) →
      May p (p.holds a o v) → v.sort = .arr len sh → namesElement k = true → isIndexBelow k len = false →
      May p (deleted v none)
  | deleteArrDefineIndex {a n o i s v x} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → v.sort.isArr = true → May p (deleted v none)
  | readDeleted {o d k} : isSharp k = false → May p (deleted o d) → (d = some k ∨ d = none) → readOf p o.sort k = .born →
      May p (read o k .undef)
  | readTypedLost {tid i d k opt pt} : isSharp k = false → May p (deleted (.typed tid i) d) → (d = some k ∨ d = none) →
      readOf p (.typed tid) k = .typedRead → propRead p tid k = .known opt pt → May p (read (.typed tid i) k .undef)
  | readShrunk {o k} : isSharp k = false → May p (shrunk o) → readOf p o.sort k = .born → May p (read o k .undef)
  | readDeletedMember {o d k} : isSharp k = false → May p (deleted o d) → (d = some k ∨ d = none) → readOf p o.sort k = .member →
      May p (read o k .undef)
  | readDeletedProtoMember {o d c c' j k} : isSharp k = false → o.chainOf = some c → c' ∈ p.chain c →
      May p (deleted (.proto c' j) d) → (d = some k ∨ d = none) → readOf p o.sort k = .member →
      May p (read o k .undef)
  | readDeletedStatic {c i c' j d k} : isSharp k = false → c' ∈ p.chain c → May p (deleted (.cls c' j) d) → (d = some k ∨ d = none) →
      readOf p (.cls c) k = .member → May p (read (.cls c i) k .undef)
  | readDeletedInherited {o d c c' j k v} : isSharp k = false → May p (deleted o d) → (d = some k ∨ d = none) →
      o.chainOf = some c → c' ∈ p.chain c → readOf p o.sort k = .born →
      May p (field (.proto c' j) k v) → May p (read o k v)
  | readDeletedFound {o d q k v} : isSharp k = false → May p (deleted o d) → (d = some k ∨ d = none) →
      May p (finds o q) → readOf p o.sort k = .born → May p (read q k v) → May p (read o k v)
  -- accessors
  | getterOf {c i b m j k q g e} : p.getter c k = some (q, g) → May p (evaluated q e) →
      May p (getter (.inst c i b m j) k g e)
  | setterOf {c i b m j k q g e} : p.setter c k = some (q, g) → May p (evaluated q e) →
      May p (setter (.inst c i b m j) k g e)
  /-- the class's accessors are the prototype's, and run with it for `this` there -/
  | getterOfProto {c i k q g e} : p.getter c k = some (q, g) → May p (evaluated q e) → May p (getter (.proto c i) k g e)
  | setterOfProto {c i k q g e} : p.setter c k = some (q, g) → May p (evaluated q e) → May p (setter (.proto c i) k g e)
  | getterMade {a n o k s v g e} : May p (runs a) → p.instr a.fn n = some (.getter o k s) → May p (p.holds a o v) →
      accessorOn p v.sort k = true → May p (p.holds a s (.fn g e)) → May p (hasGetter v k g e)
  | getterOut {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.getter o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.isOutside = true → May p (gone w)
  | getterUnknown {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.getter o k s) → May p (p.holds a o v) →
      accessorOn p v.sort k = false → v.sort.isOutside = false → May p unknown
  | setterMade {a n o k s b v g e} : May p (runs a) → p.instr a.fn n = some (.setter o k s b) → May p (p.holds a o v) →
      accessorOn p v.sort k = true → May p (p.holds a s (.fn g e)) → May p (hasSetter v k g e)
  | setterOut {a n o k s b v w} : May p (runs a) → p.instr a.fn n = some (.setter o k s b) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.isOutside = true → May p (gone w)
  | setterUnknown {a n o k s b v} : May p (runs a) → p.instr a.fn n = some (.setter o k s b) → May p (p.holds a o v) →
      accessorOn p v.sort k = false → v.sort.isOutside = false → May p unknown
  | getterOwn {o k g e} : May p (hasGetter o k g e) → May p (getter o k g e)
  | setterOwn {o k g e} : May p (hasSetter o k g e) → May p (setter o k g e)
  | getterAbove {c i c' j k g e} : c' ∈ p.chain c → May p (hasGetter (.cls c' j) k g e) →
      May p (getter (.cls c i) k g e)
  | setterAbove {c i c' j k g e} : c' ∈ p.chain c → May p (hasSetter (.cls c' j) k g e) →
      May p (setter (.cls c i) k g e)
  | getterInherited {o c c' j k g e} : o.chainOf = some c → c' ∈ p.chain c → May p (hasGetter (.proto c' j) k g e) →
      May p (getter o k g e)
  | setterInherited {o c c' j k g e} : o.chainOf = some c → c' ∈ p.chain c → May p (hasSetter (.proto c' j) k g e) →
      May p (setter o k g e)
  | get {a n d o k v w} : May p (runs a) → p.instr a.fn n = some (.get d o k) → May p (p.holds a o v) →
      May p (read v k w) → May p (p.holds a d w)
  | getCalls {a n d o k v g e} : May p (runs a) → p.instr a.fn n = some (.get d o k) → May p (p.holds a o v) →
      May p (getter v k g e) → May p (call a (some n) g e v ⟨[], none⟩ (some d))
  | getUnknown {a n d o k v} : May p (runs a) → p.instr a.fn n = some (.get d o k) → May p (p.holds a o v) →
      readOf p v.sort k = .unknown → May p unknown
  | set {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .field → May p (field v k w)
  /-- the object has a property of its own there, and the accessor of its class is not asked -/
  | setOwn {a n o k s v u w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .accessor → May p (field v k u) → May p (field v k w)
  /-- nor is it where the program has made something else the prototype, which may have none -/
  | setFound {a n o k s v q w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .accessor → May p (finds v q) → May p (field v k w)
  /-- nor where it has given a prototype above a value under the name: that may stand in the accessor's place -/
  | setInherited {a n o k s v c c' j u w} : May p (runs a) → p.instr a.fn n = some (.set o k s) →
      May p (p.holds a o v) → May p (p.holds a s w) → storeOf p v.sort k = .accessor → v.chainOf = some c →
      c' ∈ p.chain c → May p (field (.proto c' j) k u) → May p (field v k w)
  | setCalls {a n o k s v g e} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (setter v k g e) → May p (call a (some n) g e v ⟨[s], none⟩ none)
  | setLength {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .length → May p (coerced w)
  /-- (what a read would not give anyway, or somebody could call) -/
  | setFlat {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .flat → w.flat = false → May p unknown
  | setOut {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .out ∨ storeOf p v.sort k = .typedStore → May p (given (takenBy p v.sort) w)
  | setTypedField {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → storeOf p v.sort k = .typedStore → May p (field v k w)
  | setUnknown {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.set o k s) → May p (p.holds a o v) →
      storeOf p v.sort k = .unknown → May p unknown
  -- `o.k |= y`: one object is read and stored into
  | updateGives {a n d o k y op v u w q} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → May p (read v k u) → May p (p.holds a y w) → op.Gives u w q → May p (p.holds a d (.prim q))
  | updateField {a n d o k y op v u w q} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → May p (read v k u) → May p (p.holds a y w) → op.Gives u w q →
      storeOf p v.sort k = .field ∨ storeOf p v.sort k = .typedStore → May p (field v k (.prim q))
  /-- (an accessor, an index of an array and the like have no rule here: the lowering writes them as a read and a store) -/
  | updateUnknown {a n d o k y op v} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → storeOf p v.sort k ≠ .field → storeOf p v.sort k ≠ .throws →
      storeOf p v.sort k ≠ .out → storeOf p v.sort k ≠ .typedStore → May p unknown
  | updateUnread {a n d o k y op v} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → readOf p v.sort k = .unknown → May p unknown
  | updateGetter {a n d o k y op v g e} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → May p (getter v k g e) → May p unknown
  | updateSetter {a n d o k y op v g e} : May p (runs a) → p.instr a.fn n = some (.update d o k y op) →
      May p (p.holds a o v) → May p (setter v k g e) → May p unknown
  /-- what an object's own accessor is made of: its getter or its setter, under the name or under any -/
  | accessorGet {a n d o k v k' g e} : May p (runs a) → p.instr a.fn n = some (.accessor d o k true false) →
      May p (p.holds a o v) → k.all (· == k') = true → May p (hasGetter v k' g e) → May p (p.holds a d (.fn g e))
  | accessorSet {a n d o k v k' g e} : May p (runs a) → p.instr a.fn n = some (.accessor d o k false false) →
      May p (p.holds a o v) → k.all (· == k') = true → May p (hasSetter v k' g e) → May p (p.holds a d (.fn g e))
  /-- and what those are made of that it has or finds -/
  | accessorUp {a n d o k b v k' g e} : May p (runs a) → p.instr a.fn n = some (.accessor d o k b true) →
      May p (p.holds a o v) → k.all (· == k') = true → May p (sees v k' b g e) → May p (p.holds a d (.fn g e))
  | seesGetter {o k g e} : May p (hasGetter o k g e) → May p (sees o k true g e)
  | seesSetter {o k g e} : May p (hasSetter o k g e) → May p (sees o k false g e)
  | seesGetterAbove {o c c' j k g e} : o.chainOf = some c → c' ∈ p.chain c → May p (hasGetter (.proto c' j) k g e) →
      May p (sees o k true g e)
  | seesSetterAbove {o c c' j k g e} : o.chainOf = some c → c' ∈ p.chain c → May p (hasSetter (.proto c' j) k g e) →
      May p (sees o k false g e)
  | seesGetterStatic {c i c' j k g e} : c' ∈ p.chain c → May p (hasGetter (.cls c' j) k g e) → May p (sees (.cls c i) k true g e)
  | seesSetterStatic {c i c' j k g e} : c' ∈ p.chain c → May p (hasSetter (.cls c' j) k g e) → May p (sees (.cls c i) k false g e)
  | seesFound {o q k b g e} : May p (finds o q) → May p (sees q k b g e) → May p (sees o k b g e)
  | own {a n d o k v w} : May p (runs a) → p.instr a.fn n = some (.own d o k) → May p (p.holds a o v) →
      May p (field v k w) → May p (p.holds a d w)
  | protoOf {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.protoOf d o) → May p (p.holds a o v) →
      p.protoGives v w → May p (p.holds a d w)
  | protoOfFound {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.protoOf d o) → May p (p.holds a o v) →
      May p (relinked v w) → May p (p.holds a d w)
  | ownShared {a n d o k v w} : May p (runs a) → p.instr a.fn n = some (.own d o k) → May p (p.holds a o v) →
      v.sort = .shared → w.foreign = true ∨ w.sort = .shared → May p (p.holds a d w)
  | accessorShared {a n d o k b up v w} : May p (runs a) → p.instr a.fn n = some (.accessor d o k b up) →
      May p (p.holds a o v) → v.sort = .shared → w.sort = .shared → May p (p.holds a d w)
  | valuesShared {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.values d o) → May p (p.holds a o v) →
      v.sort = .shared → w.foreign = true ∨ w.sort = .shared → May p (p.holds a d w)
  | protoOfOut {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.protoOf d o) → May p (p.holds a o v) →
      v.sort.isOutside = true → May p (comes w) → May p (p.holds a d w)
  /-- what the instances of these inherit from is another object of the library's than the class's prototype -/
  | protoOfHidden {a n d o c i b m j w} : May p (runs a) → p.instr a.fn n = some (.protoOf d o) →
      May p (p.holds a o (.inst c i b m j)) → p.isHidden c = true → w.sort = .shared → May p (p.holds a d w)
  /-- What a prototype has lost is looked for in the one above it, or is nowhere. That is what `relinked` says as well (for
  every name, which is more than there is) -/
  | deleteProto {a n o k v q j} : May p (runs a) → p.instr a.fn n = some (.delete o k) → May p (p.holds a o v) →
      lossOf p v.sort k = .above (some q) → May p (relinked v (.proto q j))
  | deleteTop {a n o k v} : May p (runs a) → p.instr a.fn n = some (.delete o k) → May p (p.holds a o v) →
      lossOf p v.sort k = .above none → May p (relinked v .null)
  | deleteUnknown {a n o k v} : May p (runs a) → p.instr a.fn n = some (.delete o k) → May p (p.holds a o v) →
      lossOf p v.sort k = .unknown → May p unknown
  /-- what a prototype has itself: its class's methods, and their accessors -/
  | ownProto {a n d o k c i q g e} : May p (runs a) → p.instr a.fn n = some (.own d o k) → May p (p.holds a o (.proto c i)) →
      p.method c k = some (q, g) → May p (evaluated q e) → May p (p.holds a d (.fn g e))
  | valuesProto {a n d o k c i q g e} : May p (runs a) → p.instr a.fn n = some (.values d o) →
      May p (p.holds a o (.proto c i)) → p.method c k = some (q, g) → May p (evaluated q e) → May p (p.holds a d (.fn g e))
  | accessorGetProto {a n d o k up c i k' q g e} : May p (runs a) → p.instr a.fn n = some (.accessor d o k true up) →
      May p (p.holds a o (.proto c i)) → k.all (· == k') = true → p.getter c k' = some (q, g) → May p (evaluated q e) →
      May p (p.holds a d (.fn g e))
  | accessorSetProto {a n d o k up c i k' q g e} : May p (runs a) → p.instr a.fn n = some (.accessor d o k false up) →
      May p (p.holds a o (.proto c i)) → k.all (· == k') = true → p.setter c k' = some (q, g) → May p (evaluated q e) →
      May p (p.holds a d (.fn g e))
  | define {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.define o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → definesOn p v.sort k = true → May p (field v k w)
  | defineOut {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.define o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.isOutside = true → May p (gone w)
  | defineTypedField {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.define o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.isTyped = true → May p (field v k w)
  | defineUnknown {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.define o k s) → May p (p.holds a o v) →
      definesOn p v.sort k = false → v.sort.isOutside = false → May p unknown
  -- what the library has given one of its classes, which the program's definitions may not
  | preset {a n o k s v w} : May p (runs a) → p.instr a.fn n = some (.preset o k s) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.bag = true → May p (field v k w)
  | presetUnknown {a n o k s v} : May p (runs a) → p.instr a.fn n = some (.preset o k s) → May p (p.holds a o v) →
      v.sort.bag = false → May p unknown
  /-- the prototype of the class, or of another evaluation of its statement, whose methods have the same text -/
  | home {a n d c i} : May p (runs a) → p.instr a.fn n = some (.home d c) → May p (p.holds a d (.proto c i))
  /-- (in a constructor `this` is nothing else) -/
  | target {a n d o c i b m j} : May p (runs a) → p.instr a.fn n = some (.target d o) →
      May p (p.holds a o (.inst c i b m j)) → May p (p.holds a d (.cls c i))
  /-- (and in a function whose `this` it is the function: a call without `new` is not told apart) -/
  | targetFn {a n d o b m f e v} : May p (runs a) → p.instr a.fn n = some (.target d o) → p.at o a = .call b m f e v →
      p.makes f = .objects → May p (p.holds a d (.fn f e))
  -- `super.k`: what is read in one thing for another
  | superGives {a n d o u k v b w} : May p (runs a) → p.instr a.fn n = some (.getSuper d o u k) → May p (p.holds a o v) →
      May p (p.holds a u b) → May p (read b k w) → May p (p.holds a d w)
  | superCalls {a n d o u k v b g e} : May p (runs a) → p.instr a.fn n = some (.getSuper d o u k) →
      May p (p.holds a o v) → May p (p.holds a u b) → May p (getter b k g e) →
      May p (call a (some n) g e v ⟨[], none⟩ (some d))
  | superUnknown {a n d o u k v b} : May p (runs a) → p.instr a.fn n = some (.getSuper d o u k) → May p (p.holds a o v) →
      May p (p.holds a u b) → readOf p b.sort k = .unknown → May p unknown
  | superOther {a n d o u k b} : May p (runs a) → p.instr a.fn n = some (.getSuper d o u k) → May p (p.holds a u b) →
      b.sort.upper = false → May p unknown
  -- elements, and properties by a computed key
  /-- (what a number, undefined and null spell is always such a name) -/
  | index {a n d o i ib v x k w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .elem → x.spells k = true → namesElement k = true →
      May p (field v k w) → May p (p.holds a d w)
  | indexKey {a n d o i ib v x k w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .key → x.spells k = true → May p (read v k w) →
      May p (p.holds a d w)
  | indexCalls {a n d o i ib v x k g e} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .key → x.spells k = true → May p (getter v k g e) →
      May p (call a (some n) g e v ⟨[], none⟩ (some d))
  | indexKeyUnknown {a n d o i ib v x k} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) →
      May p (p.holds a o v) → May p (p.holds a i x) → indexOf v.sort x.sort = .key → x.spells k = true →
      readOf p v.sort k = .unknown → May p unknown
  | indexChar {a n d o i ib v x w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .char → w.anyOf .str = true → May p (p.holds a d w)
  | indexNumber {a n d o i ib v x w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .number → w.anyOf .num = true → May p (p.holds a d w)
  /-- (what code from outside has put there under a symbol) -/
  | indexFlat {a n d o i ib v x w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .flat → May p (comes w) → May p (p.holds a d w)
  /-- no such element: an unchecked index misses unless it hits a live initial element of a dense array (what an object has under
  the name, or that it has nothing, `indexKey` says as for any name) -/
  | indexAbsent {a n d o i v x} : May p (runs a) → p.instr a.fn n = some (.index d o i false) → May p (p.holds a o v) →
      May p (p.holds a i x) → Value.arrHit v.sort x = none → indexOf v.sort x.sort ≠ .throws → indexOf v.sort x.sort ≠ .key →
      May p (p.holds a d .undef)
  | indexDeleted {a n d o i ib v x k dk} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → Value.arrHit v.sort x = some k → May p (deleted v dk) → (dk = some k ∨ dk = none) →
      May p (p.holds a d .undef)
  | indexShrunk {a n d o i v x k} : May p (runs a) → p.instr a.fn n = some (.index d o i false) → May p (p.holds a o v) →
      May p (p.holds a i x) → Value.arrHit v.sort x = some k → May p (shrunk v) → May p (p.holds a d .undef)
  /-- bounds-checked indexing only avoids undefined on non-sparse program arrays indexed by a number, and on strings, whose length never
  changes -/
  | indexBoundOther {a n d o i v x} : May p (runs a) → p.instr a.fn n = some (.index d o i true) → May p (p.holds a o v) →
      May p (p.holds a i x) → (v.sort.isArr = false ∨ x.sort ≠ .prim .num) → indexOf v.sort x.sort ≠ .throws →
      indexOf v.sort x.sort ≠ .key → indexOf v.sort x.sort ≠ .char → May p (p.holds a d .undef)
  | indexHole {a n d o i v x dk} : May p (runs a) → p.instr a.fn n = some (.index d o i true) → May p (p.holds a o v) →
      May p (p.holds a i x) → v.sort.isArr = true → x.sort = .prim .num → Value.arrHit v.sort x = none → May p (deleted v dk) →
      May p (p.holds a d .undef)
  /-- (what is taken from the front of it brings a hole from behind to where something has been from the beginning) -/
  | indexHoleMoved {a n d o i v x k dk} : May p (runs a) → p.instr a.fn n = some (.index d o i true) → May p (p.holds a o v) →
      May p (p.holds a i x) → Value.arrHit v.sort x = some k → May p (shrunk v) → May p (deleted v dk) →
      May p (p.holds a d .undef)
  | indexPlain {a n d o i ib v x w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .plain → w.foreign = true → May p (p.holds a d w)
  | indexOut {a n d o i ib v x w} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .plain → v.sort = .outside → May p (comes w) →
      May p (p.holds a d w)
  | indexAsks {a n d o i ib v x} : May p (runs a) → p.instr a.fn n = some (.index d o i ib) → May p (p.holds a o v) →
      May p (p.holds a i x) → indexOf v.sort x.sort = .key → May p (coerced x)
  | setIndex {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) → May p (p.holds a o v) →
      May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .elem → x.spells k = true →
      namesElement k = true → May p (field v k w)
  | setIndexKey {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → k ∉ but → storeOf p v.sort k = .field → May p (field v k w)
  | setIndexOwn {a n o i s ib but v x k u w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → k ∉ but → storeOf p v.sort k = .accessor → May p (field v k u) → May p (field v k w)
  | setIndexFound {a n o i s ib but v x k q w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → k ∉ but → storeOf p v.sort k = .accessor → May p (finds v q) → May p (field v k w)
  | setIndexInherited {a n o i s ib but v x k c c' j u w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → k ∉ but → storeOf p v.sort k = .accessor → v.chainOf = some c → c' ∈ p.chain c →
      May p (field (.proto c' j) k u) → May p (field v k w)
  | setIndexCalls {a n o i s ib but v x k g e} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → indexOf v.sort x.sort = .key → x.spells k = true →
      May p (setter v k g e) → May p (call a (some n) g e v ⟨[s], none⟩ none)
  | setIndexOut {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → storeOf p v.sort k = .out ∨ storeOf p v.sort k = .typedStore → May p (given (takenBy p v.sort) w)
  | setIndexTypedField {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → k ∉ but → storeOf p v.sort k = .typedStore → May p (field v k w)
  | setIndexLength {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → storeOf p v.sort k = .length → May p (coerced w)
  | setIndexKeyUnknown {a n o i s ib but v x k} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → indexOf v.sort x.sort = .key → x.spells k = true →
      storeOf p v.sort k = .unknown → May p unknown
  | setIndexFlat {a n o i s ib but v x k w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .key →
      x.spells k = true → storeOf p v.sort k = .flat → w.flat = false → May p unknown
  | setIndexOther {a n o i s ib but v x w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .flat →
      w.flat = false → May p unknown
  /-- what is stored in an array of numbers becomes one -/
  | setIndexNumber {a n o i s ib but v x w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .number →
      May p (coerced w)
  | setIndexPlain {a n o i s ib but v x w} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → indexOf v.sort x.sort = .plain →
      v.sort = .outside → May p (gone w)
  | setIndexAsks {a n o i s ib but v x} : May p (runs a) → p.instr a.fn n = some (.setIndex o i s ib but) →
      May p (p.holds a o v) → May p (p.holds a i x) → indexOf v.sort x.sort = .key → May p (coerced x)
  /-- the object gets the property, and no accessor of its class is asked -/
  | defineIndex {a n o i s v x k w} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → x.spells k = true →
      definesOn p v.sort k = true → May p (field v k w)
  | defineIndexOut {a n o i s v w} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a s w) → v.sort.isOutside = true → May p (gone w)
  | defineIndexTypedField {a n o i s v x k w} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → x.spells k = true →
      v.sort.isTyped = true → May p (field v k w)
  | defineIndexUnknown {a n o i s v x k} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → x.spells k = true → definesOn p v.sort k = false →
      v.sort.isOutside = false → (v.sort.isArr = true → k ≠ "length") → May p unknown
  /-- an array's length becomes a number however it is given -/
  | defineIndexLength {a n o i s v x w} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (p.holds a s w) → v.sort.isArr = true → x.spells "length" = true →
      May p (coerced w)
  | defineIndexAsks {a n o i s v x} : May p (runs a) → p.instr a.fn n = some (.defineIndex o i s) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (coerced x)
  | getterIndex {a n o i s v x k g e} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s true) →
      May p (p.holds a o v) → May p (p.holds a i x) → x.spells k = true → accessorOn p v.sort k = true →
      May p (p.holds a s (.fn g e)) → May p (hasGetter v k g e)
  | setterIndex {a n o i s v x k g e} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s false) →
      May p (p.holds a o v) → May p (p.holds a i x) → x.spells k = true → accessorOn p v.sort k = true →
      May p (p.holds a s (.fn g e)) → May p (hasSetter v k g e)
  | accessorIndexOut {a n o i s b v w} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s b) →
      May p (p.holds a o v) → May p (p.holds a s w) → v.sort.isOutside = true → May p (gone w)
  | accessorIndexUnknown {a n o i s b v x k} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s b) →
      May p (p.holds a o v) → May p (p.holds a i x) → x.spells k = true → accessorOn p v.sort k = false →
      v.sort.isOutside = false → May p unknown
  | accessorIndexAsks {a n o i s b v x} : May p (runs a) → p.instr a.fn n = some (.accessorIndex o i s b) →
      May p (p.holds a o v) → May p (p.holds a i x) → May p (coerced x)
  | elem {a n d o v k w} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .elems → isIndex k = true → May p (field v k w) → May p (p.holds a d w)
  /-- a hole in a sparse array is iterated as undefined -/
  | elemHole {a n d o v dk} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .elems → May p (deleted v dk) → May p (p.holds a d .undef)
  | elemChar {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .chars → w.anyOf .str = true → May p (p.holds a d w)
  | elemNumber {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .numbers → w.anyOf .num = true → May p (p.holds a d w)
  | elemPlain {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .plain → May p (comes w) → May p (p.holds a d w)
  | elemTypedVal {a n d o tid i ts t h w} : May p (runs a) → p.instr a.fn n = some (.elem d o) →
      May p (p.holds a o (.typed tid i)) → iterElem p tid = some ts → t ∈ ts → h ∈ (inhabitOf p t).2 →
      w.matchesInhabit h → May p (p.holds a d w)
  | elemTypedKnownAny {a n d o tid i ts t w} : May p (runs a) → p.instr a.fn n = some (.elem d o) →
      May p (p.holds a o (.typed tid i)) → iterElem p tid = some ts → t ∈ ts → (inhabitOf p t).1 = true →
      May p (comes w) → May p (p.holds a d w)
  | elemTypedAny {a n d o tid i w} : May p (runs a) → p.instr a.fn n = some (.elem d o) →
      May p (p.holds a o (.typed tid i)) → iterElem p tid = none → May p (comes w) → May p (p.holds a d w)
  | elemTypedField {a n d o tid i k w} : May p (runs a) → p.instr a.fn n = some (.elem d o) →
      May p (p.holds a o (.typed tid i)) → isIndex k = true → May p (field (.typed tid i) k w) →
      May p (p.holds a d w)
  | elemShared {a n d o v w} : May p (runs a) → p.instr a.fn n = some (.elem d o) → May p (p.holds a o v) →
      iterOf v.sort = .library → w.foreign = true ∨ w.sort = .shared → May p (p.holds a d w)
  | putElem {a n o s v k w} : May p (runs a) → p.instr a.fn n = some (.putElem o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → iterOf v.sort = .elems → isIndex k = true → May p (field v k w)
  | putElemPlain {a n o s v w} : May p (runs a) → p.instr a.fn n = some (.putElem o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → iterOf v.sort = .plain ∨ iterOf v.sort = .typedIter → May p (given (takenBy p v.sort) w)
  | putElemTypedField {a n o s v k w} : May p (runs a) → p.instr a.fn n = some (.putElem o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → iterOf v.sort = .typedIter → isIndex k = true → May p (field v k w)
  | putNamed {a n o s v k w} : May p (runs a) → p.instr a.fn n = some (.putNamed o s) → May p (p.holds a o v) →
      May p (p.holds a s w) → v.sort.isArr = true → arrayKeeps k = true → namesElement k = false → maySpell .str k = true →
      May p (field v k w)
  /-- (an array of numbers has as many as it was made with, and what is one of the library's own the library reads itself) -/
  | putElemUnknown {a n o s v} : May p (runs a) → p.instr a.fn n = some (.putElem o s) → May p (p.holds a o v) →
      iterOf v.sort = .library ∨ iterOf v.sort = .numbers → May p unknown
  | spread {a n o s drop to v u i w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .elems →
      May p (field u (toString (drop + i)) w) → v.sort.isArr = true → May p (field v (toString (to + i)) w)
  | spreadHole {a n o s drop to v u dk i} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .elems → May p (deleted u dk) → dk ≠ some holes →
      v.sort.isArr = true → May p (field v (toString (to + i)) .undef)
  /-- (a store further out leaves holes in front of what it stores: there is none where the array has nothing from there on) -/
  | spreadHoles {a n o s drop to v u i j w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .elems → May p (deleted u (some holes)) →
      May p (field u (toString (drop + j)) w) → v.sort.isArr = true → May p (field v (toString (to + i)) .undef)
  | spreadChar {a n o s drop to v u k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .chars → v.sort.isArr = true → isIndex k = true →
      w.anyOf .str = true → May p (field v k w)
  | spreadNumber {a n o s drop to v u k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .numbers → v.sort.isArr = true → isIndex k = true →
      w.anyOf .num = true → May p (field v k w)
  | spreadPlain {a n o s drop to v u k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .plain → v.sort.isArr = true → isIndex k = true →
      May p (comes w) → May p (field v k w)
  | spreadTypedVal {a n o s drop to v tid i ts t h k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s (.typed tid i)) → iterElem p tid = some ts → t ∈ ts →
      h ∈ (inhabitOf p t).2 → w.matchesInhabit h → v.sort.isArr = true → isIndex k = true → May p (field v k w)
  | spreadTypedKnownAny {a n o s drop to v tid i ts t k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s (.typed tid i)) → iterElem p tid = some ts → t ∈ ts →
      (inhabitOf p t).1 = true → May p (comes w) → v.sort.isArr = true → isIndex k = true → May p (field v k w)
  | spreadTypedAny {a n o s drop to v tid i k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s (.typed tid i)) → iterElem p tid = none → May p (comes w) →
      v.sort.isArr = true → isIndex k = true → May p (field v k w)
  | spreadTypedField {a n o s drop to v tid i k k' w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s (.typed tid i)) → isIndex k' = true →
      May p (field (.typed tid i) k' w) → v.sort.isArr = true → isIndex k = true → May p (field v k w)
  | spreadShared {a n o s drop to v u k w} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → May p (p.holds a s u) → iterOf u.sort = .library → v.sort.isArr = true → isIndex k = true →
      w.foreign = true ∨ w.sort = .shared → May p (field v k w)
  /-- only an array that the program has made gets elements in this way -/
  | spreadInto {a n o s drop to v} : May p (runs a) → p.instr a.fn n = some (.spread o s drop to) →
      May p (p.holds a o v) → v.sort.isArr = false → May p unknown
  -- `{ ...s }`: what the value has itself, whatever its class has, and what its own accessors give
  | assign {a n o s but v u k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) → May p (p.holds a o v) →
      May p (p.holds a s u) → May p (field u k w) → k ∉ but → v.sort.isObj = true → May p (field v k w)
  | assignCalls {a n o s but v u k g e} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → May p (hasGetter u k g e) → k ∉ but →
      May p (call a (some n) g e u ⟨[], none⟩ none)
  | assignGets {a n o s but v u k g e fn w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → May p (hasGetter u k g e) → k ∉ but → p.fns[g]? = some fn →
      May p (p.holds (.call a (some n) g e u) fn.ret w) → v.sort.isObj = true → May p (field v k w)
  /-- a property that can only be stored is there as well, and undefined (where the setter came without a getter: `deleteSetter`) -/
  | assignSetter {a n o s but v u k g e d} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → May p (hasSetter u k g e) → May p (deleted u d) →
      (d = some k ∨ d = none) → k ∉ but → v.sort.isObj = true → May p (field v k .undef)
  | assignChar {a n o s but v u k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .prim .str → isIndex k = true → w.anyOf .str = true →
      v.sort.isObj = true → May p (field v k w)
  /-- its numbers, and what code from outside has put there under another name -/
  | assignNumber {a n o s but v u k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .nums → May p (comes w) → v.sort.isObj = true →
      May p (field v k w)
  | assignPlain {a n o s but v u k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .outside → May p (comes w) → v.sort.isObj = true →
      May p (field v k w)
  /-- of what comes with a type, what that says under the names that it tells of, and under any other what it says of all, or whatever
  there is -/
  | assignKnown {a n o s but v u tid k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .typed tid → k ∉ but → k ∈ declared p tid →
      May p (read u k w) → v.sort.isObj = true → May p (field v k w)
  | assignOther {a n o s but v u tid k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .typed tid → k ∉ but → k ∉ declared p tid →
      indexed p tid = none → May p (comes w) → v.sort.isObj = true → May p (field v k w)
  | assignIndexed {a n o s but v u tid t h k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .typed tid → k ∉ but → k ∉ declared p tid →
      indexed p tid = some t → h ∈ (inhabitOf p t).2 → w.matchesInhabit h → v.sort.isObj = true → May p (field v k w)
  | assignIndexedAny {a n o s but v u tid t k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .typed tid → k ∉ but → k ∉ declared p tid →
      indexed p tid = some t → (inhabitOf p t).1 = true → May p (comes w) → v.sort.isObj = true → May p (field v k w)
  | assignShared {a n o s but v u k w} : May p (runs a) → p.instr a.fn n = some (.assign o s but) →
      May p (p.holds a o v) → May p (p.holds a s u) → u.sort = .shared → w.foreign = true ∨ w.sort = .shared →
      v.sort.isObj = true → May p (field v k w)
  /-- only an object that a literal has made gets properties in this way -/
  | assignInto {a n o s but v} : May p (runs a) → p.instr a.fn n = some (.assign o s but) → May p (p.holds a o v) →
      v.sort.isObj = false → May p unknown
  | values {a n d o v k w} : May p (runs a) → p.instr a.fn n = some (.values d o) → May p (p.holds a o v) →
      May p (field v k w) → May p (p.holds a d w)
  -- a value becomes a primitive: an array asks its elements, an object its `toString` and `valueOf`, or the method that it has
  -- for this, which is told what is wanted
  | coerce {a n s v} : May p (runs a) → p.instr a.fn n = some (.coerce s) → May p (p.holds a s v) → May p (coerced v)
  | coerceElem {v k w} : May p (coerced v) → v.sort.isArr = true → isIndex k = true → May p (field v k w) → May p (coerced w)
  /-- (what the program has given it in place of those that it has from the library, whose text is made of its elements) -/
  | coerceArr {v k g e} : May p (coerced v) → v.sort.isArr = true → k ∈ arrayCoercers → May p (field v k (.fn g e)) →
      May p (call .main none g e v (p.hinted k) none)
  | coerceArrOutside {v k w} : May p (coerced v) → v.sort.isArr = true → k ∈ arrayCoercers → May p (field v k w) →
      callsLibrary p w.sort = true → May p (handed w .main v (p.hinted k) none)
  | coerceBag {v k} : May p (coerced v) → v.sort.bag = true → k ∈ coercers →
      May p (invoke .main none v v k (p.hinted k) none)
  -- calls
  | callm {a n d o k args v} : May p (runs a) → p.instr a.fn n = some (.callm d o k args) → May p (p.holds a o v) →
      May p (invoke a (some n) v v k args (some d))
  | callSuper {a n d o u k args v b} : May p (runs a) → p.instr a.fn n = some (.callSuper d o u k args) →
      May p (p.holds a o v) → May p (p.holds a u b) → May p (invoke a (some n) b v k args (some d))
  | callSuperOther {a n d o u k args b} : May p (runs a) → p.instr a.fn n = some (.callSuper d o u k args) →
      May p (p.holds a u b) → b.sort.upper = false → May p unknown
  | invokeOwn {a n o s k args d g e} : May p (invoke a n o s k args d) → May p (field o k (.fn g e)) →
      May p (call a n g e s args d)
  | invokeOwnOutside {a n o s k args d w} : May p (invoke a n o s k args d) → May p (field o k w) →
      callsLibrary p w.sort = true → May p (handed w a s args d)
  /-- a getter gives the method: it runs, and what it gives is called -/
  | invokeGetter {a n o s k args d g e} : May p (invoke a n o s k args d) → May p (getter o k g e) →
      May p (call a n g e s ⟨[], none⟩ none)
  | invokeGets {a n o s k args d g e fn h i} : May p (invoke a n o s k args d) → May p (getter o k g e) →
      p.fns[g]? = some fn → May p (p.holds (.call a n g e s) fn.ret (.fn h i)) → May p (call a n h i s args d)
  | invokeGetsOutside {a n o s k args d g e fn w} : May p (invoke a n o s k args d) → May p (getter o k g e) →
      p.fns[g]? = some fn → May p (p.holds (.call a n g e s) fn.ret w) → callsLibrary p w.sort = true →
      May p (handed w a s args d)
  /-- the library's `toString` asks the object for its tag -/
  | invokeTag {a n o s args d g e} : May p (invoke a n o s "toString" args d) → May p (getter s toStringTag g e) →
      May p (call a n g e s ⟨[], none⟩ none)
  | invokeAbove {a n c i c' j s k args d g e} : May p (invoke a n (.cls c i) s k args d) → c' ∈ p.chain c →
      May p (field (.cls c' j) k (.fn g e)) → May p (call a n g e s args d)
  | invokeAboveOutside {a n c i c' j s k args d w} : May p (invoke a n (.cls c i) s k args d) → c' ∈ p.chain c →
      May p (field (.cls c' j) k w) → callsLibrary p w.sort = true → May p (handed w a s args d)
  | invokeInherited {a n o c c' j s k args d g e} : May p (invoke a n o s k args d) → o.chainOf = some c → c' ∈ p.chain c →
      May p (field (.proto c' j) k (.fn g e)) → May p (call a n g e s args d)
  | invokeInheritedOutside {a n o c c' j s k args d w} : May p (invoke a n o s k args d) → o.chainOf = some c →
      c' ∈ p.chain c → May p (field (.proto c' j) k w) → callsLibrary p w.sort = true → May p (handed w a s args d)
  | invokeFound {a n o q s k args d} : May p (invoke a n o s k args d) → May p (finds o q) → May p (invoke a n q s k args d)
  | invokeMethod {a n c i b m j s k args d q g e} : May p (invoke a n (.inst c i b m j) s k args d) →
      p.method c k = some (q, g) → May p (evaluated q e) → May p (call a n g e s args d)
  | invokeMethodProto {a n c i s k args d q g e} : May p (invoke a n (.proto c i) s k args d) →
      p.method c k = some (q, g) → May p (evaluated q e) → May p (call a n g e s args d)
  | invokePrim {a n o s k args d w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .prim →
      w.givenBy k = true → May p (p.holds a d w)
  | invokeSelf {a n o s k args d} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .self →
      May p (p.holds a d s)
  | invokeNums {a n o s k args d j} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .nums →
      May p (p.holds a d (.nums a (n.getD 0) j))
  | invokeNumsBuf {a n o s k args d j k' w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .nums →
      (k' = "buffer" ∨ k' = "parent") → May p (field o k' w) → May p (field (.nums a (n.getD 0) j) k' w)
  | invokeNumsSlice {a n o s k args d j k' w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .nums →
      (k' = "\uE001slice" ∨ k' = "\uE001of") → May p (field o k' w) → May p (field (.nums a (n.getD 0) j) k' w)
  | invokeNumsForeign {a n o s k args d j k' w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .nums →
      (k' = "buffer" ∨ k' = "parent") → w.foreign = true → May p (field (.nums a (n.getD 0) j) k' w)
  | invokePlain {a n o s k args d w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .plain →
      w.foreign = true → May p (p.holds a d w)
  /-- (the prototype of all iterators is an iterator, and gives itself) -/
  | invokeShared {a n o s k args d w} : May p (invoke a n o s k args (some d)) → invokeOf p o.sort k = .plain →
      o.sort = .shared → w.sort = .shared → May p (p.holds a d w)
  /-- what the library is handed that the program made is code from outside's from then on -/
  | invokeHands {a n o s k args d x w} : May p (invoke a n o s k args d) →
      invokeOf p o.sort k = .prim ∨ invokeOf p o.sort k = .nums ∨ invokeOf p o.sort k = .plain → x ∈ args.fixed → May p (p.holds a x w) →
      w.plain = false → May p (gone w)
  | invokeHandsNumsBuf {a n o s k args d x v k' w} : May p (invoke a n o s k args d) →
      invokeOf p o.sort k = .prim ∨ invokeOf p o.sort k = .nums ∨ invokeOf p o.sort k = .plain → x ∈ args.fixed → May p (p.holds a x v) →
      v.sort = .nums → (k' = "buffer" ∨ k' = "parent") → May p (field v k' w) → w.plain = false → May p (gone w)
  | invokeHandsMore {a n o s k args d m u k' w} : May p (invoke a n o s k args d) →
      invokeOf p o.sort k = .prim ∨ invokeOf p o.sort k = .nums ∨ invokeOf p o.sort k = .plain → args.more = some m → May p (p.holds a m u) →
      May p (field u k' w) → w.plain = false → May p (gone w)
  | invokeHandsMoreNumsBuf {a n o s k args d m u k' v kf w} : May p (invoke a n o s k args d) →
      invokeOf p o.sort k = .prim ∨ invokeOf p o.sort k = .nums ∨ invokeOf p o.sort k = .plain → args.more = some m → May p (p.holds a m u) →
      May p (field u k' v) → v.sort = .nums → (kf = "buffer" ∨ kf = "parent") → May p (field v kf w) → w.plain = false → May p (gone w)
  | invokeOut {a n o s k args d} : May p (invoke a n o s k args d) → invokeOf p o.sort k = .out →
      May p (handed (.outside 0) a s args d)
  | invokeTypedKnown {a n tid i s k args d opt mt retTid} : May p (invoke a n (.typed tid i) s k args d) →
      invokeOf p (.typed tid) k = .typedCall → propRead p tid k = .known opt mt → callRet p mt = some retTid →
      May p (handed (.typed mt 0) a s args d)
  | invokeTypedAny {a n tid i s k args d} : May p (invoke a n (.typed tid i) s k args d) →
      invokeOf p (.typed tid) k = .typedCall → methodRet p tid k = none →
      May p (handed (.outside 0) a s args d)
  | invokeUnknown {a n o s k args d} : May p (invoke a n o s k args d) → invokeOf p o.sort k = .unknown → May p unknown
  | call {a n d g self args h e v} : May p (runs a) → p.instr a.fn n = some (.call d g self args) →
      May p (p.holds a g (.fn h e)) → May p (p.holds a self v) → May p (call a (some n) h e v args (some d))
  | callOutside {a n d g self args w v} : May p (runs a) → p.instr a.fn n = some (.call d g self args) →
      May p (p.holds a g w) → callsLibrary p w.sort = true → May p (p.holds a self v) → May p (handed w a v args (some d))
  | new {a n d g args c i j} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.cls c i)) → May p (p.holds a d (.inst c i a n j))
  | newInit {a n d g args c i j q h e} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.cls c i)) → q ∈ p.chain c → p.initOf q = some h → May p (evaluated q e) →
      May p (call a (some n) h e (.inst c i a n j) ⟨[], none⟩ none)
  | newCtor {a n d g args c i j q h e} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.cls c i)) → p.ctor c = some (q, h) → May p (evaluated q e) →
      May p (call a (some n) h e (.inst c i a n j) args none)
  /-- a function makes an object, whatever its class's name may be, and is called with it for `this` -/
  | newObj {a n d g args h e j} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .objects → May p (p.holds a d (.obj 0 a n j))
  | newCalls {a n d g args h e j} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .objects → May p (call a (some n) h e (.obj 0 a n j) args none)
  /-- what the object has not itself it finds in what stands under the function's `prototype` -/
  | newLinks {a n d g args h e j w} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .objects → May p (field (.fn h e) "prototype" w) →
      relinkOf p (.obj 0) w.sort = .links → May p (relinked (.obj 0 a n j) w)
  | newLinksUnknown {a n d g args h e w} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .objects → May p (field (.fn h e) "prototype" w) →
      relinkOf p (.obj 0) w.sort = .unknown → May p unknown
  /-- where the function returns an object, that is what `new` gives -/
  | newGives {a n d g args h e j fn w} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .objects → p.fns[h]? = some fn →
      May p (p.holds (.call a (some n) h e (.obj 0 a n j)) fn.ret w) → w.sort.noThing = false → May p (p.holds a d w)
  /-- (an arrow function, a method and a generator make nothing: the call throws) -/
  | newUnknown {a n d g args h e} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.fn h e)) → p.makes h = .library ∨ p.makes h = .bound ∨ p.makes h = .unknown → May p unknown
  | newOutside {a n d g args i} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.outside i)) → May p (handed (.outside i) a .undef args (some d))
  | newTyped {a n d g args tid i} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.typed tid i)) → May p (handed (.outside 0) a .undef args (some d))
  | newShared {a n d g args i} : May p (runs a) → p.instr a.fn n = some (.new d g args) →
      May p (p.holds a g (.shared i)) → May p unknown
  /-- the constructor above goes on with the same object -/
  | super {a n o c args q h e v} : May p (runs a) → p.instr a.fn n = some (.super o c args) → May p (p.holds a o v) →
      p.ctor c = some (q, h) → May p (evaluated q e) → May p (call a (some n) h e v args none)
  -- what a call does, whoever makes it
  | callRuns {a n f e v args d} : May p (call a n f e v args d) → May p (runs (.call a n f e v))
  | callSelf {a n f e v args d fn} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      May p (p.holds (.call a n f e v) fn.self v)
  | callArg {a n f e v args d fn q x w} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      (q, some x) ∈ bind fn.params args.fixed → May p (p.holds a x w) → May p (p.holds (.call a n f e v) q w)
  | callMissing {a n f e v args d fn q} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      (q, none) ∈ bind fn.params args.fixed → May p (p.holds (.call a n f e v) q .undef)
  /-- the parameters behind the fixed arguments have the elements of the array, each by its index -/
  | callMore {a n f e v args d fn i q m u w} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      fn.params[args.fixed.length + i]? = some q → args.more = some m → May p (p.holds a m u) →
      May p (field u (toString i) w) → May p (p.holds (.call a n f e v) q w)
  /-- what is handed over beyond the parameters comes to the array that the code has made for it -/
  | callRest {a n f e v args d fn r i x w t} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      fn.rest = some r → args.fixed[fn.params.length + i]? = some x → May p (p.holds a x w) →
      May p (p.holds (.call a n f e v) r t) → May p (field t (toString i) w)
  | callRestMore {a n f e v args d fn r i j m u w t} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      fn.rest = some r → args.more = some m → May p (p.holds a m u) → May p (field u (toString j) w) →
      args.fixed.length + j = fn.params.length + i → May p (p.holds (.call a n f e v) r t) →
      May p (field t (toString i) w)
  /-- both are arrays that the lowering makes, and nothing else -/
  | callMoreUnknown {a n f e v args d m u} : May p (call a n f e v args d) → args.more = some m →
      May p (p.holds a m u) → u.sort.isArr = false → May p unknown
  | callRestUnknown {a n f e v args d fn r t} : May p (call a n f e v args d) → p.fns[f]? = some fn →
      fn.rest = some r → May p (p.holds (.call a n f e v) r t) → t.sort.isArr = false → May p unknown
  | callRet {a n f e v args d fn w} : May p (call a n f e v args (some d)) → p.fns[f]? = some fn →
      May p (p.holds (.call a n f e v) fn.ret w) → May p (p.holds a d w)
  -- exceptions: whatever was thrown anywhere, and the errors the engine makes
  | throw {a n s v} : May p (runs a) → p.instr a.fn n = some (.throw s) → May p (p.holds a s v) → May p (thrown v)
  | catch {a n d v} : May p (runs a) → p.instr a.fn n = some (.catch d) → May p (thrown v) → May p (p.holds a d v)
  | catchEngine {a n d v} : May p (runs a) → p.instr a.fn n = some (.catch d) → v.foreign = true → May p (p.holds a d v)
  | norule {a n w} : May p (runs a) → p.instr a.fn n = some (.norule w) → May p unknown

/-- What a declared type asks of a value: an instance of one of the classes, or undefined or null (which the class
question leaves out). A class in a function is a new one at every call, with one layout and one text; which of them made
the instance is not asked, as TypeScript's types do not ask it: `instanceof` may still say no. But the program may have made
something else its prototype. What inherits from a class on the way up to that one is still one, as the constructor of a class
above leaves it (`Object.setPrototypeOf(this, Base.prototype)`); with anything else, and with a prototype on the way that
inherits from something else, it is none. (And what another way than the class's constructor has made is none, whatever its
prototype is. What the prototypes themselves have been given or have lost is not asked here.) -/
def Program.isClass (p : Program) (cs : List ClassId) (v : Value) : Prop :=
  ∃ c i a n j, v = .inst c i a n j ∧ ∃ q ∈ cs, q ∈ p.chain c ∧
    (∀ w, May p (relinked v w) → ∃ r ∈ q :: p.upTo c q, ∃ j, w = .proto r j) ∧
    ∀ r ∈ p.upTo c q, ∀ i w, May p (relinked (.proto r i) w) → ∃ q', p.parent r = some q' ∧ ∃ j, w = .proto q' j

def Program.isInstance (p : Program) (cs : List ClassId) (v : Value) : Prop :=
  v = .undef ∨ v = .null ∨ p.isClass cs v

/-- Step-indexed semantic satisfaction of declared TypeScript type `tid` by concrete value `v` up to depth `d`. -/
def Program.HasTyN (p : Program) : Nat → TypeId → Value → Prop
  | 0, _, _ => True
  | d + 1, tid, v =>
    match p.tyOf tid with
    | .any => True
    | .never => False
    | .undef => v = .undef
    | .null => v = .null
    | .object => v.sort.noThing = false
    -- (what whoever calls the module hands over is what the type says by which it came)
    | .made m => isMade p v.sort m = true ∨ ∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true
    | .ctor cs => v.sort.isOneOf cs = true ∨ ∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true
    | .prim k => ∃ q, v = .prim q ∧ q.kind = k
    | .lit q => v = .prim q ∧ q.kind ≠ .sym
    | .like ts => ∃ q, v = .prim q ∧ q.kind = .num ∧ ∀ t ∈ ts, q.says t.1 = t.2
    | .cls cs _ => p.isClass cs v ∨ ∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true
    | .arr elem =>
        ((∃ len sh a n j, v = .arr len sh a n j) ∨ (∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true)) ∧
        ∀ k w, isIndex k = true → May p (Fact.field v k w) → p.HasTyN d elem w
    | .tuple elems rest =>
        ((∃ len sh a n j, v = .arr len sh a n j) ∨ (∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true)) ∧
        (∀ (i : Nat) t w, elems[i]? = some t → May p (Fact.field v (toString i) w) → p.HasTyN d t w) ∧
        (∀ k w, isIndex k = true → (∀ i < elems.length, k ≠ toString i) → May p (Fact.field v k w) →
          match rest with | some r => p.HasTyN d r w | none => False) ∧
        -- (an array that may lack one of them has undefined there)
        (v.sort.isArr = true → ∀ (i : Nat) t, elems[i]? = some t → May p (Fact.read v (toString i) .undef) → p.HasTyN d t .undef)
    | .obj props idx =>
        v ≠ .undef ∧ v ≠ .null ∧
        (∀ tid' i, v = .typed tid' i → subTy p tid' tid = true) ∧
        (∀ k opt pt, (k, opt, pt) ∈ props →
          (∀ w, May p (Fact.read v k w) → (opt = true ∧ w = .undef) ∨ p.HasTyN d pt w) ∧
          (∀ (g : FnId) e, May p (Fact.getter v k g e) → ∀ fn a' w, p.fns[g]? = some fn → May p (Fact.stands a' fn.ret w) →
            (opt = true ∧ w = .undef) ∨ p.HasTyN d pt w)) ∧
        -- (no text and no number is a thing with a value under any name)
        (match idx with
          | none => True
          | some it => v.sort.noThing = false ∧ (v.sort.told = true ∨ p.tyOf it = .any) ∧ ∀ k w, May p (Fact.field v k w) → p.HasTyN d it w)
    | .fn _ _ _ _ _ => (∃ g e, v = .fn g e) ∨ (∃ tid' i, v = .typed tid' i ∧ subTy p tid' tid = true)
    | .union ts => ∃ t ∈ ts, p.HasTyN d t v
    | .inter ts => ∀ t ∈ ts, p.HasTyN d t v

/-- Coinductive semantic satisfaction: `v` satisfies declared type `tid` at every unfolding depth. -/
def Program.HasTy (p : Program) (tid : TypeId) (v : Value) : Prop := ∀ d, p.HasTyN d tid v

end Touchstone
