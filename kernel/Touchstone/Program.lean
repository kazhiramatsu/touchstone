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
abbrev ShapeId := Nat
abbrev TypeId := Nat
/-- A property's name. -/
abbrev Key := String

/-- The kinds of primitive values the rules tell apart. -/
inductive PKind where
  | num | str | bool | big | sym
  deriving DecidableEq, Repr, Inhabited, Hashable

/-- A primitive value: its kind and its text (`1`, `kind`, `true`; 0 and -0 are both `0`). -/
structure Prim where
  kind : PKind
  text : String
  deriving DecidableEq, Repr, Inhabited, Hashable

/-- The whole number that the text of a number says, as far as whole numbers are told apart there. -/
def Prim.int (q : Prim) : Option Int :=
  if q.kind = .num then q.text.toInt?.filter (·.natAbs ≤ 9007199254740992) else none

/-- What a value may be that no test of a program's tells, and that the library has to know. -/
inductive Made where
  | outside
  /-- an object that a literal has made -/
  | literal
  | function
  /-- an array of numbers of the library's -/
  | numbers
  /-- the prototype of a class, and that of one of the library's -/
  | prototype
  | theirs
  /-- a function or a class of the library's -/
  | library
  /-- of the program's: a class, or a function of which `new` makes objects -/
  | maker
  /-- what `bind` gives -/
  | bound
  /-- one of the library's own things, into which others look -/
  | shared
  /-- what code from outside hands over that keeps to its types -/
  | typed
  /-- such a thing whose type says nothing of what stands there under the name -/
  | unsaid (k : Key)
  /-- such a thing whose type is one of this type (`Program.Below`) -/
  | isa (t : TypeId)
  /-- an object whose literal gives it something under the name from the start -/
  | born (k : Key)
  /-- a function of the program's with this code -/
  | body (f : FnId)
  deriving DecidableEq, Repr

/-- What a number is asked: `(x & mask) === is`, where both are what 32 bits make of them, `x >= n`, and `(x | 0) === x`: is it a
whole number of 32 bits, as the operators make them that go bit by bit? -/
inductive Numeric where
  | bits (mask is : Nat)
  | least (n : Int)
  | whole
  deriving DecidableEq, Repr, Hashable

/-- What a declared TypeScript type asks of a value.
Types live in `Program.types`, referenced by `TypeId` so recursive interfaces are finite graphs. -/
inductive Ty where
  | any
  | never
  | undef
  | null
  | object
  | prim (k : PKind)
  | lit (q : Prim)
  /-- A number that gives all of these answers. (What the members of an enum of flags are put together to is one that has no other bits
  than theirs.) -/
  | like (ts : List (Numeric × Bool))
  /-- Nominal class instances (optional `shape` describes declared members for external `typed` values). -/
  | cls (cs : List ClassId) (shape : Option TypeId := none)
  | arr (elem : TypeId)
  | tuple (elems : List TypeId) (rest : Option TypeId)
  /-- Structural object/interface type: `(name, optional, propType)` and optional index signature value type. -/
  | obj (props : List (Key × Bool × TypeId)) (index : Option TypeId)
  /-- Function type `(this: thisTy, ...params, ...rest) => ret`. What such a function from outside is handed comes to the places
  `to` of the module's own: `this`, then the arguments, each to its own, and to the last one all behind them. (Where there are none,
  it is with code from outside: see `Program.out`.) -/
  | fn (thisTy : TypeId) (params : List TypeId) (rest : Option TypeId) (ret : TypeId) (to : List PlaceId := [])
  /-- What has been made so (`isMade`): what stands for a type of the library's where nothing says more of the value. -/
  | made (m : Made)
  /-- One of these classes itself, not an instance: `typeof C`. -/
  | ctor (cs : List ClassId)
  | union (ts : List TypeId)
  | inter (ts : List TypeId)
  deriving BEq, DecidableEq, Repr

/-- What 32 bits keep of a whole number. -/
def bits32 (m : Int) : Nat := (m % 4294967296).toNat

/-- Has it no more than 32 bits, one of them for the sign? -/
def isInt32 (m : Int) : Bool := decide (-2147483648 ≤ m) && decide (m < 2147483648)

/-- The number that has these 32 bits. -/
def Prim.ofWord (w : Nat) : Prim := ⟨.num, (if w < 2147483648 then (w : Int) else (w : Int) - 4294967296).repr⟩

/-- The answer of a number that is a whole one. -/
def Prim.answer (q : Prim) (t : Numeric) : Option Bool :=
  q.int.map fun m =>
    match t with
    | .bits mask is => decide (bits32 m &&& mask = is)
    | .least n => decide (n ≤ m)
    | .whole => isInt32 m

/-- An operator that goes bit by bit: `|`, `&`, `^`. (`~x` is `x ^ -1`.) -/
inductive Bitwise where
  | or | and | xor
  deriving DecidableEq, Repr

def Bitwise.of : Bitwise → Nat → Nat → Nat
  | .or, m, n => m ||| n
  | .and, m, n => m &&& n
  | .xor, m, n => m ^^^ n

/-- A test of a property's value, used to narrow the object that holds it. -/
inductive PropTest where
  | truthy
  | typeof (t : String)
  | arr
  | inst (q : PlaceId)
  deriving DecidableEq, Repr

/-- A test the program makes at run time. -/
inductive Test where
  /-- `x instanceof E`, the value of `E` at `q` -/
  | inst (q : PlaceId)
  /-- `"k" in x` -/
  | has (k : Key)
  /-- `x.k === e`, the value of `e` at `q` -/
  | tag (k : Key) (q : PlaceId)
  /-- `x === e`, the value of `e` at `q` -/
  | same (q : PlaceId)
  /-- `(x & mask) === is`, `x >= n` -/
  | value (t : Numeric)
  /-- something stands at `q` in the same call: no test of a program's, but what lets a copy happen only then -/
  | there (q : PlaceId)
  /-- `(x.k & mask) === is`, `x.k >= n` -/
  | number (k : Key) (t : Numeric)
  /-- a test on `x.k` (`if (x.k)`, `typeof x.k === t`, `Array.isArray(x.k)`, `x.k instanceof E`) -/
  | prop (k : Key) (t : PropTest)
  /-- the value is an array (`Array.isArray`, and the split the lowering makes before an array's method) -/
  | arr
  /-- the value is an array that may have a hole (what a method of the library copies of it may have one too) -/
  | sparse
  /-- `typeof x === t` -/
  | typeof (t : String)
  /-- `Boolean(x)` (`if (x)`): false for undefined, null, false, 0, NaN, 0n and `""` -/
  | truthy
  /-- the value is made so (the lowering sends it another way by it) -/
  | made (m : Made)
  deriving DecidableEq, Repr

/-- What a call hands over: what stands at the places of `fixed`, and behind it the elements of the array at `more`
(`f(a, ...xs)`), which the code has made for the call. -/
structure Args where
  fixed : List PlaceId
  more : Option PlaceId := none
  deriving Repr, Inhabited

/-- `d` is the place that receives, `o` an object, `s` a source, `i` an index, `f` a function or a class value. -/
inductive Instr where
  | prim (d : PlaceId) (k : PKind)
  | const (d : PlaceId) (p : Prim)
  | undef (d : PlaceId)
  | null (d : PlaceId)
  /-- the result of an arithmetic operator on the operands; `plus`: of `+`, which may join strings -/
  | op (d : PlaceId) (args : List PlaceId) (plus : Bool)
  /-- `x | y`, `x & y`, `x ^ y`: each bit comes of the two that stand there -/
  | bitwise (d x y : PlaceId) (op : Bitwise)
  /-- `o.k |= y`: what an object has there is read, and what comes of it is stored in the same one -/
  | update (d o : PlaceId) (k : Key) (y : PlaceId) (op : Bitwise)
  /-- the function's value, and with one of which `new` makes objects its `prototype` -/
  | fn (d : PlaceId) (f : FnId)
  /-- the class statement: `sup` holds the value of the expression after `extends` -/
  | cls (d : PlaceId) (c : ClassId) (sup : Option PlaceId)
  | obj (d : PlaceId) (sh : ShapeId := 0)
  | arr (d : PlaceId) (len : Nat := 0) (sh : ShapeId := 0)
  /-- something of the library's or of other code outside the program (JSON, an object that the library makes): a value of its
  own, or what has gone out before -/
  | outside (d : PlaceId)
  /-- an external value constrained only by the TypeScript contract `tid` (hostile JS within that contract) -/
  | typed (d : PlaceId) (tid : TypeId)
  /-- an array of numbers of the library's (`new Int32Array(8)`): whatever is stored there becomes a number -/
  | nums (d : PlaceId)
  /-- a function or a constructor of the library, which the lowering names, is given `args`. It may look into them, so
  they have to be plain -/
  | lib (d : PlaceId) (args : List PlaceId)
  | copy (d s : PlaceId)
  | assume (d s : PlaceId) (t : Test) (truth : Bool)
  | get (d o : PlaceId) (k : Key)
  /-- `o.k = s`, which may run a setter -/
  | set (o : PlaceId) (k : Key) (s : PlaceId)
  /-- the object gets a property of its own, whatever its class has under the name: a field, a property of a literal -/
  | define (o : PlaceId) (k : Key) (s : PlaceId)
  /-- what the library has given one of its classes under the name before the program runs (`Promise.resolve`): what a
  program defines or stores on one of the library's classes has no rule, as the library reads that itself -/
  | preset (o : PlaceId) (k : Key) (s : PlaceId)
  /-- what the object's own property holds: no program reads only that, but a field's type is asked of it -/
  | own (d o : PlaceId) (k : Key)
  /-- the function of the object's own accessor under the name, or under any where there is none: its getter or its setter,
  which `Object.getOwnPropertyDescriptor` gives as `get` and `set`; with `up` also of those that a lookup finds further up -/
  | accessor (d o : PlaceId) (k : Option Key) (get up : Bool)
  /-- what the object inherits from: `Object.getPrototypeOf(o)`, `o.__proto__` -/
  | protoOf (d o : PlaceId)
  /-- `Object.setPrototypeOf(o, s)`, `Object.create(s)`, `{ __proto__: s }`: what the object has not itself it finds in what
  stands at `s` -/
  | relink (o s : PlaceId)
  /-- the prototype of the class: where `super` stands in one of its methods, it begins at what this inherits from -/
  | home (d : PlaceId) (c : ClassId)
  /-- `new.target` in a constructor, with `this` at `o`: the class that is being made an instance of; in a function that `new`
  has called, that one -/
  | target (d o : PlaceId)
  /-- `delete o.k`, of whatever name where there is none: the object's own property goes. (What a read gives may be undefined
  anyway; of a prototype it may be what those above it have) -/
  | delete (o : PlaceId) (k : Option Key)
  /-- an array's length may decrease without introducing holes (`pop`, `shift`, `splice`) -/
  | shrink (o : PlaceId)
  /-- the function at `s` gives the property (`{ get k() { } }`), or is given what is stored there -/
  | getter (o : PlaceId) (k : Key) (s : PlaceId)
  /-- (`beside`: what a read gives there is given with it, a getter or undefined as a value, and nothing else in between) -/
  | setter (o : PlaceId) (k : Key) (s : PlaceId) (beside : Bool := false)
  /-- `super.k`: what the thing at `u` has under the name, read for the one at `o`, which is `this` for its getter -/
  | getSuper (d o u : PlaceId) (k : Key)
  /-- `o[i]` (`inBounds`: the lowering verified `0 <= i < o.length` for an integer `i` with no intervening length shrink) -/
  | index (d o i : PlaceId) (inBounds : Bool := false)
  /-- `o[i] = s` (`inBounds`: the lowering verified `0 <= i <= o.length` at store time with no intervening shrink, introducing no holes;
  `but`: under none of these names) -/
  | setIndex (o i s : PlaceId) (inBounds : Bool := false) (but : List Key := [])
  /-- the object gets a property of its own under the name that `i` spells: a field whose name is worked out -/
  | defineIndex (o i s : PlaceId)
  /-- the object gets an accessor of its own under such a name: the function at `s` is its getter, or its setter -/
  | accessorIndex (o i s : PlaceId) (get : Bool)
  /-- an element as iteration gives it, where the library iterates: an array's, a string's. (What makes another object
  iterable is the program's own code, which the lowering calls by name.) -/
  | elem (d o : PlaceId)
  /-- one more element, at whatever index -/
  | putElem (o s : PlaceId)
  /-- one more property of an array's, under whatever name that is none of an element and hides nothing of the library's -/
  | putNamed (o s : PlaceId)
  /-- the array at `o` gets the elements of what is at `s`: that at index `drop` its own at index `to`, and so on
  (`[a, ...s]`, `[a, ...o] = s`). Iterating is the library's affair here as it is for `elem` -/
  | spread (o s : PlaceId) (drop to : Nat)
  /-- the object at `o` gets what the value at `s` has itself, but for these names (`{ ...s }`, `{ a, ...o } = s`) -/
  | assign (o s : PlaceId) (but : List Key)
  /-- all that the thing at `o` has itself, under whatever name -/
  | values (d o : PlaceId)
  /-- an operator or the library turns the value into a primitive, which runs its `toString` or `valueOf` -/
  | coerce (s : PlaceId)
  | call (d f self : PlaceId) (args : Args)
  | callm (d o : PlaceId) (k : Key) (args : Args)
  /-- `super.k(...)`: the method that the thing at `u` has is called with the one at `o` for `this` -/
  | callSuper (d o u : PlaceId) (k : Key) (args : Args)
  | new (d f : PlaceId) (args : Args)
  /-- `super(...)` in the constructor of a class that extends `c`, with `this` at `o` -/
  | super (o : PlaceId) (c : ClassId) (args : Args)
  | throw (s : PlaceId)
  | catch (d : PlaceId)
  /-- a construct the lowering has no translation for -/
  | norule (what : String)
  deriving Repr

/-- What `new` makes of a function, and what stands under its `prototype`. -/
inductive Makes where
  /-- a `function`: an object that inherits from what stands there, which at first is one whose `constructor` it is -/
  | objects
  /-- an arrow function, a method: the call throws, and nothing stands there -/
  | nothing
  /-- a generator: the call throws, and what stands there nobody follows -/
  | generators
  /-- one of the library's, which has more of its own (`String.raw`), and may itself look at what is put there -/
  | library
  /-- what `bind` gives, which has no `prototype` of its own and makes what the function makes that it calls: there is no rule for
  `new` of it, and the lowering writes `new` of the other -/
  | bound
  /-- nobody has said it -/
  | unknown
  deriving DecidableEq, Repr, Inhabited

structure Fn where
  name : String
  self : PlaceId
  params : List PlaceId
  /-- where the code puts the array for what a call hands over beyond the parameters -/
  rest : Option PlaceId
  ret : PlaceId
  code : Array Instr
  makes : Makes := .unknown
  /-- the properties that each function made of it has got before any code can look at it (`f.version = "1"` right behind `f`) -/
  born : List Key := []
  deriving Repr, Inhabited

/-- What a class has for its instances under a name. -/
inductive Member where
  | method (f : FnId)
  /-- `get k() { }`, `set k(v) { }`, or both -/
  | accessor (get set : Option FnId)
  deriving Repr

structure Class where
  name : String
  parent : Option ClassId
  members : List (Key × Member)
  /-- runs the field initializers -/
  init : Option FnId
  /-- the constructor that the class writes -/
  ctor : Option FnId
  /-- a statement of the module outside every loop: evaluated once -/
  once : Bool
  /-- one of the library's of which there are instances that the program did not make: a file has a `Date`, and V8 throws
  a `TypeError` -/
  outside : Bool
  /-- the properties that each instance has got before any code can look at it: the constructors store them first -/
  born : List Key
  /-- and those that the class itself has by then: its methods and accessors, and the fields of its own that get their values
  before anything can look at it -/
  statics : List Key := []
  /-- one of the library's, written here: its prototype is the library's object, with what the library has put there -/
  library : Bool := false
  /-- and one that no program can name: its instances inherit from other objects (a generator from its function's
  `prototype`), which nobody follows -/
  hidden : Bool := false
  deriving Repr, Inhabited

/-- Function 0 is the module's own code. -/
structure Program where
  fns : Array Fn
  classes : Array Class
  /-- the function that each place belongs to -/
  home : Array FnId
  /-- the place of the module's own with the texts that say what primitive is wanted, one of which
  `[Symbol.toPrimitive]` is given -/
  hint : Option PlaceId := none
  /-- the place of the module's own where all stands that code from outside has got hold of. What it does with that the
  lowering writes out: it reads, stores, calls and makes instances, as any code can -/
  out : PlaceId := 0
  /-- the place of what the library keeps where the program can find it again (`setTimeout(f)._onTimeout`): it comes from
  outside too, but nobody has got hold of it there who would do anything with it -/
  kept : PlaceId := 0
  /-- the place of what the program stores in something from outside of which a type is known. Whoever has that does with it what
  the type says, and the lowering writes that out (it is `out` where nobody says so of them) -/
  given : PlaceId := 0
  /-- shapes of object literals: the own properties each literal has from the start (index 0 is empty) -/
  shapes : Array (List Key) := #[]
  /-- declared types referenced by goals and `typed` instructions -/
  types : Array Ty := #[]
  deriving Repr, Inhabited

namespace Program

/-- What an object literal of this shape has from the start. -/
def shapeNames (p : Program) (sh : ShapeId) : List Key := p.shapes.getD sh []

/-- The type at `tid` (defaulting to `any` if out of bounds). -/
def tyOf (p : Program) (tid : TypeId) : Ty := p.types.getD tid .any

/-- What a method that makes a primitive of the object is called with, by its name. -/
def hinted (p : Program) (k : Key) : Args := ⟨if k = "\uE001toPrimitive" then p.hint.toList else [], none⟩

def instr (p : Program) (f : FnId) (n : Nat) : Option Instr :=
  match p.fns[f]? with
  | some fn => fn.code[n]?
  | none => none

def homeOf (p : Program) (q : PlaceId) : FnId := p.home.getD q 0

def makes (p : Program) (f : FnId) : Makes :=
  match p.fns[f]? with
  | some fn => fn.makes
  | none => .unknown

/-- What each function made of it has from its beginning on, besides what the language gives it. -/
def givenNames (p : Program) (f : FnId) : List Key :=
  match p.fns[f]? with
  | some fn => fn.born
  | none => []

/-- Does the function come with an object for what it makes to inherit from? (Not where the program gives it another before anybody
can look: `function F() { }` and `F.prototype = p;` right behind it. Nobody ever sees the first one.) -/
def hasProto (p : Program) (f : FnId) : Bool := p.makes f == .objects && !(p.givenNames f).contains "prototype"

def chainFrom (p : Program) : Nat → ClassId → List ClassId
  | 0, _ => []
  | fuel + 1, c =>
    c :: match p.classes[c]? with
      | some ⟨_, some q, _, _, _, _, _, _, _, _, _⟩ => p.chainFrom fuel q
      | _ => []

/-- The class and its ancestors, nearest first. -/
def chain (p : Program) (c : ClassId) : List ClassId := p.chainFrom p.classes.size c

def isSub (p : Program) (c' c : ClassId) : Bool := (p.chain c').contains c

def once (p : Program) (c : ClassId) : Bool :=
  match p.classes[c]? with
  | some k => k.once
  | none => false

/-- What each instance of the class has from its beginning on (the lowering says it of every class with what those above it
store). -/
def bornNames (p : Program) (c : ClassId) : List Key :=
  match p.classes[c]? with
  | some k => k.born
  | none => []

/-- What the class itself has from its beginning on. (What those above it have it finds there.) -/
def staticNames (p : Program) (c : ClassId) : List Key :=
  match p.classes[c]? with
  | some k => k.statics
  | none => []

def fromOutside (p : Program) (c : ClassId) : Bool :=
  match p.classes[c]? with
  | some k => k.outside
  | none => false

/-- What an instance of the class finds under the name, with the class that declares it: the nearest one's. Every class
has a `constructor` of its own, so a method that has this name (`["constructor"]() {}`) is not found from a class
below. -/
def member (p : Program) (c : ClassId) (k : Key) : Option (ClassId × Member) :=
  (if k = "constructor" then [c] else p.chain c).findSome? fun q =>
    match p.classes[q]? with
    | some cls => (cls.members.lookup k).map (q, ·)
    | none => none

def method (p : Program) (c : ClassId) (k : Key) : Option (ClassId × FnId) :=
  match p.member c k with
  | some (q, .method f) => some (q, f)
  | _ => none

def getter (p : Program) (c : ClassId) (k : Key) : Option (ClassId × FnId) :=
  match p.member c k with
  | some (q, .accessor (some g) _) => some (q, g)
  | _ => none

def setter (p : Program) (c : ClassId) (k : Key) : Option (ClassId × FnId) :=
  match p.member c k with
  | some (q, .accessor _ (some g)) => some (q, g)
  | _ => none

def isAccessor (p : Program) (c : ClassId) (k : Key) : Bool :=
  match p.member c k with
  | some (_, .accessor _ _) => true
  | _ => false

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

def isLibrary (p : Program) (c : ClassId) : Bool :=
  match p.classes[c]? with
  | some k => k.library
  | none => false

def isHidden (p : Program) (c : ClassId) : Bool :=
  match p.classes[c]? with
  | some k => k.hidden
  | none => false

def parent (p : Program) (c : ClassId) : Option ClassId :=
  match p.classes[c]? with
  | some cls => cls.parent
  | none => none

/-- The classes on the way from the one up to the other, without that. -/
def upTo (p : Program) (c q : ClassId) : List ClassId := (p.chain c).takeWhile (· != q)

/-- Has the class's prototype got a property of the name from the class itself? -/
def declares (p : Program) (c : ClassId) (k : Key) : Bool :=
  k = "constructor" || match p.classes[c]? with
  | some cls => (cls.members.find? (·.1 == k)).isSome
  | none => false

end Program

/-- Which argument each parameter receives; `none` where the call passes fewer. -/
def bind : List PlaceId → List PlaceId → List (PlaceId × Option PlaceId)
  | [], _ => []
  | q :: qs, [] => (q, none) :: bind qs []
  | q :: qs, a :: as => (q, some a) :: bind qs as

end Touchstone
