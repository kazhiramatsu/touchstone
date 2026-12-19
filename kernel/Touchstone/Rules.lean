import Touchstone.Tables
/-!
# The rules: which value can stand where

This file is what a reader has to agree with. `May p φ` says that `φ` can come to be in some run of the program `p`.
There is one rule for each thing a JavaScript program can do with a value, and nothing about how any of it is decided:
the kernel (`Kernel.lean`) is one way to decide, and `Sound.lean` proves that it leaves out nothing these rules allow.

The rules keep no order. A place or a property holds every value it ever held, in every call of its function, so what
they allow is more than any one run does.

That the rules are JavaScript's is not proved. It is tested: programs run under Node with what stands at their places
recorded, and all of it has to be in what the kernel accepted.
-/
namespace Touchstone

/-- The identity of something a run makes: the `i`-th thing made by instruction `n` of function `fn`. -/
structure Ref where
  fn : FnId
  n : Nat
  i : Nat
  deriving DecidableEq, Repr

inductive Value where
  /-- undefined or null -/
  | undef
  | prim (p : Prim)
  | fn (f : FnId)
  /-- the class value of the `i`-th evaluation of the class statement -/
  | cls (c : ClassId) (i : Nat)
  /-- an instance made by that evaluation's class value -/
  | inst (c : ClassId) (i : Nat) (r : Ref)
  | obj (r : Ref)
  | arr (r : Ref)
  /-- an object or a function of the library or of data that came in: it refers to nothing the program made -/
  | outside (i : Nat)
  deriving DecidableEq, Repr

namespace Value

def sort : Value → VSort
  | undef => .undef
  | prim q => .prim q.kind
  | fn _ => .fn
  | cls c _ => .cls c
  | inst c _ _ => .inst c
  | obj _ => .obj
  | arr _ => .arr
  | outside _ => .outside

def plain (v : Value) : Bool := v.sort.plain

/-- A primitive or undefined. -/
def flat (v : Value) : Bool :=
  match v with
  | undef | prim _ => true
  | _ => false

/-- The name an index spells. -/
def spells : Value → Option Key
  | prim q => some q.text
  | _ => none

/-- May `a === b` come out as `truth`? Where the rules cannot tell (two objects, two symbols, undefined and null) it
may be either. `NaN` is equal to nothing. -/
def mayEq (a b : Value) (truth : Bool) : Bool :=
  match a, b with
  | prim x, prim y =>
    if x.kind = .other && y.kind = .other then true
    else (decide (x = y) && !(x.kind = .num && x.text = "NaN")) == truth
  | undef, undef => true
  | undef, _ | _, undef | prim _, _ | _, prim _ => !truth
  | _, _ => true

end Value

/-- What can come to be in a run. -/
inductive Fact where
  /-- the function is called -/
  | runs (f : FnId)
  /-- the value stands at the place -/
  | stands (q : PlaceId) (v : Value)
  /-- the object's own property holds the value -/
  | field (o : Value) (k : Key) (v : Value)
  | elem (o : Value) (v : Value)
  /-- reading the property `k` of `o` gives `v` -/
  | read (o : Value) (k : Key) (v : Value)
  | thrown (v : Value)
  /-- the value is turned into a primitive -/
  | coerced (v : Value)
  /-- the method `k` of `o` is called; the result goes to `d` -/
  | invoke (o : Value) (k : Key) (args : List PlaceId) (d : Option PlaceId)
  /-- the function is called with `self` for `this` -/
  | call (f : FnId) (self : Value) (args : List PlaceId) (d : Option PlaceId)
  /-- something the rules do not cover happens: nothing can be said of the program -/
  | unknown

open Fact

inductive May (p : Program) : Fact → Prop where
  | main : May p (runs 0)
  -- values are made
  | prim {f n d k q} : May p (runs f) → p.instr f n = some (.prim d k) → q.kind = k → May p (stands d (.prim q))
  | const {f n d q} : May p (runs f) → p.instr f n = some (.const d q) → May p (stands d (.prim q))
  | undef {f n d} : May p (runs f) → p.instr f n = some (.undef d) → May p (stands d .undef)
  | opNum {f n d args plus q} : May p (runs f) → p.instr f n = some (.op d args plus) → q.kind = .num →
      May p (stands d (.prim q))
  | opBig {f n d args plus a v q} : May p (runs f) → p.instr f n = some (.op d args plus) → a ∈ args →
      May p (stands a v) → v.sort.mayBig = true → q.kind = .other → May p (stands d (.prim q))
  | opStr {f n d args a v q} : May p (runs f) → p.instr f n = some (.op d args true) → a ∈ args →
      May p (stands a v) → v.sort.mayStr = true → q.kind = .str → May p (stands d (.prim q))
  | fn {f n d g} : May p (runs f) → p.instr f n = some (.fn d g) → May p (stands d (.fn g))
  | cls {f n d c sup i} : May p (runs f) → p.instr f n = some (.cls d c sup) → (p.once c = true → i = 0) →
      May p (stands d (.cls c i))
  /-- `extends` is followed by something that is not the class the program text names -/
  | clsUnknown {f n d c s v} : May p (runs f) → p.instr f n = some (.cls d c (some s)) → May p (stands s v) →
      (∀ q i, p.parent c = some q → v ≠ .cls q i) → May p unknown
  | obj {f n d i} : May p (runs f) → p.instr f n = some (.obj d) → May p (stands d (.obj ⟨f, n, i⟩))
  | arr {f n d i} : May p (runs f) → p.instr f n = some (.arr d) → May p (stands d (.arr ⟨f, n, i⟩))
  | outside {f n d v} : May p (runs f) → p.instr f n = some (.outside d) → v.plain = true → May p (stands d v)
  | lib {f n d args v} : May p (runs f) → p.instr f n = some (.lib d args) → v.plain = true → May p (stands d v)
  /-- the library is handed something the program made -/
  | libEscape {f n d args a w} : May p (runs f) → p.instr f n = some (.lib d args) → a ∈ args → May p (stands a w) →
      w.plain = false → May p unknown
  -- and go from place to place
  | copy {f n d s v} : May p (runs f) → p.instr f n = some (.copy d s) → May p (stands s v) → May p (stands d v)
  | assumeInst {f n d s q b v e} : May p (runs f) → p.instr f n = some (.assume d s (.inst q) b) → May p (stands s v) →
      May p (stands q e) → mayInst p v.sort e.sort b = true → May p (stands d v)
  | assumeTag {f n d s k q b v w e} : May p (runs f) → p.instr f n = some (.assume d s (.tag k q) b) →
      May p (stands s v) → May p (read v k w) → May p (stands q e) → w.mayEq e b = true → May p (stands d v)
  /-- what the tag is cannot be said, so neither who passes the test -/
  | assumeTagUnknown {f n d s k q b v} : May p (runs f) → p.instr f n = some (.assume d s (.tag k q) b) →
      May p (stands s v) → readOf p v.sort k = .unknown → May p unknown
  | assumeHas {f n d s k b v} : May p (runs f) → p.instr f n = some (.assume d s (.has k) b) → May p (stands s v) →
      mayHave p v.sort k b = true → May p (stands d v)
  | assumeHasOwn {f n d s k v w} : May p (runs f) → p.instr f n = some (.assume d s (.has k) true) →
      May p (stands s v) → May p (field v k w) → May p (stands d v)
  | assumeArr {f n d s b v} : May p (runs f) → p.instr f n = some (.assume d s .arr b) → May p (stands s v) →
      mayArr v.sort b = true → May p (stands d v)
  -- properties by name
  | readOwn {o k v} : May p (field o k v) → May p (read o k v)
  | readMethod {c i r k g} : p.method c k = some g → May p (read (.inst c i r) k (.fn g))
  | readAbsent {o k} : readOf p o.sort k = .own → May p (read o k .undef)
  | readLibrary {o k i} : readOf p o.sort k = .library → May p (read o k (.outside i))
  | readMade {c i r k} : readOf p (.inst c) k = .made → May p (read (.inst c i r) k (.cls c i))
  | readSize {o k v} : readOf p o.sort k = .size → v.sort = .prim .num ∨ v = .undef → May p (read o k v)
  | readNone {o k} : readOf p o.sort k = .absent → May p (read o k .undef)
  | readPlain {o k v} : readOf p o.sort k = .plain → v.plain = true → May p (read o k v)
  | get {f n d o k v w} : May p (runs f) → p.instr f n = some (.get d o k) → May p (stands o v) →
      May p (read v k w) → May p (stands d w)
  | getUnknown {f n d o k v} : May p (runs f) → p.instr f n = some (.get d o k) → May p (stands o v) →
      readOf p v.sort k = .unknown → May p unknown
  | set {f n o k s v w} : May p (runs f) → p.instr f n = some (.set o k s) → May p (stands o v) → May p (stands s w) →
      storeOf v.sort k = .field → May p (field v k w)
  | setLength {f n o k s v w} : May p (runs f) → p.instr f n = some (.set o k s) → May p (stands o v) →
      May p (stands s w) → storeOf v.sort k = .length → May p (coerced w)
  | setUnknown {f n o k s v} : May p (runs f) → p.instr f n = some (.set o k s) → May p (stands o v) →
      storeOf v.sort k = .unknown → May p unknown
  -- elements, and properties by a computed key
  | index {f n d o i v x w} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .elem → May p (elem v w) → May p (stands d w)
  | indexKey {f n d o i v x k w} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .key → x.spells = some k → May p (read v k w) → May p (stands d w)
  | indexKeyUnknown {f n d o i v x k} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .key → x.spells = some k → readOf p v.sort k = .unknown →
      May p unknown
  | indexChar {f n d o i v x w} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .char → w.sort = .prim .str → May p (stands d w)
  /-- no such element: every index may miss -/
  | indexAbsent {f n d o i v x} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort ≠ .throws → May p (stands d .undef)
  | indexPlain {f n d o i v x w} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .plain → w.plain = true → May p (stands d w)
  | indexUnknown {f n d o i v x} : May p (runs f) → p.instr f n = some (.index d o i) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .unknown → May p unknown
  | setIndex {f n o i s v x w} : May p (runs f) → p.instr f n = some (.setIndex o i s) → May p (stands o v) →
      May p (stands i x) → May p (stands s w) → indexOf v.sort x.sort = .elem → May p (elem v w)
  | setIndexKey {f n o i s v x k w} : May p (runs f) → p.instr f n = some (.setIndex o i s) → May p (stands o v) →
      May p (stands i x) → May p (stands s w) → indexOf v.sort x.sort = .key → x.spells = some k →
      storeOf v.sort k = .field → May p (field v k w)
  | setIndexKeyUnknown {f n o i s v x k} : May p (runs f) → p.instr f n = some (.setIndex o i s) →
      May p (stands o v) → May p (stands i x) → indexOf v.sort x.sort = .key → x.spells = some k →
      storeOf v.sort k = .unknown → May p unknown
  /-- an element of something from outside -/
  | setIndexPlain {f n o i s v x} : May p (runs f) → p.instr f n = some (.setIndex o i s) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .plain → v.sort = .outside → May p unknown
  | setIndexUnknown {f n o i s v x} : May p (runs f) → p.instr f n = some (.setIndex o i s) → May p (stands o v) →
      May p (stands i x) → indexOf v.sort x.sort = .unknown → May p unknown
  | elem {f n d o v w} : May p (runs f) → p.instr f n = some (.elem d o) → May p (stands o v) →
      iterOf v.sort = .elems → May p (elem v w) → May p (stands d w)
  /-- a hole is iterated as undefined -/
  | elemHole {f n d o v} : May p (runs f) → p.instr f n = some (.elem d o) → May p (stands o v) →
      iterOf v.sort = .elems → May p (stands d .undef)
  | elemChar {f n d o v w} : May p (runs f) → p.instr f n = some (.elem d o) → May p (stands o v) →
      iterOf v.sort = .chars → w.sort = .prim .str → May p (stands d w)
  | elemPlain {f n d o v w} : May p (runs f) → p.instr f n = some (.elem d o) → May p (stands o v) →
      iterOf v.sort = .plain → w.plain = true → May p (stands d w)
  | elemUnknown {f n d o v} : May p (runs f) → p.instr f n = some (.elem d o) → May p (stands o v) →
      iterOf v.sort = .unknown → May p unknown
  | putElem {f n o s v w} : May p (runs f) → p.instr f n = some (.putElem o s) → May p (stands o v) →
      May p (stands s w) → iterOf v.sort = .elems → May p (elem v w)
  | putElemPlain {f n o s v w} : May p (runs f) → p.instr f n = some (.putElem o s) → May p (stands o v) →
      May p (stands s w) → iterOf v.sort = .plain → w.plain = false → May p unknown
  | putElemUnknown {f n o s v} : May p (runs f) → p.instr f n = some (.putElem o s) → May p (stands o v) →
      iterOf v.sort = .unknown → May p unknown
  -- a value becomes a primitive: an array asks its elements, an object its `toString` and `valueOf`
  | coerce {f n s v} : May p (runs f) → p.instr f n = some (.coerce s) → May p (stands s v) → May p (coerced v)
  | coerceElem {v w} : May p (coerced v) → May p (elem v w) → May p (coerced w)
  | coerceBag {v k} : May p (coerced v) → v.sort.bag = true → k = "toString" ∨ k = "valueOf" →
      May p (invoke v k [] none)
  -- calls
  | callm {f n d o k args v} : May p (runs f) → p.instr f n = some (.callm d o k args) → May p (stands o v) →
      May p (invoke v k args (some d))
  | invokeOwn {o k args d g} : May p (invoke o k args d) → May p (field o k (.fn g)) → May p (call g o args d)
  | invokeOwnOutside {o k args d i} : May p (invoke o k args d) → May p (field o k (.outside i)) → May p unknown
  | invokeMethod {c i r k args d g} : May p (invoke (.inst c i r) k args d) → p.method c k = some g →
      May p (call g (.inst c i r) args d)
  | invokePrim {o k args d w} : May p (invoke o k args (some d)) → invokeOf p o.sort k = .prim → w.flat = true →
      May p (stands d w)
  | invokeSelf {o k args d} : May p (invoke o k args (some d)) → invokeOf p o.sort k = .self → May p (stands d o)
  | invokePlain {o k args d w} : May p (invoke o k args (some d)) → invokeOf p o.sort k = .plain → w.plain = true →
      May p (stands d w)
  /-- the library is handed something the program made -/
  | invokeEscape {o k args d a w} : May p (invoke o k args d) →
      invokeOf p o.sort k = .prim ∨ invokeOf p o.sort k = .plain → a ∈ args → May p (stands a w) → w.plain = false →
      May p unknown
  | invokeUnknown {o k args d} : May p (invoke o k args d) → invokeOf p o.sort k = .unknown → May p unknown
  | call {f n d g self args h v} : May p (runs f) → p.instr f n = some (.call d g self args) → May p (stands g (.fn h)) →
      May p (stands self v) → May p (call h v args (some d))
  /-- a function of the library, but which one? `Function` is one of them -/
  | callOutside {f n d g self args i} : May p (runs f) → p.instr f n = some (.call d g self args) →
      May p (stands g (.outside i)) → May p unknown
  | new {f n d g args c i j} : May p (runs f) → p.instr f n = some (.new d g args) → May p (stands g (.cls c i)) →
      May p (stands d (.inst c i ⟨f, n, j⟩))
  | newInit {f n d g args c i j q h} : May p (runs f) → p.instr f n = some (.new d g args) →
      May p (stands g (.cls c i)) → q ∈ p.chain c → p.initOf q = some h → May p (call h (.inst c i ⟨f, n, j⟩) [] none)
  | newCtor {f n d g args c i j h} : May p (runs f) → p.instr f n = some (.new d g args) →
      May p (stands g (.cls c i)) → p.ctor c = some h → May p (call h (.inst c i ⟨f, n, j⟩) args none)
  | newFn {f n d g args h} : May p (runs f) → p.instr f n = some (.new d g args) → May p (stands g (.fn h)) →
      May p unknown
  | newOutside {f n d g args i} : May p (runs f) → p.instr f n = some (.new d g args) →
      May p (stands g (.outside i)) → May p unknown
  -- what a call does, whoever makes it
  | callRuns {h v args d} : May p (call h v args d) → May p (runs h)
  | callSelf {h v args d fn} : May p (call h v args d) → p.fns[h]? = some fn → May p (stands fn.self v)
  | callArg {h v args d fn q a w} : May p (call h v args d) → p.fns[h]? = some fn →
      (q, some a) ∈ bind fn.params args → May p (stands a w) → May p (stands q w)
  | callMissing {h v args d fn q} : May p (call h v args d) → p.fns[h]? = some fn →
      (q, none) ∈ bind fn.params args → May p (stands q .undef)
  | callRet {h v args d fn w} : May p (call h v args (some d)) → p.fns[h]? = some fn → May p (stands fn.ret w) →
      May p (stands d w)
  -- exceptions: whatever was thrown anywhere, and the errors the engine makes
  | throw {f n s v} : May p (runs f) → p.instr f n = some (.throw s) → May p (stands s v) → May p (thrown v)
  | catch {f n d v} : May p (runs f) → p.instr f n = some (.catch d) → May p (thrown v) → May p (stands d v)
  | catchEngine {f n d v} : May p (runs f) → p.instr f n = some (.catch d) → v.plain = true → May p (stands d v)
  | norule {f n w} : May p (runs f) → p.instr f n = some (.norule w) → May p unknown

/-- What a declared type asks of a value: an instance of one of the classes, or undefined or null (which the class
question leaves out). A class in a function is a new one at every call, with one layout and one text; which of them made
the instance is not asked, as TypeScript's types do not ask it: `instanceof` may still say no. -/
def Value.isInstance (p : Program) (cs : List ClassId) : Value → Bool
  | .undef => true
  | .inst c _ _ => cs.any (p.isSub c)
  | _ => false

end Touchstone
