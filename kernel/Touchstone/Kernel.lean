import Touchstone.Rules
import Std.Data.HashMap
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

/-- A value as a certificate names it: a function by its text and the context that made it, an instance by its class and
the name of what made it, an object or an array by that name, a primitive by its text or by its kind alone. -/
inductive AVal where
  | undef
  | const (q : Prim)
  | prim (k : PKind)
  | fn (f : FnId) (x : Ctx)
  | cls (c : ClassId)
  | inst (c : ClassId) (s : Nat)
  | obj (s : Nat)
  | arr (s : Nat)
  | outside
  deriving DecidableEq, Repr, Hashable, Inhabited

namespace AVal

def sort : AVal → VSort
  | undef => .undef
  | const q => .prim q.kind
  | prim k => .prim k
  | fn _ _ => .fn
  | cls c => .cls c
  | inst c _ => .inst c
  | obj _ => .obj
  | arr _ => .arr
  | outside => .outside

/-- The name without a primitive's text. -/
def whole : AVal → AVal
  | const q => .prim q.kind
  | a => a

def mayEq (a b : AVal) (truth : Bool) : Bool :=
  match a, b with
  | const x, const y =>
    if x.kind = .other && y.kind = .other then true
    else (decide (x = y) && !(x.kind = .num && x.text = "NaN")) == truth
  | const x, prim k | prim k, const x => if x.kind = k then true else !truth
  | prim k, prim k' => if k = k' then true else !truth
  | undef, undef => true
  | undef, _ | _, undef | const _, _ | _, const _ | prim _, _ | _, prim _ => !truth
  | _, _ => true

end AVal

structure Cert where
  /-- of each context its function and the context around it; the first is the module's own run -/
  ctxs : Array (FnId × Ctx)
  /-- which context is entered when instruction `n` of context `x` calls function `f`, made in context `e`, with this
  value for `this` -/
  enter : Std.HashMap (Ctx × Option Nat × FnId × Ctx × AVal) Ctx
  /-- what the things are called that instruction `n` of context `x` makes -/
  site : Std.HashMap (Ctx × Nat) Nat
  place : Std.HashMap (Ctx × PlaceId) (List AVal)
  /-- what an object keeps under each name, and an array at each index that is known -/
  fields : Std.HashMap AVal (List (Key × List AVal))
  /-- what may stand at any index of an array -/
  elems : Std.HashMap AVal (List AVal)
  thrown : List AVal
  coerced : List AVal
  /-- the contexts in which the class statement is evaluated -/
  evals : Std.HashMap ClassId (List Ctx)

namespace Cert

def enterAt (c : Cert) (x : Ctx) (n : Option Nat) (f : FnId) (e : Ctx) (self : AVal) : Ctx :=
  c.enter.getD (x, n, f, e, self) 0
def siteAt (c : Cert) (x : Ctx) (n : Nat) : Nat := c.site.getD (x, n) 0
def stands (c : Cert) (x : Ctx) (q : PlaceId) : List AVal := c.place.getD (x, q) []
def fieldsOf (c : Cert) (a : AVal) : List (Key × List AVal) := c.fields.getD a []
def elemsOf (c : Cert) (a : AVal) : List AVal := c.elems.getD a []
/-- What the object may hold under the name: an array, where an element can have the name, also what may stand at any
index. -/
def fieldOf (c : Cert) (a : AVal) (k : Key) : List AVal :=
  let own := ((c.fieldsOf a).lookup k).getD []
  match a with
  | .arr _ => if namesElement k then own ++ c.elemsOf a else []
  | _ => own
def evalsOf (c : Cert) (q : ClassId) : List Ctx := c.evals.getD q []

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
def kindsIn (T : List AVal) : List PKind := [.num, .str, .bool, .other].filter (T.contains <| .prim ·)

/-- Is it a primitive of one of these kinds? -/
def ofKind (ks : List PKind) : AVal → Bool
  | .const q => ks.contains q.kind
  | _ => false

/-- Is all of the first list in the second, where every primitive of a kind has those that are named? (Beside each other
first, and only then in another order.) -/
def sub (S T : List AVal) : Bool :=
  along S T ||
  let ks := kindsIn T
  let rest := S.filter (!ofKind ks ·)
  along rest T || rest.all T.contains

/-- Every primitive, and undefined. -/
def flatVals : List AVal := [.undef, .prim .num, .prim .str, .prim .bool, .prim .other]
def plainVals : List AVal := .outside :: flatVals

def allPlain (S : List AVal) : Bool := S.all (·.sort.plain)

/-- Does this hold of all that the array has, at whatever index? (Or an object, under whatever name.) -/
def everyElem (c : Cert) (a : AVal) (f : List AVal → Bool) : Bool := f (c.elemsOf a) && (c.fieldsOf a).all fun e => f e.2

/-- What the call leaves at its result, where it has one. -/
def gives (p : Program) (c : Cert) (x : Ctx) (S : List AVal) : Option PlaceId → Bool
  | some d => sub S (c.seen p x d)
  | none => true

/-- The class's own function under the name, made wherever the class was. -/
def methodVals (p : Program) (c : Cert) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .inst q _ =>
    match p.method q k with
    | some (r, g) => (c.evalsOf r).map (.fn g)
    | none => []
  | _ => []

def classVals : AVal → List AVal
  | .inst q _ => [.cls q]
  | _ => []

/-- What reading a property can give; `none` where there is no rule. -/
def readSet (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List AVal) :=
  match readOf p a.sort k with
  | .own => some (.undef :: (methodVals p c a k ++ c.fieldOf a k))
  | .library => some (.outside :: c.fieldOf a k)
  | .made => some (classVals a ++ c.fieldOf a k)
  | .size => some [.undef, .prim .num]
  | .absent => some [.undef]
  | .plain => some plainVals
  | .throws => some []
  | .unknown => none

def readOk (p : Program) (c : Cert) (x : Ctx) (a : AVal) (k : Key) (d : PlaceId) : Bool :=
  match readSet p c a k with
  | some S => sub S (c.seen p x d)
  | none => false

/-- All of these may be turned into a primitive. -/
def coercible (c : Cert) (S : List AVal) : Bool := sub (S.filter (!·.sort.plain)) c.coerced

def storeOk (p : Program) (c : Cert) (x : Ctx) (a : AVal) (k : Key) (s : PlaceId) : Bool :=
  match storeOf a.sort k with
  | .field => sub (c.seen p x s) (c.fieldOf a k)
  | .length => coercible c (c.seen p x s)
  | .throws => true
  | .unknown => false

/-- Instruction `n` of context `x` calls function `f`, made in context `e`, with `a` for `this`: there is a context that
this enters, and it has what the call gives. -/
def callOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (f : FnId) (e : Ctx) (a : AVal) (args : List PlaceId)
    (d : Option PlaceId) : Bool :=
  match p.fns[f]? with
  | none => false
  | some fn =>
    let y := c.enterAt x n f e a.whole
    decide (c.ctxs[y]? = some (f, e)) && decide (e < y) && sub [a] (c.seen p y fn.self) &&
    (bind fn.params args).all (fun
      | (q, some s) => sub (c.seen p x s) (c.seen p y q)
      | (q, none) => (c.seen p y q).contains .undef) &&
    gives p c x (c.seen p y fn.ret) d

/-- The call of the method `k` of `a`. -/
def invokeOk (p : Program) (c : Cert) (x : Ctx) (n : Option Nat) (a : AVal) (k : Key) (args : List PlaceId)
    (d : Option PlaceId) : Bool :=
  (c.fieldOf a k).all (fun
    | .fn g e => callOk p c x n g e a args d
    | .outside => false
    | _ => true) &&
  (methodVals p c a k).all (fun
    | .fn g e => callOk p c x n g e a args d
    | _ => true) &&
  match invokeOf p a.sort k with
  | .throws => true
  | .prim => args.all (fun s => allPlain (c.seen p x s)) && gives p c x flatVals d
  | .self => gives p c x [a] d
  | .plain => args.all (fun s => allPlain (c.seen p x s)) && gives p c x plainVals d
  | .unknown => false

/-- Instruction `n` of context `x` runs the constructor that makes an instance of the class, with `a` for `this`. -/
def ctorOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) (q : ClassId) (a : AVal) (args : List PlaceId) : Bool :=
  match p.ctor q with
  | some (r, h) => (c.evalsOf r).all fun e => callOk p c x (some n) h e a args none
  | none => true

/-- May the test of the value come out as `b`? -/
def mayPass (p : Program) (c : Cert) (x : Ctx) (b : Bool) (a : AVal) : Test → Bool
  | .inst q => (c.seen p x q).any fun e => mayInst p a.sort e.sort b
  | .tag k q => ((readSet p c a k).getD []).any fun w => (c.seen p x q).any fun e => w.mayEq e b
  | .has k => mayHave p a.sort k b || (b && !(c.fieldOf a k).isEmpty)
  | .arr => mayArr a.sort b
  | .typeof t => mayTypeof a.sort t b

/-- Can what the test asks for be read at all? -/
def hasRule (p : Program) (c : Cert) (a : AVal) : Test → Bool
  | .tag k _ => (readSet p c a k).isSome
  | _ => true

/-- Instruction `n` of the context's function. -/
def instrOk (p : Program) (c : Cert) (x : Ctx) (n : Nat) : Instr → Bool
  | .prim d k => (c.seen p x d).contains (.prim k)
  | .const d q => (c.seen p x d).contains (.const q) || (c.seen p x d).contains (.prim q.kind)
  | .undef d => (c.seen p x d).contains .undef
  | .op d args plus => (c.seen p x d).contains (.prim .num) &&
      (args.all fun s => (c.seen p x s).all fun a =>
        (!a.sort.mayBig || (c.seen p x d).contains (.prim .other)) &&
        (!(plus && a.sort.mayStr) || (c.seen p x d).contains (.prim .str)))
  | .fn d g => (c.seen p x d).contains (.fn g x)
  | .cls d q sup => (c.seen p x d).contains (.cls q) && (c.evalsOf q).contains x &&
      match sup with
      | none => true
      | some s => (c.seen p x s).all fun
          | .cls r => decide (p.parent q = some r)
          | _ => false
  | .obj d => (c.seen p x d).contains (.obj (c.siteAt x n))
  | .arr d => (c.seen p x d).contains (.arr (c.siteAt x n))
  | .outside d => sub plainVals (c.seen p x d)
  | .lib d args => args.all (fun s => allPlain (c.seen p x s)) && sub plainVals (c.seen p x d)
  | .copy d s => sub (c.seen p x s) (c.seen p x d)
  | .assume d s t b => (c.seen p x s).all (hasRule p c · t) && sub ((c.seen p x s).filter (mayPass p c x b · t)) (c.seen p x d)
  | .get d o k => (c.seen p x o).all fun a => readOk p c x a k d
  | .set o k s => (c.seen p x o).all fun a => storeOk p c x a k s
  | .index d o i => (c.seen p x o).all fun a => (c.seen p x i).all fun j =>
      match indexOf a.sort j.sort with
      | .elem => (c.seen p x d).contains .undef &&
          match j with
          | .const q => sub (c.fieldOf a q.text) (c.seen p x d)
          | _ => everyElem c a (sub · (c.seen p x d))
      | .key => (c.seen p x d).contains .undef &&
          match j with
          | .const q => readOk p c x a q.text d
          | _ => false
      | .char => (c.seen p x d).contains .undef && (c.seen p x d).contains (.prim .str)
      | .plain => sub plainVals (c.seen p x d)
      | .throws => true
      | .unknown => false
  | .setIndex o i s => (c.seen p x o).all fun a => (c.seen p x i).all fun j =>
      match indexOf a.sort j.sort with
      | .elem =>
          match j with
          | .const q => sub (c.seen p x s) (c.fieldOf a q.text)
          | _ => sub (c.seen p x s) (c.elemsOf a)
      | .key =>
          match j with
          | .const q => storeOk p c x a q.text s
          | _ => false
      | .char | .throws => true
      | .plain => a.sort != .outside
      | .unknown => false
  | .elem d o => (c.seen p x o).all fun a =>
      match iterOf a.sort with
      | .elems => (c.seen p x d).contains .undef && everyElem c a (sub · (c.seen p x d))
      | .chars => (c.seen p x d).contains (.prim .str)
      | .plain => sub plainVals (c.seen p x d)
      | .throws => true
      | .unknown => false
  | .putElem o s => (c.seen p x o).all fun a =>
      match iterOf a.sort with
      | .elems => sub (c.seen p x s) (c.elemsOf a)
      | .chars | .throws => true
      | .plain => allPlain (c.seen p x s)
      | .unknown => false
  | .values d o => (c.seen p x o).all fun a => everyElem c a (sub · (c.seen p x d))
  | .coerce s => coercible c (c.seen p x s)
  | .call d g self args => (c.seen p x g).all fun
      | .fn h e => (c.seen p x self).all fun a => callOk p c x (some n) h e a args (some d)
      | .outside => false
      | _ => true
  | .callm d o k args => (c.seen p x o).all fun a => invokeOk p c x (some n) a k args (some d)
  | .new d g args => (c.seen p x g).all fun
      | .cls q =>
          let a := .inst q (c.siteAt x n)
          (c.seen p x d).contains a &&
          (p.chain q).all (fun r =>
            match p.initOf r with
            | some h => (c.evalsOf r).all fun e => callOk p c x (some n) h e a [] none
            | none => true) &&
          ctorOk p c x n q a args
      | .fn _ _ | .outside => false
      | _ => true
  | .super o q args => (c.seen p x o).all fun a => ctorOk p c x n q a args
  | .throw s => sub (c.seen p x s) c.thrown
  | .catch d => sub c.thrown (c.seen p x d) && sub plainVals (c.seen p x d)
  | .norule _ => false

/-- What is turned into a primitive: an array asks its elements, an object its methods. -/
def coercedOk (p : Program) (c : Cert) : Bool :=
  c.coerced.all fun a =>
    (a.sort != .arr || everyElem c a (coercible c)) &&
    (!a.sort.bag || (invokeOk p c 0 none a "toString" [] none && invokeOk p c 0 none a "valueOf" [] none))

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

def check (p : Program) (c : Cert) : Bool :=
  decide ((c.ctxs[0]?.map (·.1)) = some 0) && coercedOk p c && (List.range c.ctxs.size).all (ctxOk p c)

/-- A goal: whatever stands at the place, in any run of its function, is an instance of one of the classes, or undefined
or null. -/
def proved (p : Program) (c : Cert) (q : PlaceId) (cs : List ClassId) : Bool :=
  (List.range c.ctxs.size).all fun x =>
    (c.stands x q).all fun
      | .undef => true
      | .inst c' _ => cs.any (p.isSub c')
      | _ => false

end Touchstone
