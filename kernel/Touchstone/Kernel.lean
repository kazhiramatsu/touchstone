import Touchstone.Rules
import Std.Data.HashMap
import Std.Data.HashSet
import Std.Data.String.ToNat
/-!
# The kernel

A certificate says of every place, property, array and function what can be there. The kernel goes over the program once
for each context of the certificate and asks of each instruction whether the certificate allows what it does. It
searches for nothing and assumes nothing of where the certificate came from; `Sound.lean` proves that a certificate it
accepts holds everything the rules allow.

The activations of a run are without number, the certificate's contexts are not: each stands for many activations of one
function. Which call enters which context is the certificate's choice, and so is what it calls the things that a program
makes. That is how precise it is, and nothing here depends on it.
-/
namespace Touchstone

/-- A context of the certificate: its number. -/
abbrev Ctx := Nat

/-- What a number was asked, and what came out. -/
abbrev Answer := Numeric × Bool

/-- A value as a certificate names it: a function by its text and the context that made it, an instance by its class and
the name of what made it, an object or an array by that name, a primitive by its text or by its kind alone. -/
inductive AVal where
  | undef
  | null
  | const (q : Prim)
  | prim (k : PKind)
  /-- a number that gives all of these answers -/
  | like (ts : List Answer)
  | fn (f : FnId) (x : Ctx)
  | cls (c : ClassId)
  | inst (c : ClassId) (s : Nat)
  | proto (c : ClassId)
  | obj (sh : ShapeId) (s : Nat)
  | arr (len : Nat) (sh : ShapeId) (s : Nat)
  | nums (s : Nat)
  | outside
  | typed (tid : TypeId)
  | shared
  deriving DecidableEq, Repr, Hashable, Inhabited

/-- May one number give both answers? -/
def agree : Answer → Answer → Bool
  | (.bits m i, true), (.bits n j, true) => decide (i &&& n = j &&& m)
  | (.bits m i, true), (.bits n j, false) | (.bits n j, false), (.bits m i, true) => !(decide (m &&& n = n) && decide (i &&& n = j))
  | (.least m, true), (.least n, false) | (.least n, false), (.least m, true) => decide (m < n)
  | (.whole, a), (.whole, b) => a == b
  | _, _ => true

/-- Does a number that gives the first answer give the second? -/
def implies : Answer → Answer → Bool
  | (.bits m i, true), (.bits n j, b) =>
    if m &&& n = n then decide (i &&& n = j) == b else !b && decide (i &&& n ≠ j &&& m)
  | (.least m, true), (.least n, true) => decide (n ≤ m)
  | (.least m, false), (.least n, false) => decide (m ≤ n)
  | t, u => decide (t = u)

/-- One answer more: what is known of the bits goes together, and of two bounds the nearer one stays. -/
def add : Answer → List Answer → List Answer
  | t, [] => [t]
  | (.bits n j, true), (.bits m i, true) :: ts => (.bits (m ||| n) (i ||| j), true) :: ts
  | (.least n, true), (.least m, true) :: ts => (.least (if m ≤ n then n else m), true) :: ts
  | (.least n, false), (.least m, false) :: ts => (.least (if m ≤ n then m else n), false) :: ts
  | t, u :: ts => if t = u then u :: ts else u :: add t ts

/-- The bits that the answers tell: which, and what they are. -/
def bitsIn : List Answer → Nat × Nat
  | [] => (0, 0)
  | (.bits m i, true) :: _ => (m, i)
  | _ :: ts => bitsIn ts

/-- What is known of the bits that come of two numbers, of each of which some are known: 0 and anything is 0, 1 or anything
is 1. -/
def Bitwise.known : Bitwise → Nat × Nat → Nat × Nat → Nat × Nat
  | .or, (m, i), (n, j) => ((i ||| j) ||| ((m ^^^ i) &&& (n ^^^ j)), i ||| j)
  | .and, (m, i), (n, j) => ((i &&& j) ||| ((m ^^^ i) ||| (n ^^^ j)), i &&& j)
  | .xor, (m, i), (n, j) => (m &&& n, (i ^^^ j) &&& (m &&& n))

namespace AVal

def sort : AVal → VSort
  | undef => .undef
  | null => .null
  | const q => .prim q.kind
  | prim k => .prim k
  | like _ => .prim .num
  | fn f _ => .fn f
  | cls c => .cls c
  | inst c _ => .inst c
  | proto c => .proto c
  | obj sh _ => .obj sh
  | arr len sh _ => .arr len sh
  | nums _ => .nums
  | outside => .outside
  | typed tid => .typed tid
  | shared => .shared

/-- The name without a primitive's text. -/
def isProto : AVal → Bool
  | proto _ => true
  | _ => false

def whole : AVal → AVal
  | const q => .prim q.kind
  | like _ => .prim .num
  | a => a

def mayNumber (a : AVal) (t : Numeric) (truth : Bool) : Bool :=
  match a with
  | undef => match t with | .bits _ is => decide (is = 0) == truth | .least _ | .whole => !truth
  | null => match t with | .bits _ is => decide (is = 0) == truth | .least n => decide (n ≤ 0) == truth | .whole => !truth
  | const q => (q.answer t).getD truth == truth
  | like ts => ts.all (agree · (t, truth))
  | _ => true

def mayEq (a b : AVal) (truth : Bool) : Bool :=
  match a, b with
  | const x, const y =>
    if x.kind = .sym && y.kind = .sym then true
    else (decide (x = y) && !(x.kind = .num && x.text = "NaN")) == truth
  | const x, like ts | like ts, const x => !truth || x.kind = .num && ts.all fun t => (const x).mayNumber t.1 t.2
  | const x, prim k | prim k, const x => if x.kind = k then true else !truth
  | like _, like _ => true
  | like _, prim k | prim k, like _ => if k = .num then true else !truth
  | prim k, prim k' => if k = k' then true else !truth
  | undef, undef | null, null => truth
  | undef, _ | _, undef | null, _ | _, null | const _, _ | _, const _ | like _, _ | _, like _ | prim _, _ | _, prim _ => !truth
  | _, _ => true

/-- May `a === b` come out as `truth`, where an object or an array that the program has made is no other one, and no instance? -/
def maySame (a b : AVal) (truth : Bool) : Bool :=
  a.mayEq b truth && (!truth || !a.sort.toldApart b.sort || decide (a = b))

def mayTruthy (a : AVal) (truth : Bool) : Bool :=
  match a with
  | undef | null => !truth
  | const q => q.truthy == truth
  | prim .sym => truth
  | prim _ | like _ | outside => true
  | _ => truth

/-- Of two names that one value has the one that says more: what equals a number, a text or a truth value is that. (Two
symbols are not one because of their text.) -/
def meet (a e : AVal) : AVal :=
  match a, e with
  | prim k, const q => if k = q.kind ∧ k ≠ .sym then e else a
  | like _, const q => if q.kind = .num then e else a
  | _, _ => a

/-- The value that has come out as `truth` where a truth value is asked for: a truth value is that, and a text that is none is empty. -/
def settled (a : AVal) (truth : Bool) : AVal :=
  match a, truth with
  | prim .bool, true => const ⟨.bool, "true"⟩
  | prim .bool, false => const ⟨.bool, "false"⟩
  | prim .str, false => const ⟨.str, ""⟩
  | _, _ => a

/-- The value that is not the other: a truth value that is not `false` is `true`. -/
def unlike (a e : AVal) : AVal :=
  match a, e with
  | prim .bool, const ⟨.bool, "false"⟩ => const ⟨.bool, "true"⟩
  | prim .bool, const ⟨.bool, "true"⟩ => const ⟨.bool, "false"⟩
  | _, _ => a

/-- The same number when it has given one answer more. -/
def asked (a : AVal) (t : Answer) : AVal :=
  match a with
  | prim .num => like [t]
  | like ts => like (add t ts)
  | _ => a

/-- The bits that are known of what a bitwise operator makes of the value. -/
def word : AVal → Nat × Nat
  | undef | null => (4294967295, 0)
  | const q => (q.int.map fun m => (4294967295, bits32 m)).getD (0, 0)
  | like ts => bitsIn ts
  | _ => (0, 0)

/-- Is it known to be a whole number of 32 bits? -/
def isWhole : AVal → Bool
  | like ts => ts.contains (.whole, true)
  | _ => false

/-- The 32 bits with which the operator changes none of a number's: `x | 0`, `x ^ 0`, `x & -1`. -/
def _root_.Touchstone.Bitwise.nothing : Bitwise → Nat
  | .and => 4294967295
  | .or | .xor => 0

/-- The number that comes of the two: that one where all of its bits are known, and the one of the two where it is whole and stays
as it is. -/
def bitwise (op : Bitwise) (a b : AVal) : AVal :=
  let z := op.known a.word b.word
  if z.1 = 4294967295 then .const (.ofWord z.2) else if a.isWhole && b.word == (4294967295, op.nothing) then a else if b.isWhole && a.word == (4294967295, op.nothing) then b
  else if z.1 = 0 then .like [(.whole, true)] else .like [(.bits z.1 z.2, true), (.whole, true)]

/-- Does indexing array `a` by constant numeric index `j` definitely hit an initial element `k < len`? -/
def arrHit (a j : AVal) : Option Key :=
  match a, j with
  | .arr len _ _, .const q => if q.kind = .num && isIndexBelow q.text len then some q.text else none
  | _, _ => none

end AVal

structure Cert where
  /-- of each context its function and the context around it; the first is the module's own run -/
  ctxs : Array (FnId × Ctx)
  /-- which context is entered when instruction `n` of context `x` calls function `f`, made in context `e`, with this
  value for `this` (by the values, so that a call can be asked whether it has any line of its own) -/
  enter : Std.HashMap (Ctx × Option Nat × FnId × Ctx) (Std.HashMap AVal Ctx)
  /-- and which one where that says nothing of the call: the one in which code from outside runs what it has got hold of. (Of
  what has gone out each may be called with each at every such call, and a line for each would be most of the certificate) -/
  outer : Std.HashMap (FnId × Ctx) Ctx
  /-- what the things are called that instruction `n` of context `x` makes -/
  site : Std.HashMap (Ctx × Nat) Nat
  place : Std.HashMap (Ctx × PlaceId) (List AVal)
  /-- what an object keeps under each name, and an array at each index that is known -/
  fields : Std.HashMap AVal (List (Key × List AVal))
  /-- what an object may keep under any name, and an array at any index -/
  elems : Std.HashMap AVal (List AVal)
  /-- all that reading an object under any name gives, but for what its getters do and what it finds: of those where many
  instructions ask for that, which is gone through once -/
  anys : Std.HashMap AVal (List AVal)
  /-- the names under which an object has none of what it may have under others (`other`) -/
  apart : Std.HashMap AVal (List Key) := {}
  /-- the accessors that an object or a class has itself -/
  getters : Std.HashMap AVal (List (Key × List AVal))
  setters : Std.HashMap AVal (List (Key × List AVal))
  /-- what the program has made the prototype of a thing -/
  links : Std.HashMap AVal (List AVal)
  /-- that, and all that is found from there -/
  finds : Std.HashMap AVal (List AVal)
  thrown : List AVal
  coerced : List AVal
  /-- the contexts in which the class statement is evaluated -/
  evals : Std.HashMap ClassId (List Ctx)
  /-- the properties an object may have lost by deletion, setter replacement, or escape (`none`: any property) -/
  deleted : Std.HashMap AVal (List (Option Key)) := {}
  /-- the arrays whose length may have been reduced (`pop`, `shift`, `splice`, `.length = 0`) -/
  shrunk : List AVal := []
  /-- types of which the one is below the other, each pair by the others of these -/
  below : Std.HashSet (TypeId × TypeId) := {}
  /-- and those of which it is not, each because of those with a lower number -/
  apartTypes : Std.HashMap (TypeId × TypeId) Nat := {}

/-- The one list and the other: the one itself where there is no other, and not another list that is like it. -/
def cat (S T : List AVal) : List AVal := if T.isEmpty then S else if S.isEmpty then T else S ++ T

@[simp] theorem cat_eq (S T : List AVal) : cat S T = S ++ T := by
  unfold cat
  split
  · rename_i h; simp [List.isEmpty_iff.mp h]
  · split
    · rename_i h; simp [List.isEmpty_iff.mp h]
    · rfl

/-- Is it a function? -/
def isFn : AVal → Bool
  | .fn _ _ => true
  | _ => false

namespace Cert

def enterAt (c : Cert) (x : Ctx) (n : Option Nat) (f : FnId) (e : Ctx) (self : AVal) : Ctx :=
  match c.enter[(x, n, f, e)]? with
  | none => c.outer.getD (f, e) 0
  | some own => own.getD self (c.outer.getD (f, e) 0)
def isBelow (c : Cert) (a b : TypeId) : Bool := a == b || c.below.contains (a, b)
/-- May the one be below the other, for all that is known before the pair with this number? -/
def mayBelow (c : Cert) (n : Nat) (a b : TypeId) : Bool := match c.apartTypes[(a, b)]? with | some m => decide (n ≤ m) | none => true
def siteAt (c : Cert) (x : Ctx) (n : Nat) : Nat := c.site.getD (x, n) 0
def gettersAt (c : Cert) (a : AVal) : List (Key × List AVal) := c.getters.getD a []
def settersAt (c : Cert) (a : AVal) : List (Key × List AVal) := c.setters.getD a []
/-- Where an object keeps what has been stored under a number that nobody knows, and its accessors under such a name. No
property has this one. -/
def numbered : Key := "\uE001#"
/-- And where the accessors that it has under a name of which nothing is known, and what an array has under one that is none of
an element. -/
def anyName : Key := "\uE001*"
/-- And what an array has under a text of which nothing is known where that is a name that it has from the library, too: only
the program puts anything there. -/
def taken : Key := "\uE001+"
/-- And what an object may have under every name but those that `apart` lists: what comes with a type may have more than its
type tells of. -/
def other : Key := "\uE001-"
/-- Those of a list that may be under any name of the kind. -/
def loose (l : List (Key × List AVal)) (num : Bool) : List AVal :=
  cat ((l.lookup anyName).getD []) (if num then (l.lookup numbered).getD [] else [])
/-- Those under the name, with those that may be under any. -/
def under (l : List (Key × List AVal)) (k : Key) : List AVal := cat ((l.lookup k).getD []) (loose l (namesElement k))
def getterAt (c : Cert) (a : AVal) (k : Key) : List AVal := under (c.gettersAt a) k
def setterAt (c : Cert) (a : AVal) (k : Key) : List AVal := under (c.settersAt a) k
def linksOf (c : Cert) (a : AVal) : List AVal := c.links.getD a []
def findsOf (c : Cert) (a : AVal) : List AVal := c.finds.getD a []
def stands (c : Cert) (x : Ctx) (q : PlaceId) : List AVal := c.place.getD (x, q) []
def fieldsOf (c : Cert) (a : AVal) : List (Key × List AVal) := c.fields.getD a []
def elemsOf (c : Cert) (a : AVal) : List AVal := c.elems.getD a []
def anysOf (c : Cert) (a : AVal) : Option (List AVal) := c.anys[a]?
def numberedOf (c : Cert) (a : AVal) : List AVal := ((c.fieldsOf a).lookup numbered).getD []
/-- No text spells the name that is made as the program runs (see `maySpell`), and what is stored under such a text is not kept
there. (An object that a literal has made can have it all the same, with what is copied from something from outside.) -/
def unspelled (a : AVal) (k : Key) : Bool := !a.sort.isObj && (leadsToPrototype k || leadsToShared k)
/-- What the object may hold under any name of the kind. (An array keeps its elements apart from the rest.) -/
def looseOf (c : Cert) (a : AVal) (num : Bool) : List AVal :=
  if a.sort.isArr then (if num then c.elemsOf a else ((c.fieldsOf a).lookup anyName).getD [])
  else cat (c.elemsOf a) (if num then c.numberedOf a else [])
def takenOf (c : Cert) (a : AVal) : List AVal := ((c.fieldsOf a).lookup taken).getD []
def apartOf (c : Cert) (a : AVal) : List Key := c.apart.getD a []
def othersOf (c : Cert) (a : AVal) : List AVal := if a.sort.keepsOthers then ((c.fieldsOf a).lookup other).getD [] else []
/-- Of those the ones that it may hold under this name. -/
def otherAt (c : Cert) (a : AVal) (k : Key) : List AVal := if (c.apartOf a).contains k || unspelled a k then [] else c.othersOf a
/-- What it may hold under the name, with what it may hold under any. -/
def fieldOf (c : Cert) (a : AVal) (k : Key) : List AVal :=
  cat (cat (((c.fieldsOf a).lookup k).getD []) (if unspelled a k then [] else
    if a.sort.isArr ∧ arrayKeeps k = false then c.takenOf a else c.looseOf a (namesElement k))) (c.otherAt a k)
/-- Those by themselves. -/
def fieldParts (c : Cert) (a : AVal) (k : Key) : List (List AVal) :=
  c.otherAt a k :: ((c.fieldsOf a).lookup k).getD [] :: if unspelled a k then [] else
    if a.sort.isArr then [if arrayKeeps k then c.looseOf a (namesElement k) else c.takenOf a] else [c.elemsOf a, if namesElement k then c.numberedOf a else []]
def evalsOf (c : Cert) (q : ClassId) : List Ctx := c.evals.getD q []
def deletedOf (c : Cert) (a : AVal) : List (Option Key) := c.deleted.getD a []
def isDeleted (c : Cert) (a : AVal) (k : Key) : Bool :=
  let ds := c.deletedOf a
  ds.contains none || ds.contains (some k)
/-- May it be without a getter where it has a setter under the name? (`anyName`, `numbered`: under one of those that are meant.) -/
def mayLackGetter (c : Cert) (a : AVal) (k : Key) : Bool :=
  if k = anyName ∨ k = numbered then !(c.deletedOf a).isEmpty else c.isDeleted a k
def isShrunk (c : Cert) (a : AVal) : Bool := c.shrunk.contains a

/-- Whose place `q` is for the code of a context: its own, or that of one around it. -/
def «at» (p : Program) (c : Cert) (q : PlaceId) (x : Ctx) : Ctx :=
  if x = 0 then 0 else
    match c.ctxs[x]? with
    | some (f, e) => if p.homeOf q = f then x else if _ : e < x then c.at p q e else 0
    | none => 0
termination_by x

/-- What `q` holds for the code of a context. -/
def seen (p : Program) (c : Cert) (x : Ctx) (q : PlaceId) : List AVal := c.stands (c.at p q x) q

end Cert

/-- Goes through two lists side by side. Where both keep one order it finds out whether all of the first is in the
second; else it may say no to that. -/
def along : List AVal → List AVal → Bool
  | [], _ => true
  | _ :: _, [] => false
  | a :: S, b :: T => if a = b then along S (b :: T) else along (a :: S) T
termination_by S T => S.length + T.length

/-- The kinds of primitives of which any may be in the list. -/
def kindsIn (T : List AVal) : List PKind := [.num, .str, .bool, .big, .sym].filter (T.contains <| .prim ·)

/-- Is it a primitive of one of these kinds, and one that those stand for? -/
def ofKind (ks : List PKind) : AVal → Bool
  | .const q => ks.contains q.kind && q.made q.kind
  | .like _ => ks.contains .num
  | _ => false

/-- Is it a number that gives all the answers of one of these? -/
def likeOne (T : List AVal) : AVal → Bool
  | .const q => q.made .num && T.any fun
      | .like us => us.all fun u => q.answer u.1 == some u.2
      | _ => false
  | .like ts => T.any fun
      | .like us => us.all fun u => ts.any (implies · u)
      | _ => false
  | _ => false

/-- Is all of the first list in the second, in whatever order? (A long one asks a table of the second.) -/
def allIn (S T : List AVal) : Bool :=
  if S.length ≤ 8 then S.all T.contains else
    let table := Std.HashSet.ofList T
    S.all table.contains

/-- Is all of the first list in the second, where every primitive of a kind has those that are named, and what is known of a
number those that it holds of? (Beside each other first, and only then in another order.) -/
def within (S T : List AVal) : Bool :=
  along S T ||
  let ks := kindsIn T
  let rest := S.filter fun a => !(ofKind ks a || likeOne T a)
  along rest T || allIn rest T

theorem along_sublist {S T : List AVal} (h : S.Sublist T) : along S T = true := by
  fun_induction along S T with
  | case1 => rfl
  | case2 => cases h
  | case3 S b T ih => exact ih ((List.sublist_cons_self b S).trans h)
  | case4 a S b T hne ih =>
    cases h with
    | cons _ h => exact ih h
    | cons_cons => exact absurd rfl hne

theorem within_refl (S : List AVal) : within S S = true := by simp [within, along_sublist (List.Sublist.refl S)]

/-- So; and what goes on from one place to the next is one list in memory, at which there is nothing to look. -/
def sub (S T : List AVal) : Bool := withPtrEq S T (fun _ => within S T) fun h => h ▸ within_refl S

/-- Are they the same? (Nobody looks at what is one list in memory.) -/
def alike (S T : List AVal) : Bool := withPtrEq S T (fun _ => S == T) fun h => by simp [h]

/-- One answer is like another that is the same. -/
instance {b : Bool} : Subsingleton {a : Bool // a = b} := ⟨fun x y => Subtype.ext (x.2.trans y.2.symm)⟩

/-- Pairs of lists of which the one is in the other, by where they are in memory. (`Squash`: that it is asked for by an address does not show in
what comes of it.) -/
abbrev Been := Squash (Std.HashMap (USize × USize) {e : List AVal × List AVal // sub e.1 e.2 = true})
def Been.none : Been := Squash.mk {}

/-- Is the first list in the second? What has been found so for two lists is not looked at again for the same two: a thousand objects hold a few
lists. (Short ones are looked at in less time than that takes.) -/
def subAgain (S T : List AVal) (been : Been) : {b : Bool // b = sub S T} × Been :=
  if (S.drop 8).isEmpty then (⟨sub S T, rfl⟩, been) else
    Squash.lift been (fun known =>
      withPtrAddr S (fun s => withPtrAddr T (fun t =>
        match known[(s, t)]? with
        | some e =>
          if h : (alike e.1.1 S && alike e.1.2 T) = true then
            (⟨true, by
              have := e.2
              simp only [alike, withPtrEq, Bool.and_eq_true, beq_iff_eq] at h
              rw [h.1, h.2] at this
              exact this.symm⟩, Squash.mk known)
          else (⟨sub S T, rfl⟩, Squash.mk known)
        | none => if h : sub S T = true then (⟨true, h.symm⟩, Squash.mk (known.insert (s, t) ⟨(S, T), h⟩)) else (⟨sub S T, rfl⟩, Squash.mk known))
        (fun _ _ => Subsingleton.elim _ _)) (fun _ _ => Subsingleton.elim _ _))

def subsRun : List (List AVal × List AVal) → Been → Bool × Been
  | [], been => (true, been)
  | e :: l, been => let r := subAgain e.1 e.2 been; if r.1.1 then subsRun l r.2 else (false, r.2)

/-- Is it so for the lists that `f` gives of each? -/
def subsEach {α : Type} (f : α → List (List AVal × List AVal)) : List α → Been → Bool
  | [], _ => true
  | a :: l, been => let r := subsRun (f a) been; if r.1 then subsEach f l r.2 else false

/-- Every primitive, undefined and null. -/
def flatVals : List AVal := [.undef, .null, .prim .num, .prim .str, .prim .bool, .prim .big, .prim .sym]
/-- What a method gives that gives primitives. -/
def givenVals (k : Key) : List AVal := (if (givenKinds k).2 then [.undef] else []) ++ (givenKinds k).1.map .prim
def foreignVals : List AVal := .outside :: flatVals
/-- What one of the library's own things may have. -/
def sharedVals : List AVal := .shared :: foreignVals


/-- Does this hold of all that the thing has, under whatever name? -/
def everyValue (c : Cert) (a : AVal) (f : List AVal → Bool) : Bool := f (c.elemsOf a) && (c.fieldsOf a).all fun e => f e.2
/-- And of all that the array has at whatever index? -/
def everyElem (c : Cert) (a : AVal) (f : List AVal → Bool) : Bool :=
  f (c.elemsOf a) && (c.fieldsOf a).all fun e => !namesElement e.1 || f e.2
/-- Every indexed element (including `numberedOf` for non-arrays like `typed`). -/
def everyIndex (c : Cert) (a : AVal) (f : List AVal → Bool) : Bool :=
  everyElem c a f && (a.sort.isArr || f (c.numberedOf a)) && (!a.sort.keepsOthers || f (c.othersOf a))

/-- What the array `u` has at index `drop` the array `t` has at index `to`, and so on. -/
def moved (c : Cert) (u t : AVal) (drop to : Nat) : Bool :=
  sub (c.elemsOf u) (c.elemsOf t) && (c.fieldsOf u).all fun e =>
    match String.toNat? e.1 with
    | some j => decide (j < drop) || sub e.2 (c.fieldOf t (toString (to + (j - drop))))
    | none => true

/-- Has the array nothing from the index `drop` on, for all that the certificate says? -/
def nothingFrom (c : Cert) (u : AVal) (drop : Nat) : Bool :=
  (c.elemsOf u).isEmpty && (c.fieldsOf u).all fun e =>
    match String.toNat? e.1 with
    | some j => decide (j < drop) || e.2.isEmpty
    | none => true

/-- A class and those above it, as values. -/
def classesUp (p : Program) (q : ClassId) : List AVal := .cls q :: (p.chain q).map .cls

/-- The names of the members that a class and those above it have for their instances. -/
def memberNames (p : Program) (q : ClassId) : List Key :=
  (p.chain q).flatMap fun r => match p.classes[r]? with | some k => k.members.map (·.1) | none => []

/-- What the object is looked up in: a class in those above it too, an instance and a prototype in the prototypes above. -/
def lookedUp (p : Program) : AVal → List AVal
  | .cls q => classesUp p q
  | .inst q s => .inst q s :: (p.chain q).map .proto
  | .proto q => .proto q :: (p.chain q).map .proto
  | a => [a]

/-- The prototypes of the classes on its chain, of an instance or a prototype: what they have been given it finds where it has
nothing of its own. -/
def protosAbove (p : Program) : AVal → List AVal
  | .inst q _ | .proto q => (p.chain q).map .proto
  | _ => []

/-- Where else it finds what it has not itself: in what the program has made its prototype, or that of one of those, and so on
from there. -/
def found (p : Program) (c : Cert) (a : AVal) : List AVal :=
  if c.finds.isEmpty then [] else (a :: protosAbove p a).flatMap c.findsOf

/-- What is found from there is found. (Whoever finds something is an object of properties, and so is that, or null.) -/
def linksOk (p : Program) (c : Cert) : Bool :=
  (c.links.toList.all fun e => allIn e.2 (c.findsOf e.1)) &&
  c.finds.toList.all fun e => e.1.sort.bag && e.2.all fun b => (b.sort.bag || b == .null) && allIn (found p c b) e.2

/-- The names under which there may be something special: under any other the object has only what it may have under every
name. -/
def namesOf (p : Program) (c : Cert) (a : AVal) : List Key :=
  objectMembers ++ functionMembers ++
    (match a with
      | .inst q s => memberNames p q ++ p.bornNames q ++ c.apartOf (.inst q s)
      | .proto q => memberNames p q
      | .obj sh s => p.shapeNames sh ++ c.apartOf (.obj sh s)
      | .fn f _ => ownStatics p f ++ p.givenNames f
      | .cls q => p.staticNames q ++ (p.chain q).flatMap p.staticNames
      | _ => []) ++
    (lookedUp p a).flatMap fun b => (c.fieldsOf b).map (·.1) ++ (c.gettersAt b).map (·.1) ++ (c.settersAt b).map (·.1)

/-- And those under which it may have an accessor. -/
def callNames (p : Program) (c : Cert) (a : AVal) : List Key :=
  "constructor" ::
    ((match a with | .inst q _ | .proto q => memberNames p q | _ => []) ++
      (lookedUp p a).flatMap fun b => (c.gettersAt b).map (·.1) ++ (c.settersAt b).map (·.1))

/-- What the object holds under the name, a class also what those above it do. -/
def heldOf (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .cls q => (classesUp p q).flatMap (c.fieldOf · k)
  | _ => c.fieldOf a k

/-- What the prototypes above hold under the name. -/
def inherited (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal := (protosAbove p a).flatMap (c.fieldOf · k)

/-- What of both comes together, as the certificate has it: many things have one list. -/
def heldParts (p : Program) (c : Cert) (a : AVal) (k : Key) : List (List AVal) :=
  (lookedUp p a).flatMap (c.fieldParts · k)

/-- The functions that a class has made, for what one of its members says: wherever the class was evaluated. -/
def madeBy (c : Cert) : Option (ClassId × FnId) → List AVal
  | some (r, g) => (c.evalsOf r).map (.fn g)
  | none => []

/-- The functions that reading the property calls. -/
def gettersOf (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .inst q _ | .proto q => madeBy c (p.getter q k) ++ c.getterAt a k ++ (protosAbove p a).flatMap (c.getterAt · k)
  | .cls q => (classesUp p q).flatMap (c.getterAt · k)
  | _ => c.getterAt a k

/-- The functions of the object's own accessors, getters or setters, under the name or under any. -/
def ownAccessors (c : Cert) (a : AVal) (k : Option Key) (get : Bool) : List AVal :=
  match k with
  | some k => if get then c.getterAt a k else c.setterAt a k
  | none => ((if get then c.gettersAt a else c.settersAt a).map (·.2)).flatten

/-- And of those that somebody gets to who looks for it there. -/
def seenAccessors (p : Program) (c : Cert) (a : AVal) (k : Option Key) (get : Bool) : List AVal :=
  (a :: found p c a).flatMap fun b => (lookedUp p b).flatMap (ownAccessors c · k get)

/-- The functions that storing it calls. -/
def settersOf (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .inst q _ | .proto q => madeBy c (p.setter q k) ++ c.setterAt a k ++ (protosAbove p a).flatMap (c.setterAt · k)
  | .cls q => (classesUp p q).flatMap (c.setterAt · k)
  | _ => c.setterAt a k

/-- The same, with those that it finds. -/
def gettersAll (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  (a :: found p c a).flatMap (gettersOf p c · k)
def settersAll (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  (a :: found p c a).flatMap (settersOf p c · k)

/-- What has gone out to code from outside. -/
def Cert.gone (p : Program) (c : Cert) : List AVal := c.stands 0 p.out

/-- What may go to those that have the place: what stands there, and what they have in any case, but where that is asked for too. -/
def Cert.outsAt (p : Program) (c : Cert) (q : PlaceId) : List AVal := if asks p q then c.stands 0 q else foreignVals ++ c.stands 0 q

/-- What may go to code from outside. -/
def Cert.outs (p : Program) (c : Cert) : List AVal := foreignVals ++ c.gone p

/-- What code from outside may give: its own, that, or what the library keeps. -/
def Cert.comes (p : Program) (c : Cert) : List AVal := foreignVals ++ (c.gone p ++ c.stands 0 p.kept)

/-- What a read gives that is the library's affair, or that of code from outside. -/
def answer (p : Program) (c : Cert) (a : AVal) : List AVal :=
  match a.sort with
  | .outside => c.comes p
  | .shared => sharedVals
  | _ => foreignVals

/-- What the call leaves at its result, where it has one. -/
def gives (p : Program) (c : Cert) (x : Ctx) (S : List AVal) : Option PlaceId → Bool
  | some d => sub S (c.seen p x d)
  | none => true

/-- The class's own function under the name, made wherever the class was. -/
def methodVals (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .inst q _ | .proto q => madeBy c (p.method q k)
  | _ => []

def classVals : AVal → List AVal
  | .inst q _ | .proto q => [.cls q]
  | _ => []

/-- A class's prototype. -/
def protoVals : AVal → List AVal
  | .cls q => [.proto q]
  | _ => []

/-- What a prototype has itself of its class: the methods under the name, or under any. -/
def protoMethods (p : Program) (c : Cert) : AVal → Option Key → List AVal
  | .proto q, some k => madeBy c (p.method q k)
  | .proto q, none => (memberNames p q).flatMap fun k => madeBy c (p.method q k)
  | _, _ => []

/-- And its accessors, getters or setters. -/
def protoAccessors (p : Program) (c : Cert) (a : AVal) (k : Option Key) (get : Bool) : List AVal :=
  match a with
  | .proto q => ((k.map ([·])).getD (memberNames p q)).flatMap fun k => madeBy c (if get then p.getter q k else p.setter q k)
  | _ => []

/-- What `Object.getPrototypeOf` gives of it, where the program has not made another one its prototype. -/
def protosOf (p : Program) : AVal → List AVal
  | .inst q _ => [.proto q]
  | .proto q => match p.parent q with | some r => [.proto r] | none => [.shared]
  | .cls q => match p.parent q with | some r => [.cls r] | none => [.shared]
  | .undef | .null => []
  | .obj _ _ => [.shared, .null]
  | .outside | .typed _ | .shared => sharedVals
  | _ => [.shared]

def Inhabit.toAVal : Inhabit → AVal
  | .undef => .undef
  | .null => .null
  | .prim k => .prim k
  | .const q => .const q
  | .typed tid => .typed tid

def inhabit (p : Program) (c : Cert) (tid : TypeId) : List AVal :=
  let (hasAny, xs) := inhabitOf p tid
  (if hasAny then c.comes p else []) ++ xs.map Inhabit.toAVal

def typedReadVals (p : Program) (c : Cert) (tid : TypeId) (k : Key) : List AVal :=
  match propRead p tid k with
  | .known opt pt => (if opt then [.undef] else []) ++ inhabit p c pt
  | .num => [.prim .num]
  | .size => [.undef, .prim .num]
  | .absent => [.undef]
  | .any => c.comes p

/-- What a thing of whoever hands it over has lost, or may have. (What tells how long it is nobody can delete.) -/
def typedLost (p : Program) (c : Cert) (a : AVal) (tid : TypeId) (k : Key) : List AVal :=
  match propRead p tid k with
  | .known _ _ => if !isSharp k && c.isDeleted a k then [.undef] else []
  | _ => []

def typedAnyReadVals (p : Program) (c : Cert) (tid : TypeId) (w : PKind) : List AVal :=
  match anyRead p tid w with
  | some ts => .undef :: ts.flatMap (inhabit p c)
  | none => c.comes p ++ (allPropTys p tid).flatMap (inhabit p c)

def typedIterVals (p : Program) (c : Cert) (tid : TypeId) : List AVal :=
  match iterElem p tid with
  | some ts => ts.flatMap (inhabit p c)
  | none => c.comes p

def typedCallVals (p : Program) (c : Cert) (tid : TypeId) : List AVal :=
  match callRet p tid with
  | some retTid => inhabit p c retTid
  | none => c.comes p

def typedMethodVals (p : Program) (c : Cert) (tid : TypeId) (k : Key) : List AVal :=
  match methodRet p tid k with
  | some retTid => inhabit p c retTid
  | none => c.comes p

/-- What of the library's own the read may give. -/
def sharedOf (p : Program) (a : AVal) (k : Key) : List AVal := if sharedAt p a.sort k then [.shared] else []

/-- What code from outside may have put there, where that is an array of numbers. -/
def givenTo (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal := if a.sort = .nums ∧ numsGiven k = true then c.comes p else []

/-- Does a read of the name find what the prototypes above have been given (including a born property that may have been deleted)? -/
def mayInherit (p : Program) (c : Cert) (a : AVal) (k : Key) : Bool :=
  inheritsAt p a.sort k || (readOf p a.sort k == .born && c.isDeleted a k)

/-- Has the object or any prototype on its class chain been marked deleted under `k` (e.g. shadowed by a setter)? -/
def memberDeleted (p : Program) (c : Cert) (a : AVal) (k : Key) : Bool :=
  !isSharp k && (c.isDeleted a k || (protosAbove p a).any (c.isDeleted · k) ||
    match a with
    | .cls q => (classesUp p q).any (c.isDeleted · k)
    | _ => false)

/-- What comes of reading what is not there. (Of a private name nothing: that throws.) -/
def absent (k : Key) : List AVal := if isSharp k then [] else [.undef]

/-- What reading a property can give, where the program has changed no prototype; `none` where there is no rule. -/
def readSet (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List AVal) :=
  match readOf p a.sort k with
  | .own => some (absent k ++ (heldOf p c a k ++ inherited p c a k))
  | .member => some (if memberDeleted p c a k then .undef :: (methodVals p c a k ++ heldOf p c a k ++ inherited p c a k)
      else methodVals p c a k ++ heldOf p c a k ++ inherited p c a k)
  | .born => some (if !isSharp k && (c.isDeleted a k || c.isShrunk a) then .undef :: (heldOf p c a k ++ inherited p c a k) else heldOf p c a k)
  | .library => some (.undef :: .outside :: (heldOf p c a k ++ inherited p c a k ++ sharedOf p a k))
  | .static => some (foreignVals ++ (heldOf p c a k ++ sharedOf p a k))
  | .made => some (classVals a ++ heldOf p c a k ++ inherited p c a k)
  | .proto => some (protoVals a)
  | .num => some [.prim .num]
  | .size => some [.undef, .prim .num]
  | .absent => some [.undef]
  | .plain => some (answer p c a ++ sharedOf p a k ++ givenTo p c a k)
  | .typedRead =>
      match a with
      | .typed tid => some (typedReadVals p c tid k ++ c.fieldOf a k ++ sharedOf p a k ++ typedLost p c a tid k)
      | _ => none
  | .throws => some []
  | .unknown => none

/-- And with what the thing finds, where it may have nothing itself. -/
def readAll (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List AVal) :=
  if (found p c a).isEmpty || !mayInherit p c a k then readSet p c a k
  else if (a :: found p c a).all fun b => (readSet p c b k).isSome then
    some (absent k ++ (a :: found p c a).flatMap fun b => (readSet p c b k).getD [])
  else none

def readOk (p : Program) (c : Cert) (x : Ctx) (a : AVal) (k : Key) (d : PlaceId) : Bool :=
  match readAll p c a k with
  | some S => sub S (c.seen p x d)
  | none => false

/-- What `readSet` puts together, by itself, as the certificate has it: many things have one list. -/
def readParts (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List (List AVal)) :=
  match readOf p a.sort k with
  | .own => some (absent k :: heldParts p c a k)
  | .member => some ((if memberDeleted p c a k then [.undef] else []) :: methodVals p c a k :: heldParts p c a k)
  | .library => some ([.undef, .outside] :: sharedOf p a k :: heldParts p c a k)
  | .static => some (foreignVals :: sharedOf p a k :: heldParts p c a k)
  | _ => (readSet p c a k).map ([·])

/-- And what `readAll` does. -/
def readAllParts (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List (List AVal)) :=
  if (found p c a).isEmpty || !mayInherit p c a k then readParts p c a k
  else if (a :: found p c a).all fun b => (readParts p c b k).isSome then
    some (absent k :: (a :: found p c a).flatMap fun b => (readParts p c b k).getD [])
  else none

/-- So many are looked at one by one, and of more what they have in common first. -/
def few : Nat := 32

/-- `a` comes to those that have the list, where it is one of the first so many. -/
def joined (S : List AVal) (a : AVal) : Nat → List (List AVal × List AVal) → Option (List (List AVal × List AVal))
  | n + 1, (T, A) :: l => if alike S T then some ((T, a :: A) :: l) else (joined S a n l).map ((T, A) :: ·)
  | _, _ => none

/-- The lists, with all that have them. (One that comes back after many others is there again: nobody looks through them all.) -/
def gathered (l : List (List AVal × AVal)) : List (List AVal × List AVal) :=
  l.foldl (fun g e => (joined e.1 e.2 16 g).getD ((e.1, [e.2]) :: g)) []

/-- The lists by themselves, and most of them once. -/
def distinct (l : List (List AVal)) : List (List AVal) := (gathered (l.map (·, .undef))).map (·.1)

/-- All of these may be turned into a primitive. -/
def coercible (c : Cert) (S : List AVal) : Bool := sub (S.filter (!·.sort.plain)) c.coerced

/-- The names that the value may spell as an index; `none` where that may be any. -/
def keysOf : AVal → Option (List Key)
  | .undef => some ["undefined"]
  | .null => some ["null"]
  | .const q => some (if q.kind = .bool then ["true", "false"] else [q.text])
  | .prim .bool => some ["true", "false"]
  | _ => none

/-- All that stands at the place are arrays that the program has made, and this holds of them. -/
def arrays (S : List AVal) (f : AVal → Bool) : Bool := S.all fun u => u.sort.isArr && f u

/-- What context `x` hands over comes to the parameters of context `y`, which runs the function, and what is beyond them to
its rest array. -/
def argsOk (p : Program) (c : Cert) (x y : Ctx) (fn : Fn) (args : Args) : Bool :=
  (bind fn.params args.fixed).all (fun
    | (q, some s) => sub (c.seen p x s) (c.seen p y q)
    | (q, none) => (c.seen p y q).contains .undef) &&
  (match args.more with
    | none => true
    | some m => arrays (c.seen p x m) fun u =>
        (fn.params.drop args.fixed.length).zipIdx.all fun q => sub (c.fieldOf u (toString q.2)) (c.seen p y q.1)) &&
  match fn.rest with
  | none => true
  | some r => arrays (c.seen p y r) fun t =>
      ((args.fixed.drop fn.params.length).zipIdx.all fun s => sub (c.seen p x s.1) (c.fieldOf t (toString s.2))) &&
      match args.more with
      | none => true
      | some m => (c.seen p x m).all fun u =>
          moved c u t (fn.params.length - args.fixed.length) (args.fixed.length - fn.params.length)

/-- Context `x` calls function `f`, made in context `e`, with one of `S` for `this`, and enters context `y`: that is one of
the function, and has what the call gives. -/
def entered (p : Program) (c : Cert) (x y : Ctx) (f : FnId) (e : Ctx) (S : List AVal) (args : Args)
    (d : Option PlaceId) : Bool :=
  match p.fns[f]? with
  | none => false
  | some fn =>
    decide (c.ctxs[y]? = some (f, e)) && decide (e < y) && sub S (c.seen p y fn.self) && argsOk p c x y fn args &&
    gives p c x (c.seen p y fn.ret) d

/-- Instruction `n` of context `x` calls the function with `a` for `this`. -/
def callOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (f : FnId) (e : Ctx) (a : AVal) (args : Args)
    (d : Option PlaceId) : Bool :=
  entered p c x (c.enterAt x n f e a.whole) f e [a] args d

/-- And with each of these. (What the call hands over and gives is looked at once for all that enter one context: code from
outside calls whatever it has with whatever it has. Where the certificate says nothing of the call by itself, that is one for all.) -/
def callAll (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (f : FnId) (e : Ctx) (S : List AVal) (args : Args)
    (d : Option PlaceId) : Bool :=
  if (c.enter[(x, n, f, e)]?).isNone then S.isEmpty || entered p c x (c.outer.getD (f, e) 0) f e S args d else
  let ys := S.map fun a => (c.enterAt x n f e a.whole, a)
  (ys.map (·.1)).eraseDups.all fun y => entered p c x y f e ((ys.filter (·.1 == y)).map (·.2)) args d

/-- What the program made among these has gone out to code from outside. (The library's functions are taken for such.) -/
def goneOut (p : Program) (c : Cert) (S : List AVal) : Bool :=
  sub (S.filter fun a => !a.sort.plain) (c.outs p) &&
  S.all fun a => a.sort != .nums ||
    (sub ((c.fieldOf a "buffer").filter fun b => !b.sort.plain) (c.outs p) &&
     sub ((c.fieldOf a "parent").filter fun b => !b.sort.plain) (c.outs p))

/-- So has what the call hands over. -/
def argsOut (p : Program) (c : Cert) (x : Ctx) (args : Args) : Bool :=
  args.fixed.all (fun s => goneOut p c (c.seen p x s)) &&
  match args.more with
  | none => true
  | some m => (c.seen p x m).all fun u => everyValue c u (goneOut p c)

/-- Code from outside is called with `a` for `this`: that and what the call hands over have gone out to it, each to its place of
`to`, and it gives `R`. -/
def handedWith (p : Program) (c : Cert) (x : Ctx) (to : List PlaceId) (a : AVal) (args : Args) (R : List AVal)
    (d : Option PlaceId) : Bool :=
  sub [a] (c.outsAt p (takesAt p to 0)) &&
  args.fixed.zipIdx.all (fun s => sub (c.seen p x s.1) (c.outsAt p (takesAt p to (s.2 + 1)))) &&
  (List.range (to.length - 1)).all (fun i => i ≤ args.fixed.length || sub [.undef] (c.outsAt p (takesAt p to i))) &&
  (match args.more with
    | none => true
    | some m => (c.seen p x m).all fun u => (List.range (to.length + 1)).all fun i =>
        everyValue c u (sub · (c.outsAt p (takesAt p to (args.fixed.length + i + 1))))) &&
  gives p c x R d

def handedOk (p : Program) (c : Cert) (x : Ctx) (a : AVal) (args : Args) (d : Option PlaceId) : Bool :=
  handedWith p c x [] a args (c.comes p) d

def handedFor (p : Program) (c : Cert) (x : Ctx) (g a : AVal) (args : Args) (d : Option PlaceId) : Bool :=
  match g with
  | .typed tid => handedWith p c x (callTo p (.typed tid)) a args (typedCallVals p c tid) d
  | _ => handedOk p c x a args d

/-- So it is where one of these is no function of the program's. -/
def outsideOk (p : Program) (c : Cert) (x : Ctx) (S : List AVal) (a : AVal) (args : Args) (d : Option PlaceId) : Bool :=
  S.all fun g => !callsLibrary p g.sort || (g != .shared && handedFor p c x g a args d)

/-- And with each of `T` for `this`. -/
def outsideAll (p : Program) (c : Cert) (x : Ctx) (S T : List AVal) (args : Args) (d : Option PlaceId) : Bool :=
  match T with
  | [] => true
  | a :: _ => outsideOk p c x S a args d &&
      ((S.filter fun g => callsLibrary p g.sort).map fun g => takesAt p (callTo p g.sort) 0).eraseDups.all fun q => sub T (c.outsAt p q)

/-- All functions among these may be called so. -/
def callsOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (S : List AVal) (a : AVal) (args : Args)
    (d : Option PlaceId) : Bool :=
  S.all fun
    | .fn g e => callOk p c x n g e a args d
    | _ => true

/-- The getters among these run with `a` for `this`, and what they give is called. -/
def getsOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (S : List AVal) (a : AVal) (args : Args)
    (d : Option PlaceId) : Bool :=
  S.all fun
    | .fn g e => callOk p c x n g e a ⟨[], none⟩ none &&
        match p.fns[g]? with
        | some fn =>
            let R := c.seen p (c.enterAt x n g e a.whole) fn.ret
            outsideOk p c x R a args d && callsOk p c x n R a args d
        | none => true
    | _ => true

/-- Instruction `n` of context `x` reads the property `k` of `a` into `d`. -/
def getOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (a : AVal) (k : Key) (d : PlaceId) : Bool :=
  readOk p c x a k d && callsOk p c x (some n) (gettersAll p c a k) a ⟨[], none⟩ (some d)

/-- It reads the property of each of these. Where they are many, what they have there is looked at once for all that have one
list. -/
def getEach (p : Program) (c : Cert) (x : Ctx) (n : Nat) (S : List AVal) (k : Key) (d : PlaceId) : Bool :=
  if S.length ≤ few then S.all fun a => getOk p c x n a k d else
    let all := S.map fun a => readAllParts p c a k
    all.all (·.isSome) && (distinct (all.flatMap (·.getD []))).all (sub · (c.seen p x d)) &&
    S.all fun a => callsOk p c x (some n) (gettersAll p c a k) a ⟨[], none⟩ (some d)

/-- It reads `super.k`: what `b` has there, whose getter runs with `a` for `this`. -/
def superOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (b a : AVal) (k : Key) (d : PlaceId) : Bool :=
  readOk p c x b k d && callsOk p c x (some n) (gettersAll p c b k) a ⟨[], none⟩ (some d)

/-- May it get a property of its own under a name that nobody knows? Not one of the library's functions or classes nor its
prototype, which the library reads under some names itself. -/
def definesAny (p : Program) (a : AVal) : Bool :=
  a.sort.bag && match a with | .proto q | .cls q => !p.isLibrary q | .fn f _ => p.makes f != .library | _ => true

/-- May it get an accessor under such a name? A function may not, which has `call`, `apply` and `bind`. -/
def accessorsAny (p : Program) (a : AVal) : Bool := definesAny p a && !isFn a

/-- What stands at `s` is stored there, where no setter takes it. -/
def keepsOk (p : Program) (c : Cert) (x : Ctx) (a : AVal) (k : Key) (s : PlaceId) : Bool :=
  match storeOf p a.sort k with
  | .field => sub (c.seen p x s) (c.fieldOf a k) && (!(a.sort.isArr && namesElement k) || (c.deletedOf a).contains none)
  | .accessor =>
      (c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (found p c a).isEmpty || sub (c.seen p x s) (c.fieldOf a k)
  | .length => coercible c (c.seen p x s) && (!a.sort.isArr || (c.seen p x s).all fun w =>
      if w == .const ⟨.num, "0"⟩ then c.isShrunk a || (c.deletedOf a).contains none else (c.deletedOf a).contains none)
  | .out => sub (c.seen p x s) (c.outs p)
  | .typedStore => sub (c.seen p x s) (c.outsAt p p.given) && sub (c.seen p x s) (c.fieldOf a k)
  | .flat => sub (c.seen p x s) flatVals
  | .throws => true
  | .unknown => false

/-- It stores what stands at `s` there. -/
def storeOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (a : AVal) (k : Key) (s : PlaceId) : Bool :=
  callsOk p c x (some n) (settersAll p c a k) a ⟨[s], none⟩ none && keepsOk p c x a k s

/-- The kind of the text that an index spells, where nobody knows more of it. -/
def kindOf : AVal → PKind
  | .prim w => w
  | .like _ => .num
  | _ => .str

/-- Is all in `D` that the object itself gives under any name of the kind, but for what its getters do? -/
def anyIn (p : Program) (c : Cert) (a : AVal) (w : PKind) (D : List AVal) : Bool :=
  let named := ((namesOf p c a).filter (maySpell w)).map (readParts p c a)
  D.contains .undef && named.all (·.isSome) &&
  (distinct (named.flatMap (·.getD []) ++ (lookedUp p a).flatMap fun b => [c.elemsOf b, c.numberedOf b, c.othersOf b])).all (sub · D)

/-- The certificate's sets of all that is there have all of it. -/
def anysOk (p : Program) (c : Cert) : Bool := c.anys.toList.all fun e => e.1.sort.bag && anyIn p c e.1 .str e.2

/-- Is it in `D`? (Where the certificate says what it is, that has been looked at.) -/
def anyOk (p : Program) (c : Cert) (a : AVal) (w : PKind) (D : List AVal) : Bool :=
  match w, c.anysOf a with
  | .str, some S => sub S D
  | _, _ => anyIn p c a w D

/-- The accessors that `b` has under any name of the kind, as `fs` gives them of each, run with `a` for `this`. (Every kind may
spell `0`, where all are that may stand under a name that is not listed.) -/
def callsAny (p : Program) (c : Cert) (x : Ctx) (n : Nat) (fs : AVal → Key → List AVal) (a b : AVal) (w : PKind) (args : Args)
    (d : Option PlaceId) : Bool :=
  callsOk p c x (some n) (fs b "0") a args d &&
  (callNames p c b).all fun k => !maySpell w k || callsOk p c x (some n) (fs b k) a args d

/-- It reads a property whose name nobody knows, only the kind of the index that spells it. (What the thing finds is gone through
once, whatever the names are that each has.) -/
def getAnyOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (a : AVal) (w : PKind) (d : PlaceId) : Bool :=
  if a.sort.bag then
    (a :: found p c a).all fun b =>
      anyOk p c b w (c.seen p x d) && callsAny p c x n (gettersOf p c) a b w ⟨[], none⟩ (some d)
  else match a with
    | .typed tid => everyValue c a (sub · (c.seen p x d)) && sub (typedAnyReadVals p c tid w) (c.seen p x d)
    | _ => (!(a.sort.isArr || a.sort == .nums) || everyValue c a (sub · (c.seen p x d))) && (a.sort != .nums || sub (c.comes p) (c.seen p x d)) &&
        sub (answer p c a) (c.seen p x d)

/-- The array takes these under a name that is a text of which nobody knows more: an element's, its length, or another. -/
def takesAny (c : Cert) (a : AVal) (S : List AVal) : Bool :=
  sub S (c.looseOf a true) && sub S (c.looseOf a false) && sub S (c.takenOf a) && coercible c S

/-- The object `t` may have these under every name but the ones listed. -/
def othersOk (c : Cert) (t : AVal) (S : List AVal) (ks : List Key) : Bool :=
  sub S (c.elemsOf t) || t.sort.keepsOthers && sub S (c.othersOf t) && (c.apartOf t).all fun k => ks.contains k || sub S (c.fieldOf t k)

/-- The object may have these under such a name: a number's, or any but the ones listed. -/
def underAny (c : Cert) (a : AVal) (S : List AVal) (w : PKind) (but : List Key) : Bool :=
  sub S (c.elemsOf a ++ if w = .num ∨ w = .big ∨ w = .sym then c.numberedOf a else []) || othersOk c a S but

/-- It stores under such a name: what it stores is among all that may stand under any, so of those that are listed it is only asked
whether anybody knows what a store under them does. -/
def storeAnyOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (a : AVal) (w : PKind) (s : PlaceId) (but : List Key) : Bool :=
  if a.sort.bag then
    (match a with
      | .cls q => !p.fromOutside q && !p.isLibrary q
      | .proto q => !p.isLibrary q
      | .fn f _ => p.makes f != .library
      | _ => true) &&
    (namesOf p c a).all (fun k => !maySpell w k || storeOf p a.sort k != .unknown) &&
    (a :: found p c a).all (fun b => callsAny p c x n (settersOf p c) a b w ⟨[s], none⟩ none) &&
    underAny c a (c.seen p x s) w but
  else match a.sort with
    | .undef | .null | .prim _ => true
    | .nums => sub (c.seen p x s) flatVals && (!maySpell w "parent" || sub (c.seen p x s) (c.fieldOf a "parent"))
    | .outside => sub (c.seen p x s) (c.outs p)
    | .typed _ => sub (c.seen p x s) (c.outsAt p p.given) && underAny c a (c.seen p x s) w but
    | .arr _ _ => takesAny c a (c.seen p x s) && (c.deletedOf a).contains none
    | _ => false

/-- Reads under such a name of each of these objects, as `getAnyOk` has it of one. What many of them find is gone through once,
and so is where among that there are accessors at all. -/
def getAnyEach (p : Program) (c : Cert) (x : Ctx) (n : Nat) (S : List AVal) (w : PKind) (d : PlaceId) : Bool :=
  let all := (Std.HashSet.ofList (S.flatMap fun a => a :: found p c a)).toList
  let asked := all.filter fun b =>
    !(gettersOf p c b "0").isEmpty || (callNames p c b).any fun k => maySpell w k && !(gettersOf p c b k).isEmpty
  all.all (fun b => anyOk p c b w (c.seen p x d)) &&
  (asked.isEmpty || S.all fun a => (a :: found p c a).all fun b =>
    !asked.contains b || callsAny p c x n (gettersOf p c) a b w ⟨[], none⟩ (some d))

/-- The kinds of names among these under which that has been looked at for all objects among those, where they are many. -/
def anyKinds (p : Program) (c : Cert) (x : Ctx) (n : Nat) (S T : List AVal) (d : PlaceId) : List PKind :=
  let those := S.filter (·.sort.bag)
  if those.length ≤ few then [] else
    ([.num, .str, .bool, .big, .sym] : List PKind).filter fun w =>
      T.any (fun j => (keysOf j).isNone && kindOf j == w) && getAnyEach p c x n those w d

/-- What the method `k` of `a` does, called with `b` for `this`, but for what `a` holds under the name. -/
def invokeRest (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (a b : AVal) (k : Key) (args : Args)
    (d : Option PlaceId) : Bool :=
  callsOk p c x n (methodVals p c a k) b args d && getsOk p c x n (gettersOf p c a k) b args d &&
  (k != "toString" || callsOk p c x n (gettersAll p c b toStringTag) b ⟨[], none⟩ none) &&
  match invokeOf p a.sort k with
  | .throws => true
  | .prim => argsOut p c x args && gives p c x (givenVals k) d
  | .self => gives p c x [b] d
  | .nums =>
      let r := AVal.nums (c.siteAt x (n.getD 0))
      argsOut p c x args && gives p c x [r] d && sub (c.fieldOf a "buffer") (c.fieldOf r "buffer") &&
      sub (c.fieldOf a "parent") (c.fieldOf r "parent") && sub (c.fieldOf a "\uE001slice") (c.fieldOf r "\uE001slice") &&
      sub (c.fieldOf a "\uE001of") (c.fieldOf r "\uE001of") &&
      sub foreignVals (c.fieldOf r "buffer") && sub foreignVals (c.fieldOf r "parent")
  | .plain => argsOut p c x args && gives p c x (answer p c a) d
  | .out => handedOk p c x b args d
  | .typedCall =>
      match a with
      | .typed tid => handedWith p c x (methodTo p tid k) b args (typedMethodVals p c tid k) d
      | _ => false
  | .unknown => false

/-- The call of the method `k` that `a` has, where the program has changed no prototype, with `b` for `this`. -/
def invokeOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (a b : AVal) (k : Key) (args : Args)
    (d : Option PlaceId) : Bool :=
  outsideOk p c x (heldOf p c a k ++ inherited p c a k) b args d &&
  callsOk p c x n (heldOf p c a k ++ inherited p c a k) b args d && invokeRest p c x n a b k args d

/-- And of one that it finds. -/
def invokeAll (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (a b : AVal) (k : Key) (args : Args)
    (d : Option PlaceId) : Bool :=
  (a :: found p c a).all (invokeOk p c x n · b k args d)

/-- The call of the method that each of these has, with itself for `this`. Where they are many, what they hold under the name is
looked at once for all that hold one list there: so it is with what code from outside has got hold of. -/
def invokeEach (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (S : List AVal) (k : Key) (args : Args)
    (d : Option PlaceId) : Bool :=
  if S.length ≤ few then S.all fun a => invokeAll p c x n a a k args d else
    (gathered (S.flatMap fun a => (a :: found p c a).flatMap fun b => (heldParts p c b k).map (·, a))).all (fun e =>
      -- (in the order in which they stand elsewhere)
      let who := e.2.reverse
      outsideAll p c x e.1 who args d && e.1.all fun
        | .fn g i => callAll p c x n g i who args d
        | _ => true) &&
    S.all fun a => (a :: found p c a).all (invokeRest p c x n · a k args d)

/-- Instruction `n` of context `x` runs the constructor that makes an instance of the class, with `a` for `this`. -/
def ctorOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (q : ClassId) (a : AVal) (args : Args) : Bool :=
  match p.ctor q with
  | some (r, h) => (c.evalsOf r).all fun e => callOk p c x (some n) h e a args none
  | none => true

/-- It calls the function with `new`: with the object that this makes for `this`, which finds more in what stands under the
function's `prototype`. What comes is that object, or another that the function returns. -/
def newOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (d : PlaceId) (h : FnId) (e : Ctx) (args : Args) : Bool :=
  match p.makes h with
  | .objects =>
      let a := .obj 0 (c.siteAt x n)
      (c.seen p x d).contains a && callOk p c x (some n) h e a args none &&
      (c.fieldOf (.fn h e) "prototype").all (fun w =>
        match relinkOf p (.obj 0) w.sort with
        | .links => (c.linksOf a).contains w
        | .nothing => true
        | .unknown => false) &&
      match p.fns[h]? with
      | some fn => sub ((c.seen p (c.enterAt x (some n) h e a) fn.ret).filter (!·.sort.noThing)) (c.seen p x d)
      | none => true
  | .nothing | .generators => true
  | .library | .bound | .unknown => false

/-- Where the object keeps what it is given under the name, or under any. (What it may have under others it may not have under a
number that is listed.) -/
def keptAt (c : Cert) (t : AVal) (k : Key) : List AVal :=
  if k = Cert.anyName ∨ k = Cert.taken then c.elemsOf t else if k = Cert.numbered then cat (c.elemsOf t) (c.numberedOf t) else c.fieldOf t k

/-- What comes with this type gives the object `t` what the type says under the names that it tells of, and under others what it says
of all, or anything. -/
def typedInto (p : Program) (c : Cert) (t u : AVal) (tid : TypeId) (but : List Key) : Bool :=
  othersOk c t (match indexed p tid with | some i => inhabit p c i | none => c.comes p) (declared p tid ++ but) &&
  (declared p tid).all fun k => but.contains k || match readAll p c u k with | some S => sub S (c.fieldOf t k) | none => false

/-- What the accessors of `u` give the object `t` has too, and what `u` gives without a name. -/
def copiedRest (p : Program) (c : Cert) (x : Ctx) (n : Nat) (t u : AVal) (but : List Key) : Bool :=
  (c.gettersAt u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered || e.2.all fun
    | .fn g i => callOk p c x (some n) g i u ⟨[], none⟩ none &&
        match p.fns[g]? with
        | some fn => sub (c.seen p (c.enterAt x (some n) g i u.whole) fn.ret) (keptAt c t e.1)
        | none => true
    | _ => true) &&
  (c.settersAt u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered || !c.mayLackGetter u e.1 ||
    (keptAt c t e.1).contains .undef) &&
  (u.sort != .prim .str || (c.elemsOf t).contains (.prim .str)) &&
  (u.sort != .outside && u.sort != .shared || sub (answer p c u) (c.elemsOf t)) &&
  (u.sort != .nums || sub (c.comes p) (c.elemsOf t))

/-- What `u` has under a name that is said, under any and by its accessors, the object `t` has too. -/
def copiedOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (t u : AVal) (but : List Key) : Bool :=
  sub (c.elemsOf u) (c.elemsOf t) &&
  (c.fieldsOf u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered && e.1 != Cert.taken || sub e.2 (keptAt c t e.1)) &&
  copiedRest p c x n t u but

/-- But for the lists that are held against each other, instruction `n` of context `x` gives the object `t` what `u` has itself, but for these
names. -/
def assignRest (p : Program) (c : Cert) (x : Ctx) (n : Nat) (t u : AVal) (but : List Key) : Bool :=
  copiedRest p c x n t u but && othersOk c t (c.othersOf u) (c.apartOf u ++ but) &&
  match u.sort with | .typed tid => typedInto p c t u tid but | _ => true

/-- Where `t` keeps what comes under each of these names, put together once. -/
def KeptOf (c : Cert) (t : AVal) := Std.DHashMap Key fun k => {T : List AVal // T = keptAt c t k}
def keptOf (c : Cert) (t : AVal) (us : List AVal) : KeptOf c t :=
  us.foldl (fun m u => (c.fieldsOf u).foldl (fun m e => if m.contains e.1 then m else m.insert e.1 ⟨keptAt c t e.1, rfl⟩) m) Std.DHashMap.emptyWithCapacity
def KeptOf.at {c : Cert} {t : AVal} (m : KeptOf c t) (k : Key) : {T : List AVal // T = keptAt c t k} := (m.get? k).getD ⟨keptAt c t k, rfl⟩

/-- The lists of `u` that have to be in those of `t`. -/
def copied (c : Cert) (t : AVal) (kept : KeptOf c t) (but : List Key) (u : AVal) : List (List AVal × List AVal) :=
  (c.elemsOf u, c.elemsOf t) :: (c.fieldsOf u).filterMap fun e =>
    if but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered && e.1 != Cert.taken then none else some (e.2, (kept.at e.1).1)

/-- Instruction `n` of context `x` gives each of the objects `ts` what each of the others has itself, but for these names. -/
def assignAll (p : Program) (c : Cert) (x : Ctx) (n : Nat) (ts us : List AVal) (but : List Key) : Bool :=
  ts.all fun t => t.sort.isObj && subsEach (copied c t (keptOf c t us) but) us .none && us.all (assignRest p c x n t · but)

/-- All that each of these has is there. -/
def valuesIn (c : Cert) (us : List AVal) (T : List AVal) : Bool :=
  subsEach (fun u => (c.elemsOf u, T) :: (c.fieldsOf u).map fun e => (e.2, T)) us .none

/-- May the test of the value come out as `b`? -/
def mayPass (p : Program) (c : Cert) (x : Ctx) (b : Bool) (a : AVal) : Test → Bool
  | .inst q => (c.seen p x q).any fun e => mayInst p a.sort e.sort b || (found p c a).any (mayFindInst p ·.sort e.sort b) ||
      a.sort.isOutside && (c.gone p).any (·.sort = e.sort)
  | .tag k q => !(gettersAll p c a k).isEmpty ||
      ((readAll p c a k).getD []).any fun w => (c.seen p x q).any fun e => w.maySame e b
  | .same q => (c.seen p x q).any (a.maySame · b)
  | .value t => a.mayNumber t b
  | .there q => !(c.seen p x q).isEmpty
  | .number k t => !(gettersAll p c a k).isEmpty || ((readAll p c a k).getD []).any (·.mayNumber t b)
  | .prop k pt => !(gettersAll p c a k).isEmpty ||
      ((readAll p c a k).getD []).any fun w =>
        match pt with
        | .truthy => w.mayTruthy b
        | .typeof t => mayTypeof p w.sort t b
        | .arr => mayArr p w.sort b
        | .inst q => (c.seen p x q).any fun e => mayInst p w.sort e.sort b || (found p c w).any (mayFindInst p ·.sort e.sort b) ||
            w.sort.isOutside && (c.gone p).any (·.sort = e.sort)
  | .has k => mayHave p a.sort k b || !(found p c a).isEmpty || (!b && ((readOf p a.sort k == .born && (c.isDeleted a k || c.isShrunk a)) || (readOf p a.sort k == .typedRead && c.isDeleted a k))) ||
      (b && !((c.fieldOf a k).isEmpty && (inherited p c a k).isEmpty && (gettersOf p c a k).isEmpty &&
        (settersOf p c a k).isEmpty))
  | .arr => mayArr p a.sort b
  | .sparse => !b || a.sort.isArr && !(c.deletedOf a).isEmpty
  | .typeof t => mayTypeof p a.sort t b
  | .truthy => a.mayTruthy b
  | .made (.isa t) => (match a with | .typed tid => if b then !c.apartTypes.contains (tid, t) else !c.isBelow tid t | _ => !b)
  | .made m => isMade p a.sort m == b

/-- What is left of the values when the test has come out as `b`. -/
def passed (p : Program) (c : Cert) (x : Ctx) (b : Bool) (S : List AVal) : Test → List AVal
  | .same q => S.flatMap fun a => ((c.seen p x q).filter (a.maySame · b)).map fun e => if b then a.meet e else a.unlike e
  | .value t => (S.filter (·.mayNumber t b)).map (·.asked (t, b))
  | .truthy => (S.filter (·.mayTruthy b)).map (·.settled b)
  | t => S.filter (mayPass p c x b · t)

/-- Can what the test asks for be read at all? -/
def hasRule (p : Program) (c : Cert) (a : AVal) : Test → Bool
  | .tag k _ | .number k _ | .prop k _ => (readAll p c a k).isSome
  | _ => true

/-- May the operation give a number? A text and anything are a text, and with a bigint it is one or throws. -/
def mayCount (p : Program) (c : Cert) (x : Ctx) (args : List PlaceId) (plus : Bool) : Bool :=
  match plus, args with
  | true, [l, r] => (c.seen p x l).any other && (c.seen p x r).any other
  | _, _ => args.all fun s => (c.seen p x s).any (·.sort != .prim .big)
where other (a : AVal) : Bool := a.sort != .prim .str && a.sort != .prim .big

/-- Has `D` the number that comes of any two of these? -/
def bitsOk (op : Bitwise) (S T D : List AVal) : Bool :=
  let num := D.contains (.prim .num)
  let big := D.contains (.prim .big)
  S.all fun a => T.all fun b => (num || a.sort == .prim .big || b.sort == .prim .big || sub [a.bitwise op b] D) && (big || !(a.sort.mayBig && b.sort.mayBig))

/-- Instruction `n` of the context's function. -/
def instrOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) : Instr → Bool
  | .prim d k => (c.seen p x d).contains (.prim k)
  | .const d q => (c.seen p x d).contains (.const q) || q.made q.kind && (c.seen p x d).contains (.prim q.kind)
  | .undef d => (c.seen p x d).contains .undef
  | .null d => (c.seen p x d).contains .null
  | .op d args plus => (!mayCount p c x args plus || (c.seen p x d).contains (.prim .num)) &&
      (!(args.all fun s => (c.seen p x s).any (·.sort.mayBig)) || (c.seen p x d).contains (.prim .big)) &&
      (args.all fun s => (c.seen p x s).all fun a => !(plus && a.sort.mayStr) || (c.seen p x d).contains (.prim .str))
  | .bitwise d l r op => bitsOk op (c.seen p x l) (c.seen p x r) (c.seen p x d)
  | .update d o k y op => (c.seen p x o).all fun a => (gettersAll p c a k).isEmpty && (settersAll p c a k).isEmpty &&
      match readAll p c a k with
      | some S => bitsOk op S (c.seen p x y) (c.seen p x d) &&
          match storeOf p a.sort k with
          | .field | .typedStore => bitsOk op S (c.seen p x y) (c.fieldOf a k)
          | .throws | .out => true
          | _ => false
      | none => false
  | .fn d g => (c.seen p x d).contains (.fn g x) && (!p.hasProto g ||
      let proto := .obj 0 (c.siteAt x n)
      (c.fieldOf (.fn g x) "prototype").contains proto && (c.fieldOf proto "constructor").contains (.fn g x))
  | .cls d q sup => (c.seen p x d).contains (.cls q) && (c.evalsOf q).contains x &&
      match sup with
      | none => true
      | some s => (c.seen p x s).all fun
          | .cls r => decide (p.parent q = some r)
          | _ => false
  | .obj d sh => (c.seen p x d).contains (.obj sh (c.siteAt x n))
  | .arr d len sh => (c.seen p x d).contains (.arr len sh (c.siteAt x n))
  | .outside d => sub (c.outs p) (c.seen p x d)
  | .typed d tid => sub (inhabit p c tid) (c.seen p x d)
  | .nums d => (c.seen p x d).contains (.nums (c.siteAt x n))
  | .lib d args => args.all (fun s => goneOut p c (c.seen p x s) && (!(c.seen p x s).contains .shared || (c.seen p x d).contains .shared)) &&
      sub (c.comes p) (c.seen p x d)
  | .copy d s => sub (c.seen p x s) (c.seen p x d)
  | .assume d s t b => (c.seen p x s).all (hasRule p c · t) && sub (passed p c x b (c.seen p x s) t) (c.seen p x d)
  | .get d o k => getEach p c x n (c.seen p x o) k d
  | .set o k s => (c.seen p x o).all fun a => storeOk p c x n a k s
  | .own d o k => (c.seen p x o).all fun a => sub (c.fieldOf a k ++ protoMethods p c a (some k)) (c.seen p x d) &&
      (a.sort != .shared || sub sharedVals (c.seen p x d))
  | .accessor d o k b up => (c.seen p x o).all fun a =>
      sub ((if up then seenAccessors p c a k b else ownAccessors c a k b) ++ protoAccessors p c a k b) (c.seen p x d) &&
      (a.sort != .shared || (c.seen p x d).contains .shared)
  | .protoOf d o => (c.seen p x o).all fun a =>
      (match a with | .inst q _ => !p.isHidden q || (c.seen p x d).contains .shared | _ => true) && sub (protosOf p a) (c.seen p x d) &&
      sub (c.linksOf a) (c.seen p x d) && (!a.sort.isOutside || sub (c.comes p) (c.seen p x d))
  | .relink o s => (c.seen p x o).all fun a => (c.seen p x s).all fun b =>
      match relinkOf p a.sort b.sort with
      | .links => (c.linksOf a).contains b
      | .nothing => true
      | .unknown => false
  | .home d q => (c.seen p x d).contains (.proto q)
  | .target d o => ((c.seen p x o).all fun
      | .inst q _ => (c.seen p x d).contains (.cls q)
      | _ => true) &&
      match c.ctxs[c.at p o x]? with
      | some (f, e) => p.makes f != .objects || (c.seen p x d).contains (.fn f e)
      | none => true
  | .delete o k => (c.seen p x o).all fun a =>
      (!a.sort.told || (c.deletedOf a).contains k || (c.deletedOf a).contains none) &&
      match lossOf p a.sort k with
      | .nothing => true
      | .above q => (c.linksOf a).contains (match q with | some q => .proto q | none => .null)
      | .unknown => false
  | .shrink o => (c.seen p x o).all fun a => !a.sort.isArr || c.isShrunk a || (c.deletedOf a).contains none
  | .define o k s => (c.seen p x o).all fun a => if a.sort.isOutside then sub (c.seen p x s) (c.outs p) && (!a.sort.isTyped || sub (c.seen p x s) (c.fieldOf a k)) else
      definesOn p a.sort k && sub (c.seen p x s) (c.fieldOf a k) &&
      match a.sort with
      | .arr len _ => !namesElement k || isIndexBelow k len || (c.deletedOf a).contains none
      | _ => true
  | .preset o k s => (c.seen p x o).all fun a => a.sort.bag && sub (c.seen p x s) (c.fieldOf a k)
  | .getter o k s => (c.seen p x o).all fun a => if a.sort.isOutside then sub (c.seen p x s) (c.outs p) else
      accessorOn p a.sort k && sub ((c.seen p x s).filter isFn) (c.getterAt a k)
  | .setter o k s beside => (c.seen p x o).all fun a => if a.sort.isOutside then sub (c.seen p x s) (c.outs p) else
      (beside || !a.sort.bag || (c.deletedOf a).contains (some k) || (c.deletedOf a).contains none) &&
      accessorOn p a.sort k && sub ((c.seen p x s).filter isFn) (c.setterAt a k)
  | .getSuper d o u k => (c.seen p x u).all fun b => b.sort.upper && (c.seen p x o).all fun a => superOk p c x n b a k d
  | .index d o i inBounds =>
      let known := anyKinds p c x n (c.seen p x o) (c.seen p x i) d
      (c.seen p x o).all fun a => (c.seen p x i).all fun j =>
      match indexOf a.sort j.sort with
      | .elem =>
          let needUndef :=
            if inBounds then j.sort != .prim .num || match a.arrHit j with
              | some k => c.isDeleted a k || (c.isShrunk a && !(c.deletedOf a).isEmpty)
              | none => !(c.deletedOf a).isEmpty
            else match a.arrHit j with
              | some k => c.isDeleted a k || c.isShrunk a
              | none => true
          (!needUndef || (c.seen p x d).contains .undef) &&
          match j with
          | .const q => sub (c.fieldOf a q.text) (c.seen p x d)
          | _ => everyElem c a (sub · (c.seen p x d))
      | .key => coercible c [j] &&
          match keysOf j with
          | some ks => ks.all (getOk p c x n a · d)
          | none => a.sort.bag && known.contains (kindOf j) || getAnyOk p c x n a (kindOf j) d
      | .char => (inBounds || (c.seen p x d).contains .undef) && (c.seen p x d).contains (.prim .str)
      | .number => (c.seen p x d).contains .undef && (c.seen p x d).contains (.prim .num)
      | .flat => sub (c.comes p) (c.seen p x d)
      | .plain => sub (answer p c a) (c.seen p x d)
      | .throws => true
  | .setIndex o i s inBounds but => (c.seen p x o).all fun a => (c.seen p x i).all fun j =>
      match indexOf a.sort j.sort with
      | .elem =>
          ((inBounds && j.sort == .prim .num) || (((a.arrHit j).isSome || (c.deletedOf a).contains (some holes)) && !c.isShrunk a) || (c.deletedOf a).contains none) &&
          match j with
          | .const q => sub (c.seen p x s) (c.fieldOf a q.text)
          | _ => sub (c.seen p x s) (c.elemsOf a)
      | .key => coercible c [j] &&
          match keysOf j with
          | some ks => ks.all fun k => storeOk p c x n a k s && (!a.sort.isArr || !(namesElement k || k == "length") || (c.deletedOf a).contains none)
          | none => storeAnyOk p c x n a (kindOf j) s but
      | .char | .throws => true
      | .number => coercible c (c.seen p x s)
      | .flat => sub (c.seen p x s) flatVals
      | .plain => a.sort != .outside || sub (c.seen p x s) (c.outs p)
  | .defineIndex o i s => (c.seen p x o).all fun a =>
      (!a.sort.isOutside || sub (c.seen p x s) (c.outs p)) && (c.seen p x i).all fun j =>
      coercible c [j] && (!a.sort.isArr || (c.deletedOf a).contains none) &&
      (if a.sort.isTyped then
        match keysOf j with
        | some ks => ks.all fun k => sub (c.seen p x s) (c.fieldOf a k)
        | none => sub (c.seen p x s) (c.elemsOf a)
      else a.sort.isOutside || match keysOf j with
      | some ks => ks.all fun k => if a.sort.isArr ∧ k = "length" then coercible c (c.seen p x s) else
          definesOn p a.sort k && sub (c.seen p x s) (c.fieldOf a k)
      | none => let num := decide (kindOf j = .num ∨ kindOf j = .big ∨ kindOf j = .sym)
          if a.sort.isArr ∧ num = false then takesAny c a (c.seen p x s) else
            (definesAny p a || a.sort.isArr && num) && sub (c.seen p x s) (c.looseOf a num))
  | .accessorIndex o i s get => (c.seen p x o).all fun a =>
      (!a.sort.isOutside || sub (c.seen p x s) (c.outs p)) &&
      (get || !a.sort.bag || (c.deletedOf a).contains none) && (c.seen p x i).all fun j => coercible c [j] &&
      (a.sort.isOutside ||
      let l := if get then c.gettersAt a else c.settersAt a
      match keysOf j with
      | some ks => ks.all fun k => accessorOn p a.sort k && sub ((c.seen p x s).filter isFn) (Cert.under l k)
      | none => accessorsAny p a && sub ((c.seen p x s).filter isFn) (Cert.loose l (kindOf j = .num ∨ kindOf j = .big ∨ kindOf j = .sym)))
  | .elem d o => (c.seen p x o).all fun a =>
      match iterOf a.sort with
      | .elems => ((c.deletedOf a).isEmpty || (c.seen p x d).contains .undef) && everyElem c a (sub · (c.seen p x d))
      | .chars => (c.seen p x d).contains (.prim .str)
      | .numbers => (c.seen p x d).contains (.prim .num)
      | .plain => sub (c.comes p) (c.seen p x d)
      | .typedIter =>
          match a with
          | .typed tid => sub (typedIterVals p c tid) (c.seen p x d) && everyIndex c a (sub · (c.seen p x d))
          | _ => false
      | .library => sub sharedVals (c.seen p x d)
      | .throws => true
  | .putElem o s => (c.seen p x o).all fun a =>
      match iterOf a.sort with
      | .elems => sub (c.seen p x s) (c.elemsOf a)
      | .chars | .throws => true
      | .plain => sub (c.seen p x s) (c.outs p)
      | .typedIter => sub (c.seen p x s) (c.outsAt p p.given) && sub (c.seen p x s) (c.elemsOf a ++ c.numberedOf a)
      | .numbers | .library => false
  | .putNamed o s => (c.seen p x o).all fun a => !a.sort.isArr || sub (c.seen p x s) (c.looseOf a false)
  | .spread o s drop to => arrays (c.seen p x o) fun t => (c.seen p x s).all fun u =>
        match iterOf u.sort with
        | .elems => (((c.deletedOf u).all (· == some holes) && ((c.deletedOf u).isEmpty || nothingFrom c u drop)) || (c.elemsOf t).contains .undef) &&
            moved c u t drop to
        | .chars => (c.elemsOf t).contains (.prim .str)
        | .numbers => (c.elemsOf t).contains (.prim .num)
        | .plain => sub (c.comes p) (c.elemsOf t)
        | .typedIter =>
            match u with
            | .typed tid => sub (typedIterVals p c tid) (c.elemsOf t) && everyIndex c u (sub · (c.elemsOf t))
            | _ => false
        | .library => sub sharedVals (c.elemsOf t)
        | .throws => true
  | .assign o s but => assignAll p c x n (c.seen p x o) (c.seen p x s) but
  | .values d o => valuesIn c (c.seen p x o) (c.seen p x d) && (c.seen p x o).all fun a => sub (protoMethods p c a none) (c.seen p x d) &&
      (a.sort != .shared || sub sharedVals (c.seen p x d))
  | .coerce s => coercible c (c.seen p x s)
  | .call d g self args => outsideAll p c x (c.seen p x g) (c.seen p x self) args (some d) &&
      (c.seen p x g).all fun
      | .fn h e => callAll p c x (some n) h e (c.seen p x self) args (some d)
      | _ => true
  | .callm d o k args => invokeEach p c x (some n) (c.seen p x o) k args (some d)
  | .callSuper d o u k args => (c.seen p x u).all fun b => b.sort.upper && (c.seen p x o).all fun a =>
      invokeAll p c x (some n) b a k args (some d)
  | .new d g args => (c.seen p x g).all fun
      | .cls q =>
          let a := .inst q (c.siteAt x n)
          (c.seen p x d).contains a &&
          (p.chain q).all (fun r =>
            match p.initOf r with
            | some h => (c.evalsOf r).all fun e => callOk p c x (some n) h e a ⟨[], none⟩ none
            | none => true) &&
          ctorOk p c x n q a args
      | .fn h e => newOk p c x n d h e args
      | .outside | .typed _ => handedOk p c x .undef args (some d)
      | .shared => false
      | _ => true
  | .super o q args => (c.seen p x o).all fun a => ctorOk p c x n q a args
  | .throw s => sub (c.seen p x s) c.thrown
  | .catch d => sub c.thrown (c.seen p x d) && sub foreignVals (c.seen p x d)
  | .norule _ => false

/-- What is turned into a primitive: an array asks its elements, an object its methods. (There may be thousands, that have the
same methods.) -/
def coercedOk (p : Program) (c : Cert) : Bool :=
  (c.coerced.all fun a =>
    !a.sort.isArr || everyElem c a (coercible c) && arrayCoercers.all fun k =>
      outsideOk p c 0 (c.fieldOf a k) a (p.hinted k) none && callsOk p c 0 none (c.fieldOf a k) a (p.hinted k) none) &&
  coercers.all fun k => invokeEach p c 0 none (c.coerced.filter (·.sort.bag)) k (p.hinted k) none

/-- Is what the certificate says of the types so? -/
def typesOk (p : Program) (c : Cert) : Bool :=
  (c.below.toList.all fun e => belowStep p c.isBelow e.1 e.2) &&
    c.apartTypes.toList.all fun e => e.1.1 != e.1.2 && !belowStep p (c.mayBelow e.2) e.1.1 e.1.2

def codeOk (p : Program) (c : Cert) (x : Ctx) (code : Array Instr) : Bool :=
  (List.range code.size).all fun n =>
    match code[n]? with
    | some i => instrOk p c x n i
    | none => true

def ctxOk (p : Program) (c : Cert) (x : Ctx) : Bool :=
  match c.ctxs[x]? with
  | none => true
  | some (f, _) =>
    match p.fns[f]? with
    | some fn => codeOk p c x fn.code
    | none => true

/-- What is asked of the certificate as a whole, and `codes`: do the contexts hold? -/
def checkWith (p : Program) (c : Cert) (codes : Bool) : Bool :=
  decide ((c.ctxs[0]?.map (·.1)) = some 0) && coercedOk p c && linksOk p c && anysOk p c && typesOk p c &&
    ((c.gone p).all fun a => (!a.sort.bag && !a.sort.isArr) || (c.deletedOf a).contains none) && codes
def check (p : Program) (c : Cert) : Bool := checkWith p c ((List.range c.ctxs.size).all (ctxOk p c))

/-- Of the instructions of a context those that are dealt to hand `i` of `n`. (The run of the module may be longer than all others together.) -/
def ctxOkBy (n i : Nat) (p : Program) (c : Cert) (x : Ctx) : Bool :=
  match c.ctxs[x]? with
  | none => true
  | some (f, _) =>
    match p.fns[f]? with
    | some fn => (List.range fn.code.size).all fun k => (x + k) % n != i ||
        match fn.code[k]? with
        | some ins => instrOk p c x k ins
        | none => true
    | none => true

/-- The same, with the instructions dealt out to `n` that go through them side by side. -/
def checkBy (n : Nat) (p : Program) (c : Cert) : Bool :=
  let hands := (List.range n).map fun i =>
    Task.spawn (prio := .dedicated) fun _ => (List.range c.ctxs.size).all (ctxOkBy n i p c)
  checkWith p c (hands.all Task.get)

/-- What stands at each place, context by context. -/
def everywhere (c : Cert) : Std.HashMap PlaceId (List (List AVal)) :=
  c.place.toList.foldl (fun all e => all.insert e.1.2 (e.2 :: all.getD e.1.2 [])) ∅

/-- Is it the prototype of one of these classes? -/
def isProtoOf (cs : List ClassId) : AVal → Bool
  | .proto q => cs.contains q
  | _ => false

/-- May the array have nothing under this index? -/
def lacks (p : Program) (c : Cert) (a : AVal) (i : Nat) : Bool :=
  a.sort.isArr && match readAll p c a (toString i) with | some S => S.contains .undef | none => true

/-- One step of checking whether `a` satisfies declared type `tid`, assuming `ok` holds for nested `(b, t)` pairs. -/
def allowedStep (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal)))
    (ok : AVal → TypeId → Bool) (tid : TypeId) (a : AVal) : Bool :=
  match p.tyOf tid with
  | .any => true
  | .never => false
  | .undef => a == .undef
  | .null => a == .null
  | .object => !a.sort.noThing
  | .made m => isMade p a.sort m || match a with | .typed tid' => c.isBelow tid' tid | _ => false
  | .ctor cs => a.sort.isOneOf cs || match a with | .typed tid' => c.isBelow tid' tid | _ => false
  | .prim k =>
      match a with
      | .prim k' => k' == k
      | .const q => q.kind == k
      | .like _ => k == .num
      | _ => false
  | .lit q =>
      match a with
      | .const r => r == q && q.kind != .sym
      | _ => false
  | .like ts =>
      match a with
      | .const q => q.kind == .num && ts.all fun t => q.answer t.1 == some t.2
      | .like us => ts.all fun t => us.any (implies · t)
      | _ => false
  | .cls cs _ =>
      match a with
      | .inst r s => cs.any fun q => p.isSub r q && (c.linksOf (.inst r s)).all (isProtoOf (q :: p.upTo r q)) &&
          (p.upTo r q).all fun r' => (c.linksOf (.proto r')).all (isProtoOf (p.parent r').toList)
      | .typed tid' => c.isBelow tid' tid
      | _ => false
  | .arr elem =>
      (match a with | .arr _ _ _ => true | .typed tid' => c.isBelow tid' tid | _ => false) &&
      everyIndex c a (·.all (ok · elem))
  | .tuple elems rest =>
      (match a with | .arr _ _ _ => true | .typed tid' => c.isBelow tid' tid | _ => false) &&
      (c.elemsOf a ++ (if a.sort.isArr then [] else c.numberedOf a) ++ c.othersOf a).all (fun w =>
        elems.all (ok w ·) && match rest with | some r => ok w r | none => false) &&
      ((c.fieldsOf a).all fun (k, S) =>
        (elems.zipIdx.all fun (t, i) => k != toString i || S.all (ok · t)) &&
        (!isIndex k || elems.zipIdx.any (fun e => k == toString e.2) ||
          match rest with | some r => S.all (ok · r) | none => S.isEmpty)) &&
      elems.zipIdx.all fun (t, i) => !lacks p c a i || ok .undef t
  | .obj props idx =>
      a != .undef && a != .null &&
      (match a with | .typed tid' => c.isBelow tid' tid | _ => true) &&
      props.all (fun (k, opt, pt) =>
        match readAll p c a k with
        | some S => S.all (fun w => (opt && w == .undef) || ok w pt) &&
            (gettersAll p c a k).all fun
              | .fn g _ => match p.fns[g]? with
                  -- (one that has not run gives nothing yet; one that has run for this and gives nothing always throws)
                  | some fn => (!(all.getD fn.ret []).isEmpty || (all.getD fn.self []).any (·.contains a)) &&
                      (all.getD fn.ret []).all (·.all fun w => (opt && w == .undef) || ok w pt)
                  | none => false
              | _ => false
        | none => false) &&
      match idx with
      | none => true
      | some it => !a.sort.noThing && (a.sort.told || p.tyOf it = .any) && everyValue c a (·.all (ok · it))
  | .fn _ _ _ _ _ =>
      match a with
      | .fn _ _ => true
      | .typed tid' => c.isBelow tid' tid
      | _ => false
  | .union ts => ts.any (ok a ·)
  | .inter ts => ts.all (ok a ·)

/-- Untrusted collector of reachable `(AVal, TypeId)` pairs from a seed set. -/
def collectStep (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal)))
    (tid : TypeId) (a : AVal) : List (AVal × TypeId) :=
  match p.tyOf tid with
  | .arr elem =>
      (c.elemsOf a ++ (if a.sort.isArr then [] else c.numberedOf a) ++ c.othersOf a ++
        ((c.fieldsOf a).filter fun e => namesElement e.1).flatMap (·.2)).map (·, elem)
  | .tuple elems rest =>
      let any := c.elemsOf a ++ (if a.sort.isArr then [] else c.numberedOf a) ++ c.othersOf a
      let anyPairs := any.flatMap fun w => (elems ++ rest.toList).map (w, ·)
      let fieldPairs := (c.fieldsOf a).flatMap fun (k, S) =>
        if !isIndex k then []
        else
          let matched := elems.zipIdx.filter (fun e => k == toString e.2)
          if matched.isEmpty then match rest with | some r => S.map (·, r) | none => []
          else matched.flatMap fun (t, _) => S.map (·, t)
      let gonePairs := elems.zipIdx.filterMap fun (t, i) => if lacks p c a i then some (.undef, t) else none
      anyPairs ++ fieldPairs ++ gonePairs
  | .obj props idx =>
      let propPairs := props.flatMap fun (k, _, pt) =>
        let r := ((readAll p c a k).getD []).map (·, pt)
        let g := (gettersAll p c a k).flatMap fun
          | .fn g _ => match p.fns[g]? with
              | some fn => (all.getD fn.ret []).flatMap (·.map (·, pt))
              | none => []
          | _ => []
        r ++ g
      let idxPairs := match idx with
        | none => []
        | some it => (c.elemsOf a ++ (c.fieldsOf a).flatMap (·.2)).map (·, it)
      propPairs ++ idxPairs
  | .union ts => ts.map (a, ·)
  | .inter ts => ts.map (a, ·)
  | _ => []

/-- Does the value alone speak against the type, whatever is kept in it? (Where the types go deeper than that, it is not said.) -/
def cannotBe (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal))) : Nat → AVal → TypeId → Bool
  | 0, _, _ => false
  | n + 1, a, tid =>
    match p.tyOf tid with
    | .union ts => ts.all (cannotBe p c all n a ·)
    | .inter ts => ts.any (cannotBe p c all n a ·)
    | .obj _ _ => a == .undef || a == .null
    | .arr _ | .tuple _ _ => match a with | .arr _ _ _ | .typed _ => false | _ => true
    | _ => !allowedStep p c all (fun _ _ => true) tid a

/-- What the goals come to: all pairs of a value and a type that one leads to from another, without those that something speaks
against, one after another. Nothing rests on how it is found: `closedAllowed` looks at the result. (A pair that is wrong at the
first sight leads nowhere: where a thousand values come from outside each of them has each of them under any name, for every type
there is.) -/
partial def justified (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal)))
    (seeds : List (AVal × TypeId)) : List (AVal × TypeId) :=
  let rec collect (work : List (AVal × TypeId)) (seen : Std.HashSet (AVal × TypeId))
      (by_ : Std.HashMap (AVal × TypeId) (List (AVal × TypeId))) :
      Std.HashSet (AVal × TypeId) × Std.HashMap (AVal × TypeId) (List (AVal × TypeId)) :=
    match work with
    | [] => (seen, by_)
    | e :: rest =>
      let next := if allowedStep p c all (fun b t => !cannotBe p c all 8 b t) e.2 e.1 then
        (collectStep p c all e.2 e.1).filter fun n => !cannotBe p c all 8 n.1 n.2 else []
      let (work, seen, by_) := next.foldl (fun (work, seen, by_) n =>
        let by_ := by_.alter n fun l => some (e :: l.getD [])
        if seen.contains n then (work, seen, by_) else (n :: work, seen.insert n, by_)) (rest, seen, by_)
      collect work seen by_
  let rec drop (work : List (AVal × TypeId)) (live : Std.HashSet (AVal × TypeId))
      (by_ : Std.HashMap (AVal × TypeId) (List (AVal × TypeId))) : Std.HashSet (AVal × TypeId) :=
    match work with
    | [] => live
    | e :: rest =>
      if !live.contains e || allowedStep p c all (fun b t => live.contains (b, t)) e.2 e.1 then drop rest live by_
      else drop (by_.getD e [] ++ rest) (live.erase e) by_
  let first := seeds.foldl (fun s e => if cannotBe p c all 8 e.1 e.2 then s else s.insert e) (∅ : Std.HashSet (AVal × TypeId))
  let (seen, by_) := collect first.toList first ∅
  (drop seen.toList seen by_).toList

/-- Trusted check: every pair in `pairs` is justified by `allowedStep` assuming only pairs in `pairs`. -/
def closedAllowed (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal)))
    (pairs : List (AVal × TypeId)) : Bool :=
  let set := Std.HashSet.ofList pairs
  pairs.all fun (a, tid) => allowedStep p c all (fun b t => set.contains (b, t)) tid a

/-- The goals, each a place and a type: does whatever stands at the place, in any run of its function, satisfy the type? They are
gone through together, for many ask the same. -/
def provedIn (p : Program) (c : Cert) (all : Std.HashMap PlaceId (List (List AVal))) (goals : List (PlaceId × TypeId)) : List Bool :=
  let pairs := justified p c all (goals.flatMap fun (q, tid) => (all.getD q []).flatMap (·.map (·, tid)))
  let set := Std.HashSet.ofList pairs
  let closed := closedAllowed p c all pairs
  goals.map fun (q, tid) => closed && (all.getD q []).all (·.all fun a => set.contains (a, tid))

def proved (p : Program) (c : Cert) (goals : List (PlaceId × TypeId)) : List Bool := provedIn p c (everywhere c) goals

/-- Places read by a test. -/
def Test.reads : Test → List PlaceId
  | .inst q | .tag _ q | .same q | .there q | .prop _ (.inst q) => [q]
  | _ => []

/-- Places read by call arguments. -/
def Args.reads (a : Args) : List PlaceId := a.fixed ++ a.more.toList

/-- Places read by an instruction. -/
def Instr.reads : Instr → List PlaceId
  | .prim _ _ | .const _ _ | .undef _ | .null _ | .fn _ _ | .obj _ _ | .arr _ _ _ | .outside _ | .typed _ _ | .nums _ | .home _ _ | .catch _ | .norule _ => []
  | .op _ args _ | .lib _ args => args
  | .bitwise _ x y _ => [x, y]
  | .update _ o _ y _ => [o, y]
  | .cls _ _ sup => sup.toList
  | .copy _ s | .get _ s _ | .own _ s _ | .accessor _ s _ _ _ | .protoOf _ s | .target _ s | .delete s _ | .shrink s | .elem _ s | .values _ s | .coerce s | .throw s => [s]
  | .assume _ s t _ => s :: t.reads
  | .set o _ s | .define o _ s | .preset o _ s | .relink o s | .getter o _ s | .setter o _ s _ | .putElem o s | .putNamed o s | .spread o s _ _ | .assign o s _ => [o, s]
  | .getSuper _ o u _ => [o, u]
  | .index _ o i _ => [o, i]
  | .setIndex o i s _ _ | .defineIndex o i s | .accessorIndex o i s _ => [o, i, s]
  | .call _ f self args => f :: self :: args.reads
  | .callm _ o _ args => o :: args.reads
  | .callSuper _ o u _ args => o :: u :: args.reads
  | .new _ f args => f :: args.reads
  | .super o _ args => o :: args.reads

/-- Place written by an instruction, if any. -/
def Instr.write? : Instr → Option PlaceId
  | .prim d _ | .const d _ | .undef d | .null d | .op d _ _ | .bitwise d _ _ _ | .update d _ _ _ _ | .fn d _
  | .cls d _ _ | .obj d _ | .arr d _ _ | .outside d | .typed d _ | .nums d | .lib d _ | .copy d _ | .assume d _ _ _
  | .get d _ _ | .own d _ _ | .accessor d _ _ _ _ | .protoOf d _ | .home d _ | .target d _ | .getSuper d _ _ _
  | .index d _ _ _ | .elem d _ | .values d _ | .call d _ _ _ | .callm d _ _ _ | .callSuper d _ _ _ _ | .new d _ _
  | .catch d => some d
  | _ => none

/-- The chain of enclosing functions for context `x` in certificate `c`. -/
def ctxOwners (c : Cert) (x : Ctx) : List FnId :=
  if x = 0 then
    match c.ctxs[0]? with
    | some (f, _) => [f]
    | none => []
  else
    match c.ctxs[x]? with
    | some (f, e) => f :: if _ : e < x then ctxOwners c e else []
    | none => []
termination_by x

/-- Well-formedness of a program on its reachable contexts: every place read by an instruction is written somewhere in the
program, or takes what a function of a known type is handed, and every place read or written in context `x` belongs to a function
enclosing `x`. -/
def wellFormed (p : Program) (c : Cert) : Bool :=
  let handed : Std.HashSet PlaceId := p.types.foldl (fun s t => match t with | .fn _ _ _ _ to => to.foldl (·.insert ·) s | _ => s) ∅
  let written : Std.HashSet PlaceId := p.fns.foldl (fun s fn =>
    let s := (fn.self :: fn.params).foldl (·.insert ·) s
    fn.code.foldl (fun s i => match i.write? with | some d => s.insert d | none => s) s) handed
  (List.range c.ctxs.size).all fun x =>
    match c.ctxs[x]? with
    | none => true
    | some (f, _) =>
      match p.fns[f]? with
      | none => true
      | some fn =>
        let owners := ctxOwners c x
        fn.code.all fun i =>
          i.reads.all (fun q => written.contains q && owners.contains (p.homeOf q)) &&
          match i.write? with
          | some d => owners.contains (p.homeOf d)
          | none => true

end Touchstone
