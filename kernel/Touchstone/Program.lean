/-!
# The type IR

What the lowering makes of a TypeScript program: functions whose bodies are lists of value flows. There is no
control flow. What a branch tested is an `assume`, a copy that happens only where the test came out as it says, and
everything else is taken to run in any order, any number of times.

A place belongs to one function (`home`), and is there anew in every run of it. The code of a function inside another
uses the places of the outer one too: those of the run in which the inner function was made.

Annotations are not in here at all: a declared type is a goal (`Goal`), which no rule reads.
-/
namespace Touchstone

abbrev PlaceId := Nat
abbrev FnId := Nat
abbrev ClassId := Nat
/-- A property's name. -/
abbrev Key := String

/-- The kinds of primitive values the rules tell apart; `other` is a bigint or a symbol. -/
inductive PKind where
  | num | str | bool | other
  deriving DecidableEq, Repr, Inhabited, Hashable

/-- A primitive value: its kind and its text (`1`, `kind`, `true`; 0 and -0 are both `0`). -/
structure Prim where
  kind : PKind
  text : String
  deriving DecidableEq, Repr, Inhabited, Hashable

/-- A test the program makes at run time. -/
inductive Test where
  /-- `x instanceof E`, the value of `E` at `q` -/
  | inst (q : PlaceId)
  /-- `"k" in x` -/
  | has (k : Key)
  /-- `x.k === e`, the value of `e` at `q` -/
  | tag (k : Key) (q : PlaceId)
  /-- the value is an array (`Array.isArray`, and the split the lowering makes before an array's method) -/
  | arr
  /-- `typeof x === t` -/
  | typeof (t : String)
  deriving DecidableEq, Repr

/-- `d` is the place that receives, `o` an object, `s` a source, `i` an index, `f` a function or a class value. -/
inductive Instr where
  | prim (d : PlaceId) (k : PKind)
  | const (d : PlaceId) (p : Prim)
  /-- undefined or null: the rules do not tell them apart -/
  | undef (d : PlaceId)
  /-- the result of an arithmetic operator on the operands; `plus`: of `+`, which may join strings -/
  | op (d : PlaceId) (args : List PlaceId) (plus : Bool)
  | fn (d : PlaceId) (f : FnId)
  /-- the class statement: `sup` holds the value of the expression after `extends` -/
  | cls (d : PlaceId) (c : ClassId) (sup : Option PlaceId)
  | obj (d : PlaceId)
  | arr (d : PlaceId)
  /-- a value from outside the program (JSON, an object of the library): nothing the program made is in it -/
  | outside (d : PlaceId)
  /-- a function or a constructor of the library, which the lowering names, is given `args`. It may look into them, so
  they have to be plain -/
  | lib (d : PlaceId) (args : List PlaceId)
  | copy (d s : PlaceId)
  | assume (d s : PlaceId) (t : Test) (truth : Bool)
  | get (d o : PlaceId) (k : Key)
  | set (o : PlaceId) (k : Key) (s : PlaceId)
  /-- `o[i]` -/
  | index (d o i : PlaceId)
  | setIndex (o i s : PlaceId)
  /-- an element as iteration gives it, where the library iterates: an array's, a string's. (What makes another object
  iterable is the program's own code, which the lowering calls by name.) -/
  | elem (d o : PlaceId)
  /-- one more element, at whatever index -/
  | putElem (o s : PlaceId)
  /-- all that the thing at `o` has itself, under whatever name -/
  | values (d o : PlaceId)
  /-- an operator or the library turns the value into a primitive, which runs its `toString` or `valueOf` -/
  | coerce (s : PlaceId)
  | call (d f self : PlaceId) (args : List PlaceId)
  | callm (d o : PlaceId) (k : Key) (args : List PlaceId)
  | new (d f : PlaceId) (args : List PlaceId)
  /-- `super(...)` in the constructor of a class that extends `c`, with `this` at `o` -/
  | super (o : PlaceId) (c : ClassId) (args : List PlaceId)
  | throw (s : PlaceId)
  | catch (d : PlaceId)
  /-- a construct the lowering has no translation for -/
  | norule (what : String)
  deriving Repr

structure Fn where
  name : String
  self : PlaceId
  params : List PlaceId
  ret : PlaceId
  code : Array Instr
  deriving Repr, Inhabited

structure Class where
  name : String
  parent : Option ClassId
  methods : List (Key × FnId)
  /-- runs the field initializers -/
  init : Option FnId
  /-- the constructor that the class writes -/
  ctor : Option FnId
  /-- a statement of the module outside every loop: evaluated once -/
  once : Bool
  deriving Repr, Inhabited

/-- Function 0 is the module's own code. -/
structure Program where
  fns : Array Fn
  classes : Array Class
  /-- the function that each place belongs to -/
  home : Array FnId
  deriving Repr, Inhabited

namespace Program

def instr (p : Program) (f : FnId) (n : Nat) : Option Instr :=
  match p.fns[f]? with
  | some fn => fn.code[n]?
  | none => none

def homeOf (p : Program) (q : PlaceId) : FnId := p.home.getD q 0

def chainFrom (p : Program) : Nat → ClassId → List ClassId
  | 0, _ => []
  | fuel + 1, c =>
    c :: match p.classes[c]? with
      | some ⟨_, some q, _, _, _, _⟩ => p.chainFrom fuel q
      | _ => []

/-- The class and its ancestors, nearest first. -/
def chain (p : Program) (c : ClassId) : List ClassId := p.chainFrom p.classes.size c

def isSub (p : Program) (c' c : ClassId) : Bool := (p.chain c').contains c

def once (p : Program) (c : ClassId) : Bool :=
  match p.classes[c]? with
  | some k => k.once
  | none => false

/-- The method an instance of the class finds under the name, with the class that declares it: the nearest one's. Every
class has a `constructor` of its own, so a method that has this name (`["constructor"]() {}`) is not found from a class
below. -/
def method (p : Program) (c : ClassId) (k : Key) : Option (ClassId × FnId) :=
  (if k = "constructor" then [c] else p.chain c).findSome? fun q =>
    match p.classes[q]? with
    | some cls => (cls.methods.lookup k).map (q, ·)
    | none => none

def initOf (p : Program) (q : ClassId) : Option FnId :=
  match p.classes[q]? with
  | some cls => cls.init
  | none => none

/-- The constructor that makes an instance of the class, with the class that has written it: the nearest one's. (A class
that writes none hands its arguments on.) -/
def ctor (p : Program) (c : ClassId) : Option (ClassId × FnId) :=
  (p.chain c).findSome? fun q =>
    match p.classes[q]? with
    | some cls => cls.ctor.map (q, ·)
    | none => none

def parent (p : Program) (c : ClassId) : Option ClassId :=
  match p.classes[c]? with
  | some cls => cls.parent
  | none => none

end Program

/-- Which argument each parameter receives; `none` where the call passes fewer. -/
def bind : List PlaceId → List PlaceId → List (PlaceId × Option PlaceId)
  | [], _ => []
  | q :: qs, [] => (q, none) :: bind qs []
  | q :: qs, a :: as => (q, some a) :: bind qs as

end Touchstone
