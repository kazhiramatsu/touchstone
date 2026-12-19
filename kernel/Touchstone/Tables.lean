import Touchstone.Program
/-!
# What an operation on a value comes to

Tables over the sort of a value. They are total, so a case nobody thought of is a case somebody wrote `unknown` for:
a program that reaches one is refused (`May p unknown`), never passed over.
-/
namespace Touchstone

/-- What the tables need to know of a value. -/
inductive VSort where
  | undef
  | prim (k : PKind)
  | fn
  | cls (c : ClassId)
  | inst (c : ClassId)
  | obj
  | arr
  | outside
  deriving DecidableEq, Repr

namespace VSort

/-- Holds nothing the program made and runs none of its code. -/
def plain : VSort → Bool
  | .undef | .prim _ | .outside => true
  | _ => false

/-- An instance or an object literal's object: properties by name. -/
def bag : VSort → Bool
  | .inst _ | .obj => true
  | _ => false

/-- May arithmetic on it give a bigint? (An object's `valueOf` may give one.) -/
def mayBig : VSort → Bool
  | .undef | .prim .num | .prim .str | .prim .bool => false
  | _ => true

/-- May `+` on it give a string? -/
def mayStr : VSort → Bool
  | .undef | .prim .num | .prim .bool | .prim .other => false
  | _ => true

end VSort

/-- The members every object has from `Object.prototype`. -/
def objectMembers : List Key :=
  ["constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty", "__lookupGetter__", "__lookupSetter__",
   "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__", "toLocaleString"]

/-- The members of the primitives' prototypes besides those (Node 25). -/
def primMembers : List Key :=
  ["length", "anchor", "at", "big", "blink", "bold", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith",
   "fontcolor", "fontsize", "fixed", "includes", "indexOf", "isWellFormed", "italics", "lastIndexOf", "link",
   "localeCompare", "match", "matchAll", "normalize", "padEnd", "padStart", "repeat", "replace", "replaceAll", "search",
   "slice", "small", "split", "strike", "sub", "substr", "substring", "sup", "startsWith", "toWellFormed", "trim",
   "trimStart", "trimLeft", "trimEnd", "trimRight", "toLocaleLowerCase", "toLocaleUpperCase", "toLowerCase",
   "toUpperCase", "toExponential", "toFixed", "toPrecision", "description"]

/-- The members of `Array.prototype` and of `Function.prototype` besides the objects' (Node 25). -/
def arrayMembers : List Key :=
  ["length", "at", "concat", "copyWithin", "fill", "find", "findIndex", "findLast", "findLastIndex", "lastIndexOf", "pop",
   "push", "reverse", "shift", "unshift", "slice", "sort", "splice", "includes", "indexOf", "join", "keys", "entries",
   "values", "forEach", "filter", "flat", "flatMap", "map", "every", "some", "reduce", "reduceRight", "toReversed",
   "toSorted", "toSpliced", "with"]
def functionMembers : List Key := ["length", "name", "arguments", "caller", "apply", "bind", "call", "prototype"]

/-- A primitive's methods that answer a primitive when their arguments are plain. -/
def primToPrim : List Key :=
  ["toString", "valueOf", "toLocaleString", "at", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith", "includes",
   "indexOf", "isWellFormed", "lastIndexOf", "localeCompare", "normalize", "padEnd", "padStart", "repeat", "search",
   "slice", "substr", "substring", "startsWith", "toWellFormed", "trim", "trimStart", "trimEnd", "toLowerCase",
   "toUpperCase", "toLocaleLowerCase", "toLocaleUpperCase", "toExponential", "toFixed", "toPrecision"]

/-- What something from outside can be asked to do: the methods of strings, numbers, arrays and regular expressions that
work on their object alone and call nothing they are given. Any other name is refused. `x.constructor` gives a program
`Object` or `Function`, and by `Object.defineProperty`, by `f.call` or by a callback
(`[Object.prototype, data].reduce(Object.assign)`) it could change what every object has. -/
def dataMethods : List Key :=
  primToPrim ++ ["hasOwnProperty", "push", "pop", "shift", "unshift", "reverse", "splice", "fill", "copyWithin", "join",
   "keys", "values", "entries", "flat", "toReversed", "toSpliced", "with", "test", "exec"]

/-- May an array keep an element, or what was stored under a computed index, by the name? (`xs["0"]`, `xs[-1]`) -/
def namesElement (k : Key) : Bool :=
  match k.toList with
  | c :: _ => c.isDigit || c = '-' || ["NaN", "Infinity", "undefined", "null"].contains k
  | [] => false

/-- The two names that lead to a prototype. A store into one of the library's would show in every object, and no rule
follows that: nothing here gives the program such an object. -/
def leadsToPrototype (k : Key) : Bool := k = "prototype" || k = "__proto__"

/-- Reading a property by its name. -/
inductive Read where
  /-- the object's own property, or its class's method, or undefined -/
  | own
  /-- the object's own property, or a function that every object has from the library -/
  | library
  /-- an instance's `constructor`: its class, unless the object has a property of the name -/
  | made
  /-- a length: a number, or undefined -/
  | size
  | absent
  /-- something from outside -/
  | plain
  | throws
  | unknown
  deriving DecidableEq, Repr

def readOf (p : Program) (s : VSort) (k : Key) : Read :=
  match s with
  | .undef => .throws
  | .prim _ =>
    if k = "length" then .size
    else if leadsToPrototype k then .unknown
    -- (`"abc"["0"]` is a character)
    else if primMembers.contains k || objectMembers.contains k || namesElement k then .plain
    else .absent
  | .inst c =>
    if (p.method c k).isSome then .own
    else if k = "constructor" then .made
    else if k = "__proto__" then .unknown
    else if objectMembers.contains k then .library
    else .own
  | .obj => if k = "__proto__" then .unknown else if objectMembers.contains k then .library else .own
  -- (nothing is kept under another name: `storeOf` refuses it)
  | .arr =>
    if k = "length" then .size
    else if leadsToPrototype k then .unknown
    else if arrayMembers.contains k || objectMembers.contains k then .plain
    else if namesElement k then .unknown
    else .absent
  | .fn | .cls _ | .outside => if leadsToPrototype k then .unknown else .plain

/-- Storing a property by its name. -/
inductive Store where
  | field
  /-- an array's length: the value is turned into a number, and none is kept that a read could give back -/
  | length
  | throws
  | unknown
  deriving DecidableEq, Repr

def storeOf (s : VSort) (k : Key) : Store :=
  match s with
  | .inst _ | .obj => if k = "__proto__" then .unknown else .field
  | .arr => if k = "length" then .length else .unknown
  | .undef | .prim _ => .throws
  | .fn | .cls _ | .outside => .unknown

/-- `o[i]`, by the sorts of both. What an array keeps under an index that is no element's (`-1`, `undefined`) is kept
with its elements. -/
inductive Index where
  | elem
  /-- the property the index spells -/
  | key
  /-- a character, or undefined -/
  | char
  | plain
  | throws
  | unknown
  deriving DecidableEq, Repr

def indexOf (o i : VSort) : Index :=
  match o, i with
  | .undef, _ => .throws
  | .arr, .prim .num | .arr, .undef => .elem
  | .inst _, .prim .num | .inst _, .prim .str | .obj, .prim .num | .obj, .prim .str => .key
  | .prim .str, .prim .num => .char
  -- (under a number there is nothing that leads to a prototype)
  | .prim _, .prim .num | .outside, .prim .num => .plain
  | .prim _, .prim .str | .outside, .prim .str => .key
  | _, _ => .unknown

/-- What iterating over a value gives. -/
inductive Iter where
  | elems
  | chars
  | plain
  | throws
  | unknown
  deriving DecidableEq, Repr

def iterOf : VSort → Iter
  | .arr => .elems
  | .prim .str => .chars
  | .outside => .plain
  -- (what makes an object iterable is a property under a symbol, which no instruction stores)
  | .undef | .prim _ | .fn | .cls _ | .inst _ | .obj => .throws

/-- Calling a method by its name, besides the program's own functions found as a property or a class's method. -/
inductive Invoke where
  /-- nothing else to find: the call throws -/
  | throws
  /-- a builtin that answers a primitive or undefined; its arguments have to be plain, so no code of the program runs -/
  | prim
  /-- `valueOf`: the object itself -/
  | self
  /-- a method of something from outside: plain arguments, something from outside back -/
  | plain
  | unknown
  deriving DecidableEq, Repr

/-- The methods every object has from `Object.prototype`. -/
def invokeObject (k : Key) : Invoke :=
  if k = "toString" ∨ k = "hasOwnProperty" ∨ k = "isPrototypeOf" ∨ k = "propertyIsEnumerable" then .prim
  else if k = "valueOf" then .self
  else if objectMembers.contains k then .unknown
  else .throws

def invokeOf (p : Program) (s : VSort) (k : Key) : Invoke :=
  match s with
  | .undef => .throws
  | .prim _ =>
    if primToPrim.contains k then .prim
    else if primMembers.contains k || objectMembers.contains k then .unknown
    else .throws
  | .inst c => if (p.method c k).isSome then .throws else invokeObject k
  | .obj => invokeObject k
  | .fn | .cls _ =>
    if k = "toString" then .prim
    else if functionMembers.contains k || objectMembers.contains k then .unknown
    else .throws
  -- (the lowering spells out the array's methods it knows and calls only the rest by name)
  | .arr => if arrayMembers.contains k || objectMembers.contains k || namesElement k then .unknown else .throws
  | .outside => if dataMethods.contains k then .plain else .unknown

/-- May `v instanceof e` come out as `truth`, `e` the value on its right? An instance made by another evaluation of a
class answers no, so an instance is sure to answer yes only for a class evaluated once. -/
def mayInst (p : Program) (v e : VSort) (truth : Bool) : Bool :=
  match e, v with
  | .cls c, .inst c' => if p.isSub c' c then truth || !p.once c else !truth
  | .cls _, _ => !truth
  | .fn, _ => !truth
  | .outside, _ => true
  | _, _ => false

/-- May `"k" in v` come out as `truth`, whatever the object's own properties are? -/
def mayHave (p : Program) (v : VSort) (k : Key) (truth : Bool) : Bool :=
  match v with
  | .undef | .prim _ => false
  | .inst c => if (p.method c k).isSome || objectMembers.contains k then truth else !truth
  | .obj => if objectMembers.contains k then truth else !truth
  | _ => true

/-- May `v` be what an array test says? Data from outside may be an array. -/
def mayArr (v : VSort) (truth : Bool) : Bool :=
  match v with
  | .arr => truth
  | .outside => true
  | _ => !truth

end Touchstone
