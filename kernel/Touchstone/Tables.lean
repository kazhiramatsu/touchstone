import Touchstone.Program
import Std.Data.String.ToNat
/-!
# What an operation on a value comes to

Tables over the sort of a value. They are total, so a case nobody thought of is a case somebody wrote `unknown` for:
a program that reaches one is refused (`May p unknown`), never passed over.
-/
namespace Touchstone

/-- What the tables need to know of a value. -/
inductive VSort where
  | undef
  | null
  | prim (k : PKind)
  | fn (f : FnId)
  | cls (c : ClassId)
  | inst (c : ClassId)
  /-- the prototype of a class's instances: `C.prototype` -/
  | proto (c : ClassId)
  | obj (sh : ShapeId)
  | arr (len : Nat) (sh : ShapeId := 0)
  /-- an array of numbers of the library's -/
  | nums
  | outside
  /-- an external value guaranteed only to satisfy declared type `tid` -/
  | typed (tid : TypeId)
  /-- one of the library's own things, which there is once for all of the program: a prototype, a constructor, a namespace, and
  what one of those has -/
  | shared
  deriving DecidableEq, Repr

namespace VSort

/-- What something from outside may give. -/
def foreign : VSort → Bool
  | .undef | .null | .prim _ | .outside => true
  | _ => false

def isProto : VSort → Bool
  | .proto _ => true
  | _ => false

def isObj : VSort → Bool
  | .obj _ => true
  | _ => false

/-- Is it one that may be given things under every name but some? -/
def keepsOthers : VSort → Bool
  | .obj _ | .inst _ | .typed _ => true
  | _ => false

def isArr : VSort → Bool
  | .arr _ _ => true
  | _ => false

/-- Is it an object or an array of the program's making? Of the names here one is its own: what is stored in it, or deleted from it,
would else not be found again. -/
def isLiteral : VSort → Bool
  | .obj _ | .arr _ _ => true
  | _ => false

/-- An object or an array that the program makes, an instance, a class or a function: none of the one kind is one of the other. -/
def isMade (s : VSort) : Bool := s.isLiteral || match s with | .inst _ | .cls _ | .fn _ => true | _ => false

/-- Of two things of these sorts, is it known by what made them whether they are one? (Two instances are not told apart.
Nor is what the program makes from what callers hand over: they may have got it from the program, and give it back within a thing of theirs.) -/
def toldApart (s t : VSort) : Bool := s.isLiteral && t.isMade || s.isMade && t.isLiteral

def isTyped : VSort → Bool
  | .typed _ => true
  | _ => false

def isOutside : VSort → Bool
  | .outside | .typed _ => true
  | _ => false

/-- Holds nothing the program made and runs none of its code. -/
def plain (s : VSort) : Bool := s.foreign || s = .nums || s = .shared

/-- An instance, a prototype, an object literal's object, a class or a function: properties by name. -/
def bag : VSort → Bool
  | .inst _ | .proto _ | .obj _ | .cls _ | .fn _ => true
  | _ => false

/-- Is all that stands under its own names told of it? Not of an object from outside, of the library's own, nor of an array of
numbers: these answer for themselves. -/
def told (s : VSort) : Bool := s.bag || s.isArr || s.isTyped

/-- No object: undefined, null or a primitive. (What comes from outside may be one, or be an object.) -/
def noThing : VSort → Bool
  | .undef | .null | .prim _ => true
  | _ => false

/-- May `super` be read there, and called, for another thing? What such an object has the rules know, and null has nothing.
(What the library does with a `this` that the program has made nobody says.) -/
def upper (s : VSort) : Bool := s = .null || s.bag

/-- May arithmetic on it give a bigint? (An object's `valueOf` may give one.) -/
def mayBig : VSort → Bool
  | .undef | .null | .prim .num | .prim .str | .prim .bool | .prim .sym | .nums => false
  | _ => true

/-- May `+` on it give a string? -/
def mayStr : VSort → Bool
  | .undef | .null | .prim .num | .prim .bool | .prim .big | .prim .sym => false
  | _ => true

end VSort

/-- The members every object has from `Object.prototype`. -/
def objectMembers : List Key :=
  ["constructor", "__defineGetter__", "__defineSetter__", "hasOwnProperty", "__lookupGetter__", "__lookupSetter__",
   "isPrototypeOf", "propertyIsEnumerable", "toString", "valueOf", "__proto__", "toLocaleString"]

/-- `[Symbol.toPrimitive]` and `[Symbol.toStringTag]` -/
def toPrimitive : Key := "\uE001toPrimitive"
def toStringTag : Key := "\uE001toStringTag"

/-- The members of a string besides those (Node 25). `\uE001iterator` stands for `[Symbol.iterator]`: the lowering refuses a
program with U+E001 in a text, so no name of a program's own is this one. -/
def stringMembers : List Key :=
  ["length", "anchor", "at", "big", "blink", "bold", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith",
   "fontcolor", "fontsize", "fixed", "includes", "indexOf", "isWellFormed", "italics", "lastIndexOf", "link",
   "localeCompare", "match", "matchAll", "normalize", "padEnd", "padStart", "repeat", "replace", "replaceAll", "search",
   "slice", "small", "split", "strike", "sub", "substr", "substring", "sup", "startsWith", "toWellFormed", "trim",
   "trimStart", "trimLeft", "trimEnd", "trimRight", "toLocaleLowerCase", "toLocaleUpperCase", "toLowerCase",
   "toUpperCase", "\uE001iterator"]
/-- Those of a primitive, by its kind. -/
def primMembers : PKind → List Key
  | .str => stringMembers
  | .num => ["toExponential", "toFixed", "toPrecision"]
  | .bool => []
  | .big => [toStringTag]
  | .sym => ["description", toPrimitive, toStringTag]

/-- The members of `Array.prototype` and of `Function.prototype` besides the objects' (Node 25). With the latter stands what
the library's classes have themselves. -/
def arrayMembers : List Key :=
  ["length", "at", "concat", "copyWithin", "fill", "find", "findIndex", "findLast", "findLastIndex", "lastIndexOf", "pop",
   "push", "reverse", "shift", "unshift", "slice", "sort", "splice", "includes", "indexOf", "join", "keys", "entries",
   "values", "forEach", "filter", "flat", "flatMap", "map", "every", "some", "reduce", "reduceRight", "toReversed",
   "toSorted", "toSpliced", "with", "\uE001iterator"]
def functionMembers : List Key :=
  ["length", "name", "arguments", "caller", "apply", "bind", "call", "prototype", "groupBy", "\uE001hasInstance"]

/-- What the library's functions have themselves that a program can hold as values: `String`, `Number`, `BigInt`, `Symbol`.
(A class of the library's has its own written out.) -/
def libraryStatics : List Key :=
  ["fromCharCode", "fromCodePoint", "raw", "isFinite", "isInteger", "isNaN", "isSafeInteger", "parseFloat", "parseInt",
   "asUintN", "asIntN", "for", "keyFor"]

/-- A primitive's methods that answer a primitive whatever they are given. (`search` asks what it is given for a method.) -/
def primToPrim : List Key :=
  ["toString", "toLocaleString", "at", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith", "includes",
   "indexOf", "isWellFormed", "lastIndexOf", "localeCompare", "normalize", "padEnd", "padStart", "repeat",
   "slice", "substr", "substring", "startsWith", "toWellFormed", "trim", "trimStart", "trimEnd", "toLowerCase",
   "toUpperCase", "toLocaleLowerCase", "toLocaleUpperCase", "toExponential", "toFixed", "toPrecision"]

/-- The methods of an array of numbers that give another one of its kind or itself, and those that give a number, a text or nothing.
(Those that take a function are not here, nor those that make a `Uint8Array` of Node's `Buffer`, nor what that has but the few that are used.) -/
def numsToNums : List Key :=
  ["subarray", "slice", "fill", "reverse", "copyWithin", "sort"]
def numsToPrim : List Key :=
  ["at", "indexOf", "lastIndexOf", "includes", "join", "toString", "toLocaleString", "set", "hasOwnProperty", "write"]
/-- May code from outside have put something under the name on an array of numbers? Not under one that the library has there.
(Of those only some are known here: where one is missing, more is said than is true.) -/
def numsGiven (k : Key) : Bool := !(k = "buffer" || k = "parent" || objectMembers.contains k || numsToNums.contains k || numsToPrim.contains k)

/-- Of these methods the kinds of what they give, and whether that may be undefined: `slice` gives a text, `indexOf` a number,
`"ab".at(5)` nothing. (What is not listed may give any.) -/
def givenKinds (k : Key) : List PKind × Bool :=
  if ["toString", "toLocaleString", "charAt", "concat", "normalize", "padEnd", "padStart", "repeat", "slice", "substr",
      "substring", "toWellFormed", "trim", "trimStart", "trimEnd", "toLowerCase", "toUpperCase", "toLocaleLowerCase",
      "toLocaleUpperCase", "toExponential", "toFixed", "toPrecision", "join"].contains k then ([.str], false)
  else if ["charCodeAt", "indexOf", "lastIndexOf", "localeCompare", "write"].contains k then ([.num], false)
  else if ["endsWith", "includes", "isWellFormed", "startsWith", "hasOwnProperty", "isPrototypeOf",
      "propertyIsEnumerable"].contains k then ([.bool], false)
  else if k = "codePointAt" then ([.num], true)
  else ([.num, .str, .bool, .big, .sym], true)

/-- May an array keep an element, or what was stored under a computed index, by the name? (`xs["0"]`, `xs[-1]`) -/
def namesElement (k : Key) : Bool :=
  match k.toList with
  | c :: _ => c.isDigit || c = '-' || ["NaN", "Infinity", "undefined", "null"].contains k
  | [] => false

/-- Is it an element that the name stands for? (`xs["0"]`, and not `xs["00"]`) -/
def isIndex (k : Key) : Bool := namesElement k && k.toList.all Char.isDigit && (k = "0" || k.toList.head? ≠ some '0')

/-- Is `k` a canonical array index strictly below `len`? -/
def isIndexBelow (k : Key) (len : Nat) : Bool :=
  isIndex k && match k.toNat? with | some n => n < len | none => false

/-- Is it the text of a number, for certain? (Not every one that has nothing but digits is: 1e21 has not.) An array of
numbers has one of its numbers there, or nothing, and keeps nothing else. -/
def isShort (k : Key) : Bool := isIndex k && k.length ≤ 15

/-- The two names that lead to a prototype. (A store into one of the library's would show in every object. It is one of the
library's own things, `shared`, and nothing is stored there.) -/
def leadsToPrototype (k : Key) : Bool := k = "prototype" || k = "__proto__"

/-- The names under which everything has one of the library's own things, or a function that gives one. -/
def sharedNames : List Key :=
  ["constructor", "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"]
def leadsToShared (k : Key) : Bool := sharedNames.contains k

/-- May a primitive of the kind have this text, when it has been made as the program ran? A number has a number's, and a text
may be any but `__proto__`, `prototype` and `constructor` (and four that no program has used for long): that no program makes
one of those and takes it for the name of a property is assumed, here and nowhere else. (Where it stands in the program it is
followed, or there is no rule for it.) And a truth value is one of two. -/
def maySpell (k : PKind) (t : Key) : Bool :=
  match k with
  | .num | .big | .sym => namesElement t
  | .str => !leadsToPrototype t && !leadsToShared t
  | .bool => t = "true" || t = "false"

def _root_.Touchstone.Prim.made (q : Prim) (k : PKind) : Bool := decide (q.kind = k) && maySpell k q.text

/-- Is it a private name of a class (`#m`)? The lowering writes it with U+E001 and the class's number before it. -/
def isPrivate (k : Key) : Bool := k.startsWith "\uE001" && k ≠ "\uE001iterator"

/-- `#x`, a name that only one class of the program has: what has none throws when it is asked for it, and none is ever deleted. (No other name
of the checker's own has a `#` in it but the one for all numbers.) -/
def isSharp (k : Key) : Bool := k.startsWith "\uE001" && k ≠ "\uE001#" && k.any (· = '#')

/-- May an array have something of its own there that the rules follow? Not where it has something from the library or is asked
for one of the language's symbols: the lowering writes out what the methods of an array do, and what goes through one, and
asks no array for its own. -/
def arrayKeeps (k : Key) : Bool := namesElement k || !(arrayMembers.contains k || objectMembers.contains k || isPrivate k)
/-- May the program give it something there? Under every name but its length and those that lead to what is the library's own.
(A read finds that. Whether a method, or what goes through the array, would ask for it is the lowering's affair: it looks for
functions under the names that those ask for, `named` in check.ts.) -/
def arrayTakes (k : Key) : Bool := !(k = "length" || k = "__proto__" || leadsToShared k)

/-- The names under which an object is asked for the primitive that it becomes. -/
def coercers : List Key := ["toString", "valueOf", toPrimitive]
/-- And an array: its own `toString`, or that of every array, which asks for `join`. -/
def arrayCoercers : List Key := "join" :: coercers

/-- Reading a property by its name. (Where there is a getter it gives what that gives as well.) -/
inductive Read where
  /-- the object's own property, or undefined -/
  | own
  /-- a class's method or getter on its prototype: never undefined unless deleted, shadowed, or relinked -/
  | member
  /-- the object's own property, which it has from its beginning on: never undefined, unless that has been stored. (A
  function's `prototype` is one) -/
  | born
  /-- the object's own property, or a function that every object has from the library, or undefined: behind an accessor of
  its own without a getter -/
  | library
  /-- the object's own property, or anything that a function or an array has from the library -/
  | static
  /-- an instance's `constructor`: its class, unless the object has a property of the name -/
  | made
  /-- a class's `prototype`, which nothing can store over -/
  | proto
  /-- a length that is always a number (never undefined) -/
  | num
  /-- an element of an array of numbers: a number, or undefined -/
  | size
  | absent
  /-- something from outside -/
  | plain
  /-- a property of an external typed object (governed by its contract plus any local writes) -/
  | typedRead
  | throws
  | unknown
  deriving DecidableEq, Repr

/-- What a function has besides what every function has: one of the library's of its own, and one that is async or a generator,
of which `new` makes nothing, a tag. -/
def ownStatics (p : Program) (f : FnId) : List Key :=
  match p.makes f with
  | .objects => []
  | .library => toStringTag :: libraryStatics
  | _ => [toStringTag]

def readOf (p : Program) (s : VSort) (k : Key) : Read :=
  match s with
  | .undef | .null => .throws
  | .prim q =>
    if k = "__proto__" then .unknown
    else if q = .str && k = "length" then .num
    -- (`"abc"["0"]` is a character)
    else if (primMembers q).contains k || objectMembers.contains k || q = .str && namesElement k then .plain
    else .absent
  | .inst c =>
    match p.member c k with
    | some (_, .method _) | some (_, .accessor (some _) _) => .member
    | some (_, .accessor none _) => .own
    | none =>
      if k = "constructor" then .made
      else if k = "__proto__" then .unknown
      else if objectMembers.contains k then .library
      else if (p.bornNames c).contains k then .born
      else .own
  -- (a prototype has what its class has for the instances, and has no field of theirs. What can be made another's prototype,
  -- this and an instance and an object, gives an answer under every name but `__proto__`, which nobody asks another for)
  | .proto c =>
    match p.member c k with
    | some (_, .method _) | some (_, .accessor (some _) _) => .member
    | some (_, .accessor none _) => .own
    | none =>
      if k = "constructor" then .made
      else if k = "__proto__" then .unknown
      else if objectMembers.contains k then .library
      else .own
  | .obj sh =>
    if k = "__proto__" then .unknown
    else if objectMembers.contains k then .library
    else if (p.shapeNames sh).contains k then .born
    else .own
  -- (what is stored under a name that hides something `storeOf` refuses, and of an array of numbers what is no number either)
  | .arr len sh =>
    if k = "length" then .num
    else if k = "__proto__" then .unknown
    else if arrayMembers.contains k || objectMembers.contains k then .static
    else if isIndexBelow k len || (p.shapeNames sh).contains k then .born
    else .own
  -- (what one above it has from its beginning on it finds there, unless that is deleted, or it is given another prototype)
  | .cls c =>
    if k = "prototype" then .proto
    else if leadsToPrototype k then .unknown
    else if functionMembers.contains k || objectMembers.contains k then .static
    else if (p.staticNames c).contains k then .born
    else if (p.chain c).any fun q => (p.staticNames q).contains k then .member
    else .own
  | .nums =>
    if k = "__proto__" then .unknown
    else if k = "prototype" then .absent
    else if ["length", "byteLength", "byteOffset", "BYTES_PER_ELEMENT"].contains k then .num
    else if isShort k then .size
    -- (which kind of array it is every one has: `Uint8Array`, `Buffer`)
    else if k = "buffer" || k = "\uE001of" then .born
    else if k = "parent" || k = "\uE001slice" then .own
    else .plain
  | .fn f =>
    if k = "prototype" then (match p.makes f with | .objects => .born | .nothing | .bound => .own | _ => .unknown)
    else if k = "__proto__" then .unknown
    else if functionMembers.contains k || objectMembers.contains k || (ownStatics p f).contains k then .static
    else if (p.givenNames f).contains k then .born
    else .own
  | .outside => if k = "__proto__" then .unknown else .plain
  | .typed _ => if k = "__proto__" then .unknown else .typedRead
  -- (nothing can be stored there, so its `prototype` may be told)
  | .shared => if k = "__proto__" then .unknown else .plain

/-- May the read give one of the library's own things? -/
def sharedAt (p : Program) (s : VSort) (k : Key) : Bool :=
  match readOf p s k with
  | .library | .static | .plain | .typedRead => s = .shared || leadsToShared k
  | _ => false

/-- Does a read of the name find what the prototypes above have been given, where the object has nothing of its own there?
(An instance's field that it is born with is its own.) -/
def inheritsAt (p : Program) (s : VSort) (k : Key) : Bool :=
  match readOf p s k with
  | .own | .member | .made | .library => true
  | _ => false

/-- Storing a property by its name. -/
inductive Store where
  | field
  /-- the class has an accessor there: its setter runs, or the object's own property is stored where there is one -/
  | accessor
  /-- an array's length: the value is turned into a number, and none is kept that a read could give back -/
  | length
  /-- an array of numbers, which keeps what is stored under a name that is no number's: a primitive has a rule, for that
  is what a read gives there anyway, and nobody can call it -/
  | flat
  /-- something from outside: code from there has the value from then on -/
  | out
  /-- an external typed object: escapes to outside AND records locally to catch self-corruption -/
  | typedStore
  | throws
  | unknown
  deriving DecidableEq, Repr

def storeOf (p : Program) (s : VSort) (k : Key) : Store :=
  match s with
  | .inst c => if k = "__proto__" then .unknown else if p.isAccessor c k then .accessor else .field
  | .obj _ => if k = "__proto__" then .unknown else .field
  | .arr _ _ => if arrayTakes k then .field else if k = "length" then .length else .unknown
  | .undef | .null | .prim _ => .throws
  -- (what comes from outside leads to a class of the library's again: what the program had stored there would be found in it)
  | .cls c => if leadsToPrototype k || p.fromOutside c || p.isLibrary c then .unknown else .field
  | .nums => if leadsToPrototype k then .unknown else if k = "parent" then .field else .flat
  -- (the name and the length of a function and of a class cannot be stored, but what is said to be there then is more than
  -- there is. An arrow function that has got a `prototype` could stand behind `instanceof`)
  | .fn f => if p.makes f = .library || k = "__proto__" || k = "prototype" && p.makes f ≠ .objects && p.makes f ≠ .bound then .unknown else .field
  -- (what others look into, a prototype of the library's, is one of its own things)
  | .outside => if k = "__proto__" then .unknown else .out
  | .typed _ => if k = "__proto__" then .unknown else .typedStore
  -- (it would show in every object, or in what the library does)
  | .shared => .unknown
  -- (what is stored there every instance of the class finds, and every one of a class below it. In what the library has put
  -- on one of its own it looks itself)
  | .proto c => if k = "__proto__" || p.isLibrary c then .unknown else if p.isAccessor c k then .accessor else .field

/-- May the object get a property of its own under the name? -/
def definesOn (p : Program) (s : VSort) (k : Key) : Bool :=
  match s with
  | .inst _ | .obj _ => k ≠ "__proto__"
  | .arr _ _ => arrayTakes k
  | .nums => k = "buffer" || k = "parent" || k = "\uE001slice" || k = "\uE001of"
  -- (what a class of the library's has the library reads as its own: `Error.prepareStackTrace`, `Promise.resolve`)
  | .cls c => !leadsToPrototype k && !p.isLibrary c
  | .proto c => k ≠ "__proto__" && !p.isLibrary c
  | .fn f => p.makes f ≠ .library && k ≠ "__proto__" && (k ≠ "prototype" || p.makes f = .objects || p.makes f = .bound)
  | _ => false

/-- May it get an accessor? An instance may, of its own beside those of its class (`Object.defineProperty`). -/
def accessorOn (p : Program) (s : VSort) (k : Key) : Bool :=
  match s with
  | .obj _ | .inst _ => k ≠ "__proto__"
  | .cls c => !leadsToPrototype k && !p.isLibrary c
  | .proto c => k ≠ "__proto__" && !p.isLibrary c
  -- (`f.call(o)` is written out as the call that it makes, which asks nobody what stands there)
  | .fn f => p.makes f ≠ .library && (!leadsToPrototype k || k = "prototype" && p.makes f = .bound) && !["call", "apply", "bind"].contains k
  | _ => false

/-- What `Object.setPrototypeOf(o, s)` comes to, by the sorts of both. -/
inductive Relink where
  /-- from then on the one finds in the other what it has not itself -/
  | links
  /-- it has been its prototype all the time, or neither is an object, and the call throws or does nothing -/
  | nothing
  | unknown
  deriving DecidableEq, Repr

/-- (The prototypes that the evaluations of one class statement make are not told apart, here and in what an instance's
`constructor` gives. An object may have been made without a prototype. An array as a prototype has no rule, nor has another one for
an array, a function or a class: what the library does with those is written out as if they had their own.) -/
def relinkOf (p : Program) (o s : VSort) : Relink :=
  match o, s with
  | .undef, _ | .null, _ | .prim _, _ | _, .undef | _, .prim _ => .nothing
  | .inst c, .proto q => if q = c then .nothing else .links
  | .proto c, .proto q => if p.parent c = some q then .nothing else if p.isLibrary c then .unknown else .links
  | .obj _, .proto _ => .links
  | .obj _, .null => .nothing
  | .inst _, .null | .inst _, .obj _ | .inst _, .inst _ => .links
  | .proto c, .null | .proto c, .obj _ | .proto c, .inst _ => if p.isLibrary c then .unknown else .links
  | .obj _, .obj _ | .obj _, .inst _ => .links
  -- (a function and a class of the program's answer under every name, or have no rule for it. What the library's have is not told)
  | .obj _, .cls c | .inst _, .cls c => if p.isLibrary c then .unknown else .links
  | .obj _, .fn f | .inst _, .fn f => if p.makes f = .library then .unknown else .links
  | .proto c, .cls d => if p.isLibrary c || p.isLibrary d then .unknown else .links
  | .proto c, .fn f => if p.isLibrary c || p.makes f = .library then .unknown else .links
  | _, _ => .unknown

/-- What comes of deleting the property `k` of something, or one of which nobody knows the name. -/
inductive Loss where
  /-- nothing more than that there may be none: an object's own property and what the program has put on a prototype may not
  have been there yet, and what is above is found in any case -/
  | nothing
  /-- a prototype loses what its class has declared, and who looks for it there finds what the class above has, or nothing -/
  | above (q : Option ClassId)
  /-- (or what all objects have from the library. And what the library has put on its own prototypes it looks for itself) -/
  | unknown
  deriving DecidableEq, Repr

def lossOf (p : Program) (s : VSort) (k : Option Key) : Loss :=
  match s with
  | .proto c =>
    if p.isLibrary c then .unknown
    else if !k.all (p.declares c ·) then .nothing
    else match p.parent c with
      | some q => .above (some q)
      | none => if k.all (objectMembers.contains ·) then .unknown else .above none
  -- (one of the library's prototypes loses a method then, and who looks for it there finds that of all objects, or nothing:
  -- every read says that there may be nothing. With these an object of the program's behaves otherwise afterwards: a date's
  -- `valueOf` gives the date, a promise is no longer waited for, and `__proto__` becomes a property like any other)
  | .shared => if k.all (["__proto__", "constructor", "valueOf", "then"].contains ·) then .unknown else .nothing
  | _ => .nothing

/-- `o[i]`, by the sorts of both. -/
inductive Index where
  /-- what an array has under the index, be it an element's or not (`-1`, `undefined`) -/
  | elem
  /-- the property the index spells -/
  | key
  /-- a character, or undefined -/
  | char
  /-- a number, or undefined -/
  | number
  /-- a primitive that an array of numbers keeps there, or one of its numbers, or undefined -/
  | flat
  | plain
  | throws
  deriving DecidableEq, Repr

/-- (An index that is a bigint spells a number, as one that is a number does. An object is asked for a text. There are no
symbols: the lowering refuses a program that makes one.) -/
def indexOf (o i : VSort) : Index :=
  match o, i with
  | .undef, _ | .null, _ => .throws
  | .arr _ _, .prim .num | .arr _ _, .prim .big | .arr _ _, .prim .sym | .arr _ _, .undef | .arr _ _, .null => .elem
  -- (under any other name than a number's it can have a property, as a function can under any)
  | .nums, .prim .num => .number
  | .nums, .prim .big | .nums, .prim .sym | .nums, .undef | .nums, .null => .flat
  | .prim .str, .prim .num => .char
  -- (no such name leads to a prototype, and nothing can be stored there)
  | .prim _, .prim .num | .prim _, .prim .big | .prim _, .prim .sym | .prim _, .prim .bool | .prim _, .undef | .prim _, .null => .plain
  | .outside, .prim .num | .outside, .prim .big | .outside, .prim .sym | .outside, .prim .bool | .outside, .undef | .outside, .null => .plain
  | _, _ => .key

/-- What iterating over a value gives, where that is the library's affair. -/
inductive Iter where
  | elems
  | chars
  | numbers
  | plain
  /-- an external typed iterable (e.g. `T[]`, `[T, U]`, or unknown external iterable) -/
  | typedIter
  /-- something that the library has there, be it another one of its own -/
  | library
  | throws
  deriving DecidableEq, Repr

def iterOf : VSort → Iter
  | .arr _ _ => .elems
  | .prim .str => .chars
  | .nums => .numbers
  | .outside => .plain
  | .typed _ => .typedIter
  | .shared => .library
  -- (what makes an object iterable is its method `[Symbol.iterator]`, and the lowering writes out what calls it)
  | .undef | .null | .prim _ | .fn _ | .cls _ | .inst _ | .proto _ | .obj _ => .throws

/-- Calling a method by its name, besides the program's own functions found as a property or a class's method. -/
inductive Invoke where
  /-- nothing else to find: the call throws -/
  | throws
  /-- a builtin that answers a primitive or undefined; its arguments have to be plain, so no code of the program runs -/
  | prim
  /-- `valueOf`: the object itself -/
  | self
  /-- an array of numbers; plain arguments -/
  | nums
  /-- one that gives something new from outside; plain arguments -/
  | plain
  /-- a method of something from outside, or one of the library's that has no rule of its own: code from outside is called -/
  | out
  /-- a method on an external typed object (escapes args, returns contract return type or comes) -/
  | typedCall
  | unknown
  deriving DecidableEq, Repr

/-- The methods every object has from `Object.prototype`. -/
def invokeObject (k : Key) : Invoke :=
  if k = "toString" ∨ k = "hasOwnProperty" ∨ k = "isPrototypeOf" ∨ k = "propertyIsEnumerable" then .prim
  else if k = "valueOf" then .self
  else if objectMembers.contains k then .out
  else .throws

/-- May it be a function, whose `constructor` makes code of a text? -/
def mayBeFunction : VSort → Bool
  | .fn _ | .cls _ | .outside | .typed _ => true
  | _ => false

/-- (What puts an accessor on something, or gives one, has no rule, nor has what makes code of a text. Else
`x.constructor(y)` makes something of `y`. A primitive's `valueOf` may be that of all objects, where the program has deleted
its own: it gives an object then.) -/
def invokeOf (p : Program) (s : VSort) (k : Key) : Invoke :=
  if s ≠ .undef && s ≠ .null && leadsToShared k && (k ≠ "constructor" || mayBeFunction s) then .unknown else
  match s with
  | .undef | .null => .throws
  | .prim q =>
    if !((primMembers q).contains k || objectMembers.contains k) then .throws
    else if primToPrim.contains k then .prim
    else if k = "valueOf" then .plain
    else .out
  | .inst c | .proto c => if (p.member c k).isSome then .throws else invokeObject k
  | .obj _ => invokeObject k
  | .fn f =>
    if k = "toString" then .prim
    else if k = "valueOf" then .self
    else if functionMembers.contains k || objectMembers.contains k || (ownStatics p f).contains k then .out
    else .throws
  | .cls _ =>
    if k = "toString" then .prim
    else if k = "valueOf" then .self
    else if functionMembers.contains k || objectMembers.contains k then .out
    else .throws
  -- (the lowering spells out the array's methods it knows and calls only the rest by name)
  | .arr _ _ => if arrayMembers.contains k || objectMembers.contains k || namesElement k then .out else .throws
  | .nums =>
    if k = "valueOf" then .self
    else if numsToNums.contains k then .nums
    else if numsToPrim.contains k then .prim
    else if ["keys", "values", "entries", "\uE001iterator", "toJSON", "toReversed", "toSorted", "with"].contains k then .plain
    else .out
  | .outside => .out
  | .typed _ => .typedCall
  -- (which of them it is nobody knows, and one has `defineProperty`. These change nothing, whatever has them. The prototypes
  -- of the iterators have `next`, `return` and `throw`, and are none themselves: what is given to those goes nowhere)
  | .shared =>
    if invokeObject k = .prim then .prim
    else if ["toJSON", "\uE001iterator", "next", "return", "throw"].contains k then .plain
    else .unknown

/-- Is it a function of the library's that nobody knows more of? (Some of its classes can be called as well: `Error("x")`.) -/
def callsLibrary (p : Program) : VSort → Bool
  | .outside | .shared | .typed _ => true
  | .cls c => p.fromOutside c
  | _ => false

/-! ## Type-contract operations for external `typed` values and structural subtyping -/

/-- One non-`any` inhabitant produced by a declared type contract. -/
inductive Inhabit where
  | undef
  | null
  | prim (k : PKind)
  | const (q : Prim)
  | typed (tid : TypeId)
  deriving DecidableEq, Repr

/-- The inhabitants of a type contract: `(hasAny, inhabitants)`. -/
def inhabitFrom (p : Program) : Nat → TypeId → Bool × List Inhabit
  | 0, _ => (true, [])
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .any => (true, [])
    | .never => (false, [])
    | .undef => (false, [.undef])
    | .null => (false, [.null])
    | .prim k => (false, [.prim k])
    | .like _ => (false, [.prim .num])
    | .lit q => (false, if q.kind = .sym then [.prim .sym] else [.const q])
    | .union ts =>
        ts.foldl (fun (a, vs) t => let (a', vs') := inhabitFrom p fuel t; (a || a', vs ++ vs')) (false, [])
    | .object | .cls _ _ | .arr _ | .tuple _ _ | .obj _ _ | .fn _ _ _ _ _ | .made _ | .ctor _ | .inter _ =>
        (false, [.typed tid])

def inhabitOf (p : Program) (tid : TypeId) : Bool × List Inhabit := inhabitFrom p (p.types.size + 1) tid

/-- What reading property `k` of an external `typed tid` returns according to contract `tid`. -/
inductive PropRead where
  | known (opt : Bool) (tid : TypeId)
  | num
  | size
  | absent
  | any
  deriving DecidableEq, Repr

def propReadFrom (p : Program) : Nat → TypeId → Key → PropRead
  | 0, _, _ => .any
  | fuel + 1, tid, k =>
    match p.tyOf tid with
    | .arr elem => if k = "length" then .num else if namesElement k then .known true elem else .any
    | .tuple elems rest =>
      if k = "length" then .num
      else if isIndex k then
        match String.toNat? k with
        | some i =>
          match elems[i]? with
          | some t => .known false t
          | none => match rest with | some r => .known true r | none => .absent
        | none => .absent
      else if namesElement k then .absent
      else .any
    | .obj props idx =>
      match props.lookup k with
      | some (opt, pt) => .known opt pt
      | none => match idx with | some it => .known true it | none => .any
    | .cls _ (some sh) => propReadFrom p fuel sh k
    | .inter ts =>
      (ts.findSome? fun t => match propReadFrom p fuel t k with | .any => none | r => some r).getD .any
    | _ => .any

def propRead (p : Program) (tid : TypeId) (k : Key) : PropRead := propReadFrom p (p.types.size + 1) tid k

def declaredFrom (p : Program) : Nat → TypeId → List Key
  | 0, _ => []
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .obj props _ => props.map (·.1)
    | .cls _ (some sh) => declaredFrom p fuel sh
    | .inter ts => ts.flatMap (declaredFrom p fuel)
    | _ => []

/-- The names that the type tells of one by one. -/
def declared (p : Program) (tid : TypeId) : List Key :=
  (declaredFrom p (p.types.size + 1) tid).filter fun k => readOf p (.typed tid) k == .typedRead

def indexFrom (p : Program) : Nat → TypeId → Option TypeId
  | 0, _ => none
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .obj _ idx => idx
    | .cls _ (some sh) => indexFrom p fuel sh
    | .inter ts => ts.findSome? (indexFrom p fuel)
    | _ => none

/-- What it says of every other name, if it says something. -/
def indexed (p : Program) (tid : TypeId) : Option TypeId := indexFrom p (p.types.size + 1) tid

/-- What each signature of such a function gives, and the places to which goes what it is handed. `none` is one of which nobody knows. -/
def signaturesFrom (p : Program) : Nat → TypeId → List (Option (TypeId × List PlaceId))
  | 0, _ => [none]
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .fn _ _ _ ret to => [some (ret, to)]
    | .inter ts => ts.flatMap (signaturesFrom p fuel)
    -- (where it is undefined or null there is nothing to call, and nothing comes of it)
    | .union ts => match ts.filter fun t => p.tyOf t ≠ .undef && p.tyOf t ≠ .null with
      | [t] => signaturesFrom p fuel t
      | _ => [none]
    | _ => []

def signatures (p : Program) (tid : TypeId) : List (Option (TypeId × List PlaceId)) := signaturesFrom p (p.types.size + 1) tid

/-- What all of them say, where that is one thing: which of them a call is by is not known here. -/
def theSame [BEq α] : List (Option α) → Option α
  | some a :: more => if more.all (· == some a) then some a else none
  | _ => none

def callRet (p : Program) (tid : TypeId) : Option TypeId := theSame ((signatures p tid).map (·.map (·.1)))

/-- The places to which what a function of this type is handed goes. (One that has two such types may do with it what either says: that
is any code from outside.) -/
def callTo (p : Program) : VSort → List PlaceId
  | .typed tid => (theSame ((signatures p tid).map (·.map (·.2)))).getD []
  | _ => []

/-- The one of these that comes at `i`, or the last: `this` comes first, and then the arguments. -/
def takesAt (p : Program) (to : List PlaceId) (i : Nat) : PlaceId := to[i]?.getD (to.getLast?.getD p.out)

/-- Whether it is a place of one function's, whose type says what may come there. (To somebody of whom nothing is known goes only what they
have not got in any case.) -/
def asks (p : Program) (q : PlaceId) : Bool := q != p.out && q != p.given

/-- Where it goes what is stored in such a thing from outside. -/
def takenBy (p : Program) (s : VSort) : PlaceId := if s.isTyped then p.given else p.out

def methodRet (p : Program) (tid : TypeId) (k : Key) : Option TypeId :=
  match propRead p tid k with
  | .known _ mt => callRet p mt
  | _ => none

def methodTo (p : Program) (tid : TypeId) (k : Key) : List PlaceId :=
  match propRead p tid k with
  | .known _ mt => if (callRet p mt).isSome then callTo p (.typed mt) else []
  | _ => []

/-- What its own iterator gives one by one, by what the type says of `[Symbol.iterator]().next()`. (The last answer, the one that is
`done: true` by its type, gives nothing more.) -/
def stepsOf (p : Program) (tid : TypeId) : Option (List TypeId) := do
  let it ← methodRet p tid "\uE001iterator"
  let r ← methodRet p it "next"
  let (false, hs) := inhabitOf p r | none
  hs.foldlM (init := []) fun acc h =>
    match h with
    | .typed t =>
      match propRead p t "done" with
      | .known false d => if p.tyOf d = .lit ⟨.bool, "true"⟩ then some acc else valueOf acc t
      | _ => valueOf acc t
    | _ => none
where
  valueOf (acc : List TypeId) (t : TypeId) : Option (List TypeId) :=
    match propRead p t "value" with
    | .known false v => some (acc ++ [v])
    | _ => none

def iterElemFrom (p : Program) : Nat → TypeId → Option (List TypeId)
  | 0, _ => none
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .arr elem => some [elem]
    | .tuple elems rest => some (elems ++ rest.toList)
    | .obj _ _ => stepsOf p tid
    | .inter ts => ts.findSome? (iterElemFrom p fuel)
    | _ => none

def iterElem (p : Program) (tid : TypeId) : Option (List TypeId) := iterElemFrom p (p.types.size + 1) tid

def anyReadFrom (p : Program) : Nat → TypeId → PKind → Option (List TypeId)
  | 0, _, _ => none
  | fuel + 1, tid, w =>
    match p.tyOf tid with
    | .arr elem => if w = .num ∨ w = .big ∨ w = .sym then some [elem] else none
    | .tuple elems rest => if w = .num ∨ w = .big ∨ w = .sym then some (elems ++ rest.toList) else none
    | .obj props (some idx) => some (idx :: props.map (·.2.2))
    | .cls _ (some sh) => anyReadFrom p fuel sh w
    -- (what the first of them says of a name is what reading there gives: `propRead`)
    | .inter (t :: _) => anyReadFrom p fuel t w
    | _ => none

def anyRead (p : Program) (tid : TypeId) (w : PKind) : Option (List TypeId) := anyReadFrom p (p.types.size + 1) tid w

/-- Every declared property/element type reachable by `propRead` on `tid`. -/
def allPropTysFrom (p : Program) : Nat → TypeId → List TypeId
  | 0, _ => []
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .arr elem => [elem]
    | .tuple elems rest => elems ++ rest.toList
    | .obj props idx => props.map (·.2.2) ++ idx.toList
    | .cls _ (some sh) => allPropTysFrom p fuel sh
    | .inter ts => ts.flatMap (allPropTysFrom p fuel)
    | _ => []

def allPropTys (p : Program) (tid : TypeId) : List TypeId := allPropTysFrom p (p.types.size + 1) tid

def acceptsUndefFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .any | .undef => true
    | .union ts => ts.any (acceptsUndefFrom p fuel)
    | .inter ts => ts.all (acceptsUndefFrom p fuel)
    | _ => false

def acceptsUndef (p : Program) (tid : TypeId) : Bool := acceptsUndefFrom p (p.types.size + 1) tid

/-- Is every number one of the type? -/
def takesNumFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .any | .prim .num => true
    | .union ts => ts.any (takesNumFrom p fuel)
    | .inter ts => ts.all (takesNumFrom p fuel)
    | _ => false

def takesNum (p : Program) (tid : TypeId) : Bool := takesNumFrom p (p.types.size + 1) tid

/-- Does it say nothing of what may stand under the other names? (Of `Record<string, unknown>` every object is one.) -/
def saysNothing (p : Program) : Option TypeId → Bool
  | none => true
  | some i => match p.tyOf i with | .any => true | _ => false

/-- Is it asked of a property only that it may be there, whatever it is? (`{ name?: unknown }`: everything that has properties has that.) -/
def asksNothing (p : Program) (opt : Bool) (t : TypeId) : Bool := opt && match p.tyOf t with | .any => true | _ => false

/-- Is the declared type `a` below `b` (`a <: b`), as far as the two themselves say, where `sub` says it of the types that they
name? By their structure, with contravariant parameters and covariant results. -/
def belowStep (p : Program) (sub : TypeId → TypeId → Bool) (a b : TypeId) : Bool :=
  match p.tyOf a, p.tyOf b with
  | _, .any => true
  | .never, _ => true
  | .union ts, _ => ts.all (sub · b)
  | _, .inter ts => ts.all (sub a ·)
  | _, .union ts => ts.any (sub a ·)
  | .inter ts, _ => ts.any (sub · b)
  | .undef, .undef | .null, .null => true
  | .prim k1, .prim k2 => k1 == k2
  | .lit q, .prim k => q.kind == k
  | .like _, .prim k => k == .num
  | .lit q1, .lit q2 => q1 == q2 && q1.kind != .sym
  | .made m1, .made m2 => m1 = m2
  | .object, .object | .cls _ _, .object | .arr _, .object | .tuple _ _, .object | .obj _ _, .object | .fn _ _ _ _ _, .object => true
  | .cls cs1 _, .cls cs2 _ => cs1.all fun c => cs2.any (p.isSub c)
  | .cls _ (some sh), .obj _ _ => sub sh b
  | .arr e1, .arr e2 => sub e1 e2
  | .tuple es1 r1, .arr e2 => es1.all (sub · e2) && r1.all (sub · e2)
  | .tuple es1 r1, .tuple es2 r2 =>
      decide (es2.length ≤ es1.length) &&
      (es2.zipIdx.all fun (t2, i) => match es1[i]? with | some t1 => sub t1 t2 | none => false) &&
      match r2 with
      | some r2' => (es1.drop es2.length).all (sub · r2') && r1.all (sub · r2')
      | none => decide (es1.length = es2.length) && r1.isNone
  | .obj ps1 idx1, .obj ps2 idx2 =>
      (ps2.all fun (k, opt2, t2) =>
        match ps1.lookup k with
        | some (opt1, t1) => (!opt1 || opt2) && sub t1 t2
        | none => asksNothing p opt2 t2 || match idx1 with | some i1 => opt2 && sub i1 t2 | none => false) &&
      (saysNothing p idx2 || match idx1, idx2 with
          | some i1, some i2 => sub i1 i2 && ps1.all fun (_, _, t1) => sub t1 i2
          | _, _ => false)
  -- (of what an array has besides its elements nothing is said here but its length, and of the others nothing)
  | .arr _, .obj ps idx | .tuple _ _, .obj ps idx => saysNothing p idx && ps.all fun (k, opt, t) => (k = "length" && takesNum p t) || asksNothing p opt t
  | .object, .obj ps idx | .cls _ none, .obj ps idx | .fn _ _ _ _ _, .obj ps idx =>
      saysNothing p idx && ps.all fun (_, opt, t) => asksNothing p opt t
  | .fn th1 ps1 r1 ret1 _, .fn th2 ps2 r2 ret2 _ =>
      sub th2 th1 && sub ret1 ret2 &&
      (ps1.zipIdx.all fun (t1, i) =>
        match ps2[i]? with
        | some t2 => sub t2 t1
        | none => match r2 with | some r2' => sub r2' t1 | none => acceptsUndef p t1) &&
      match r1 with
      | none => true
      | some r1' => (ps2.drop ps1.length).all (sub · r1') &&
          match r2 with | none => true | some r2' => sub r2' r1'
  | _, _ => false

/-- Is `a` below `b`? It is where nothing speaks against it: they are related by a relation in which every pair holds by the two
themselves, if those that they name are taken from it. (Types name each other in circles.) -/
def Program.Below (p : Program) (a b : TypeId) : Prop :=
  ∃ R : TypeId → TypeId → Bool, R a b = true ∧ ∀ x y, R x y = true → x = y ∨ belowStep p R x y = true

def typedIsSubFrom (p : Program) : Nat → TypeId → ClassId → Bool
  | 0, _, _ => false
  | fuel + 1, tid, c =>
    match p.tyOf tid with
    | .cls cs _ => !cs.isEmpty && cs.all (p.isSub · c)
    | .inter ts => ts.any (typedIsSubFrom p fuel · c)
    | .union ts => !ts.isEmpty && ts.all (typedIsSubFrom p fuel · c)
    | _ => false

def typedIsSub (p : Program) (tid : TypeId) (c : ClassId) : Bool := typedIsSubFrom p (p.types.size + 1) tid c

def typedDisjointFrom (p : Program) : Nat → TypeId → ClassId → Bool
  | 0, _, _ => false
  | fuel + 1, tid, c =>
    match p.tyOf tid with
    | .cls cs _ => !cs.isEmpty && cs.all fun d => !p.isSub d c && !p.isSub c d
    | .arr _ | .tuple _ _ | .fn _ _ _ _ _ => true
    | .inter ts => ts.any (typedDisjointFrom p fuel · c)
    | .union ts => !ts.isEmpty && ts.all (typedDisjointFrom p fuel · c)
    | _ => false

def typedDisjoint (p : Program) (tid : TypeId) (c : ClassId) : Bool := typedDisjointFrom p (p.types.size + 1) tid c

def isArrTyFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .arr _ | .tuple _ _ => true
    | .inter ts => ts.any (isArrTyFrom p fuel)
    | .union ts => !ts.isEmpty && ts.all (isArrTyFrom p fuel)
    | _ => false

/-- No program has this name. An object under a type that tells of it is no array: what is handed over as anything is told apart so. -/
def noList : Key := "\uE001nolist"

def isNotArrTyFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .fn _ _ _ _ _ | .cls _ _ => true
    | .obj ps _ => ps.any fun (k, _, _) => k = noList
    | .inter ts => ts.any (isNotArrTyFrom p fuel)
    | .union ts => !ts.isEmpty && ts.all (isNotArrTyFrom p fuel)
    | _ => false

def isFnTyFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .fn _ _ _ _ _ => true
    | .inter ts => ts.any (isFnTyFrom p fuel)
    | .union ts => !ts.isEmpty && ts.all (isFnTyFrom p fuel)
    | _ => false

def isNonFnObjTyFrom (p : Program) : Nat → TypeId → Bool
  | 0, _ => false
  | fuel + 1, tid =>
    match p.tyOf tid with
    | .arr _ | .tuple _ _ | .cls _ _ => true
    -- (whatever can be called has a `call`)
    | .obj ps _ => ps.any fun (k, _, t) => k = "call" && (match p.tyOf t with | .never => true | _ => false)
    | .inter ts => ts.any (isNonFnObjTyFrom p fuel)
    | .union ts => !ts.isEmpty && ts.all (isNonFnObjTyFrom p fuel)
    | _ => false

/-- May `v instanceof e` come out as `truth`, `e` the value on its right? An instance made by another evaluation of a
class answers no, so an instance is sure to answer yes only for a class evaluated once. A function of the library's may be
a constructor of things from outside (`String`); one of the program's has made none. What stands under a function's
`prototype` when it is asked nobody follows, and where there can be nothing the question throws. -/
def mayInst (p : Program) (v e : VSort) (truth : Bool) : Bool :=
  match e, v with
  | .cls c, .inst c' => if p.isSub c' c then truth || !p.once c else !truth
  -- (a prototype is one of those above it: `Sub.prototype instanceof Base`, not `Base.prototype instanceof Base`)
  | .cls c, .proto c' => if p.isSub c' c && c' != c then truth || !p.once c else !truth
  | .cls c, .outside | .cls c, .shared => !truth || p.fromOutside c
  | .cls c, .typed tid =>
      if typedIsSub p tid c then truth || !p.once c
      else if typedDisjoint p tid c then !truth || p.fromOutside c
      else true
  | .fn _, .outside | .fn _, .shared | .fn _, .typed _ => true
  | .fn f, _ => !truth || !v.noThing && p.makes f ≠ .nothing && p.makes f ≠ .library
  | .cls _, _ => !truth
  | .outside, _ | .shared, _ | .typed _, _ => true
  | _, _ => false

/-- May `instanceof` say this of a thing that finds `w`, which the program has made its prototype, or that of what is its prototype? It says yes
where `w` is the prototype of the class, or finds that one from its beginning on. (Whether it still says yes of what was an instance, and what
stands under a function's `prototype`, nobody follows.) -/
def mayFindInst (p : Program) (w e : VSort) (truth : Bool) : Bool :=
  !truth || match e, w with
  | .cls c, .inst c' | .cls c, .proto c' => p.isSub c' c
  | .cls _, .obj _ | .cls _, .null => false
  | _, _ => true

/-- Is it one of these classes itself? -/
def VSort.isOneOf (cs : List ClassId) : VSort → Bool
  | .cls c => cs.contains c
  | _ => false

def isMade (p : Program) (v : VSort) : Made → Bool
  | .outside => v = .outside || v = .shared || v.isTyped
  | .typed => v.isTyped
  | .shared => v = .shared
  | .literal => v.isObj
  | .function => match v with | .fn _ => true | _ => false
  | .numbers => v = .nums
  | .prototype => match v with | .proto _ => true | _ => false
  | .theirs => match v with | .proto c => p.isLibrary c | _ => false
  | .library => match v with | .fn f => p.makes f = .library | .cls c => p.isLibrary c | _ => false
  | .maker => match v with | .fn f => p.makes f = .objects | .cls c => !p.isLibrary c | _ => false
  | .bound => match v with | .fn f => p.makes f = .bound | _ => false
  | .unsaid k => match v with
    | .typed tid => match propRead p tid k with | .any => true | _ => false
    | _ => false
  -- (which is asked of two types: `MadeSo`)
  | .isa _ => false
  | .born k => match v with | .obj _ | .arr _ _ | .inst _ | .cls _ | .fn _ => readOf p v k = .born | _ => false
  | .body f => v = .fn f

/-- Is it so (`b`), or is it not, that this has been made so? -/
def Program.MadeSo (p : Program) (v : VSort) (m : Made) (b : Bool) : Prop :=
  match m, v with
  | .isa t, .typed tid => p.Below tid t ↔ b = true
  | _, _ => isMade p v m = b

/-- May `"k" in v` come out as `truth`, whatever the object's own properties are? (What an object is born with it has, unless it is
deleted: `assumeHasDeleted`.) -/
def mayHave (p : Program) (v : VSort) (k : Key) (truth : Bool) : Bool :=
  match v with
  | .undef | .null | .prim _ => false
  -- (an instance has no private method yet while the classes above its own make it, nor a private name of another evaluation's)
  | .inst c => if (p.member c k).isSome || objectMembers.contains k then truth || isPrivate k else !truth && (isPrivate k || readOf p v k != .born)
  -- (one that `Object.create(null)` has made has nothing)
  | .obj _ => objectMembers.contains k || (!truth && readOf p v k != .born)
  | .arr _ _ => arrayMembers.contains k || objectMembers.contains k || (!truth && readOf p v k != .born)
  -- (`{ k?: never }`: there is none, but for what every object has. And what gives something other than undefined is there)
  | .typed tid =>
    if truth then objectMembers.contains k || (match propRead p tid k with | .known true t => (match p.tyOf t with | .never => false | _ => true) | _ => true)
    else namesElement k || isPrivate k || (match propRead p tid k with | .known false t => acceptsUndef p t | _ => true)
  | _ => true

/-- May `v` be what an array test says? Data from outside may be an array. -/
def mayArr (p : Program) (v : VSort) (truth : Bool) : Bool :=
  match v with
  | .arr _ _ => truth
  | .typed tid =>
      if isArrTyFrom p (p.types.size + 1) tid then truth
      else if isNotArrTyFrom p (p.types.size + 1) tid then !truth
      else true
  | .outside | .shared => true
  | _ => !truth

/-- May `typeof v === t` come out as `truth`? -/
def mayTypeof (p : Program) (v : VSort) (t : String) (truth : Bool) : Bool :=
  match v with
  | .undef => decide (t = "undefined") == truth
  | .null => decide (t = "object") == truth
  | .prim .num => decide (t = "number") == truth
  | .prim .str => decide (t = "string") == truth
  | .prim .bool => decide (t = "boolean") == truth
  | .prim .big => decide (t = "bigint") == truth
  | .prim .sym => decide (t = "symbol") == truth
  | .fn _ | .cls _ => decide (t = "function") == truth
  | .inst _ | .proto _ | .obj _ | .arr _ _ | .nums => decide (t = "object") == truth
  | .typed tid =>
      if isFnTyFrom p (p.types.size + 1) tid then decide (t = "function") == truth
      else if isNonFnObjTyFrom p (p.types.size + 1) tid then decide (t = "object") == truth
      else !truth || t = "object" || t = "function"
  -- (a primitive that came in is one like any other)
  | .outside | .shared => !truth || t = "object" || t = "function"

end Touchstone
