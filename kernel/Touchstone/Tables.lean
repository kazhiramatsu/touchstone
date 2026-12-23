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
  | fn (f : FnId)
  | cls (c : ClassId)
  | inst (c : ClassId)
  /-- the prototype of a class's instances: `C.prototype` -/
  | proto (c : ClassId)
  | obj
  | arr
  /-- an array of numbers of the library's -/
  | nums
  | outside
  /-- one of the library's own things, which there is once for all of the program: a prototype, a constructor, a namespace, and
  what one of those has -/
  | shared
  deriving DecidableEq, Repr

namespace VSort

/-- What something from outside may give. -/
def foreign : VSort → Bool
  | .undef | .prim _ | .outside => true
  | _ => false

def isProto : VSort → Bool
  | .proto _ => true
  | _ => false

/-- Holds nothing the program made and runs none of its code. -/
def plain (s : VSort) : Bool := s.foreign || s = .nums || s = .shared

/-- An instance, a prototype, an object literal's object, a class or a function: properties by name. -/
def bag : VSort → Bool
  | .inst _ | .proto _ | .obj | .cls _ | .fn _ => true
  | _ => false

/-- No object: undefined, null or a primitive. (What comes from outside may be one, or be an object.) -/
def noThing : VSort → Bool
  | .undef | .prim _ => true
  | _ => false

/-- May `super` be read there, and called, for another thing? What such an object has the rules know, and null has nothing.
(What the library does with a `this` that the program has made nobody says.) -/
def upper (s : VSort) : Bool := s = .undef || s.bag

/-- May arithmetic on it give a bigint? (An object's `valueOf` may give one.) -/
def mayBig : VSort → Bool
  | .undef | .prim .num | .prim .str | .prim .bool | .nums => false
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
  | .other => ["description", toPrimitive, toStringTag]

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

/-- The methods of an array of numbers that give another one or itself, and those that give a number, a text or nothing.
(Those that take a function are not here, nor those of Node's `Buffer` but the few that are used.) -/
def numsToNums : List Key :=
  ["subarray", "slice", "fill", "reverse", "copyWithin", "toReversed", "with", "sort", "toSorted"]
def numsToPrim : List Key :=
  ["at", "indexOf", "lastIndexOf", "includes", "join", "toString", "toLocaleString", "set", "hasOwnProperty", "write"]
/-- May code from outside have put something under the name on an array of numbers? Not under one that the library has there.
(Of those only some are known here: where one is missing, more is said than is true.) -/
def numsGiven (k : Key) : Bool := !(k = "buffer" || objectMembers.contains k || numsToNums.contains k || numsToPrim.contains k)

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
  else ([.num, .str, .bool, .other], true)

/-- May an array keep an element, or what was stored under a computed index, by the name? (`xs["0"]`, `xs[-1]`) -/
def namesElement (k : Key) : Bool :=
  match k.toList with
  | c :: _ => c.isDigit || c = '-' || ["NaN", "Infinity", "undefined", "null"].contains k
  | [] => false

/-- Is it an element that the name stands for? (`xs["0"]`, and not `xs["00"]`) -/
def isIndex (k : Key) : Bool := namesElement k && k.toList.all Char.isDigit && (k = "0" || k.toList.head? ≠ some '0')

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
followed, or there is no rule for it.) -/
def maySpell (k : PKind) (t : Key) : Bool :=
  match k with
  | .num | .other => namesElement t
  | .str => !leadsToPrototype t && !leadsToShared t
  | .bool => true

def _root_.Touchstone.Prim.made (q : Prim) (k : PKind) : Bool := decide (q.kind = k) && maySpell k q.text

/-- Is it a private name of a class (`#m`)? The lowering writes it with U+E001 and the class's number before it. -/
def isPrivate (k : Key) : Bool := k.startsWith "\uE001" && k ≠ "\uE001iterator"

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
  /-- the object's own property, or its class's method, or undefined -/
  | own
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
  /-- a length, or an element of an array of numbers: a number, or undefined -/
  | size
  | absent
  /-- something from outside -/
  | plain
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
  | .undef => .throws
  | .prim q =>
    if k = "__proto__" then .unknown
    else if q = .str && k = "length" then .size
    -- (`"abc"["0"]` is a character)
    else if (primMembers q).contains k || objectMembers.contains k || q = .str && namesElement k then .plain
    else .absent
  | .inst c =>
    if (p.member c k).isSome then .own
    else if k = "constructor" then .made
    else if k = "__proto__" then .unknown
    else if objectMembers.contains k then .library
    else if (p.bornNames c).contains k then .born
    else .own
  -- (a prototype has what its class has for the instances, and has no field of theirs. What can be made another's prototype,
  -- this and an instance and an object, gives an answer under every name but `__proto__`, which nobody asks another for)
  | .proto c =>
    if (p.member c k).isSome then .own
    else if k = "constructor" then .made
    else if k = "__proto__" then .unknown
    else if objectMembers.contains k then .library
    else .own
  | .obj => if k = "__proto__" then .unknown else if objectMembers.contains k then .library else .own
  -- (what is stored under a name that hides something `storeOf` refuses, and of an array of numbers what is no number either)
  | .arr =>
    if k = "length" then .size
    else if k = "__proto__" then .unknown
    else if arrayMembers.contains k || objectMembers.contains k then .static
    else .own
  | .cls _ =>
    if k = "prototype" then .proto
    else if leadsToPrototype k then .unknown
    else if functionMembers.contains k || objectMembers.contains k then .static
    else .own
  | .nums =>
    if k = "__proto__" then .unknown
    else if k = "prototype" then .absent
    else if isShort k || ["length", "byteLength", "byteOffset", "BYTES_PER_ELEMENT"].contains k then .size
    else .plain
  | .fn f =>
    if k = "prototype" then (match p.makes f with | .objects => .born | .nothing => .own | _ => .unknown)
    else if k = "__proto__" then .unknown
    else if functionMembers.contains k || objectMembers.contains k || (ownStatics p f).contains k then .static
    else .own
  | .outside => if k = "__proto__" then .unknown else .plain
  -- (nothing can be stored there, so its `prototype` may be told)
  | .shared => if k = "__proto__" then .unknown else .plain

/-- May the read give one of the library's own things? -/
def sharedAt (p : Program) (s : VSort) (k : Key) : Bool :=
  match readOf p s k with
  | .library | .static | .plain => s = .shared || leadsToShared k
  | _ => false

/-- Does a read of the name find what the prototypes above have been given, where the object has nothing of its own there?
(An instance's field that it is born with is its own.) -/
def inheritsAt (p : Program) (s : VSort) (k : Key) : Bool :=
  match readOf p s k with
  | .own | .made | .library => true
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
  | throws
  | unknown
  deriving DecidableEq, Repr

def storeOf (p : Program) (s : VSort) (k : Key) : Store :=
  match s with
  | .inst c => if k = "__proto__" then .unknown else if p.isAccessor c k then .accessor else .field
  | .obj => if k = "__proto__" then .unknown else .field
  | .arr => if arrayTakes k then .field else if k = "length" then .length else .unknown
  | .undef | .prim _ => .throws
  -- (what comes from outside leads to a class of the library's again: what the program had stored there would be found in it)
  | .cls c => if leadsToPrototype k || p.fromOutside c || p.isLibrary c then .unknown else .field
  | .nums => if leadsToPrototype k then .unknown else .flat
  -- (the name and the length of a function and of a class cannot be stored, but what is said to be there then is more than
  -- there is. An arrow function that has got a `prototype` could stand behind `instanceof`)
  | .fn f => if p.makes f = .library || k = "__proto__" || k = "prototype" && p.makes f ≠ .objects then .unknown else .field
  -- (what others look into, a prototype of the library's, is one of its own things)
  | .outside => if k = "__proto__" then .unknown else .out
  -- (it would show in every object, or in what the library does)
  | .shared => .unknown
  -- (what is stored there every instance of the class finds, and every one of a class below it. In what the library has put
  -- on one of its own it looks itself)
  | .proto c => if k = "__proto__" || p.isLibrary c then .unknown else if p.isAccessor c k then .accessor else .field

/-- May the object get a property of its own under the name? -/
def definesOn (p : Program) (s : VSort) (k : Key) : Bool :=
  match s with
  | .inst _ | .obj => k ≠ "__proto__"
  | .arr => arrayTakes k
  -- (what a class of the library's has the library reads as its own: `Error.prepareStackTrace`, `Promise.resolve`)
  | .cls c => !leadsToPrototype k && !p.isLibrary c
  | .proto c => k ≠ "__proto__" && !p.isLibrary c
  | .fn f => p.makes f ≠ .library && k ≠ "__proto__" && (k ≠ "prototype" || p.makes f = .objects)
  | _ => false

/-- May it get an accessor? An instance may, of its own beside those of its class (`Object.defineProperty`). -/
def accessorOn (p : Program) (s : VSort) (k : Key) : Bool :=
  match s with
  | .obj | .inst _ => k ≠ "__proto__"
  | .cls c => !leadsToPrototype k && !p.isLibrary c
  | .proto c => k ≠ "__proto__" && !p.isLibrary c
  -- (`f.call(o)` is written out as the call that it makes, which asks nobody what stands there)
  | .fn f => p.makes f ≠ .library && !leadsToPrototype k && !["call", "apply", "bind"].contains k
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
  | .undef, _ | .prim _, _ | _, .prim _ => .nothing
  | .inst c, .proto q => if q = c then .nothing else .links
  | .proto c, .proto q => if p.parent c = some q then .nothing else if p.isLibrary c then .unknown else .links
  | .obj, .proto _ => .links
  | .obj, .undef => .nothing
  | .inst _, .undef | .inst _, .obj | .inst _, .inst _ => .links
  | .proto c, .undef | .proto c, .obj | .proto c, .inst _ => if p.isLibrary c then .unknown else .links
  | .obj, .obj | .obj, .inst _ => .links
  -- (a function and a class of the program's answer under every name, or have no rule for it. What the library's have is not told)
  | .obj, .cls c | .inst _, .cls c => if p.isLibrary c then .unknown else .links
  | .obj, .fn f | .inst _, .fn f => if p.makes f = .library then .unknown else .links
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
  | .undef, _ => .throws
  | .arr, .prim .num | .arr, .prim .other | .arr, .undef => .elem
  -- (under any other name than a number's it can have a property, as a function can under any)
  | .nums, .prim .num => .number
  | .nums, .prim .other | .nums, .undef => .flat
  | .prim .str, .prim .num => .char
  -- (no such name leads to a prototype, and nothing can be stored there)
  | .prim _, .prim .num | .prim _, .prim .other | .prim _, .prim .bool | .prim _, .undef => .plain
  | .outside, .prim .num | .outside, .prim .other | .outside, .prim .bool | .outside, .undef => .plain
  | _, _ => .key

/-- What iterating over a value gives, where that is the library's affair. -/
inductive Iter where
  | elems
  | chars
  | numbers
  | plain
  /-- something that the library has there, be it another one of its own -/
  | library
  | throws
  deriving DecidableEq, Repr

def iterOf : VSort → Iter
  | .arr => .elems
  | .prim .str => .chars
  | .nums => .numbers
  | .outside => .plain
  | .shared => .library
  -- (what makes an object iterable is its method `[Symbol.iterator]`, and the lowering writes out what calls it)
  | .undef | .prim _ | .fn _ | .cls _ | .inst _ | .proto _ | .obj => .throws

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
  | .fn _ | .cls _ | .outside => true
  | _ => false

/-- (What puts an accessor on something, or gives one, has no rule, nor has what makes code of a text. Else
`x.constructor(y)` makes something of `y`. A primitive's `valueOf` may be that of all objects, where the program has deleted
its own: it gives an object then.) -/
def invokeOf (p : Program) (s : VSort) (k : Key) : Invoke :=
  if s ≠ .undef && leadsToShared k && (k ≠ "constructor" || mayBeFunction s) then .unknown else
  match s with
  | .undef => .throws
  | .prim q =>
    if !((primMembers q).contains k || objectMembers.contains k) then .throws
    else if primToPrim.contains k then .prim
    else if k = "valueOf" then .plain
    else .out
  | .inst c | .proto c => if (p.member c k).isSome then .throws else invokeObject k
  | .obj => invokeObject k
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
  | .arr => if arrayMembers.contains k || objectMembers.contains k || namesElement k then .out else .throws
  | .nums =>
    if k = "valueOf" then .self
    else if numsToNums.contains k then .nums
    else if numsToPrim.contains k then .prim
    else if ["keys", "values", "entries", "\uE001iterator", "toJSON"].contains k then .plain
    else .out
  | .outside => .out
  -- (which of them it is nobody knows, and one has `defineProperty`. These change nothing, whatever has them. The prototypes
  -- of the iterators have `next`, `return` and `throw`, and are none themselves: what is given to those goes nowhere)
  | .shared =>
    if invokeObject k = .prim then .prim
    else if ["toJSON", "\uE001iterator", "next", "return", "throw"].contains k then .plain
    else .unknown

/-- Is it a function of the library's that nobody knows more of? (Some of its classes can be called as well: `Error("x")`.) -/
def callsLibrary (p : Program) : VSort → Bool
  | .outside | .shared => true
  | .cls c => p.fromOutside c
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
  | .fn _, .outside | .fn _, .shared => true
  | .fn f, _ => !truth || !v.noThing && p.makes f ≠ .nothing && p.makes f ≠ .library
  | .cls _, _ => !truth
  | .outside, _ | .shared, _ => true
  | _, _ => false

def isMade (p : Program) (v : VSort) : Made → Bool
  | .outside => v = .outside || v = .shared
  | .shared => v = .shared
  | .literal => v = .obj
  | .function => match v with | .fn _ => true | _ => false
  | .numbers => v = .nums
  | .prototype => match v with | .proto _ => true | _ => false
  | .theirs => match v with | .proto c => p.isLibrary c | _ => false
  | .library => match v with | .fn f => p.makes f = .library | .cls c => p.isLibrary c | _ => false
  | .maker => match v with | .fn f => p.makes f = .objects | .cls c => !p.isLibrary c | _ => false

/-- May `"k" in v` come out as `truth`, whatever the object's own properties are? -/
def mayHave (p : Program) (v : VSort) (k : Key) (truth : Bool) : Bool :=
  match v with
  | .undef | .prim _ => false
  -- (an instance has no private method yet while the classes above its own make it, nor one of another evaluation's)
  | .inst c => if (p.member c k).isSome || objectMembers.contains k then truth || isPrivate k else !truth
  -- (one that `Object.create(null)` has made has nothing)
  | .obj => objectMembers.contains k || !truth
  | _ => true

/-- May `v` be what an array test says? Data from outside may be an array. -/
def mayArr (v : VSort) (truth : Bool) : Bool :=
  match v with
  | .arr => truth
  | .outside | .shared => true
  | _ => !truth

/-- May `typeof v === t` come out as `truth`? (Undefined and null are one value here, and have two types.) -/
def mayTypeof (v : VSort) (t : String) (truth : Bool) : Bool :=
  match v with
  | .undef => !truth || t = "undefined" || t = "object"
  | .prim .num => decide (t = "number") == truth
  | .prim .str => decide (t = "string") == truth
  | .prim .bool => decide (t = "boolean") == truth
  | .prim .other => !truth || t = "bigint" || t = "symbol"
  | .fn _ | .cls _ => decide (t = "function") == truth
  | .inst _ | .proto _ | .obj | .arr | .nums => decide (t = "object") == truth
  -- (a primitive that came in is one like any other)
  | .outside | .shared => !truth || t = "object" || t = "function"

end Touchstone
