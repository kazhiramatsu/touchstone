import Touchstone.Rules
import Std.Data.HashMap
/-!
# The kernel

A certificate says of every place, property, array and function what can be there. The kernel goes over the program once
and asks of each instruction whether the certificate allows what it does. It searches for nothing and assumes nothing
of where the certificate came from; `Sound.lean` proves that a certificate it accepts holds everything the rules allow.
-/
namespace Touchstone

/-- A value as a certificate names it: an instance by its class, an object or an array by the instruction that made it,
a primitive by its text or by its kind alone. -/
inductive AVal where
  | undef
  | const (q : Prim)
  | prim (k : PKind)
  | fn (f : FnId)
  | cls (c : ClassId)
  | inst (c : ClassId)
  | obj (f : FnId) (n : Nat)
  | arr (f : FnId) (n : Nat)
  | outside
  deriving DecidableEq, Repr, Hashable, Inhabited

namespace AVal

def sort : AVal → VSort
  | undef => .undef
  | const q => .prim q.kind
  | prim k => .prim k
  | fn _ => .fn
  | cls c => .cls c
  | inst c => .inst c
  | obj _ _ => .obj
  | arr _ _ => .arr
  | outside => .outside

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
  place : Array (List AVal)
  field : Std.HashMap (AVal × Key) (List AVal)
  elems : Std.HashMap AVal (List AVal)
  thrown : List AVal
  coerced : List AVal
  runs : Array Bool

namespace Cert

def stands (c : Cert) (q : PlaceId) : List AVal := c.place.getD q []
def fieldOf (c : Cert) (a : AVal) (k : Key) : List AVal := c.field.getD (a, k) []
def elemsOf (c : Cert) (a : AVal) : List AVal := c.elems.getD a []
def isRun (c : Cert) (f : FnId) : Bool := c.runs.getD f false

end Cert

def sub (S T : List AVal) : Bool := S.all T.contains

/-- Every primitive, and undefined. -/
def flatVals : List AVal := [.undef, .prim .num, .prim .str, .prim .bool, .prim .other]
def plainVals : List AVal := .outside :: flatVals

def allPlain (S : List AVal) : Bool := S.all (·.sort.plain)

/-- What the call leaves at its result, where it has one. -/
def gives (c : Cert) (S : List AVal) : Option PlaceId → Bool
  | some d => sub S (c.stands d)
  | none => true

def methodVals (p : Program) (a : AVal) (k : Key) : List AVal :=
  match a with
  | .inst q => (p.method q k).toList.map .fn
  | _ => []

def classVals : AVal → List AVal
  | .inst q => [.cls q]
  | _ => []

/-- What reading a property can give; `none` where there is no rule. -/
def readSet (p : Program) (c : Cert) (a : AVal) (k : Key) : Option (List AVal) :=
  match readOf p a.sort k with
  | .own => some (.undef :: (methodVals p a k ++ c.fieldOf a k))
  | .library => some (.outside :: c.fieldOf a k)
  | .made => some (classVals a ++ c.fieldOf a k)
  | .size => some [.undef, .prim .num]
  | .absent => some [.undef]
  | .plain => some plainVals
  | .throws => some []
  | .unknown => none

def readOk (p : Program) (c : Cert) (a : AVal) (k : Key) (d : PlaceId) : Bool :=
  match readSet p c a k with
  | some S => sub S (c.stands d)
  | none => false

/-- What stands at the place may be turned into a primitive. -/
def coerceOk (c : Cert) (s : PlaceId) : Bool := (c.stands s).all fun a => a.sort.plain || c.coerced.contains a

def storeOk (c : Cert) (a : AVal) (k : Key) (s : PlaceId) : Bool :=
  match storeOf a.sort k with
  | .field => sub (c.stands s) (c.fieldOf a k)
  | .length => coerceOk c s
  | .throws => true
  | .unknown => false

/-- The call of function `h` with `a` for `this`. -/
def callOk (p : Program) (c : Cert) (h : FnId) (a : AVal) (args : List PlaceId) (d : Option PlaceId) : Bool :=
  match p.fns[h]? with
  | none => false
  | some fn =>
    c.isRun h && (c.stands fn.self).contains a &&
    (bind fn.params args).all (fun
      | (q, some x) => sub (c.stands x) (c.stands q)
      | (q, none) => (c.stands q).contains .undef) &&
    gives c (c.stands fn.ret) d

/-- The call of the method `k` of `a`. -/
def invokeOk (p : Program) (c : Cert) (a : AVal) (k : Key) (args : List PlaceId) (d : Option PlaceId) : Bool :=
  (c.fieldOf a k).all (fun
    | .fn g => callOk p c g a args d
    | .outside => false
    | _ => true) &&
  (methodVals p a k).all (fun
    | .fn g => callOk p c g a args d
    | _ => true) &&
  match invokeOf p a.sort k with
  | .throws => true
  | .prim => args.all (fun x => allPlain (c.stands x)) && gives c flatVals d
  | .self => gives c [a] d
  | .plain => args.all (fun x => allPlain (c.stands x)) && gives c plainVals d
  | .unknown => false

def assumeOk (p : Program) (c : Cert) (d s : PlaceId) (b : Bool) : Test → Bool
  | .inst q => (c.stands s).all fun a => (c.stands q).all fun e =>
      !mayInst p a.sort e.sort b || (c.stands d).contains a
  | .tag k q => (c.stands s).all fun a =>
      match readSet p c a k with
      | some S => S.all fun w => (c.stands q).all fun e => !w.mayEq e b || (c.stands d).contains a
      | none => false
  | .has k => (c.stands s).all fun a =>
      !(mayHave p a.sort k b || (b && !(c.fieldOf a k).isEmpty)) || (c.stands d).contains a
  | .arr => (c.stands s).all fun a => !mayArr a.sort b || (c.stands d).contains a

def instrOk (p : Program) (c : Cert) (f : FnId) (n : Nat) : Instr → Bool
  | .prim d k => (c.stands d).contains (.prim k)
  | .const d q => (c.stands d).contains (.const q) || (c.stands d).contains (.prim q.kind)
  | .undef d => (c.stands d).contains .undef
  | .op d args plus => (c.stands d).contains (.prim .num) &&
      (args.all fun x => (c.stands x).all fun a =>
        (!a.sort.mayBig || (c.stands d).contains (.prim .other)) &&
        (!(plus && a.sort.mayStr) || (c.stands d).contains (.prim .str)))
  | .fn d g => (c.stands d).contains (.fn g)
  | .cls d q sup => (c.stands d).contains (.cls q) &&
      match sup with
      | none => true
      | some s => (c.stands s).all fun
          | .cls r => decide (p.parent q = some r)
          | _ => false
  | .obj d => (c.stands d).contains (.obj f n)
  | .arr d => (c.stands d).contains (.arr f n)
  | .outside d => sub plainVals (c.stands d)
  | .lib d args => args.all (fun x => allPlain (c.stands x)) && sub plainVals (c.stands d)
  | .copy d s => sub (c.stands s) (c.stands d)
  | .assume d s t b => assumeOk p c d s b t
  | .get d o k => (c.stands o).all fun a => readOk p c a k d
  | .set o k s => (c.stands o).all fun a => storeOk c a k s
  | .index d o i => (c.stands o).all fun a => (c.stands i).all fun x =>
      match indexOf a.sort x.sort with
      | .elem => (c.stands d).contains .undef && sub (c.elemsOf a) (c.stands d)
      | .key => (c.stands d).contains .undef &&
          match x with
          | .const q => readOk p c a q.text d
          | _ => false
      | .char => (c.stands d).contains .undef && (c.stands d).contains (.prim .str)
      | .plain => sub plainVals (c.stands d)
      | .throws => true
      | .unknown => false
  | .setIndex o i s => (c.stands o).all fun a => (c.stands i).all fun x =>
      match indexOf a.sort x.sort with
      | .elem => sub (c.stands s) (c.elemsOf a)
      | .key =>
          match x with
          | .const q => storeOk c a q.text s
          | _ => false
      | .char | .throws => true
      | .plain => a.sort != .outside
      | .unknown => false
  | .elem d o => (c.stands o).all fun a =>
      match iterOf a.sort with
      | .elems => (c.stands d).contains .undef && sub (c.elemsOf a) (c.stands d)
      | .chars => (c.stands d).contains (.prim .str)
      | .plain => sub plainVals (c.stands d)
      | .throws => true
      | .unknown => false
  | .putElem o s => (c.stands o).all fun a =>
      match iterOf a.sort with
      | .elems => sub (c.stands s) (c.elemsOf a)
      | .chars | .throws => true
      | .plain => allPlain (c.stands s)
      | .unknown => false
  | .coerce s => coerceOk c s
  | .call d g self args => (c.stands g).all fun
      | .fn h => (c.stands self).all fun a => callOk p c h a args (some d)
      | .outside => false
      | _ => true
  | .callm d o k args => (c.stands o).all fun a => invokeOk p c a k args (some d)
  | .new d g args => (c.stands g).all fun
      | .cls q => (c.stands d).contains (.inst q) &&
          (p.chain q).all (fun r =>
            match p.initOf r with
            | some h => callOk p c h (.inst q) [] none
            | none => true) &&
          match p.ctor q with
          | some h => callOk p c h (.inst q) args none
          | none => true
      | .fn _ | .outside => false
      | _ => true
  | .throw s => sub (c.stands s) c.thrown
  | .catch d => sub c.thrown (c.stands d) && sub plainVals (c.stands d)
  | .norule _ => false

/-- What is turned into a primitive: an array asks its elements, an object its methods. -/
def coercedOk (p : Program) (c : Cert) : Bool :=
  c.coerced.all fun a =>
    (c.elemsOf a).all (fun b => b.sort.plain || c.coerced.contains b) &&
    (!a.sort.bag || (invokeOk p c a "toString" [] none && invokeOk p c a "valueOf" [] none))

def codeOk (p : Program) (c : Cert) (f : FnId) (code : Array Instr) : Bool :=
  (List.range code.size).all fun n =>
    match code[n]? with
    | some i => instrOk p c f n i
    | none => true

def fnOk (p : Program) (c : Cert) (f : FnId) : Bool :=
  !c.isRun f ||
  match p.fns[f]? with
  | some fn => codeOk p c f fn.code
  | none => true

def check (p : Program) (c : Cert) : Bool :=
  c.isRun 0 && coercedOk p c && (List.range p.fns.size).all (fnOk p c)

/-- A goal: whatever stands at the place is an instance of one of the classes, or undefined or null. -/
def proved (p : Program) (c : Cert) (q : PlaceId) (cs : List ClassId) : Bool :=
  (c.stands q).all fun
    | .undef => true
    | .inst c' => cs.any (p.isSub c')
    | _ => false

end Touchstone
