// From TypeScript's syntax tree to the type IR.
//
// This is trusted: the kernel's proof is about the program written here. Three things keep it honest.
//  - It believes no type. A declared type or a cast becomes a goal of the place it describes and changes no value.
//  - Every node it translates it takes (`take`). What is left untaken at the end is refused, so a modifier, a token or a
//    form nobody thought of stops the program instead of passing as if it were not there.
//  - The comparison with Node (observe.ts): `valueOf` says where every expression's value stands.
import ts from "typescript";
import { ABOVE, ANEW, ANEW_THERE, ASKS, ASYNC_ITERATOR, BEHIND, CUSTOM, HAS_INSTANCE, ITERATOR, NO_LIST, NUMBERED, RETURNS, THEIRS, WHATEVER, SPREADABLE, SYMBOLS, TO_PRIMITIVE, TO_STRING_TAG, classGoals, spell, target as instrTarget, tyAcceptsNullish, type Answer, type Args, type Bitwise, type Class, type Fn, type Instr, type Makes, type Numeric, type PKind, type Program, type Made, type PropTest, type Test, type Ty } from "./ir.ts";
import { arrayCoercers, coercers, functionMembers, isIndex, namesElement, objectMembers, ownSymbols, sharedNames, Tables, unmadeNames } from "./tables.ts";
import { declared, inert, isOpen, joinOf, refers } from "./bundle.ts";
import { isAround, isFilled } from "./around.ts";
import { freeIn } from "./common.ts";
import { LESS, OF_THE_WEB, URL_PARTS, alike, opaque, alsoCalled, ownly, APART, applied, arrayCalls, ASYNC_GENERATOR, asyncEnds, awaited, awaitedEach, BARE, below, borrowed, byIterator, construct, delegated, copying, disposed, DOING_MORE, EACH, ends, ERRORS, MADE_ALONE, OF_ERRORS, everyName, FILLING, FLAGS, GENERATOR, RETURNED, HELPER, KEYS, STORED, slot, holding, instance, isTheirName, iterate, keyQuestion, libraryCalls, libraryClasses, libraryConstants, libraryNews, MADE, madeOutside, numberCalls, numericCalls, OF_ALL, OF_ARRAYS, OF_FUNCTIONS, OF_THE_LANGUAGE, outsideCalls, patternCalls, PROMISE, promised, prototypeOf, refusedWhere, REJECT, REJECTED, RESOLVE, SENT, settle, shownByItself, SIZES, stringCalls, theirOwn, uncaught, UNLIKE, unwritten, VALUES, where, analyzeRegex, BUFFER, NUMBERS, makeNums, SHARED_SLICE, OF, matchAllAny, matchAllWithPattern, matchAny, matchWithPattern, replaceAny, execWritten, splitAny, patternExec, searchAny, UNKNOWN_PATTERN, type ArrayCall, type Asked, type Constant, type LibraryFunction, type Out, type Through, type LibraryClass, type LiteralVal, type PatternInfo } from "./library.ts";
import { hashing, LATER, LISTENS, MODULES, NODE, PRINTS, QUIET, SHOWS, WHENEVER, globalName, isKnown, moduleName, kindThere, nodeCalls, nodeConstants, nodeNews, oneName, BIGINT_STATS, NEVER_RETURNS, NODE_THEIR_NAMES, nodeClasses } from "./node.ts";
import type { Apart } from "./prove.ts";
import type { Stop } from "./first.ts";
import { DEEP, Looks, OF_ANY, toldBy, under, ways as waysOf, valueOf, writtenThere, type Kind, type Looked } from "./looks.ts";
import { ASKED_FOR_A_TEXT, HANDED_ON, Proxies, type Key } from "./proxies.ts";
import { readByNode } from "./translations.ts";

const K = ts.SyntaxKind;

/** `argument`: what a call is given, `stored`: what a class's field is given, where the type asks for a class there and the
 *  function or the class itself may ask for something else. `outside`: what code from outside has got hold of. */
export type PlaceKind = "this" | "parameter" | "variable" | "field" | "result" | "claim" | "given" | "nonnull" | "receiver" | "argument" | "stored" | "left" | "answer" | "outside" | "value";

export interface Place {
  name: string;
  kind: PlaceKind;
  node: ts.Node;
  /** The declared type ID (`program.types[goal]`) that values at this place must satisfy. */
  goal: number | undefined;
  /** The function whose place it is: there is one in each call of it. */
  home: number;
  /** Of a cast to an enum that is a test: what it lets through. */
  numbers?: Numbers;
  /** Is it said only where something comes there? */
  quiet?: true;
}
/** The members of an enum, what is put together of flags (the bits that these have), and the numbers from one to another. */
export interface Numbers { members: readonly string[]; flags: readonly number[]; ranges: readonly (readonly [first: number, last: number])[]; undef: boolean; null: boolean }

export interface Lowered {
  program: Program;
  places: Place[];
  /** The node that each instruction comes from, by function and number. */
  at: ts.Node[][];
  /** The place of an expression's value. */
  valueOf: Map<ts.Node, number>;
  fnOf: Map<ts.Node, number>;
  /** The two functions that nobody wrote, of `accessor x`: what reads it, and what stores it. */
  pairs: Map<ts.Node, readonly [get: number, set: number]>;
  classOf: Map<ts.Node, number>;
  /** The literals and the library calls that make an object or an array. */
  makers: ReadonlyMap<ts.Node, "obj" | "arr">;
  /** Every `arguments`, with the first one that is the same object: a run names that by it. */
  argumentsAt: ReadonlyMap<ts.Node, ts.Node>;
  /** The functions of the library's classes, which no text of the program is. */
  library: Set<number>;
  /** The instructions by which an expression of the program calls something itself, with what is written there for the arguments; and
   *  those by which it reads a property or stores something in one. What else runs a function is the library or the language. */
  direct: ReadonlySet<Instr>;
  /** Those that stand for what whoever calls the module does. (`--library`) */
  byCallers: ReadonlySet<Instr>;
  /** By which function of the library's an instruction is there. */
  libraryBy: ReadonlyMap<Instr, string>;
  /** The place of `this` in a constructor that is given something else for it by the one above. */
  thisOf: ReadonlyMap<ts.Node, number>;
  /** The functions and the classes whose types leave open what they hold. */
  apart: Apart;
  /** Human-readable TypeScript names for lowered TypeIds, for reporting. */
  typeNames: Map<number, string>;
  /** For a goal that asks for less than its type says, the type that asks for all of it. */
  whole: ReadonlyMap<number, number>;
  theirAsking: ReadonlySet<number>;
  /** Is it asked what holds where whoever calls it keeps to its types? (`--library`) */
  promised: boolean;
  /** And that they hand over nothing with a method by one of these names that its type does not name. */
  unnamed: readonly string[];
  /** by which names the module tells apart the types of a union that callers hand over: `"a" in x` */
  parting: readonly string[];
  /** Nor for one of these one that is not the library's own, or that has more than its type tells of. */
  plain: readonly string[];
  /** Nor make a thing of one type of a union into one of another, though TypeScript has nothing against it. */
  halves: boolean;
  /** Nor change later what they hand over as something of which nothing is said, where the module looks for these names, nor hand over one of the module's own
   *  in there. (`types`: what stands for that, and `turned` for what it was found to be by an `instanceof`.) */
  searched: { names: ReadonlySet<string>; types: ReadonlySet<number>; turned: ReadonlySet<number> };
  /** Does the program put something there (`Meant.touched`)? */
  touched: boolean;
  /** Was it asked for classes only? */
  onlyClasses: boolean;
  /** Does the program name `Proxy`? */
  proxies: boolean;
  /** Do the goals of casts, and of what generic functions give, stand for tests? */
  tested: boolean;
  /** Does it hold as well where code from outside has got hold of something that the program made? (`Meant.meets`) */
  meets: boolean;
  /** What each class extends that extends something which the text does not name as a class, and what has been taken for it (`Meant.bases`). */
  extending: ReadonlyMap<number, number>;
  bases: Bases;
  /** And of each place where a class extends itself, or one that extends it in turn, the classes of that circle. */
  circles: ReadonlyMap<number, readonly number[]>;
  /** The numbers that a class has beside its own where it extends one of several, each with the one that stands for all of them. */
  copies: ReadonlyMap<number, number>;
  /** And where there is code that nobody knows? (`Meant.strangers`) */
  strangers: boolean;
  /** And where the program puts something on what comes from outside? (`Meant.puts`) */
  puts: boolean;
  /** And where it does so itself? (`Meant.equips`) */
  equips: boolean;
  /** Is a method of a hash of Node's taken for what Node has there? (`Lowering.hashes`) */
  hashed: boolean;
  /** And where it gives an array something in place of what every array has? (`Meant.owns`) */
  owns: boolean;
  /** Where the program has a prototype of the library's as a value that no class here has. */
  prototypeAt: ts.Node | undefined;
  /** The calls of a function of the library's for something, by its name (`Object.prototype.toString.call(x)`): what is called there is no `call`. */
  saidByName: ReadonlySet<ts.Node>;
  /** The results of the functions that throw and have no `return`: nothing is ever there. */
  resultless: ReadonlySet<number>;
  /** The places behind which only that stands which their types may allow (`--first`, src/first.ts). */
  stops: ReadonlyMap<number, Stop>;
  /** What everything may have from the library's own things, as the program has put it there. (`Meant.common`) */
  common: ReadonlySet<string>;
  /** Did `born()` rely on a safe `this.m()` call while `"prototype"` is unmade (needing a certificate check for class indexing)? */
  bornProtoCheck: boolean;
  /** Did a previous pass find a reachable `index` instruction holding a class (`Meant.protoIndexed`)? */
  protoIndexed: boolean;
  /** Where stands what decorators have given to run with an instance, or with a class, before that has all of its fields, by the class or the member behind whose
   *  beginning that is; and with which of them was that reckoned (`Meant.adds`)? */
  added: readonly (readonly [at: number, q: number])[]; adds: ReadonlySet<number>;
  /** What is copied by its descriptors, where that is written so that nobody else sees them; and is it taken that nothing stands there but
   *  objects that the program has made (`Meant.strays`)? */
  copiedFrom: readonly number[];
  /** The classes below something that is no class of the program's. */
  unreadAbove: ReadonlySet<number>;
  strays: boolean;
  /** Are the program's proxies followed (src/proxies.ts)? */
  follows: boolean;
  /** Which symbols of the language's are taken to be handed over (`Told`), and the places of what may be one and names something. */
  heard: Told | undefined;
  namedBy: Readonly<Record<Told, readonly number[]>>;
  /** Where stands what is made here in place of the promises and the arrays of numbers in what a caller hands over; and does the program put something of
   *  its own on one (`Meant.marked`)? Then it is not made, for by another type it would be another one, without that. */
  handedOver: readonly number[];
  marked: boolean;
  /** Is it a name for which the library itself never looks? */
  free: (k: string) => boolean;
}

/** What a path of tests says of a variable: every test on it came out as said. `from`: of a test of a property, where it has
 *  been read for that. `given`: what has been tested is the value that the variable got there (`(x = v) !== null`). `through`: a property was not
 *  asked here, but there, and a constant keeps the answer. `of`: it is one of what stands at that place, which is what the test is asked of. */
type Path = { test: Test; truth: boolean; from?: number; given?: ts.Node; through?: ts.Node; of?: number }[];
/** For a variable's place, the paths that lead here. A variable that is not in it may be anything. */
type Facts = Map<number, Path[]>;
/** The test of a thing, where a part of something is asked for it. */
const ofPart = (test: Test): PropTest | undefined => (test[0] === "truthy" || test[0] === "typeof" || test[0] === "arr" || test[0] === "inst" ? test : undefined);
/** Does the expression give nothing but `true` and `false`, whatever stands in it? */
const isAnswer = (e: ts.Expression): boolean => {
  e = bare(e);
  if (ts.isPrefixUnaryExpression(e)) return e.operator === K.ExclamationToken;
  if (!ts.isBinaryExpression(e)) return e.kind === K.TrueKeyword || e.kind === K.FalseKeyword;
  const op = e.operatorToken.kind;
  return op === K.AmpersandAmpersandToken || op === K.BarBarToken ? isAnswer(e.left) && isAnswer(e.right) : op === K.InKeyword || op === K.InstanceOfKeyword || op >= K.LessThanToken && op <= K.GreaterThanEqualsToken || op >= K.EqualsEqualsToken && op <= K.ExclamationEqualsEqualsToken;
};
const inTest = ({ given }: { given?: ts.Node | undefined }): { given?: ts.Node } => (given ? { given } : {});
/** What is known where one of the two holds: what both say something of. */
const either = (l: Facts, r: Facts): Facts => new Map([...l].flatMap(([q, a]): [number, Path[]][] => { const b = r.get(q); return b ? [[q, [...a, ...b]]] : []; }));
/** What is known where both hold. (How many paths and tests that may come to: more than there are kinds of nodes in a
 *  syntax tree, nobody has written. Where there are more, one of the two has to do.) */
const PATHS = 400;
/** So many names at most are asked for one by one, where the type does not say which there are. */
const MANY_NAMES = 24;
/** What an error has itself, and no copy of it: these are not counted. */
const uncounted: ReadonlySet<string> = new Set(["message", "stack", "cause", "errors"]);
const both = (l: Facts, r: Facts): Facts => {
  const out: Facts = new Map();
  for (const q of new Set([...l.keys(), ...r.keys()])) {
    const a = l.get(q) ?? [[]], b = r.get(q) ?? [[]], size = (ps: Path[]): number => ps.reduce((n, p) => n + p.length + 1, 0);
    out.set(q, size(a) * b.length + size(b) * a.length <= PATHS ? a.flatMap((x) => b.map((y) => [...x, ...y])) : size(a) <= size(b) ? a : b);
  }
  return out;
};

/** A property of a variable that a test has asked for something, as a variable of its own: `x.k`, `this.a.b`. */
interface PathOf { base: number; names: readonly string[] }
/** What a parameter has been given: what is written where the function is called, and there, or what is in a place. */
type Given = { e: ts.Expression; where: Asking | undefined } | number;
/** What a function's answer is as a condition takes it, or undefined: it comes back at all. */
type Outcome = boolean | undefined;
/** A function whose test is asked where it is called: what its parameters have been given; how deep
 *  in others, and how many statements may still be looked at. */
interface Asking { at: number; given: Map<ts.Declaration, Given>; depth: number; left: { steps: number } }

/** Per-path invalidation window for a flow-tracked property (allows each branch of a union to keep its own `from` and skipped sibling subtrees). */
interface FlowSlice {
  readonly from: number;
  readonly tests: readonly ts.Node[];
  readonly skip?: readonly ts.Node[];
}
/** What a test let through of a variable: `copy` holds it, for reads that end before the position `until`. For a property: it
 *  was read at `from`, in one of `tests`, and then runs what stands behind that and in `region` (`rounds`: all of that, again and again). */
interface Refined { place: number; copy: number; until: number; from: number; tests: readonly ts.Node[]; region: readonly ts.Node[]; chosen: boolean; tells: boolean; rounds?: true; flow?: true; slices?: readonly FlowSlice[]; fromStore?: true }
/** Since when a variable or a property has to have stayed what it was. */
interface KeptSince { property: boolean; by: Refined }
/** A single lazy narrowing predicate applied on top of a `FlowEntry`. */
interface FlowGuard {
  readonly split: number;
  readonly part: number;
  readonly total: number;
  readonly paths: readonly Path[];
  readonly tests: readonly ts.Node[];
  readonly from: number;
  readonly propNode?: ts.Node;
  /** What stood there as it was asked, of a property of a property. */
  readonly stood?: () => number;
  /** Where it was asked, if a constant has kept the answer. */
  readonly through?: { from: number; init: ts.Node };
}
/** A single reaching value leaf (possibly lazily narrowed by `guards`). */
interface FlowLeaf {
  readonly kind: "leaf";
  readonly base: number;
  readonly baseEntry?: FlowEntry;
  readonly baseRef?: FlowEntry;
  readonly baseFrom?: number;
  readonly baseOrigins?: readonly ts.Node[];
  readonly guards: readonly FlowGuard[];
  readonly skip?: readonly ts.Node[];
  readonly parent?: FlowEntry;
  readonly fromStore?: true;
  place?: number;
}
/** Lazy union of 2..16 non-reducible reaching value leaves. */
interface FlowUnion {
  readonly kind: "union";
  readonly leaves: readonly FlowLeaf[];
  place?: number;
}
/** Flow-sensitive reaching value for a local variable or 1-level property `b.k`. Absent map entries represent top (raw place). */
type FlowEntry = FlowLeaf | FlowUnion;
type FlowEnv = Map<number, FlowEntry>;
type FlowWays = Map<string, FlowEnv>;
/** Per-class analysis of a pure getter (and optional round-trip setter) for a property name. */
interface PureGetterClass {
  readonly ids: readonly number[];
  readonly readNames: readonly string[];
  readonly reads: readonly { chain: readonly string[]; prop: string }[];
  readonly roundTrip: boolean;
  readonly helperMethod?: string;
}
interface AccessorPurity {
  readonly impure: readonly number[];
  readonly nonRoundTrip: readonly number[];
  readonly pure: readonly PureGetterClass[];
  readonly pureIds: readonly number[];
  readonly pureReadNames: readonly string[];
  readonly hasRoundTripHelper: boolean;
}
/** A property is read at `at`, in function `fn`, as `refined` has it. If something has changed it since, `raw` has to be read
 *  instead, which gives it at `to`. `kept`: the variable that is read, or whose property it is, where another function may assign it. `mixed`: the names
 *  are no path, but all on which it depends, some of them read of other things. */
interface Again { fn: number; at: ts.Node; base: number; names: readonly string[]; mixed?: true; kept?: string; refined: Refined; to: number; of?: number; raw: (to: number) => Instr; getterDeps?: { name: string; classes: readonly number[]; names: readonly string[]; needsProtoSafe: boolean } }
/** A receiver whose `.length` can anchor bounds-checked indexing: a local/unmutated variable (or `this`) or a 1-level property. */
interface ArrRef { base: number; prop?: string; key: string }
type BoundKind =
  | { kind: "lt"; idx: number; offset: number; offsetVar?: number; idxUntil: number }
  | { kind: "le"; varPlace: number; varUntil: number; isInt?: true; nonNeg?: true }
  | { kind: "varMin"; varPlace: number; min: number }
  | { kind: "writeLe"; idx: number; idxUntil: number }
  /** (a whole number, below the length: as an index it is one of the array's if it is not negative) */
  | { kind: "decLt"; varPlace: number; varUntil: number }
  | { kind: "copyOf"; src: ArrRef; srcUntil: number; dstPlace: number }
  | { kind: "lenLe"; other: ArrRef; otherUntil: number }
  | { kind: "minLen"; min: number };
/** A runtime length bound proved by a condition or `const len = arr.length` / `Math.min(...)` declaration. */
interface Bound { arr: ArrRef; arrUntil: number; from: number; tests: readonly ts.Node[]; region: readonly ts.Node[]; parent?: Bound; also?: Bound; guards?: readonly Guard[]; needsProtoSafe?: true; noGrow?: { skipDst?: number }; mayBeNaN?: true; spec: BoundKind }
/** A bounds-checked `arr[idx]` read to verify for intervening length/property mutations in `settle()`. */
interface Bounded { fn: number; at: ts.ElementAccessExpression; to: number; of: number; idx: number; bound: Bound }
/** Where the program does something to a list of whoever calls the module after which nothing may stand in it where its type says that there is
 *  something: it stores behind the end, or deletes (where the index, or the new length, stands `by`), or makes the list `shorter`. */
interface Left { fn: number; node: ts.Node; o: number; by?: number; shorter?: true }
/** A bounds-checked `arr[idx] = val` write to verify for intervening length/property mutations in `settle()`. */
interface BoundedWrite { fn: number; at: ts.Node; target: ts.ElementAccessExpression; of: number; idx: number; val: number; bound: Bound }
/** A bounds-checked `arr.length = val` truncation to verify for intervening length/property mutations in `settle()`. */
interface BoundedLength { fn: number; at: ts.Node; target: ts.Expression; of: number; val: number; bound: Bound }
/** A place that has something in it only where code runs of which nobody knows here what it does; written when it is asked for. */
type Guard = () => number;
/** What an instruction may do to a property of something that is there already: `any` thing, a store under one of `names`
 *  (`INDEX`: of an element), what the functions do that it `calls`, where something stands at a guard, any thing again, and
 *  where an instance of one of the classes stands at `of`, what the function does that is called then (`may`); and any thing where
 *  something stands at `theirs`, as code from outside runs, or what is `rare` happens. Where something stands at `texts`, a store into one of
 *  `elems` under a name that a text spells: any. */
interface LookedAt { q: number; read: boolean }
interface CallEdge { fn: number; args?: readonly number[]; hasMore?: boolean; guard?: Guard }
interface WriteSite { name: string; target: number; fn: number; node: ts.Node; freshInFn: boolean; freshGuards?: readonly Guard[]; hintCls?: number; edgeGuard?: Guard }
interface ResolvedFns { fns: readonly number[]; params: readonly { fn: number; idx: number }[] }
interface FreshInfo { fresh: boolean; allocs: ReadonlySet<Instr | "SELF">; guards: readonly Guard[] }
interface Effect { node: ts.Node; any: boolean; names: readonly string[]; elems?: Touched; writes?: readonly WriteSite[]; guards: readonly Guard[]; calls: readonly CallEdge[]; paramCalls?: readonly number[]; paramFallback?: Guard; may?: { of: (classes: readonly number[]) => Guard; classes: readonly { id: number; calls: number | undefined }[] }; theirs?: Guard; rare?: readonly Rare[]; texts?: Guard; selfSet?: ts.Node; elemTarget?: number; keyGuard?: Guard }
/** The arrays that something is put into, taken out of, or cut: the functions where that is done, and the places that they stand at. */
type Touched = readonly { fn: number; q: number }[];
interface Summary { any: boolean; elems?: Touched | undefined; names: string[]; guardedNames: { name: string; guard: Guard }[]; writes: WriteSite[]; guards: Guard[]; texts: Guard[] }
/** What the library runs of the program's though there is no code that nobody knows: where it makes a text of what is `stored` into
 *  one of its things (`url.hash = x`), and where that is `asked` for something and asks itself for something else, which has got an
 *  accessor (`re.flags` for `re.global`). There is hardly ever such a thing: one place has all of each, whoever it is that does it. */
type Rare = "stored" | "asked";
/** What the program has put under a name on one of the library's own things: values, and the functions of accessors. */
interface Common { value: number; getter: number; setter: number }
/** What the library has made and has only once: its own things, the prototypes of its classes, those classes and its functions. */
const THEIR_OWN = ["shared", "theirs", "library"] as const;
/** What a function of the library's is given. `called`: where it is a function that is called later, and nothing is asked of it now. */
interface Handed { q: number; called: boolean }
interface Stored { names: readonly string[]; rare: ReadonlySet<Rare> }
/** And here stands what has become the prototype of something from outside. */
/** The methods of an array that give its elements again, in a new one or the same, and those whose first argument is called with each of them. */
const OF_THE_SAME: ReadonlySet<string> = new Set(["filter", "sort", "reverse", "slice", "toSorted", "toReversed"]);
const ONE_BY_ONE: ReadonlySet<string> = new Set(["forEach", "map", "filter", "some", "every", "find", "findIndex", "findLast", "findLastIndex", "flatMap"]);
/** The library's classes of which every instance is something from outside here: none has a rule, and none may be extended but `String` (`UNREAD`). */
const THEIRS_ALONE: ReadonlySet<string> = new Set(["String", "Number", "Boolean", "BigInt", "Symbol", "WeakRef", "FinalizationRegistry"]);
/** Under which a class that another may extend says which one it is, where that is one of several. */
const IS = "\ue001is";
/** What of the library's a class may extend though nobody has read it: its constructor gives back the instance, which has nothing
 *  that only the library can see in it (as an array has its length, and a map what it holds) and that a rule asks for. */
const UNREAD: ReadonlySet<string> = new Set(["String", "node:events.EventEmitter"]);
/** No program has this name: what code from outside has got hold of has something from outside there, as under any, and nothing else has but
 *  what the program puts under a text. (It does not begin with U+E001: an array would not take it (`arrayKeeps`).) */
const GONE = " \ue001gone";
/** What the instruction looks into, or changes: where that comes from outside, code from there may run, or a proxy's trap. (Of what
 *  it calls nobody knows anything in any case. `made`: it is part of a literal or of a class, and what is made there has nothing
 *  from outside yet.) */
function looksInto(i: Instr, made: boolean): readonly number[] {
  switch (i[0]) {
    case "prim": case "const": case "undef": case "null": case "op": case "bitwise": case "fn": case "obj": case "arr": case "outside": case "nums": case "typed": case "lib": case "copy": case "assume": case "home": case "target":
    case "call": case "new": case "super": case "throw": case "catch": case "preset": case "norule": return [];
    case "get": case "own": case "accessor": case "protoOf": case "update": case "elem": case "values": case "callm": return [i[2]];
    case "getSuper": case "callSuper": return [i[3]];
    case "cls": return i[3] === null ? [] : [i[3]];
    case "index": return [i[2], i[3]];
    case "set": case "delete": case "shrink": case "putElem": case "putNamed": case "coerce": return [i[1]];
    case "setIndex": return [i[1], i[2]];
    case "define": case "getter": case "setter": return made ? [] : [i[1]];
    case "defineIndex": case "accessorIndex": return made ? [i[2]] : [i[1], i[2]];
    case "relink": case "spread": case "assign": return made ? [i[2]] : [i[1], i[2]];
  }
}
/** These read what they look into, and change nothing of it. */
const READING: ReadonlySet<Instr[0]> = new Set(["get", "own", "accessor", "protoOf", "elem", "values", "index", "coerce", "spread", "assign", "getSuper"]);
/** Functions of the library's that only read what they are given. */
const LISTING: ReadonlySet<string> = new Set(["Object.keys", "Object.values", "Object.entries", "Object.getOwnPropertyNames", "Object.hasOwn"]);
/** What all objects have to be asked for themselves. */
const LOOKING = ["hasOwnProperty", "isPrototypeOf", "propertyIsEnumerable", "toString", "toLocaleString", "valueOf"];
const INDEX = "[]", isIndexed = (k: string): boolean => k === "length" || namesElement(k);
/** Can a JavaScript number convert to this property name (`String(n) === k`), or is it the sentinel for computed/symbol numeric keys? */
const isNumberKey = (k: string): boolean => k === NUMBERED || (k !== "" && String(Number(k)) === k);
/** Names that the program gives something. Where it works one out (`undefined`) any may be among them. */
class Names {
  private readonly known = new Set<string>();
  private any = false;
  add(k: string | undefined): void { if (k === undefined) this.any = true; else this.known.add(k); }
  has(k: string): boolean { return this.any || this.known.has(k); }
  some(is: (k: string) => boolean): boolean { return this.any || [...this.known].some(is); }
  /** Are there any? */
  get size(): number { return this.any ? Infinity : this.known.size; }
  /** All of them, if they are known. */
  get all(): readonly string[] | undefined { return this.any ? undefined : [...this.known]; }
}
/** The methods of `Map` and `Set` that change the size. */
const SIZED = new Set(["set", "add", "delete", "clear"]);
/** Before the name of a getter of the library's whose answer has changed, though nothing has been stored under that name. */
const TELLS = "\ue001tells ", SIZE = `${TELLS}size`, told = (k: string): string => (k.startsWith(TELLS) ? k.slice(TELLS.length) : k);
/** The methods of a pattern that ask nothing of the program but by what they are given. */
/** What arrays of numbers tell or store by themselves. */
const OF_BYTES = /^(?:toString|join|equals|includes|indexOf|lastIndexOf|(?:read|write)[A-Z]\w*)$/;
const PATTERNS_OWN = new Set(["exec", "test"]);
/** And others of which every method is written out with all that it runs. */
const WRITTEN_OUT = ["URL", "URLSearchParams", ...OF_THE_WEB.filter((k) => !k.startsWith("Abort")), "Date", "Promise", "TextEncoder", "TextDecoder", "node:fs.Stats", BIGINT_STATS, "node:fs.Dirent"];
/** The library's classes of which nothing is known here once a class of the program's is below them. */
const UNBELOW: ReadonlySet<string> = new Set(["RegExp", "ArrayBuffer", "SharedArrayBuffer", "URL", "URLSearchParams", ...OF_THE_WEB]);
/** What changes what is searched for in an address, and with it the address. */
const SEARCHES = new Set(["append", "set", "delete", "sort"]);
/** Those that call nothing, with an iterator's. */
const KEEPING = new Set(["get", "set", "has", "add", "delete", "clear", "keys", "values", "entries", ITERATOR, "next", "return"]);

/** One part of a pattern: which property it takes (by its name, an index or an expression), or that it takes the rest from
 *  an index on; what stands in where that is undefined; and where it goes, with the types that it may have. */
interface Part { node: ts.Node; key: string | ts.Expression | { from: number }; initial: ts.Expression | undefined; to: (q: number, types: readonly ts.Type[], from: number) => void }

/** The operators that go bit by bit, and those that store what comes of it. */
const BITWISE = new Map<ts.SyntaxKind, Bitwise>([[K.BarToken, "or"], [K.BarEqualsToken, "or"], [K.AmpersandToken, "and"], [K.AmpersandEqualsToken, "and"], [K.CaretToken, "xor"], [K.CaretEqualsToken, "xor"]]);
const HARMLESS = new Set([K.PublicKeyword, K.PrivateKeyword, K.ProtectedKeyword, K.ReadonlyKeyword, K.AbstractKeyword,
  K.DeclareKeyword, K.OverrideKeyword, K.ExportKeyword, K.DefaultKeyword, K.ConstKeyword]);

/** Has the function a `return` of its own there? */
const returns = (n: ts.Node): boolean => ts.isReturnStatement(n) || (!ts.isFunctionLike(n) && !ts.isClassLike(n) && ts.forEachChild(n, returns) === true);
/** How control goes on behind a statement, but for `return` and what is thrown: to the next one (""), or by a `break` or a
 *  `continue` to what is around it ("break", or "break name"). And of each way whether what `look` looks for has happened on
 *  every path to it. */
type Ways = ReadonlyMap<string, boolean>;
/** What is evaluated there, and whether it had happened before: has it then? (`truth`: where a condition has come out so.) */
type Look = (n: ts.Node, before: boolean, truth?: boolean) => boolean;
const meet = (...all: Ways[]): Map<string, boolean> => {
  const out = new Map<string, boolean>();
  for (const w of all) for (const [k, v] of w) out.set(k, (out.get(k) ?? true) && v);
  return out;
};
const on = (b: boolean): Ways => new Map([["", b]]);
const isAlwaysTrue = (e: ts.Expression | undefined): boolean => e === undefined || bare(e).kind === K.TrueKeyword;
function waysOfAll(ss: readonly ts.Statement[], before = true, look: Look = (_, b) => b, exits: (e: ts.Expression) => boolean = () => false): Ways {
  let out: Ways = on(before);
  for (const s of ss) {
    const b = out.get("");
    if (b === undefined) break;                            // (nobody gets here)
    out = meet(new Map([...out].filter(([k]) => k !== "")), ways(s, b, look, [], exits));
  }
  return out;
}
/** `labels`: those of the statement itself. */
function ways(s: ts.Statement, before = true, look: Look = (_, b) => b, labels: readonly string[] = [], exits: (e: ts.Expression) => boolean = () => false): Ways {
  const at = (n: ts.Node | undefined, b: boolean, truth?: boolean): boolean => (n ? look(n, b, truth) : b);
  /** The ways of `w`, of which those by `names` go on to the next statement; or only those, or the others. */
  const by = (w: Ways, names: readonly string[]): Ways => meet(...[...w].filter(([k]) => names.includes(k)).map(([, v]) => on(v)));
  const but = (w: Ways, names: readonly string[]): Ways => new Map([...w].filter(([k]) => !names.includes(k)));
  /** Those of a loop. `again`: what is evaluated between two rounds. The first begins with what stands above, or in a `do` below. */
  const again = ["", "continue", ...labels.map((l) => `continue ${l}`)];
  const loop = (body: ts.Statement, b: boolean, between: (b: boolean) => boolean): { out: Ways; end: boolean | undefined } => {
    const w = ways(body, b, look, [], exits), round = by(w, again).get("");
    return { out: meet(but(w, [...again, "break"]), by(w, ["break"])), end: round === undefined ? undefined : between(round) };
  };
  switch (s.kind) {
    case K.ReturnStatement: case K.ThrowStatement: at((s as ts.ReturnStatement | ts.ThrowStatement).expression, before); return new Map();
    case K.ExpressionStatement: {
      const e = (s as ts.ExpressionStatement).expression, b = at(e, before);
      return exits(e) ? new Map() : on(b);
    }
    case K.BreakStatement: case K.ContinueStatement: {
      const l = (s as ts.BreakOrContinueStatement).label, k = s.kind === K.BreakStatement ? "break" : "continue";
      return new Map([[l ? `${k} ${l.text}` : k, before]]);
    }
    case K.Block: return waysOfAll((s as ts.Block).statements, before, look, exits);
    case K.LabeledStatement: {
      const l = s as ts.LabeledStatement, name = l.label.text, w = ways(l.statement, before, look, [...labels, name], exits);
      return meet(but(w, [`break ${name}`]), by(w, [`break ${name}`]));
    }
    case K.IfStatement: {
      const c = s as ts.IfStatement, not = at(c.expression, before, false);
      return meet(ways(c.thenStatement, at(c.expression, before, true), look, [], exits), c.elseStatement ? ways(c.elseStatement, not, look, [], exits) : on(not));
    }
    case K.SwitchStatement: {
      const { expression, caseBlock: { clauses } } = s as ts.SwitchStatement;
      let b = at(expression, before);
      const asked = clauses.map((c) => ts.isCaseClause(c) && (b = at(c.expression, b))), all: Ways[] = [];
      // (the `default` runs when each `case` has been asked, and any of them where the one above it falls through)
      for (const [i, c] of clauses.entries()) all.push(waysOfAll(c.statements, (ts.isCaseClause(c) ? asked[i]! : b) && (all.at(-1)?.get("") ?? true), look, exits));
      const w = meet(...all.map((x, i) => (i < clauses.length - 1 ? but(x, [""]) : x)), clauses.some(ts.isDefaultClause) ? new Map() : on(b));
      return meet(but(w, ["break"]), by(w, ["break"]));
    }
    case K.ForStatement: {
      const f = s as ts.ForStatement, b = at(f.initializer, before), { out } = loop(f.statement, at(f.condition, b, true), (r) => at(f.incrementor, r));
      return isAlwaysTrue(f.condition) ? out : meet(out, on(at(f.condition, b, false)));
    }
    case K.WhileStatement: {
      const w = s as ts.WhileStatement, { out } = loop(w.statement, at(w.expression, before, true), (r) => r);
      return isAlwaysTrue(w.expression) ? out : meet(out, on(at(w.expression, before, false)));
    }
    case K.DoStatement: {
      const d = s as ts.DoStatement, { out, end } = loop(d.statement, before, (r) => at(d.expression, r));
      return isAlwaysTrue(d.expression) || end === undefined ? out : meet(out, on(end));
    }
    case K.ForInStatement: case K.ForOfStatement: {
      const f = s as ts.ForInOrOfStatement, b = at(f.expression, before);
      return meet(loop(f.statement, at(f.initializer, b), (r) => r).out, on(b));
    }
    case K.TryStatement: {
      // (what is thrown can come from anywhere in it)
      const t = s as ts.TryStatement, w = meet(ways(t.tryBlock, before, look, [], exits), t.catchClause ? ways(t.catchClause.block, before, look, [], exits) : new Map());
      if (!t.finallyBlock) return w;
      const f = ways(t.finallyBlock, before, look, [], exits), end = f.get("");
      return end === undefined ? f : meet(new Map([...w].map(([k, v]) => [k, v || end])), but(f, [""]));
    }
    default: return on(at(s, before));                     // (nothing in it but declarations and expressions)
  }
}
/** Does control never go on past the statement? */
const leaves = (s: ts.Statement, exits: (e: ts.Expression) => boolean = () => false): boolean => !ways(s, true, (_, b) => b, [], exits).has("");

/** The instruction with its texts as the kernel reads them. */
function spelled(i: Instr): Instr {
  switch (i[0]) {
    case "const": return ["const", i[1], i[2], spell(i[3])];
    case "get": case "own": return [i[0], i[1], i[2], spell(i[3])];
    case "accessor": return [i[0], i[1], i[2], i[3] === null ? null : spell(i[3]), i[4]];
    case "delete": return ["delete", i[1], i[2] === null ? null : spell(i[2])];
    // (that it has no names from the beginning on is not said)
    case "obj": return i[2] ? i : ["obj", i[1]];
    case "set": return ["set", i[1], spell(i[2]), i[3]];
    case "update": return ["update", i[1], i[2], spell(i[3]), i[4], i[5]];
    case "define": case "preset": case "getter": return [i[0], i[1], spell(i[2]), i[3]];
    case "setter": return i[4] ? ["setter", i[1], spell(i[2]), i[3], true] : ["setter", i[1], spell(i[2]), i[3]];
    case "getSuper": return ["getSuper", i[1], i[2], i[3], spell(i[4])];
    case "callm": { const [op, d, o, k, ...args] = i; return [op, d, o, spell(k), ...args]; }
    case "callSuper": { const [op, d, o, c, k, ...args] = i; return [op, d, o, c, spell(k), ...args]; }
    case "assign": return ["assign", i[1], i[2], i[3].map(spell)];
    case "setIndex": return i[5] ? ["setIndex", i[1], i[2], i[3], i[4] ?? false, i[5].map(spell)] : i;
    case "assume": { const t = i[3]; return t[0] === "has" ? ["assume", i[1], i[2], ["has", spell(t[1])], i[4]] : t[0] === "tag" ? ["assume", i[1], i[2], ["tag", spell(t[1]), t[2]], i[4]] : t[0] === "number" ? ["assume", i[1], i[2], ["number", spell(t[1]), ...(t.slice(2) as unknown as Numeric)], i[4]] : t[0] === "prop" ? ["assume", i[1], i[2], ["prop", spell(t[1]), t[2]], i[4]] : t[0] === "unsaid" ? ["assume", i[1], i[2], ["unsaid", spell(t[1])], i[4]] : i; }
    case "norule": return ["norule", spell(i[1])];
    default: return i;
  }
}

/** `x = e`, `x += e`, `x ??= e`: does the operator store what it gives on its left? */
const stores = (op: ts.SyntaxKind): boolean => op >= K.FirstAssignment && op <= K.LastAssignment;
const bigOf = (e: ts.BigIntLiteral): string => String(BigInt(e.text.slice(0, -1).replace(/_/g, "")));
/** `x++`, `--x`. */
const steps = (n: ts.Node): n is ts.PrefixUnaryExpression | ts.PostfixUnaryExpression =>
  (ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken);
/** The operators that never give a string. */
const NO_STRING = new Set([K.LessThanToken, K.LessThanEqualsToken, K.GreaterThanToken, K.GreaterThanEqualsToken, K.EqualsEqualsToken, K.ExclamationEqualsToken,
  K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken, K.InstanceOfKeyword, K.InKeyword, K.MinusToken, K.AsteriskToken, K.SlashToken, K.PercentToken]);

/** The pattern that an assignment may have on its left. */
const isPattern = (e: ts.Node): e is ts.ArrayLiteralExpression | ts.ObjectLiteralExpression => ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e);
/** `e = d` in a pattern: the target, and what stands in where there is nothing. */
const withInitial = (e: ts.Expression): [target: ts.Expression, initial: ts.Expression | undefined] => (ts.isBinaryExpression(e) && e.operatorToken.kind === K.EqualsToken ? [e.left, e.right] : [e, undefined]);
/** The names that a declaration binds. */
const namesIn = (n: ts.BindingName): ts.Identifier[] => (ts.isIdentifier(n) ? [n] : n.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : namesIn(e.name))));
/** Has the node been evaluated before a pattern that stands to its left is taken apart? */
const beforePattern = (n: ts.Node): boolean => {
  const p = n.parent;
  return ts.isBinaryExpression(p) ? p.right === n && p.operatorToken.kind === K.EqualsToken && isPattern(bare(p.left))
    : (ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isBindingElement(p)) && p.initializer === n && !ts.isIdentifier(p.name);
};

function push<K, V>(m: Map<K, V[]>, k: K, v: V): void { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); }

const modified = (n: ts.Node, by: ts.SyntaxKind): boolean => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === by) === true;
/** Is the field only declared? Then nothing is written for it when the program runs, not even the value in `abstract x = 1`. */
const isOnlySaid = (m: ts.PropertyDeclaration): boolean => modified(m, K.DeclareKeyword) || modified(m, K.AbstractKeyword);
/** The types of what a decorator is given, and of what one of an `accessor` gives. */
const DECORATING = /^Class\w*Decorator(Context|Target|Result)$/;
/** (Those of a member that is there for the types alone, a signature or one that is `abstract`, are gone at run time like the member: it is an
 *  error to write them.) */
export const decoratorsOf = (n: ts.Node): readonly ts.Decorator[] =>
  !ts.canHaveDecorators(n) || (ts.isPropertyDeclaration(n) ? isOnlySaid(n) : (ts.isMethodDeclaration(n) || ts.isAccessor(n)) && !n.body) ? [] : ts.getDecorators(n) ?? [];
/** Has the class decorators, or one of its members? */
const isDecorated = (n: ts.ClassLikeDeclaration): boolean => decoratorsOf(n).length > 0 || n.members.some((m) => decoratorsOf(m).length > 0);
/** Only declared (`declare const x: T`, or in a `declare global { }`): whatever it is, it is not in the program. */
const ambient = (d: ts.Node): boolean => ts.findAncestor(d, (n) => modified(n, K.DeclareKeyword)) !== undefined;

/** Is it the name by which a literal gives its object a prototype? (`["__proto__"]: x` is a property like any other.) */
const isPrototype = (n: ts.PropertyName): boolean => (ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && n.text === "__proto__";
/** Is the text the name of a property where it stands: `x["a"]`, `{ "a": 1 }`, `{ ["a"]: 1 }`, `const { "a": y } = x`? */
const isName = (n: ts.StringLiteralLike): boolean => {
  const p = n.parent;
  return (ts.isElementAccessExpression(p) && p.argumentExpression === n) || ts.isComputedPropertyName(p) || (ts.isBindingElement(p) && p.propertyName === n) || (p as ts.NamedDeclaration).name === n;
};

/** A signature's `this`, which is not among its parameters. */
const thisOf = (s: ts.Signature | undefined): ts.Symbol | undefined => (s as unknown as { thisParameter?: ts.Symbol } | undefined)?.thisParameter;

/** A call that is written with parentheses, or as a template after a tag: that hands over the texts, and what stands between them. */
type Call = ts.CallExpression | ts.TaggedTemplateExpression;
const calleeOf = (e: Call | ts.NewExpression): ts.Expression => (ts.isTaggedTemplateExpression(e) ? e.tag : e.expression);
const argumentsOf = (e: Call | ts.NewExpression): readonly ts.Expression[] => (!ts.isTaggedTemplateExpression(e) ? e.arguments ?? [] : [e.template, ...(ts.isTemplateExpression(e.template) ? e.template.templateSpans.map((s) => s.expression) : [])]);
/** `import.meta.url` and what else says where the module is. */
const isWhere = (p: ts.Node): boolean => ts.isPropertyAccessExpression(p) && ts.isMetaProperty(p.expression) && /^(url|filename|dirname)$/.test(p.name.text);
/** What the global object has of the library's that is the same by its bare name: the program can store neither. (The library's classes are
 *  looked for by their names in other places too, and so is `Symbol`.) */
const GLOBAL = /^(Array|Object|Math|JSON|Number|String|Boolean|parseInt|parseFloat|isNaN|isFinite|atob|btoa)$/;
/** The functions of the library's that a pattern may take out of what has them (`const { keys } = Object`): those that nothing but a
 *  call of them, or a mention of the name, has to be looked for. */
const TAKEN = /^(Math\.\w+|Number\.is\w+|JSON\.(parse|stringify)|Array\.isArray|Object\.(keys|values|entries|is|hasOwn|freeze|seal|preventExtensions|isFrozen|isSealed|isExtensible|getOwnPropertyNames))$/;
const inside = (n: ts.Node, of: ts.Node): boolean => n.pos >= of.pos && n.end <= of.end;
/** Does the namespace leave anything at run time? (TypeScript itself says so: one of types alone does not.) */
const leavesSpace = (n: ts.ModuleDeclaration): boolean => (ts as unknown as { getModuleInstanceState(n: ts.ModuleDeclaration): number }).getModuleInstanceState(n) !== 0;
/** The namespace, by one of its declarations, that exports what is declared there: a property of its object. */
function exportedFrom(d: ts.Node): ts.ModuleDeclaration | undefined {
  if (ts.isModuleDeclaration(d) && ts.isModuleDeclaration(d.parent)) return d.parent;      // (`namespace A.B { }`)
  const v = ts.isBindingElement(d) ? ts.walkUpBindingElementsAndPatterns(d) : d, s = ts.isVariableDeclaration(v) ? v.parent.parent : v;
  return s.parent && ts.isModuleBlock(s.parent) && modified(s, K.ExportKeyword) ? s.parent.parent : undefined;
}
/** Does it stand in an object literal under the name by which a proxy asks what is read of it? */
const isTrap = (d: ts.Node): boolean => { const by = ts.isMethodDeclaration(d) ? d : ts.isPropertyAssignment(d.parent) && d.parent.initializer === d ? d.parent : undefined; return by !== undefined && ts.isObjectLiteralExpression(by.parent) && ts.isIdentifier(by.name) && by.name.text === "get"; };
/** Does the type say nothing of what it is? */
const saysNothing = (c: ts.TypeChecker, t: ts.Type): boolean => (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0 || ((t.flags & ts.TypeFlags.Object) !== 0 && c.getPropertiesOfType(t).length + c.getIndexInfosOfType(t).length === 0) || (t.isUnion() && t.types.some((u) => saysNothing(c, u)))
  || ((t.flags & ts.TypeFlags.Instantiable) !== 0 && saysNothing(c, c.getBaseConstraintOfType(t) ?? c.getUnknownType()));
/** `["arr"]` where the program itself has asked `Array.isArray` of something whose type does not say what it is (`asTheirs`). */
const LIST: Test = ["arr"];
/** And where its type says something of what it is. */
const ARRAY: Test = ["arr"];
/** Does the code make an instance itself, and not only a function in it? */
const hasNew = (n: ts.Node): boolean => ts.isNewExpression(n) || (!isFunction(n) && (ts.forEachChild(n, (c) => hasNew(c) || undefined) ?? false));
/** Is something asked by its value, or may it be by that of a constant that has it? */
const isCondition = (e: ts.Node): boolean => {
  const by = e.parent;
  if (isAround(by) || ts.isPrefixUnaryExpression(by) && by.operator === K.ExclamationToken) return isCondition(by);
  if (ts.isVariableDeclaration(by)) return by.initializer === e;
  return ts.isCaseClause(by) || ts.isIfStatement(by) || ts.isWhileStatement(by) || ts.isDoStatement(by) ? by.expression === e : ts.isConditionalExpression(by) || ts.isForStatement(by) ? by.condition === e
    : ts.isBinaryExpression(by) && [K.AmpersandAmpersandToken, K.BarBarToken, K.AmpersandAmpersandEqualsToken, K.BarBarEqualsToken].includes(by.operatorToken.kind);
};
/** Is it the pattern on the left of an assignment? */
const isTakenApart = (e: ts.Node): boolean => ts.isArrayLiteralExpression(e) || ts.isObjectLiteralExpression(e);
/** The assignment of which it is what is assigned to, or itself with the parentheses around it, as a part of a pattern. */
const assignEndOf = (target: ts.Node): ts.Node => {
  let up = target;
  while (up.parent && isAround(up.parent)) up = up.parent;
  const p = up.parent;
  return p && ((ts.isBinaryExpression(p) && p.left === up && stores(p.operatorToken.kind)) || (steps(p) && p.operand === up)) ? p : up;
};
/** `x ??= v` and the like, which assign only what they have asked for. */
const asksFirst = (n: ts.Node): boolean => ts.isBinaryExpression(n) && [K.QuestionQuestionEqualsToken, K.BarBarEqualsToken, K.AmpersandAmpersandEqualsToken].includes(n.operatorToken.kind);
/** The name under which the effects tell that a variable has been assigned: no property has one like it. */
const keptName = (q: number): string => `\ue001${q}`;
/** `x[k]`, where k is a variable that is never assigned again, stands for a property as well: under the name of that variable, which no property has. */
const BY = "\ue001by ", isBy = (name: string): boolean => name.startsWith(BY);
/** So does what a map has for a key, `m.get(k)`: under one name for what a test has said of that value, under the other for that the map has the key at
 *  all, which it has until something is taken out of it. */
const HELD = "\ue001held ", HAS = "\ue001has ", isEntry = (name: string): boolean => name.startsWith(HELD) || name.startsWith(HAS);
const MAPS: ReadonlySet<string> = new Set(["Map", "ReadonlyMap", "WeakMap"]);
/** What a loop works out before any round of it: what it begins with, or what it goes through. */
const onlyOnce = (p: ts.Node): ts.Node | undefined => (ts.isForStatement(p) ? p.initializer : ts.isForOfStatement(p) || ts.isForInStatement(p) ? p.expression : undefined);
/** Does what happens at `n` happen when `part`, a part of it, has been evaluated? */
function after(n: ts.Node, part: ts.Node): boolean {
  if (n === part) return true;
  if (ts.isBinaryExpression(n)) return !isTakenApart(n.left);
  if (ts.isVariableDeclaration(n)) return n.initializer !== undefined && inside(part, n.initializer);
  const once = onlyOnce(n);
  if (once) return inside(part, once);
  return ts.isCallExpression(n) || ts.isNewExpression(n) || ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n) || ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n) ||
    ts.isTemplateSpan(n) || ts.isSpreadElement(n) || ts.isDeleteExpression(n) || ts.isAwaitExpression(n) || ts.isYieldExpression(n) || ts.isReturnStatement(n) || isAround(n);
}
/** The function in which the node runs. (A field's initializer runs at every `new`, not where it stands.) */
const owner = (n: ts.Node): ts.Node | undefined => ts.findAncestor(n.parent, (p) => isFunction(p) || ts.isClassElement(p) || ts.isSourceFile(p));

/** (A signature is one without a body.) */
const isFunction = (n: ts.Node): n is ts.FunctionLikeDeclaration => ts.isFunctionLike(n);

/** What NaN is in a test of a number: no number is less than this but NaN (and what is below every safe integer). */
const NAN: Numeric = ["least", -(2 ** 53)];
/** Is there a cast among what is around the expression? */
/** Does what is written there, as `defineProperty` is told it, say that a spread finds the property? */
const isListed = (e: ts.Expression): boolean => ts.isObjectLiteralExpression(e) && e.properties.every((p) => !ts.isSpreadAssignment(p) && !ts.isComputedPropertyName(p.name)) && e.properties.some((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "enumerable" && bare(p.initializer).kind === K.TrueKeyword);
const claimsAround = (e: ts.Expression): boolean => { for (let x: ts.Node = e; isAround(x); x = x.expression) if ("type" in x) return true; return false; };
/** Is it the left of `=`, or a target in a pattern there or in `for..of` / `for..in`? */
export function writtenTarget(n: ts.Node): boolean {
  const p = n.parent;
  return (ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind === K.EqualsToken) || ((ts.isForOfStatement(p) || ts.isForInStatement(p)) && p.initializer === n) || inPattern(n);
}
/** Is it evaluated only in some cases, though what holds it runs: what stands in for a part of a pattern or a parameter that is
 *  undefined, and the arguments and the index behind a `?.`? */
const mayBeLeftOut = (e: ts.Expression): boolean => {
  const p = ts.isSpreadElement(e.parent) ? e.parent.parent : e.parent;
  if (ts.isBindingElement(p) || ts.isParameter(p)) return p.initializer === e;
  if (ts.isShorthandPropertyAssignment(p)) return p.objectAssignmentInitializer === e;
  if (ts.isBinaryExpression(p)) return p.right === e && p.operatorToken.kind === K.EqualsToken && inPattern(p);
  return ts.isOptionalChain(p) && (ts.isCallExpression(p) || ts.isElementAccessExpression(p)) && p.expression !== e;
};
/** Does it stand in a pattern that is assigned to? */
export function inPattern(n: ts.Node): boolean {
  const p = n.parent;
  if (ts.isArrayLiteralExpression(p) || ts.isSpreadElement(p) || isAround(p)) return writtenTarget(p);
  return ((ts.isPropertyAssignment(p) && p.initializer === n) || (ts.isShorthandPropertyAssignment(p) && p.name === n) || ts.isSpreadAssignment(p)) && writtenTarget(p.parent);
}
/** Can a non-null assertion `e` (`x!`) be checked at run time without changing JavaScript semantics?
 *  Excludes optional-chain bases (`a?.b!.c`, `a?.b!?.c`, `(a?.b!)?.c`), compound-assignment and `++`/`--` targets
 *  (`x! += 1`, `x!++`), `typeof`/`extends` operands, and `new` callees (`new C!()`). Plain `=`, patterns, `for..of`/
 *  `for..in`, `delete`, and call/tagged-template callees unwrap `isAround` directly without visiting `value(NonNullExpression)`. */
export function canTestNonNull(e: ts.NonNullExpression): boolean {
  let up: ts.Expression = e;
  while (isAround(up.parent)) up = up.parent;
  const p = up.parent;
  if (ts.isOptionalChain(p) && p.expression === up) return false;
  if (ts.isBinaryExpression(p) && p.left === up && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) return false;
  if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken)) return false;
  if (ts.isTypeOfExpression(p) || ts.isHeritageClause(p.parent)) return false;
  if (ts.isNewExpression(p) && p.expression === up) return false;
  return true;
}
/** The expression in them. */
export const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; };
/** Split a regular expression literal `/source/flags` into its source and flags strings. */
const literalRegexParts = (e: ts.RegularExpressionLiteral): [source: string, flags: string] => {
  const end = e.text.lastIndexOf("/");
  return [e.text.slice(1, end), e.text.slice(end + 1)];
};
/** What stands in parentheses: the same value, and the same reference (`(a.b)()` calls b with a). */
const inParens = (e: ts.Expression): ts.Expression => { while (ts.isParenthesizedExpression(e)) e = e.expression; return e; };
/** The names of what lists all the names that a thing has, and not those alone that are counted. */
/** The array's methods that do nothing with what they are given but put it there, compare it, call it or hand it to what they call. */
/** What an instruction may call something by, and what reads something or stores it. */
/** What methods give that every object has from the library. */
const OF_EACH: ReadonlyMap<string, "bool" | "str"> = new Map([["hasOwnProperty", "bool"], ["propertyIsEnumerable", "bool"], ["toString", "str"]]);
const CALLS: ReadonlySet<string> = new Set(["call", "callm", "callSuper", "new", "super"]), ACCESSES: ReadonlySet<string> = new Set(["get", "getSuper", "index", "set", "setIndex", "update"]);
const PASSING: ReadonlySet<string> = new Set(["push", "unshift", "forEach", "map", "filter", "find", "findIndex", "findLast", "findLastIndex", "some", "every", "reduce", "reduceRight", "flatMap"]);
/** And these, but for where they are to begin. */
const COMPARING: ReadonlySet<string> = new Set(["includes", "indexOf", "lastIndexOf"]);
/** What shows its arguments, and does with them itself what is done with a proxy. */
const SHOWING: ReadonlySet<string> = new Set(["log", "error", "warn", "info", "debug", "dir"].map((k) => `console.${k}`));
/** The collections, whose methods of these names do the same. */
const COLLECTIONS: ReadonlySet<string> = new Set(["Map", "Set", "WeakMap", "WeakSet"]), LOOKED_UP: ReadonlySet<string> = new Set(["get", "set", "has", "add", "delete"]);
const listing: ReadonlySet<string> = new Set(["getOwnPropertyNames", "getOwnPropertyDescriptors", "ownKeys"]);
/** Is a text of JSON read here that the program does not write out? That comes from anywhere, and may have any names in it. */
const readsJson = (n: ts.Node): boolean => {
  if (!ts.isIdentifier(n) || n.text !== "JSON" || !ts.isPropertyAccessExpression(n.parent)) return ts.isIdentifier(n) && n.text === "JSON";
  const f = n.parent, call = f.parent;
  return f.name.text !== "stringify" && !(ts.isCallExpression(call) && call.expression === f && call.arguments.length === 1 && ts.isStringLiteralLike(call.arguments[0]!));
};
/** Is it a variable of the environment that the path leads to, and none of the few names that every object has? */
const isVariable = (path: string): boolean => { const k = /^process\.env\.(\w+)$/.exec(path)?.[1]; return k !== undefined && !(k in Object.prototype); };
/** Is it what a call calls, through parentheses and assertions? */
const isCallee = (e: ts.Expression): boolean => { while (isAround(e.parent) && e.parent.expression === e) e = e.parent; return ts.isCallExpression(e.parent) && e.parent.expression === e || ts.isTaggedTemplateExpression(e.parent) && e.parent.tag === e; };

/** Does the expression give a primitive, whatever is in it? */
const isPrimitive = (e: ts.Expression): boolean => {
  e = bare(e);
  return ts.isStringLiteralLike(e) || ts.isNumericLiteral(e) || ts.isBigIntLiteral(e) || ts.isTemplateExpression(e) || e.kind === K.TrueKeyword || e.kind === K.FalseKeyword || e.kind === K.NullKeyword || ts.isTypeOfExpression(e) ||
    ts.isVoidExpression(e) || ts.isDeleteExpression(e) || ts.isPrefixUnaryExpression(e) || steps(e) || (ts.isBinaryExpression(e) && (NO_STRING.has(e.operatorToken.kind) || e.operatorToken.kind === K.PlusToken));
};

/** The kind of node, for people. (Some kinds have a second name, `LastStatement`, and the number gives that one back.) */
const kind = (n: ts.Node): string => Object.keys(K).find((k) => K[k as keyof typeof K] === n.kind)!;

/** What a name is known by here: its first declaration. (Not its symbol, for which the checker may put another object in
 *  the place while it answers.) */
const key = (s: ts.Symbol): ts.Declaration | undefined => s.valueDeclaration ?? s.declarations?.[0];

/** `tested`: a cast to a class is taken for a test, which throws what is no instance, and so is what a generic function gives
 *  where its type parameter stands for a class. (Then nothing wrong comes past them, and which of them have to be tested is
 *  what the answer says.)
 *  `meets`: code from outside may have got hold of something that the program made. It can say `new` to a function then, delete
 *  what an instance has had from the beginning on, and change something between a test and what the test is asked for. Few
 *  programs let anything out, and for the others all of that would cost time and proofs: so the lowering takes for granted
 *  that nothing gets there, and the certificate, which holds all that does, says whether the program has to be written again.
 *  `strangers`: there is code that nobody knows, of a module outside of the program or behind a proxy. What comes from outside
 *  need not be the library's then: a method of the name `map` may do anything with what it is given, and what is made there may
 *  inherit from a class's prototype. Whether there is some the lowering finds out itself.
 *  `puts`: the program puts something on a thing from outside. That may be a function of the library's, which there is once, and which
 *  the program finds by another way as well: with `[].push.k = v` something stands under `Array.prototype.push.k`. As with `meets` it is
 *  taken for granted at first that it does no such thing.
 *  `equips`: the program does so itself, and not only something from outside that it calls for another such thing: then what comes from outside may have
 *  a method of the program's under a name that the library's things have.
 *  `owns`: the program gives an array something under a name that every array has from the library, or under a text that nobody knows,
 *  which may be such a name. Then what a method is called for calls what stands there as well, and so does whoever makes a text of
 *  an array. Few programs do that, and none is taken to.
 *  `bases`: the classes that stand where a class extends something that the text does not name as one (`extends mixin(B)`), by where the
 *  two begin (`based`), or by the name of the library's; `FUNCTION` for every function that `new` makes something of; and "" for all that cannot be extended, where that throws. The certificate
 *  says which they are. For another that gets there as well as a single one the kernel has no rule, and where there are several the
 *  certificate is asked for others (`strayBases` in src/check.ts): so nothing depends on this being right.
 *  `adds`: where decorators have given functions that run with an instance, or with a class, before that has all of its fields: those of the methods
 *  of a class before it has the first, and those of a field with that. Most decorators do no such thing.
 *  `common`: the names under which the program puts something on one of the library's own things, or on one of its classes and their
 *  prototypes: everything may have it from there (`withCommon`). The certificate says which they are, and for one that is not among them the
 *  kernel has no rule. */
/** (`classes`: only what is typed by classes is asked for, and only that it is an instance of one: undefined and null go through.) */
/** (`first`: what is plainly none of what a type allows goes no further: src/first.ts.) */
/** (`allApart`: every function is taken for one whose types say nothing, for a test that compares it with what has none.) */
/** (`touched`: it puts something on what a caller hands over as `unknown`, which may be handed over twice.) */
export interface Meant { touched?: boolean; first?: boolean; allApart?: boolean; tested?: boolean; library?: boolean; classes?: boolean; meets?: boolean; strangers?: boolean; puts?: boolean; equips?: boolean; owns?: boolean; protoIndexed?: boolean; adds?: ReadonlySet<number>; strays?: boolean; heard?: Told | undefined; marked?: boolean; unfollowed?: boolean; bases?: Bases; common?: ReadonlySet<string> }
/** (`marked`: the program puts something under a name on a promise, memory or an array of numbers that a caller has handed over.) */
/** Is a symbol that whoever calls the module hands over the name of something here? It may be any of the language's: one that the program names
 *  itself, where something is read by it, and any at all, where something is stored. */
export type Told = "read" | "stored";
const STORING_BY_NAME: ReadonlySet<string> = new Set(["setIndex", "defineIndex", "accessorIndex"]);
/** How the names of an object were listed (`keyOfItself`). */
type Listed = "own" | "listed" | "all";
export type Bases = ReadonlyMap<number, readonly string[]>;
export const FUNCTION = "(function)";
/** How `Bases` calls a class of the program's: by where it begins, and by which of its parents, if it has several. */
export const based = (pos: number, copy: number): string => `${pos} ${copy}`;
export function lower(program: ts.Program, file: ts.SourceFile, meant: Meant = {}): Lowered {
  const l = new Lowering(program, file, meant), made = l.run();
  return l.strange && !meant.strangers ? new Lowering(program, file, { ...meant, meets: true, strangers: true }).run() : made;
}

/** `[].slice`, `"".trim`, `({}).toString`: a literal with nothing of its own has the method from the library. */
function methodOfLiteral(e: ts.PropertyAccessExpression): string | undefined {
  const o = inParens(e.expression);
  const of = ts.isArrayLiteralExpression(o) && !o.elements.length ? "Array" : ts.isObjectLiteralExpression(o) && !o.properties.length ? "Object" :
    ts.isStringLiteralLike(o) ? "String" : ts.isNumericLiteral(o) ? "Number" : undefined;
  const path = of && `${of}.prototype.${e.name.text}`;
  return path !== undefined && borrowed.has(path) ? path : undefined;
}
/** `({}).constructor`, `[].constructor`: a literal with nothing of its own has the function that made it, for nothing can be stored where it finds
 *  that. */
function makerOfLiteral(e: ts.PropertyAccessExpression): string | undefined {
  const o = inParens(e.expression);
  return e.name.text !== "constructor" ? undefined : ts.isArrayLiteralExpression(o) && o.elements.length === 0 ? "Array" : ts.isObjectLiteralExpression(o) && o.properties.length === 0 ? "Object" :
    ts.isStringLiteralLike(o) ? "String" : ts.isNumericLiteral(o) ? "Number" : undefined;
}
/** May the program have it by a name that it gives itself? Of those that change what is known of everything (`Object.setPrototypeOf`) it is asked by their
 *  path where they are. */
const mayBeTaken = (path: string): boolean => TAKEN.test(path) || borrowed.has(path) || !/^(Object|Reflect|Function|Symbol|Proxy|Error|Promise|globalThis)\b|\.prototype\b/.test(path);
/** `Symbol.species` as the name of a member of a literal, or as that whose descriptor is asked for. The library asks the constructor of an array, a
 *  promise, a buffer or a pattern for it, and those have the library's own, or there is no rule: there it is a symbol like any other. */
const isSpecies = (path: string | undefined, e: ts.Node): boolean => path === "Symbol.species" &&
  (ts.isComputedPropertyName(e.parent) ? ts.isObjectLiteralExpression(e.parent.parent.parent) : ts.isCallExpression(e.parent) && e.parent.arguments[1] === e && /\bgetOwnPropertyDescriptor$/.test(e.parent.expression.getText()));
const classDef = (name: string): LibraryClass | undefined => libraryClasses.get(name) ?? nodeClasses.get(name);
const isKnownClass = (name: string | undefined): boolean => name !== undefined && (libraryClasses.has(name) || nodeClasses.has(name));
/** Is it the name of an array of numbers, or of bigints? */
const BIGINTS = ["BigInt64Array", "BigUint64Array"], isNumbers = (name: string): boolean => name === "Buffer" || NUMBERS.includes(name) || BIGINTS.includes(name);
/** Is it the prototype of one of the library's classes? It has what it has as any class's does. */
const isTheirs = (path: string | undefined): boolean => path?.endsWith(".prototype") === true && isKnownClass(path.slice(0, -".prototype".length));
/** Is it one of the language's that is no class's here, to which nothing leads as if it came from outside? What stands under `prototype` in
 *  a function without a rule does, and what a program puts there would not be found here. */
const isSharedPrototype = (path: string): boolean => { const of = /^(\w+)\.prototype$/.exec(path)?.[1]; return of !== undefined && !isKnownClass(of) && OF_THE_LANGUAGE.test(path) && kindThere(path) !== "undefined" && isKnown(of); };
/** What every function has from the library to be called with a `this` that is given to it. */
type Receiving = "call" | "apply" | "bind";
const isReceiving = (k: string | undefined): k is Receiving => k === "call" || k === "apply" || k === "bind";
/** Is what stands there called with a `this` that is given to it (`f.call(o)`, `Reflect.apply(f, o, [])`)? */
function isReceived(e: ts.Expression): boolean {
  while (isAround(e.parent)) e = e.parent;
  const p = e.parent;
  if (ts.isPropertyAccessExpression(p)) return p.expression === e && isReceiving(p.name.text);
  return ts.isCallExpression(p) && p.arguments[0] === e && ts.isPropertyAccessExpression(p.expression) && p.expression.name.text === "apply" && ts.isIdentifier(p.expression.expression) && p.expression.expression.text === "Reflect";
}
/** What the class extends. */
const extendedBy = (d: ts.ClassLikeDeclaration): ts.Expression | undefined => d.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0]?.expression;
/** Does it give a value back anywhere, as a constructor may? */
const givesInside = (s: ts.Node): boolean => (ts.isReturnStatement(s) ? s.expression !== undefined : !isFunction(s) && !ts.isClassLike(s) && (ts.forEachChild(s, (c) => givesInside(c) || undefined) ?? false));
/** Is the name written somewhere in the class, or in the member, other than where that gets it, and not as a type's? */
const namesWithin = (n: ts.ClassLikeDeclaration | ts.ClassElement, is: (e: ts.Identifier) => boolean): boolean => { const walk = (e: ts.Node): boolean => (ts.isIdentifier(e) ? e !== n.name && !ts.isPartOfTypeNode(e) && is(e) : ts.forEachChild(e, (c) => walk(c) || undefined) ?? false); return walk(n); };
/** Is something assigned in it? */
const storesInside = (s: ts.Node): boolean => (ts.isBinaryExpression(s) && s.operatorToken.kind === K.EqualsToken) || (!isFunction(s) && (ts.forEachChild(s, (c) => storesInside(c) || undefined) ?? false));
/** Can the statement leave the function before its end? */
const leavesInside = (s: ts.Node): boolean => ts.isReturnStatement(s) || (!isFunction(s) && (ts.forEachChild(s, (c) => leavesInside(c) || undefined) ?? false));

/** Does the program ask for what has the name, and do anything with it? */
function isAskedFor(n: ts.Node): boolean {
  let p = n.parent;
  if (ts.isPropertyAccessExpression(p) && ts.isCallExpression(p.parent) && p.parent.expression === p) p = p.parent;
  return (!ts.isIdentifier(n) || ts.isPropertyAccessExpression(n.parent) || ts.isObjectBindingPattern(p.parent)) && !ts.isExpressionStatement(p.parent);
}

/** What a constructor makes, as far as it has come: the fields that it has, and those of them that hold the thing itself, or another
 *  that is being made. */
interface Growing { of: ts.ClassLikeDeclaration; names: Set<string>; holding: Set<string> }
interface Constructed extends Growing { whole: boolean }
/** A decorator: the function, and what it is called for. */
interface Decorating { f: number; on: number; at: ts.Decorator }
/** What a decorator has given: the function, and undefined where it has given none. */
interface Gave { f: number; none: number }
/** The thing being made that the expression stands for; or null: it may be kept, and nothing be done with it. */
type Stands = (e: ts.Node) => Growing | null | undefined;

/** The library's classes that make what is of the type, where that has a name of its own. */
const INSTANCES: Readonly<Record<string, string[]>> = { ReadonlyMap: ["Map"], ReadonlySet: ["Set"], Generator: [GENERATOR], AsyncGenerator: [ASYNC_GENERATOR], IterableIterator: [EACH, HELPER, GENERATOR], IteratorObject: [EACH, HELPER, GENERATOR], ArrayIterator: [EACH], MapIterator: [EACH], URLSearchParamsIterator: [EACH], HeadersIterator: [EACH], SpecIterableIterator: [EACH], FormDataIterator: [EACH], SetIterator: [EACH], RegExpStringIterator: [EACH] };
class Lowering {
  private checker: ts.TypeChecker;
  private readonly program: ts.Program;
  private readonly file: ts.SourceFile;
  private readonly fns: Fn[] = [];
  private readonly classes: Class[] = [];
  private readonly shapes: string[][] = [[]];
  private readonly shapeIds = new Map<string, number>([["", 0]]);
  private readonly places: Place[] = [];
  private readonly at: ts.Node[][] = [];
  private readonly valueOf = new Map<ts.Node, number>();
  private readonly fnOf = new Map<ts.Node, number>();
  private readonly pairs = new Map<ts.Node, readonly [get: number, set: number]>();
  private readonly classOf = new Map<ts.Node, number>();
  /** The classes' declarations, by their numbers. */
  private decls: ts.ClassLikeDeclaration[] = [];
  private readonly makers = new Map<ts.Node, "obj" | "arr">();
  /** The object that `arguments` is in a function, and where the program names it first; and of every name of it that one. */
  private readonly handed = new Map<number, { by: ts.Node; q: number }>();
  private readonly argumentsAt = new Map<ts.Node, ts.Node>();
  private readonly tested: boolean;
  private readonly allApart: boolean;
  private nonNullId: number | undefined;
  private readonly neverReturnsCache = new Map<ts.FunctionDeclaration, boolean>();
  private readonly meets: boolean;
  private readonly bases: Bases;
  private readonly extending = new Map<number, number>();
  private readonly belowFunctions = new Set<number>();
  /** And of those above which something of the library's stands that nobody has read (`UNREAD`). */
  private readonly belowUnread = new Set<number>();
  /** Of the classes that are made with a function above them, by their numbers, the place of what that may be. */
  private readonly aboveIs = new Map<number, number>();
  /** And the places of those classes, each with that of the function. */
  private readonly belowAt = new Map<number, [number, ts.Node]>();
  private readonly circles = new Map<number, readonly number[]>();
  private readonly strangers: boolean;
  private readonly puts: boolean;
  private readonly equips: boolean;
  private readonly replaces: boolean;
  private readonly everywhere: ReadonlySet<string>;
  /** Where the values stand that the program has put there under each of these names, and the functions of the accessors. */
  private readonly commons = new Map<string, Common>();
  /** Has it come upon code that nobody knows? */
  strange = false;
  /** Has it taken a method for that of a hash of Node's? */
  private hashed = false;
  /** Has the program got one of `FILLING`, to call it with a `this` of its own? */
  private fills = false;
  /** For tests of a class that are not written in the program: where its values stand, and where each statement has put one. */
  private readonly classPlaces = new Map<number, number>();
  private readonly classValues = new Map<number, number>();
  private readonly library = new Set<number>();
  /** The place and the number of each class of the library's that the program names. */
  private readonly libraryPlaces = new Map<string, number>();
  private readonly libraryPlaceNames = new Map<number, string>();
  private readonly libraryIds = new Map<string, number>();
  private readonly standIns = new Map<string, number>();
  private poolBuf: number | undefined;
  /** The library's classes that the program names anywhere. */
  private readonly libraryNames = new Set<string>();
  /** The library's symbols that the program names, by their names here, and those of them that it can put under another name. */
  private readonly symbols = new Set<string>();
  private readonly aliased = new Set<string>();
  /** Does it name `bind`? Does it give something an accessor by a descriptor under a name that is worked out? */
  private binds = false;
  /** And by its types that of a function? (If a type lies here there is no rule for `new` of what it gives.) */
  private bindsOne = false;
  /** Under which of these names the program or a type of its may have something of its own. */
  private readonly otherwise = new Set<string>();
  private describes = false;
  private callableAt: number | undefined;
  private redefines = false;
  /** Has every descriptor of a length a `value`, as one can see? */
  private sized = true;
  /** Has a class a static `name`? */
  private staticName = false;
  /** And another length. */
  private staticLength = false;
  /** What `Object.assign` puts into an object that is written there: under which names its arguments surely have something. */
  private readonly assigning = new Map<ts.CallExpression, { to: number; from: ts.Expression; ks: string[] }[]>();
  /** Names that something has of which a spread may know nothing: what has been defined so and not said to be enumerable. */
  private readonly hidden = new Set<string | undefined>();
  /** Does the program throw anything itself? */
  private throws = false;
  /** Does it make anything the prototype of something, and by `x.__proto__ = y`? */
  private relinks = false;
  /** May something with a class get the prototype of all objects? */
  private tops = false;
  private storesProto = false;
  /** Does it say `new` to something that is not named as a class, or ask that for its `prototype`? (If not, its functions have no
   *  rule for that, and cost nothing.) */
  private constructs = false;
  private asking: Asking | undefined;
  private readonly bornOf = new Map<ts.ClassLikeDeclaration, ReadonlySet<string>>();
  private readonly membersOfClass = new Map<ts.ClassLikeDeclaration, Map<string, ts.Declaration[]>>();
  /** The names of the properties that the program deletes somewhere. */
  private readonly deleted = new Names();
  /** The places of the constants that tests ask for, by the function that asks. */
  private readonly asked = new Map<string, number>();
  /** Interned declared types table (index 0 is always `["any"]`). */
  private readonly types: Ty[] = [["any"]];
  private readonly typeKey = new Map<string, number>([['["any"]', 0]]);
  private readonly typeNames = new Map<number, string>([[0, "any"]]);
  private readonly tsTypeIds = new Map<ts.Type, number>();
  private readonly libraryMode: boolean;
  private readonly onlyClasses: boolean;
  /** The object and the index of a member access that has been read: what `x.n += 1` stores goes to the same. */
  private readonly parts = new Map<ts.Node, { object: number; index?: number }>();
  // (these are kept by `key`)
  private readonly classIds = new Map<ts.Declaration | undefined, number>();
  private readonly classBegins = new Map<number, number>();
  /** Of a class that extends one of several, all of its numbers, one for each of those: it has all but its parent in common. */
  private readonly copies = new Map<number, readonly number[]>();
  /** The class that each extends, as the text names it: only what a type asks for is found by it. */
  private readonly extended = new Map<number, number>();
  /** The classes whose constructor returns something, and those below them: what it returns `new` gives, and `super(...)`. */
  private readonly returning = new Set<number>();
  /** The place of `this` in the constructors in which that may be such a thing. */
  private readonly thisOf = new Map<ts.Node, number>();
  private readonly variables = new Map<ts.Declaration | undefined, number>();
  /** The other way round: what stands at a variable's place. */
  private readonly declaredAt = new Map<number, ts.Declaration>();
  /** The names of what is declared as a function and as a `var` (`oneVariable`). */
  private readonly redeclared = new Set<ts.Node>();
  /** Active array bounds (`i < arr.length`, `len <= arr.length`, `arr.length >= min`) in the current control-flow scope. */
  private bounds: Bound[] = [];
  /** Bounds-checked array reads to verify for intervening length/property mutations in `settle()`. */
  private readonly bounded: Bounded[] = [];
  /** Bounds-checked array writes to verify for intervening length/property mutations in `settle()`. */
  private readonly boundedWrites: BoundedWrite[] = [];
  /** Bounds-checked array `.length = n` truncations to verify for intervening length/property mutations in `settle()`. */
  private readonly boundedLengths: BoundedLength[] = [];
  /** True while computing the `wild` heuristic set (avoids re-entering `methodDispatchFor` before `wild` is complete). */
  private buildingWild = false;
  /** True while emitting instructions from `src/library.ts` via `out().emit`. */
  private inLibEmit = false;
  private readonly direct = new Set<Instr>();
  private readonly byCallers = new Set<Instr>();
  private readonly libraryBy = new Map<Instr, string>();
  /** Is it being written what an expression of the program calls itself? */
  private calling = false;
  /** Which of the library's functions is being written out? */
  private writtenFor: string | undefined;
  private emitCall(i: Instr, e: ts.Node): void { this.itself(true, () => this.emit(i, e)); }
  private itself(so: boolean, write: () => void): void { const was = this.calling; this.calling = so; try { write(); } finally { this.calling = was; } }
  private emitFor(i: Instr, name: string, e: ts.Node): void { this.inName(name, () => { this.emit(i, e); }); }
  /** What `write` writes the library does in its function by that name. */
  private inName<T>(name: string | undefined, write: () => T): T { const was = this.writtenFor; this.writtenFor = name; try { return write(); } finally { this.writtenFor = was; } }
  /** Library-emitted `call` instructions (e.g. `byItsSymbol`, `replaces`, `ownly`, `serialized`). */
  private readonly libCallInstrs = new Set<Instr>();
  /** `assume` instructions emitted by `instead()` for constructor-returned objects. */
  private readonly insteadInstrs = new Set<Instr>();
  /** Settle-time precomputed program maps (built once before `settle()` emits fallback instructions). */
  private settleState: {
    allWriters: Map<number, { fn: number; instr: Instr; node: ts.Node }[]>;
    fnCache: Map<number, ResolvedFns | null>;
    freshLiteralDefines: Set<Instr>;
    fnClass: Map<number, number>;
    ctorSelfFresh: Set<number>;
    returnsFresh: Set<number>;
    freshInfoCache: Map<string, FreshInfo>;
    preExistingCache: Map<string, boolean>;
  } | undefined;
  /** Lazily computed map from `FnId` to the parameter indices that can flow into a `paramCall`. */
  private calledParamsMap: Map<number, Set<number>> | undefined;
  /** Per-function collapsed direct guard (guards + theirs + accessed + rare), computed lazily at most once per `FnId`. */
  private readonly fnOwnGuards = new Map<number, Guard | null>();
  /** Memoized `summary()` for parameter-instantiated calls, keyed by `fn:envKey`. */
  private readonly fnSummaries = new Map<string, Summary>();
  /** Memoized class-disjointness guards for `(targetPlace, fn, cls, truth)`. */
  private readonly clsGuards = new Map<string, Guard>();
  /** Unified flow-sensitive reaching values for locals and 1-level properties in the active function/module body. */
  private flow: FlowEnv | undefined;
  /** False while lowering syntactically unreachable statements (still lowered for `take()`, without polluting live joins). */
  private flowLive = true;
  /** Enclosing function or module (`owner(...)` target) for `this.flow`. */
  private flowRoot: ts.Node | undefined;
  /** Stack of enclosing `try` frames collecting states from which throws may enter `catch` / `finally`. */
  private flowTryStack: FlowEnv[][] = [];
  /** Monotonic per-local write counter so `b.k = (b = other, v)` detects receiver mutation during RHS evaluation. */
  private readonly flowEpoch = new Map<number, number>();
  /** Per-function cache of `isFlowLocal(q)`. */
  private flowLocalCache = new Map<number, boolean>();
  private keptCache = new Map<number, boolean>();
  /** The variables that others may assign of which something has been taken to be known somewhere. */
  private readonly kept = new Set<number>();
  /** The instructions that only ask what a field holds, and may call a getter for it: nothing of that happens where the program runs. */
  private readonly onlyAsks = new Set<Instr>();
  /** The calls of what a timer, a promise or an event calls: they stand where it is handed over, and run when all that runs there is over (`Out.waits`). */
  private readonly postponed = new Set<Instr>();
  /** Condition split `{ t, f }` produced by lowering a boolean expression (`!`, `&&`, `||`, `?:`, `,`, parens). */
  private lastCond: { node: ts.Expression; t: FlowEnv | null; f: FlowEnv | null } | undefined;
  /** Outermost enclosing loop start position inside the active function (`-1` when not inside any loop). */
  private flowLoopStart = -1;
  /** The variables from around the function that nothing assigns any more once it has been made. */
  private settled: ReadonlySet<number> = new Set();
  /** Reaching values at the start of the active block, inherited by hoisted `FunctionDeclaration`s. */
  private flowKnown: FlowEnv | undefined;
  /** Monotonic counter assigning a unique ID to each partitioning control-flow split (`if`, `&&`, `||`, `??`, `switch`). */
  private flowSplitId = 0;
  /** Latest property access AST node lowered for each canonical path place `q` (for attributing synthetic narrowing reads). */
  private readonly lastPathNode = new Map<number, ts.Node>();
  /** Cached fresh unescaped local array info, keyed by declaration. */
  private readonly freshArrCache = new Map<ts.Declaration, { alloc: { from: number; tests: readonly ts.Node[]; region: readonly ts.Node[] }; guards: readonly Guard[]; alwaysEscaped: boolean; escapes: ts.Node[] } | null>();
  /** Region for each local `const` array declaration that may be checked as a fresh unescaped array. */
  private readonly declRegion = new Map<ts.Declaration, { tests: readonly ts.Node[]; region: readonly ts.Node[] }>();
  /** Cached per-function map of local `let`/`const` declarations proved to hold only non-negative integers (with any required guards). */
  private readonly nonNegIntCache = new Map<string, ReadonlyMap<ts.Declaration, { guards: readonly Guard[]; needsProtoSafe: boolean }>>();
  /** Memoized interprocedural summary: parameter indices required to be non-negative integers so every return of `fn` is a non-negative integer. */
  private readonly fnNonNegReturnCache = new Map<ts.FunctionLikeDeclaration, { reqParams: readonly number[] } | null>();
  /** Where each variable is assigned after its declaration. */
  private readonly assigned = new Map<ts.Declaration | undefined, ts.Node[]>();
  /** How many variables, functions, classes and enums the file declares by each name. */
  private readonly names = new Map<string, number>();
  private readonly enumsAsValues = new Set<ts.Declaration | undefined>();
  /** Those that are asked for something else than one of their members by its name, and the member accesses that store or delete. */
  private readonly enumsAsObjects = new Set<ts.Declaration | undefined>();
  private readonly overwritten = new Set<ts.Node>();
  /** Is `import.meta` asked for more than where the module is, or stored on? */
  private metaGoes = false;
  /** Does the global object go anywhere where one does not see what is asked of it? And what the program puts there by names of its own. */
  private globalGoes = false;
  private ownGlobals: number | undefined;
  /** Has the program namespaces? And in how many of them is what is being written? */
  private spaces = false;
  private within = 0;
  /** The names that have an accessor somewhere: a method called by such a name may be what a getter gives. */
  private readonly accessors = new Names();
  /** Of these, those that something may have a setter for. */
  private readonly settable = new Names();
  /** The classes that have an accessor of the name for their instances; and the names that something else has one of, or a class
   *  that works them out. */
  private readonly classAccessors = new Map<string, ts.ClassLikeDeclaration[]>();
  private readonly looseAccessors = new Names();
  /** Memoized purity & round-trip setter analysis for class accessors keyed by property name. */
  private readonly accessorPurityCache = new Map<string, AccessorPurity>();
  /** The places that get what of a value is an instance of the library's, when all of its classes are there. */
  private readonly theirs: { fn: number; node: ts.Node; v: number; d: number }[] = [];
  /** What puts something under a name that is worked out; and what Node shows. */
  private readonly worked: { fn: number; node: ts.Node; i: Instr }[] = [];
  private readonly shown: { fn: number; node: ts.Node; vs: readonly number[]; stand: number | undefined }[] = [];
  /** Has one of them an index for its name? */
  private numbered: boolean | undefined;
  private borrowedArrays = false;
  private userProto = false;
  private computedProtoMembers = false;
  private readonly protoIndexed: boolean;
  private readonly adds: ReadonlySet<number>;
  private readonly added: [at: number, q: number][] = [];
  private readonly strays: boolean;
  /** (See `Told`. And the places of the names for which nobody knows that, where they may be symbols) */
  private readonly heard: Told | undefined;
  private readonly marked: boolean;
  private readonly namedBy: Record<Told, number[]> = { read: [], stored: [] };
  private readonly copiedFrom: number[] = [];
  /** What the calls of `Object.getOwnPropertyDescriptors` were given. */
  private readonly describedAt = new Map<ts.Node, number>();
  private allowBornMethods = true;
  /** Has a constructor been looked at that calls methods of what it makes? */
  private usesMethods = false;
  private readonly internalProtoGets = new Set<number>();
  private linksStayCache: boolean | undefined;
  private protoIdxPlace: number | undefined;
  private stackGivenAt: number | null | undefined;
  private readonly protoGuardFn: Guard = () => this.protoIndexedGuard();
  private wildOnes: Set<number> | undefined;
  /** The methods of the program's classes by their names. */
  private methods: Map<string, { name: string; cls: number; fn: number }[]> | undefined;
  private readonly prototypeMethods = new Map<ts.PropertyAccessExpression, string>();
  /** The variables whose value is called somewhere with a `this` that is given to it (`push.call(xs, 1)`). */
  private readonly receiving = new Set<ts.Declaration>();
  /** Those of the names that no text spells which is made as it runs that it has all the same: written out, or out of a list. It may
   *  store something under them. */
  private readonly unmade = new Set<string>();
  /** May the program make an object that inherits from nothing? */
  private bares = false;
  /** Where the program first has a prototype of the library's that is no class's here (`Array.prototype`), as a value. */
  private prototypeAt: ts.Node | undefined;
  private readonly saidByName = new Set<ts.Node>();
  private readonly resultless = new Set<number>();
  /** Has the program such a prototype, or another of the library's own things, in any other way? (`x.constructor` is one.) */
  private owns = false;
  /** What functions without a rule here have been given; and what the traps of a proxy give (`asked`). */
  private readonly lent: { fn: number; node: ts.Node; args: readonly number[]; asked: boolean }[] = [];
  /** The objects that the program makes below something that is none of its own (`below`). */
  private readonly belowTheirs: { fn: number; node: ts.Node; made: number; from: number }[] = [];
  /** Does it make proxies? */
  private proxies = false;
  /** Is what is done with each of them followed (src/proxies.ts)? Not where one is made otherwise than by `new Proxy(to, by)`, nor where one has
   *  got somewhere where there is no rule for it. */
  private follows: boolean;
  /** Does it write out a name by which one gets at a class's prototype? */
  private prototypes = false;
  /** Where something is stored by what stands in brackets. */
  private readonly targets = new Set<ts.Node>();
  /** Where nothing is stored but a primitive, whatever it is made of. */
  private readonly plainly = new Set<ts.Node>();
  /** Which of `process` and `process.argv` stand somewhere as values. */
  private readonly processBy = new Set<string>();
  /** The places of what the library has made once, by its name. */
  private readonly onceMade = new Map<string, number>();
  private looked = false;
  private readonly enums = new Map<ts.Declaration | undefined, Map<string, string | number> | undefined>();
  private readonly seen = new Set<ts.Node>();
  /** Does Node run the program only with its own translation of enums and parameter properties, and is it a module by its
   *  text? */
  private transformed!: boolean;
  private isModule!: boolean;
  // where the code is being written
  private fn = 0;
  private self = 0;
  /** The class whose constructor it is. */
  private making: number | undefined;
  /** What `super` names: the class above, with the place of its value, and whether that itself is meant (in what is static). If
   *  not, it is what the class's prototype inherits from, or the object of the literal that the method stands in (`home`). */
  private above: { parent: number | null; value: number | null; fixed: boolean; home: ["class" | "object", number] } | undefined;
  /** The refined copies in force, innermost last, and how many of them were where the block began. */
  private refined: Refined[] = [];
  /** The properties that tests have asked, by the function, the variable and the name; what each stands for; and from where
   *  each has been read already. */
  private readonly paths = new Map<string, number>();
  private readonly pathOf = new Map<number, PathOf>();
  private readonly pathsRead = new Set<string>();
  /** Where in the text each variable is named, and each property of one by its names: `x`, `x.k`, `this.k.l`. */
  private readonly mentions = new Map<string, number[]>();
  private readonly saidOfConditions = new Map<ts.Node, Map<boolean, Facts>>();
  /** Where a property has been read as a test had let it through (`settle`); what is deleted; and what each function does. */
  private readonly again: Again[] = [];
  private readonly deletes = new Map<number, { node: ts.Node; name: string | undefined }[]>();
  /** What is asked for something without an instruction that says so: the calls, and what `in`, `instanceof` and a `for`..`in` look
   *  into. */
  private readonly looks = new Map<number, { node: ts.Node; of: number | undefined }[]>();
  private oursAt: number | undefined;
  private handedBackAt: number | undefined;
  private backAt: number | undefined;
  /** The signatures of the program's own that each type of a function stands for (`--library`); and those that stand for others too. */
  private readonly signed = new Map<number, Set<ts.Signature>>();
  private readonly unsigned = new Set<number>();
  /** Which type a type was made of that says more of what the library's types are (`contract`). */
  private readonly madeOf = new Map<number, number>();
  private readonly theirsOf = new Map<number, number>();
  /** For each of these that somebody asks about, the place where something stands when it may happen; what the program stores in the
   *  functions that somebody asks about, and into what; and what it gives its things and the library's for them to find: an
   *  accessor, a prototype. */
  private readonly rare = new Map<Rare, number>();
  private readonly stores: { fn: number; node: ts.Node; by: number; to: number }[] = [];
  private readonly foundThere: { fn: number; node: ts.Node; by: number; to: number }[] = [];
  private readonly effectsOf = new Map<number, Effect[]>();
  private readonly summaries = new Map<Effect, Summary>();
  private readonly storing = new Map<number, Stored | undefined>();
  private readonly sharedBy = new Map<Guard, number>();
  /** The functions that choose by a number what they make; who hands one of its own on to which; and which functions have a
   *  `new`. */
  private readonly choosing = new Set<number>();
  /** In a generator function, the place of its object; and is it an async generator? */
  private generator: number | undefined;
  private asyncGenerator = false;
  /** The place of every promise that is made. */
  private everyPromise: number | undefined;
  /** What a cast that has been read asks, by the cast. */
  private readonly claims = new Map<ts.Node, number>();
  /** In an async function, its promise and the functions that settle it. */
  private waiting: { p: number; resolve: number; reject: number } | undefined;
  private readonly handsOn: [by: number, to: ts.Node][] = [];
  private readonly withNew = new Map<ts.Node, boolean>();
  private readonly accessedBy = new Map<Effect, Stored & { guard: Guard | undefined }>();
  private readonly guardedStoring = new Map<number, (Stored & { guard: Guard }) | undefined>();
  /** Places for the values of several classes, by the classes. */
  private readonly placesOfAny = new Map<string, number>();
  private known = 0;
  /** The place of what code from outside has got hold of (`gone`), and that of what the library keeps. */
  private goneAt: number | undefined;
  private keepsAt: number | undefined;
  /** What the program deletes something of; and does it hand the function about that does that? */
  private lessenedAt: readonly [number, number] | undefined;
  private nobodysAt: number | undefined;
  private madeAt: number | undefined;
  private targetsAt: number | undefined;
  private sayingAt: number | undefined;

  constructor(program: ts.Program, file: ts.SourceFile, { tested = false, allApart = false, library = false, classes = false, meets = false, strangers = false, puts = false, equips = false, owns = false, protoIndexed = false, adds = new Set(), strays = false, heard, marked = false, unfollowed = false, touched = false, bases = new Map(), common = new Set() }: Meant) {
    this.touched = touched;
    this.bases = bases;
    this.everywhere = common;
    this.program = program;
    this.tested = tested;
    this.allApart = allApart;
    this.libraryMode = library;
    this.onlyClasses = classes;
    this.strangers = strangers;
    this.puts = puts;
    this.equips = equips;
    this.replaces = owns;
    this.protoIndexed = protoIndexed;
    this.adds = adds;
    this.strays = strays;
    this.heard = heard;
    this.marked = marked;
    this.follows = !unfollowed;
    this.meets = this.constructs = meets;
    this.checker = program.getTypeChecker();
    this.file = file;
    this.oneVariable();
  }
  /** `function f() { } var f = 1;` in one function is one variable, and two symbols to TypeScript, which calls it an error: every use of
   *  the name means the function's, so the declarations are taken for that too. */
  private oneVariable(): void {
    const { bindDiagnostics } = this.file as unknown as Record<string, ts.Diagnostic[] | undefined>, one = new Map<ts.Node, ts.Symbol>();
    for (const { start, code } of bindDiagnostics ?? []) {
      const n = code === 2300 ? this.nodeAt(start ?? 0) : this.file, of = n.parent && ts.isBindingElement(n.parent) ? ts.walkUpBindingElementsAndPatterns(n.parent) : n.parent;
      if (!ts.isIdentifier(n)) continue;
      const scope = ts.findAncestor(n.parent, (p) => p !== n.parent && ts.isFunctionLike(p)), s = (scope as { locals?: ts.SymbolTable } | undefined)?.locals?.get(n.escapedText);
      if (!s || s.flags !== ts.SymbolFlags.Function || s.declarations?.length !== 1) continue;
      if (s.declarations[0] === n.parent) this.redeclared.add(n);
      else if (ts.isVariableDeclaration(of) && !(ts.getCombinedNodeFlags(of) & ts.NodeFlags.BlockScoped)) { one.set(n, s); this.redeclared.add(n); }
    }
    // (what a condition says is asked again wherever it is used: a name is asked for twenty times, and TypeScript looks it up each time)
    const { checker } = this, asked = new Map<ts.Node, ts.Symbol | undefined>(one);
    const at = (n: ts.Node): ts.Symbol | undefined => { let s = asked.get(n); if (s === undefined && !asked.has(n)) asked.set(n, (s = checker.getSymbolAtLocation(n))); return s; };
    this.checker = Object.assign(Object.create(checker), { getSymbolAtLocation: at });
  }

  run(): Lowered {
    this.prepare();
    this.looked = true;
    this.take(this.file, this.file.endOfFileToken);
    this.self = this.place("this", "this", this.file);
    this.fns.push({ name: "(module)", self: this.self, params: [], rest: null, ret: this.place("result", "result", this.file), code: [], makes: "nothing" });
    this.at.push([]);
    this.emit(["undef", this.self], this.file);
    this.refuseMisread();
    this.flow = new Map();
    this.flowLive = true;
    this.flowRoot = this.file;
    this.flowTryStack = [];
    this.flowLocalCache = new Map();
    this.keptCache = new Map();
    this.lastCond = undefined;
    this.flowLoopStart = -1;
    this.block(this.file.statements);
    this.flow = undefined;
    this.flowRoot = undefined;
    if (this.throws) {
      // what nobody catches is shown, and whoever reports it may ask for its text: Node does, outside an ES module
      let v = this.temp(this.file);
      this.emit(["catch", v], this.file);
      // (whoever calls a module catches that, and a copy of something of theirs, which they may have thrown themselves, has their methods.
      //  Of an error they ask what Node asks)
      if (this.libraryMode) for (const t of [["made", "literal"], ["made", "outside"], ["arr"]] as Test[]) { const rest = this.temp(this.file); this.emit(["assume", rest, v, t, false], this.file); v = rest; }
      this.coerce(v, this.file);
      this.unfollowed(this.file, [v]);
      uncaught(this.out(this.file), v);
    }
    // (a borrowed shift, splice or reverse can delete an index, including a field
    //  that a class gives every instance before the program can see it)
    if (this.borrowedArrays) {
      for (const c of this.classes) c.born = c.born.filter((k) => !namesElement(k));
      for (let i = 0; i < this.shapes.length; i++) this.shapes[i] = this.shapes[i]!.filter((k) => !namesElement(k));
    }
    this.showThemselves();
    this.complete = true;
    this.sayLinks();
    if (this.usesMethods && !this.protoSafe()) {
      this.allowBornMethods = false;
      this.bornOf.clear();
      for (const [decl, c] of this.classOf) {
        if (!ts.isClassLike(decl)) continue;
        const b = [...this.born(decl)];
        for (const copy of this.copiesOf(c)) this.classes[copy]!.born = this.borrowedArrays ? b.filter((k) => !namesElement(k)) : b;
      }
    }
    this.settle();
    this.refuseTheRest();
    // (what is an instance of the library's, now that all of its classes are there: an array of numbers and what comes from
    //  outside are the library's too)
    // (where the program gives something another prototype, all that has got one may be an instance of any class. So each class of the
    //  library's has a mark for its instances, which nothing else finds)
    const mark = this.relinks && this.theirs.length && this.libraryIds.size ? this.place("", "value", this.file, undefined, 0) : undefined;
    if (mark !== undefined) this.writing(0, () => {
      this.emit(["const", mark, "sym", THEIRS], this.file);
      for (const c of this.libraryIds.values()) { const home = this.temp(this.file); this.emit(["home", home, c], this.file); this.emit(["preset", home, THEIRS, mark], this.file); }
    });
    for (const { fn, node, v, d } of this.theirs) this.writing(fn, () => {
      let thing = v;
      // (what is made as an object is none, whatever it inherits from)
      if (this.relinks) this.emit(["assume", thing = this.temp(node), v, ["made", "literal"], false], node);
      const its = mark === undefined ? d : this.temp(node);
      for (const c of this.libraryIds.values()) this.emit(["assume", its, thing, ["inst", this.classPlace(c, node)], true], node);
      if (mark !== undefined) this.emit(["assume", d, its, ["tag", THEIRS, mark], true], node);
      for (const m of ["numbers", "outside"] as const) this.emit(["assume", d, v, ["made", m], true], node);
    });
    const hint = this.symbols.has(TO_PRIMITIVE) ? [this.place("", "value", this.file, undefined, 0)] : [];
    for (const q of hint) this.writing(0, () => { for (const k of ["string", "number", "default"]) this.emit(["const", q, "str", k], this.file); });
    // (and what they are given of the library's own they have got hold of, as any code has)
    for (const { fn, node, args, asked } of this.lent) if (this.prototypeAt || (asked && this.owns)) this.writing(fn, () => { this.unfollowed(node, args); holding(this.out(node), args); });
    // (what every array inherits from has methods that put something on what they are called for: they do with it what code from outside
    //  does)
    if (this.prototypeAt) for (const { fn, node, made, from } of this.belowTheirs) this.writing(fn, () => {
      const own = this.temp(node);
      this.emit(["assume", own, from, ["made", "shared"], true], node);
      this.emit(["lib", this.temp(node), [where(this.out(node), made, own)]], node);
    });
    this.letImport();
    this.emitLibraryEntry();
    this.leave();
    this.foundAbove();
    this.writing(0, () => this.refuseUnfound());
    for (const [c, cs] of this.ctorsOf) for (let d = 0; d < this.classes.length; d++) if (this.isBelow(d, c)) cs.push(...[...this.copiesOf(d)].filter((e) => !cs.includes(e)));
    for (const cs of this.everyCtor) for (const [d, { library }] of this.classes.entries()) if (!library) cs.push(d);
    for (const [names, cs] of this.instancesOf) cs.push(...names.flatMap((k) => { const c = this.libraryIds.get(k); return c === undefined ? [] : [c]; }));
    this.sayApart();
    this.sayPrimitives();
    if (this.onlyClasses) for (const [id, q] of this.places.entries()) {
      const cs = this.classGoalsOf(q.goal);
      this.places[id] = { ...q, goal: cs?.length ? this.unionTy([this.internTy(["cls", cs], cs.map((c) => this.classes[c]!.name).join(" | ")), this.internTy(["undef"], "undefined"), this.internTy(["null"], "null")]) : undefined };
    }
    const whole = this.onlyClasses ? new Map<number, number>() : this.whole();
    if (this.follows) { this.loseProxies(); this.behindToo(); }
    const out = this.gone, kept = this.libraryMode ? this.back : this.keeps;
    this.writing(0, () => {
      this.emit(["undef", out], this.file);
      this.emit(["undef", this.keeps], this.file);
      if (this.meets) this.fromOutside(out, this.keeps);
      if (kept !== this.keeps) this.emit(["copy", kept, this.keeps], this.file);
    });
    return { program: { fns: this.fns, classes: this.classes, home: this.places.map((p) => p.home), hint, out, kept, given: this.libraryMode ? this.handedBack : out, shapes: this.shapes, types: this.types }, places: this.places, at: this.at, valueOf: this.valueOf,
      fnOf: this.fnOf, direct: this.direct, hashed: this.hashed, byCallers: this.byCallers, libraryBy: this.libraryBy, pairs: this.pairs, classOf: this.classOf, copiedFrom: this.copiedFrom, strays: this.strays, heard: this.heard, marked: this.marked, handedOver: this.handedOver.map(({ all }) => all), namedBy: this.namedBy, follows: this.follows, unreadAbove: new Set([...this.aboveIs.keys()].flatMap((c) => [...this.classes.keys()].filter((d) => this.isBelow(d, c)))), makers: this.makers, argumentsAt: this.argumentsAt, library: this.library, thisOf: this.thisOf, apart: this.leftOpen(), typeNames: this.typeNames, whole, theirAsking: this.theirAsking, promised: this.libraryMode, unnamed: [...this.lookedFor].filter((k) => k !== "call"), parting: [...this.parting], plain: [...this.plain], searched: this.searched, touched: this.touched, halves: this.halves, onlyClasses: this.onlyClasses, tested: this.tested, meets: this.meets, extending: this.extending, bases: this.bases, circles: this.circles, copies: new Map([...this.copies].flatMap(([c, all]) => all.slice(1).map((d) => [d, c] as const))), strangers: this.strangers, puts: this.puts, equips: this.equips, owns: this.replaces, proxies: this.proxies, prototypeAt: this.prototypeAt, saidByName: this.saidByName, resultless: this.resultless, stops: new Map(), common: this.everywhere, bornProtoCheck: this.usesMethods && this.allowBornMethods && this.unmade.has("prototype"), protoIndexed: this.protoIndexed, added: this.added, adds: this.adds, free: freeIn(this.program, this.file) };
  }
  /** Nobody else is to get hold of a proxy that is followed: neither code from outside nor a function of the library's. */
  /** Whoever asks for an instance of a class takes a proxy of one too, as TypeScript and `instanceof` do: one that is read as the type of the class
   *  says. (Not where a caller hands over instances of the class: what those may be is said by the same type.) */
  private behindToo(): void {
    const given = new Set<number>(), look = (t: number | null | undefined): void => {
      if (t === null || t === undefined || given.has(t)) return;
      given.add(t);
      const is = this.types[t]!;
      switch (is[0]) {
        case "cls": look(is[2]); return;
        case "arr": look(is[1]); return;
        case "tuple": is[1].forEach(look); look(is[2]); return;
        case "obj": for (const [, , of] of is[1]) look(of); look(is[2]); return;
        case "fn": look(is[1]); is[2].forEach(look); look(is[3]); look(is[4]); return;
        case "union": case "inter": is[1].forEach(look); return;
      }
    };
    for (const { code } of this.fns) for (const i of code) if (i[0] === "typed") look(i[2]);
    // (nor one that says itself what it inherits from: `instanceof` asks for that)
    const silent = this.internTy(["obj", [["getPrototypeOf", true, this.internTy(["undef"], "undefined")]], null]);
    for (const [slot, c] of this.classTypes) {
      if (given.has(slot) || ![...this.stoodFor].some((of) => this.isBelow(of, c))) continue;
      const itself = this.types.push(this.types[slot]!) - 1, name = this.typeNames.get(slot);
      if (name !== undefined) this.typeNames.set(itself, name);
      const d = this.decls[c], s = d && this.typeOf(d).getSymbol(), t = s && this.checker.getDeclaredTypeOfSymbol(s);
      // (of `this` its goal says no more than the class. A private name is the instance's alone: of a proxy it throws)
      const hidden = new Set((t ? this.checker.getPropertiesOfType(t) : []).flatMap((p) => (String(p.escapedName).startsWith("__#") ? [this.lowerPropName(p)] : [])));
      const shape = this.shapeOfClass(this.types[slot]!.length === 2 && t ? this.types[this.lowerType(t)]! : this.types[slot]!).filter(([k]) => !hidden.has(k)), read = this.types.push(["obj", [[BEHIND, false, slot], [ASKS, false, silent], ...shape], null]) - 1;
      this.types[slot] = ["union", [itself, read]];
    }
  }
  private shapeOfClass(t: Ty): [string, boolean, number][] {
    const cls = t[0] === "inter" ? t[1].map((u) => this.types[u]!) : [t];
    return cls.flatMap((u) => { const all = u[0] === "cls" ? u[2] === undefined ? undefined : this.types[u[2]] : u; return all?.[0] === "obj" ? all[1] : []; });
  }
  /** The types that are classes of the program's, and those of whose instances it makes proxies. */
  private readonly classTypes: [number, number][] = [];
  private readonly stoodFor = new Set<number>();
  private loseProxies(): void {
    this.followed.close(new Set(this.types.flatMap((t) => (t[0] === "obj" ? t[1].map(([k]) => k) : []))), (f, write) => this.writing(f, write));
    for (const f of [...this.library]) if (!this.asksProxies.has(f)) this.writing(f, () => { const { self, params, rest } = this.fns[f]!; this.followed.loseAll(this.file, [self, ...params], rest ?? undefined); });
    for (const { members } of this.classes) for (const m of members) { const f = m[1] === "accessor" && ASKED_FOR_A_TEXT.includes(m[0]) ? m[2] : null; if (f !== null) this.writing(f, () => this.followed.loseCalled(this.file, this.fns[f]!.ret)); }
    // (what a function makes would inherit from it)
    for (const [f, { code }] of [...this.fns.entries()]) for (const i of [...code]) if (i[0] === "fn" && this.fns[i[2]]!.makes === "objects") this.writing(f, () => {
      const up = this.temp(this.file);
      this.besideAll(() => this.emit(["get", up, i[1], "prototype"], this.file));
      this.unfollowed(this.file, [up]);
    });
    this.writing(0, () => {
      this.followed.loseAll(this.file, [this.gone, this.keeps, this.handedBackAt, ...(this.libraryMode ? [this.back] : [])]);
      if (this.lostAt !== undefined) refusedWhere(this.out(this.file), this.lostAt, HANDED_ON);
    });
  }
  /** A module beside the program that is not read may import what the program's modules export: code from outside has that. */
  private letImport(): void {
    const all = this.openTo();
    if (!all.length) return;
    this.strange = true;
    this.writing(0, () => { for (const s of all) { const { place } = this.exportOf(s); if (place !== undefined) this.emit(["copy", this.gone, place], this.file); } });
  }
  private openTo(): ts.Symbol[] {
    const open = joinOf(this.file)?.open, mod = this.checker.getSymbolAtLocation(this.file);
    if (open) return this.file.statements.flatMap((s) => declared(s)).filter((n) => open.has(n.text)).map((n) => this.checker.getSymbolAtLocation(n)!);
    return mod && isOpen(this.file) ? this.checker.getExportsOfModule(mod).map((s) => (s.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(s) : s)) : [];
  }
  /** Where that stands which the module exports so, and by what in the text. (Neither where it is a type, nor, for `but`, an enum and nothing else.) */
  private exportOf(s: ts.Symbol, but = false): { place?: number; by?: ts.Declaration } {
    const all = s.declarations?.filter((d) => d.getSourceFile() === this.file && !ambient(d) && !ts.isInterfaceDeclaration(d) && !ts.isTypeAliasDeclaration(d) && !(ts.isModuleDeclaration(d) && !leavesSpace(d))) ?? [], d = key(s);
    if (!d || !all.length || but && all.every(ts.isEnumDeclaration)) return {};
    const place = this.variables.get(d);
    if (place === undefined) this.refuse(all[0]!, "an export that nobody could follow");
    return { ...(place !== undefined && { place }), by: all[0]! };
  }
  /** In `--library` mode, synthesize hostile external calls to every exported function, class, and object API using `typed` arguments derived from declared parameter types. */
  private emitLibraryEntry(): void {
    if (!this.libraryMode) return;
    for (const [f, { code }] of this.fns.entries()) if (!this.library.has(f)) for (const i of code) {
      if (i[0] === "set" || i[0] === "define" || i[0] === "getter") push(this.puttings, i[2], [f, i[1]] as const);
      else if (i[0] === "assign" || i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex") this.putsElse = true;
    }
    this.entering = true;
    const isPrivate = (d: ts.Declaration | undefined): boolean =>
      d !== undefined && modified(d, K.PrivateKeyword);         // (who extends the class gets at what is protected)
    const makeSigArgs = (sig: ts.Signature, node: ts.Node): { selfArg: number; args: number[]; more: number | undefined } => {
      const [, onIt, taken, others] = this.types[this.lowerCallSig(sig)] as Extract<Ty, ["fn", ...unknown[]]>;
      const thisTy = this.contract(onIt), params = taken.map((u) => this.contract(u)), rest = others === null ? null : this.contract(others);
      const selfArg = thisTy === 0 ? this.undef(node) : this.temp(node);
      if (thisTy !== 0) this.emit(["typed", selfArg, thisTy], node);
      const its = sig.getParameters().map((p) => this.checker.getTypeOfSymbolAtLocation(p, node));
      const args = params.map((pt, i) => {
        const a = this.temp(node);
        const parts = its[i] && this.partsOfAny(sig.getParameters()[i]!, its[i]!);
        if (parts !== undefined) {
          // (what is the module's own it knows by itself)
          const all = this.temp(node);
          this.emit(["typed", a, parts], node);
          this.emit(["typed", all, 0], node);
          this.emit(["assume", a, all, ["made", "outside"], false], node);
        }
        else if (its[i] && this.isRemade(its[i]!) && !(rest !== null && i >= its.length - 1)) { this.emit(["copy", a, theirs(its[i]!, node)], node); if (tyAcceptsNullish({ types: this.types } as Program, pt, "undef")) this.emit(["undef", a], node); }
        else this.emit(["typed", a, pt], node);
        return a;
      });
      let more: number | undefined;
      if (rest !== null) {
        more = this.temp(node);
        const el = this.temp(node);
        this.emit(["arr", more], node);
        this.emit(["typed", el, rest], node);
        this.emit(["putElem", more, el], node);
      }
      return { selfArg, args, more };
    };
    const functions = (t: ts.Type): ts.Type[] => (t.isUnion() ? t.types.flatMap(functions) : t.flags & ts.TypeFlags.Object && !this.isDefaultLibOnly(t.getSymbol()) && t.getCallSignatures().length ? [t] : []);
    /** Does it depend on the call what such a function gives? */
    const severally = (sigs: readonly ts.Signature[]): boolean => sigs.some((g) => g.getReturnType() !== sigs[0]!.getReturnType());
    // What they hand over. A function of theirs keeps to its type too: it does with what it is given what the types let it, and gives what
    // its type says. (Of one that is in an object of theirs nothing is known.)
    const made = new Map<ts.Type, number>(), above = new Map<ts.Type, number>();
    /** Types of one declaration whose arguments are all type parameters say the same: `map<U>(f: (x: T) => U): List<U>` makes one of itself each time. */
    const alike = new Map<ts.Type, ts.Type>(), first = (t: ts.Type): ts.Type => {
      const { target } = t as ts.TypeReference, args = t.flags & ts.TypeFlags.Object && target && !this.checker.isTupleType(t) ? this.checker.getTypeArguments(t as ts.TypeReference) : [];
      if (!args.length || !args.every((a) => a.flags & ts.TypeFlags.TypeParameter && !this.checker.getBaseConstraintOfType(a))) return t;
      return alike.get(target) ?? (alike.set(target, t), t);
    };
    /** So many types of the same declaration are being looked into, one inside of the other. */
    const within = new Map<ts.Symbol, number>(), around = (t: ts.Type): number => { const s = this.checker.isArrayType(t) ? undefined : t.getSymbol(); return s ? within.get(s) ?? 0 : 0; };
    /** (With `method` it stands in place of a method of the program's, and is called for each thing that has it.) */
    const theirs = (its: ts.Type, node: ts.Node, method = false): number => {
      const t = first(its), known = (method ? above : made).get(t);
      if (known !== undefined) return known;
      let d = 0;
      this.writing(0, () => {
        if ((t.isUnion() ? t.types : [t]).some((u) => around(u) > 3)) { this.emit(["typed", d = this.temp(node), 0], node); return; }
        (method ? above : made).set(t, d = this.temp(node));
        const kinds = this.remadeAs(t), buffer = kinds.length ? this.checker.getPropertyOfType(t, "buffer") : undefined;
        if (t.isUnion() && this.isRemade(t)) { for (const u of t.types) this.emit(["copy", d, theirs(u, node)], node); return; }
        // (what has no elements that are numbers is known by its type alone)
        const others = t.getSymbol()?.name !== "ArrayBufferView" ? undefined : ["DataView", ...BIGINTS].flatMap((k) => this.checker.resolveName(k, undefined, ts.SymbolFlags.Interface, false) ?? []);
        for (const k of others ? ["ArrayBufferView"] : kinds) this.plain.add(k);
        if (kinds.length && !buffer) {
          this.emit(["new", d, this.out(node).classOf(kinds[0] === "Promise" ? PROMISE : kinds[0]!), []], node);
          if (kinds[0] === "Promise") { const of = this.typeArgumentsOf(t)[0]!; this.emit(["set", d, VALUES, theirs(this.checker.getAwaitedType(of) ?? of, node)], node); }
          hand(d, t, node);
          return;
        }
        if (buffer) {
          const o = this.out(node), its = theirs(this.checker.getTypeOfSymbolAtLocation(buffer, node), node);
          for (const k of kinds) {
            const nums = makeNums(o, d, k, its);
            if (k === "Buffer") o.emit(["define", nums, SHARED_SLICE, this.constant("bool", "true", node)]);
          }
          for (const s of others ?? []) this.emit(["copy", d, theirs(this.checker.getDeclaredTypeOfSymbol(s), node)], node);
          return;
        }
        // (a function of theirs is what its type says, and may have more than that tells of. What one gives that has type parameters of its own is
        //  told where it is called: `givenHere`)
        if (!method || !functions(t).length || (t.getCallSignatures().length === 1 && t.getCallSignatures()[0]!.typeParameters)) { this.emit(["typed", d, this.contract(this.lowerType(t))], node); return; }
        const sigs = t.getCallSignatures(), rest = (p: ts.Symbol): boolean => p.valueDeclaration !== undefined && ts.isParameter(p.valueDeclaration) && p.valueDeclaration.dotDotDotToken !== undefined;
        const f = this.libraryCode("(theirs)", Math.max(...sigs.map((g) => g.getParameters().filter((p) => !rest(p)).length)), true, (o, fn) => {
          for (const g of sigs) {
            g.getParameters().forEach((p, i) => {
              const pt = this.checker.getTypeOfSymbolAtLocation(p, node);
              if (!rest(p)) { hand(fn.params[i]!, pt, node); return; }
              // (more of them may have a name in another signature)
              const each = o.temp();
              o.emit(["elem", each, fn.rest!]);
              for (const q of fn.params.slice(i)) o.emit(["copy", each, q]);
              for (const u of this.checker.isTupleType(pt) || this.checker.isArrayType(pt) ? this.checker.getTypeArguments(pt as ts.TypeReference) : []) hand(each, u, node);
            });
            const self = g.thisParameter && this.checker.getTypeOfSymbolAtLocation(g.thisParameter, node);
            if (self) hand(fn.self, self, node);
            o.emit(["copy", fn.ret, theirs(g.getReturnType(), node)]);
          }
          const thrown = o.temp();
          o.emit(["outside", thrown]);
          o.emit(["throw", thrown]);
        }, "nothing");
        this.emit(["fn", d, f], node);
      });
      return d;
    };
    // Whoever gets hold of something does with it what its type lets them: calls it, reads what is in it, and stores there. What they get
    // by that they have got hold of too. All that comes by one type is in one place, so there is an end to it.
    const held = this.heldBy, parted = new Map<ts.Type, number | undefined>(), partedOwn = new Map<ts.Type, number | undefined>();
    let listed = 0;
    /** What the program puts into things of theirs under a number, and under a symbol: which of them has it is not looked at. */
    const under = new Map<"number" | "symbol", number>(), putBy = (kind: "number" | "symbol", node: ts.Node): number => { let q = under.get(kind); if (q === undefined) { under.set(kind, q = this.temp(node)); this.emit(["copy", q, q], node); } return q; };
    const hand = (q: number, t: ts.Type, node: ts.Node): void => { this.emit(["copy", this.handedBack, q], node); goes(q, t, node); };
    const goes = (q: number, its: ts.Type, node: ts.Node, own?: true): void => {
      const t = first(its);
      if (t.isUnion()) {
        // (a `{ ok: true }` is never a `{ ok: false }` to them, whatever the other type would let them do with it)
        const seen = own ? partedOwn : parted;
        if (!seen.has(t)) this.writing(0, () => {
          const told = this.toldApart(t, node), at = told && this.temp(node);
          seen.set(t, at);
          for (const [u, tests] of told ?? []) {
            let of = at!;
            for (const any of tests) { const to = this.temp(node); for (const [test, truth] of any) this.emit(["assume", to, of, test, truth], node); of = to; }
            goes(of, u, node, own);
          }
        });
        const at = seen.get(t);
        if (at !== undefined) { this.emit(["copy", at, q], node); return; }
      }
      if (t.isUnion() || t.isIntersection()) { for (const u of t.types) goes(q, u, node, own); return; }
      if (!(t.flags & ts.TypeFlags.Object)) { const c = t.flags & ts.TypeFlags.Instantiable ? this.checker.getBaseConstraintOfType(t) : undefined; if (c && c !== t) goes(q, c, node, own); return; }
      let at = held.get(t);
      if (at === undefined) this.writing(0, () => {
        held.set(t, at = this.temp(node));
        // (`interface L<T> { next?: L<T[]> }` has no end: what is so far in there is with somebody of whom nothing is known)
        const s = t.getSymbol(), deep = around(t);
        if (deep > 5) { this.emit(["copy", this.gone, at], node); return; }
        if (s) within.set(s, deep + 1);
        use(at, t, node);
        if (s) within.set(s, deep);
      });
      this.emit(["copy", at!, q], node);
      if (!own) this.emit(["copy", this.callable, q], node);
    };
    /** What they get there has to be of the type. (Where nothing ever comes nobody is told so.) */
    const asked = (name: string, node: ts.Node, goal: number): number => { const q = this.place(name, "answer", node, goal); this.places[q]!.quiet = true; return q; };
    // (`last`: what it gives is with somebody of whom nothing is known)
    const called = (sig: ts.Signature, node: ts.Node, i: (d: number, args: number[], more: number | undefined, self: number) => Instr, last = false): void => {
      const { selfArg, args, more } = makeSigArgs(sig, node), d = this.temp(node), gives = sig.getReturnType(), goal = this.goalOf(gives), by = sig.declaration, at = by && node === this.file && by.getSourceFile() === this.file ? by : node, name = ts.getNameOfDeclaration(by) ?? ts.getNameOfDeclaration(node as ts.Declaration);
      this.emit(i(d, args, more, selfArg), node);
      if (goal !== undefined) this.emit(["copy", asked((name ? this.textOf(name) : node === this.file ? this.checker.signatureToString(sig) : this.textOf(node)).slice(0, 60), at, goal), d], node);
      if (last) for (const to of [this.handedBack, this.gone]) this.emit(["copy", to, d], node); else hand(d, gives, node);
    };
    /** A function of theirs with this signature is handed it. (One that the library says of may be the library's own: what it does with something
     *  of which it does not say what it is, as a `thisArg`, nobody knows.) */
    const given = (q: number, t: ts.Type, by: ts.Signature, node: ts.Node): void => {
      const loose = (u: ts.Type): boolean => (u.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0 || (u.isUnion() && u.types.some(loose));
      if (by.declaration?.getSourceFile() !== this.file && loose(t)) this.emit(["copy", this.gone, q], node); else hand(q, t, node);
    };
    const with_ = (more: number | undefined): [number] | [] => (more === undefined ? [] : [more]);
    const use = (q: number, t: ts.Type, node: ts.Node): void => {
      const d = (): number => this.temp(node), abstract = t.getSymbol()?.valueDeclaration;
      /** What is so of what they have got hold of. */
      const only = (of: number, test: Test, truth = true): number => { const x = d(); this.emit(["assume", x, of, test, truth], node); return x; };
      // (what is theirs is what its type says, and does so: only the program can have put something else there, which they read)
      const ours = only(q, ["made", "typed"], false);
      const has = only(q, ["made", "typed"]);
      /** What a function of theirs does when they call it is no matter of the program's. */
      const notTheirs = (f: number): number => only(f, ["made", "typed"], false);
      /** They read there: of what is theirs, only what the program has put there. (What they have in it anyway is followed for its own type.) */
      const taken = (u: ts.Type, read: (to: number, o: number) => void, k?: string): void => {
        const v = d();
        read(v, ours);
        if (k !== undefined) this.emit(["own", v, has, k], node);
        else { const its = d(); read(its, has); this.emit(["assume", v, only(its, ["made", "typed"], false), ["made", "shared"], false], node); }
        hand(v, u, node);
      };
      // (what every program has they do not change, though an object may give a method of it under a name that has no type)
      const stores = only(only(ours, ["made", "library"], false), ["made", "shared"], false);
      for (const sig of t.getCallSignatures()) called(sig, node, (r, args, more, self) => ["call", r, ours, self, args, ...with_(more)]);
      const whole = !(abstract && ts.isClassLike(abstract) && modified(abstract, K.AbstractKeyword));
      for (const sig of t.getConstructSignatures()) {
        if (whole) called(sig, node, (r, args, more) => ["new", r, ours, args, ...with_(more)]);
        // (they may extend it, and have methods of their own in place of those that it has or lacks)
        const its = sig.getReturnType();
        if (!abstract || !ts.isClassLike(abstract) || abstract.getSourceFile() !== this.file) continue;
        const { args, more } = makeSigArgs(sig, node), below = d();
        this.emit(["new", below, ours, args, ...with_(more)], node);
        for (const p of this.checker.getPropertiesOfType(its)) {
          const k = this.lowerPropName(p), by = p.valueDeclaration;
          if (k === undefined || !by || by.getSourceFile() !== this.file || modified(by, K.PrivateKeyword) || p.name.startsWith("#") || !(p.flags & ts.SymbolFlags.Method || modified(by, K.AbstractKeyword))) continue;
          this.emit(["set", below, k, theirs(this.checker.getTypeOfSymbolAtLocation(p, node), node, true)], node);
        }
        hand(below, its, node);
      }
      const args = this.checker.isTupleType(t) || this.checker.isArrayType(t) || this.isDefaultLibOnly(t.getSymbol()) ? this.typeArgumentsOf(t) : [], name = t.getSymbol()?.name ?? "";
      const text = (node === this.file ? this.checker.typeToString(t) : this.textOf(ts.getNameOfDeclaration(node as ts.Declaration) ?? node)).slice(0, 60);
      /** What the program has put on a thing of the library's, or a class of its own below the library's has, stands before what the library has there: on
       *  one of its own (`its`), and on one of theirs (`kept`). Of an interface no more is asked than that it is one, and an array of numbers has been asked
       *  for whole. */
      const placed = ({ its, kept, made }: { its: number; kept: number; made?: undefined } | { made: number; its?: undefined; kept?: undefined }, name: string): void => {
        const one = its !== undefined, array = this.checker.isArrayLikeType(t);
        if (!one && /^(PromiseLike|(Async)?Itera(tor|ble))$/.test(name) || this.checker.getPropertyOfType(t, "buffer")) return;
        let methods: number | undefined;
        for (const p of this.checker.getPropertiesOfType(t)) {
          const k = this.lowerPropName(p), pt = this.checker.getTypeOfSymbolAtLocation(p, node);
          if (k === undefined || namesElement(k) || k === "length" && array) continue;
          const sigs = this.checker.getNonNullableType(pt).getCallSignatures(), many = sigs.some((g) => g.typeParameters);
          // (each of those: a place for those that have something there, and one for what that is)
          // (of an array only what it has itself is asked, and of one of theirs nothing by a name that was worked out: its elements would come as well)
          const by = array ? undefined : this.having(one ? its : made, k, node), theirs = one ? this.having(kept, k, node, "put") : undefined, put: [on: number, what: number][] = [];
          const own = array ? this.having(one ? its : made, k, node, "put") : undefined;
          if (own !== undefined) { const f = d(); this.emit(["own", f, own, k], node); put.push([own, f]); }
          if (one && by !== undefined && many) { const f = d(); this.emit(["own", f, its, k], node); put.push([its, f]); }
          if (one && this.putsElse && (by === undefined || !many) && own === undefined) for (const on of array ? [its] : [its, kept]) { const f = d(); this.emit(["own", f, on, k], node); put.push([on, f]); }
          if (theirs !== undefined && (array || !this.putsElse)) { const f = d(); this.emit(["own", f, theirs, k], node); put.push([theirs, f]); }
          const v = d();
          if (by !== undefined) this.emit(["get", v, by, k], node);
          // (nobody follows a method that stands there by a name that was worked out, or that gives this or that by a type parameter of its own)
          const named = by !== undefined || theirs !== undefined || own !== undefined, goal = sigs.length && (!named || many) ? this.internTy(["never"], "never") : this.goalOf(pt);
          if (one && goal !== undefined && (named || put.length)) {
            const to = !named && sigs.length ? methods ??= asked(`${text}: a method that is put there`, node, goal) : asked(`${text}: ${p.name.startsWith("__@") ? `[Symbol.${p.name.slice(3).replace(/@.*/, "")}]` : `.${p.name}`}`, node, goal);
            for (const q of [...put.map(([, f]) => f), ...(by === undefined ? [] : [v])]) this.emit(["copy", to, q], node);
          }
          // (it is called all the same, and what it gives is no more than what has gone wrong there)
          if (one && sigs.length && (!named || many)) for (const sig of sigs) for (const [on, f] of [...put, ...(by === undefined ? [] : [[by, v] as const])]) {
            const { args, more } = makeSigArgs(sig, node);
            this.emit(["call", d(), only(only(only(f, ["typeof", "function"]), ["made", "outside"], false), ["made", "library"], false), on, args, ...with_(more)], node);
          }
          if (!named || one && many) continue;
          if (!sigs.length) for (const q of [...put.map(([, f]) => f), ...(by === undefined ? [] : [v])]) hand(q, pt, node);
          // (the `map` of an iterator gives another with a `map`, of a type that has been nowhere before)
          for (const sig of sigs) {
            if (by !== undefined) called(sig, node, (r, args, more) => ["callm", r, by, k, args, ...with_(more)], many);
            for (const [on, f] of put) called(sig, node, (r, args, more) => ["call", r, f, on, args, ...with_(more)], many);
          }
        }
      };
      // (the methods of the arrays that an array's methods give have no end: what the program has put on one of those is with somebody of whom nothing is known.
      //  So is what `Object.assign` puts on one, by whatever name)
      const lists = (): void => {
        if (!this.replaces) return;
        const its = only(ours, ["arr"]), kept = only(has, ["arr"]), names = this.checker.getPropertiesOfType(t).flatMap((p) => { const k = this.lowerPropName(p); return k === undefined || namesElement(k) || k === "length" ? [] : [k]; });
        if (listed++ === 0 && names.filter((k) => this.puttings.has(k)).length < 9) placed({ its, kept }, name);
        else for (const k of names) {
          const f = d(), put = this.having(kept, k, node, "put");
          for (const on of put === undefined ? [its] : [its, put]) this.emit(["own", f, on, k], node);
          for (const to of [unknown ??= asked(`${text}: a method that is put there`, node, this.internTy(["never"], "never")), this.gone]) this.emit(["copy", to, f], node);
        }
        listed--;
      };
      let unknown: number | undefined;
      // (a store leaves no hole in front of it where there is something already)
      const put = (k: string, v: number): void => {
        const none: Test = ["prop", k, ["typeof", "undefined"]], i = this.constant("num", k, node);
        this.emit(["setIndex", only(stores, none, false), i, v, true], node);
        this.emit(["setIndex", only(stores, none), i, v], node);
      };
      // (what the program puts there under a name of the library's is with somebody of whom nothing is known)
      if (this.isDefaultLibOnly(t.getSymbol()) || this.checker.isTupleType(t)) for (const p of this.checker.getPropertiesOfType(t)) { const k = this.lowerPropName(p); if (k !== undefined && !namesElement(k)) this.emit(["own", this.gone, has, k], node); }
      if (this.checker.isTupleType(t)) {
        lists();
        const { fixedLength, readonly: fixed } = (t as ts.TupleTypeReference).target;
        args.slice(0, fixedLength).forEach((u, i) => { taken(u, (v, o) => this.emit(["get", v, o, String(i)], node), String(i)); if (!fixed) put(String(i), theirs(u, node)); });
        // (of those behind them nobody knows which is which)
        for (const u of args.slice(fixedLength)) {
          taken(u, (v, o) => {
            const others = d();
            this.emit(["arr", others], node);
            this.emit(["spread", others, o, fixedLength, 0], node);
            this.emit(["elem", v, others], node);
          });
          if (fixed) continue;
          // (what is of their own making holds what its type says already)
          const more = d();
          this.emit(["arr", more], node);
          this.emit(["putElem", more, theirs(u, node)], node);
          this.emit(["spread", only(only(q, ["arr"]), ["made", "outside"], false), more, 0, fixedLength], node);
        }
        return;
      }
      if (this.checker.isArrayType(t)) {
        lists();
        taken(args[0]!, (v, o) => this.emit(["elem", v, o], node));
        // (`pop`, `shift`, `splice` and a smaller `length` are in the type as well. That they leave no hole is taken for granted: `KEPT`)
        if (name === "Array") { this.emit(["putElem", ours, theirs(args[0]!, node)], node); this.emit(["shrink", ours], node); }
        return;
      }
      if (this.isDefaultLibOnly(t.getSymbol())) {
        const o = this.out(node);
        const made = only(ours, ["made", "outside"], false);
        /** They take it out: it has to be what the type says is there. */
        const out = (v: number, u: ts.Type | undefined, what: string): void => {
          if (!u) return;
          const goal = this.goalOf(u);
          if (goal !== undefined) this.emit(["copy", asked(`${text}: ${what}`, node, goal), v], node);
          hand(v, u, node);
        };
        const some = (u: ts.Type | undefined): number => { const s = this.temp(node); this.emit(["undef", s], node); if (u) this.emit(["copy", s, theirs(u, node)], node); return s; };
        const calls = (): Through => ({ sent: some(args[2]), returned: some(args[1]), thrown: some(this.checker.getAnyType()) });
        const gone = ({ each, last }: { each: number; last: number }): void => { out(each, args[0], "each"); out(last, args[1], "the last"); };
        // (what may be one or something else is one if it has a `then`)
        if (name === "PromiseLike") out(awaited(o, only(made, ["prop", "then", ["typeof", "function"]])), this.checker.getAwaitedType(args[0]!) ?? args[0], "awaited");
        else if (name === "Iterator") gone(ends(o, made, undefined, calls()));
        else if (name === "Iterable") { const all = delegated(o, made, undefined, calls()); this.emit(["elem", all.each, made], node); gone(all); }
        else if (name === "AsyncIterator") gone(asyncEnds(o, made, undefined, calls()));
        else if (/^AsyncItera(ble|bleIterator|torObject)$/.test(name)) gone(awaitedEach(o, made, {}, calls()));
        const under = name.endsWith("Map") ? [[KEYS, "keys"], [VALUES, "values"]] : name === "Set" || name === "ReadonlySet" ? [[VALUES, "values"]] : name === "Promise" ? [[VALUES, "awaited"]]
          : name.endsWith("Generator") || name === "IterableIterator" || name === "IteratorObject" ? [[VALUES, "each"], [RETURNED, "the last"]] : name.endsWith("Iterator") && name.length > 13 ? [[VALUES, "each"]] : [];
        const its = d(), kept = d();
        // (callers make some of their own, which another function may keep and this one give back: these have to be there already)
        const from = (INSTANCES[name] ?? [name]).filter((k) => classDef(k)).map((k) => (["Map", "Set", "Promise"].includes(k) ? o.classOf(k) : this.libraryPlaces.get(k))).filter((c) => c !== undefined);
        for (const c of from) { this.emit(["assume", its, made, ["inst", c], true], node); this.emit(["assume", kept, has, ["inst", c], true], node); }
        placed(from.length ? { its, kept } : { made }, name);
        if (!from.length) return;
        under.forEach(([k, what], i) => {
          if (!args[i]) return;
          const u = name === "Promise" ? this.checker.getAwaitedType(args[i]) ?? args[i] : args[i], goal = this.goalOf(u);
          out(slot(o, its, k!), u, what!);
          // (one that was handed over by another type has in it what that said)
          if (goal !== undefined && /^((Readonly)?(Map|Set)|Promise)$/.test(name)) this.emit(["get", asked(`${text}: ${what}`, node, goal), kept, k!], node);
          const c = name === "Map" || name === "Set" ? this.libraryIds.get(name) : undefined;
          if (c !== undefined) this.emit(["set", only(ours, ["inst", this.classPlace(c, node)]), k!, theirs(args[i]!, node)], node);
        });
        return;
      }
      // (what stands under the names of a type parameter's they reach by those: `underNames`)
      const each = this.underNames(t), index = this.checker.getIndexInfosOfType(t).map((i) => ({ ...i, optional: false }));
      if (each === "unsaid" || each && !each.texts) this.emit(["copy", this.gone, q], node);
      else if (each && !t.getStringIndexType()) index.push({ ...each, keyType: this.checker.getStringType() });
      for (const { keyType, type: u, isReadonly, optional } of index) {
        const k = d();
        this.emit(["prim", k, keyType.flags & ts.TypeFlags.Number ? "num" : keyType.flags & ts.TypeFlags.ESSymbol ? "sym" : "str"], node);
        // (what every object has under some text is not what the type speaks of. What else comes from outside is in there. If a getter gives
        //  it, its result was asked for, and they have all such things anyway)
        const kind = keyType.flags & ts.TypeFlags.Number ? "number" : keyType.flags & ts.TypeFlags.ESSymbol ? "symbol" : undefined;
        taken(u, (v, o) => {
          // (of a thing of theirs only what there is under a text is told by its type)
          if (o === has && kind) { this.emit(["copy", v, putBy(kind, node)], node); return; }
          if (o !== ours || !(keyType.flags & ts.TypeFlags.String)) { const own = d(); this.emit(["index", own, o, k], node); this.emit(["assume", v, own, ["made", "shared"], false], node); return; }
          const own = d();
          this.emit(["index", own, o, k], node);
          this.emit(["copy", v, only(only(own, ["made", "outside"], false), ["made", "library"], false)], node);
          this.emit(["values", v, o], node);
        });
        if (!isReadonly) this.emit(["setIndex", stores, k, theirs(u, node)], node);
        if (!isReadonly && optional) this.emit(["setIndex", stores, k, this.undef(node)], node);
      }
      // (a field of a class is asked for where an instance is made. Of one that they have made it is asked here what the program puts there)
      if (abstract && ts.isClassLike(abstract)) for (const p of this.checker.getPropertiesOfType(t)) {
        const by = p.valueDeclaration as ts.NamedDeclaration | undefined, k = by?.name && ts.isPrivateIdentifier(by.name) ? this.nameOf(by.name) : this.lowerPropName(p), goal = this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, node));
        if (k === undefined || goal === undefined || by?.getSourceFile() !== this.file) continue;
        const field = this.place(`${abstract.name?.text ?? "(class)"}.${p.name}`, "field", by, goal);
        this.places[field]!.quiet = true;
        this.emit(["own", field, has, k], node);
      }
      for (const p of this.checker.getPropertiesOfType(t)) {
        const k = this.lowerPropName(p), by = p.valueDeclaration;
        if (k === "prototype" || p.name.startsWith("#") || isPrivate(by)) continue;
        // (what is made of texts alone, as `Record<"a", T>` is, has no declaration)
        if (k === undefined || p.declarations?.some((d) => d.getSourceFile() === this.file) === false) {
          // (what is there by a type of the library's is with somebody of whom nothing is known)
          this.emit(k !== undefined ? ["own", this.gone, has, k] : ["copy", this.gone, putBy("symbol", node)], node);
          continue;
        }
        const pt = this.checker.getTypeOfSymbolAtLocation(p, node), sigs = this.checker.getNonNullableType(pt).getCallSignatures();
        // (what the program has put into a thing of theirs is called as a method of that)
        const put = d();
        this.emit(["own", put, has, k], node);
        for (const sig of sigs) called(sig, node, (r, args, more) => ["call", r, notTheirs(put), has, args, ...with_(more)]);
        if (p.flags & ts.SymbolFlags.Method) { hand(put, pt, node); for (const sig of sigs) called(sig, node, (r, args, more) => ["callm", r, ours, k, args, ...with_(more)]); continue; }
        const setter = p.declarations?.find(ts.isSetAccessorDeclaration);
        if (!setter || p.declarations?.some(ts.isGetAccessorDeclaration)) {
          taken(pt, (v, o) => this.emit(["get", v, o, k], node), k);
          // (one that gives this or that may be theirs, and it is not known here which: `theirs`. So it is not looked at for each thing which one that has)
          const its = severally(sigs) ? d() : undefined, code = its === undefined ? undefined : notTheirs(its);
          if (its !== undefined) this.emit(["get", its, ours, k], node);
          for (const sig of sigs) called(sig, node, (r, args, more) => (code === undefined ? ["callm", r, ours, k, args, ...with_(more)] : ["call", r, code, ours, args, ...with_(more)]));
        }
        // (of what `{ [K in keyof T]: ... }` has no declaration says whether it is `readonly` there: they may store it)
        const constant = this.isConstant(p, by);
        const st = setter?.parameters[0] ? this.typeOf(setter.parameters[0]) : pt;
        if (setter || (!constant && (!(p.flags & ts.SymbolFlags.Accessor) || p.declarations?.some(ts.isAutoAccessorPropertyDeclaration)))) this.emit(["set", stores, k, theirs(st, node)], node);
      }
    };
    // (a name can have several declarations, and stand for a type besides: an interface is nothing that anyone could get hold of. What an
    //  enum gives are numbers and texts, but where a namespace adds to it)
    const runDecl = (s: ts.Symbol): void => {
      const { place: q, by } = this.exportOf(s, true);
      if (q === undefined || !by) return;
      hand(q, this.checker.getTypeOfSymbolAtLocation(s, by), by);
      if (!(s.flags & ts.SymbolFlags.Class)) return;
      // (whatever type it came by: `instanceof` tells them what it is)
      const mine = this.temp(by), its = this.temp(by);
      this.emit(["assume", mine, this.handedBack, ["made", "outside"], false], by);
      this.emit(["assume", its, mine, ["inst", q], true], by);
      goes(its, this.checker.getDeclaredTypeOfSymbol(s), by);
    };
    this.writing(0, () => {
      const join = joinOf(this.file);
      if (join?.exported.size) for (const n of this.file.statements.flatMap((s) => declared(s))) if (join.exported.has(n.text)) runDecl(this.checker.getSymbolAtLocation(n)!);
      for (const { all, type, node, takes, by } of this.givenBy) { this.emit(["copy", all, theirs(type, node)], node); for (const { q, type } of takes) given(q, type, by, node); }
      for (const [c, { from, as, own, type }] of this.found) {
        const n = this.file;
        this.emit(["copy", own, this.theirOnes(this.classOf.get(c)!)], n);
        this.emit(["copy", as, theirs(type, n)], n);
        // (it is one object by either type: what the program puts there under a name that both tell of is there for both, and what only one
        //  tells of is with that)
        for (const q of [from, as]) this.emit(["copy", this.theirThings, q], n);
        for (const p of this.checker.getPropertiesOfType(type)) {
          const k = this.lowerPropName(p), told = this.temp(n);
          if (k === undefined || k === "prototype" || p.name.startsWith("#")) continue;
          this.emit(["assume", told, from, ["unsaid", k], false], n);
          for (const [a, b] of [[told, as], [as, told]] as const) { const v = this.temp(n); this.emit(["own", v, a, k], n); this.emit(["set", b, k, v], n); }
        }
      }
      const mod = join ? undefined : this.checker.getSymbolAtLocation(this.file);
      for (const s of mod ? this.checker.getExportsOfModule(mod) : []) runDecl(s.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(s) : s);
      for (const { all, slot, type, node } of this.handedOver) { this.emit(["copy", all, theirs(type, node)], node); this.types[slot] = ["union", [this.contract(this.lowerType(type))]]; }
      // What a function that is in a thing of theirs is handed goes to places of its own, and there they do with it what its type says.
      // (Of a method of the library's nothing is known, nor where two signatures say different things: those are code from outside.)
      const told = new Set<number>();
      // And what they have, and all that they have in it, they still have: they get at what the program puts there. (Where no type of the
      // program's own says how, as in what the library gives, that is with somebody of whom nothing is known.)
      const followed = new Set<number>();
      for (let some = true; some;) {
        some = false;
        const by = new Map<number, ts.Type[]>();
        for (const [t, id] of this.tsTypeIds) push(by, id, t);
        for (const id of this.thingsOfTheirs()) {
          if (followed.has(id)) continue;
          followed.add(id);
          some = true;
          const all = this.temp(this.file), q = this.temp(this.file), its = by.get(this.madeFirst(id)) ?? [];
          this.emit(["typed", all, id], this.file);
          // (a text or a number may be of the type too: `sayPrimitives`. Nobody puts anything into one)
          this.emit(["assume", q, all, ["made", "typed"], true], this.file);
          for (const t of its) goes(q, t, this.file, true);
          // (what the module puts into one of which nothing is said they only look into)
          if (!its.length && !this.searched.types.has(id) && id !== this.listOfAny) this.letOut(q, id);
        }
        for (const id of this.typesOfTheirs()) {
          const t = this.types[id]!, fns = (t[0] === "inter" ? t[1] : [id]).filter((u) => this.types[u]![0] === "fn");
          if (told.has(id) || !fns.length || (t[0] === "inter" && fns.length < 2) || fns.some((u) => !this.signsOf(u))) continue;
          told.add(id);
          some = true;
          // (what one of several signatures is handed goes by each of them, and to the same places: so it has types of its own for them)
          const its = fns.length === 1 ? fns : fns.map((u) => { const c = this.types.push(this.types[u]!) - 1; this.madeOf.set(c, u); told.add(c); return c; });
          if (t[0] === "inter") this.types[id] = ["inter", [...t[1].filter((u) => !fns.includes(u)), ...its]];
          const count = Math.max(...its.map((u) => (this.types[u] as Extract<Ty, ["fn", ...unknown[]]>)[2].length)), places = Array.from({ length: count + 2 }, () => this.temp(this.file));
          // (what everybody has in any case is there for its type alone)
          const [self, ...each] = places.map((q) => {
            const its = this.temp(this.file), made = this.temp(this.file);
            this.emit(["assume", made, q, ["made", "outside"], false], this.file);
            for (const kind of ["object", "function"]) this.emit(["assume", its, made, ["typeof", kind], true], this.file);
            return its;
          }) as [number, ...number[]], more = each.pop()!;
          for (const q of [self, more]) this.emit(["copy", this.handedBack, q], this.file);
          const names: [string, ts.Node][] = [], goals: number[][] = places.map(() => []);
          for (const u of its) {
            for (const sig of this.signsOf(u)!) {
              const at = sig.declaration?.getSourceFile() === this.file ? sig.declaration : this.file;
              // (of one of the library's it is said which method it is)
              const by = at === this.file ? sig.declaration : undefined, told = by && ts.isMethodSignature(by) && ts.isInterfaceDeclaration(by.parent) ? `${by.parent.name.text}.${this.textOf(by.name)}: ` : "";
              names[0] ??= [`${told}this`, at];
              if (sig.thisParameter) hand(self, this.checker.getTypeOfSymbolAtLocation(sig.thisParameter, this.file), at);
              sig.getParameters().forEach((p, i) => {
                const pt = this.checker.getTypeOfSymbolAtLocation(p, this.file), d = p.valueDeclaration, u = d && ts.isParameter(d) && d.dotDotDotToken ? pt.getNumberIndexType() : pt;
                for (let j = i + 1; j < (u === pt ? i + 2 : places.length); j++) names[j] ??= d?.getSourceFile() === this.file ? [p.name, d] : [`${told}${p.name}`, at];
                // (`...[x]: [] | [A]` may be handed nothing)
                if (u !== pt && pt.isUnion()) goals.forEach((g, j) => { if (j > i) g.push(this.internTy(["undef"], "undefined")); });
                if (!u) return;
                // (a method that takes any `K`, as that of a `Map<any, V>` does, can only keep it, or ask whether it is the same)
                if (u === pt && d && ts.isParameter(d) && d.type && this.checker.getTypeFromTypeNode(d.type).flags & ts.TypeFlags.TypeParameter) hand(each[i]!, u, at);
                else if (u === pt) given(each[i]!, u, sig, at); else for (const q of [...each.slice(i), more]) given(q, u, sig, at);
              });
            }
            const f = this.types[u] as Extract<Ty, ["fn", ...unknown[]]>;
            this.types[u] = [f[0], f[1], f[2], f[3], f[4], places];
            goals.forEach((g, i) => g.push(i ? f[2][i - 1] ?? f[3] ?? 0 : f[1]));
          }
          // (one who calls it by another type, or by none, is asked for nothing there: so what comes to them has to be of the type here)
          goals.forEach((g, i) => {
            const goal = this.unionTy(g);
            if (goal === 0 || !names[i]) return;
            const q = this.place(names[i][0], "argument", names[i][1], goal);
            this.places[q]!.quiet = true;
            this.emit(["copy", q, places[i]!], this.file);
          });
        }
      }
      const by = new Map<number, ts.Type[]>();
      for (const [t, id] of this.tsTypeIds) push(by, id, t);
      const whole = [...this.typesOfTheirs()];
      for (const [k, slot] of this.byClass) this.types[slot] = ["union", whole.filter((id) => by.get(this.madeFirst(id))?.some((t) => this.hasByClass(t, k)))];
      for (const [kind, to] of under) for (const { fn, node, o, k, v } of this.putIn) if (typeof k === "number" || kind === "number") this.writing(fn, () => {
        const its = this.temp(node);
        this.emit(["assume", its, o, ["made", "typed"], true], node);
        if (typeof k === "string") { this.emit(["assume", to, v, ["there", its], true], node); return; }
        const by = this.temp(node), put = this.temp(node);
        this.emit(["assume", by, k, ["typeof", kind], true], node);
        this.emit(["assume", put, v, ["there", by], true], node);
        this.emit(["assume", to, put, ["there", its], true], node);
      });
      // They catch what is thrown to them, and find what is in whatever they have. (More they do not do with what has no type.)
      const all = this.handedBack, thrown = this.temp(this.file);
      this.write(["catch", thrown], this.file);
      this.emit(["copy", all, thrown], this.file);
      this.emit(["values", all, all], this.file);
      // They make texts and numbers of it, and wait for it: `String(x)`, `JSON.stringify(x)` and `await x` take what has any type.
      const any = this.internTy(["any"], "any"), waits = this.temp(this.file), more = this.internTy(["fn", any, [], any, any]), test = (q: number, t: Test, truth: boolean): number => { const d = this.temp(this.file); this.emit(["assume", d, q, t, truth], this.file); return d; };
      const ours = test(test(test(all, ["made", "typed"], false), ["made", "outside"], false), ["made", "prototype"], false), texts = [this.prim("str", this.file)];
      this.unsigned.add(more);
      this.emit(["typed", waits, more], this.file);
      for (const [k, args] of [["toString", []], ["toLocaleString", []], ["valueOf", []], [TO_PRIMITIVE, texts], ["toJSON", texts], ["then", [waits, waits]]] as [string, number[]][]) {
        const below = this.having(ours, k, this.file, "below"), put = this.having(ours, k, this.file, "put"), gives = this.temp(this.file);
        if (below === undefined && put === undefined) continue;
        if (below !== undefined) this.emit(["callm", gives, below, k, args], this.file);
        if (put !== undefined) { const f = this.temp(this.file); this.emit(["own", f, put, k], this.file); this.emit(["call", gives, f, put, args], this.file); }
        this.emit(["copy", all, gives], this.file);
        // (the type of every object tells of these two)
        if (k === "toString" || k === "toLocaleString") this.emit(["copy", asked(`.${k}()`, this.file, this.internTy(["prim", "str"], "string")), gives], this.file);
      }
      // (The library's own things they have in any case, as code from outside has.)
      this.emit(["assume", this.back, all, ["made", "shared"], false], this.file);
    });
  }
  /** Those of what stands there that the program has given something under the name, or that are of a class of its own with such a method (or
   *  `only` these or those). */
  private having(q: number, k: string, node: ts.Node, only?: "put" | "below"): number | undefined {
    if (!this.givenAt.has(k)) {
      const by = this.puttings.get(k) ?? [];
      const all = by.length ? this.place("", "value", this.file, undefined, 0) : undefined;
      for (const [f, o] of by) this.writing(f, () => this.emit(["copy", all!, o], this.places[o]!.node));
      this.givenAt.set(k, { all, classes: this.classes.flatMap((c, i) => (!c.library && c.members.some(([name]) => name === k) ? [i] : [])) });
    }
    const { all, classes } = this.givenAt.get(k)!;
    if ((all === undefined || only === "below") && (!classes.length || only === "put")) return undefined;
    const d = this.temp(node);
    // (one that the program has made stands there itself, whatever else does)
    if (all !== undefined && only !== "below") for (const theirs of [true, false]) {
      const [of, at] = [q, all].map((x) => { const y = this.temp(node); this.emit(["assume", y, x, ["made", "outside"], theirs], node); return y; });
      this.emit(["assume", d, of!, ["same", at!], true], node);
    }
    if (only !== "put") for (const c of classes) this.emit(["assume", d, q, ["inst", this.classPlace(c, node)], true], node);
    // (what the library's own `then` does is asked where a promise is given)
    const promises = k === "then" ? this.libraryPlaces.get(PROMISE) : undefined;
    if (promises === undefined) return d;
    const others = this.temp(node);
    this.emit(["assume", others, d, ["inst", promises], false], node);
    return others;
  }
  private readonly givenAt = new Map<string, { all: number | undefined; classes: readonly number[] }>();
  /** Where the program puts something under each name, and whether it may do so under one that is worked out, or that whoever calls it has chosen. */
  private readonly puttings = new Map<string, (readonly [fn: number, on: number])[]>();
  private putsElse = false;
  /** Notes what may leave a hole in a list of theirs, or make it shorter. The length of such a list stays a number whatever number is stored
   *  there: that it is another is told by what is `Left`. */
  private leaving(i: Instr, node: ts.Node): Instr {
    const left = (o: number, by?: number, shorter?: true): void => { this.lefts.push({ fn: this.fn, node, o, ...(by !== undefined ? { by } : {}), ...(shorter ? { shorter } : {}) }); };
    switch (i[0]) {
      case "setIndex": if (!i[4]) left(i[1], i[2]); return i;
      case "defineIndex": left(i[1], i[2]); return i;
      case "define": if (namesElement(i[2]) && i[2] !== "0") left(i[1]); return i;
      case "delete": if (i[2] === null || namesElement(i[2])) left(i[1]); return i;
      case "shrink": this.lefts.push({ fn: this.fn, node, o: i[1], shorter: true }); return i;
      case "set": {
        if (namesElement(i[2]) && i[2] !== "0") left(i[1]);
        if (i[2] !== "length") return i;
        const { theirs, rest } = this.byWhose(i[1], node), no = this.temp(node);
        this.emit(["assume", no, i[3], ["typeof", "number"], false], node);
        this.write(["set", theirs, "length", no], node);
        left(theirs, i[3], true);
        return ["set", rest, "length", i[3]];
      }
      default: return i;
    }
  }
  /** The type of any list, or of any that has a first one by its type. */
  private anyList(tuple: boolean): number { return this.internTy(tuple ? ["tuple", [0], 0] : ["arr", 0], tuple ? "[any, ...any[]]" : "any[]"); }
  /** Those of what stands there that are lists of whoever calls the module, as their type says, and all the others. (Of something that only has
   *  numbered things by its type nobody knows whether it is a list: it is with the others.) */
  private byWhose(q: number, node: ts.Node): { theirs: number; rest: number } {
    const theirs = this.temp(node), rest = this.temp(node);
    this.emit(["assume", theirs, q, ["isa", this.anyList(false)], true], node);
    this.emit(["assume", rest, q, ["isa", this.anyList(false)], false], node);
    return { theirs, rest };
  }
  /** Asks where nothing may have been left (`Left`) whether that is what the type says of what is in the list, and leaves it there. */
  private leave(): void {
    for (const { fn, node, o, by, shorter } of this.lefts.splice(0)) this.writing(fn, () => {
      const hit = this.temp(node), left = this.place(this.textOf(node), "left", node, this.goalOf(this.inThere(node)));
      this.places[left]!.quiet = true;
      // (a list may become shorter. A tuple has as many as its type says)
      if (shorter) this.emit(["assume", hit, o, ["isa", this.anyList(true)], true], node);
      // (behind the first there may be none: what is stored there leaves no hole, nor does it to have no length)
      if (!shorter || by !== undefined) {
        const lists = this.temp(node);
        this.emit(["assume", lists, o, ["isa", this.anyList(false)], true], node);
        if (by === undefined) this.emit(["copy", hit, lists], node);
        else {
          const some = this.temp(node);
          this.emit(["assume", some, by, ["same", this.constant("num", "0", node)], false], node);
          this.emit(["assume", hit, lists, ["there", some], true], node);
        }
      }
      this.emit(["assume", left, this.undef(node), ["there", hit], true], node);
      this.emit(["putElem", hit, left], node);
    });
  }
  /** What the type says is in the list that something is done to there. */
  private inThere(node: ts.Node): ts.Type {
    let e: ts.Node = ts.isDeleteExpression(node) ? bare(node.expression) : node;
    if (ts.isCallExpression(e)) e = bare(e.expression);
    const list = ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) ? this.checker.getNonNullableType(this.typeOf(e.expression)) : undefined;
    return (list && this.checker.getIndexTypeOfType(list, ts.IndexKind.Number)) ?? this.checker.getNonNullableType(this.checker.getUnknownType());
  }
  /** What the program has put into things of theirs of this type is with somebody of whom nothing is known. */
  private letOut(q: number, id: number): void {
    const n = this.file, t = this.types[id]!;
    if (t[0] === "inter") { for (const u of t[1]) this.letOut(q, u); return; }
    if (t[0] === "cls" && t[2] !== undefined) { this.letOut(q, t[2]); return; }
    for (const [k] of t[0] === "obj" ? t[1] : []) this.emit(["own", this.gone, q, k], n);
    if (t[0] !== "arr" && t[0] !== "tuple" && !(t[0] === "obj" && t[2] !== null)) return;
    const v = this.temp(n);
    this.emit([t[0] === "obj" ? "values" : "elem", v, q], n);
    this.emit(["assume", this.gone, v, ["made", "typed"], false], n);
  }
  /** The types of a union, each with what tells its things from those of the others: a property of which it says that it is this constant, or none
   *  that another has there. (One of the tests of each list has to hold.) */
  private toldApart(t: ts.UnionType, node: ts.Node): Map<ts.Type, (readonly [Test, boolean])[][]> | undefined {
    const T = ts.TypeFlags, at = (u: ts.Type, k: string): ts.Type[] | undefined => {
      const p = u.flags & (T.Object | T.Intersection) ? this.checker.getPropertyOfType(u, k) : undefined, v = p && this.checker.getTypeOfSymbolAtLocation(p, node);
      return v && (v.isUnion() ? v.types : [v]);
    };
    const unit = (v: ts.Type): boolean => (v.flags & (T.StringLiteral | T.NumberLiteral | T.BooleanLiteral | T.Null | T.Undefined)) !== 0;
    const things = t.types.filter((u) => u.flags & (T.Object | T.Intersection)), names = new Set<string>();
    if (things.length < 2) return undefined;
    for (const u of things) for (const p of this.checker.getPropertiesOfType(u)) if (this.lowerPropName(p) === p.name && at(u, p.name)!.every(unit)) names.add(p.name);
    // (what every one of them says tells nothing)
    const telling = [...names].filter((k) => things.some((u) => at(u, k)) && new Set(things.map((u) => at(u, k)?.map((v) => this.lowerType(v)).join())).size > 1).slice(0, 3);
    if (!telling.length) return undefined;
    if (things.some((u) => this.checker.getPropertiesOfType(u).some((p) => !this.isConstant(p)))) this.halves = true;
    const test = (k: string, v: ts.Type): Test => v.flags & T.Undefined ? ["prop", k, ["typeof", "undefined"]] : ["tag", k, v.flags & T.Null ? this.nullVal(node) : v.flags & T.BooleanLiteral ? this.constant("bool", this.checker.typeToString(v), node)
      : this.constant(v.flags & T.NumberLiteral ? "num" : "str", String((v as ts.LiteralType).value), node)];
    return new Map(t.types.map((u) => [u, !things.includes(u) ? [] : telling.flatMap((k): (readonly [Test, boolean])[][] => {
      const its = at(u, k);
      if (!its) return [];
      if (its.every(unit)) return [its.map((v) => [test(k, v), true] as const)];
      const none = things.flatMap((w) => at(w, k)?.every(unit) ? at(w, k)! : []).filter((v) => v.flags & (T.Null | T.Undefined));
      return its.some((v) => v.flags & (T.Any | T.Unknown | T.Instantiable)) ? [] : none.filter((v, i) => none.indexOf(v) === i && !its.includes(v)).map((v) => [[test(k, v), false] as const]);
    })]));
  }
  /** The types of the things among what callers hand over, and of those that are in there or that a function of theirs gives. */
  private thingsOfTheirs(): Set<number> {
    const met = new Set<number>(), things = new Set<number>(), work = this.fns.flatMap((f) => f.code.flatMap((i) => (i[0] === "typed" ? [i[2]] : [])));
    while (work.length) {
      const id = work.pop()!, t = this.types[id]!;
      if (met.has(id)) continue;
      met.add(id);
      // (a function with several signatures is of several types as well)
      const first = this.types[this.madeFirst(id)]!;
      if (["obj", "cls", "arr", "tuple", "made"].includes(t[0]) || (t[0] === "inter" && first[0] !== "fn" && !(first[0] === "inter" && first[1].every((u) => this.types[u]![0] === "fn")))) things.add(id);
      // (what is asked of one that is of several types at once stands in each of them)
      const whole = t[0] === "inter" ? [...t[1]] : t[0] === "cls" && t[2] !== undefined ? [t[2]] : undefined;
      if (!whole) work.push(...this.typesIn(id, true));
      else for (const part of whole) { const u = this.types[part]!; if (u[0] === "inter") whole.push(...u[1]); else if (u[0] === "cls" && u[2] !== undefined) whole.push(u[2]); else work.push(...this.typesIn(part, true)); }
    }
    return things;
  }
  /** The type of which this one was made. */
  private madeFirst(id: number): number { const of = this.madeOf.get(id); return of === undefined ? id : this.madeFirst(of); }
  /** The types that something may have which callers hand over, or which one of those gives. */
  private typesOfTheirs(): Set<number> {
    const met = new Set<number>(), work = this.fns.flatMap((f) => f.code.flatMap((i) => (i[0] === "typed" ? [i[2]] : [])));
    while (work.length) { const id = work.pop()!; if (!met.has(id)) { met.add(id); work.push(...this.typesIn(id, true)); } }
    return met;
  }
  /** The types that this one is made of. */
  private typesIn(id: number, deep: boolean): number[] {
    const t = this.types[id]!;
    switch (t[0]) {
      case "arr": return [t[1]];
      case "tuple": return [...t[1], ...(t[2] === null ? [] : [t[2]])];
      case "obj": return [...t[1].map(([, , u]) => u), ...(t[2] === null ? [] : [t[2]])];
      case "union": case "inter": return t[1];
      case "fn": return deep ? [t[4]] : [t[1], ...t[2], ...(t[3] === null ? [] : [t[3]]), t[4]];
      case "cls": return deep && t[2] !== undefined ? [t[2]] : [];
      default: return [];
    }
  }
  /** The type with others in place of some of the types in it, or itself where none of these is in it. Nothing is looked for in what stands for
   *  itself. With `deep` what another stands for is looked through too, and the shape of a class, and what a function takes is left alone: it
   *  is no more than the type says that a function of somebody else's takes. */
  private changed(tid: number, by: (id: number) => number | undefined, done: Map<number, number>, deep = false): number {
    // (which types lead to one that changes: by going back from those)
    const met = new Set<number>(), back = new Map<number, number[]>(), work = [tid], hit: number[] = [];
    while (work.length) { const id = work.pop()!; if (met.has(id)) continue; met.add(id); const to = by(id); if (to === id) continue; if (done.has(id) || to !== undefined) hit.push(id); if (done.has(id) || (to !== undefined && !deep)) continue; for (const u of to === undefined ? this.typesIn(id, deep) : [to]) { back.set(u, [...(back.get(u) ?? []), id]); work.push(u); } }
    const leads = new Set<number>();
    while (hit.length) { const id = hit.pop()!; if (leads.has(id)) continue; leads.add(id); hit.push(...(back.get(id) ?? [])); }
    const go = (id: number): number => {
      if (!leads.has(id)) return id;
      const known = done.get(id);
      if (known !== undefined) return known;
      let to = by(id);
      if (deep) for (let next = to; next !== undefined && next !== id; next = by(next)) to = next;
      if (to !== undefined && !(deep && leads.has(to))) { done.set(id, to); return to; }
      const t = this.types[to ?? id]!, d = this.types.push(["any"]) - 1, name = this.typeNames.get(id), rest = (r: number | null): number | null => (r === null ? null : go(r));
      done.set(id, d);
      this.madeOf.set(d, id);
      if (name !== undefined) this.typeNames.set(d, name);
      this.types[d] = t[0] === "arr" ? ["arr", go(t[1])] : t[0] === "tuple" ? ["tuple", t[1].map(go), rest(t[2])] : t[0] === "obj" ? ["obj", t[1].map(([k, opt, u]): [string, boolean, number] => [k, opt, go(u)]), rest(t[2])]
        : t[0] === "fn" ? (deep ? ["fn", t[1], t[2], t[3], go(t[4])] : ["fn", go(t[1]), t[2].map(go), rest(t[3]), go(t[4])]) : t[0] === "union" || t[0] === "inter" ? [t[0], t[1].map(go)] : t[0] === "cls" && deep && t[2] !== undefined ? ["cls", t[1], go(t[2])] : t;
      return d;
    };
    return go(tid);
  }
  /** What is handed over by somebody who keeps to the type: of the library's types all that is known of them, for what is only from
   *  outside keeps to nothing. */
  private contract(tid: number): number { return this.changed(tid, (id) => { const l = this.looseBy.get(id); if (l?.of) this.plain.add(l.of); return this.handedAs(id) ?? (l?.whole ? l.all : this.unnamed(id) ?? this.partedIn(id)); }, this.contracts, true); }
  /** The names of the methods for which the library looks at whatever it is given: `then` where something is waited for. A caller hands over
   *  nothing with such a method that its type does not name. */
  private readonly lookedFor = new Set<string>();
  /** What callers hand over of the library's that is taken to be what the library has made. */
  private readonly plain = new Set<string>();
  /** Did something have to be told apart by what it says that it is, which TypeScript lets them change? */
  private halves = false;
  private isConstant(p: ts.Symbol, by = p.valueDeclaration): boolean {
    const S = ts.SymbolFlags;
    return (by !== undefined && ((ts.getCombinedModifierFlags(by) & ts.ModifierFlags.Readonly) !== 0 || (ts.getCombinedNodeFlags(by) & ts.NodeFlags.Const) !== 0)) || (p.flags & (S.Function | S.Class | S.Enum | S.EnumMember | S.ValueModule)) !== 0;
  }
  private readonly without = new Map<number, number | undefined>();
  private readonly asSaid = new Set<number>();
  /** The type with what is known besides of what a caller hands over (`lookedFor`), or undefined where there is nothing more to say. */
  private unnamed(id: number): number | undefined {
    if (!this.without.has(id)) this.without.set(id, this.lookedFor.size === 0 || this.asSaid.has(id) ? undefined : this.lacking(id));
    return this.without.get(id);
  }
  /** Names that the module asks for with `in` where TypeScript tells the types of a union apart by that, and those by which callers have to keep to it. */
  private readonly askedOf = new Set<string>();
  private readonly parting = new Set<string>();
  /** A union of which some have such a name and others do not: what callers hand over as one of the others has none, as TypeScript takes it. */
  private partedIn(id: number): number | undefined {
    const t = this.types[id]!, known = this.partedAs.get(id);
    if (known !== undefined || t[0] !== "union" || !this.askedOf.size || this.asSaid.has(id)) return known;
    const named = [...this.askedOf].filter((k) => t[1].some((u) => this.namesIt(u, k)));
    const its = t[1].map((u) => { const none = named.filter((k) => !this.namesIt(u, k)); return none.length ? this.lacking(u, none) ?? u : u; });
    if (its.every((u, n) => u === t[1][n])) return undefined;
    for (const k of named) if (!t[1].every((u) => this.namesIt(u, k))) this.parting.add(k);
    const d = this.types.push(["union", its]) - 1, name = this.typeNames.get(id);
    this.asSaid.add(d);
    this.madeOf.set(d, id);
    this.partedAs.set(id, d);
    if (name !== undefined) this.typeNames.set(d, name);
    return d;
  }
  private readonly partedAs = new Map<number, number>();
  private handedTy(u: number): Ty { const l = this.looseBy.get(u); return this.types[this.handedAs(u) ?? (l?.whole ? l.all : u)]!; }
  private namesIt(u: number, k: string): boolean {
    // (a function has a `call`, and an `object` or a `{}` may be one)
    const v = this.handedTy(u);
    return k === "call" && (v[0] === "fn" || v[0] === "object" || (v[0] === "obj" && !v[1].length && v[2] === null)) ? true : v[0] === "obj" ? v[1].some(([name]) => name === k) : v[0] === "cls" ? v[2] !== undefined && this.namesIt(v[2], k) : (v[0] === "inter" || v[0] === "union") && v[1].some((w) => this.namesIt(w, k));
  }
  private lacking(id: number, besides: readonly string[] = []): number | undefined {
    const as = (u: number, ty: Ty): number => { const d = this.types.push(ty) - 1, name = this.typeNames.get(u); this.asSaid.add(d); this.madeOf.set(d, u); if (name !== undefined) this.typeNames.set(d, name); return d; };
    // (of a part of one nothing is said: another part may have the method)
    const part = (u: number): number => { const v = this.handedTy(u); return as(u, v[0] === "cls" && v[2] !== undefined ? ["cls", v[1], part(v[2])] : v[0] === "inter" || v[0] === "union" ? [v[0], v[1].map(part)] : v); };
    const none = [...new Set([...this.lookedFor, ...besides])].filter((k) => !this.namesIt(id, k)).map((k): [string, boolean, number] => [k, true, this.internTy(["never"], "never")]), t = this.types[id]!;
    // (that says all there is to say of the names that are left out here: what is a function has a `call`)
    const rest = (): number => { const d = this.internTy(["obj", none, null]); this.asSaid.add(d); return d; };
    if (t[0] === "inter") return as(id, ["inter", [...t[1].map(part), ...(none.length ? [rest()] : [])]]);
    if (!none.length) return undefined;
    switch (t[0]) {
      case "obj": return as(id, ["obj", [...t[1], ...none], t[2]]);
      case "cls": {
        if (t[2] === undefined) break;
        // (what its shape says is looked at for itself)
        const its = besides.length ? this.lacking(t[2], besides) : undefined;
        return its === undefined ? undefined : as(id, ["cls", t[1], its]);
      }
      case "arr": case "tuple": case "fn": case "object": break;
      default: return undefined;
    }
    return as(id, ["inter", [as(id, t), rest()]]);
  }
  private readonly searched = { names: new Set<string>(), types: new Set<number>(), turned: new Set<number>() };
  private readonly touched: boolean;
  /** What a caller may hand over for a parameter of which nothing is said: anything, but told apart by what the module looks for in it (src/looks.ts), so
   *  that a test tells one from another. Undefined where it looks for nothing. */
  private partsOfAny(p: ts.Symbol, t: ts.Type): number | undefined {
    const d = p.valueDeclaration;
    if (!this.isTold(t) || !d || !ts.isParameter(d) || d.dotDotDotToken || d.getSourceFile() !== this.file) return undefined;
    const parts = this.partsBy([this.finding.ofVariable(d)]);
    return parts && this.internTy(["union", [...(["str", "num", "bool", "big", "sym"] as const).map((k) => this.internTy(["prim", k])), this.internTy(["undef"]), this.internTy(["null"]), ...parts]], this.checker.typeToString(t));
  }
  private get finding(): Looks { return this.finder ??= new Looks(this.checker, this.file); }
  private isTold(t: ts.Type): boolean { return this.libraryMode && !this.touched && (t.flags & (ts.TypeFlags.Unknown | ts.TypeFlags.Any)) !== 0; }
  /** The functions and the objects that there may be. */
  private partsBy(sites: readonly Looked[]): number[] | undefined {
    const objects = this.objectsOfAny(sites, 0, false);
    return objects.length < 2 ? undefined : [...this.objectsOfAny(sites, 0, false, true).map((o) => { const f = this.internTy(["inter", [this.anyFunction(), o]]); this.searched.types.add(f); return f; }), ...objects];
  }
  /** The same for what comes from outside in any other way: where it is read under a name or as an element, by all that the module looks for in what stands
   *  there, and else by what it looks for in what the expression or the variable has. */
  private partsRead?: { names: ReadonlyMap<string, number>; elements: number | undefined };
  private partsOfRead(i: Instr): number | undefined {
    if (!this.libraryMode || this.touched || this.entering || (i[0] !== "get" && i[0] !== "index" && i[0] !== "elem")) return undefined;
    if (!this.partsRead) {
      const { names, elements } = this.finding.everywhere(), as = (sites: readonly Looked[]): number | undefined => { const parts = this.partsBy(sites); return parts && this.internTy(["union", parts]); };
      this.partsRead = { names: new Map([...names].flatMap(([k, sites]) => { const parts = as(sites); return parts === undefined ? [] : [[k, parts]]; })), elements: as(elements) };
    }
    return i[0] === "get" ? this.partsRead.names.get(i[3]) : this.partsRead.elements;
  }
  /** Gives d what stands at v, and in place of something from outside of which nobody knows anything one of the parts. */
  private asParts(d: number, v: number, parts: number, n: ts.Node): void {
    const test = (of: number, t: Test, truth: boolean, to = this.temp(n)): number => { this.emit(["assume", to, of, t, truth], n); return to; }, its = this.temp(n);
    test(v, ["made", "outside"], false, d);
    const theirs = test(v, ["made", "outside"], true), strange = test(test(theirs, ["made", "typed"], false), ["made", "shared"], false), typed = test(theirs, ["made", "typed"], true);
    // (one that was told apart by what is looked for somewhere else may come back. A type that tells of more is one of those that tell of less)
    const { all, some } = this.toldBefore(parts), rest = test(typed, ["isa", all], false);
    test(typed, ["isa", all], true, d);
    test(rest, ["isa", some], true, strange);
    test(rest, ["isa", some], false, d);
    test(theirs, ["made", "shared"], true, d);
    this.emit(["typed", its, parts], n);
    test(its, ["there", strange], true, d);
  }
  private lookedApart(v: number, t: ts.Type, looked: () => Looked, n: ts.Node, d?: number): number {
    const parts = this.isTold(t) ? this.partsBy([looked()]) : undefined;
    if (parts === undefined) return v;
    this.asParts(d ??= this.temp(n), v, this.internTy(["union", parts]), n);
    return d;
  }
  private listOfAny?: number;
  /** The types of `objectsOfAny`: all, or those that may be arrays. */
  private readonly whateverAt = new Map<boolean, number>();
  private whatever(lists: boolean): number {
    let at = this.whateverAt.get(lists);
    if (at === undefined) this.whateverAt.set(lists, at = this.types.push(["union", []]) - 1);
    return at;
  }
  /** The types of `objectsOfAny` that say something: of all that these are told apart by, and of not all of it. */
  private readonly toldBeforeAt = new Map<number, { all: number; some: number }>();
  private toldBefore(parts: number): { all: number; some: number } {
    let at = this.toldBeforeAt.get(parts);
    if (!at) this.toldBeforeAt.set(parts, at = { all: this.types.push(["union", []]) - 1, some: this.types.push(["union", []]) - 1 });
    return at;
  }
  private namesLooked(id: number): string[] {
    const t = this.types[id]!;
    return t[0] === "obj" ? t[1].flatMap(([k]) => (k === "call" || /^[\ue001\ue002]/.test(k) ? [] : [k])) : t[0] === "union" || t[0] === "inter" ? t[1].flatMap((u) => this.namesLooked(u)) : [];
  }
  private anyFunction(): number { return this.internTy(["fn", 0, [], 0, 0]); }
  /** The objects that there may be, first the one where all is as it is looked for, as `objectsApart` makes them for JSON. (What can be called is not among them, or there is nothing
   *  else: `called`.) */
  private objectsOfAny(sites: readonly Looked[], deep: number, lists: boolean, called = false): number[] {
    const never = this.internTy(["never"], "never"), below = new Map<string, number[]>();
    const as = (ps: [string, boolean, number][]): number => {
      const d = this.internTy(["obj", [...ps, ...(called ? [] : [["call", true, never] as [string, boolean, number]]), [lists ? NO_LIST : WHATEVER, true, never]], 0]);
      this.asSaid.add(d);
      this.searched.types.add(d);
      return d;
    };
    // (what looks into its own parts, and into the parts of those, does so without an end)
    const all = deep < DEEP ? waysOf(sites, deep, OF_ANY).filter((way) => !way.has("call")) : [];
    if (all.length < 2) return [as([])];
    // (a type has no way to say that a text is any but this one)
    const out = new Map([...new Set(all.flatMap((way) => [...way.keys()]))].map((k) => [k, writtenThere(sites, k)]));
    const besides = (way: ReadonlyMap<string, ReadonlySet<Kind>>): [string, boolean, number][] => [...way].flatMap(([k, kinds]) => out.get(k)!.filter((w) => !kinds.has(w)).map((w): [string, boolean, number] => [toldBy(k, w), true, never]));
    return all.map((way) => as([...besides(way), ...[...way].map(([k, kinds]): [string, boolean, number] => {
      this.searched.names.add(k);
      let its = below.get(k);
      if (!its) { const here = under(sites, k), arrays = here.some((l) => l.kinds.has("array")); below.set(k, its = this.objectsOfAny(here, deep + 1, arrays)); }
      return [k, kinds.has("absent"), this.anyOf([...kinds].flatMap((kind) => this.typesOf(kind, its)))];
    })]));
  }
  private anyOf(ids: number[]): number { return ids.length === 1 ? ids[0]! : ids.length ? this.internTy(["union", ids]) : this.internTy(["never"], "never"); }
  private typesOf(kind: Kind, objects: readonly number[]): number[] {
    switch (kind) {
      case "absent": return [];
      case "undefined": return [this.internTy(["undef"])];
      case "null": return [this.internTy(["null"])];
      case "string": return [this.internTy(["prim", "str"])];
      case "number": return [this.internTy(["prim", "num"])];
      case "boolean": return [this.internTy(["prim", "bool"])];
      case "bigint": return [this.internTy(["prim", "big"])];
      case "symbol": return [this.internTy(["prim", "sym"])];
      case "function": return [this.anyFunction()];
      case "array": return [this.listOfAny ??= this.internTy(["arr", 0])];
      case "object": return [objects[0]!];
      case "other": return objects.length > 1 ? objects.slice(1) : [...objects];
      default: { const [is, value] = valueOf(kind); return [this.internTy(["lit", is, value], is === "str" ? JSON.stringify(value) : value)]; }
    }
  }
  private readonly contracts = new Map<number, number>();
  /** For the types of the places, those that ask for the whole of what the type says, where the types themselves ask for less. */
  /** The places where the library asks: its rules here say what it does with whatever it is given. */
  private readonly theirAsking = new Set<number>();
  private whole(): Map<number, number> {
    const done = new Map<number, number>(), out = new Map<number, number>();
    const by = (id: number): number | undefined => {
      const l = this.looseBy.get(id), t = this.types[id]!;
      if (l) return l.all;
      return t[0] === "fn" ? id : undefined;             // (what it takes and gives is asked where it is called)
    };
    const expand = (id: number): number => {
      let cur = id;
      for (let i = 0; i < 8; i++) { const next = this.changed(cur, by, done); if (next === cur) break; cur = next; }
      return cur;
    };
    for (const { goal } of [...this.places]) if (goal !== undefined && !out.has(goal)) { const all = expand(goal); if (all !== goal) out.set(goal, all); }
    return out;
  }
  /** What a class below a function inherits from is that function, whoever asks. */
  private foundAbove(): void {
    if (!this.aboveIs.size) return;
    // (by all the names that are there, but for its `prototype`, of which the class has one of its own. What stands under a name that was worked out is found by each
    //  of them, and by a number)
    const names = new Set(this.fns.flatMap(({ code }) => code.flatMap((i) => i.slice(1).filter((k) => typeof k === "string" && k !== "prototype" && !k.includes("\ue001")) as string[])));
    for (const [d, [f, n]] of this.belowAt) this.writing(this.places[d]!.home, () => {
      for (const k of names) { const v = this.temp(n); this.emit(["own", v, f, k], n); this.emit(["define", d, k, v], n); }
      const i = this.prim("num", n), v = this.temp(n);
      this.emit(["index", v, f, i], n);
      this.emit(["defineIndex", d, i, v], n);
    });
    const all = this.place("", "value", this.file, undefined, 0);
    for (const f of this.aboveIs.values()) { const outer = this.fn; this.fn = this.places[f]!.home; this.emit(["copy", all, f], this.file); this.fn = outer; }
    for (const [f, { code }] of this.fns.entries()) for (const [n, i] of [...code].entries()) if (i[0] === "protoOf") this.writing(f, () => {
      const at = this.at[f]![n]!, fn = this.temp(at), own = this.temp(at), cls = this.temp(at);
      this.emit(["assume", fn, i[2], ["typeof", "function"], true], at);
      this.emit(["assume", own, fn, ["made", "function"], false], at);
      this.emit(["assume", cls, own, ["made", "outside"], false], at);
      this.emit(["assume", i[1], all, ["there", cls], true], at);
    });
  }
  /** The place of all that code from outside has got hold of. */
  private get gone(): number { return this.goneAt ??= this.place("code from outside", "outside", this.file, undefined, 0); }
  /** And that of what the library keeps for the program to find again. */
  private get keeps(): number { return this.keepsAt ??= this.place("what the library keeps", "outside", this.file, undefined, 0); }
  /** And those of all that the program deletes something of: of what literals have made, and of all else. */
  private get lessened(): readonly [number, number] {
    if (this.lessenedAt === undefined) {
      const at = this.lessenedAt = [0, 0].map(() => this.place("", "value", this.file, undefined, 0)) as [number, number];
      this.writing(0, () => { for (const q of at) this.write(["undef", q], this.file); });
    }
    return this.lessenedAt;
  }
  /** (For the kernel an object may be the same as any instance. One that a constructor returns stands where the instance does: `instead`) */
  private lessens(o: number, node: ts.Node): void { this.lessened.forEach((q, i) => this.write(["assume", q, o, ["made", "literal"], i === 0], node)); }
  /** Something from outside as such: nothing that has gone there. */
  private get nobodys(): number {
    if (this.nobodysAt === undefined) {
      const n = this.file, only = this.nobodysAt = this.place("", "value", n, undefined, 0);
      this.writing(0, () => {
        const any = this.temp(n);
        this.emit(["outside", any], n);
        this.emit(["assume", only, any, ["made", "outside"], true], n);
      });
    }
    return this.nobodysAt;
  }
  /** What whoever calls the module has got hold of without being given it: what is exported, and what that gives. */
  private get callable(): number {
    if (this.callableAt === undefined) {
      const q = this.callableAt = this.place("", "value", this.file, undefined, 0);
      // (that may be nothing)
      this.writing(0, () => this.emit(["undef", q], this.file));
    }
    return this.callableAt;
  }
  /** All that is given the stack of an error. */
  private get stackGiven(): number | null {
    if (this.stackGivenAt !== undefined) return this.stackGivenAt;
    this.stackGivenAt = null;
    for (const [f, { code }] of this.fns.entries()) for (const i of [...code]) if (i[0] === "define" && i[2] === "stack") {
      const q = this.stackGivenAt ??= this.place("", "value", this.file, undefined, 0);
      this.writing(f, () => this.emit(["copy", q, i[1]], this.file));
    }
    return this.stackGivenAt;
  }
  /** All that whoever calls the module has got hold of. */
  private get handedBack(): number { return this.handedBackAt ??= this.place("", "value", this.file, undefined, 0); }
  /** What of that may come wherever something from outside does (`kept` for the kernel): they hand it back where a type says nothing.
   *  They do no more with it than its type lets them, unlike what is `gone`. */
  private get back(): number { return this.backAt ??= this.place("", "value", this.file, undefined, 0); }
  /** What the program has made and the library, or code from outside, has got hold of: it may call that whenever it runs itself. (Where
   *  the program makes proxies all that they have got hold of: a proxy is something from outside too, and so may its target be.) */
  private get ours(): number {
    if (this.oursAt === undefined) {
      const n = this.file, all = this.oursAt = this.place("", "value", n, undefined, 0);
      this.writing(0, () => { for (const q of [this.gone, this.keeps, ...(this.libraryMode ? [this.callable] : [])]) { const s = this.temp(n); this.emit(["assume", s, q, ["has", "toString"], true], n); this.emit(this.proxies ? ["copy", all, s] : ["assume", all, s, ["made", "outside"], false], n); } });
    }
    return this.oursAt;
  }
  /** What says of a value whether it is an instance of something, where the program has put that under the library's symbol without
   *  naming it: a proxy's trap was told it. (Where the program does name it, all that may have something there is asked.) */
  private get saying(): number | undefined { return this.proxies && !this.symbols.has(HAS_INSTANCE) ? (this.sayingAt ??= this.place("", "value", this.file, undefined, 0)) : undefined; }
  /** What `Reflect.construct` has been told to make something for: any `new.target` may be that. */
  private get newTargets(): number {
    if (this.targetsAt === undefined) {
      const q = this.targetsAt = this.place("", "value", this.file, undefined, 0);
      this.writing(0, () => { this.emit(["copy", q, q], this.file); });
    }
    return this.targetsAt;
  }
  /** And that of what such code makes with `new`: instances of the program's classes, or of its own below them. */
  private get madeThere(): number { return this.madeAt ??= this.place("what code from outside makes", "outside", this.file, undefined, 0); }
  /** What code from outside does with what it has got hold of (`gone`), whenever that is: all that any code can do. It reads
   *  under every name and stores there, calls with whatever it has, makes instances, throws, and catches what the program
   *  throws; and it keeps what that gives. What it leaves alone, one can only take for granted: what the library has, every
   *  prototype, and what an object has under one of the library's symbols. */
  private fromOutside(gone: number, kept: number): void {
    const n = this.file, say = (i: Instr): void => { this.fns[0]!.code.push(spelled(i)); this.at[0]!.push(n); };
    const of = (q: number, ...tests: [Test, boolean][]): number => tests.reduce((s, [test, truth]) => { const d = this.temp(n); say(["assume", d, s, test, truth]); return d; }, q);
    const names = this.temp(n), found = this.temp(n), more = this.temp(n), back = this.temp(n), open = this.temp(n), caught = this.temp(n);
    const under = this.temp(n), gives = this.temp(n), theirs: Test = ["made", "library"], prototype: Test = ["made", "prototype"], callable: Test = ["typeof", "function"];
    say(["outside", gone]);
    // (and so what the library keeps: `process.emit("exit", x)` calls that with x)
    say(["copy", gone, kept]);
    say(["prim", names, "str"]);
    // What the program has given it. (Of what the library has it knows all, and gets nothing new there. A function of the
    // library's does no more for it than what is written here. What a constructor has returned it finds with the rest of the class.)
    const given = of(gone, [["made", "outside"], false], [["has", "toString"], true], [theirs, false], [["made", "theirs"], false]), code = of(given, [callable, true]);
    say(["index", under, given, names]);
    say(["copy", found, under]);
    for (const get of [true, false]) say(["accessor", found, given, null, get]);
    // (no text is ever made to be this name: one has to write it. What stands under `prototype` is above what `new` gives)
    say(["get", found, given, "constructor"]);
    say(["protoOf", found, given]);
    say(["assume", back, of(found, [theirs, false]), ["made", "theirs"], false]);
    say(["arr", more]);
    say(["putElem", more, gone]);
    say(["call", gives, code, gone, [], more]);
    say(["copy", back, gives]);
    // (of the library's own things it knows none but by what the program puts under a name, gives it back or throws)
    if (this.prototypeAt) for (const q of [under, gives, caught]) say(["assume", gone, q, ["made", "shared"], true]);
    // (nothing gives anything that is neither a maker nor made by `bind` of one)
    const makers = of(code, [["made", "maker"], true]), anew = this.temp(n);
    if (this.binds) { say(["assume", makers, code, ["made", "bound"], true]); say(["obj", anew, this.shapeOf([ANEW, ANEW_THERE])]); }
    construct(this.out(n), this.madeThere, makers, [[], more], anew);
    say(["copy", back, this.madeThere]);
    const things = (q: number): number => of(q, [["typeof", "object"], true], [["arr"], false], [["made", "numbers"], false], [prototype, false]);
    // (that may be of a class of its own below this one: it has another `constructor` then)
    say(["define", things(of(this.madeThere, [["made", "outside"], false], [["has", "toString"], true])), "constructor", of(gone, [callable, true])]);
    for (const q of [code, things(given)]) say(["copy", open, q]);
    if (this.changes) say(["assume", open, gone, prototype, true]);
    // (of the library's own things there is no rule for that)
    if (this.fills) say(["assume", open, this.madeThere, ["made", "shared"], true]);
    say(["defineIndex", open, names, gone]);
    const arrays = of(given, [["arr"], true]);
    say(["putElem", arrays, gone]);
    say(["putNamed", arrays, gone]);
    // (behind a proxy without a trap an array takes what the program stores on the proxy, whatever name it has)
    if (this.replaces && this.proxies) { const any = this.temp(n); say(["prim", any, "str"]); say(["defineIndex", arrays, any, gone]); }
    say(["throw", gone]);
    say(["catch", caught]);
    say(["assume", back, caught, ["there", given], true]);
    // (it hands on none of the library's own things, and no text that none spells which is made as the program runs: a proxy's
    //  handler may have been given one)
    let on = of(back, [["made", "shared"], false]);
    for (const k of this.proxies ? unmadeNames : []) { const text = this.temp(n); say(["const", text, "str", k]); on = of(on, [["same", text], false]); }
    say(["copy", gone, on]);
  }
  /** Does a function syntactically take an array-used parameter and directly return that parameter (copy-on-write / in-place append)? */
  private returnsArrayParam(d: ts.FunctionLikeDeclaration): boolean {
    if (!d.body || !ts.isBlock(d.body) || !d.parameters.length) return false;
    const params = new Map<ts.Declaration, { returned: boolean; arrayUse: boolean }>();
    for (const p of d.parameters) if (ts.isIdentifier(p.name)) params.set(p, { returned: false, arrayUse: false });
    if (!params.size) return false;
    const paramOf = (e: ts.Expression): { returned: boolean; arrayUse: boolean } | undefined => {
      e = bare(e);
      if (!ts.isIdentifier(e)) return undefined;
      const s = this.symbol(e), decl = s && this.inProgram(s) ? key(s) : undefined;
      return decl ? params.get(decl) : undefined;
    };
    const walk = (n: ts.Node): void => {
      if (isFunction(n) || ts.isClassLike(n) || ts.isModuleDeclaration(n)) return;
      if (ts.isReturnStatement(n) && n.expression) {
        const checkRet = (e: ts.Expression): void => {
          e = bare(e);
          const p = paramOf(e);
          if (p) { p.returned = true; return; }
          if (ts.isConditionalExpression(e)) { checkRet(e.whenTrue); checkRet(e.whenFalse); }
        };
        checkRet(n.expression);
      }
      if (ts.isPropertyAccessExpression(n) && /^(push|pop|shift|unshift|slice|splice|concat|sort|reverse|map|filter|forEach)$/.test(n.name.text)) {
        const p = paramOf(n.expression);
        if (p) p.arrayUse = true;
      } else if (ts.isElementAccessExpression(n)) {
        const p = paramOf(n.expression);
        if (p) p.arrayUse = true;
      } else if (ts.isForOfStatement(n)) {
        const p = paramOf(n.expression);
        if (p) p.arrayUse = true;
      }
      ts.forEachChild(n, walk);
    };
    ts.forEachChild(d.body, walk);
    for (const info of params.values()) if (info.returned && info.arrayUse) return true;
    return false;
  }
  /** Do the types of the function leave open what is given and what comes back: a type parameter, `any`, or several signatures? (And what
   *  a trap of a proxy gives is read under a name, of which each has a type of its own.) */
  private saysNothing(d: ts.FunctionLikeDeclaration): boolean {
    const s = this.checker.getSignatureFromDeclaration(d), open = (t: ts.Type): boolean => (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0;
    return d.typeParameters !== undefined || (s !== undefined && (open(this.checker.getReturnTypeOfSignature(s)) || d.parameters.some((p) => open(this.typeOf(p))))) || (d.name !== undefined && (this.checker.getSymbolAtLocation(d.name)?.declarations?.length ?? 0) > 1) || this.returnsArrayParam(d) || (this.follows && isTrap(d));
  }
  /** Whose calls are told apart. */
  private leftOpen(): Apart {
    const fns = new Map<number, "calls" | "object">(), classes = new Set<number>();
    for (const [n, c] of this.classOf) if ((n as ts.ClassLikeDeclaration).typeParameters) {
      const { init } = this.classes[c]!;                    // (what a field begins with each of its objects has for itself)
      for (const d of this.copiesOf(c)) classes.add(d);
      if (init !== null) fns.set(init, "object");
    }
    for (const [n, fs] of this.pairs) if (classes.has(this.classOf.get(n.parent)!)) for (const f of fs) fns.set(f, "object");
    for (const [n, f] of this.fnOf) {
      const d = n as ts.FunctionLikeDeclaration, c = ts.isClassLike(d.parent) ? this.classOf.get(d.parent) : undefined;
      if (this.saysNothing(d)) fns.set(f, "calls");
      else if (c !== undefined && classes.has(c)) fns.set(f, "object");
    }
    // (who hands a number of its own on to one that chooses by it chooses too)
    for (let more = true; more;) {
      more = false;
      for (const [by, to] of this.handsOn) { const g = this.fnOf.get(to); if (g !== undefined && this.choosing.has(g) && !this.choosing.has(by)) { this.choosing.add(by); more = true; } }
    }
    for (const f of this.choosing) if (!fns.has(f)) fns.set(f, "calls");
    return { fns, classes };
  }

  /** The classes get their numbers, assignments and the enums used as values are found, before anything is written. */
  private prepare(): void {
    const decls = this.decls, accessors: ts.PropertyName[] = [], calls: ts.CallExpression[] = [], values: ts.PropertyAccessExpression[] = [], makers: (ts.Expression | undefined)[] = [];
    // (does it write out a descriptor with an accessor, or ask for one?)
    let described = false, asked = false;
    // (a name that the program has given something itself: `Kind.File` is no file of the library's)
    const isOwn = (n: ts.Node): boolean => { const all = ts.isIdentifier(n) ? this.meaning(n)?.declarations : undefined; return all !== undefined && all.every((d) => d.getSourceFile() === this.file && !ts.isImportSpecifier(d) && !ts.isImportClause(d) && !ts.isNamespaceImport(d)); };
    const assign = (target: ts.Node): void => {
      if (ts.isIdentifier(target)) {
        const s = this.symbol(target);
        if (s) push(this.assigned, key(s), target);
        return;
      }
      if (ts.isElementAccessExpression(target)) this.targets.add(target);
      if (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target)) this.overwritten.add(target);
      if (ts.isPropertyAccessExpression(target) && unmadeNames.has(target.name.text)) this.unmade.add(target.name.text);
      if (ts.isPropertyAccessExpression(target) ? target.name.text === "__proto__" : ts.isElementAccessExpression(target) && this.named(target.argumentExpression) === "__proto__") this.relinks = this.storesProto = true;
      else if (isAround(target) || ts.isSpreadElement(target) || ts.isSpreadAssignment(target)) assign(target.expression);
      else if (ts.isArrayLiteralExpression(target)) target.elements.forEach(assign);
      else if (ts.isObjectLiteralExpression(target)) target.properties.forEach(assign);
      else if (ts.isPropertyAssignment(target)) assign(target.initializer);
      else if (ts.isShorthandPropertyAssignment(target)) assign(target.name);
      else if (ts.isBinaryExpression(target)) assign(target.left);                  // (with what stands in for nothing)
    };
    const walk = (n: ts.Node): void => {
      // (its number is in the private names that stand in it)
      if (ts.isClassLike(n) && !ambient(n)) this.classOf.set(n, decls.push(n) - 1);
      if (ts.isBinaryExpression(n) && stores(n.operatorToken.kind)) assign(n.left);
      if (steps(n)) assign(n.operand);
      if (ts.isIdentifier(n) && isReceived(n)) { const s = this.symbol(n), d = s && key(s); if (d) this.receiving.add(d); }
      if ((ts.isForOfStatement(n) || ts.isForInStatement(n)) && !ts.isVariableDeclarationList(n.initializer)) assign(n.initializer);
      // (a `var` is one variable however often its declaration runs: a closure made in a loop sees the last value)
      if (ts.isVariableDeclarationList(n) && !(n.flags & ts.NodeFlags.BlockScoped)) for (const d of n.declarations) namesIn(d.name).forEach(assign);
      if (ts.isAccessor(n) || ts.isPropertyDeclaration(n) && ts.isAutoAccessorPropertyDeclaration(n)) accessors.push(n.name);
      if (ts.isCallExpression(n)) calls.push(n);
      if (ts.isNewExpression(n)) makers.push(n.expression);
      // (as a property's name: a text that is none may still get there, and is asked of a function that has no rule for it)
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && n.text === "prototype") {
        const p = n.parent;
        if (ts.isPropertyAccessExpression(p) && p.name === n || ts.isElementAccessExpression(p) && p.argumentExpression === n) makers.push(p.expression);
        else if (ts.isObjectLiteralElement(p) || ts.isObjectBindingPattern(p.parent) || ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && this.libraryName(p.expression.expression) !== undefined) makers.push(undefined);
      }
      if (this.atTop(n)) this.tops = true;
      if (ts.isPropertyAssignment(n) ? isPrototype(n.name) : ts.isPropertyAccessExpression(n) && this.relinking(n)) this.relinks = true;
      // (a function of the library's that is named but not called where it stands)
      if (ts.isPropertyAccessExpression(n) && !isCallee(n)) values.push(n);
      if (ts.isVariableDeclaration(n) && n.initializer && ts.isPropertyAccessExpression(n.initializer) && n.initializer.name.text === "prototype") this.methodsOnly(n, n.initializer);
      // (parentheses around it do not read it once more)
      const text = isAround(n) ? undefined : this.textIn(n);
      if (text !== undefined) push(this.mentions, text, n.end);
      const entry = ts.isCallExpression(n) ? this.entryOf(n, HAS) : undefined, holder = entry && this.textIn(bare(entry.object));
      if (holder !== undefined) for (const by of [HAS, HELD]) push(this.mentions, `${holder}.${by}${entry!.name.slice(HAS.length)}`, n.end);
      if (ts.isDeleteExpression(n)) { const of = bare(n.expression); this.overwritten.add(of); this.deleted.add(ts.isPropertyAccessExpression(of) ? this.nameOf(of.name) : ts.isElementAccessExpression(of) ? this.named(of.argumentExpression) : undefined); }
      if (ts.isClassElement(n) && n.name && modified(n, K.StaticKeyword)) { const k = this.nameOf(n.name); if ((k ?? "name") === "name") this.staticName = true; if ((k ?? "length") === "length") this.staticLength = true; }
      if (ts.isPropertyAccessExpression(n)) {
        const k = this.named(n);
        if (k !== undefined) this.symbols.add(k);
        if (k !== undefined && !ts.isComputedPropertyName(n.parent) && !(ts.isElementAccessExpression(n.parent) && n.parent.argumentExpression === n)) this.aliased.add(k);
      }
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && n.text === "bind") { this.binds = true; if (this.isOfFunctions(n)) this.bindsOne = true; }
      if ((ts.isStringLiteralLike(n) || (ts.isIdentifier(n) && (n.parent as Partial<ts.NamedDeclaration>).name === n && !ts.isPropertyAccessExpression(n.parent))) && isReceiving(n.text)) this.otherwise.add(n.text);
      // (where one is read nothing comes to stand there. A text may be one of JSON, with the name in it)
      if (ts.isIdentifier(n) && unmadeNames.has(n.text) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) this.unmade.add(n.text);
      if (ts.isIdentifier(n) && n.text === "Proxy") {
        this.proxies = true;
        const by = n.parent;
        if (!ts.isNewExpression(by) || by.expression !== n || by.arguments?.length !== 2 || by.arguments.some(ts.isSpreadElement)) this.follows = false;
        else for (const k of this.namesOfProxy(this.typeOf(by), this.typeOf(by.arguments[0]!))) this.proxied.add(k);
      }
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && /^(prototype|__proto__|getPrototypeOf)$/.test(n.text)) this.prototypes = true;
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && /^(getPrototypeOf|__proto__|constructor)$/.test(n.text) && isAskedFor(n)) this.owns = true;
      if (ts.isStringLiteralLike(n)) for (const k of unmadeNames) if (n.text.includes(k)) this.unmade.add(k);
      // (what lists all that a thing has gives two of them, as a text of JSON may, and the program may store something under each
      //  name that it gets)
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && listing.has(n.text) || readsJson(n)) for (const k of ["constructor", "prototype"]) this.unmade.add(k);
      if (ts.isObjectLiteralElement(n) && n.name && ["get", "set"].includes(this.nameOf(n.name) ?? "get") || ts.isStringLiteralLike(n) && ["get", "set"].includes(n.text)) described = true;
      if (ts.isIdentifier(n) && /^getOwnPropertyDescriptors?$/.test(n.text)) asked = true;
      if (ts.isIdentifier(n) && libraryClasses.has(n.text) && this.libraryName(n)) this.libraryNames.add(n.text);
      if (ts.isRegularExpressionLiteral(n)) this.libraryNames.add("RegExp");
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && /^(create|groupBy)$/.test(n.text)) this.bares = true;
      // (what a view stands on has a class that nobody has to name)
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && n.text === "buffer") this.libraryNames.add("ArrayBuffer");
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && /^(URL(SearchParams)?|searchParams|pathToFileURL)$/.test(n.text) && !isOwn(n)) for (const k of ["URL", "URLSearchParams"]) this.libraryNames.add(k);
      if (ts.isIdentifier(n) && /^(fetch|Request|Response|Headers|Blob|File|FormData|Abort(Controller|Signal))$/.test(n.text) && !isOwn(n)) for (const k of OF_THE_WEB) this.libraryNames.add(k);
      if (ts.isIdentifier(n)) {
        const s = this.meaning(n);
        // (one that a namespace exports is that one's property, which one gets at in other ways)
        const exported = s !== undefined && this.spaces && s.declarations?.some(exportedFrom);
        if (s && s.flags & ts.SymbolFlags.Enum && (exported || !ts.isEnumDeclaration(n.parent)) && (!ts.isTypeNode(n.parent) || ts.isExpressionWithTypeArguments(n.parent)) && !ts.isQualifiedName(n.parent)) {
          const use = this.enumUse(n, s);
          if (use !== "a member") this.enumsAsObjects.add(key(s));
          if (use === "a value") this.enumsAsValues.add(key(s));
        }
      }
      ts.forEachChild(n, walk);
    };
    this.spaces = this.file.statements.some(ts.isModuleDeclaration);
    // (as before anything of it is stored: whoever has the object by another way would not find what is)
    const looks = (n: ts.Node): boolean => ts.isIdentifier(n) && !ts.isPartOfTypeNode(n) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) && this.isGlobalObject(n) && !this.seenThere(n) || (ts.forEachChild(n, (c) => looks(c) || undefined) ?? false);
    walk(this.file);
    // (whoever may import an enum may write to it)
    for (const s of this.openTo()) if (s.flags & ts.SymbolFlags.Enum) for (const as of [this.enumsAsObjects, this.enumsAsValues]) as.add(key(s));
    const meta = (n: ts.Node): boolean => ts.isMetaProperty(n) && n.keywordToken === K.ImportKeyword && !(isWhere(n.parent) && !this.overwritten.has(n.parent)) || (ts.forEachChild(n, (c) => meta(c) || undefined) ?? false);
    this.metaGoes = meta(this.file);
    for (const d of decls) {
      const s = d.name && this.checker.getSymbolAtLocation(d.name);
      const id = this.classes.length;
      // (once, where no function, no loop and no member of a class is around it)
      const once = !ts.findAncestor(d.parent, (p) => isFunction(p) || ts.isIterationStatement(p, false) || ts.isClassElement(p));
      this.classes.push({ name: d.name?.text ?? "(class)", parent: null, members: [], init: null, ctor: null, once, outside: false, born: [] });
      this.classBegins.set(d.pos, id);
      this.classIds.set(s ? key(s) : d, id);
    }
    const many: ts.ClassLikeDeclaration[] = [];
    for (const d of decls) {
      const c = this.classOf.get(d)!, up = extendedBy(d), all = up && this.basesOf(up);
      if (!all || all.length < 2) continue;
      this.copies.set(c, [c, ...all.slice(1).map(() => this.classes.push({ ...this.classes[c]! }) - 1)]);
      many.push(d);
    }
    for (const d of decls) {
      const c = this.classOf.get(d)!, up = extendedBy(d), all = up && this.basesOf(up), one = up && this.classNamed(up);
      if (one !== undefined) this.extended.set(c, one);
      else for (const [n, by] of (all ?? []).entries()) { const p = this.basedOn(by); if (p !== undefined) this.extended.set(this.copiesOf(c)[n]!, p); }
    }
    for (const d of decls) for (const [n, by] of (this.baseList(d) ?? []).entries()) if (by === FUNCTION) { this.constructs = true; this.relinks = true; this.belowFunctions.add(this.copiesOf(this.classOf.get(d)!)[n]!); }
    for (const d of decls) { const up = extendedBy(d), path = up && this.libraryPath(up); if (path !== undefined && UNREAD.has(path)) this.belowUnread.add(this.classOf.get(d)!); }
    const returns = decls.filter((d) => d.members.some((m) => ts.isConstructorDeclaration(m) && m.body !== undefined && givesInside(m.body))).map((d) => this.classOf.get(d)!).concat([...this.belowFunctions]);
    for (const c of returns.length ? this.classes.keys() : []) if (returns.some((r) => this.isBelow(c, r))) this.returning.add(c);
    for (const d of many) for (const c of this.copiesOf(this.classOf.get(d)!)) this.decls[c] = d;
    this.globalGoes = looks(this.file);
    for (const at of this.mentions.values()) at.sort((a, b) => a - b);
    // (with a third argument the object inherits from what stands under `prototype` there. As a value it may be called with any)
    for (const c of calls) if (this.libraryPath(bare(c.expression)) === "Object.getOwnPropertyDescriptors" && c.arguments[0] && this.typeOf(c.arguments[0]).getCallSignatures().length) makers.push(undefined);
    for (const c of calls) if (this.libraryPath(bare(c.expression)) === "Reflect.construct") makers.push(c.arguments.length === 2 && !c.arguments.some(ts.isSpreadElement) ? c.arguments[0] : undefined);
    if (values.some((e) => this.libraryPath(e) === "Reflect.construct")) makers.push(undefined);
    // (what such an object inherits is what the program puts on the function's `prototype`)
    if (makers.some((e) => !e || this.libraryPath(e) === undefined && this.classNamed(e) === undefined)) this.constructs = this.relinks = true;
    described ||= asked && accessors.length > 0;
    const loose = (k: string | undefined, settable = true): void => { this.accessors.add(k); this.looseAccessors.add(k); if (settable) this.settable.add(k); };
    // (what a constructor gives instead of its instance has the private members of the classes below)
    if (!this.proxies || this.returning.size) this.follows = false;
    // (what everything may have under such a name may be an accessor, and comes to be another while nobody stores to the object)
    this.everywhere.forEach((k) => { loose(k); });
    for (const n of accessors) {
      const k = this.nameOf(n), c = n.parent.parent, settable = !ts.isGetAccessor(n.parent);
      // (an abstract one is only said: there is nothing to run)
      if (ts.isClassLike(c) && !ambient(c) && modified(n.parent, K.AbstractKeyword)) continue;
      if (k === undefined) loose(ts.isComputedPropertyName(n) ? this.workedOut(n.expression) : undefined, settable);
      // (what stands for an instance gets these as its own)
      else if (ts.isPrivateIdentifier(n) && ts.isClassLike(c) && this.returnsAbove(this.classOf.get(c))) loose(k, settable);
      else if (ts.isClassLike(c) && !ambient(c) && !modified(n.parent, K.StaticKeyword)) { this.accessors.add(k); if (settable) this.settable.add(k); push(this.classAccessors, k, c); } else loose(k, settable);
    }
    // (what a decorator gives for a method or an accessor takes its place on the prototype)
    for (const d of decls) for (const m of d.members) if (decoratorsOf(m).length && (ts.isMethodDeclaration(m) || ts.isAccessor(m) || ts.isAutoAccessorPropertyDeclaration(m)) && !modified(m, K.StaticKeyword)) {
      this.computedProtoMembers = true;
      if (!ts.isMethodDeclaration(m)) loose(this.nameOf(m.name), !ts.isGetAccessor(m));
    }
    // (what the library gives an accessor of its own)
    for (const n of calls) {
      const lib = this.libraryPath(bare(n.expression)), key = n.arguments.slice(0, 2).some(ts.isSpreadElement) ? undefined : n.arguments[1], k = key && this.keyOf(key);
      if ((lib === "Object.defineProperty" || lib === "Reflect.defineProperty") && !(n.arguments[2] && isListed(bare(n.arguments[2])))) this.hidden.add(k);
      if (lib === "Object.defineProperties" || lib === "Object.create" && n.arguments.length > 1) this.hidden.add(undefined);
      if (lib === "Object.defineProperties") this.redefines = true;
      if (lib === "Object.defineProperty" || lib === "Reflect.defineProperty") {
        this.redefines = true;
        if (k !== undefined && SIZES.has(k) && !this.hasValue(n.arguments[2])) this.sized = false;
        if ((k !== undefined || described) && !this.givesValue(n.arguments[2])) { if (k === undefined) this.describes = true; loose(k ?? (key && this.workedOut(key))); }
      }
      if (described && (lib === "Object.defineProperties" || lib === "Object.create" && n.arguments.length > 1) && !this.givesValues(n.arguments[1]) && !this.copiesOwn(n)) { this.describes = true; loose(undefined); }
      // (a class may be given a name of its own, which printing one of its instances reads)
      if ((lib === "Object.defineProperty" || lib === "Reflect.defineProperty") && (k ?? "name") === "name" || lib === "Object.defineProperties") this.staticName = true;
      if ((lib === "Object.defineProperty" || lib === "Reflect.defineProperty") && (k ?? "length") === "length" || lib === "Object.defineProperties") this.staticLength = true;
      if (lib === "Reflect.deleteProperty") this.deleted.add(k);
      this.symbolsListed(lib);
    }
    // (one of these as a value may be called with anything, from anywhere)
    for (const e of values) {
      const lib = this.libraryPath(e);
      if (lib === "Reflect.deleteProperty") this.deleted.add(undefined);
      if (lib === "Object.defineProperty" || lib === "Reflect.defineProperty" || lib === "Object.defineProperties") {
        this.staticName = this.staticLength = this.redefines = true;
        this.hidden.add(undefined);
        if (described) { this.describes = true; loose(undefined); }
      }
      this.symbolsListed(lib);
    }
    // (where nobody knows the names of the accessors, a copy may have one under any name)
    if (this.looseAccessors.all === undefined && calls.some((n) => this.copiesOwn(n))) this.describes = true;
    // (a pattern that is asked for its `flags` asks itself for each of them)
    if (FLAGS.some((k) => this.accessors.has(k))) loose("flags", false);
    // (and what the program stores somewhere under one, a proxy's trap may store under it somewhere else)
    if (this.proxies) for (const k of this.symbols) this.aliased.add(k);
    // (a proxy's trap is told by which of its symbols the library asks. What stands under these may be asked for so)
    if (this.proxies) for (const k of [TO_PRIMITIVE, TO_STRING_TAG, SPREADABLE]) this.symbols.add(k);
    if (this.heard === "stored") for (const k of SYMBOLS.values()) this.symbols.add(k);
    if (this.heard) for (const k of this.symbols) this.aliased.add(k);
  }
  /** May the constructor above that of the class return something else than the instance? */
  private returnsAbove(c: number | undefined): boolean { return c !== undefined && this.copiesOf(c).some((d) => { if (this.belowFunctions.has(d)) return true; const up = this.extended.get(d); return up !== undefined && this.returning.has(up); }); }
  /** What the constructor of the class at `f`, or of one above it, has returned, where that is an object: `new` and `super(...)`
   *  give that, and not the instance. (Which one it was, and for which call, nobody says.) */
  private instead(d: number, f: number, n: ts.Node): void {
    if (!this.returning.size) return;
    const mine = this.temp(n), v = this.temp(n);
    this.emit(["assume", mine, f, ["made", "outside"], false], n);
    this.emit(["get", v, mine, RETURNS], n);
    const ins: Instr = ["assume", d, v, ["has", "toString"], true];
    this.emit(ins, n);
    const last = this.fns[this.fn]!.code.at(-1);
    if (last && last[0] === "assume" && last[1] === d && last[2] === v) this.insteadInstrs.add(last);
  }
  /** The same for what stands above the class: of a function the class itself has it (`superFunction`). */
  private insteadOf(d: number, c: number, above: number, n: ts.Node): void {
    this.instead(d, above, n);
    for (const k of this.copiesOf(c)) if (this.belowFunctions.has(k)) this.instead(d, this.classPlace(k, n), n);
  }
  /** Does the call give something the prototype of all objects, as it is written? */
  private atTop(n: ts.Node): boolean {
    const by = ts.isCallExpression(n) && /^(Object|Reflect)\.setPrototypeOf$/.test(this.libraryPath(bare(n.expression)) ?? "") && !n.arguments.slice(0, 2).some(ts.isSpreadElement) ? n.arguments[1] : undefined;
    return by !== undefined && this.libraryPath(bare(by)) === "Object.prototype";
  }
  /** Is it a function of the library's that makes something the prototype of an object? (`Object.create(null)` gives one none.) */
  private relinking(e: ts.PropertyAccessExpression): boolean {
    if (e.name.text === "setPrototypeOf") return this.libraryPath(e) !== undefined;
    return e.name.text === "create" && this.libraryPath(e) === "Object.create" && !(ts.isCallExpression(e.parent) && e.parent.arguments[0]?.kind === K.NullKeyword);
  }
  /** The symbols that the library lists are an object's own, and among them may be one that the program writes out. */
  private symbolsListed(lib: string | undefined): void {
    if (lib === "Object.getOwnPropertySymbols" || lib === "Reflect.ownKeys") for (const k of this.symbols) this.aliased.add(k);
  }
  /** The name that is worked out there, where one can say which: a symbol of the library's, by whatever name the program has for
   *  it, and one that the program has made itself, which stands with the numbers. */
  private workedOut(e: ts.Expression): string | undefined {
    const of = this.behind(e);
    return this.keyOf(e) ?? this.named(of) ?? (ts.isPropertyAccessExpression(of) && isSpecies(this.libraryPath(of), of) ? NUMBERED : ts.isCallExpression(of) && this.libraryPath(bare(of.expression)) === "Symbol" ? NUMBERED : undefined);
  }
  /** What a `const` was given, be it by another. */
  private behind(e: ts.Expression, deep = 0): ts.Expression {
    e = bare(e);
    const s = ts.isIdentifier(e) && deep < 8 ? this.symbol(e) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    return d !== undefined && ts.isVariableDeclaration(d) && ts.isIdentifier(d.name) && (ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const) !== 0 && d.initializer !== undefined ? this.behind(d.initializer, deep + 1) : e;
  }
  /** Is it a descriptor that is written out and has no accessor, or an object of such? */
  private givesValue(e: ts.Expression | undefined): boolean {
    e = e && bare(e);
    return e !== undefined && ts.isObjectLiteralExpression(e) && e.properties.every((p) => !ts.isSpreadAssignment(p) && !["get", "set", "__proto__"].includes(this.nameOf(p.name!) ?? "get"));
  }
  /** Is the member that is named there one that a function has from the library, as far as the types tell? */
  private isOfFunctions(n: ts.Identifier | ts.StringLiteralLike): boolean {
    const p = n.parent;
    if (!(ts.isPropertyAccessExpression(p) && p.name === n) && !(ts.isElementAccessExpression(p) && p.argumentExpression === n) && !ts.isBindingElement(p)) return false;
    const ds = this.checker.getSymbolAtLocation(n)?.declarations;
    return !ds?.length || ds.some((d) => this.program.isSourceFileDefaultLibrary(d.getSourceFile()));
  }
  /** And has it a `value` that is written there? */
  private hasValue(e: ts.Expression | undefined): boolean {
    e = e && bare(e);
    return e !== undefined && ts.isObjectLiteralExpression(e) && e.properties.some((p) => this.nameOf(p.name!) === "value") && e.properties.every((p) => ts.isPropertyAssignment(p) && !isPrototype(p.name));
  }
  private givesValues(e: ts.Expression | undefined): boolean {
    e = e && bare(e);
    return e !== undefined && ts.isObjectLiteralExpression(e) && e.properties.every((p) => ts.isPropertyAssignment(p) && !isPrototype(p.name) && this.givesValue(p.initializer));
  }
  /** `Object.create(above, Object.getOwnPropertyDescriptors(x))`: nobody else gets hold of the descriptors. So the new object has the accessors that
   *  the other one has itself, under the same names, and no name gets one that had none. */
  private copiesOwn(n: ts.Node): ts.Expression | undefined {
    if (this.strays || this.proxies || !ts.isCallExpression(n) || n.arguments.length !== 2 || n.arguments.some(ts.isSpreadElement) || this.libraryPath(bare(n.expression)) !== "Object.create") return undefined;
    const all = bare(n.arguments[1]!);
    return ts.isCallExpression(all) && !ts.isOptionalChain(all) && all.arguments.length === 1 && !ts.isSpreadElement(all.arguments[0]!) && this.libraryPath(bare(all.expression)) === "Object.getOwnPropertyDescriptors" ? all : undefined;
  }
  /** What is copied there, and the names under which something has an accessor of its own. */
  private copiedAt(n: ts.Node): { from: number; names: readonly string[] } | undefined {
    const all = this.copiesOwn(n), from = all && this.describedAt.get(all), names = this.looseAccessors.all;
    if (from === undefined || names === undefined) return undefined;
    this.copiedFrom.push(from);
    return { from, names };
  }
  private copiesOf(c: number): readonly number[] { return this.copies.get(c) ?? [c]; }
  /** What is taken to stand where a class extends the expression: the classes, and whether the kernel sees to it that there is no
   *  other: where there is one, and nothing else. */
  private basesOf(e: ts.Expression): readonly string[] | undefined { return ts.isExpressionWithTypeArguments(e.parent) ? this.bases.get(e.pos)?.filter((k) => k !== "") : undefined; }
  private isSure(e: ts.Expression): boolean { const all = this.bases.get(e.pos); return all?.length === 1 && all[0] !== "" && all[0] !== FUNCTION; }
  private baseList(d: ts.ClassLikeDeclaration): readonly string[] | undefined { const up = extendedBy(d); return up && this.basesOf(up); }
  /** The program's class of the name in `Bases`. */
  private basedOn(by: string): number | undefined { const [pos, n] = by.split(" "), c = n === undefined ? undefined : this.classBegins.get(Number(pos)); return c === undefined ? undefined : this.copiesOf(c)[Number(n)]; }
  /** A name under which each class that may stand among several has what it is called in `Bases`. (Those below it find that too.) */
  private mark(d: number, c: number, n: ts.Node): void {
    const by = this.classes[c]!.library ? this.classes[c]!.name : based(this.decls[c]!.pos, this.copiesOf(this.classOf.get(this.decls[c]!)!).indexOf(c));
    if ([...this.bases.values()].some((all) => all.length > 1 && all.includes(by))) this.emit([this.classes[c]!.library ? "preset" : "define", d, IS, this.constant("str", by, n)], n);
  }
  /** The class of the program that the expression names: by its own name, by that of a variable that begins with it, or by
   *  writing it there. (The rules ask for a value of that class there, and have none for another.) Or the one that is taken to
   *  stand where a class extends the expression. */
  private classNamed(e: ts.Expression): number | undefined {
    const bases = this.basesOf(e);
    if (bases) return this.isSure(e) ? this.basedOn(bases[0]!) : undefined;
    e = bare(e);
    const s = ts.isIdentifier(e) ? this.symbol(e) : undefined, d = s && key(s);
    const by = d && ts.isVariableDeclaration(d) && d.initializer ? bare(d.initializer) : e;
    const c = this.classIds.get(d) ?? this.classOf.get(by as ts.ClassExpression);
    // (what extends one that extends one of several does that too)
    return c !== undefined && this.copies.has(c) && ts.isHeritageClause(e.parent.parent) ? undefined : c;
  }
  /** What the program does with an enum where it names it: it reads a member by its name, looks into the enum in a way that gives
   *  nobody the enum itself (`E[k]`, `Object.keys(E)`), or anything else, after which its members may be others. */
  private enumUse(n: ts.Identifier, s: ts.Symbol): "a member" | "a look" | "a value" {
    let e: ts.Expression = n;
    while (isAround(e.parent)) e = e.parent;
    const p = e.parent;
    if ((ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) && p.expression === e) {
      if (this.overwritten.has(p) || isCallee(p)) return "a value";      // (`E.valueOf()` is E)
      const k = ts.isPropertyAccessExpression(p) ? p.name.text : ts.isStringLiteralLike(p.argumentExpression) ? p.argumentExpression.text : undefined;
      return e === n && k !== undefined && s.exports?.has(ts.escapeLeadingUnderscores(k)) ? "a member" : "a look";
    }
    if (ts.isBinaryExpression(p) ? p.operatorToken.kind === K.InKeyword && p.right === e : ts.isForInStatement(p) && p.expression === e) return "a look";
    return ts.isCallExpression(p) && p.arguments.length === 1 && p.arguments[0] === e && /^(Object\.(keys|values|entries|getOwnPropertyNames)|JSON\.stringify)$/.test(this.libraryPath(bare(p.expression)) ?? "") ? "a look" : "a value";
  }

  /** Is it the name of a variable and of nothing else: of no property, and of nothing that a module or a namespace exports? */
  private namesVariable(n: ts.Node): boolean {
    const p = n.parent;
    if (!ts.isIdentifier(n) || ts.isObjectLiteralElement(p) || ts.isBindingElement(p) || ts.isExportSpecifier(p) || ts.isPropertyAccessExpression(p) && p.name === n) return false;
    const s = this.checker.getSymbolAtLocation(n), d = s?.declarations?.length === 1 ? s.declarations[0]! : undefined;
    return d !== undefined && d.getSourceFile() === this.file && !ts.isSourceFile(p) && (ts.isVariableDeclaration(d) ? !modified(d.parent.parent, K.ExportKeyword) && !ts.isModuleBlock(d.parent.parent.parent) && !ts.isCatchClause(d.parent) : ts.isParameter(d) && !d.modifiers?.length);
  }
  /** What the parser and the binder report is about the text and its names: two declarations that TypeScript keeps apart
   *  may be one variable of JavaScript's, or one member that the later takes over. (What the type checker reports is
   *  about types, which nothing here believes. These two lists are read as they are: `@ts-ignore` takes nothing off.) */
  private refuseMisread(): void {
    const { parseDiagnostics, bindDiagnostics } = this.file as unknown as Record<string, ts.Diagnostic[] | undefined>;
    if (!parseDiagnostics || !bindDiagnostics) throw new Error("this TypeScript does not say what its parser and its binder report");
    const walk = (n: ts.Node): void => {
      const name = (n as ts.NamedDeclaration).name;
      // (TypeScript opens no scope for the body of such a constructor: an enum in it is taken for one outside of its name)
      if (ts.isEnumDeclaration(n) && n.parent.parent && ts.isConstructorDeclaration(n.parent.parent) && n.parent.parent.parameters.some((p) => ts.isParameterPropertyDeclaration(p, p.parent))) this.emit(["norule", "an enum in a constructor with a parameter property"], n);
      if (ts.isStringLiteralLike(n) && n.text.includes("\ue001")) this.emit(["norule", "a text with U+E001, which names something here"], n);
      // (what the library looks for under its own symbols, and has nowhere else by such a name. A text that is not the name of
      //  anything where it stands is followed: prove.ts)
      if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n) && isName(n)) && ownSymbols.has(n.text) && !ts.isPartOfTypeNode(n) && !this.namesVariable(n) && !ts.isTypeElement(n.parent) && !(ts.isPropertyAccessExpression(n.parent) && this.libraryName(n.parent.expression) === "Symbol")) this.emit(["norule", `the library's symbol ${n.text}`], n);
      if (name && ts.isIdentifier(name) && (ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isBindingElement(n) || ts.isFunctionLike(n) && !ts.isMethodDeclaration(n) || ts.isClassLike(n) || ts.isEnumDeclaration(n) || ts.isModuleDeclaration(n))) {
        this.names.set(name.text, (this.names.get(name.text) ?? 0) + 1);
        // (Node's own translation, for one, gives a module's `const Infinity` another name and leaves its uses as they are)
        if (/^(undefined|NaN|Infinity)$/.test(name.text)) this.emit(["norule", `a declaration of ${name.text}, which is not the same variable in everything that makes JavaScript of TypeScript`], name);
        // (`var x; export var x;` is one variable, and two symbols)
        const s = this.checker.getSymbolAtLocation(name);
        if (s && key(this.checker.getExportSymbolOfSymbol(s)) !== key(s)) this.emit(["norule", `${name.text}, which only some of its declarations export`], name);
      }
      ts.forEachChild(n, walk);
    };
    walk(this.file);
    const { otherwise, transformed = false } = readByNode(this.file);
    if (otherwise !== undefined) this.emit(["norule", "what Node reads otherwise than TypeScript: without its types the text goes on from the line before"], this.nodeAt(otherwise));
    this.transformed = transformed;
    // (an `import` and `export = ` are refused as they are)
    this.isModule = this.file.statements.some((s) => ts.isExportDeclaration(s) || modified(s, K.ExportKeyword));
    // (what starts the module waits for it, and so calls a `then` that it exports, with the exports for `this`)
    const then = joinOf(this.file)?.then ?? this.checker.getSymbolAtLocation(this.file)?.exports?.get(ts.escapeLeadingUnderscores("then"))?.declarations?.[0]?.getStart(this.file);
    if (then !== undefined) this.emit(["norule", "an export with the name `then`"], this.nodeAt(then));
    for (const d of [...parseDiagnostics, ...bindDiagnostics.filter((d) => !this.redeclared.has(this.nodeAt(d.start ?? 0)))]) this.emit(["norule", `what TypeScript calls an error: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`], this.nodeAt(d.start ?? 0));
  }
  /** A type that TypeScript does not find is `any` to it: nothing would be asked of what stands there, and nobody would say so. (It is looked for
   *  when all else has been written, for TypeScript names the parts of a union in the order in which it has met them.) */
  private refuseUnfound(): void {
    const walk = (n: ts.Node): void => {
      if ((ts.isTypeReferenceNode(n) || ts.isTypeQueryNode(n) || ts.isImportTypeNode(n) || ts.isIndexedAccessTypeNode(n) || (ts.isExpressionWithTypeArguments(n) && ts.isPartOfTypeNode(n)))
        && (this.checker.getTypeFromTypeNode(n) as { intrinsicName?: string }).intrinsicName === "error") this.emit(["norule", `the type ${this.textOf(n)}, which TypeScript does not find`], n);
      ts.forEachChild(n, walk);
    };
    walk(this.file);
  }
  /** The smallest node that has the position. */
  private nodeAt(pos: number): ts.Node {
    let n: ts.Node = this.file;
    for (let next: ts.Node | undefined = n; next; next = ts.forEachChild(n, (c) => (c.getStart(this.file) <= pos && pos < c.end ? c : undefined))) n = next;
    return n;
  }
  /** Does Node's translation of enums and parameter properties take the name for another variable than JavaScript does? It
   *  gives an inner variable another name where an outer one has the same, and misses a use in three places: in a `switch`
   *  above the clause that declares the name and in what a case asks for, in the default value of a parameter before the
   *  parameter property of the name, and, when nothing in the file makes it a module, of a function that a block declares. */
  private namedOtherwise(e: ts.Identifier, s: ts.Symbol): boolean {
    const of = key(s), d = of && ts.isBindingElement(of) ? ts.walkUpBindingElementsAndPatterns(of) : of;
    if (!this.transformed || !d) return false;
    const clause = ts.isCaseOrDefaultClause(d.parent) ? d.parent : ts.isVariableDeclarationList(d.parent) && d.parent.flags & ts.NodeFlags.BlockScoped && ts.isCaseOrDefaultClause(d.parent.parent.parent) ? d.parent.parent.parent : undefined;
    if (clause) {
      const own = ts.findAncestor(e, (n) => n.parent === clause.parent);
      if (own && (own.pos < clause.pos || ts.isCaseClause(own) && ts.findAncestor(e, (n) => n === own.expression))) return true;
    }
    if (ts.isParameterPropertyDeclaration(d, d.parent) && e.pos < d.pos) return true;
    return !this.isModule && ts.isFunctionDeclaration(d) && ts.isBlock(d.parent) && !isFunction(d.parent.parent) && (this.names.get(e.text) ?? 0) > 1;
  }

  // ----- what has been looked at -----

  private take(...ns: (ts.Node | undefined)[]): void { for (const n of ns) if (n) this.seen.add(n); }
  private takeAll(n: ts.Node): void { this.seen.add(n); ts.forEachChild(n, (c) => this.takeAll(c)); }
  private takeModifiers(n: ts.Node): void {
    for (const m of ts.canHaveModifiers(n) ? ts.getModifiers(n) ?? [] : []) if (HARMLESS.has(m.kind)) this.take(m);
  }
  /** Whatever no method took: nobody knows when it runs (a method's decorator runs with the class, not with the method), so
   *  the program is refused as a whole. */
  private refuseTheRest(): void {
    const walk = (n: ts.Node): void => {
      if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n) || ts.isTypeParameterDeclaration(n)) return;
      if (this.seen.has(n)) { ts.forEachChild(n, walk); return; }
      this.fn = 0;
      this.emit(["norule", ts.isDecorator(n) && ts.isParameter(n.parent) ? "a decorator of a parameter" : `${kind(n)}, which the lowering did not look at`], n);
    };
    walk(this.file);
  }
  /** There is no translation for the node. Its value is not said either, so nothing may read it as if it were. */
  private refuse(n: ts.Node, what: string): number {
    this.takeAll(n);
    this.emit(["norule", what], n);
    const d = this.temp(n);
    this.emit(["outside", d], n);
    return d;
  }

  // ----- writing -----

  private place(name: string, kind: PlaceKind, node: ts.Node, goal?: number, home = this.fn): number {
    const id = this.places.length;
    this.places.push({ name, kind, node, goal, home });
    return id;
  }
  private temp(node: ts.Node): number { return this.place("", "value", node); }
  /** The text of the node on one line. */
  private textOf(n: ts.Node): string { return n.getText(n.getSourceFile()).replace(/\s+/g, " "); }
  /** The instances of the class that whoever calls the module has got hold of. */
  private theirOnes(c: number): number {
    let d = this.onesOf.get(c);
    if (d === undefined) {
      const q = d = this.place("", "value", this.file, undefined, 0);
      this.onesOf.set(c, q);
      this.writing(0, () => {
        const own = this.temp(this.file);
        this.emit(["assume", own, this.handedBack, ["made", "outside"], false], this.file);
        this.emit(["assume", q, own, ["inst", this.placeOfAny(this.copiesOf(c), this.file)], true], this.file);
      });
    }
    return d;
  }
  private readonly onesOf = new Map<number, number>();
  /** What the program puts somewhere under a number, or under what it has worked out. */
  private readonly lefts: Left[] = [];
  private readonly putIn: { fn: number; node: ts.Node; o: number; k: number | string; v: number }[] = [];
  /** All that the program has made of what they have got hold of. */
  private get theirThings(): number {
    if (this.thingsAt === undefined) {
      const q = this.thingsAt = this.place("", "value", this.file, undefined, 0);
      this.writing(0, () => this.emit(["assume", q, this.handedBack, ["made", "outside"], false], this.file));
    }
    return this.thingsAt;
  }
  private thingsAt: number | undefined;
  /** The class of the program's that alone stands at the place. */
  private readonly classOfPlace = new Map<number, ts.ClassLikeDeclaration>();
  /** What callers handed over as something else, and `instanceof` found to be one of the class, and what that is by the class's type. */
  private readonly found = new Map<ts.ClassLikeDeclaration, { from: number; as: number; own: number; type: ts.Type }>();
  /** What stands at `s` is an instance of the class. A thing of a caller's that came as another type (as one of a class above) is one of theirs
   *  of this type from here on: `if (s instanceof Circle) s.r`. Or it is one that the program has made and they have got hold of: that has the
   *  class's own methods, which nobody else may call. */
  private asOneOf(d: number, s: number, by: number, c: ts.ClassLikeDeclaration, node: ts.Node): void {
    const type = this.checker.getTypeOfSymbolAtLocation(this.checker.getTypeOfSymbolAtLocation(this.checker.getSymbolAtLocation(c.name ?? c)!, c).getProperty("prototype")!, c), id = this.lowerType(type);
    this.searched.turned.add(id);
    let all = this.found.get(c);
    if (!all) this.found.set(c, all = { from: this.place("", "value", this.file, undefined, 0), as: this.place("", "value", this.file, undefined, 0), own: this.place("", "value", this.file, undefined, 0), type });
    const test = (of: number, t: Test, truth: boolean, to = this.temp(node)): number => { this.emit(["assume", to, of, t, truth], node); return to; };
    this.write(["assume", d, test(s, ["made", "typed"], false), ["inst", by], true], node);
    const its = this.temp(node);
    this.write(["assume", its, test(s, ["made", "typed"], true), ["inst", by], true], node);
    test(its, ["isa", id], true, d);
    const other = test(its, ["isa", id], false);
    this.emit(["copy", all.from, other], node);
    for (const q of [all.as, all.own]) test(q, ["there", other], true, d);
  }
  /** What an instance of the library's class is, as TypeScript takes it. */
  private instancesBy(e: ts.Expression): ts.Type | undefined {
    const its = this.typeOf(e).getProperty("prototype"), t = its && this.checker.getTypeOfSymbolAtLocation(its, e);
    return t && !(t.flags & ts.TypeFlags.Any) ? t : this.typeOf(e).getConstructSignatures()[0]?.getReturnType();
  }
  /** `["inst", q]` where the program itself has asked `x instanceof Map`, with the type that says so if that of `x` does not say what it is. */
  private oneOfTheirs(q: number, libs: readonly string[], type: ts.Type | undefined): Test {
    const by = `${q} ${libs.join()} ${type && this.lowerType(type)}`;
    let test = this.theirsBy.get(by);
    if (!test) { this.theirsBy.set(by, test = ["inst", q]); this.typeSaid.set(test, { type, libs }); }
    return test;
  }
  private readonly theirsBy = new Map<string, Test>();
  /** (`whole`: what the type says is there from then on, and what else may be one is told by other tests) */
  private readonly typeSaid = new Map<Test, { type: ts.Type | undefined; libs?: readonly string[]; whole?: boolean }>();
  /** The types of which nothing is an instance of the class of the library's: arrays, functions, those of another class of it, and those that
   *  tell nothing of one; and those of which one may be, though each such thing is of one of the former as well. (Filled in at the end.) */
  private readonly apartFrom = new Map<string, { apart: number; also: number; hidden: number }>();
  /** Of each type all that whoever calls the module has got hold of by it. */
  private readonly heldBy = new Map<ts.Type, number>();
  /** What callers handed over by a type goes to `d` where it may be one of these. (What the module itself has given them by a type that tells nothing of
   *  one, they may give back by that: `const k: { a: number } = new Mine()`, with a class below `Map`.) */
  private mayBeOne(d: number, s: number, libs: readonly string[], node: ts.Node): void {
    const by = libs.join(" "), known = libs.every((l) => l === "Array" || isNumbers(l) || libraryClasses.has(l));
    let all = this.apartFrom.get(by);
    const left = this.temp(node);
    this.write(["assume", left, s, ["made", "typed"], true], node);
    if (!known) { this.write(["copy", d, left], node); return; }
    if (!all) this.apartFrom.set(by, all = { apart: this.types.push(["union", []]) - 1, also: this.types.push(["union", []]) - 1, hidden: this.place("", "value", this.file, undefined, 0) });
    const none = this.temp(node);
    this.write(["assume", d, left, ["isa", all.apart], false], node);
    this.write(["assume", d, left, ["isa", all.also], true], node);
    this.write(["assume", none, left, ["isa", all.apart], true], node);
    this.write(["assume", d, all.hidden, ["there", none], true], node);
  }
  private sayApart(): void {
    for (const [parts, { all, some }] of this.toldBeforeAt) {
      const here = new Set(this.namesLooked(parts)), these = this.types[parts]!, own = new Set(these[0] === "union" ? these[1] : [parts]), telling = [...this.searched.types].filter((id) => this.namesLooked(id).length > 0);
      const whole = (id: number): boolean => { const ks = this.namesLooked(id); return own.has(id) || [...here].every((k) => ks.includes(k)); };
      this.types[all] = ["union", telling.filter(whole)]; this.types[some] = ["union", telling.filter((id) => !whole(id))];
    }
    for (const [lists, at] of this.whateverAt) this.types[at] = ["union", [...this.searched.types].filter((id) => { const t = this.types[id]!; return !lists || t[0] === "obj" && t[1].some(([k]) => k === WHATEVER); })];
    if (!this.apartFrom.size && !this.ofBigints.size) return;
    const all = [...new Set([...this.thingsOfTheirs(), ...this.typesOfTheirs()])], types = new Tables({ classes: this.classes, shapes: this.shapes, types: this.types } as unknown as Program);
    for (const [lib, slot] of this.ofBigints) {
      const says = (id: number): boolean => { const t = this.types[id]!; return t[0] === "inter" ? t[1].some(says) : t[0] === "obj" && t[1].some(([k, , u]) => k === OF && this.types[u]![0] === "lit" && this.types[u]![2] === lib); };
      this.types[slot] = ["union", all.filter(says)];
    }
    for (const [by, { apart, also, hidden }] of this.apartFrom) {
      const libs = by.split(" "), none = new Set(all.filter((id) => this.isApart(id, libs))), some = all.filter((id) => !none.has(id) && !["any", "never", "union"].includes(this.types[id]![0]) && [...none].some((n) => types.subTy(id, n)));
      this.types[apart] = ["union", [...none]];
      this.types[also] = ["union", some];
      const its = libs.flatMap((l): Test[] => { const c = l === "Array" ? undefined : this.libraryIds.get(l); return l === "Array" ? [["arr"]] : isNumbers(l) ? [["made", "numbers"]] : c === undefined ? [] : [["inst", this.classPlace(c, this.file)]]; });
      if (its.length) this.writing(0, () => { for (const [t, q] of this.heldBy) if (this.isApart(this.lowerType(t), libs)) for (const is of its) {
        const own = this.temp(this.file);
        this.write(["assume", own, q, ["made", "typed"], false], this.file);
        this.write(["assume", hidden, own, is, true], this.file);
      } });
    }
  }
  private readonly typeById = new Map<number, ts.Type>();
  /** What is asked to have something may be a text or a number as well, where these have that: `{ length: number }`, `{ toString(): string }`, `{}`. The kernel looks
   *  into what the type says, and knows of no method that a text has what it gives; and what callers hand over is no more than the type says. So such a type is
   *  written out here, once nothing is asked of the types any more: it is that of an object, or of one of these. (Under a class callers hand over what the class has made.) */
  private sayPrimitives(): void {
    const c = this.checker, bare = new Map<number, number>(), found: [id: number, its: number[]][] = [], handed = this.fns.some(({ code }) => code.some((i) => i[0] === "typed"));
    const kinds = ([[c.getStringType(), "str"], [c.getNumberType(), "num"], [c.getBooleanType(), "bool"], [c.getBigIntType(), "big"], [c.getESSymbolType(), "sym"]] as const)
      .map(([type, k]) => ({ type, k, has: new Set(c.getPropertiesOfType(c.getApparentType(type)).map((p) => this.lowerPropName(p))) }));
    const has = (id: number): string[] | undefined => {
      const t = this.types[id]!;
      if (t[0] === "obj") return t[1].flatMap(([k, optional]) => (optional ? [] : [k]));
      const parts = t[0] === "inter" ? t[1].map(has) : [undefined];
      return parts.includes(undefined) ? undefined : (parts as string[][]).flat();
    };
    // (what stands for the whole of a type, or for what callers hand over under it, is of that type)
    for (const [id, l] of this.looseBy) { const t = this.typeById.get(id); if (t) for (const u of [l.whole ? l.all : undefined, l.handed]) if (u !== undefined && !this.typeById.has(u)) this.typeById.set(u, t); }
    for (let id = 1; id < this.types.length; id++) {
      const t = this.typeById.get(this.madeFirst(id)), names = t && has(id);
      if (!names || !handed && !names.some((k) => k !== "length")) continue;
      const its = kinds.filter((k) => names.every((n) => k.has.has(n) || objectMembers.has(n)) && c.isTypeAssignableTo(k.type, t)).map((k) => this.internTy(["prim", k.k], c.typeToString(k.type)));
      if (its.length) found.push([id, its]);
    }
    for (const [id] of found) { const d = this.types.push(this.types[id]!) - 1, name = this.typeNames.get(id); bare.set(id, d); this.madeOf.set(d, id); if (name !== undefined) this.typeNames.set(d, name); }
    // (the parts of an intersection are asked together: a text that is one of them may be none of the other)
    if (found.length) for (const [id, t] of this.types.entries()) if (t[0] === "inter") this.types[id] = ["inter", t[1].map((u) => bare.get(u) ?? u)];
    for (const [id, its] of found) this.types[id] = ["union", [bare.get(id)!, ...its]];
  }
  /** What stands in one of them under the names that not every object has: a function, a text, a number, or whatever. */
  private readonly libraryHas = new Map<string, ReadonlyMap<string, PKind | "function" | undefined>>();
  private hasMembers(lib: string): ReadonlyMap<string, PKind | "function" | undefined> {
    let all = this.libraryHas.get(lib);
    if (all) return all;
    const s = this.checker.resolveName(lib, undefined, ts.SymbolFlags.Interface, false), its = new Map<string, PKind | "function" | undefined>();
    for (const p of s ? this.checker.getPropertiesOfType(this.checker.getDeclaredTypeOfSymbol(s)) : []) {
      const k = this.lowerPropName(p), t = this.checker.getTypeOfSymbolAtLocation(p, this.file);
      if (k !== undefined && !objectMembers.has(k)) its.set(k, t.getCallSignatures().length ? "function" : t.flags & ts.TypeFlags.NumberLike ? "num" : t.flags & ts.TypeFlags.StringLike ? "str" : undefined);
    }
    this.libraryHas.set(lib, all = its);
    return all;
  }
  /** May something of the type be a function, or a text, or a number? */
  private mayGive(id: number, kind: PKind | "function", fuel = 9): boolean {
    const t = this.types[id]!;
    if (fuel === 0) return true;
    switch (t[0]) {
      case "union": case "inter": return t[1].some((u) => this.mayGive(u, kind, fuel - 1));
      case "prim": case "lit": return t[1] === kind;
      case "like": return kind === "num";
      case "fn": case "object": return kind === "function";
      case "obj": return kind === "function" && !t[1].length && t[2] === null;
      case "never": case "undef": case "null": case "cls": case "arr": case "tuple": return false;
      default: return true;
    }
  }
  /** (It is promised that nobody hands over an array, or something of the library's, by a type that tells nothing of it: `{ a: number }` is no array, and no `Map`.
   *  One name that both have, with what may be the same under it, will do to tell of one, for a class of somebody else's below one of the library's may
   *  have more than that. But so much has a `name`, or a `length`: beside others of which the library knows nothing these do not tell of an error, or of an
   *  array. What says of every name what stands there is no more than that: TypeScript takes none of these for it.) */
  private isApart(id: number, libs: readonly string[], fuel = 9): boolean {
    const t = this.types[id]!, above = (k: string): string[] => { const up = libraryClasses.get(k)?.above; return up === undefined ? [k] : [k, ...above(up)]; };
    // (what tells nothing of one says no more of what is of another type as well)
    const tells = (u: Ty): boolean => u[0] !== "obj" && !(u[0] === "cls" && u[1].some((c) => !this.classes[c]!.library));
    if (fuel === 0) return false;
    if (this.searched.types.has(id)) return true;
    if (t[0] === "inter") return t[1].some((u) => tells(this.types[u]!) && this.isApart(u, libs, fuel - 1)) || t[1].every((u) => this.isApart(u, libs, fuel - 1));
    // (of a class that the program does not name there is none here, and its type says so by the name)
    const names = t[0] === "cls" ? this.instancesOf.find(([, cs]) => cs === t[1])?.[0] : undefined, other = (name: string): boolean => libraryClasses.has(name) && libs.every((l) => !above(l).includes(name) && !above(name).includes(l));
    if (names) return names.every(other);
    // (one that is only declared is what it has by that)
    const only = t[0] === "cls" && !t[1].length ? [...this.tsTypeIds].find(([, u]) => u === id || this.looseBy.get(u)?.all === id)?.[0] : undefined;
    if (only) return this.isApart(this.internTy(this.buildObjTy(only)), libs, fuel - 1);
    if (t[0] === "cls") return t[1].length > 0 && t[1].every((c) => {
      const { name, library } = this.classes[c]!;
      if (library !== true) return !this.relinks && this.upFrom(c).every((d) => this.classes[d]!.library !== true && (this.extended.has(d) || !extendedBy(this.decls[d]!)));
      return other(name);
    });
    if (t[0] === "obj" && !this.relinks) return t[2] !== null && t[2] !== 0 || libs.every((l) => {
      const its = this.hasMembers(l), of = t[1].filter(([k]) => !objectMembers.has(k));
      const both = of.filter(([k, , u]) => { const kind = its.get(k); return l === "Array" && isIndex(k) || its.has(k) && (kind === undefined || this.mayGive(u, kind)); });
      return its.size > 0 && both.length < of.length && both.every(([k]) => k === "name" || k === "length");
    });
    return t[0] === "fn" || (t[0] === "arr" || t[0] === "tuple") && !libs.includes("Array");
  }
  /** What stands at `s` is an array, or one of a class of the library's. What callers handed over as `unknown` or `any` is one of theirs from here on, with
   *  anything in it. (Not where there is code that nobody knows: nothing says of that what its arrays are.) */
  private asTheirs(d: number, s: number, is: Test, { type, libs = ["Array"], whole }: { type: ts.Type | undefined; libs?: readonly string[]; whole?: boolean }, node: ts.Node): void {
    const test = (of: number, t: Test, truth: boolean, to = this.temp(node)): number => { this.write(["assume", to, of, t, truth], node); return to; };
    // (`outside` is what is known by its type as well. What was told apart by what is looked for in it may be one all the same: `partsOfAny`)
    const strange = test(test(s, ["made", "outside"], true), ["made", "typed"], false);
    if (this.libraryMode) test(s, ["isa", this.whatever(libs.includes("Array"))], true, strange);
    const given = (type: ts.Type): number => {
      if (this.isRemade(type)) return this.madeFor(type, node).all;
      const one = this.temp(node), id = this.contract(this.lowerType(type));
      this.searched.turned.add(id);
      this.write(["typed", one, id], node);
      return one;
    };
    if (type && whole) { test(given(type), ["there", strange], true, d); return; }
    const typed = this.temp(node);
    this.mayBeOne(typed, s, libs, node);
    for (const own of [test(s, ["made", "outside"], false), typed]) test(own, is, true, d);
    if (type === undefined) { test(strange, is, true, d); return; }
    test(test(given(type), is, true), ["there", test(strange, is, true)], true, d);
  }
  /** `any[]`, as `Array.isArray` says. */
  private get anyArray(): ts.Type {
    const it = this.checker.resolveName("Array", undefined, ts.SymbolFlags.Value, false)!, is = this.checker.getTypeOfSymbol(it).getProperty("isArray")!;
    return this.checker.getTypePredicateOfSignature(this.checker.getTypeOfSymbol(is).getCallSignatures()[0]!)!.type!;
  }
  /** Is it being written what those do that call the module? */
  private entering = false;
  private emit(i: Instr, node: ts.Node): void {
    const parts = this.partsOfRead(i);
    if (parts !== undefined) { const v = this.temp(node), d = i[1]; this.emitAll([i[0], v, ...i.slice(2)] as unknown as Instr, node); this.asParts(d as number, v, parts, node); }
    else this.emitAll(i, node);
  }
  private emitAll(i: Instr, node: ts.Node): void {
    if (!this.follows || this.beside) { this.emitted(i, node); return; }
    this.beside = true;
    try { this.emitted(this.followed.beside(i, node), node); } finally { this.beside = false; }
  }
  /** Is it being written what is done with a proxy? */
  private beside = false;
  /** Writes what only the analysis here asks for: the program does nothing of it, with a proxy as little as with all else. */
  private besideAll(write: () => void): void { const outer = this.beside; this.beside = true; try { write(); } finally { this.beside = outer; } }
  private readonly proxied = new Set<string>();
  private readonly followed = new Proxies({
    names: this.proxied,
    // (a trap is called only where there is one, as what the library writes)
    emit: (i, n) => { const written = this.inLibEmit; this.inLibEmit = true; try { this.itself(false, () => { this.besideAll(() => this.emitted(i, n)); }); } finally { this.inLibEmit = written; } },
    temp: (n) => this.temp(n), shape: (keys) => this.shapeOf(keys), lost: () => this.lostAt ??= this.place("", "value", this.file, undefined, 0), reads: (k) => { const f = this.readsOfProxies(k); this.asksProxies.add(f); return f; }, within: () => this.fn,
  });
  private lostAt: number | undefined;
  /** What is known of `k in o` for some k. */
  private readonly askedIn = new Map<ts.Expression, readonly { text: number; has: number; lacks: number }[]>();
  /** The functions of the library's that do with a proxy what the language says. */
  private readonly asksProxies = new Set<number>();
  /** The getter of a proxy under the name, which the kernel asks where it is to say whether something keeps to a type. */
  private readsOfProxies(name: string | undefined): number {
    return this.libraryCode(MADE, 0, false, (_, fn) => {
      // (unless the program gives every object one)
      if ((name === "toString" || name === "valueOf") && !this.everywhere.has(name)) this.followed.method(this.file, fn.ret, fn.self, name);
      else if (name !== undefined) this.followed.read(this.file, fn.ret, fn.self, { name });
    }, "nothing");
  }
  /** The names that these types tell of: a proxy's own, and that of the place where it is put. (Not those that every object has. And no proxy is an instance, so a
   *  class asks it for none.) */
  private namesOfProxy(...types: (ts.Type | undefined)[]): string[] {
    const names = types.flatMap((t) => (t && t.flags & ts.TypeFlags.Object ? t.getProperties() : [])).map((p) => p.name);
    return [...new Set(names)].filter((k) => !k.startsWith("__") && !objectMembers.has(k) && !isIndexed(k));
  }
  /** Whatever the library does with these has no rule for a proxy. */
  private unfollowed(n: ts.Node, args: readonly (number | undefined)[], more?: number): void { if (this.follows) this.followed.loseAll(n, args, more); }
  /** What a function of the library's does with a proxy that it is given. Of most it is not said here: then there is no rule. */
  private givenProxies(lib: string, e: Call, args: readonly (number | undefined)[], more: number | undefined, d: number, keys: readonly (string | undefined)[]): boolean {
    const [o, k, v, to] = args, all = more === undefined, name = keys[1], key: Key = name !== undefined ? { name } : { at: k ?? this.undef(e) };
    const ask = (trap: string, ...by: number[]): void => { this.followed.ask(e, this.followed.those(e, o!), trap, by); };
    // (what is shown is what stands behind: `show` in src/library.ts. Who asks for it is shown the handler too)
    if (SHOWING.has(lib) && (lib !== "console.dir" || (all && args.length < 2))) return false;
    if (all && o !== undefined) switch (lib) {
      case "Reflect.get": if (args.length < 3) return false; this.followed.read(e, d, o, key, v); return true;
      case "Reflect.set": if (args.length < 4) return false; this.followed.write(e, o, key, v!, to); this.emit(["prim", d, "bool"], e); return true;
      case "Reflect.has": ask("has", this.followed.key(e, key)); return false;
      case "Object.hasOwn": ask("getOwnPropertyDescriptor", this.followed.key(e, key)); return false;
      case "Object.preventExtensions": case "Reflect.preventExtensions": ask("preventExtensions"); return false;
      case "Object.isExtensible": case "Reflect.isExtensible": ask("isExtensible"); return false;
      case "Reflect.deleteProperty": case "Object.getPrototypeOf": case "Reflect.getPrototypeOf": case "Array.isArray": case "Object.is": case "Promise.resolve": case "Promise.reject": return false;
    }
    this.followed.loseAll(e, args, more);
    return false;
  }
  /** Every function has a `name` and a `length` of its own, a text and a number, which no store changes: unless the program deletes such a one, or gives
   *  something another by a definition or as a static member. (What is from outside is something else than a function as well, and gives anything.) */
  private ofFunctions(d: number, o: number, k: "name" | "length", node: ts.Node): void {
    const [fn, other, own] = [this.temp(node), this.temp(node), this.temp(node)];
    this.emitted(["assume", fn, o, ["typeof", "function"], true], node);
    this.emitted(["assume", other, o, ["typeof", "function"], false], node);
    this.emitted(["get", d, other, k], node, true);
    this.emitted(["prim", own, k === "name" ? "str" : "num"], node);
    this.emitted(["assume", d, own, ["there", fn], true], node);
  }
  /** May what is read here be of a function? (Where the type has what no function has, it is left at what is said of any object: that is more.) */
  private mayBeFunction(node: ts.Node): boolean {
    if (!ts.isPropertyAccessExpression(node) && !ts.isElementAccessExpression(node)) return ts.isBindingElement(node);
    const has = (p: ts.Symbol): boolean => (p.flags & ts.SymbolFlags.Optional) !== 0 || functionMembers.has(p.name) || objectMembers.has(p.name) || p.name.startsWith("__@");
    const may = (t: ts.Type): boolean => (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0 || t.isUnionOrIntersection() && t.types.some(may)
      || (t.flags & ts.TypeFlags.Object) !== 0 && (t.getCallSignatures().length > 0 || t.getConstructSignatures().length > 0 || t.getProperties().every(has));
    const t = this.typeOf(node.expression);
    return may(this.checker.getBaseConstraintOfType(t) ?? t);
  }
  private emitted(i: Instr, node: ts.Node, plain = false): void {
    if (i[0] === "get" && !plain && (i[3] === "name" ? !this.staticName : i[3] === "length" && !this.staticLength) && !this.deleted.has(i[3]) && this.mayBeFunction(node)) {
      this.ofFunctions(i[1], i[2], i[3] as "name" | "length", node);
      return;
    }
    if (i[0] === "assume" && i[3][0] === "inst" && i[4] && this.libraryMode && !this.entering && !this.library.has(this.fn)) {
      const c = this.classOfPlace.get(i[3][1]);
      if (c) { this.asOneOf(i[1], i[2], i[3][1], c, node); return; }
    }
    if (i[0] === "assume" && i[4] && this.libraryMode && !this.strangers) {
      const said = i[3] === LIST ? { type: this.anyArray } : i[3] === ARRAY ? { type: undefined } : this.typeSaid.get(i[3]);
      if (said) { this.asTheirs(i[1], i[2], [...i[3]] as Test, said, node); return; }
    }
    if (this.refined.length && (i[0] === "call" || i[0] === "callm" || i[0] === "new")) {
      const q = this.guarded(i[2], node);
      if (q !== i[2]) {
        if (i[0] === "new") {
          const lib = this.libraryPlaceNames.get(i[2]);
          if (lib !== undefined) this.libraryPlaceNames.set(q, lib);
          if (this.refined.some((r) => r.tells && this.places[r.place]!.home === this.fn)) this.choosing.add(this.fn);
        }
        i = i.with(2, q) as unknown as Instr;
      }
    }
    // (what has no private member of the name takes none by a store: that is an error. An array of numbers would get one by a definition)
    // (nor has what comes from outside one of a class of the program's: to ask it for that throws. An object that a constructor returned
    //  has, for it stands for the instance of the class below)
    const asked = i[0] === "set" ? 1 : i[0] === "get" || i[0] === "callm" ? 2 : undefined, member = asked === undefined ? null : /^\ue001(\d+)#/.exec(i[asked === 1 ? 2 : 3] as string);
    if (asked !== undefined && member && !this.returnsAbove(Number(member[1]))) {
      const of = this.temp(node), from = i[asked] as number;
      this.emit(["assume", of, from, ["made", "outside"], false], node);
      if (this.libraryMode) {
        // (one that whoever calls the module hands over is one that they have got from the class)
        const typed = this.temp(node);
        this.emit(["assume", typed, from, ["made", "typed"], true], node);
        this.emit(["assume", of, this.theirOnes(Number(member[1])), ["there", typed], true], node);
      }
      i = (i as Instr[number][]).with(asked, of) as unknown as Instr;
    }
    // (one whose type says nothing of the name may be a thing of the program's own that has it: they have got hold of that)
    else if (asked !== undefined && this.libraryMode && !this.entering && !this.library.has(this.fn) && !(i[asked === 1 ? 2 : 3] as string).startsWith("\ue001")) {
      const from = i[asked] as number, k = i[asked === 1 ? 2 : 3] as string, of = this.temp(node), unsaid = this.temp(node), own = this.temp(node);
      this.emit(["copy", of, from], node);
      this.emit(["assume", unsaid, from, ["unsaid", k], true], node);
      this.emit(["assume", own, this.theirThings, ["has", k], true], node);
      this.emit(["assume", of, own, ["there", unsaid], true], node);
      i = (i as Instr[number][]).with(asked, of) as unknown as Instr;
    }
    if (i[0] === "set" && /^\ue001\d/.test(i[2])) {
      const of = this.temp(node), own = this.temp(node);
      this.emit(["assume", of, i[1], ["made", "numbers"], false], node);
      this.emit(["assume", own, of, ["made", "library"], false], node);
      i = i.with(1, own) as unknown as Instr;
    }
    // (what the library throws, a promise that it rejects among them, may be nobody's to catch as well)
    if (i[0] === "throw") this.throws = true;
    // (what a function of theirs throws may be whatever they have got hold of)
    if (i[0] === "catch" && this.libraryMode) this.emit(["copy", i[1], this.back], node);
    if (i[0] === "relink" && !this.relinks) throw new Error("an object gets a prototype where the program was not seen to give it one");
    // (a symbol under another name is an "other", which by itself can name only numbered fields. It can also
    //  be the very key that one of the library's has here, even through a function or Object.fromEntries)
    const by = !this.libraryMode || this.heard === "stored" ? undefined : STORING_BY_NAME.has(i[0]) ? "stored" : i[0] === "index" && !this.heard && this.symbols.size ? "read" : undefined;
    if (by) {
      const key = i[by === "read" ? 3 : 2] as number, n = this.places[key]!.node;
      // (a type that is one symbol's lets no other through)
      if (ts.isSourceFile(n) || !(this.typeOf(n).flags & ts.TypeFlags.UniqueESSymbol)) this.namedBy[by].push(key);
    }
    if (this.aliased.size && (i[0] === "index" || i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex")) {
      const at = i[0] === "index" ? 3 : 2, key = i[at], as = this.temp(node), symbol = this.temp(node);
      this.emit(["copy", as, key], node);
      this.emit(["assume", symbol, key, ["typeof", "symbol"], true], node);
      for (const k of this.aliased) this.emit(["assume", as, this.constant("str", k, node), ["there", symbol], true], node);
      i = i.with(at, as) as unknown as Instr;
    }
    // (no text of a run is the name by which an object says that nothing stands above it)
    if (this.bares && i[0] === "setIndex" && !i[4] && !i[5]?.includes(BARE)) i = ["setIndex", i[1], i[2], i[3], false, [...(i[5] ?? []), BARE]];
    if (i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex") this.worked.push({ fn: this.fn, node, i });
    if (this.libraryMode && !this.entering && (i[0] === "setIndex" || i[0] === "defineIndex" || i[0] === "accessorIndex" || ((i[0] === "set" || i[0] === "define") && namesElement(i[2])))) this.putIn.push({ fn: this.fn, node, o: i[1], k: i[2], v: i[3] });
    if (this.libraryMode && !this.entering) i = this.leaving(i, node);
    // (an instance, or what its class has for them, inherits from that of all objects: see `atTop`)
    if (this.tops && i[0] === "protoOf") {
      const classes = this.temp(node), top = this.temp(node), num = this.temp(node);
      this.write(["assume", classes, i[2], ["made", "literal"], false], node);
      this.write(["prim", num, "num"], node);
      this.write(["protoOf", top, num], node);
      this.write(["assume", i[1], top, ["there", classes], true], node);
    }
    if (this.everywhere.size) { this.withCommon(i, node); return; }
    this.write(i, node);
    if (i[0] === "set" && (i[2] === KEYS || i[2] === VALUES || i[2] === RETURNED)) {
      const none = this.temp(node), truth = this.temp(node), mark = this.temp(node);
      this.emit(["assume", none, i[3], ["typeof", "undefined"], true], node);
      this.emit(["const", truth, "bool", "true"], node);
      this.emit(["assume", mark, truth, ["there", none], true], node);
      this.emit(["set", i[1], i[2] + STORED, mark], node);
    }
  }
  private write(i: Instr, node: ts.Node): void {
    const s = spelled(i);
    this.fns[this.fn]!.code.push(s);
    this.at[this.fn]!.push(node);
    if (i[0] === "delete") this.lessens(i[1], node);
    if (this.inLibEmit && !this.everywhere.size && s[0] === "call") this.libCallInstrs.add(s);
    if (this.entering) this.byCallers.add(s);
    else if (CALLS.has(s[0]) ? this.calling : !this.inLibEmit && ACCESSES.has(s[0])) this.direct.add(s);
    else if (this.writtenFor !== undefined && CALLS.has(s[0])) this.libraryBy.set(s, this.writtenFor);
  }
  private commonAt(k: string): Common {
    let all = this.commons.get(k);
    if (!all) {
      const at = (): number => this.place("", "value", this.file, undefined, 0);
      this.commons.set(k, all = { value: at(), getter: at(), setter: at() });
      // (code from outside finds it as well, and calls it for whatever it has)
      const { value, getter, setter } = all;
      this.writing(0, () => { for (const q of [value, getter, setter]) { this.write(["undef", q], this.file); this.write(["copy", this.gone, q], this.file); } });
    }
    return all;
  }
  /** What the program puts on `Object.prototype` everything finds, and on `Array.prototype` every array; what it puts on one of the library's
   *  classes those have which are below it. The rules know nothing of that. So it is written here what comes of it: what is stored on any
   *  of the library's own things goes to one place for each name, and whoever asks anything for the name gets what stands there as
   *  well, whatever the thing inherits from. That is more than is true, and stays so when the program deletes it again. (The library
   *  itself looks for none of these names: `isFree`.) */
  private withCommon(i: Instr, node: ts.Node): void {
    // (what a call at the node does is asked of the function that it names)
    const at = ts.isCallExpression(node) ? node.expression : node, say = (i: Instr): void => this.write(i, at);
    const test = (q: number, t: Test, truth: boolean, d = this.temp(node)): number => { say(["assume", d, q, t, truth]); return d; };
    const there = (q: number, by: number, d?: number): number => test(q, ["there", by], true, d);
    const theirs = (o: number): number => { const d = this.temp(node); for (const m of THEIR_OWN) test(o, ["made", m], true, d); return d; };
    const others = (o: number): number => THEIR_OWN.reduce((q, m) => test(q, ["made", m], false), o);
    /** What is asked of o for the name, where something stands at `by`: for `self`, which its getter gets. */
    const found = (k: string, d: number, self: number, by: number): void => {
      const { value, getter } = this.commonAt(k);
      there(value, by, d);
      const runs = there(getter, by);
      this.itself(false, () => { say(["call", d, runs, self, []]); });
    };
    /** Not what has a method or an accessor of its class there. (A primitive has not, but `in` throws for it.) */
    const without = (o: number, k: string): number => { const d = test(o, ["has", k], false); return test(o, ["typeof", "object"], false, d); };
    const is = (k: string): boolean => this.everywhere.has(k);
    /** Where the index may spell the name: a text, or an object that becomes one. */
    const spells = (q: number, k: string): number => {
      const text = this.temp(node);
      say(["const", text, "str", k]);
      const d = test(q, ["same", text], true);
      for (const t of ["object", "function"]) test(q, ["typeof", t], true, d);
      return d;
    };
    const put = (o: number, k: string, s: number): void => { there(s, theirs(o), this.commonAt(k).value); };
    switch (i[0]) {
      // (`x.k |= y` is written as a read and a store for such a name: `inOne`)
      // (none of the library's own things has anything by the name but what stands there)
      case "get":
        if (!is(i[3])) break;
        this.write(["get", i[1], test(i[2], ["made", "shared"], false), i[3]], node);
        say(["undef", i[1]]);
        found(i[3], i[1], i[2], without(i[2], i[3]));
        return;
      case "getSuper": this.write(i, node); if (is(i[4])) found(i[4], i[1], i[2], i[3]); return;
      case "callm": case "callSuper": {
        const [d, self, k, ...args] = i[0] === "callm" ? [i[1], i[2], i[3], ...i.slice(4) as unknown as Args] as const : [i[1], i[2], i[4], ...i.slice(5) as unknown as Args] as const;
        if (!is(k)) { this.write(i, node); return; }
        this.write(i[0] === "callm" ? i.with(2, test(self, ["made", "shared"], false)) as unknown as Instr : i, node);
        const f = this.temp(node);
        found(k, f, self, i[0] === "callm" ? without(self, k) : i[3]);
        say(["call", d, f, self, ...args]);
        return;
      }
      case "set":
        if (!is(i[2])) break;
        this.write(["set", others(i[1]), i[2], i[3]], node);
        put(i[1], i[2], i[3]);
        say(["call", this.temp(node), this.commonAt(i[2]).setter, i[1], [i[3]]]);
        return;
      case "define":
        if (!is(i[2])) break;
        this.write(["define", others(i[1]), i[2], i[3]], node);
        put(i[1], i[2], i[3]);
        return;
      case "getter": case "setter":
        if (!is(i[2])) break;
        this.write(i[0] === "setter" && i[4] ? ["setter", others(i[1]), i[2], i[3], true] : [i[0], others(i[1]), i[2], i[3]], node);
        there(i[3], theirs(i[1]), this.commonAt(i[2])[i[0]]);
        return;
      case "delete": this.write(i[2] !== null && is(i[2]) ? ["delete", others(i[1]), i[2]] : i, node); return;
      case "own":
        if (!is(i[3])) break;
        this.write(["own", i[1], others(i[2]), i[3]], node);
        there(this.commonAt(i[3]).value, theirs(i[2]), i[1]);
        return;
      case "accessor": case "values": case "assign": {
        this.write(i[0] === "accessor" && i[3] !== null && is(i[3]) ? ["accessor", i[1], others(i[2]), i[3], i[4]] : i, node);
        const names = [...this.everywhere].filter((k) => i[0] === "values" || (i[0] === "assign" ? !i[3].includes(k) : i[3] === null || i[3] === k));
        if (!names.length) return;
        const by = theirs(i[2]);
        for (const k of names) {
          const { value, getter, setter } = this.commonAt(k);
          if (i[0] === "values") there(value, by, i[1]);
          else if (i[0] === "accessor") there(i[4] ? getter : setter, by, i[1]);
          else { const v = there(value, by); say(["call", v, there(getter, by), i[2], []]); say(["define", i[1], k, v]); }
        }
        return;
      }
      case "index": this.write(i, node); for (const k of this.everywhere) found(k, i[1], i[2], spells(i[3], k)); return;
      // (a name that a constant has is as good as one that is written there: any other has no rule for the library's own things)
      case "setIndex": case "defineIndex": case "accessorIndex": {
        const [, o, by, s] = i, own = theirs(o);
        let rest = by;
        this.write(i.with(1, others(o)) as unknown as Instr, node);
        for (const k of this.everywhere) {
          const text = this.temp(node), all = this.commonAt(k);
          say(["const", text, "str", k]);
          there(there(s, test(by, ["same", text], true)), own, i[0] !== "accessorIndex" ? all.value : i[4] ? all.getter : all.setter);
          rest = test(rest, ["same", text], false);
          if (i[0] === "setIndex") say(["call", this.temp(node), there(all.setter, spells(by, k)), o, [s]]);
        }
        this.write(i.with(1, own).with(2, rest) as unknown as Instr, node);
        return;
      }
      // (a test says nothing of what it asked, where that may have been found there)
      case "assume": { const t = i[3]; this.write(i, node); if ((t[0] === "has" || t[0] === "tag" || t[0] === "number") && is(t[1])) say(["copy", i[1], i[2]]); return; }
    }
    this.write(i, node);
  }
  /** Is there code that nobody knows, and may the program have got hold of a class's prototype? What of those has got to such code
   *  may get anything there then, by whatever way: `stub(C.prototype, "m", f)`. In a program that never has one such code finds
   *  them above the instances, and changes none. */
  private get changes(): boolean { return this.strangers && (this.prototypes || this.unmade.has("prototype")); }
  /** A symbol under which the program puts something may be the one under which Node asks what it shows how to do that: it is put
   *  under that one, too. (Now that all of it is known: most programs do no such thing, or have nothing shown.) */
  private showThemselves(): void {
    const every = this.worked.splice(0), place = (): number => this.place("", "value", this.file, undefined, 0);
    this.sayThemselves(every);
    if (!every.length || !this.shown.length) return;
    // (what is only ever a text, or a number, is no symbol)
    const other = new Set<number>();
    for (const { code } of this.fns) for (const i of code) { const d = instrTarget(i); if (d !== undefined && !((i[0] === "prim" || i[0] === "const") && i[2] !== "sym")) other.add(d); }
    const worked = every.filter(({ i }) => other.has(i[2] as number));
    if (!worked.length) return;
    const symbols = place(), arrays = place();
    for (const { fn, node, i } of worked) this.writing(fn, () => {
      const test = (q: number, t: Test, truth: boolean): number => { const d = this.temp(node); this.emit(["assume", d, q, t, truth], node); return d; };
      const on = i[1] as number, symbol = test(i[2] as number, ["typeof", "symbol"], true);
      this.emit(["copy", symbols, symbol], node);
      this.emit(["copy", arrays, test(test(on, ["arr"], true), ["there", symbol], true)], node);
      const key = test(this.constant("str", CUSTOM, node), ["there", symbol], true);
      this.emit((i as readonly unknown[]).with(1, test(test(on, ["arr"], false), ["made", "numbers"], false)).with(2, key) as unknown as Instr, node);
    });
    for (const { fn, node, vs, stand } of this.shown) this.writing(fn, () => shownByItself(this.out(node, true), vs, stand, symbols, arrays));
  }
  /** What the program puts anywhere under a symbol that it was told it puts on one more object here: that has it under the symbol's
   *  name, and has nothing under names that nobody knows, as what has gone out does. */
  private sayThemselves(worked: readonly { fn: number; node: ts.Node; i: Instr }[]): void {
    if (this.sayingAt === undefined) return;
    const n = this.file, saying = this.sayingAt, all = this.place("", "value", n, undefined, 0), theirs: Test = ["made", "outside"];
    const test = (q: number, t: Test, truth: boolean, at: ts.Node): number => { const d = this.temp(at); this.emit(["assume", d, q, t, truth], at); return d; };
    // (what comes from outside is none of these symbols: those that the traps were told are followed)
    const told = (key: number, at: ts.Node): number => test(test(key, ["typeof", "symbol"], true, at), theirs, false, at);
    for (const { fn, node, i } of worked) this.writing(fn, () => {
      // (an object names what it becomes)
      const by = i[2] as number, keys = this.temp(node), thing = test(test(by, ["has", "toString"], true, node), theirs, false, node);
      this.emit(["copy", keys, by], node);
      for (const k of ["toString", "valueOf", TO_PRIMITIVE]) this.emit(["callm", keys, thing, k, [this.constant("str", "string", node)]], node);
      const key = told(keys, node);
      this.emit((i as readonly unknown[]).with(1, all).with(2, key) as unknown as Instr, node);
    });
    this.writing(0, () => {
      const x = this.temp(n);
      this.emit(["obj", all], n);
      this.emit(["setIndex", all, told(this.gone, n), this.gone], n);
      this.emit(["get", x, all, HAS_INSTANCE], n);
      this.emit(["accessor", x, all, HAS_INSTANCE, true], n);
      // (a descriptor may stand there, for `defineProperties`)
      for (const k of ["value", "get"]) this.emit(["get", x, test(test(x, ["typeof", "object"], true, n), theirs, false, n), k], n);
      this.emit(["assume", saying, x, ["typeof", "function"], true], n);
    });
  }
  private prim(k: PKind, n: ts.Node): number { const d = this.temp(n); this.emit(["prim", d, k], n); return d; }
  private undef(n: ts.Node): number { const d = this.temp(n); this.emit(["undef", d], n); return d; }
  private readonly nulls = new Set<number>();
  private nullVal(n: ts.Node): number { const d = this.temp(n); this.emit(["null", d], n); this.nulls.add(d); return d; }
  private constant(k: PKind, text: string, n: ts.Node): number { const d = this.temp(n); this.emit(["const", d, k, text], n); return d; }
  private coerce(q: number, n: ts.Node): void { this.emit(["coerce", q], n); }
  /** What stands at `s` becomes the prototype of what stands at `o`: without it, and where that is null, it has none. */
  private relink(o: number, s: number | undefined, n: ts.Node): void {
    if (s !== undefined) {
      this.foundThere.push({ fn: this.fn, node: n, by: s, to: o });
      // (what comes from outside gets it: whatever is asked of such a thing may be found there. What is one of the library's own
      //  things would show in all that inherits from it, and has no rule)
      const theirs = this.temp(n), mine = this.temp(n), given = this.temp(n);
      this.emit(["assume", theirs, o, ["made", "outside"], true], n);
      this.emit(["assume", given, theirs, ["made", "shared"], false], n);
      this.emit(["set", given, ABOVE, s], n);
      this.emit(["assume", mine, o, ["made", "outside"], false], n);
      this.emit(["assume", mine, o, ["made", "shared"], true], n);
      // (back to that of all objects: what is found then is what a new object finds, and nobody may put more on that one)
      let by = s;
      if (this.atTop(n)) this.emit(["obj", by = this.temp(n)], n);
      this.emit(["relink", mine, by], n);
    }
    if (!this.storesProto) return;
    // (of an instance and of a class's prototype `protoOf` says so)
    const none = this.temp(n), literal = this.temp(n), bare = this.temp(n);
    this.emit(s === undefined ? ["null", none] : ["assume", none, s, ["same", this.nullVal(n)], true], n);
    this.emit(["assume", literal, o, ["made", "literal"], true], n);
    this.emit(["assume", bare, literal, ["there", none], true], n);
    this.emit(["set", bare, BARE, none], n);
  }
  /** `o.__proto__ = v`. (Where nothing above the object is that of all objects, which has the setter, it gets a property of its
   *  own by the name. That has no rule.) */
  private inherit(o: number, v: number, t: ts.Node): void {
    this.relink(o, v, t);
    const all = this.temp(t), up = this.temp(t), classes = this.temp(t), over = this.temp(t), bare = this.temp(t), own = this.temp(t);
    this.emit(["copy", all, o], t);
    this.emit(["protoOf", up, all], t);
    this.emit(["assume", all, up, ["made", "outside"], false], t);
    this.emit(["own", bare, all, BARE], t);
    this.emit(["assume", classes, all, ["made", "literal"], false], t);
    this.emit(["protoOf", over, classes], t);
    this.emit(["assume", bare, over, ["same", this.nullVal(t)], true], t);
    this.emit(["assume", own, o, ["there", bare], true], t);
    this.emit(["set", own, "__proto__", v], t);
  }
  private poolBuffer(): number {
    if (this.poolBuf === undefined) {
      this.poolBuf = this.place("(Buffer pool)", "value", this.file, undefined, 0);
      this.writing(0, () => { this.emit(["new", this.poolBuf!, this.libraryClass("ArrayBuffer"), []], this.file); });
    }
    return this.poolBuf;
  }
  /** Where the library writes at `n`. What it makes there is what `n` gives, unless it is `within`: then it is what the
   *  library uses to work that out (`await` makes a promise). */
  private out(n: ts.Node, within = false): Out {
    return { temp: () => this.temp(n), shape: (keys) => this.shapeOf(keys), internTy: (ty) => this.internTy(ty), literalArg: (idx) => this.literalArg(n, idx), told: (idx) => this.toldBy(n, idx), looked: (k) => this.lookedIn(n, k), front: (idx) => this.frontOf(n, idx), lets: (x) => this.letThrough(n, x), filled: () => isFilled(n), applied: (idx, from) => this.appliedTo(ts.isCallExpression(n) && n.arguments[idx] ? this.takes(n.arguments[idx]) : 0, from, n), leaves: (idx, k) => this.leavesValue(this.literalArg(n, idx), k), poolBuffer: () => this.poolBuffer(), classOf: (name, gate) => { const cls = this.libraryClass(name); if (gate === undefined) return cls; const g = this.temp(n); this.libraryPlaceNames.set(g, name); this.emit(["assume", g, cls, ["there", gate], true], n); return g; }, names: (name) => this.libraryNames.has(name), named: this.staticName, accessors: this.accessors, loose: this.looseAccessors.all, settable: this.settable, symbols: this.symbols, binds: this.binds, bindsOne: this.bindsOne, deleted: this.deleted, describes: this.describes, redefines: this.redefines, copied: () => this.copiedAt(n),
      unmade: this.unmade, proxies: this.proxies, common: this.everywhere.size > 0, called: this.libraryMode, saying: () => this.saying, strangers: this.strangers, owns: this.replaces, sized: this.sized, alsoPut: (v, k) => this.alsoPut(v, k, n), nobodys: () => this.nobodys, stranger: () => this.stranger(n), madeThere: this.meets ? this.madeThere : undefined, madeFor: (by) => { this.emit(["copy", this.newTargets, by], n); }, instead: (d, f) => this.instead(d, f, n), keep: (v) => this.emit(["copy", this.keeps, v], n),
      waits: (i) => { const { code } = this.fns[this.fn]!, from = code.length; this.emit(i, n); for (const s of code.slice(from)) if (s[0] === "call") this.postponed.add(s); },
      looksFor: (k) => { this.lookedFor.add(k); }, relinks: this.relinks, relink: (to, by) => this.relink(to, by, n), userProto: () => { this.userProto = true; }, inspectProto: (cls) => { const d = this.temp(n); this.internalProtoGets.add(d); this.emit(["get", d, cls, "prototype"], n); return d; }, given: (v) => { this.lent.push({ fn: this.fn, node: n, args: [v], asked: true }); }, under: (made, from) => { this.belowTheirs.push({ fn: this.fn, node: n, made, from }); }, gives: (by, to) => { this.foundThere.push({ fn: this.fn, node: n, by, to }); }, promises: () => this.promises(),
      theirs: (v) => { const d = this.temp(n); this.theirs.push({ fn: this.fn, node: n, v, d }); return d; },
      shown: (vs, stand) => { this.shown.push({ fn: this.fn, node: n, vs, stand }); },
      code: (params, body, asks) => {
        const f = this.libraryCode(MADE, params, false, (o, fn) => body(o, fn.params, fn.ret, fn.self), "nothing");
        if (asks) this.asksProxies.add(f);
        return f;
      }, primitive: (v) => this.primitives.has(v), follows: this.follows, apart: (v) => { if (!this.follows) return undefined; const proxies = this.followed.those(n, v); return { proxies, others: this.followed.others(n, v), behind: this.followed.behind(n, proxies) }; }, emit: (i) => {
      if ((i[0] === "arr" || i[0] === "new") && !within) this.makers.set(n, "arr");
      const prev = this.inLibEmit;
      this.inLibEmit = true;
      try { this.emit(i, n); } finally { this.inLibEmit = prev; }
    } };
  }
  /** The place of every promise that is made, which holds undefined too where none is. */
  private promises(): number {
    if (this.everyPromise === undefined) { const q = (this.everyPromise = this.place("", "value", this.file, undefined, 0)); this.writing(0, () => this.emit(["undef", q], this.file)); }
    return this.everyPromise;
  }
  /** The place of a class of the library's. It is written when it is first named, as if the module began with its
   *  statement. */
  private libraryClass(name: string): number {
    const known = this.libraryPlaces.get(name);
    if (known !== undefined) return known;
    const { above, fields, ctor, getters, methods, statics, born, outside, hidden, tagged } = classDef(name)!, sup = above === undefined ? null : this.libraryClass(above);
    // (what the class above does may name this one)
    const meanwhile = this.libraryPlaces.get(name);
    if (meanwhile !== undefined) return meanwhile;
    const texts = [...classDef(name)!.texts ?? [], ...(tagged && this.symbols.has(TO_STRING_TAG) ? [TO_STRING_TAG] : [])];
    const n = this.file, q = this.place(name, "value", n, undefined, 0);
    const cls: Class = { name, parent: above === undefined ? null : this.libraryIds.get(above)!, members: [], init: null, ctor: null, once: true, outside: outside === true, born: [...(born ?? [])], library: true, ...(statics && { statics: [...statics] }), ...(hidden && { hidden }) };
    this.libraryPlaces.set(name, q);
    this.libraryPlaceNames.set(q, name);
    this.libraryIds.set(name, this.classes.push(cls) - 1);
    const write = (what: string, [params, body, rest]: LibraryFunction): number => this.libraryCode(`${name}.${what}`, params, rest === true, (o, fn) => { this.inName(hidden ? undefined : what === "constructor" ? name : `${name}.prototype.${what}`, () => { body(o, fn.self, fn.params, fn.ret, fn.rest ?? undefined); }); });
    if (fields) cls.init = write("(fields)", fields);
    if (ctor) cls.ctor = write("constructor", ctor);
    for (const [k, f, s] of getters ?? []) cls.members.push([k, "accessor", write(k, f), s ? write(`set ${k}`, s) : null]);
    // (a date is asked for its texts in any case. The method that does so stands there where the program can name it)
    for (const [names, f] of methods) if (names[0] !== TO_PRIMITIVE || this.symbols.has(TO_PRIMITIVE)) { const m = write(names[0]!, f); if (COLLECTIONS.has(name) && LOOKED_UP.has(names[0]!)) this.asksProxies.add(m); for (const k of names) cls.members.push([k, "method", m]); }
    this.writing(0, () => {
      this.emit(["cls", q, this.libraryIds.get(name)!, sup], n);
      for (const k of statics ?? []) {
        let v = this.libraryValue(`${name}.${k}`, n);
        if (v === undefined) this.emit(["outside", v = this.temp(n)], n);
        this.emit(["preset", q, k, v], n);
      }
      if (texts.length) {
        const home = this.temp(n);
        this.emit(["home", home, this.libraryIds.get(name)!], n);
        for (const k of texts) this.emit(["preset", home, k, this.prim("str", n)], n);
      }
      this.mark(q, this.libraryIds.get(name)!, n);
    });
    return q;
  }
  /** A class that stands for one of the library's without a rule where a test asks for its instances. The program makes none of it:
   *  what comes from outside may be one, and what inherits from there. */
  private standIn(name: string): number {
    let q = this.standIns.get(name);
    if (q === undefined) {
      this.standIns.set(name, q = this.place(name, "value", this.file, undefined, 0));
      const id = this.classes.push({ name, parent: null, members: [], init: null, ctor: null, once: true, outside: true, born: [], library: true }) - 1;
      this.writing(0, () => this.emit(["cls", q!, id, null], this.file));
    }
    return q;
  }
  /** A function of the library's, written as one of the program's; with `rest` it takes any number of arguments. */
  private libraryCode(name: string, params: number, rest: boolean, body: (o: Out, fn: Fn) => void, makes: Makes = "library"): number {
    const n = this.file, f = this.fns.length, place = (): number => this.place("", "value", n, undefined, f);
    const fn: Fn = { name, self: place(), params: Array.from({ length: params }, place), rest: rest ? place() : null, ret: place(), code: [], makes };
    this.fns.push(fn);
    this.at.push([]);
    this.library.add(f);
    this.writing(f, () => {
      if (fn.rest !== null) this.emit(["arr", fn.rest], n);
      body(this.out(n), fn);
    });
    return f;
  }

  // ----- names and types -----

  /** The variable, the function or the class that the name stands for: none where it stands for a property of a namespace. */
  private symbol(id: ts.Identifier): ts.Symbol | undefined {
    const s = this.meaning(id);
    return s && this.spaceOf(id, s) ? undefined : s;
  }
  /** The namespace whose property the name stands for where it is read: a variable that one exports is nothing else, and what
   *  another declaration of the namespace exports is found in the object that they share. */
  private spaceOf(id: ts.Identifier, s: ts.Symbol): ts.ModuleDeclaration | undefined {
    if (!this.spaces) return undefined;
    const by = (s.declarations ?? []).filter((d) => !ts.isTypeOnlyImportOrExportDeclaration(d)), of = by.map(exportedFrom).filter((n) => n !== undefined);
    return of.length && (s.flags & ts.SymbolFlags.Variable || !of.some((n) => inside(id, n.body!))) ? of[0] : undefined;
  }
  /** Reads what the name stands for in the namespace. */
  private ofSpace(e: ts.Identifier, s: ts.Symbol, space: ts.ModuleDeclaration): number {
    const why = this.noExport(e, s);
    if (why) return this.refuse(e, `${e.text}, ${why}`);
    const d = this.temp(e);
    this.emit(["get", d, this.objectOf(space), s.name], e);
    return this.alsoPut(d, s.name, e);
  }
  /** (Of what another declaration of the namespace exports Node's own translation leaves the bare name there. Where that is nothing the
   *  read throws, so the namespace's says all that may come: not where it is something else that is called so, nor where it is stored
   *  to, or asked what type it is of, which throws nothing.) */
  private noExport(e: ts.Identifier, s: ts.Symbol, stored = false): string | undefined {
    const by = s.declarations!, there = by.some((d) => { const n = exportedFrom(d); return n && inside(e, n.body!); }) || (!stored && this.isNothing(e, s));
    return by.some((d) => ambient(d)) ? "which a namespace only says that it has" : this.unseen(e, s) || this.namedOtherwise(e, s) || !there || s.name === "__proto__" ? "which is not the same export in everything that makes JavaScript of TypeScript" : undefined;
  }
  /** The place of the namespace's object. */
  private objectOf(space: ts.ModuleDeclaration): number { return this.variable(this.checker.getSymbolAtLocation(space.name)!); }
  /** Is nothing else called so where the declaration of the namespace stands in which the name is, and nothing on the global object, so
   *  that the bare name throws? (`typeof` does not.) */
  private isNothing(e: ts.Identifier, s: ts.Symbol): boolean {
    const spaces = new Set(s.declarations!.map((d) => { const n = exportedFrom(d); return n && this.checker.getSymbolAtLocation(n.name); }));
    const own = ts.findAncestor(e, (n) => ts.isModuleDeclaration(n) && spaces.has(this.checker.getSymbolAtLocation(n.name)));
    let at: ts.Node = e.parent;
    while (isAround(at)) at = at.parent;
    // (the program may put it there itself: `globalThis.f = 1`, and `f = 1` in a script)
    const put = (n: ts.Node): boolean => this.ownName(n) === s.name || (ts.isIdentifier(n) && n.text === s.name && !this.meaning(n)) || (ts.forEachChild(n, put) ?? false);
    return own !== undefined && !ts.isTypeOfExpression(at) && !(s.name in globalThis) && !unmadeNames.has(s.name) && !this.globalGoes && !(this.strangers && !this.libraryMode) &&
      !this.checker.resolveName(s.name, own.parent, ts.SymbolFlags.Value, false) && !put(this.file);
  }
  private meaning(id: ts.Identifier): ts.Symbol | undefined {
    return ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id ? this.checker.getShorthandAssignmentValueSymbol(id.parent) : this.checker.getSymbolAtLocation(id);
  }
  /** Is the name the program's at run time too? What is only declared is not there, nor is a function's signature that no
   *  body follows: JavaScript then finds another variable by the name, of an outer function or the library's. */
  private inProgram(s: ts.Symbol): boolean {
    return s.declarations?.some((d) => d.getSourceFile() === this.file && !ambient(d) && (ts.isVariableDeclaration(d) || ts.isBindingElement(d) || ts.isParameter(d) || ts.isClassLike(d) ||
      ts.isFunctionExpression(d) || ts.isEnumDeclaration(d) || ts.isEnumMember(d) || (ts.isModuleDeclaration(d) && leavesSpace(d)) || (ts.isFunctionDeclaration(d) && d.body !== undefined))) === true;
  }
  /** Is the name declared in the body of a function in whose parameters it is used? JavaScript does not look there. (Where a parameter has
   *  the name as well it is that, and the `var` of the body begins with its value: one place for both has all of either.) */
  private unseen(e: ts.Identifier, s: ts.Symbol): boolean {
    for (let p: ts.Node = e; !ts.isSourceFile(p); p = p.parent) {
      const f = p.parent;
      if (ts.isParameter(p) && isFunction(f) && f.body && s.declarations?.some((d) => inside(d, f.body!)) && !s.declarations.some((d) => f.parameters.some((q) => inside(d, q)))) return true;
    }
    return false;
  }
  /** The name of a global that the library or Node has, or of what the program imports from one of Node's modules. */
  private libraryName(e: ts.Expression): string | undefined {
    // (`(Array)` is `Array`. An assertion stays: what it asks has to be asked where it stands)
    e = inParens(e);
    if (ts.isPropertyAccessExpression(e) && GLOBAL.test(e.name.text) && this.ofGlobalObject(e)) return e.name.text;
    // (`import * as url from "node:url"`: what is a global thing too is the same there)
    if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) { const from = this.libraryName(e.expression), k = `${from}.${e.name.text}`; return from?.startsWith("node:") && globalName(k) !== k ? globalName(k) : undefined; }
    if (!ts.isIdentifier(e)) return undefined;
    const s = this.meaning(e), d = s?.valueDeclaration ?? s?.declarations?.[0];
    if (s && this.spaceOf(e, s)) return undefined;
    if (d && this.program.isSourceFileDefaultLibrary(d.getSourceFile())) return e.text;
    const by = d && ts.findAncestor(d, ts.isImportDeclaration);
    if (by) {
      const from = moduleName((by.moduleSpecifier as ts.StringLiteral).text), name = ts.isImportSpecifier(d!) ? (d.propertyName ?? d.name).text : "default";
      return MODULES.has(from) ? globalName(name === "default" ? from : `${from}.${name}`) : undefined;
    }
    // (of those that only Node has, the program may have no types, or declare them itself)
    return NODE.has(e.text) && !(s && this.inProgram(s)) ? e.text : undefined;
  }
  /** The same with the members that are named behind it: `Math.max`, `process.stdout.write`. */
  private libraryPath(e: ts.Expression): string | undefined {
    e = inParens(e);
    const own = this.libraryName(e) ?? (ts.isIdentifier(e) ? this.takenAs(e) : undefined);
    if (own !== undefined || !ts.isPropertyAccessExpression(e)) return own;
    // (what the program has put there itself is none of the library's)
    if (this.everywhere.has(e.name.text)) return undefined;
    const of = this.libraryPath(e.expression);
    return of ? `${of}.${e.name.text}` : makerOfLiteral(e);
  }
  /** The path of the function that a constant is another name of: `const { hasOwn } = Object`, `const slice = Array.prototype.slice`. (It is called without
   *  the `this` that it is called with by its path. Of those here the ones that ask for it throw then.) */
  private takenAs(e: ts.Identifier): string | undefined {
    const s = this.symbol(e), d = s?.declarations?.length === 1 ? s.declarations[0]! : undefined;
    if (!d || !(ts.isVariableDeclaration(d) || ts.isBindingElement(d)) || d.getSourceFile() !== this.file) return undefined;
    if (!this.takenBy.has(d)) {
      this.takenBy.set(d, undefined);                                            // (`const a = a.b;`)
      const of = ts.isVariableDeclaration(d) ? d : d.parent.parent, k = ts.isBindingElement(d) ? d.propertyName ?? d.name : undefined;
      if (ts.isVariableDeclaration(of) && of.initializer && ts.getCombinedNodeFlags(of) & ts.NodeFlags.Const && !ambient(of) && !exportedFrom(d) && !(ts.isBindingElement(d) && (d.initializer || !this.takenApart(of)))) {
        const from = this.libraryPath(of.initializer), path = k ? `${from}.${(k as ts.Identifier).text}` : from;
        if (path !== undefined && (path === "process.env" || mayBeTaken(path) && /(^|\.)[a-z]\w*$/.test(path) && kindThere(path) === "function")) this.takenBy.set(d, path);
      }
    }
    return this.takenBy.get(d);
  }
  private readonly takenBy = new Map<ts.Declaration, string | undefined>();
  /** A constant initialized with the library's object. Only a single declaration and the initializer
   *  itself count. The type of a receiver tells us nothing about whose method is called. (`Promise` is a class, whose functions
   *  make what their `this` is: called through the constant, that is the library's class itself.) */
  private libraryAlias(e: ts.Expression, name?: string): string | undefined {
    const x = bare(e), s = ts.isIdentifier(x) && this.symbol(x), d = s && s.declarations?.length === 1 && s.declarations[0];
    if (!d || !ts.isVariableDeclaration(d) || !ts.isIdentifier(d.name) || !ts.isVariableDeclarationList(d.parent) ||
        !(d.parent.flags & ts.NodeFlags.Const) || !d.initializer || d.getSourceFile() !== this.file || ambient(d)) return undefined;
    const k = this.methodPath(bare(d.initializer));
    return k === "Math" || k === "JSON" || k === "Atomics" || k === "console" || k === "Promise" || k === "Function.prototype" || TAKEN.test(`${k}.${name}`) ? k : undefined;
  }
  /** The path of one of the functions that anyone may take out, by a name between brackets or from what a constant holds
   *  (`const O = Object; const f = O.keys`). */
  private takenFrom(e: ts.Expression, k: string | undefined): string | undefined {
    const of = k === undefined ? undefined : this.libraryPath(bare(e)) ?? this.libraryAlias(e, k), path = `${of}.${k}`;
    return of !== undefined && TAKEN.test(path) && libraryCalls.has(path) ? path : undefined;
  }
  /** `Object[level]` with a name that is worked out: where that may be the name of one of these functions, the function comes to `d`.
   *  Gives what else the name may be, which is asked for as anything is. */
  private byName(e: ts.Expression, i: number, d: number, at: ts.Node): number {
    const of = this.libraryPath(bare(e)) ?? ["keys", "isArray", "isNaN"].map((k) => this.libraryAlias(e, k)).find((k) => k !== undefined);
    if (of === undefined || !/^(Object|Array|Number|Math|JSON)$/.test(of)) return i;
    for (const path of libraryCalls.keys()) if (path.startsWith(`${of}.`) && TAKEN.test(path)) {
      const name = this.constant("str", path.slice(of.length + 1), at), is = this.temp(at), rest = this.temp(at);
      this.emit(["assume", is, i, ["same", name], true], at);
      this.emit(["copy", d, where(this.out(at), this.libraryValue(path, at)!, is)], at);
      this.emit(["assume", rest, i, ["same", name], false], at);
      i = rest;
    }
    // (it has nothing under a number, a truth value or `undefined`)
    const rest = this.temp(at);
    this.emit(["copy", d, where(this.out(at), this.undef(at), i)], at);
    for (const t of ["string", "symbol"]) this.emit(["assume", rest, i, ["typeof", t], true], at);
    for (const truth of [true, false]) this.emit(["assume", rest, i, ["has", "toString"], truth], at);
    return rest;
  }
  /** What stands under the path, where that is a value: undefined where it is none here. (The program may have deleted it.) */
  private libraryValue(path: string, e: ts.Node): number | undefined {
    const v = this.standing(path, e);
    if (v === undefined || !this.deleted.has(path.slice(path.lastIndexOf(".") + 1))) return v;
    const d = this.temp(e);
    this.emit(["copy", d, v], e);
    this.emit(["undef", d], e);
    return d;
  }
  private standing(path: string, e: ts.Node): number | undefined {
    // (each variable of the environment is a text, whatever anybody stores there)
    if (isVariable(path) || (path === "process.env" && this.isLookedInto(e))) {
      const v = this.prim("str", e), d = this.temp(e);
      this.emit(["undef", v], e);
      if (path !== "process.env") return v;
      this.emit(["obj", d], e);
      this.emit(["defineIndex", d, this.prim("str", e), v], e);
      return d;
    }
    // (the array of the arguments and stdout/stderr are objects the program may change, and bare `process` leads to the same)
    if (path === "process" || path === "process.argv" || path === "process.stdout" || path === "process.stderr") {
      this.processBy.add(path === "process" ? "process" : "part");
      if (this.processBy.size > 1) this.emit(["norule", "process as a value beside process.argv/stdout/stderr"], e);
    }
    if (nodeClasses.has(path) || isKnownClass(path)) return this.libraryClass(path);
    const k = libraryConstants.get(path) ?? nodeConstants.get(path) ?? this.libraryFunction(path = oneName(path));
    if (k === undefined) return undefined;
    if (typeof k !== "function") { const d = this.temp(e); this.emit(k === "outside" ? ["outside", d] : ["prim", d, k], e); return d; }
    let q = this.onceMade.get(path);
    if (q === undefined) {
      this.onceMade.set(path, q = this.place(path, "value", this.file, undefined, 0));
      this.writing(0, () => k(this.out(this.file), q!));
    }
    return q;
  }
  /** The methods of the library's classes that are called for whatever `this` they get, by their names: what such a thing gives may be something else after
   *  that (`Map.prototype.set.call(m, k, v)` and `m.size`). */
  private readonly changing = new Map<number, string>();
  /** A function of the library's as a value is one that calls it with whatever it is given. (Not one that asks its `this`
   *  what to make.) */
  private libraryFunction(path: string): Exclude<Constant, string> | undefined {
    const entry = borrowed.get(path);
    if (entry && path.startsWith("Array.prototype.")) this.borrowedArrays = true;
    // (these make what their `this` is: as values they may be called with a class of the program's for it)
    const call = /Array\.(from|of)$|^Promise\./.test(path) ? undefined : libraryCalls.get(path) ?? nodeCalls.get(path);
    if (!entry && !call) return undefined;
    const [its] = path.split(".") as [string];
    return (o, d) => o.emit(["fn", d, this.libraryCode(entry?.name ?? path, 0, true, (into, fn) => {
      if (entry && libraryClasses.has(its)) this.changing.set(this.fns.indexOf(fn), path);
      const [args, more] = this.oneByOne([[], fn.rest!], this.file, entry && path.startsWith("Array.") ? alike.get(path.slice(path.lastIndexOf(".") + 1)) : undefined);
      if (!this.inName(entry?.name ?? path, () => (entry ? (entry.method(into, fn.self, args, fn.ret), true) : call!(into, args, fn.ret, [], more)))) into.emit(["norule", `this use of ${path}`]);
    }, DOING_MORE.has(path) ? "nothing" : "library")]);
  }
  private isValue(path: string | undefined): boolean { return path !== undefined && (libraryConstants.has(path) || borrowed.has(path) || nodeConstants.has(path) || isVariable(path)); }
  /** Is it only asked for what is in it where it stands, or loses that? Then nobody else gets hold of it, and nothing is stored there. */
  private isLookedInto(e: ts.Node): boolean {
    while (isAround(e.parent)) e = e.parent;
    const p = e.parent;
    if (ts.isSpreadAssignment(p)) return true;
    if (ts.isVariableDeclaration(p)) return ts.isObjectBindingPattern(p.name);
    if (ts.isCallExpression(p)) return p.expression !== e && /^Object\.(values|entries)$/.test(this.libraryPath(bare(p.expression)) ?? "");
    return ts.isElementAccessExpression(p) && p.expression === e && !this.targets.has(p);
  }
  /** The place of a variable, a parameter, a function or a class the program declares. */
  private variable(s: ts.Symbol): number {
    const d = key(s)!;
    let q = this.variables.get(d);
    if (q === undefined) {
      const f = ts.findAncestor(d.parent, isFunction);      // (whose variable it is, wherever it is used first)
      q = this.place(s.name, "variable", d, ts.isVariableDeclaration(d) || ts.isBindingElement(d) ? this.goalOf(this.typeOf(d)) : undefined, f ? this.fnOf.get(f)! : 0);
      this.bind(d, q);
    }
    return q;
  }
  private bind(d: ts.Declaration, q: number): void { this.variables.set(d, q); this.declaredAt.set(q, d); }
  /** Where the variable of the place is assigned after its declaration. (`this` never is.) */
  private assignments(q: number): ts.Node[] { return this.settled.has(q) ? [] : this.allAssignments(q); }
  /** Those too that have been before the function here was made, in which nothing assigns to the variable any more. */
  private allAssignments(q: number): ts.Node[] { const d = this.declaredAt.get(q); return (d && this.assigned.get(d)) || []; }
  /** The classes of the program that a class's type names: one, or none for a class that is only declared (`declare class`)
   *  or stands in another file, of which nothing here makes an instance. Undefined for a type that is no class's. */
  private classesOf(t: ts.Type): number[] | undefined {
    const s = t.getSymbol(), f = (t as ts.ObjectType).objectFlags ?? 0;
    if (!s || !(s.flags & ts.SymbolFlags.Class) || !(f & (ts.ObjectFlags.Class | ts.ObjectFlags.Reference))) return undefined;
    const c = this.classIds.get(key(s));
    return c === undefined ? [] : [...this.copiesOf(c)];
  }
  private internTy(ty: Ty, name?: string): number {
    const k = JSON.stringify(ty);
    let id = this.typeKey.get(k);
    if (id === undefined) { id = this.types.length; this.types.push(ty); this.typeKey.set(k, id); }
    if (name !== undefined && !this.typeNames.has(id)) this.typeNames.set(id, name);
    return id;
  }
  private classGoal(c: number): number {
    const cs = [...this.copiesOf(c)].sort((a, b) => a - b);
    const slot = this.internTy(["cls", cs], this.classes[c]!.name);
    if (this.follows && !this.classTypes.some(([t]) => t === slot)) this.classTypes.push([slot, c]);
    return slot;
  }
  private unionTy(ids: readonly number[], name?: string): number {
    if (ids.includes(0)) return 0;
    const flat: number[] = [];
    for (const id of ids) {
      const t = this.types[id]!;
      if (t[0] === "never") continue;
      if (t[0] === "union" && !this.looseBy.has(id)) flat.push(...t[1]);
      else flat.push(id);
    }
    const uniq = [...new Set(flat)].sort((a, b) => a - b);
    // Collapse `false | true` into `boolean`.
    const fId = this.typeKey.get('["lit","bool","false"]'), tId = this.typeKey.get('["lit","bool","true"]');
    if (fId !== undefined && tId !== undefined && uniq.includes(fId) && uniq.includes(tId)) {
      const rest = uniq.filter((x) => x !== fId && x !== tId);
      rest.push(this.internTy(["prim", "bool"], "boolean"));
      return this.unionTy(rest, name);
    }
    if (uniq.length === 0) return this.internTy(["never"], "never");
    if (uniq.length === 1) return uniq[0]!;
    return this.internTy(["union", uniq], name);
  }
  private interTy(ids: readonly number[], name?: string): number {
    const flat: number[] = [];
    for (const id of ids) {
      if (id === 0) continue;
      const t = this.types[id]!;
      if (t[0] === "never") return this.internTy(["never"], "never");
      if (t[0] === "inter" && !this.looseBy.has(id)) flat.push(...t[1]);
      else flat.push(id);
    }
    const uniq = [...new Set(flat)].sort((a, b) => a - b);
    if (uniq.length === 0) return 0;
    if (uniq.length === 1) return uniq[0]!;
    return this.internTy(["inter", uniq], name);
  }
  /** Extracts class IDs if `tid` is a pure class or nullable class union (used by `--tested-casts`). */
  private classGoalsOf(tid: number | undefined): number[] | undefined {
    if (tid === undefined) return undefined;
    return classGoals({ types: this.types }, tid);
  }
  /** Returns the canonical `nodeClasses` key for a Node built-in class declared in `@types/node` (never by name alone). */
  private nodeClassOf(s: ts.Symbol | undefined): string | undefined {
    if (!s || (s.flags & ts.SymbolFlags.Class) === 0) return undefined;
    const ds = s.declarations;
    if (!ds?.length) return undefined;
    if (OF_THE_WEB.includes(s.name)) return ds.every((d) => /\/undici-types\/(fetch|formdata)\.d\.ts$|\/@types\/node\/buffer(\.buffer)?\.d\.ts$/.test(d.getSourceFile().fileName)) ? s.name : undefined;
    const files = new Set(ds.map((d) => d.getSourceFile().fileName));
    if ((s.name === "Stats" || s.name === "Dirent") && [...files].every((f) => f.endsWith("/@types/node/fs.d.ts"))) return `node:fs.${s.name}`;
    if (s.name === "ChildProcess" && [...files].every((f) => f.endsWith("/@types/node/child_process.d.ts"))) return "node:child_process.ChildProcess";
    // (those of the module are the global ones)
    if ((s.name === "URL" || s.name === "URLSearchParams") && [...files].every((f) => f.endsWith("/@types/node/url.d.ts"))) return s.name;
    return undefined;
  }
  private finder?: Looks;
  /** What the program looks for in what the call gives, or in what all calls of methods by that name give. */
  private lookedIn(n: ts.Node, k?: string): readonly Looked[] {
    const looks = (this.finder ??= new Looks(this.checker, this.file));
    return k !== undefined ? looks.ofAll(k) : ts.isCallExpression(n) ? [looks.of(n)] : [];
  }
  /** The names that the type of an argument tells of, those that need not be there too, but for what the library's things have, and those that
   *  what the program hands over for a parameter tells of. (Whoever asks has a way for all others.) */
  private toldBy(n: ts.Node, idx: number): string[] {
    const a = ts.isCallExpression(n) && !n.arguments.some(ts.isSpreadElement) ? n.arguments[idx] : undefined;
    return a ? this.namesToldOf(a) : [];
  }
  private namesToldOf(a: ts.Expression): string[] { return [...new Set([...this.propsTold(this.typeOf(a)), ...this.namesIn(a)])]; }
  private propsTold(t: ts.Type): string[] {
    if (t.flags & ts.TypeFlags.Instantiable) t = this.checker.getBaseConstraintOfType(t) ?? t;
    const all = t.isUnion() ? t.types : [t];
    return [...new Set(all.filter((u) => u.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)).flatMap((u) => this.checker.getPropertiesOfType(u)).flatMap((p) => {
      const k = String(p.escapedName).startsWith("__#") || p.declarations?.some((d) => this.program.isSourceFileDefaultLibrary(d.getSourceFile())) ? undefined : this.lowerPropName(p);
      return k === undefined || k === "__proto__" || namesElement(k) ? [] : [k];
    }))];
  }
  private frontOf(n: ts.Node, idx: number): number {
    const a = ts.isCallExpression(n) && !n.arguments.some(ts.isSpreadElement) ? n.arguments[idx] : undefined;
    return a ? this.inFront(this.typeOf(a)) : 0;
  }
  /** (With `writable` an accessor would become a value. And what is deleted may be missing.) */
  private leavesValue(says: LiteralVal, k: string): boolean {
    return says.kind === "obj" && !["value", "get", "set", "writable"].some((w) => says.props.has(w)) && !this.deleted.has(k);
  }
  private literalArg(n: ts.Node, idx: number): LiteralVal {
    if (!ts.isCallExpression(n)) return { kind: "unknown" };
    const args = argumentsOf(n);
    if (args.slice(0, idx + 1).some(ts.isSpreadElement)) return { kind: "unknown" };
    if (idx >= args.length) return { kind: "omitted" };
    return this.literalVal(args[idx]!, 0);
  }
  private literalVal(e: ts.Expression, depth: number): LiteralVal {
    e = bare(e);
    if (e.kind === K.TrueKeyword) return { kind: "bool", value: true };
    if (e.kind === K.FalseKeyword) return { kind: "bool", value: false };
    if (e.kind === K.NullKeyword || (ts.isIdentifier(e) && this.isUndefined(e))) return { kind: "nullish" };
    if (ts.isStringLiteralLike(e)) return { kind: "str", value: e.text };
    if (ts.isNumericLiteral(e)) return { kind: "num", value: Number(e.text) };
    if (depth >= 2) return { kind: "unknown" };
    if (ts.isArrayLiteralExpression(e)) {
      const elements: LiteralVal[] = [];
      for (const el of e.elements) {
        if (ts.isSpreadElement(el)) return { kind: "unknown" };
        elements.push(ts.isOmittedExpression(el) ? { kind: "omitted" } : this.literalVal(el, depth + 1));
      }
      return { kind: "arr", elements };
    }
    if (ts.isObjectLiteralExpression(e)) {
      const props = new Map<string, LiteralVal>();
      for (const p of e.properties) {
        if (ts.isSpreadAssignment(p)) return { kind: "unknown" };
        const k = p.name ? this.nameOf(p.name) : undefined;
        if (k === undefined || k === "__proto__") return { kind: "unknown" };
        props.set(k, ts.isPropertyAssignment(p) ? this.literalVal(p.initializer, depth + 1) : { kind: "unknown" });
      }
      return { kind: "obj", props };
    }
    return { kind: "unknown" };
  }
  /** Is that a method that the library declares? Then the types tell of the library's own, and callers are taken to hand over none other. */
  private asDeclared(of: ts.PropertyAccessExpression | ts.ElementAccessExpression): boolean {
    const ds = this.checker.getSymbolAtLocation(ts.isPropertyAccessExpression(of) ? of.name : of.argumentExpression)?.declarations;
    if (!ds?.length || !ds.every((d) => this.ofLibrary(d))) return false;
    const by = this.checker.getTypeAtLocation(of.expression).getSymbol()?.name;
    if (by !== undefined && !/^(Readonly)?Array$|^__/.test(by)) this.plain.add(by);
    return true;
  }
  private isDefaultLibOnly(s: ts.Symbol | undefined): boolean {
    if (!s || (s.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.Class)) === 0) return false;
    const ds = s.declarations;
    return !!ds && ds.length > 0 && ds.every((d) => this.ofLibrary(d));
  }
  /** Is that the library's or Node's? */
  private ofLibrary(d: ts.Declaration): boolean {
    const f = d.getSourceFile();
    return this.program.isSourceFileDefaultLibrary(f) || (f.isDeclarationFile && /\/@types\/node\//.test(f.fileName));
  }
  private lowerCallSig(sig: ts.Signature): number {
    const th = sig.thisParameter;
    const thisTy = th ? this.lowerType(this.checker.getTypeOfSymbolAtLocation(th, this.file)) : 0;
    const params: number[] = [];
    let rest: number | null = null;
    for (const p of sig.getParameters()) {
      const d = p.valueDeclaration;
      if (d && ts.isParameter(d) && d.dotDotDotToken) {
        const pt = this.checker.getTypeOfSymbolAtLocation(p, this.file), of = this.checker.isTupleType(pt) ? (pt as ts.TypeReference).target as ts.TupleType : undefined;
        // (the parts of a tuple are parameters one by one: `...args: [A, number]`)
        if (of?.elementFlags.every((f) => f & (ts.ElementFlags.Required | ts.ElementFlags.Optional))) {
          for (const u of this.checker.getTypeArguments(pt as ts.TypeReference)) params.push(this.lowerType(u));
          continue;
        }
        const elem = pt.getNumberIndexType();
        rest = elem ? this.lowerType(elem) : 0;
      } else {
        const pt = this.checker.getTypeOfSymbolAtLocation(p, this.file);
        const id = this.lowerType(pt);
        const opt = (p.flags & ts.SymbolFlags.Optional) !== 0 || (d !== undefined && ts.isParameter(d) && (d.questionToken !== undefined || d.initializer !== undefined));
        params.push(opt ? this.unionTy([id, this.internTy(["undef"], "undefined")]) : id);
      }
    }
    const ret = this.lowerType(sig.getReturnType());
    const id = this.internTy(["fn", thisTy, params, rest, ret]);
    this.sign(id, sig);
    return id;
  }
  /** Those that the type stands for, if they are all known. */
  private signsOf(id: number): ReadonlySet<ts.Signature> | undefined {
    if (this.unsigned.has(id)) return undefined;
    const of = this.madeOf.get(id);
    return of === undefined ? this.signed.get(id) : this.signsOf(of);
  }
  private sign(id: number, sig: ts.Signature): void {
    if (!sig.declaration) this.unsigned.add(id); else this.signed.set(id, (this.signed.get(id) ?? new Set()).add(sig));
  }
  private lowerPropName(p: ts.Symbol): string | undefined {
    const raw = String(p.escapedName);
    if (raw.startsWith("__@")) {
      const m = /^__@([a-zA-Z]+)@\d+$/.exec(raw);
      return m ? SYMBOLS.get(m[1]!) : undefined;
    }
    const by = raw.startsWith("__#") ? (p.valueDeclaration as ts.NamedDeclaration | undefined)?.name : undefined;
    return by && ts.isPrivateIdentifier(by) ? this.privateName(by) : spell(p.name);
  }
  /** A type of which less is asked than it says: `least` is what is asked, and `all`, where there is one, what would be the whole of it.
   *  What satisfies the first and not the second is proved in part. */
  private looseTy(t: ts.Type, least: Ty, all?: Ty): number {
    const id = this.types.push(least) - 1, name = this.checker.typeToString(t);
    this.tsTypeIds.set(t, id);
    this.typeNames.set(id, name);
    if (all === undefined || all !== least && JSON.stringify(all) !== JSON.stringify(least)) this.looseBy.set(id, { all: all === undefined ? this.internTy(["never"], "never") : this.internTy(all, name), whole: all !== undefined, name });
    return id;
  }
  private madeTy(m: Made): number { return this.internTy(["made", m]); }
  /** A type that the library declares. Its classes are known here, with what is in them; what comes from outside may be an instance too,
   *  and nothing says so. Of the others nothing is known but that they are objects of the library's, or not even that. */
  private libraryTy(t: ts.Type, n: string): number {
    const name = this.checker.typeToString(t), outside = this.madeTy("outside");
    if (n === "Object") return this.internTy(["obj", [], null], "Object");
    if (n === "Function") {
      const all: number[] = [this.madeTy("function"), this.madeTy("maker"), this.madeTy("library")];
      return this.looseTy(t, ["union", [...all, outside]], ["union", all]);
    }
    const of = INSTANCES[n]
      ?? (isKnownClass(n) ? [n] : undefined);
    if (of !== undefined) {
      const cs: number[] = [], cls = this.types.push(["cls", cs]) - 1, all = [cls];
      this.typeNames.set(cls, name);
      this.instancesOf.push([of, cs]);
      // (an error is what looks like one, and people throw such things)
      const id = this.types.push(["any"]) - 1;
      this.tsTypeIds.set(t, id);
      this.typeNames.set(id, name);
      if (n === "DataView") {
        const bp = this.checker.getPropertyOfType(t, "buffer");
        const bufTy = bp ? this.lowerType(this.checker.getTypeOfSymbolAtLocation(bp, this.file)) : 0;
        if (bufTy !== 0) all[0] = this.interTy([cls, this.internTy(["obj", [[BUFFER, false, bufTy]], null])], name);
      }
      if (n === "node:fs.Dirent") {
        const np = this.checker.getPropertyOfType(t, "name");
        const nameTy = np ? this.lowerType(this.checker.getTypeOfSymbolAtLocation(np, this.file)) : 0;
        if (nameTy !== 0) all[0] = this.interTy([cls, this.internTy(["obj", [["name", false, nameTy]], null])], name);
      }
      const looks = n === "Error" || libraryClasses.get(n)?.above === "Error" ? this.internTy(this.buildObjTy(t)) : undefined;
      if (looks !== undefined) all.push(looks);
      this.types[id] = ["union", [...all, outside]];
      const parts = this.handedParts(t, n);
      this.looseBy.set(id, { all: this.internTy(["union", all], name), whole: true, name, of: n, ...(parts && { handed: looks === undefined ? this.interTy([cls, this.internTy(["obj", parts, null])], name) : this.unionTy([this.interTy([cls, this.internTy(["obj", parts, null])]), looks]) }) });
      return id;
    }
    if (n === "ArrayBufferView") {
      const id = this.types.push(["any"]) - 1;
      this.tsTypeIds.set(t, id);
      this.typeNames.set(id, name);
      const bp = this.checker.getPropertyOfType(t, "buffer");
      const bufTy = bp ? this.lowerType(this.checker.getTypeOfSymbolAtLocation(bp, this.file)) : 0;
      const nums = this.madeTy("numbers");
      const numsPart = bufTy !== 0 ? this.interTy([nums, this.internTy(["obj", [["buffer", false, bufTy]], null])]) : nums;
      const cs: number[] = [], dvCls = this.types.push(["cls", cs]) - 1;
      this.typeNames.set(dvCls, "DataView");
      this.instancesOf.push([["DataView"], cs]);
      const dvPart = bufTy !== 0 ? this.interTy([dvCls, this.internTy(["obj", [[BUFFER, false, bufTy]], null])]) : dvCls;
      const all = [numsPart, dvPart];
      this.types[id] = ["union", [...all, outside]];
      this.looseBy.set(id, { all: this.internTy(["union", all], name), whole: true, name });
      return id;
    }
    if (n === "RegExpIndicesArray") return this.regExpIndicesTy(t);
    if (n === "RegExpExecArray" || n === "RegExpMatchArray") return this.regExpMatchTy(t, n === "RegExpExecArray");
    if (/^(RegExp|Buffer|.*Array)$/.test(n)) {
      if (n.endsWith("Array") || n === "Buffer") {
        const bp = this.checker.getPropertyOfType(t, "buffer");
        const bufTy = bp ? this.lowerType(this.checker.getTypeOfSymbolAtLocation(bp, this.file)) : 0;
        const nums = this.madeTy("numbers"), buffer: [string, boolean, number][] = bufTy !== 0 ? [["buffer", false, bufTy]] : [];
        // (one of Node's `Buffer` is a `Uint8Array` too)
        const kinds = [n, ...(n === "Uint8Array" ? ["Buffer"] : [])].map((k) => this.internTy(["lit", "str", k], JSON.stringify(k)));
        const as = (of: number[], parts: [string, boolean, number][] = []): Ty => ["inter", [nums, this.internTy(["obj", [...buffer, [OF, false, this.unionTy(of)], ...parts], null])]];
        const id = this.looseTy(t, ["union", [this.internTy(as([...kinds, outside])), outside]], as(kinds)), num = this.internTy(["prim", "num"], "number");
        // (what holds bigints is not made here: of one that callers hand over its type says what it has)
        if (BIGINTS.includes(n)) this.looseBy.set(id, { ...this.looseBy.get(id)!, of: n, handed: this.internTy(as(kinds, ["length", "byteLength", "byteOffset", "BYTES_PER_ELEMENT"].map((k) => [k, false, num])), name) });
        return id;
      }
      return this.looseTy(t, ["union", [outside]]);
    }
    // (what can be gone through is whatever has the method; of one that a caller hands over the type says what that gives)
    if (/^(Async)?Itera(ble|tor)$/.test(n)) {
      const id = this.types.push(["any"]) - 1;
      this.tsTypeIds.set(t, id);
      this.typeNames.set(id, name);
      this.looseBy.set(id, { all: this.internTy(this.buildObjTy(t), name), whole: true, name });
      return id;
    }
    const parts = n === "PromiseLike" ? this.handedParts(t, n) : undefined, id = this.looseTy(t, ["any"]);
    if (parts) this.looseBy.set(id, { ...this.looseBy.get(id)!, handed: this.internTy(["obj", parts, null], name) });
    else if (n !== "PromiseLike" && this.checker.getPropertiesOfType(t).length) { this.described.add(id); this.looseBy.get(id)!.has = () => this.internTy(["obj", this.handedParts(t, n) ?? [], null], name); }
    return id;
  }
  /** What the type says of the parts of such a thing where a caller hands it over: what a promise is fulfilled with, and what the methods of an
   *  iterator give. (Of the other methods nothing is known.) */
  private handedParts(t: ts.Type, n: string): [string, boolean, number][] | undefined {
    const args = this.checker.getTypeArguments(t as ts.TypeReference), any = this.internTy(["any"], "any");
    if (/^Promise(Like)?$/.test(n) && args.length === 1) { const then = this.internTy(["fn", any, [], any, any]); this.unsigned.add(then); return [[VALUES, false, this.lowerType(this.checker.getAwaitedType(args[0]!) ?? args[0]!)], ["then", false, then]]; }
    // (its methods are the library's, and keep to what is said of them as those of an interface of the program's do)
    const collection = /^(Readonly|Weak)?(Map|Set)$/.test(n);
    if (collection || !/(Iterator|Generator|IteratorObject|PromiseLike)$/.test(n)) {
      const kept = !collection ? [] : (n.endsWith("Map") ? [KEYS, VALUES] : [VALUES]).flatMap((k, i): [string, boolean, number][] => (args[i] ? [[k, false, this.lowerType(args[i]!)]] : []));
      return [...kept, ...this.checker.getPropertiesOfType(t).flatMap((p): [string, boolean, number][] => {
        const k = this.lowerPropName(p), its = this.checker.getTypeOfSymbolAtLocation(p, this.file), sigs = its.getCallSignatures();
        if (k === undefined || k === TO_STRING_TAG) return [];
        return [[k, (p.flags & ts.SymbolFlags.Optional) !== 0, sigs.length === 0 ? this.lowerType(its) : sigs.length === 1 && !sigs[0]!.typeParameters ? this.lowerCallSig(sigs[0]!) : collection || sigs.some((g) => g.typeParameters) ? any : this.lowerType(its)]];
      })];
    }
    if (!/(Iterator|Generator|IteratorObject)$/.test(n)) return undefined;
    return this.checker.getPropertiesOfType(t).flatMap((p): [string, boolean, number][] => {
      const k = this.lowerPropName(p);
      return k !== undefined && ["next", "return", "throw", ITERATOR, ASYNC_ITERATOR].includes(k) ? [[k, (p.flags & ts.SymbolFlags.Optional) !== 0, this.lowerType(this.checker.getTypeOfSymbolAtLocation(p, this.file))]] : [];
    });
  }
  private regExpIndicesTy(t: ts.Type): number {
    const num = this.internTy(["prim", "num"], "number"), und = this.internTy(["undef"], "undefined");
    const span = this.internTy(["tuple", [num, num], null], "[number, number]"), spanOrUnd = this.unionTy([span, und]);
    const pair = (a: number, b: number): Ty => ["inter", a <= b ? [a, b] : [b, a]];
    const least = pair(this.internTy(["arr", spanOrUnd]), this.internTy(["obj", [["groups", true, this.internTy(["obj", [], spanOrUnd])]], null]));
    const all = pair(this.internTy(["arr", span]), this.internTy(["obj", [["groups", true, this.internTy(["obj", [], span])]], null]));
    const id = this.types.push(least) - 1, name = this.checker.typeToString(t);
    this.tsTypeIds.set(t, id);
    this.typeNames.set(id, name);
    this.looseBy.set(id, { all: this.internTy(all, name), whole: false, name });
    return id;
  }
  private regExpMatchTy(t: ts.Type, isExec: boolean): number {
    const str = this.internTy(["prim", "str"], "string"), num = this.internTy(["prim", "num"], "number"), und = this.internTy(["undef"], "undefined");
    const strOrUnd = this.unionTy([str, und]);
    const span = this.internTy(["tuple", [num, num], null], "[number, number]"), spanOrUnd = this.unionTy([span, und]);
    const pair = (a: number, b: number): Ty => ["inter", a <= b ? [a, b] : [b, a]];
    const idxLeast = this.internTy(pair(this.internTy(["arr", spanOrUnd]), this.internTy(["obj", [["groups", true, this.internTy(["obj", [], spanOrUnd])]], null])));
    const idxAll = this.internTy(pair(this.internTy(["arr", span]), this.internTy(["obj", [["groups", true, this.internTy(["obj", [], span])]], null])));
    const least = pair(this.internTy(["arr", strOrUnd]), this.internTy(["obj", [["0", true, str], ["index", !isExec, num], ["input", !isExec, str], ["groups", true, this.internTy(["obj", [], strOrUnd])], ["indices", true, idxLeast]], null]));
    const all = pair(this.internTy(["arr", str]), this.internTy(["obj", [["0", false, str], ["index", !isExec, num], ["input", !isExec, str], ["groups", true, this.internTy(["obj", [], str])], ["indices", true, idxAll]], null]));
    const id = this.types.push(least) - 1, name = this.checker.typeToString(t);
    this.tsTypeIds.set(t, id);
    this.typeNames.set(id, name);
    this.looseBy.set(id, { all: this.internTy(all, name), whole: false, name });
    return id;
  }
  /** What a decorator is told of as `metadata`: the library's declarations have a `Symbol.metadata`, and with it an object for each class. Node has none. */
  private isMetadata(p: ts.Symbol): boolean { return p.name === "metadata" && p.declarations?.some((d) => ts.isInterfaceDeclaration(d.parent) && DECORATING.test(d.parent.name.text) && this.program.isSourceFileDefaultLibrary(d.getSourceFile())) === true; }
  private buildObjTy(t: ts.Type, skipCallOnly = false): Ty {
    const props: [string, boolean, number][] = [];
    const seen = new Set<string>();
    for (const p of this.checker.getPropertiesOfType(t)) {
      const k = this.lowerPropName(p);
      if (k === undefined) { this.unsaid.add(t); continue; }
      if (seen.has(k)) continue;
      seen.add(k);
      const pt = this.checker.getTypeOfSymbolAtLocation(p, this.file);
      const opt = (p.flags & ts.SymbolFlags.Optional) !== 0 || this.isMetadata(p);
      props.push([k, opt, this.lowerType(pt)]);
    }
    const strIdx = t.getStringIndexType(), each = this.underNames(t);
    let idx: number | null = null;
    if (strIdx) idx = this.lowerType(strIdx);
    if (each === "unsaid" || each && !each.texts) this.unsaid.add(t);
    else if (each && !strIdx) { const id = this.lowerType(each.type); idx = each.optional && id ? this.unionTy([id, this.internTy(["undef"], "undefined")]) : id; }
    // (what stands under numbers alone, under symbols, or under some texts nothing asks for. Of a literal nobody has written that it has something under symbols)
    const bySymbols = !t.getSymbol()?.declarations?.some(ts.isObjectLiteralExpression);
    if (!skipCallOnly && this.checker.getIndexInfosOfType(t).some((i) => (i.keyType.flags & ts.TypeFlags.ESSymbol ? bySymbols : this.lowerType(i.type) !== idx) && this.lowerType(i.type) !== 0)) this.unsaid.add(t);
    return ["obj", props, idx];
  }
  /** The array that `{ [P in keyof T]: V }` is where `T` is a type parameter that extends one. */
  private listOf(t: ts.Type): ts.Type | undefined {
    if (!(t.flags & ts.TypeFlags.Object) || !((t as ts.ObjectType).objectFlags & ts.ObjectFlags.Mapped)) return undefined;
    const u = this.checker.getApparentType(t);
    return u !== t && (this.checker.isArrayType(u) || this.checker.isTupleType(u)) ? u : undefined;
  }
  /** What stands under the names of a mapped type that are a type parameter's, as in `Record<K, V>` and `{ [P in keyof T]: V }`: TypeScript tells of no
   *  such name until it knows the type parameter, and so not of what stands there. It is read as if that were any text. `"unsaid"`: it is not known here. */
  private underNames(t: ts.Type): { type: ts.Type; optional: boolean; isReadonly: boolean; texts: boolean } | "unsaid" | undefined {
    if (!(t.flags & ts.TypeFlags.Object) || !((t as ts.ObjectType).objectFlags & ts.ObjectFlags.Mapped)) return undefined;
    const node = t.getSymbol()?.declarations?.[0];
    if (!node || !ts.isMappedTypeNode(node) || !node.type) return undefined;
    // (by what stands for them: the type names those of an alias, which may stand for another, and as it is written there it speaks of its own)
    const by = this.standFor(node, t);
    let texts = false;
    const names = (u: ts.Type): boolean => {
      const v = by?.of(u)?.type ?? u;
      if (v.isUnionOrIntersection()) return v.types.filter(names).length > 0;
      if (!(v.flags & ts.TypeFlags.Instantiable)) return false;
      const inner = v.flags & ts.TypeFlags.Index ? (v as ts.IndexType).type : undefined, of = inner && (by?.of(inner)?.type ?? inner), under = of && this.underNames(of);
      if (of && !under && !(of.flags & ts.TypeFlags.Instantiable)) return false;
      const all = of ? undefined : this.checker.getBaseConstraintOfType(v);
      texts ||= under && under !== "unsaid" ? under.texts : !all || (all.isUnion() ? all.types : [all]).some((w) => w.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.TemplateLiteral | ts.TypeFlags.StringMapping));
      return true;
    };
    if (!names(this.checker.getTypeFromTypeNode(node.typeParameter.constraint!))) return undefined;
    if (!by) return "unsaid";
    const optional = node.questionToken !== undefined && node.questionToken.kind !== K.MinusToken, isReadonly = node.readonlyToken !== undefined && node.readonlyToken.kind !== K.MinusToken;
    const type = this.checker.getTypeFromTypeNode(node.type), one = by.of(type);
    // (`T[P]` is what `T` has there)
    if (type.flags & ts.TypeFlags.IndexedAccess && (type as ts.IndexedAccessType).indexType.getSymbol()?.declarations?.includes(node.typeParameter)) {
      const inner = (type as ts.IndexedAccessType).objectType, arg = by.of(inner), of = arg?.said === false ? "unsaid" : this.underNames(arg?.type ?? inner);
      return of === undefined || of === "unsaid" ? of : { type: of.type, optional: optional || of.optional, isReadonly: isReadonly || of.isReadonly, texts: of.texts };
    }
    return one?.said === false || !one && by.speaks(node.type) ? "unsaid" : { type: one?.type ?? type, optional, isReadonly, texts };
  }
  /** What stands for the type parameters of the alias as which the mapped type is written, where `t` is that type. (`said`: the type that is given
   *  speaks of nothing that stands for something else.) */
  private standFor(node: ts.MappedTypeNode, t: ts.Type): { of(u: ts.Type): { type: ts.Type; said: boolean } | undefined; speaks(n: ts.Node): boolean } | undefined {
    if (this.checker.getTypeFromTypeNode(node) === t) return { of: () => undefined, speaks: () => false };
    const declared = (s: ts.Symbol | undefined): ts.TypeAliasDeclaration | undefined => (s && s.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(s) : s)?.declarations?.find(ts.isTypeAliasDeclaration);
    let alias = declared(t.aliasSymbol), given: readonly { type: ts.Type; said: boolean }[] = (t.aliasTypeArguments ?? []).map((type) => ({ type, said: true }));
    for (let i = 0; alias && i < 8; i++) {
      const params = (alias.typeParameters ?? []).map((p) => this.checker.getTypeAtLocation(p)), args = given, last: ts.TypeNode = alias.type;
      const of = (u: ts.Type): { type: ts.Type; said: boolean } | undefined => args[params.indexOf(u)];
      // (where what stands for one says no more than it says itself, it is all the same)
      const speaks = (n: ts.Node): boolean => {
        const arg = ts.isIdentifier(n) ? of(this.checker.getTypeAtLocation(n)) : undefined;
        if (arg) return !arg.said || this.lowerType(arg.type) !== this.lowerType(this.checker.getTypeAtLocation(n));
        const whose = ts.isIndexedAccessTypeNode(n) ? of(this.checker.getTypeFromTypeNode(n.objectType)) : undefined;
        if (whose?.said && whose.type.flags & ts.TypeFlags.TypeParameter && !this.checker.getIndexInfosOfType(this.checker.getApparentType(whose.type)).length) return false;
        return !!ts.forEachChild(n, speaks);
      };
      if (last === node) return { of, speaks };
      if (!ts.isTypeReferenceNode(last)) return undefined;
      given = (last.typeArguments ?? []).map((n) => of(this.checker.getTypeFromTypeNode(n)) ?? { type: this.checker.getTypeFromTypeNode(n), said: !speaks(n) });
      alias = declared(this.checker.getSymbolAtLocation(last.typeName));
    }
    return undefined;
  }
  /** Is this an intersection of types of objects without more (`{ a: A } & { a: B }`), several of which have something under the same name?
   *  (Or anything under any name: that of the others is then more than this one says.) */
  private sharesNames(t: ts.IntersectionType): boolean {
    const seen = new Set<string>();
    return t.types.every((u) => u.flags & ts.TypeFlags.Object && !u.getCallSignatures().length && !u.getConstructSignatures().length && this.checker.getIndexInfosOfType(u).every((i) => i.type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) && !this.checker.isArrayLikeType(u))
      && (t.types.some((u) => this.checker.getIndexInfosOfType(u).length) || t.types.some((u) => this.checker.getPropertiesOfType(u).some((p) => seen.has(p.name) || !seen.add(p.name))));
  }
  /** Lowers any TypeScript type into an interned `TypeId` in `this.types` (0 = `any`/`unknown`/`void`). */
  private lowerType(t: ts.Type): number {
    const cached = this.tsTypeIds.get(t);
    if (cached !== undefined) return cached;
    // (`interface L<T> { next?: L<T[]> }` has no end, nor has a type literal in a function that names what the function gives. And
    //  where several such name each other, there are too many before each has met itself so often)
    if (t.flags & ts.TypeFlags.Intersection) { const id = this.lowerNew(t); this.typeById.set(id, t); return id; }
    if (!(t.flags & ts.TypeFlags.Object)) return this.lowerNew(t);
    const s = t.getSymbol() ?? (t as Partial<ts.TypeReference>).target ?? "nameless";
    const deep = this.nesting.get(s) ?? 0;
    if (deep > 3 || (deep > 0 && ++this.typesAgain > 200)) return this.looseTy(t, ["any"]);
    this.nesting.set(s, deep + 1);
    this.typesUnder++;
    const id = this.lowerNew(t);
    this.nesting.set(s, deep);
    if (--this.typesUnder === 0) this.typesAgain = 0;
    this.typeById.set(id, t);
    return id;
  }
  private readonly nesting = new Map<ts.Symbol | ts.Type | string, number>();
  /** How many types stand inside of one another now, and how many of them inside of another one of the same declaration. */
  private typesUnder = 0;
  private typesAgain = 0;
  /** So many intersections have been read as one type with the names of all their parts. */
  private merged = 0;
  /** Which types have something that is not said of them; which are asked for less than they say, with the whole of it. */
  private readonly unsaid = new Set<ts.Type>();
  private readonly looseBy = new Map<number, { all: number; whole: boolean; name: string; handed?: number; has?: () => number; of?: string }>();
  /** What it is where a caller hands it over, if its type says more of that than is known of others: worked out where it is asked, for it may lead to all the types of a library. */
  private handedAs(id: number): number | undefined { const l = this.looseBy.get(id); if (l?.has) { const has = l.has; delete l.has; l.handed = has(); } return l?.handed; }
  /** The types of which only the library's declarations tell what they have. */
  private readonly described = new Set<number>();
  private readonly looseEnums = new Set<number>();
  private readonly hasEnumCache = new Map<number, boolean>();
  /** If `u` is a numeric enum or enum member type, returns its owning enum declaration symbol. */
  private enumSymbolOf(u: ts.Type): ts.Symbol | undefined {
    if (!(u.flags & (ts.TypeFlags.EnumLiteral | ts.TypeFlags.Enum))) return undefined;
    const s = u.getSymbol();
    if (!s) return undefined;
    if (s.flags & (ts.SymbolFlags.RegularEnum | ts.SymbolFlags.ConstEnum)) return s;
    if (s.flags & ts.SymbolFlags.EnumMember) {
      const d = s.valueDeclaration ?? s.declarations?.[0];
      if (d && ts.isEnumMember(d) && ts.isEnumDeclaration(d.parent)) return this.checker.getSymbolAtLocation(d.parent.name);
    }
    return undefined;
  }
  /** If `enumSym` is a pure numeric enum (every member is a numeric enum literal or computed numeric enum, no strings), returns all member types of its declared type. */
  private pureNumericEnum(enumSym: ts.Symbol): readonly ts.Type[] | undefined {
    const declared = this.checker.getDeclaredTypeOfSymbol(enumSym);
    const members = declared.isUnion() ? declared.types : [declared];
    if (!members.length) return undefined;
    const isNum = (m: ts.Type): boolean =>
      (m.flags & (ts.TypeFlags.NumberLiteral | ts.TypeFlags.EnumLiteral)) === (ts.TypeFlags.NumberLiteral | ts.TypeFlags.EnumLiteral) ||
      (m.flags & ts.TypeFlags.Enum) !== 0;
    return members.every(isNum) ? members : undefined;
  }
  /** The bits of the flags, where the members are flags: one of them is written with a shift or as others put together. A bit is one of theirs that
   *  is a member, or is in one that is written so (`(1 << 27) - 1`). What is put together of flags is one of the enum as well: so TypeScript takes
   *  it, and so it is meant. */
  private flagsOf(members: readonly ts.Type[]): number | undefined {
    const values = members.map((m) => (m.flags & ts.TypeFlags.NumberLiteral ? (m as ts.NumberLiteralType).value : NaN));
    if (values.some((v) => (v | 0) !== v && v >>> 0 !== v)) return undefined;
    const written = (e: ts.Expression): boolean => (ts.isParenthesizedExpression(e) ? written(e.expression) : ts.isBinaryExpression(e)
      && (e.operatorToken.kind === K.LessThanLessThanToken || e.operatorToken.kind === K.BarToken || (e.operatorToken.kind === K.MinusToken && written(e.left))));
    const all = (this.enumSymbolOf(members[0]!)?.declarations ?? []).filter(ts.isEnumDeclaration).flatMap((d) => d.members), by = all.filter((m) => m.initializer && written(m.initializer)).map((m) => Number(this.checker.getConstantValue(m)));
    return by.length ? [...values.filter((v) => ((v >>> 0) & ((v >>> 0) - 1)) === 0), ...by].reduce((all, v) => (all | v) >>> 0, 0) : undefined;
  }
  /** The first and the last of the members, where these are so many that a place holds them one by one no longer, and every number between is
   *  one. */
  private rangeOf(members: readonly ts.Type[]): readonly [first: number, last: number] | undefined {
    const values = new Set(members.map((m) => (m.flags & ts.TypeFlags.NumberLiteral ? (m as ts.NumberLiteralType).value : NaN))), first = Math.min(...values), last = Math.max(...values);
    return values.size > 32 && (first | 0) === first && (last | 0) === last && [...values].every((v) => (v | 0) === v) && last - first + 1 === values.size ? [first, last] : undefined;
  }
  /** Lowers a full pure numeric enum as `number` (`least`) with its exact member literals as `all` (`whole: false` so `--library` callers may pass any number). */
  private lowerNumericEnum(t: ts.Type, members: readonly ts.Type[]): number {
    const cached = this.tsTypeIds.get(t);
    if (cached !== undefined) return cached;
    const exactIds: number[] = [];
    for (const m of members) {
      if (m.flags & ts.TypeFlags.NumberLiteral) {
        const s = String((m as ts.NumberLiteralType).value);
        exactIds.push(this.internTy(["lit", "num", s], s));
      }
    }
    const name = this.checker.typeToString(t), flags = this.flagsOf(members), range = flags === undefined ? this.rangeOf(members) : undefined;
    const literal = (i: number): string => (this.types[i] as Extract<Ty, ["lit", ...unknown[]]>)[2], others = ~(flags ?? 0) >>> 0, beside = flags === undefined ? exactIds : exactIds.filter((i) => ((n) => n !== 0 && n >>> 0 !== others)(Number(literal(i)) & others));
    // (`~Flags.A` has every bit that is none of theirs, and with that `&` takes away one flag: this is put together of them too)
    const exact = flags !== undefined ? this.unionTy([...new Set([0, others])].map((is) => this.internTy(["like", [...(others === 0 ? [] : [[true, "bits", others, is] as Answer]), [true, "whole"]]], name)).concat(beside))
      : range ? this.internTy(["like", [[true, "least", range[0]], [false, "least", range[1] + 1], [true, "whole"]]], name) : exactIds.length ? this.unionTy(exactIds) : this.internTy(["never"], "never");
    const id = this.types.push(["prim", "num"]) - 1;
    this.tsTypeIds.set(t, id);
    this.typeNames.set(id, name);
    this.looseBy.set(id, { all: exact, whole: false, name });
    this.looseEnums.add(id);
    if (exactIds.length === members.length) this.members.set(id, { members: range ? [] : beside.map(literal), flags, range });
    return id;
  }
  /** Of each enum of which every member is known: these, or the bits of its flags and those that are more than that, or the first and the last. */
  private readonly members = new Map<number, { members: readonly string[]; flags?: number | undefined; range?: readonly [first: number, last: number] | undefined }>();
  /** What a test at run time lets through for a type of enums, undefined and null. */
  private numbersOf(goal: number): Numbers | undefined {
    const members = new Set<string>(), flags: number[] = [], ranges: (readonly [number, number])[] = [];
    let undef = false, nil = false;
    const look = (id: number): boolean => {
      const m = this.members.get(id), t = this.types[id]!;
      if (m) { if (m.flags !== undefined) flags.push(m.flags); if (m.range) ranges.push(m.range); for (const k of m.members) members.add(k); }
      else if (t[0] === "undef") undef = true; else if (t[0] === "null") nil = true;
      else return t[0] === "union" && t[1].every(look);
      return true;
    };
    return look(goal) && members.size + flags.length + ranges.length > 0 ? { members: [...members], flags, ranges, undef, null: nil } : undefined;
  }
  /** Does `tid` contain any loose numeric enum type (outside function signatures)? */
  private hasNumericEnum(tid: number): boolean {
    if (!this.looseEnums.size) return false;
    const cached = this.hasEnumCache.get(tid);
    if (cached !== undefined) return cached;
    const seen = new Set<number>();
    const walk = (id: number): boolean => {
      if (this.looseEnums.has(id)) return true;
      if (seen.has(id)) return false;
      seen.add(id);
      const t = this.types[id]!;
      switch (t[0]) {
        case "arr": return walk(t[1]);
        case "tuple": return t[1].some(walk) || (t[2] !== null && walk(t[2]));
        case "obj": return t[1].some(([, , u]) => walk(u)) || (t[2] !== null && walk(t[2]));
        case "union": case "inter": return t[1].some(walk);
        default: return false;
      }
    };
    const res = walk(tid);
    this.hasEnumCache.set(tid, res);
    return res;
  }
  /** The classes that types name, to be filled in when all of them are there. */
  private readonly ctorsOf: [number, number[]][] = [];
  /** And all of the program's, where the type of a class tells of none. */
  private readonly everyCtor: number[][] = [];
  /** `new (...args: any) => any`, and with `{}` or `object` for what comes of it, which each instance is. */
  private makesAny(s: ts.Signature): boolean {
    const loose = ts.TypeFlags.Any | ts.TypeFlags.Unknown, of = (p: ts.Symbol): ts.Type => { const t = this.checker.getTypeOfSymbolAtLocation(p, this.file); return this.checker.isArrayType(t) ? this.checker.getTypeArguments(t as ts.TypeReference)[0]! : t; }, r = s.getReturnType();
    return s.getParameters().every((p) => (of(p).flags & ts.TypeFlags.Any) !== 0) && ((r.flags & (loose | ts.TypeFlags.NonPrimitive)) !== 0 || (r.flags & ts.TypeFlags.Object) !== 0 && !this.checker.getPropertiesOfType(r).length && !this.checker.getIndexInfosOfType(r).length && !r.getCallSignatures().length && !r.getConstructSignatures().length && r.getSymbol()?.name === "__type");
  }
  private readonly instancesOf: [readonly string[], number[]][] = [];
  private lowerNew(t: ts.Type): number {
    if (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Void)) return 0;
    if (t.flags & ts.TypeFlags.Never) return this.internTy(["never"], "never");
    if (t.flags & ts.TypeFlags.Undefined) return this.internTy(["undef"], "undefined");
    if (t.flags & ts.TypeFlags.Null) return this.internTy(["null"], "null");
    if (t.flags & ts.TypeFlags.Number) return this.internTy(["prim", "num"], "number");
    if (t.flags & ts.TypeFlags.String) return this.internTy(["prim", "str"], "string");
    if (t.flags & ts.TypeFlags.Boolean) return this.internTy(["prim", "bool"], "boolean");
    if (t.flags & ts.TypeFlags.BigInt) return this.internTy(["prim", "big"], "bigint");
    if (t.flags & ts.TypeFlags.ESSymbol) return this.internTy(["prim", "sym"], "symbol");
    if (t.flags & ts.TypeFlags.UniqueESSymbol) return this.looseTy(t, ["prim", "sym"]);
    if (!t.isUnion() && (t.flags & (ts.TypeFlags.EnumLiteral | ts.TypeFlags.Enum))) {
      const sym = this.enumSymbolOf(t);
      const members = sym ? this.pureNumericEnum(sym) : undefined;
      if (members && members.length === 1 && members[0] === t) return this.lowerNumericEnum(t, members);
      if (t.flags & ts.TypeFlags.Enum) { const id = this.looseTy(t, ["prim", "num"]); this.looseEnums.add(id); return id; }
    }
    if (t.flags & ts.TypeFlags.NumberLiteral) {
      const s = String((t as ts.NumberLiteralType).value);
      return this.internTy(["lit", "num", s], s);
    }
    if (t.flags & ts.TypeFlags.StringLiteral) {
      const s = (t as ts.StringLiteralType).value;
      return this.internTy(["lit", "str", spell(s)], JSON.stringify(s));
    }
    if (t.flags & ts.TypeFlags.BooleanLiteral) {
      const s = this.checker.typeToString(t) === "true" ? "true" : "false";
      return this.internTy(["lit", "bool", s], s);
    }
    if (t.flags & ts.TypeFlags.BigIntLiteral) {
      const v = (t as ts.BigIntLiteralType).value;
      const s = `${v.negative ? "-" : ""}${v.base10Value}`;
      return this.internTy(["lit", "big", s], `${s}n`);
    }
    if (t.flags & ts.TypeFlags.NonPrimitive) return this.internTy(["object"], "object");
    if (t.flags & (ts.TypeFlags.TemplateLiteral | ts.TypeFlags.StringMapping)) return this.looseTy(t, ["prim", "str"]);
    if (t.flags & ts.TypeFlags.Instantiable) {
      const c = this.checker.getBaseConstraintOfType(t);
      return c && c !== t ? this.lowerType(c) : 0;
    }
    if (t.isUnion()) {
      const ownEnum = this.enumSymbolOf(t);
      const ownMembers = ownEnum ? this.pureNumericEnum(ownEnum) : undefined;
      if (ownMembers && t.types.length === ownMembers.length && ownMembers.every((m) => t.types.includes(m))) {
        return this.lowerNumericEnum(t, ownMembers);
      }
      const byEnum = new Map<ts.Symbol, Set<ts.Type>>();
      for (const u of t.types) {
        const sym = this.enumSymbolOf(u);
        if (sym) { let set = byEnum.get(sym); if (!set) byEnum.set(sym, set = new Set()); set.add(u); }
      }
      const collapsed = new Set<ts.Type>(), partIds: number[] = [];
      for (const [sym, set] of byEnum) {
        const members = this.pureNumericEnum(sym);
        if (members && members.every((m) => set.has(m))) {
          for (const m of members) collapsed.add(m);
          partIds.push(this.lowerNumericEnum(this.checker.getDeclaredTypeOfSymbol(sym), members));
        }
      }
      for (const u of t.types) if (!collapsed.has(u)) partIds.push(this.lowerType(u));
      const id = this.unionTy(partIds, this.checker.typeToString(t));
      this.tsTypeIds.set(t, id);
      return id;
    }
    if (t.isIntersection()) {
      // (a brand on a text says that it has a property which no text has: of `string & { __brand: "path" }` it is asked that it is a text)
      const plain = t.types.filter((u) => u.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BigIntLike | ts.TypeFlags.BooleanLike)), wrapped = plain.map((u) => this.checker.getApparentType(u));
      if (plain.length && t.types.some((u) => u.flags & ts.TypeFlags.Object && this.checker.getPropertiesOfType(u).some((p) => !(p.flags & ts.SymbolFlags.Optional) && !wrapped.some((w) => this.checker.getPropertyOfType(w, p.name)))))
        return this.looseTy(t, this.types[this.interTy(plain.map((u) => this.lowerType(u)))]!);
      // (a type can stand for a hundred thousand of them: from some on each is only what its parts are)
      if (this.merged > 1000 || !this.sharesNames(t)) {
        const id = this.interTy(t.types.map((u) => this.lowerType(u)), this.checker.typeToString(t));
        this.tsTypeIds.set(t, id);
        return id;
      }
      // (what stands under a name that several of them have is of all that they say of it: of `{ kind: string } & { kind: "c" }` that is "c".
      //  So it is one type with the names of all of them)
      this.merged++;
      const slot = this.types.length, name = this.checker.typeToString(t);
      this.types.push(["any"]);
      this.tsTypeIds.set(t, slot);
      this.typeNames.set(slot, name);
      const ids = t.types.map((u) => this.lowerType(u)), one = ids.every((id) => this.types[id]![0] === "obj" && !this.looseBy.has(id));
      if (one) this.types[slot] = this.buildObjTy(t);
      else {
        const id = this.interTy(ids, name), loose = this.looseBy.get(id);
        this.types[slot] = this.types[id]!;
        if (loose) this.looseBy.set(slot, loose);
      }
      return slot;
    }
    // Tuple types
    if (this.checker.isTupleType(t)) {
      const slot = this.types.length;
      this.types.push(["any"]);
      this.tsTypeIds.set(t, slot);
      this.typeNames.set(slot, this.checker.typeToString(t));
      const { elementFlags } = (t as ts.TupleTypeReference).target;
      const args = this.checker.getTypeArguments(t as ts.TupleTypeReference);
      const variadic = elementFlags.findIndex((f) => (f & ts.ElementFlags.Variable) !== 0);
      if (variadic >= 0 && variadic < elementFlags.length - 1) {
        // Variadic tuple with trailing elements: lower conservatively as an array of the union of all element types.
        const elemTys = args.map((u, i) => {
          if (elementFlags[i]! & ts.ElementFlags.Variadic) { const n = u.getNumberIndexType(); return n ? this.lowerType(n) : 0; }
          return this.lowerType(u);
        });
        this.types[slot] = ["arr", this.unionTy(elemTys)];
        this.looseBy.set(slot, { all: this.internTy(["never"], "never"), whole: false, name: this.checker.typeToString(t) });
      } else {
        const elems: number[] = [];
        let rest: number | null = null;
        for (let i = 0; i < args.length; i++) {
          const f = elementFlags[i]!, u = args[i]!;
          if (f & ts.ElementFlags.Rest) { rest = this.lowerType(u); }
          else if (f & ts.ElementFlags.Variadic) { const n = u.getNumberIndexType(); rest = n ? this.lowerType(n) : 0; }
          else {
            const et = this.lowerType(u);
            elems.push(f & ts.ElementFlags.Optional ? this.unionTy([et, this.internTy(["undef"], "undefined")]) : et);
          }
        }
        this.types[slot] = ["tuple", elems, rest];
      }
      return slot;
    }
    // (and a mapped type of a type parameter that is an array is one itself)
    const list = this.listOf(t);
    if (list) { const id = this.lowerType(list); this.tsTypeIds.set(t, id); return id; }
    // Array and ReadonlyArray
    const sym = t.getSymbol();
    if (this.checker.isArrayType(t) || (this.isDefaultLibOnly(sym) && (sym?.name === "ReadonlyArray" || sym?.name === "TemplateStringsArray"))) {
      const slot = this.types.length;
      this.types.push(["any"]);
      this.tsTypeIds.set(t, slot);
      this.typeNames.set(slot, this.checker.typeToString(t));
      const elem = this.checker.getTypeArguments(t as ts.TypeReference)[0] ?? t.getNumberIndexType();
      this.types[slot] = ["arr", elem ? this.lowerType(elem) : 0];
      return slot;
    }
    // (what `concat` takes: an array, or an array of numbers where these are asked for)
    if (this.isDefaultLibOnly(sym) && sym?.name === "ConcatArray") {
      const slot = this.types.push(["any"]) - 1, elem = this.checker.getTypeArguments(t as ts.TypeReference)[0]!, name = this.checker.typeToString(t);
      this.tsTypeIds.set(t, slot);
      this.typeNames.set(slot, name);
      const array = this.internTy(["arr", this.lowerType(elem)], name);
      this.types[slot] = elem.flags & ts.TypeFlags.Number ? ["union", [array, this.madeTy("numbers")]] : this.types[array]!;
      return slot;
    }
    // Node built-in nominal classes (`fs.Stats`, `fs.Dirent`, `child_process.ChildProcess`)
    const nc = this.nodeClassOf(sym);
    if (nc !== undefined) return this.libraryTy(t, nc);
    // Nominal classes declared in the program (or `declare class`)
    const own = this.classesOf(t);
    // (one of Node's of which nothing is written here may be whatever comes from there, and nothing that the program has made. What callers hand over is one)
    if (own && !own.length && sym!.declarations!.every((d) => this.ofLibrary(d))) {
      // (a type by itself, by which `isApart` finds what it has)
      const cls = this.types.push(["cls", []]) - 1, id = this.looseTy(t, ["union", [cls, this.madeTy("outside")]]);
      this.typeNames.set(cls, this.checker.typeToString(t));
      this.described.add(id);
      this.looseBy.set(id, { all: cls, whole: true, name: this.checker.typeToString(t), has: () => this.interTy([cls, this.internTy(["obj", this.handedParts(t, sym!.name) ?? [], null])], this.checker.typeToString(t)) });
      return id;
    }
    if (own) {
      const cs = [...new Set(own)].sort((a, b) => a - b);
      const slot = this.types.length;
      this.types.push(["cls", cs]);
      const c = this.classIds.get(key(sym!));
      if (c !== undefined) this.classTypes.push([slot, c]);
      this.tsTypeIds.set(t, slot);
      this.typeNames.set(slot, this.checker.typeToString(t));
      if (cs.length > 0) {
        const shape = this.buildObjTy(t);
        if ((shape[1] as unknown[]).length > 0 || shape[2] !== null) {
          const shId = this.internTy(shape);
          // (what its fields hold is asked where they are, by the types that the class itself writes: with other ones it is asked here)
          const methods = new Set(this.checker.getPropertiesOfType(t).flatMap((p) => (p.flags & (ts.SymbolFlags.Method | ts.SymbolFlags.Accessor) ? [this.lowerPropName(p)] : [])));
          const fields = (shape as Extract<Ty, ["obj", ...unknown[]]>)[1].filter(([k, , ty]) => ty !== 0 && !methods.has(k));
          if (fields.length && this.typeArgumentsOf(t).some((a) => !(a.flags & ts.TypeFlags.TypeParameter))) this.types[slot] = ["inter", [this.internTy(["cls", cs, shId], this.checker.typeToString(t)), this.internTy(["obj", fields, null])]];
          else this.types[slot] = ["cls", cs, shId];
        }
      }
      return slot;
    }
    const makes = t.getConstructSignatures().length > 0 && t.getCallSignatures().length === 0;
    if (makes) {
      const c = sym && sym.flags & ts.SymbolFlags.Class ? this.classIds.get(key(sym)) : undefined;
      if (c === undefined) {
        const least = this.looseTy(t, ["union", [this.madeTy("maker"), this.madeTy("library"), this.madeTy("outside")]]);
        // (where it says neither what they take nor what comes of it, each of the program's classes is one, and so is a function that makes objects)
        if (t.getConstructSignatures().every((s) => this.makesAny(s))) {
          const every: number[] = [], ctor = this.types.push(["ctor", every]) - 1;
          this.everyCtor.push(every);
          this.looseBy.set(least, { all: this.unionTy([ctor, this.madeTy("maker")]), whole: false, name: this.typeNames.get(least)! });
        }
        return least;
      }
      // (the class itself, and those below it: which these are is known at the end)
      const cs: number[] = [], id = this.looseTy(t, ["ctor", cs], ["ctor", cs]);
      this.ctorsOf.push([c, cs]);
      return id;
    }
    // (what the library makes of these is one object whose parts are not told apart by each other: they are asked where they are used)
    if (this.isDefaultLibOnly(sym) && /^(Iterator(Yield|Return)|Promise(Fulfilled|Rejected))Result$/.test(sym!.name))
      return this.looseTy(t, ["obj", this.checker.getPropertiesOfType(t).map((p): [string, boolean, number] => [p.name, true, 0]).filter(([k]) => k !== "done" && k !== "status"), null], this.buildObjTy(t));
    // Built-in default-library / Node interfaces
    // (what a decorator is given and gives is no thing of the library's: it is made of what such a type says, and nothing else)
    const ps = this.isDefaultLibOnly(sym) && !DECORATING.test(sym!.name) ? this.checker.getPropertiesOfType(t) : [];
    if (this.isDefaultLibOnly(sym) && !DECORATING.test(sym!.name) && (libraryClasses.has(sym!.name) || sym!.name === "ArrayBufferView" || !ps.length || ps.some((p) => p.flags & ts.SymbolFlags.Method) || t.getCallSignatures().length > 0)) {
      return this.libraryTy(t, sym!.name);
    }
    // Structural object / interface / callable types (with recursion placeholder)
    const slot = this.types.length;
    this.types.push(["any"]);
    this.tsTypeIds.set(t, slot);
    const name = this.checker.typeToString(t);
    this.typeNames.set(slot, name);
    const sigs = t.getCallSignatures();
    const of = (t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? (t as ts.TypeReference).target : t;
    const bases = (of as ts.ObjectType).objectFlags & ts.ObjectFlags.Interface ? this.checker.getBaseTypes(of as ts.InterfaceType) : [];
    const baseCls = bases.map((b) => this.lowerType(b)).filter((id) => id !== 0 && this.types[id]![0] === "cls");
    const hasProps = this.checker.getPropertiesOfType(t).length > 0 || t.getStringIndexType() !== undefined;
    const parts: number[] = [...baseCls];
    if (sigs.length > 0) {
      for (const s of sigs) parts.push(this.lowerCallSig(s));
    }
    if (hasProps || (sigs.length === 0 && baseCls.length === 0)) {
      const objTy = this.buildObjTy(t, sigs.length > 0);
      parts.push(parts.length === 0 ? -1 : this.internTy(objTy));
      if (this.unsaid.has(t)) this.looseBy.set(slot, { all: this.internTy(["never"], "never"), whole: false, name });
      if (parts.length === 1 && parts[0] === -1) {
        this.types[slot] = objTy;
        return slot;
      }
    }
    const clean = parts.filter((x) => x > 0);
    if (clean.length === 0) { this.types[slot] = ["any"]; return 0; }
    if (clean.length === 1) {
      this.types[slot] = this.types[clean[0]!]!;
      if (sigs.length === 1 && !baseCls.length) this.sign(slot, sigs[0]!);
      return slot;
    }
    this.types[slot] = ["inter", [...new Set(clean)].sort((a, b) => a - b)];
    return slot;
  }
  /** What a declared type asks for: a TypeId in `this.types`, or undefined for `any`/`unknown`/`void`. */
  private goalOf(...us: readonly ts.Type[]): number | undefined {
    if (!us.length) return undefined;
    const ids = us.map((u) => this.lowerType(u));
    if (ids.includes(0)) return undefined;
    const id = this.unionTy(ids, us.map((t) => this.checker.typeToString(t)).join(" | "));
    return id === 0 ? undefined : id;
  }
  private typeOf(n: ts.Node): ts.Type { return this.checker.getTypeAtLocation(n); }
  /** Is the class the other one, or does it extend it, as the text names them? */
  private isBelow(c: number, of: number): boolean { return this.upFrom(c).includes(of); }
  /** Is the class of the library's above it, or may it be? */
  private isUnder(c: number, of: number): boolean {
    for (let q: number | null = c, n = 0; q !== null && n < this.classes.length; q = this.classes[q]!.parent, n++) if (q === of || this.aboveIs.has(q)) return true;
    return false;
  }
  /** The class and those above it, as the text names them. */
  private upFrom(c: number): number[] {
    const met: number[] = [];                        // (two can extend each other)
    for (let q: number | undefined = c; q !== undefined && !met.includes(q); q = this.extended.get(q)) met.push(q);
    return met;
  }
  /** The signatures by which the type of the place where a function stands declares it: `const f: (this: A) => B = ...`.
   *  There are several where the type has overloads, or lets in one function or another. */
  private declaredAs(n: ts.FunctionLikeDeclaration): readonly ts.Signature[] {
    const t = ts.isFunctionExpression(n) || ts.isArrowFunction(n) ? this.checker.getContextualType(n) : ts.isMethodDeclaration(n) ? this.placedAs(n) : undefined;
    return t ? this.callsOf(t) : [];
  }
  /** What the type of the place where an object literal stands says of one of its members. */
  private placedAs(n: ts.MethodDeclaration | ts.AccessorDeclaration): ts.Type | undefined {
    // (TypeScript's own look-up of a member knows index signatures, and which part of a union the object's others leave)
    const members = this.checker as unknown as { getContextualTypeForObjectLiteralElement(n: ts.ObjectLiteralElementLike): ts.Type | undefined };
    return ts.isObjectLiteralExpression(n.parent) ? members.getContextualTypeForObjectLiteralElement(n) : undefined;
  }
  private callsOf(t: ts.Type): readonly ts.Signature[] { return t.isUnion() ? t.types.flatMap((u) => this.callsOf(u)) : this.checker.getApparentType(t).getCallSignatures(); }
  /** What a member of a class gives that does not say it itself: what the class and the interfaces say that its class names
   *  behind `extends` and `implements`, all of them; and those above, where these do not say it themselves either. */
  private givenAbove(n: ts.FunctionLikeDeclaration): number | undefined {
    const goals: number[] = [], names = new Set<string>(), met = new Set<ts.Declaration>();
    const ask = (d: ts.Declaration): void => {
      const s = (d as ts.NamedDeclaration).name && this.checker.getSymbolAtLocation((d as ts.NamedDeclaration).name!);
      if (!s || !ts.isClassLike(d.parent) || modified(d, K.StaticKeyword) || met.has(d)) return;
      met.add(d);                                 // (an interface can extend the class that implements it)
      for (const t of d.parent.heritageClauses?.flatMap((h) => [...h.types]) ?? []) {
        const p = this.checker.getPropertiesOfType(this.typeOf(t)).find((p) => p.escapedName === s.escapedName), up = p && key(p);
        const is = p && this.checker.getTypeOfSymbolAtLocation(p, n), gives = !is ? [] : ts.isGetAccessor(n) ? [is] : this.callsOf(is).map((c) => c.getReturnType()), goal = this.goalOf(...gives);
        if (goal !== undefined) { goals.push(goal); names.add(gives.map((g) => this.checker.typeToString(g)).join(" | ")); }
        if (up && (ts.isMethodDeclaration(up) || ts.isGetAccessor(up)) && !up.type) ask(up);
      }
    };
    ask(n);
    const all = goals.length ? this.interTy(goals, [...names].join(" & ")) : undefined;
    return all === 0 ? undefined : all;
  }
  /** The types that the `j`-th of the `n` arguments for a rest parameter of type `t` may have, and with `on` all those
   *  behind it. What stands behind the open part of a tuple (`[...number[], A]`) is counted from its end. */
  private restOf(t: ts.Type, j: number, n: number, on = false): ts.Type[] {
    if (t.isUnion()) return t.types.flatMap((u) => this.restOf(u, j, n, on));
    if (!this.checker.isTupleType(t)) return [t.getNumberIndexType() ?? []].flat();
    const { elementFlags: of } = (t as ts.TupleTypeReference).target, types = this.checker.getTypeArguments(t as ts.TupleTypeReference), open = this.inFront(t);
    const one = (i: number): ts.Type[] => { const u = types[i]; return u ? [(of[i]! & ts.ElementFlags.Variadic ? u.getNumberIndexType() : u) ?? []].flat() : []; };
    const i = j < open ? j : Math.max(open, of.length - (n - j));
    return on ? types.flatMap((_, k) => one(i + k)) : one(i);
  }
  /** How many values a spread of it stands for; Infinity where the type does not say it. */
  private lengthOf(t: ts.Type): number {
    const of = (t as ts.TupleTypeReference).target?.elementFlags;
    return this.checker.isTupleType(t) && of.every((f) => f & ts.ElementFlags.Required) ? of.length : Infinity;
  }
  /** How many elements the type has before any that stands for several. */
  private inFront(t: ts.Type): number {
    if (t.flags & ts.TypeFlags.Instantiable) t = this.checker.getBaseConstraintOfType(t) ?? t;
    if (t.isUnion()) return Math.max(...t.types.map((u) => this.inFront(u)));
    if (!this.checker.isTupleType(t)) return 0;
    const { elementFlags: of } = (t as ts.TupleTypeReference).target, open = of.findIndex((f) => f & ts.ElementFlags.Variable);
    return open < 0 ? of.length : open;
  }

  // ----- tests and what they say -----

  /** The place whose value an expression reads without changing it: a variable or `this`. What `x?.k` is
   *  is what `x.k` is, or undefined where there is no x, and then nobody reads `x.k`. */
  private refinable(e: ts.Expression): number | undefined {
    return this.meant(e, (e) => {
      const of = this.partOf(e) ?? (ts.isCallExpression(e) ? this.entryOf(e, HELD) : undefined), b = of && this.refinable(of.object);
      if (of && b !== undefined) return this.asking && [...this.asking.given.values()].includes(b) ? undefined : this.partAt(b, of.name, e);
      // (inside of a test that a function makes, its own variables are none of those here, but for what it was given)
      if (this.asking) { const s = ts.isIdentifier(e) ? this.symbol(e) : undefined, d = s && key(s), as = d && this.asking.given.get(d); return typeof as === "number" ? as : undefined; }
      if (e.kind === K.ThisKeyword) return this.self;
      const s = ts.isIdentifier(e) ? this.symbol(e) : undefined;
      return s && this.inProgram(s) ? this.variables.get(key(s)) : undefined;
    });
  }
  /** The variable that has the value of the expression because that is what the expression leaves in it: `x = v`, `x ??= v`. */
  private justGot(e: ts.Expression): { q: number; given: ts.Node } | undefined {
    return this.meant(e, (e) => {
      const x = ts.isBinaryExpression(e) && stores(e.operatorToken.kind) ? bare(e.left) : undefined, q = x && ts.isIdentifier(x) ? this.refinable(x) : undefined;
      return q === undefined ? undefined : { q, given: x! };
    });
  }
  private partAt(b: number, name: string, e: ts.Expression): number | undefined {
    // (what a getter has given may be another thing each time. `againAt` asks whether it was one, for the first name. Of the parts of
    //  what a map has for a key nothing is kept: a test tells the thing itself apart by them)
    const { names } = this.pathOf.get(b) ?? { names: [] };
    return names.length > 1 && names.some((k) => this.accessors.has(k)) || names.some(isEntry) ? undefined : this.path(b, name, e);
  }
  /** The names by which the expression tells of a variable, of `this` or of a property of one, where it does. */
  private textIn(e: ts.Node): string | undefined {
    if (ts.isExpression(e)) e = this.nonNullUnwrap(e);
    if (e.kind === K.ThisKeyword || e.kind === K.SuperKeyword) return "this";
    if (!ts.isIdentifier(e) && !ts.isPropertyAccessExpression(e) && !ts.isElementAccessExpression(e)) return undefined;
    return this.meant(e, (e) => {
      if (ts.isIdentifier(e)) return e.text;
      const of = this.partOf(e), b = of && this.textIn(bare(of.object));
      return b && `${b}.${of.name}`;
    });
  }
  /** Is it named in the text between the two positions? */
  private isNamed(text: string, from: number, to: number): boolean {
    const at = this.mentions.get(text);
    if (!at) return false;
    let l = 0, r = at.length;
    while (l < r) { const m = (l + r) >> 1; if (at[m]! <= from) l = m + 1; else r = m; }
    return l < at.length && at[l]! <= to;
  }
  /** The place of the variable or the property that the expression reads, if it is read again behind the position. */
  private readAgain(e: ts.Expression, from: number): number | undefined {
    const text = this.textIn(e);
    return text !== undefined && this.isNamed(text, from, Infinity) ? this.refinable(e) : undefined;
  }
  /** Is what stands at the place, a variable's or a property's, read anywhere in these nodes? */
  private isRead(q: number, region: readonly ts.Node[]): boolean {
    const { base, names } = this.pathOf.get(q) ?? { base: q, names: [] }, p = this.places[base]!;
    return region.some((n) => this.isNamed([p.kind === "this" ? "this" : p.name, ...names].join("."), n.pos, n.end));
  }
  /** The object and the name of a property that is written out and that no accessor gives: `x.k`, `x?.k`, `xs[0]`. */
  private partOf(e: ts.Expression): { object: ts.Expression; name: string } | undefined {
    const name = ts.isPropertyAccessExpression(e) ? this.nameOf(e.name) : ts.isElementAccessExpression(e) ? this.nameBetween(e.argumentExpression) : undefined;
    return !this.isFollowed(name) || this.libraryPath(e) !== undefined ? undefined : { object: (e as ts.PropertyAccessExpression).expression, name };
  }
  private isFollowed(name: string | undefined): name is string { return name !== undefined && name !== "__proto__" && !this.looseAccessors.has(name); }
  /** The name of the property that `x[k]` stands for. */
  private nameBetween(k: ts.Expression): string | undefined { return ts.isNumericLiteral(k) ? String(Number(k.text)) : this.named(k) ?? this.byVariable(k); }
  /** The name for what stands between the brackets, if that is a variable that has one value for as long as it is there. (`assigned` has every `var`,
   *  where it is declared. And where more than instances may have an accessor nobody follows what `x[k]` gives.) */
  private byVariable(k: ts.Expression): string | undefined {
    if (this.looseAccessors.size) return undefined;
    return this.meant(k, (k) => {
      const s = ts.isIdentifier(k) && !this.asking ? this.symbol(k) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
      if (!d || this.assigned.get(d)?.length || !(ts.isParameter(d) || ts.isVariableDeclaration(d) || ts.isBindingElement(d))) return undefined;
      const name = `${BY}${d.pos} ${s!.name}`;
      if (!this.variablesBy.has(name)) this.variablesBy.set(name, { s: s!, k });
      return name;
    });
  }
  /** The map and the name for what it has for the key, of `m.get(k)`: where k is written out, or a variable that has one value for as long as it is there. */
  private entryOf(e: ts.CallExpression, by: string, method = "get"): { object: ts.Expression; name: string } | undefined {
    const f = bare(e.expression), k = e.arguments[0];
    if (!ts.isPropertyAccessExpression(f) || f.name.text !== method || ts.isOptionalChain(e) || !k || ts.isSpreadElement(k) || this.accessors.has("get") || this.libraryPath(f) !== undefined) return undefined;
    const name = this.keyIn(k);
    return name !== undefined && this.isMap(f.expression) ? { object: f.expression, name: by + name } : undefined;
  }
  /** Is its `get` that of a map, by its type? */
  private isMap(e: ts.Expression): boolean {
    const by = this.checker.getNonNullableType(this.typeOf(e)).getProperty("get")?.declarations ?? [];
    return by.length > 0 && by.every((d) => ts.isInterfaceDeclaration(d.parent) && MAPS.has(d.parent.name.text) && this.isDefaultLibOnly(this.checker.getSymbolAtLocation(d.parent.name)));
  }
  /** What to call the key by. */
  private keyIn(k: ts.Expression): string | undefined {
    return this.meant(k, (k) => {
      if (ts.isStringLiteralLike(k)) return `"${k.text}`;
      if (ts.isNumericLiteral(k)) return `#${Number(k.text)}`;
      const s = ts.isIdentifier(k) && !this.asking ? this.symbol(k) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
      if (!d || this.assigned.get(d)?.length || !(ts.isParameter(d) || ts.isVariableDeclaration(d) || ts.isBindingElement(d))) return undefined;
      const name = `${d.pos} ${s!.name}`;
      this.keysBy.set(name, s!);
      return name;
    });
  }
  private readonly keysBy = new Map<string, ts.Symbol>();
  /** TypeScript wrote fields as assignments before the language had them, and still does where `tsconfig.json` says so. Does that make another thing of
   *  the field? An accessor that it inherits would be called, one without a value would leave what is there, and the parameter properties would have
   *  theirs before the fields. */
  private wasOtherwise(m: ts.PropertyDeclaration, k: string, fixed: boolean): boolean {
    if (this.program.getCompilerOptions().useDefineForClassFields !== false) return false;
    const n = m.parent, above = n.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0];
    if (above && this.accessors.has(k)) return true;
    if (!m.initializer) { const of = above && this.typeOf(above.expression), t = of && (fixed ? of : of.getConstructSignatures()[0]?.getReturnType()); return above !== undefined && (!t || (t.flags & ts.TypeFlags.Any) !== 0 || t.getProperty(k) !== undefined); }
    const e = bare(m.initializer), asks = (x: ts.Node): boolean => x.kind === K.ThisKeyword || ts.forEachChild(x, asks) === true;
    return !fixed && !isFunction(e) && asks(e) && n.members.some((c) => ts.isConstructorDeclaration(c) && c.parameters.some((p) => ts.isParameterPropertyDeclaration(p, c)));
  }
  private entryKey(name: string, at: ts.Node): number {
    const k = name.slice((name.startsWith(HELD) ? HELD : HAS).length), s = this.keysBy.get(k);
    if (s) return this.read(this.variable(s), at);
    const d = this.temp(at);
    this.emit(["const", d, k[0] === "#" ? "num" : "str", k.slice(1)], at);
    return d;
  }
  private readonly variablesBy = new Map<string, { s: ts.Symbol; k: ts.Expression }>();
  /** The property of what stands at the place, whatever it is called: read anew, or as the expression has read it. */
  private got(of: number, name: string, at: ts.Node): number {
    const d = this.temp(at), by = this.variablesBy.get(name);
    if (isEntry(name)) {
      let map = of;
      if (this.libraryMode && !this.strangers) {
        // (nobody is handed the key here: the program asks nothing. What one gives of which nobody knows what it is may be anything)
        const strange = this.temp(at), all = this.temp(at), known = this.temp(at);
        this.emit(["assume", known, of, ["made", "outside"], true], at);
        this.emit(["assume", strange, known, ["made", "typed"], false], at);
        this.emit(["typed", all, this.internTy(["any"], "any")], at);
        this.emit(["assume", d, all, ["there", strange], true], at);
        this.emit(["assume", map = this.temp(at), of, ["made", "outside"], false], at);
        this.mayBeOne(map, of, ["Map", "WeakMap"], at);
      }
      this.emit(["callm", d, map, "get", [this.entryKey(name, at)]], at);
      return d;
    }
    if (!by) { this.emit(["get", d, of, name], at); return d; }
    const { s, k } = by, i = this.read(this.variable(s), at);
    this.emit(["index", d, of, i], at);
    if (!this.asksByText(k)) return d;
    const asked = this.temp(at);
    this.ofDictionary(asked, d, of, i, at);
    return asked;
  }
  /** Reads the property to `d` where these are what has it, and says how it is read of all that stands there. */
  private gotOf(d: number, those: readonly number[], of: number, name: string, at: ts.Node): (to: number) => Instr {
    if (!this.variablesBy.has(name) && !isEntry(name)) { for (const o of those) this.emit(["get", d, o, name], at); return (to) => ["get", to, of, name]; }
    const all = this.got(of, name, at);
    for (const o of those) this.emit(["assume", d, all, ["there", o], true], at);
    return (to) => ["copy", to, all];
  }
  /** The place for the property in this function. (Each test reads it there anew.) */
  private path(b: number, name: string, e: ts.Expression): number {
    const from = this.asking ? b : this.read(b, e);
    const q = this.ensurePropPath(b, name, e);
    this.lastPathNode.set(q, e);
    if (!this.pathsRead.has(`${q} ${from}`)) { this.pathsRead.add(`${q} ${from}`); this.emit(this.variablesBy.has(name) || isEntry(name) ? ["copy", q, this.got(from, name, e)] : ["get", q, from, name], e); }
    return q;
  }
  private readonly partOfPlace = new Map<number, [of: number, name: string]>();
  /** What stands there now. For a property that no test has let through yet that is what the object has that stands there now: the
   *  place for it is one for the whole function, and in another branch the variable may hold something else. */
  private standsNow(q: number, n: ts.Node): number {
    const s = this.read(q, n), part = s === q ? this.partOfPlace.get(q) : undefined;
    if (!part) return s;
    return this.got(this.standsNow(part[0], n), part[1], n);
  }
  private pathKey(b: number, name: string): string { return `${this.fn} ${b} ${name}`; }
  /** Analyzes all class accessors for property name `k`: which classes have pure read-only getters (and optional
   *  round-trip setters), and which classes must always fall back via `runsAccessor`. */
  private accessorPurity(k: string): AccessorPurity {
    const hit = this.accessorPurityCache.get(k);
    if (hit) return hit;
    const classes = this.classAccessors.get(k);
    if (!classes?.length) {
      const empty: AccessorPurity = { impure: [], nonRoundTrip: [], pure: [], pureIds: [], pureReadNames: [], hasRoundTripHelper: false };
      this.accessorPurityCache.set(k, empty);
      return empty;
    }
    const unique = [...new Set(classes)];
    if (this.looseAccessors.has(k)) {
      const all = unique.flatMap((c) => this.copiesOf(this.classOf.get(c)!));
      const res: AccessorPurity = { impure: all, nonRoundTrip: all, pure: [], pureIds: [], pureReadNames: [], hasRoundTripHelper: false };
      this.accessorPurityCache.set(k, res);
      return res;
    }
    const impure: number[] = [], nonRoundTrip: number[] = [], pure: PureGetterClass[] = [], pureIds: number[] = [];
    const readNameSet = new Set<string>();
    let hasRoundTripHelper = false;
    for (const cls of unique) {
      const ids = this.copiesOf(this.classOf.get(cls)!);
      const auto = cls.members.find((m): m is ts.AutoAccessorPropertyDeclaration => ts.isAutoAccessorPropertyDeclaration(m) && !modified(m, K.StaticKeyword) && this.nameOf(m.name) === k);
      if (auto) {
        const behind = this.behindAccessor(auto);
        readNameSet.add(behind);
        pureIds.push(...ids);
        pure.push({ ids, readNames: [behind], reads: [{ chain: [], prop: behind }], roundTrip: true });
        continue;
      }
      const getDecl = cls.members.find((m): m is ts.GetAccessorDeclaration => ts.isGetAccessorDeclaration(m) && !modified(m, K.StaticKeyword) && m.name !== undefined && this.nameOf(m.name) === k);
      const setDecl = cls.members.find((m): m is ts.SetAccessorDeclaration => ts.isSetAccessorDeclaration(m) && !modified(m, K.StaticKeyword) && m.name !== undefined && this.nameOf(m.name) === k);
      const bodyInfo = getDecl?.body ? this.inspectPureGetterBody(getDecl.body) : undefined;
      if (!bodyInfo) {
        impure.push(...ids);
        nonRoundTrip.push(...ids);
        continue;
      }
      const rt = setDecl?.body ? this.inspectRoundTrip(cls, getDecl!.body!, setDecl) : undefined;
      if (!rt) nonRoundTrip.push(...ids);
      else if (rt.helperMethod !== undefined) hasRoundTripHelper = true;
      for (const rn of bodyInfo.readNames) readNameSet.add(rn);
      pureIds.push(...ids);
      pure.push({ ids, readNames: bodyInfo.readNames, reads: bodyInfo.reads, roundTrip: rt !== undefined, ...(rt?.helperMethod !== undefined ? { helperMethod: rt.helperMethod } : {}) });
    }
    const res: AccessorPurity = { impure, nonRoundTrip, pure, pureIds, pureReadNames: [...readNameSet], hasRoundTripHelper };
    this.accessorPurityCache.set(k, res);
    return res;
  }
  /** Checks whether a getter body only reads fields rooted at `this`, immutable locals/constants, and non-coercing
   *  control flow (`===`, `!==`, `!`, `typeof`, `&&`, `||`, `??`, `?:`). Returns all read property names and chains. */
  private inspectPureGetterBody(body: ts.Block): { readNames: string[]; reads: { chain: readonly string[]; prop: string }[] } | undefined {
    type Val = { readonly chain: readonly string[] } | "pure";
    const locals = new Map<ts.Declaration, Val>();
    const readNameSet = new Set<string>();
    const reads: { chain: readonly string[]; prop: string }[] = [];
    const seenRead = new Set<string>();
    const propName = (e: ts.PropertyAccessExpression | ts.ElementAccessExpression): string | undefined =>
      ts.isPropertyAccessExpression(e) ? this.nameOf(e.name) : this.named(e.argumentExpression);
    const evalExpr = (e: ts.Expression): Val | undefined => {
      e = bare(e);
      if (e.kind === K.ThisKeyword) return { chain: [] };
      if (ts.isNumericLiteral(e) || ts.isBigIntLiteral(e) || ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) ||
        e.kind === K.TrueKeyword || e.kind === K.FalseKeyword || e.kind === K.NullKeyword) return "pure";
      if (ts.isIdentifier(e)) {
        const s = this.symbol(e), d = s && key(s);
        if (d && locals.has(d)) return locals.get(d)!;
        if (s && this.inProgram(s)) {
          if (d && !(this.assigned.get(d)?.length) && (ts.isEnumDeclaration(d) || (ts.isVariableDeclaration(d) && (ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const) !== 0))) return "pure";
          return undefined;
        }
        return e.text === "undefined" ? "pure" : undefined;
      }
      if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e)) {
        if (this.enumMember(e) !== undefined) return "pure";
        const p = propName(e);
        if (p === undefined || p === "__proto__" || isIndexed(p) || this.looseAccessors.has(p)) return undefined;
        const recv = evalExpr(e.expression);
        if (!recv || recv === "pure") return undefined;
        readNameSet.add(p);
        const rk = `${recv.chain.join("\0")}\x01${p}`;
        if (!seenRead.has(rk)) { seenRead.add(rk); reads.push({ chain: recv.chain, prop: p }); }
        return { chain: [...recv.chain, p] };
      }
      if (ts.isPrefixUnaryExpression(e)) return e.operator === K.ExclamationToken && evalExpr(e.operand) !== undefined ? "pure" : undefined;
      if (ts.isTypeOfExpression(e)) return evalExpr(e.expression) !== undefined ? "pure" : undefined;
      if (ts.isBinaryExpression(e)) {
        const op = e.operatorToken.kind;
        if (op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken || op === K.AmpersandAmpersandToken || op === K.BarBarToken || op === K.QuestionQuestionToken) {
          return evalExpr(e.left) !== undefined && evalExpr(e.right) !== undefined ? "pure" : undefined;
        }
        return undefined;
      }
      if (ts.isConditionalExpression(e)) {
        return evalExpr(e.condition) !== undefined && evalExpr(e.whenTrue) !== undefined && evalExpr(e.whenFalse) !== undefined ? "pure" : undefined;
      }
      return undefined;
    };
    const walkStmt = (s: ts.Statement): boolean => {
      if (ts.isEmptyStatement(s)) return true;
      if (ts.isBlock(s)) return s.statements.every(walkStmt);
      if (ts.isReturnStatement(s)) return s.expression === undefined || evalExpr(s.expression) !== undefined;
      if (ts.isIfStatement(s)) {
        return evalExpr(s.expression) !== undefined && walkStmt(s.thenStatement) && (!s.elseStatement || walkStmt(s.elseStatement));
      }
      if (ts.isVariableStatement(s)) {
        for (const d of s.declarationList.declarations) {
          if (!ts.isIdentifier(d.name) || this.assigned.get(d)?.length) return false;
          const v: Val | undefined = d.initializer ? evalExpr(d.initializer) : "pure";
          if (!v) return false;
          locals.set(d, v);
        }
        return true;
      }
      return false;
    };
    return body.statements.every(walkStmt) ? { readNames: [...readNameSet], reads } : undefined;
  }
  /** Checks whether a matching `(get k, set k)` pair on `cls` guarantees that a strict-mode store `o.k = v`
   *  followed immediately by reading `o.k` returns `v` (supporting direct fields and lazy 2-level holder fields). */
  private inspectRoundTrip(cls: ts.ClassLikeDeclaration, getBody: ts.Block, setDecl: ts.SetAccessorDeclaration): { helperMethod?: string } | undefined {
    const setBody = setDecl.body;
    if (!setBody || setDecl.parameters.length !== 1) return undefined;
    const param = setDecl.parameters[0]!;
    if (!ts.isIdentifier(param.name) || param.initializer || param.dotDotDotToken || this.assigned.get(param)?.length) return undefined;
    const isThis = (e: ts.Expression): boolean => bare(e).kind === K.ThisKeyword;
    const isDeclRef = (e: ts.Expression, d: ts.Declaration): boolean => {
      const b = bare(e);
      if (!ts.isIdentifier(b)) return false;
      const s = this.symbol(b);
      return s !== undefined && key(s) === d;
    };
    const safeProp = (e: ts.Expression): { obj: ts.Expression; name: string } | undefined => {
      const b = bare(e);
      if (ts.isPropertyAccessExpression(b) && !ts.isOptionalChain(b)) {
        const name = this.nameOf(b.name);
        return name !== undefined && name !== "__proto__" && !isIndexed(name) && !this.looseAccessors.has(name) ? { obj: b.expression, name } : undefined;
      }
      if (ts.isElementAccessExpression(b) && !ts.isOptionalChain(b)) {
        const name = this.named(b.argumentExpression);
        return name !== undefined && name !== "__proto__" && !isIndexed(name) && !this.looseAccessors.has(name) ? { obj: b.expression, name } : undefined;
      }
      return undefined;
    };
    const constKey = (e: ts.Expression): string | undefined => {
      const b = bare(e);
      if (b.kind === K.NullKeyword) return "null";
      if (b.kind === K.TrueKeyword) return "true";
      if (b.kind === K.FalseKeyword) return "false";
      if (ts.isIdentifier(b) && b.text === "undefined" && !this.symbol(b)?.valueDeclaration) return "undef";
      if (ts.isStringLiteral(b) || ts.isNoSubstitutionTemplateLiteral(b)) return `str:${b.text}`;
      if (ts.isNumericLiteral(b)) { const n = Number(b.text); return Number.isNaN(n) ? undefined : `num:${n}`; }
      return undefined;
    };
    const isUndefTest = (e: ts.Expression, matchTarget: (x: ts.Expression) => boolean): "eq" | "ne" | undefined => {
      const b = bare(e);
      if (!ts.isBinaryExpression(b)) return undefined;
      const op = b.operatorToken.kind;
      if (op !== K.EqualsEqualsEqualsToken && op !== K.ExclamationEqualsEqualsToken) return undefined;
      const eq = op === K.EqualsEqualsEqualsToken ? "eq" : "ne";
      if (matchTarget(b.left) && constKey(b.right) === "undef") return eq;
      if (matchTarget(b.right) && constKey(b.left) === "undef") return eq;
      return undefined;
    };
    const isConstTest = (e: ts.Expression, matchTarget: (x: ts.Expression) => boolean, valKey: string): "eq" | "ne" | undefined => {
      const b = bare(e);
      if (!ts.isBinaryExpression(b)) return undefined;
      const op = b.operatorToken.kind;
      if (op !== K.EqualsEqualsEqualsToken && op !== K.ExclamationEqualsEqualsToken) return undefined;
      const eq = op === K.EqualsEqualsEqualsToken ? "eq" : "ne";
      if (matchTarget(b.left) && constKey(b.right) === valKey) return eq;
      if (matchTarget(b.right) && constKey(b.left) === valKey) return eq;
      return undefined;
    };
    const isPlainNew = (e: ts.Expression): boolean => {
      const b = bare(e);
      if (!ts.isNewExpression(b) || (b.arguments && b.arguments.length > 0)) return false;
      const hId = this.classNamed(b.expression);
      return hId !== undefined && this.strictClass(b.expression) !== undefined && !this.belowUnread.has(hId);
    };
    const unwrapStmts = (s: ts.Statement): readonly ts.Statement[] => ts.isBlock(s) ? s.statements : [s];
    const isAssignTo = (s: ts.Statement, matchLhs: (lhs: ts.Expression) => boolean, matchRhs: (rhs: ts.Expression) => boolean): boolean => {
      if (!ts.isExpressionStatement(s)) return false;
      const b = bare(s.expression);
      return ts.isBinaryExpression(b) && b.operatorToken.kind === K.EqualsToken && matchLhs(b.left) && matchRhs(b.right);
    };
    // 1. Parse getter shape: direct1 (`this.f1`), direct2 (`this.f1.f2`), or lazy2 (`this.f1 === undefined ? def : this.f1.f2`).
    type GetShape =
      | { kind: "direct1"; f1: string }
      | { kind: "direct2"; f1: string; f2: string }
      | { kind: "lazy2"; f1: string; f2: string; def: string };
    const parseGetter = (): GetShape | undefined => {
      const gs = getBody.statements;
      let idx = 0, aliasDecl: ts.VariableDeclaration | undefined, aliasF1: string | undefined;
      if (gs.length >= 2 && ts.isVariableStatement(gs[0]!) && gs[0]!.declarationList.declarations.length === 1) {
        const d = gs[0]!.declarationList.declarations[0]!;
        const p = ts.isIdentifier(d.name) && d.initializer && !this.assigned.get(d)?.length ? safeProp(d.initializer) : undefined;
        if (p && isThis(p.obj)) { aliasDecl = d; aliasF1 = p.name; idx = 1; }
      }
      const isHolder = (e: ts.Expression, f1?: string): string | undefined => {
        if (aliasDecl && isDeclRef(e, aliasDecl)) return f1 === undefined || f1 === aliasF1 ? aliasF1 : undefined;
        const p = safeProp(e);
        if (p && isThis(p.obj)) return f1 === undefined || f1 === p.name ? p.name : undefined;
        return undefined;
      };
      const rem = gs.slice(idx);
      if (rem.length === 1 && ts.isReturnStatement(rem[0]!) && rem[0]!.expression) {
        const re = bare(rem[0]!.expression);
        // Optional chain `this.f1?.f2`
        if (ts.isPropertyAccessExpression(re) && ts.isOptionalChain(re) && !ts.isOptionalChain(re.expression)) {
          const f2 = this.nameOf(re.name), f1 = isHolder(re.expression);
          if (f1 && f2 && f2 !== "__proto__" && !isIndexed(f2) && !this.looseAccessors.has(f2)) {
            return { kind: "lazy2", f1, f2, def: "undef" };
          }
        }
        // Conditional `r === undefined ? def : r.f2` or `r !== undefined ? r.f2 : def`
        if (ts.isConditionalExpression(re)) {
          let f1Found: string | undefined;
          const dir = isUndefTest(re.condition, (x) => (f1Found = isHolder(x)) !== undefined);
          if (dir && f1Found) {
            const defExpr = dir === "eq" ? re.whenTrue : re.whenFalse;
            const fieldExpr = dir === "eq" ? re.whenFalse : re.whenTrue;
            const def = constKey(defExpr), fp = safeProp(fieldExpr);
            if (def !== undefined && fp && isHolder(fp.obj, f1Found) !== undefined) return { kind: "lazy2", f1: f1Found, f2: fp.name, def };
          }
        }
        // Direct 1-hop or 2-hop
        const p = safeProp(re);
        if (p) {
          if (isThis(p.obj) && !aliasDecl) return { kind: "direct1", f1: p.name };
          const f1 = isHolder(p.obj);
          if (f1) return { kind: "direct2", f1, f2: p.name };
        }
      }
      if (rem.length === 2 && ts.isIfStatement(rem[0]!) && !rem[0]!.elseStatement && ts.isReturnStatement(rem[1]!) && rem[1]!.expression) {
        const thenStmts = unwrapStmts(rem[0]!.thenStatement);
        if (thenStmts.length === 1 && ts.isReturnStatement(thenStmts[0]!) && thenStmts[0]!.expression) {
          let f1Found: string | undefined;
          const dir = isUndefTest(rem[0]!.expression, (x) => (f1Found = isHolder(x)) !== undefined);
          if (dir && f1Found) {
            const defExpr = dir === "eq" ? thenStmts[0]!.expression : rem[1]!.expression;
            const fieldExpr = dir === "eq" ? rem[1]!.expression : thenStmts[0]!.expression;
            const def = constKey(defExpr), fp = safeProp(fieldExpr);
            if (def !== undefined && fp && isHolder(fp.obj, f1Found) !== undefined) return { kind: "lazy2", f1: f1Found, f2: fp.name, def };
          }
        }
      }
      return undefined;
    };
    const shape = parseGetter();
    if (!shape) return undefined;
    const isTargetProp = (e: ts.Expression, targetMatch: (x: ts.Expression) => boolean, name: string): boolean => {
      const p = safeProp(e);
      return p !== undefined && p.name === name && targetMatch(p.obj);
    };
    const matchLazyHolderBody = (body: ts.Block, targetMatch: (x: ts.Expression) => boolean, f1: string): boolean => {
      const bs = body.statements;
      // Pattern 1: `let g = target.f1; if (g === undefined) { g = new H(); target.f1 = g; } return g;`
      if (bs.length === 3 && ts.isVariableStatement(bs[0]!) && bs[0]!.declarationList.declarations.length === 1 &&
        ts.isIfStatement(bs[1]!) && !bs[1]!.elseStatement && ts.isReturnStatement(bs[2]!) && bs[2]!.expression) {
        const d = bs[0]!.declarationList.declarations[0]!;
        if (ts.isIdentifier(d.name) && d.initializer && isTargetProp(d.initializer, targetMatch, f1) &&
          isUndefTest(bs[1]!.expression, (x) => isDeclRef(x, d)) === "eq" && isDeclRef(bs[2]!.expression, d)) {
          const ts2 = unwrapStmts(bs[1]!.thenStatement);
          if (ts2.length === 2 &&
            isAssignTo(ts2[0]!, (l) => isDeclRef(l, d), isPlainNew) &&
            isAssignTo(ts2[1]!, (l) => isTargetProp(l, targetMatch, f1), (r) => isDeclRef(r, d))) return true;
        }
      }
      // Pattern 2: `if (target.f1 === undefined) target.f1 = new H(); return target.f1;`
      if (bs.length === 2 && ts.isIfStatement(bs[0]!) && !bs[0]!.elseStatement && ts.isReturnStatement(bs[1]!) && bs[1]!.expression) {
        const ts1 = unwrapStmts(bs[0]!.thenStatement);
        if (ts1.length === 1 &&
          isUndefTest(bs[0]!.expression, (x) => isTargetProp(x, targetMatch, f1)) === "eq" &&
          isAssignTo(ts1[0]!, (l) => isTargetProp(l, targetMatch, f1), isPlainNew) &&
          isTargetProp(bs[1]!.expression, targetMatch, f1)) return true;
      }
      // Pattern 3: `return (target.f1 ??= new H());`
      if (bs.length === 1 && ts.isReturnStatement(bs[0]!) && bs[0]!.expression) {
        const b = bare(bs[0]!.expression);
        if (ts.isBinaryExpression(b) && b.operatorToken.kind === K.QuestionQuestionEqualsToken &&
          isTargetProp(b.left, targetMatch, f1) && isPlainNew(b.right)) return true;
      }
      return false;
    };
    const ss = setBody.statements;
    if (shape.kind === "direct1") {
      return ss.length === 1 && isAssignTo(ss[0]!, (l) => isTargetProp(l, isThis, shape.f1), (r) => isDeclRef(r, param)) ? {} : undefined;
    }
    if (shape.kind === "direct2") {
      return ss.length === 1 && isAssignTo(ss[0]!, (l) => { const p = safeProp(l); return p !== undefined && p.name === shape.f2 && isTargetProp(p.obj, isThis, shape.f1); }, (r) => isDeclRef(r, param)) ? {} : undefined;
    }
    // `lazy2`: peel optional early-return / guard skipping when `v === def && this.f1 === undefined`.
    let core: readonly ts.Statement[] = ss;
    if (core.length >= 2 && ts.isIfStatement(core[0]!) && !core[0]!.elseStatement) {
      const thenStmts = unwrapStmts(core[0]!.thenStatement);
      const cond = bare(core[0]!.expression);
      if (thenStmts.length === 1 && ts.isReturnStatement(thenStmts[0]!) && !thenStmts[0]!.expression &&
        ts.isBinaryExpression(cond) && cond.operatorToken.kind === K.AmpersandAmpersandToken) {
        const ok = (isConstTest(cond.left, (x) => isDeclRef(x, param), shape.def) === "eq" && isUndefTest(cond.right, (x) => isTargetProp(x, isThis, shape.f1)) === "eq") ||
          (isConstTest(cond.right, (x) => isDeclRef(x, param), shape.def) === "eq" && isUndefTest(cond.left, (x) => isTargetProp(x, isThis, shape.f1)) === "eq");
        if (ok) core = core.slice(1);
      }
    } else if (core.length === 1 && ts.isIfStatement(core[0]!) && !core[0]!.elseStatement) {
      const cond = bare(core[0]!.expression);
      if (ts.isBinaryExpression(cond) && cond.operatorToken.kind === K.BarBarToken) {
        const ok = (isConstTest(cond.left, (x) => isDeclRef(x, param), shape.def) === "ne" && isUndefTest(cond.right, (x) => isTargetProp(x, isThis, shape.f1)) === "ne") ||
          (isConstTest(cond.right, (x) => isDeclRef(x, param), shape.def) === "ne" && isUndefTest(cond.left, (x) => isTargetProp(x, isThis, shape.f1)) === "ne");
        if (ok) core = unwrapStmts(core[0]!.thenStatement);
      }
    }
    // Inline Pattern A: `if (this.f1 === undefined) this.f1 = new H(); this.f1.f2 = v;`
    if (core.length === 2 && ts.isIfStatement(core[0]!) && !core[0]!.elseStatement) {
      const ts1 = unwrapStmts(core[0]!.thenStatement);
      if (ts1.length === 1 &&
        isUndefTest(core[0]!.expression, (x) => isTargetProp(x, isThis, shape.f1)) === "eq" &&
        isAssignTo(ts1[0]!, (l) => isTargetProp(l, isThis, shape.f1), isPlainNew) &&
        isAssignTo(core[1]!, (l) => { const p = safeProp(l); return p !== undefined && p.name === shape.f2 && isTargetProp(p.obj, isThis, shape.f1); }, (r) => isDeclRef(r, param))) return {};
    }
    // Single-statement patterns: `(this.f1 ??= new H()).f2 = v;` or `helper(this).f2 = v;` or `this.helper().f2 = v;`
    if (core.length === 1 && ts.isExpressionStatement(core[0]!)) {
      const b = bare(core[0]!.expression);
      if (ts.isBinaryExpression(b) && b.operatorToken.kind === K.EqualsToken && isDeclRef(b.right, param)) {
        const lp = safeProp(b.left);
        if (lp && lp.name === shape.f2) {
          const obj = bare(lp.obj);
          if (ts.isBinaryExpression(obj) && obj.operatorToken.kind === K.QuestionQuestionEqualsToken &&
            isTargetProp(obj.left, isThis, shape.f1) && isPlainNew(obj.right)) return {};
          if (ts.isCallExpression(obj) && !ts.isOptionalChain(obj)) {
            // Standalone function helper: `extra(this).f2 = v;`
            const fn = this.calledByName(obj, 1);
            if (fn?.body && obj.arguments.length === 1 && isThis(obj.arguments[0]!) && this.isStrictScope(fn)) {
              const hp = fn.parameters[0];
              if (hp && ts.isIdentifier(hp.name) && !hp.initializer && !hp.dotDotDotToken && !this.assigned.get(hp)?.length &&
                matchLazyHolderBody(fn.body, (x) => isDeclRef(x, hp), shape.f1)) return {};
            }
            // Private/unoverridden method helper: `this.rareOrNew().f2 = v;`
            if (obj.arguments.length === 0) {
              const mp = safeProp(obj.expression);
              if (mp && isThis(mp.obj)) {
                const ms = this.membersOf(cls).get(mp.name);
                if (ms && ms.length === 1 && ts.isMethodDeclaration(ms[0]!) && ms[0]!.body && !this.hasAccessor(cls, mp.name) &&
                  matchLazyHolderBody(ms[0]!.body, isThis, shape.f1)) return { helperMethod: mp.name };
              }
            }
          }
        }
      }
    }
    return undefined;
  }
  /** What stands at `q` and code from outside may have got hold of. (By `has` any function would have the name, and any class: there it is
   *  read, for a class has what those above it have.) */
  private goneOut(q: number, to: number, e: ts.Node): number {
    const [rest, named, code] = [this.temp(e), this.temp(e), this.temp(e)];
    this.emit(["assume", rest, q, ["typeof", "function"], false], e);
    this.emit(["assume", named, rest, ["has", GONE], true], e);
    this.emit(["assume", code, q, ["typeof", "function"], true], e);
    for (const x of [named, code]) {
      const [put, given, some] = [this.temp(e), this.temp(e), this.temp(e)];
      this.write(["get", put, x, GONE], e);
      this.emit(["assume", given, put, ["made", "outside"], true], e);
      this.emit(["assume", some, given, ["made", "typed"], false], e);
      this.emit(["assume", to, x, ["there", some], true], e);
    }
    return to;
  }
  /** Those of what stands at the place whose property may be another each time that it is read: what comes from outside, the
   *  instances of a class that has an accessor of the name, and an array of numbers, which another thread may share. When
   *  `allowPureGetter` is true (paired with `getterDeps` in `againAt`), pure class getters are excluded and instead guarded
   *  for intermediate receiver hops, backing-field accessors, and helper method shadowing. */
  private unsteady(o: number, name: string, e: ts.Node, allowPureGetter = false, fromStore = false): number[] {
    const part = (test: Test, of = other): number => { const q = this.temp(e); this.emit(["assume", q, of, test, true], e); return q; };
    // (what whoever calls the module hands over stays as it is while nobody stores there and no code of theirs is called: so it is promised)
    let other = o;
    if (this.libraryMode) this.emit(["assume", other = this.temp(e), o, ["made", "typed"], false], e);
    const out = [part(["made", "outside"]), ...(this.strangers ? [this.goneOut(other, this.temp(e), e)] : []), ...(isIndexed(name) || isBy(name) ? [part(["made", "numbers"])] : []), ...(this.follows ? [part(["born", ASKS])] : [])];
    const by = this.variablesBy.get(name), there = (q: number): void => { const t = this.temp(e); this.emit(["assume", t, o, ["there", q], true], e); out.push(t); };
    // (a method of the program's own gives what it likes each time)
    if (isEntry(name)) { there(this.noMap(o, ["get"], e)); return out; }
    if (by) {
      const k = this.read(this.variable(by.s), e);
      // (an object may say another name each time)
      there(part(["has", "toString"], k));
      // (any of the accessors that classes have may be meant)
      if (this.accessors.size) for (const get of fromStore ? [true, false] : [true]) {
        const all = [...new Set([...this.classAccessors.values()].flat())].flatMap((c) => this.copiesOf(this.classOf.get(c)!)), own = this.temp(e);
        if (all.length) out.push(part(["inst", this.placeOfAny(all, e)], o));
        this.besideAll(() => this.emit(["accessor", own, o, null, get], e));
        there(own);
      }
      // (what is stored as the length of an array becomes a number)
      if (fromStore) {
        const text = this.temp(e), list = this.temp(e);
        this.emit(["assume", text, k, ["typeof", "number"], false], e);
        this.emit(["assume", list, part(["arr"], o), ["there", text], true], e);
        out.push(list);
      }
      return out;
    }
    const classes = this.classAccessors.get(name);
    if (!classes) return out;
    if (!allowPureGetter) {
      out.push(this.runsAccessor(o, name, classes.flatMap((c) => this.copiesOf(this.classOf.get(c)!)), true, e));
      return out;
    }
    const info = this.accessorPurity(name);
    const bad = fromStore ? info.nonRoundTrip : info.impure;
    if (bad.length) out.push(this.runsAccessor(o, name, bad, true, e));
    for (const pg of info.pure) {
      if (fromStore && !pg.roundTrip) continue;
      const inst = this.runsAccessor(o, name, pg.ids, true, e);
      const hopCache = new Map<string, number>([["", inst]]);
      const getHop = (chain: readonly string[]): number => {
        const ck = chain.join("\0");
        let h = hopCache.get(ck);
        if (h === undefined) {
          const prev = getHop(chain.slice(0, -1));
          h = this.temp(e);
          this.emit(["get", h, prev, chain.at(-1)!], e);
          hopCache.set(ck, h);
        }
        return h;
      };
      const fallbacks: number[] = [];
      const checkedChains = new Set<string>();
      for (const { chain, prop } of pg.reads) {
        const tmp = getHop(chain);
        if (chain.length > 0) {
          const ck = chain.join("\0");
          if (!checkedChains.has(ck)) {
            checkedChains.add(ck);
            const uOut = this.temp(e);
            this.emit(["assume", uOut, tmp, ["made", "outside"], true], e);
            if (this.follows) this.emit(["assume", uOut, tmp, ["born", ASKS], true], e);
            fallbacks.push(uOut);
            if (this.strangers) {
              fallbacks.push(this.goneOut(tmp, this.temp(e), e));
            }
          }
        }
        const propAcc = this.classAccessors.get(prop);
        if (propAcc) {
          const accIds = [...new Set(propAcc)].flatMap((c) => this.copiesOf(this.classOf.get(c)!));
          fallbacks.push(this.runsAccessor(tmp, prop, accIds, true, e));
          if (fromStore) fallbacks.push(this.runsAccessor(tmp, prop, accIds, false, e));
        }
      }
      if (fromStore && pg.helperMethod !== undefined) {
        const ownH = this.temp(e);
        this.emit(["own", ownH, inst, pg.helperMethod], e);
        fallbacks.push(ownH);
      }
      if (fallbacks.length) {
        const trig = this.temp(e);
        for (const fb of fallbacks) this.emit(["assume", trig, inst, ["there", fb], true], e);
        out.push(trig);
      }
    }
    return out;
  }
  /** Of what stands at the place, what runs a getter, or a setter, that one of the classes has under the name: the instances
   *  of those. A class's prototype has it too, and runs it for itself: where one is among them, all that stands there. */
  private runsAccessor(o: number, name: string, classes: readonly number[], get: boolean, e: ts.Node): number {
    const q = this.temp(e), own = this.temp(e);
    this.emit(["assume", q, o, ["inst", this.placeOfAny(classes, e)], true], e);
    this.besideAll(() => this.emit(["accessor", own, o, name, get], e));
    this.emit(["assume", q, o, ["there", own], true], e);
    return q;
  }
  /** Reads a property of which a test has said something, and as it is where that may be another since. */
  private emitNarrowed({ q, by }: { q: number; by: Refined }, d: number, o: number, name: string, e: ts.Expression, raw: (to: number, of: number) => Instr): void {
    this.emit(["copy", d, by.copy], e);
    // (a getter that gives the same again is called again all the same)
    if (this.accessorPurity(name).pureIds.length) this.emit(raw(this.temp(e), o), e);
    for (const of of this.unsteady(o, name, e, true, by.fromStore === true)) this.emit(raw(d, of), e);
    this.againAt(q, e, by, d, (to) => raw(to, o), o, true);
  }
  /** What a test or flow-sensitive assignment has let through of the property that the expression reads, where it is still that:
   *  undefined where nothing is known. */
  private narrowed(e: ts.Expression): { q: number; by: Refined } | undefined {
    const of = this.partOf(e), b = of && this.refinable(of.object), q = b === undefined ? undefined : this.paths.get(this.pathKey(b, of!.name));
    return q === undefined ? undefined : this.narrowedAt(q, e);
  }
  private narrowedAt(q: number, e: ts.Expression): { q: number; by: Refined } | undefined {
    if (this.flow && this.isFlowProp(q)) {
      const fe = this.flow.get(q);
      return fe && { q, by: this.flowToRefined(q, fe, e) };
    }
    const by = this.refinedAt(q, e);
    return by && { q, by };
  }
  /** The function declaration that `e` calls by its name, with so many arguments, where nothing else can have been called. */
  private calledByName(e: ts.Expression, many: number): ts.FunctionDeclaration | undefined {
    if (!ts.isCallExpression(e) || ts.isOptionalChain(e) || e.arguments.length !== many) return undefined;
    const callee = inParens(e.expression);
    if (!ts.isIdentifier(callee)) return undefined;
    const s = this.symbol(callee), d = s && key(s);
    if (!s || !d || !ts.isFunctionDeclaration(d) || !d.body || s.declarations?.length !== 1 || !this.inProgram(s)) return undefined;
    return modified(d, K.AsyncKeyword) || d.asteriskToken || this.assigned.get(d)?.length || this.namedOtherwise(callee, s) ? undefined : d;
  }
  /** What the call is given, if that is what it gives back wherever it does not throw, and it runs nothing that changes anything
   *  (as the tests that write.ts adds). */
  private givenBack(e: ts.Expression): ts.Expression | undefined {
    // (what is asked with `instanceof` may answer by code of its own)
    if (this.proxies || this.symbols.has(HAS_INSTANCE)) return undefined;
    const d = this.calledByName(e, 1), x = d && (e as ts.CallExpression).arguments[0]!;
    return x && !ts.isSpreadElement(x) && gives(d!) ? x : undefined;
  }
  /** Does calling `e` directly invoke a non-returning Node function (`process.exit`, `process.abort`, `process.reallyExit`)? */
  private isExitsCall(e: ts.Expression): boolean {
    e = bare(e);
    if (!ts.isCallExpression(e) || ts.isOptionalChain(e)) return false;
    const lib = this.libraryPath(e.expression);
    return lib !== undefined && NEVER_RETURNS.has(lib);
  }
  private ways(s: ts.Statement, before = true, look: Look = (_, b) => b): Ways { return ways(s, before, look, [], (e) => this.isExitsCall(e)); }
  private waysOfAll(ss: readonly ts.Statement[], before = true, look: Look = (_, b) => b): Ways { return waysOfAll(ss, before, look, (e) => this.isExitsCall(e)); }
  private leaves(s: ts.Statement): boolean { return leaves(s, (e) => this.isExitsCall(e)); }
  /** Does calling `e` syntactically never return (a non-returning Node call, or a zero-arg call to a non-async, non-generator function declaration with no `return` and non-falling body)? */
  private neverReturns(e: ts.Expression): boolean {
    e = bare(e);
    if (this.isExitsCall(e)) return true;
    const d = this.calledByName(e, 0);
    if (!d) return false;
    let res = this.neverReturnsCache.get(d);
    if (res === undefined) {
      res = this.leaves(d.body!) && !returns(d.body!);
      this.neverReturnsCache.set(d, res);
    }
    return res;
  }
  /** Strips parentheses, assertions, a test that gives back what it is given, and `?? fail()` where `fail()` never returns: if the expression evaluates to a value, it is the inner expression's value. */
  private nonNullUnwrap(e: ts.Expression): ts.Expression {
    while (true) {
      e = bare(e);
      if (ts.isBinaryExpression(e) && e.operatorToken.kind === K.QuestionQuestionToken && this.neverReturns(e.right)) { e = e.left; continue; }
      const x = this.givenBack(e);
      if (x) { e = x; continue; }
      return e;
    }
  }
  /** Does it with the expression; for a parameter of a function whose test is asked here with what that has been given, as it
   *  is meant where that is written. */
  private meant<T>(e: ts.Expression, f: (e: ts.Expression) => T): T {
    e = this.nonNullUnwrap(e);
    const { asking } = this, s = asking && ts.isIdentifier(e) ? this.symbol(e) : undefined, d = s && key(s), as = d && asking!.given.get(d);
    if (as === undefined || typeof as === "number") return f(e);
    this.asking = as.where;
    try { return this.meant(as.e, f); } finally { this.asking = asking; }
  }
  /** The variable and the name of its property whose value the expression is: `x.k`, or a `const` that has been given that, of
   *  an x that is still the same. (Whenever it was read, it is something that the x has had there, and more is not asked of a
   *  tag.) `maybe`: there may be no x (`x?.k`). `given`: x has only got its value there (`(x = v).k`). */
  private propertyOf(e: ts.Expression, deep = 0): { q: number; k: string; maybe: boolean; given?: ts.Node } | undefined {
    return this.meant(e, (e) => {
      const of = (x: ts.Expression, k: string, maybe: boolean): { q: number; k: string; maybe: boolean; given?: ts.Node } | undefined => {
        const q = this.refinable(x), to = q === undefined ? this.justGot(x) : undefined;
        return q !== undefined ? { q, k, maybe } : to && { ...to, k, maybe };
      };
      if (ts.isPropertyAccessExpression(e)) return ts.isIdentifier(e.name) ? of(e.expression, e.name.text, ts.isOptionalChain(e)) : undefined;
      if (ts.isElementAccessExpression(e)) { const at = e.argumentExpression, k = ts.isNumericLiteral(at) ? this.nameBetween(at) : ts.isStringLiteralLike(at) ? at.text : undefined; return k === undefined ? undefined : of(e.expression, k, ts.isOptionalChain(e)); }
      const s = ts.isIdentifier(e) && deep < 4 ? this.symbol(e) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
      if (!d || !(ts.isVariableDeclaration(d) || ts.isBindingElement(d)) || !(ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const)) return undefined;
      const part = ts.isBindingElement(d) ? d : undefined, whole = part ? part.parent.parent : d, by = ts.isVariableDeclaration(whole) ? whole.initializer : undefined;
      if (!by) return undefined;
      const here = (n: ts.Node): ts.Node | undefined => ts.findAncestor(n.parent, (p) => (isFunction(p) && !ts.isArrowFunction(p)) || ts.isClassElement(p) || ts.isSourceFile(p));
      const name = part && (part.propertyName ?? part.name);
      const is = !part ? this.propertyOf(by, deep + 1) : ts.isObjectBindingPattern(part.parent) && !part.initializer && !part.dotDotDotToken && name && ts.isIdentifier(name) ? of(by, name.text, false) : undefined;
      // (a property of a variable may have changed since. What a function asks of what it is given it asks in the midst of the test)
      // (and the `this` there has to be the one here)
      return is && !this.pathOf.has(is.q) && (is.q !== this.self || here(d) === here(e)) && (this.asking || (!this.isKept(is.q) && this.steady(is.q, whole, e))) ? is : undefined;
    });
  }
  /** Is the variable at `e` what it was where `d` gave a name to one of its properties? Not if it is assigned between the two, or
   *  behind `e` where a loop goes on without coming by `d`. What stands in front of `d` runs before it, however often they do.
   *  (What another function assigns, `holds` asks.) */
  private steady(q: number, d: ts.Node, e: ts.Node): boolean {
    // (what stands behind may run first: a case's expression before the bodies, the right side of a pattern before its parts)
    const first = (a: ts.Node): boolean => { for (let p: ts.Node | undefined = e.parent; p; p = p.parent) if (inside(a, p) && !ts.isIterationStatement(p, false) && this.before(a, p, e)) return true; return false; };
    return this.allAssignments(q).every((a) => a.end <= d.pos || (a.pos >= e.end && !first(a) && !ts.findAncestor(a, (p) => ts.isIterationStatement(p, false) && inside(e, p) && !inside(d, p.statement))));
  }
  /** The number or text that the expression is, where that is written out: by itself, as an enum's member, or by a `const`. */
  private constantOf(e: ts.Expression, deep = 0): number | string | undefined {
    return this.meant(e, (e) => {
      if (ts.isStringLiteralLike(e)) return e.text;
      if (ts.isNumericLiteral(e)) return Number(e.text);
      if (ts.isPrefixUnaryExpression(e)) { const v = this.constantOf(e.operand, deep); return typeof v !== "number" ? undefined : e.operator === K.MinusToken ? -v : e.operator === K.TildeToken ? ~v : undefined; }
      if (ts.isBinaryExpression(e)) {
        const l = this.constantOf(e.left, deep), r = this.constantOf(e.right, deep);
        if (typeof l !== "number" || typeof r !== "number") return undefined;
        switch (e.operatorToken.kind) { case K.BarToken: return l | r; case K.AmpersandToken: return l & r; case K.LessThanLessThanToken: return l << r; case K.PlusToken: return l + r; case K.MinusToken: return l - r; default: return undefined; }
      }
      if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && !ts.isOptionalChain(e)) { const of = this.symbol(e.expression); return of && of.flags & ts.SymbolFlags.Enum && !this.namedOtherwise(e.expression, of) ? this.enumValues(of)?.get(e.name.text) : undefined; }
      const s = ts.isIdentifier(e) && deep < 8 ? this.symbol(e) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
      return d && ts.isVariableDeclaration(d) && ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const && d.initializer ? this.constantOf(d.initializer, deep + 1) : undefined;
    });
  }
  /** What it says of the variables in `c`, whose value has been lowered, that it came out as `truth`. */
  private facts(c: ts.Expression, truth: boolean): Facts {
    c = this.nonNullUnwrap(c);
    // (each side of a condition is asked for both answers, and so is each side of that: what is known is kept)
    if (this.asking) return this.factsOf(c, truth);
    let known = this.saidOfConditions.get(c);
    if (!known) this.saidOfConditions.set(c, known = new Map());
    let facts = known.get(truth);
    if (!facts) known.set(truth, facts = this.factsOf(c, truth));
    return facts;
  }
  private factsOf(c: ts.Expression, truth: boolean): Facts {
    const one = (e: ts.Expression, test: Test, t: boolean): Facts => {
      const out: Facts = new Map();
      const missing = test[0] === "typeof" ? (test[1] === "undefined") === t : !t, q = this.refinable(e), from = this.asking?.at ?? e.end;
      if (q !== undefined) out.set(q, [[{ test, truth: t, from }]]);
      const to = this.justGot(e);
      if (to) out.set(to.q, [[{ test, truth: t, from, given: to.given }]]);
      const is = this.propertyOf(e);
      if (is && is.k !== "__proto__" && this.libraryPath(e) === undefined) {
        const pt = ofPart(test);
        const undefPasses = pt ? (pt[0] === "truthy" ? !t : pt[0] === "typeof" ? (pt[1] === "undefined") === t : !t) : true;
        if (pt && (!is.maybe || !undefPasses)) this.andAbove(out.set(is.q, [[{ test: ["prop", is.k, pt], truth: t, from: this.readAt(e), ...inTest(is) }]]), is.q, e);
      }
      this.besides(e, out, (k) => { const pt = ofPart(test); return pt && [[{ test: ["prop", k, pt], truth: t }]]; });
      return missing ? out : this.linksOf(e, out);
    };
    if (ts.isPrefixUnaryExpression(c) && c.operator === K.ExclamationToken) return this.facts(c.operand, !truth);
    const called = ts.isCallExpression(c) && c.arguments.length === 1 ? bare(c.expression) : undefined;
    if (called && this.libraryPath(called) === "Array.isArray") { const it = (c as ts.CallExpression).arguments[0]!; return one(it, saysNothing(this.checker, this.typeOf(it)) ? LIST : ARRAY, truth); }
    const views = called && (c as ts.CallExpression), asks = called && this.libraryPath(called);
    if (views && asks === "Buffer.isBuffer") return this.isNumbers(views.arguments[0]!, "Buffer", this.standIn("Buffer"), this.saidThere(views), c, truth, one);
    if (views && asks === "ArrayBuffer.isView") return this.isView(views, truth, one);
    // (`k in x`, where a trap answers, is below)
    const by = truth && !this.askedIn.has(c) ? this.askedFor(c) : undefined;
    if (by) {
      // (a method of the name may say what it likes, and so may a proxy)
      const k = by.own && (by.method || this.proxies) ? undefined : this.named(by.k) ?? this.constantOf(by.k), there = this.isThere(by, c), has = typeof k !== "string" ? new Map() : one(by.of, ["has", k], true);
      return there ? both(has, there) : has;
    }
    const entry = truth && ts.isCallExpression(c) ? this.entryOf(c, HAS, "has") : undefined;
    if (entry) { const has = this.isIn(entry.object, entry.name, c, "has"); if (has) return has; }
    if (ts.isCallExpression(c)) { const out = this.told(c, truth) ?? new Map(); return truth ? this.linksOf(c, out) : out; }
    if (ts.isConditionalExpression(c)) return either(both(this.facts(c.condition, true), this.facts(c.whenTrue, truth)), both(this.facts(c.condition, false), this.facts(c.whenFalse, truth)));
    if (ts.isIdentifier(c)) return both(one(c, ["truthy"], truth), this.saidBy(c, truth));
    if (!ts.isBinaryExpression(c) || stores(c.operatorToken.kind)) return one(c, ["truthy"], truth);
    const op = c.operatorToken.kind;
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) {
      // (what stands on the right is asked only where the left has come out so)
      const and = op === K.AmpersandAmpersandToken, l = this.facts(c.left, truth), r = this.facts(c.right, truth);
      return and === truth ? both(l, r) : either(l, both(this.facts(c.left, !truth), r));
    }
    const number = this.number(c, truth);
    if (number) return number;
    // (one with a `[Symbol.hasInstance]` says of anything what it likes)
    if (op === K.InstanceOfKeyword) {
      if (this.symbols.has(HAS_INSTANCE)) return new Map();
      const lib = this.libraryPath(bare(c.right)) ?? "", numbers = isNumbers(lib), e = numbers || THEIRS_ALONE.has(lib) && !(UNREAD.has(lib) && this.belowUnread.size) ? this.standIn(lib) : this.classAt(c.right);
      const by = ts.isIdentifier(bare(c.right)) ? this.symbol(bare(c.right) as ts.Identifier) : undefined, d = by && this.inProgram(by) ? key(by) : undefined;
      if (e !== undefined && d && ts.isClassLike(d) && !this.assigned.get(d)?.length) this.classOfPlace.set(e, d);
      if (lib === "Array" || lib === "Function" || lib === "Object") return this.isPlain(c, lib, truth, (t, as) => one(c.left, t, as));
      if (e === undefined) return new Map();
      const theirs = truth && lib ? this.instancesBy(c.right) : undefined;
      if (numbers) return this.isNumbers(c.left, lib, e, theirs, c, truth, one);
      return one(c.left, theirs && !(this.marked && this.isRemade(theirs)) ? this.oneOfTheirs(e, [lib], saysNothing(this.checker, this.typeOf(c.left)) ? theirs : undefined) : ["inst", e], truth);
    }
    // (`k in o`: for each of the names that a trap is most often told whether something there has it. Of any other nobody knows)
    const names = op === K.InKeyword ? this.askedIn.get(c) : undefined, asked = names && this.choice(c.left);
    if (names && asked !== undefined) {
      const out: Path[] = names.map(({ text, has, lacks }) => [{ test: ["same", text], truth: true }, { test: ["there", truth ? has : lacks], truth: true }]);
      return new Map([[asked, [...out, names.map(({ text }) => ({ test: ["same", text], truth: false }))]]]);
    }
    if (op === K.InKeyword) { const k = ts.isPrivateIdentifier(c.left) ? this.nameOf(c.left) : this.constantOf(c.left); return typeof k !== "string" ? new Map() : one(c.right, ["has", k], truth); }
    const same = op === K.EqualsEqualsEqualsToken || op === K.EqualsEqualsToken, strictly = op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken;
    if (same || op === K.ExclamationEqualsEqualsToken || op === K.ExclamationEqualsToken) {
      const l = bare(c.left), r = bare(c.right), [of, type] = ts.isTypeOfExpression(l) ? [l, r] : [r, l];
      if (ts.isTypeOfExpression(of) && ts.isStringLiteralLike(type)) return one(of.expression, ["typeof", type.text], same === truth);
      const none = [l, r].find((e) => e.kind === K.NullKeyword || this.isUndefined(e));
      if (none) {
        const target = none === l ? r : l, want = same === truth;
        if (strictly) {
          if (none.kind === K.NullKeyword) {
            const nullQ = this.nullVal(none), out = one(target, ["same", nullQ], want);
            const is = this.propertyOf(target);
            if (is && is.k !== "__proto__" && this.libraryPath(target) === undefined && (!is.maybe || want)) {
              out.set(is.q, [[{ test: ["tag", is.k, nullQ], truth: want, from: this.readAt(target), ...inTest(is) }]]);
            }
            return out;
          }
          return one(target, ["typeof", "undefined"], want);
        }
        return this.nullish(target, want);
      }
    }
    if (strictly) { const l = this.tag(c.left, c.right, same === truth); return l.size > 0 ? l : this.tag(c.right, c.left, same === truth); }
    return new Map();
  }
  /** What the conditions said that constants keep the answers of: `const is = typeof x === "string"`. (That it came out false, and true.) */
  private readonly saidByConstants = new Map<ts.Node, { init: ts.Expression; fn: number; of: readonly [Facts, Facts] }>();
  /** The constants that something is asked by. */
  private get asksBy(): ReadonlySet<ts.Node> {
    if (this.asksByAt) return this.asksByAt;
    const all = this.asksByAt = new Set<ts.Node>(), walk = (n: ts.Node): void => {
      if (ts.isIdentifier(n) && isCondition(n)) { const s = this.symbol(n), d = s && key(s); if (d) all.add(d); }
      ts.forEachChild(n, walk);
    };
    walk(this.file);
    return all;
  }
  private asksByAt: Set<ts.Node> | undefined;
  /** The declaration of a constant has been written. */
  private keepsAnswer(d: ts.VariableDeclaration): void {
    const init = d.initializer && this.nonNullUnwrap(d.initializer);
    if (!init || this.asking || !ts.isIdentifier(d.name) || (ts.getCombinedNodeFlags(d) & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const || !this.asksBy.has(d)) return;
    if (ts.isIdentifier(init) || ts.isPrefixUnaryExpression(init) || ts.isBinaryExpression(init) || ts.isCallExpression(init) || ts.isConditionalExpression(init)) this.saidByConstants.set(d, { init, fn: this.fn, of: [this.facts(init, false), this.facts(init, true)] });
  }
  /** What the constant says that keeps the answer of a condition: of what is never assigned, for that is still the same. In another function only
   *  what is so of a value for good. */
  private saidBy(c: ts.Identifier, truth: boolean): Facts {
    const s = this.asking ? undefined : this.symbol(c), d = s && key(s), said = d && this.saidByConstants.get(d), out: Facts = new Map();
    for (const [q, paths] of said?.of[truth ? 1 : 0] ?? []) {
      const p = this.pathOf.get(q), base = p?.base ?? q;
      // (what is assigned no more in the function here may have been since the constant got its value)
      if (this.assignments(base).length || this.allAssignments(base).some((a) => a.end > d!.pos)) continue;
      out.set(q, paths.map((path) => path.flatMap((t) => (p ? [{ ...t, through: t.through ?? said!.init }] : said!.fn === this.fn || this.lasts(t.test) ? [t] : []))));
    }
    return out;
  }
  /** Is what the test says of a value so for good? (Of an object it says which ones it may be, by all that they ever have. Whose instance one is
   *  may change.) */
  private lasts(t: Test): boolean { return t[0] !== "inst" || !this.relinks; }
  /** What is asked for a property by its name: `Object.hasOwn(x, k)`, `x.hasOwnProperty(k)`, `k in x`. */
  private askedFor(c: ts.Expression): { of: ts.Expression; k: ts.Expression; own: boolean; method?: boolean } | undefined {
    if (ts.isBinaryExpression(c)) return c.operatorToken.kind === K.InKeyword && !ts.isPrivateIdentifier(c.left) ? { of: c.right, k: c.left, own: false } : undefined;
    if (!ts.isCallExpression(c) || ts.isOptionalChain(c) || c.arguments.some(ts.isSpreadElement)) return undefined;
    const [a, b] = c.arguments, f = bare(c.expression), path = this.libraryPath(f);
    if (path === "Object.hasOwn" || path === "Object.prototype.hasOwnProperty.call") return a && b && { of: a, k: b, own: true };
    return a && path === undefined && ts.isPropertyAccessExpression(f) && f.name.text === "hasOwnProperty" ? { of: f.expression, k: a, own: true, method: true } : undefined;
  }
  /** That the property is there. What `x[k]` gives is then something that the x has itself, or one of the things above it, and undefined only
   *  where that stands there. Asked of what a literal has made: of anything else it is what it gives. */
  private isThere({ of, k, own, method }: { of: ts.Expression; k: ts.Expression; own: boolean; method?: boolean }, c: ts.Expression): Facts | undefined {
    const name = !this.relinks && !this.proxies && !this.everywhere.size ? this.nameBetween(k) : undefined, b = this.isFollowed(name) ? this.refinable(of) : undefined, q = b === undefined ? undefined : this.partAt(b, name!, c);
    if (q === undefined) return undefined;
    const x = this.asking ? b! : this.standsNow(b!, c), there = this.temp(c), test = (q: number, t: Test, truth: boolean): number => { const to = this.temp(c); this.emit(["assume", to, q, t, truth], c); return to; };
    const plain = test(x, ["made", "literal"], true), all = this.got(plain, name!, c);
    let other = test(x, ["made", "literal"], false);
    this.emit(isBy(name!) ? ["values", there, plain] : ["own", there, plain, name!], c);
    // (what whoever calls the module hands over has what a copy of it would have)
    if (own && this.libraryMode && isBy(name!)) {
      const copy = this.temp(c), typed = test(other, ["made", "typed"], true);
      this.emit(["obj", copy], c);
      this.emit(["assign", copy, typed, []], c);
      this.emit(["values", there, copy], c);
      other = test(other, ["made", "typed"], false);
      if (method) { const by = this.temp(c); this.emit(["get", by, typed, "hasOwnProperty"], c); this.emit(["assume", other, typed, ["there", test(by, ["typeof", "function"], true)], true], c); }
    }
    // (`"a" in x`: it is one of those that may have it)
    if (!own && !isBy(name!)) other = test(other, ["has", name!], true);
    this.emit(["copy", there, this.got(other, name!, c)], c);
    if (!own) this.emit(["assume", there, all, ["typeof", "undefined"], false], c);
    // (a function that it has under that name itself says what it likes. An accessor of a literal's own is followed by no name)
    if (method) { const by = this.temp(c); this.emit(["own", by, plain, "hasOwnProperty"], c); this.emit(["assume", there, all, ["there", test(by, ["typeof", "function"], true)], true], c); }
    const from = this.asking?.at ?? c.end, same = { test: ["same", there] as Test, truth: true, from };
    // (what it has itself is a function only where it keeps one: so what every object has is told from what a caller may have put there)
    if (own && isBy(name!)) return new Map([[q, [[same, { test: ["made", "function"], truth: false, from }], [same, { test: ["there", test(there, ["made", "function"], true)], truth: true, from }]]]]);
    return new Map([[q, [[same]]]]);
  }
  /** That the map has something for the key: `m.has(k)` has said so, or `m.set(k, v)` has put it there. What `m.get(k)` gives is then one of the
   *  values that it keeps, unless it is none of the library's or has another method under one of the names. */
  private isIn(m: ts.Expression, name: string, c: ts.Node, by: string, unless?: number): Facts | undefined {
    if (["get", by].some((k) => this.everywhere.has(k) || this.accessors.has(k))) return undefined;
    const b = this.refinable(m), q = b === undefined ? undefined : this.partAt(b, name, c as ts.Expression);
    if (q === undefined) return undefined;
    const x = this.asking ? b! : this.standsNow(b!, c), all = this.got(x, name, c), there = this.temp(c), other = this.noMap(x, ["get", by], c);
    for (const k of ["Map", "WeakMap"]) {
      const its = this.temp(c);
      this.emit(["assume", its, x, ["inst", this.out(c).classOf(k)], true], c);
      this.emit(["own", there, its, VALUES], c);
      // (what one that a caller hands over keeps is what its type says)
      if (this.libraryMode) { const typed = this.temp(c); this.emit(["assume", typed, its, ["made", "typed"], true], c); this.emit(["get", there, typed, VALUES], c); }
    }
    if (unless !== undefined) this.emit(["copy", other, unless], c);
    this.emit(["assume", there, all, ["there", other], true], c);
    return new Map([[q, [[{ test: ["same", there], truth: true, from: this.asking?.at ?? c.end }]]]]);
  }
  /** Something, where what stands there may be no map of the library's, or have something else under one of the names. */
  private noMap(x: number, names: readonly string[], c: ts.Node): number {
    const other = this.temp(c), test = (q: number, t: Test, truth: boolean, to = this.temp(c)): number => { this.emit(["assume", to, q, t, truth], c); return to; };
    let left = x;
    for (const k of ["Map", "WeakMap"]) left = test(left, ["inst", this.out(c).classOf(k)], false);
    this.emit(["copy", other, left], c);
    // (one of the library's methods may stand under another's name on a prototype of the program's)
    this.emit(["assume", other, x, ["there", this.linksChange()], true], c);
    for (const k of names) {
      const f = this.temp(c);
      this.emit(["own", other, x, k], c);
      this.emit(["get", f, x, k], c);
      test(test(f, ["made", "library"], false), ["made", "typed"], false, other);
    }
    return other;
  }
  /** The keys that a loop goes through are there at the beginning of their round: `for (const k of m.keys())`, `for (const [k, v] of m)`. (What is gone
   *  through is the map that stood there when the loop began. Where another one may do since, nothing is known.) */
  private goneThrough(f: ts.ForOfStatement, l: ts.VariableDeclarationList, x: number): Facts | undefined {
    const by = bare(f.expression), m = ts.isCallExpression(by) && !by.arguments.length && !ts.isOptionalChain(by) ? bare(by.expression) : undefined, method = m && ts.isPropertyAccessExpression(m) ? m.name.text : undefined;
    const of = m === undefined ? by : method === "keys" || method === "entries" ? (m as ts.PropertyAccessExpression).expression : undefined, n = l.declarations[0]!.name;
    const first = method === "keys" ? n : ts.isArrayBindingPattern(n) ? n.elements[0] : undefined, k = first && (ts.isIdentifier(first) ? first : ts.isBindingElement(first) && !first.initializer && !first.dotDotDotToken ? first.name : undefined);
    if (!of || !k || !ts.isIdentifier(k) || !this.isMap(of)) return undefined;
    const name = this.keyIn(k), b = this.refinable(of), up = b === undefined ? undefined : this.pathOf.get(b);
    if (name === undefined || b === undefined || this.assignments(up?.base ?? b).some((a) => inside(a, f) || owner(a) !== this.flowRoot)) return undefined;
    const since = { from: by.end, tests: [by] }, other = up && this.temp(l);
    if (up) this.againAt(b, l, { place: b, copy: x, until: Infinity, region: [this.flowRoot!], chosen: false, tells: false, flow: true, slices: [since], ...since }, other!, (to) => ["copy", to, x], this.standsNow(this.partOfPlace.get(b)![0], l));
    return this.isIn(of, HAS + name, l, method ?? ITERATOR, other);
  }
  /** What `m.get(k)` has given, `d`, where something is known of what the map has for the key. */
  private heldThere(c: ts.CallExpression, d: number): number {
    const held = this.entryOf(c, HELD), b = held && this.refinable(held.object);
    if (b === undefined) return d;
    for (const name of [HAS + held!.name.slice(HELD.length), held!.name]) {
      const q = this.paths.get(this.pathKey(b, name)), known = q === undefined ? undefined : this.narrowedAt(q, c);
      if (!known) continue;
      const to = this.temp(c), raw = d;
      this.emitNarrowed(known, to, this.standsNow(b, c), name, c, (to, of) => ["assume", to, raw, ["there", of], true]);
      d = to;
    }
    return d;
  }
  /** The end of what is read before the property is: where the object of one stands. */
  private readAt(e: ts.Expression): number { return this.asking?.at ?? (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) ? e.expression.end : e.end); }
  /** That the expression is undefined or null, or that it is neither. */
  private nullish(e: ts.Expression, truth: boolean): Facts {
    const out: Facts = new Map(), q = this.refinable(e), at = this.readAt(e), nullQ = this.nullVal(e), is = this.propertyOf(e);
    const says = (q: number, tests: readonly Test[], from: number, given?: ts.Node): void => { const all = tests.map((test) => ({ test, truth, from, ...inTest({ given }) })); out.set(q, truth ? all.map((t) => [t]) : [all]); };
    if (q !== undefined) says(q, [["same", nullQ], ["typeof", "undefined"]], this.asking?.at ?? e.end);
    const to = this.justGot(e);
    if (to) says(to.q, [["same", nullQ], ["typeof", "undefined"]], e.end, to.given);
    if (is && is.k !== "__proto__" && this.libraryPath(e) === undefined && (!is.maybe || !truth)) says(is.q, [["tag", is.k, nullQ], ["prop", is.k, ["typeof", "undefined"]]], at, is.given);
    this.besides(e, out, (k) => { const all: Path = [{ test: ["tag", k, nullQ], truth }, { test: ["prop", k, ["typeof", "undefined"]], truth }]; return truth ? all.map((t) => [t]) : [all]; });
    return truth ? out : this.linksOf(e, out);
  }
  /** Where a pattern has been taken out of what is one of several objects or tuples: what stands there. `rest`: those that are no arrays, and what they have given. */
  private readonly takenOutOf = new Map<ts.Node, { from: number; rest: { those: number; gave: number } | undefined }>();
  /** `const { kind, value } = f(); if (kind === "a") …`: a test of the one says of the other what it is, for they stood in one object as it was taken
   *  apart. `says`: what the test says of an object, by the name of the part. What such an object has there is asked anew (an accessor of it gives
   *  any that it may give), and it has to be the same thing. (Of a `var` nothing is said, which has the one of the round before while another
   *  is given its value: it is assigned where it is declared.) */
  private besides(e: ts.Expression, out: Facts, says: (k: string) => readonly Path[] | undefined): void {
    this.meant(e, (e) => {
      const part = (e: ts.BindingElement): { q: number; k: string } | undefined => {
        const name = e.propertyName ?? e.name, q = this.variables.get(e), at = (e.parent.elements as ts.NodeArray<ts.Node>).indexOf(e);
        const k = ts.isArrayBindingPattern(e.parent) ? String(at) : ts.isIdentifier(name) || ts.isStringLiteralLike(name) ? name.text : undefined;
        return q === undefined || k === undefined || !ts.isIdentifier(e.name) || e.initializer || e.dotDotDotToken || this.assigned.get(e)?.length ? undefined : { q, k };
      };
      const s = !this.asking && ts.isIdentifier(e) ? this.symbol(e) : undefined, d = s && key(s), p = d && ts.isBindingElement(d) ? d.parent : undefined, taken = p && this.takenOutOf.get(p);
      if (!taken) return;
      const { from, rest } = taken, is = part(d as ts.BindingElement), paths = is && says(is.k);
      if (!is || !paths) return;
      for (const other of p!.elements) {
        if (other === d || ts.isOmittedExpression(other)) continue;
        const it = part(other);
        if (!it || !this.isNamed((other.name as ts.Identifier).text, e.end, Infinity)) continue;
        out.set(it.q, paths.map((path) => {
          const at = `${this.fn} ${from} ${it.k} ${JSON.stringify(path)}`;
          let of = this.asked.get(at);
          if (of === undefined) {
            let o = from;
            for (const { test, truth } of path) { const x = this.temp(e); this.emit(["assume", x, o, test, truth], e); o = x; }
            this.asked.set(at, of = this.remade(this.alsoPut(this.got(o, it.k, e), it.k, e), this.typeOf(other.name), other.name));
            if (rest) { this.emit(["copy", of, rest.gave], e); this.emit(["assume", of, this.undef(e), ["there", rest.those], true], e); }
          }
          return [{ test: ["same", of], truth: true, from: e.end, of }];
        }));
      }
    });
  }
  /** Where `a?.b.c` or `a?.b()` has given something else than undefined there is an `a`, and an `a.b`. */
  private linksOf(e: ts.Expression, out: Facts): Facts {
    this.meant(e, (e) => {
      if (ts.isOptionalChain(e) && !ts.isNonNullChain(e)) for (const [q, says] of this.nullish(this.nonNullUnwrap(e.expression), false)) if (!out.has(q)) out.set(q, says);
      return undefined;
    });
    return out;
  }
  /** `x.k === v` came out as `truth`. (Where an object can be looked at before it has its tag, that it came out false says
   *  nothing: the kernel lets undefined through.) */
  private tag(a: ts.Expression, v: ts.Expression, truth: boolean): Facts {
    a = bare(a);
    // (`switch (true) { case typeof x === "string": …`, `(x === undefined) === false`. What is not `true` may still be truthy where it may be anything)
    const answer = this.truthOf(a);
    if (answer !== undefined && this.truthOf(v) === undefined) {
      const is = this.tag(v, a, truth);
      return is.size ? is : truth ? this.facts(v, answer) : isAnswer(this.behind(v)) ? this.facts(v, !answer) : new Map();
    }
    if (ts.isTypeOfExpression(a)) {                                               // (what a `switch` asks for)
      const q = this.refinable(a.expression), t = bare(v);
      const said: Facts = q !== undefined && ts.isStringLiteralLike(t) ? new Map([[q, [[{ test: ["typeof", t.text], truth, from: this.asking?.at ?? a.end }]]]]) : new Map();
      if (ts.isStringLiteralLike(t)) this.besides(a.expression, said, (k) => [[{ test: ["prop", k, ["typeof", t.text]], truth }]]);
      return said;
    }
    const is = this.propertyOf(a), c = this.constantOf(v) ?? this.truthOf(v), from = this.asking?.at ?? a.end, out: Facts = new Map();
    // (what it has been compared with is what stands there)
    const own = c === undefined ? undefined : this.readAgain(a, from) ?? this.choice(a);
    if (own !== undefined) out.set(own, [[{ test: ["same", this.constantAt(c!, v)], truth, from }]]);
    if (c !== undefined) this.besides(a, out, (k) => [[{ test: ["tag", k, this.constantAt(c, v)], truth }]]);
    const there = truth && c !== undefined;                                       // (`x?.k !== 1` where there is no x)
    if (!is || (is.maybe && !there)) return there ? this.linksOf(a, out) : out;
    const e = c !== undefined ? this.constantAt(c, v) : this.asking ? undefined : this.written(v);
    // (the getter of a tag may store another object where this one has been read)
    // (what callers hand over is one of those that may have that there: `toldBy`. A copy of one says nothing by such a name)
    const tag = { test: ["tag", is.k, e!] as Test, truth, from: this.readAt(a), ...inTest(is) }, and = (test: Test, truth: boolean): typeof tag => ({ ...tag, test, truth });
    const w = truth && this.libraryMode && c !== undefined && saysNothing(this.checker, this.typeOf(a)) ? this.finding.written(is.k, c) : undefined;
    if (e !== undefined) this.andAbove(out.set(is.q, w ? [[tag, and(["made", "typed"], false)], [tag, and(["has", toldBy(is.k, w)], true)]] : [[tag]]), is.q, a);
    return there ? this.linksOf(a, out) : out;
  }
  /** What is known of `x.a` says something of the `x` as well: it is one that has that there. (Only of an x whose type tells nothing: where
   *  TypeScript knows more, `x.a.k` tells it nothing of the x either.) */
  private andAbove(out: Facts, q: number, n: ts.Node): void {
    const [b, k] = this.partOfPlace.get(q) ?? [], d = this.declaredAt.get(this.pathOf.get(q)?.base ?? q);
    // (`x[k].c`, and what a map has for a key: that is no name of the x's. And a getter would be asked for it once more)
    if (b === undefined || out.has(b) || this.accessors.has(k!) || this.variablesBy.has(k!) || isEntry(k!) || !d || !ts.isIdentifier((d as ts.NamedDeclaration).name ?? d) || !saysNothing(this.checker, this.typeOf((d as ts.VariableDeclaration).name))) return;
    const there = this.temp(n), paths = out.get(q)!;
    this.lets(there, this.standsNow(q, n), paths, n);
    out.set(b, [[{ test: ["tag", k!, there], truth: true, from: Math.min(...paths.flat().map((t) => t.from ?? 0)) }]]);
    this.andAbove(out, b, n);
  }
  private constantAt(c: number | string | boolean, n: ts.Node): number {
    const k = `${this.fn} ${typeof c} ${c}`;
    let q = this.asked.get(k);
    if (q === undefined) this.asked.set(k, q = this.constant(typeof c === "number" ? "num" : typeof c === "string" ? "str" : "bool", String(c), n));
    return q;
  }
  private truthOf(e: ts.Expression): boolean | undefined { return this.meant(e, (e) => (e.kind === K.TrueKeyword ? true : e.kind === K.FalseKeyword ? false : undefined)); }
  /** The class that a test names, for the code that is written: what a function that it calls has named as well. */
  private classAt(e: ts.Expression): number | undefined {
    if (!this.asking) return this.written(e);
    const s = ts.isIdentifier(bare(e)) ? this.symbol(bare(e) as ts.Identifier) : undefined, d = s && this.inProgram(s) ? key(s) : undefined, lib = this.libraryPath(bare(e));
    const q = d && ts.isClassDeclaration(d) && !this.assigned.get(d)?.length ? this.variable(s!) : isKnownClass(lib) ? this.libraryClass(lib!) : undefined;
    return q !== undefined && this.places[q]!.home === 0 ? q : undefined;
  }
  /** The types that say of what callers hand over that it is an array of bigints, which are not made here: no other test knows them for that. */
  private readonly ofBigints = new Map<string, number>();
  private noBigints(libs: readonly string[], x: ts.Expression, one: (e: ts.Expression, test: Test, truth: boolean) => Facts): Facts {
    return libs.map((l) => { let slot = this.ofBigints.get(l); if (slot === undefined) this.ofBigints.set(l, slot = this.types.push(["union", []]) - 1); return one(x, ["isa", slot], false); }).reduce(both);
  }
  /** What a type guard says that something is. */
  private saidThere(e: ts.CallExpression): ts.Type | undefined { const by = this.checker.getResolvedSignature(e); return by && this.checker.getTypePredicateOfSignature(by)?.type; }
  /** `x instanceof Uint8Array` and the like, and `Buffer.isBuffer(x)`, which is the same. An array of numbers says which kind it is, and keeps its prototype: there is
   *  no rule for giving it another. */
  private isNumbers(x: ts.Expression, lib: string, by: number, said: ts.Type | undefined, node: ts.Node, truth: boolean, one: (e: ts.Expression, test: Test, truth: boolean) => Facts): Facts {
    const is = one(x, truth ? this.oneOfTheirs(by, [lib], undefined) : ["inst", by], truth), [first, ...more] = [lib, ...(lib === "Uint8Array" ? ["Buffer"] : [])].map((k) => one(x, ["tag", OF, this.constantAt(k, node)], truth));
    const all = both(truth ? either(is, one(x, ["made", "numbers"], true)) : is, either(one(x, ["made", "numbers"], false), more.reduce(truth ? either : both, first!)));
    if (!truth && BIGINTS.includes(lib)) return both(all, this.noBigints([lib], x, one));
    return truth && said && !this.marked ? this.orTheirs(all, x, by, [lib], said, one) : all;
  }
  /** `ArrayBuffer.isView(x)`: an array of numbers, or a `DataView`. (Whatever that inherits from meanwhile: where something may have another prototype than it had, no
   *  test of a class tells the two apart.) */
  private isView(e: ts.CallExpression, truth: boolean, one: (e: ts.Expression, test: Test, truth: boolean) => Facts): Facts {
    const x = e.arguments[0]!, libs = ["DataView", "Uint8Array"], by = this.out(e).classOf("DataView"), said = this.saidThere(e);
    const numbers = one(x, ["made", "numbers"], truth), view = one(x, truth ? this.oneOfTheirs(by, libs, undefined) : ["inst", by], truth);
    return !truth ? both(both(numbers, view), this.noBigints(BIGINTS, x, one)) : said && !this.marked ? this.orTheirs(either(numbers, view), x, by, libs, said, one) : either(numbers, view);
  }
  /** What callers handed over as `unknown` or `any` is one of theirs of the type from here on. */
  private orTheirs(all: Facts, x: ts.Expression, by: number, libs: readonly string[], said: ts.Type, one: (e: ts.Expression, test: Test, truth: boolean) => Facts): Facts {
    if (!this.libraryMode || !saysNothing(this.checker, this.typeOf(x))) return all;
    const test = this.oneOfTheirs(by, libs, said);
    this.typeSaid.get(test)!.whole = true;
    return either(both(all, either(one(x, ["made", "outside"], false), one(x, ["made", "typed"], true))), one(x, test, true));
  }
  /** `x instanceof Array`, `Function` and `Object`, which have no class in the rules: what every array, function and object inherits from. (Not so where the
   *  program gives something another prototype. The library's own `Array.prototype` is an array and `Function.prototype` a function, and they inherit from neither:
   *  of these no test says what they are.) */
  private isPlain(c: ts.BinaryExpression, lib: "Array" | "Function" | "Object", truth: boolean, one: (test: Test, truth: boolean) => Facts): Facts {
    const not = (...tests: Test[]): Facts => tests.map((t) => one(t, false)).reduce(both), but = (f: Facts): Facts => either(f, one(["there", this.linksChange()], true));
    if (lib === "Array") {
      if (this.libraryMode) this.plain.add(lib);
      return truth ? but(one(saysNothing(this.checker, this.typeOf(c.left)) ? LIST : ARRAY, true)) : but(not(["arr"]));
    }
    if (lib === "Function") return truth ? but(one(["typeof", "function"], true)) : but(not(["typeof", "function"]));
    // (an object without a prototype is no instance, and nobody tells it from another here)
    return truth ? but(both(one(["truthy"], true), not(...["string", "number", "boolean", "bigint", "symbol"].map((t): Test => ["typeof", t])))) : but(not(["arr"], ["typeof", "function"]));
  }
  /** `(x.k & MASK) !== 0`, `x.k & MASK` as a condition, `x.k < N`: what a test of a number with a constant says of the x, and
   *  of the number itself where that is a variable, or is read again. */
  private number(c: ts.BinaryExpression, truth: boolean): Facts | undefined {
    const op = c.operatorToken.kind, l = bare(c.left), r = bare(c.right);
    const said = (e: ts.Expression, t: Numeric, came: boolean, missing: boolean, nan = false): Facts | undefined => {
      // (a single bit that is not 0 is 1)
      if (t[0] === "bits" && !came && t[1] !== 0 && (t[1] & (t[1] - 1)) === 0 && (t[2] === 0 || t[2] === t[1])) { t = ["bits", t[1], t[1] - t[2]]; came = true; }
      const is = this.propertyOf(e), from = this.asking?.at ?? c.getStart(this.file), own = this.readAgain(e, this.asking?.at ?? c.end) ?? this.choice(e), out: Facts = new Map();
      if (own !== undefined) out.set(own, [[{ test: ["value", ...t], truth: came, from }], ...(missing ? [[{ test: ["typeof", "undefined"] as Test, truth: true, from }]] : []), ...(nan ? [[{ test: ["value", ...NAN] as Test, truth: false, from }]] : [])]);
      const paths = (k: string, is: { given?: ts.Node | undefined } = {}): Path[] => [[{ test: ["number", k, ...t], truth: came, from, ...inTest(is) }], ...(nan ? [[{ test: ["number", k, ...NAN] as Test, truth: false, from, ...inTest(is) }]] : []),
        ...(missing ? [[{ test: ["tag", k, this.undef(c)] as Test, truth: true, from, ...inTest(is) }]] : [])];
      this.besides(e, out, paths);
      if (!is) return out.size ? out : undefined;
      // (undefined is 0 to `&`, and what is compared with it is neither more nor less)
      const there = !missing && (t[0] === "bits" ? (t[2] === 0) !== came : came);
      if (is.maybe && !there) return out;
      out.set(is.q, paths(is.k, is));
      return there ? this.linksOf(e, out) : out;
    };
    const masked = (e: ts.Expression): [ts.Expression, number] | undefined => {
      e = bare(e);
      if (!ts.isBinaryExpression(e) || e.operatorToken.kind !== K.AmpersandToken) return undefined;
      const m = this.constantOf(e.right), n = m === undefined ? this.constantOf(e.left) : m;
      return typeof n === "number" ? [m === undefined ? e.right : e.left, n >>> 0] : undefined;
    };
    if (op === K.AmpersandToken) { const m = masked(c); return m && said(m[0], ["bits", m[1], 0], !truth, false); }
    const same = op === K.EqualsEqualsEqualsToken || op === K.EqualsEqualsToken;
    if (same || op === K.ExclamationEqualsEqualsToken || op === K.ExclamationEqualsToken) {
      // (`(x | 0) === x`)
      const cut = (e: ts.Expression, x: ts.Expression): boolean => ts.isBinaryExpression(e) && e.operatorToken.kind === K.BarToken && this.constantOf(e.right) === 0 && ts.isIdentifier(bare(e.left)) && ts.isIdentifier(x) && this.symbol(bare(e.left) as ts.Identifier) === this.symbol(x);
      if ((op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken) && (cut(l, r) || cut(r, l))) return said(cut(l, r) ? r : l, ["whole"], same === truth, false);
      const m = masked(l) ?? masked(r), n = this.constantOf(masked(l) ? r : l);
      return m && typeof n === "number" && (n | 0) === n ? said(m[0], ["bits", m[1], n >>> 0], same === truth, false) : undefined;
    }
    const turned: Partial<Record<ts.SyntaxKind, ts.SyntaxKind>> = { [K.LessThanToken]: K.GreaterThanToken, [K.GreaterThanToken]: K.LessThanToken, [K.LessThanEqualsToken]: K.GreaterThanEqualsToken, [K.GreaterThanEqualsToken]: K.LessThanEqualsToken };
    if (!turned[op]) return undefined;
    const n = this.constantOf(r), m = n === undefined ? this.constantOf(l) : n, by = n === undefined ? turned[op]! : op;
    if (typeof m !== "number" || !Number.isSafeInteger(m)) return undefined;
    // (all that a number is asked is whether it is at least n, which NaN is not. `x > n` is `x >= n`, which a fraction can be
    //  where `x >= n + 1` is not, but `x <= n` is `x < n + 1`. Where `<` or `<=` comes out false it may be NaN, or undefined)
    const up = by === K.GreaterThanToken || by === K.GreaterThanEqualsToken, least = (by === K.GreaterThanToken && !truth) || (by === K.LessThanEqualsToken && truth) ? m + 1 : m;
    return said(n === undefined ? r : l, ["least", least], up === truth, !up && !truth, !up && !truth);
  }
  /** What is known behind a statement that calls a function which throws unless what it is given is as it says: `asserts x is A`. */
  private cameBack(e: ts.Expression): Facts {
    e = bare(e);
    const f = ts.isCallExpression(e) && !ts.isOptionalChain(e) ? this.functionOfName(e.expression) : undefined;
    return (f?.type && ts.isTypePredicateNode(f.type) && f.type.assertsModifier && this.told(e as ts.CallExpression, undefined)) || new Map();
  }
  /** What a function of the program has asked of the variables that it was given, when its answer came out as `truth`:
   *  `isCall(node)`. Undefined where that cannot come out. (Its text is what is believed, not its type.) */
  private told(c: ts.CallExpression, truth: Outcome): Facts | undefined {
    return c.arguments.some(ts.isSpreadElement) ? new Map() : this.answersOf(this.functionOfName(c.expression), c.arguments.map((e) => ({ e, where: this.asking })), truth, c);
  }
  /** The same of a function that is given these. */
  private answersOf(f: ts.FunctionLikeDeclaration | undefined, args: readonly Given[], truth: Outcome, c: ts.Node): Facts | undefined {
    if (!f?.body || modified(f, K.AsyncKeyword) || f.asteriskToken || (this.asking?.depth ?? 0) >= 4) return new Map();
    const given = new Map<ts.Declaration, Given>();
    for (const [i, p] of f.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this")).entries()) {
      const a = args[i];
      if (a !== undefined && ts.isIdentifier(p.name) && !p.initializer && !p.dotDotDotToken && !this.assigned.get(p)?.length) given.set(p, a);
    }
    const was = this.asking;
    this.asking = { at: was?.at ?? c.getStart(this.file), given, depth: (was?.depth ?? 0) + 1, left: was?.left ?? { steps: 500 } };
    try { return ts.isBlock(f.body) ? this.answers(f.body.statements, truth) : this.givenAs(f.body, truth); } finally { this.asking = was; }
  }
  /** What is known where a function gives the value of the expression, or nothing. */
  private givenAs(e: ts.Expression | undefined, truth: Outcome): Facts | undefined {
    const v = e && bare(e);
    if (truth === undefined) return v && ts.isCallExpression(v) ? this.told(v, truth) : new Map();
    return !v || v.kind === K.FalseKeyword ? (truth ? undefined : new Map()) : v.kind === K.TrueKeyword ? (truth ? new Map() : undefined) : ts.isCallExpression(v) ? this.told(v, truth) : this.facts(v, truth);
  }
  /** What the function lets through of the element `x` that an array's method is handed: `xs.filter((x) => x !== undefined)`. (Not where the method is
   *  called by another: `filter.call(xs, f)`.) */
  private letThrough(c: ts.Node, x: number): number {
    const by = ts.isCallExpression(c) ? bare(c.expression) : undefined, e = by && ts.isPropertyAccessExpression(by) && /^(filter|find|findLast)$/.test(by.name.text) ? (c as ts.CallExpression).arguments[0] && bare((c as ts.CallExpression).arguments[0]!) : undefined;
    if (!e) return x;
    const f = ts.isArrowFunction(e) || ts.isFunctionExpression(e) ? e : this.functionOfName(e);
    const says = this.libraryPath(e) === "Boolean" ? new Map([[x, [[{ test: ["truthy"] as Test, truth: true }]]]]) : this.answersOf(f, [x], true, c), d = this.temp(c);
    // (one that never says yes lets nothing through)
    if (says) this.lets(d, x, says.get(x) ?? [[]], c); else this.emit(["assume", d, this.undef(c), ["typeof", "undefined"], false], c);
    return d;
  }
  /** Puts into `copy` what the tests let through. */
  private lets(copy: number, from: number, paths: readonly Path[], n: ts.Node): void {
    for (const path of paths) {
      let s = from;
      for (const { test, truth, of } of path) {
        const d = this.temp(n);
        this.emit(["assume", d, of ?? s, of === undefined ? test : ["same", s], truth], n);
        // (`NaN` is the same as nothing, and may be what stands at both)
        if (of !== undefined) {
          const [here, there] = [s, of].map((q) => {
            const it = this.temp(n), not = this.temp(n);
            this.emit(["assume", it, q, ["typeof", "number"], true], n);
            this.emit(["assume", not, it, ["value", ...NAN], false], n);
            return not;
          }) as [number, number];
          this.emit(["assume", d, there, ["there", here], true], n);
        }
        s = d;
      }
      this.emit(["copy", copy, s], n);
    }
    const says = this.saysOf(paths);
    if (says !== undefined) this.emit(["assume", copy, from, ["there", says], true], n);
  }
  /** What is known where the statements of a function come to a `return` whose value is `truth`, as a condition takes it.
   *  Undefined: they never do. */
  private answers(ss: readonly ts.Statement[], truth: Outcome): Facts | undefined {
    const or = (l: Facts | undefined, r: Facts | undefined): Facts | undefined => (l && r ? either(l, r) : l ?? r), and = (l: Facts, r: Facts | undefined): Facts | undefined => r && both(l, r);
    for (const [i, s] of ss.entries()) {
      const rest = ss.slice(i + 1);
      if (this.asking!.left.steps-- < 0) return new Map();
      if (ts.isReturnStatement(s)) return this.givenAs(s.expression, truth);
      if (ts.isBlock(s)) return this.answers([...s.statements, ...rest], truth);
      if (ts.isIfStatement(s)) return or(and(this.facts(s.expression, true), this.answers([s.thenStatement, ...rest], truth)), and(this.facts(s.expression, false), this.answers([...(s.elseStatement ? [s.elseStatement] : []), ...rest], truth)));
      if (ts.isSwitchStatement(s)) {
        const clauses = s.caseBlock.clauses, cases = clauses.filter(ts.isCaseClause);
        // (from the clause on run the statements of those below it, up to a `return`: a `break` goes on behind)
        const from = (i: number): Facts | undefined => { const own = clauses.slice(i).flatMap((c) => [...c.statements]), end = own.findIndex((x) => ts.isBreakStatement(x)); return this.answers([...(end < 0 ? own : own.slice(0, end)), ...rest], truth); };
        const none = cases.reduce<Facts>((l, c) => both(l, this.tag(s.expression, c.expression, false)), new Map()), other = clauses.findIndex(ts.isDefaultClause);
        return clauses.reduce<Facts | undefined>((l, c, i) => (ts.isCaseClause(c) ? or(l, and(this.tag(s.expression, c.expression, true), from(i))) : l), and(none, other < 0 ? this.answers(rest, truth) : from(other)));
      }
      if (ts.isThrowStatement(s)) return undefined;
      if (ts.isExpressionStatement(s)) { const e = bare(s.expression); if (ts.isCallExpression(e)) return and(this.told(e, undefined) ?? new Map(), this.answers(rest, truth)); continue; }
      if (!ts.isVariableStatement(s)) return new Map();
      for (const d of s.declarationList.declarations) if (ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const && ts.isIdentifier(d.name) && d.initializer) this.asking!.given.set(d, { e: d.initializer, where: this.asking });
    }
    return truth ? undefined : new Map();
  }
  /** Is `d` a `for (let ...)` loop variable whose per-iteration binding is immutable inside `here` (a function or class
   *  element strictly inside the loop body, with every mutation to `d` happening directly in the loop's incrementor)? */
  private isImmutableForLet(d: ts.Declaration | undefined, here: ts.Node | undefined): ts.ForStatement | undefined {
    if (!d || !here || !ts.isVariableDeclaration(d) || !ts.isIdentifier(d.name)) return undefined;
    const list = d.parent;
    if (!ts.isVariableDeclarationList(list) || (list.flags & ts.NodeFlags.Let) === 0 || (list.flags & ts.NodeFlags.Const) !== 0) return undefined;
    const loop = list.parent;
    if (!ts.isForStatement(loop) || loop.initializer !== list || !inside(here, loop.statement)) return undefined;
    const loopOwner = owner(loop);
    if (!loopOwner) return undefined;
    const sets = this.assigned.get(d) ?? [];
    if (sets.length > 0 && (!loop.incrementor || !sets.every((a) => inside(a, loop.incrementor!) && owner(a) === loopOwner))) return undefined;
    return loop;
  }
  /** How far into `region`, which runs after `tests` in the order it is written, the variable holds what was tested: to
   *  where it is first assigned. Undefined when that cannot be said. Where the text stands says something only of one run
   *  of it: a variable from outside the function is also assigned by the next call, which may come in between. */
  private holds(q: number, tests: readonly ts.Node[], region: readonly ts.Node[]): number | undefined {
    const sets = this.assignments(q);
    if (!sets.length) return Infinity;
    const here = region[0] && owner(region[0]);
    if (!here) return undefined;
    if (tests.every((t) => inside(t, here)) && this.isImmutableForLet(this.declaredAt.get(q), here)) return Infinity;
    if (!ts.isSourceFile(here) && owner(this.declaredAt.get(q)!) !== here) return undefined;
    let until = Infinity;
    for (const a of sets) {
      if (owner(a) !== here) return undefined;             // (a closure may assign it at any call)
      if (tests.some((x) => inside(a, x))) return undefined;       // (after the test: `x instanceof A && (x = y)`)
      const r = region.find((x) => inside(a, x));
      if (!r) continue;
      // the assignment happens when all of it has been evaluated (`(x) = x.next`), or the part of a pattern (`[x, y = x] = [v]`);
      // a loop runs what is before it again
      let whole: ts.Node = a;
      while (isAround(whole.parent)) whole = whole.parent;
      if (!ts.isArrayLiteralExpression(whole.parent)) whole = whole.parent;
      until = Math.min(until, ts.isForOfStatement(whole) ? whole.expression.end : whole.end);
      for (let p: ts.Node = a; p !== r.parent; p = p.parent) {
        // (what a `for..of` goes through is worked out once, but a pattern in front of it each time)
        if (ts.isIterationStatement(p, false)) until = Math.min(until, (ts.isForOfStatement(p) || ts.isForInStatement(p)) && ts.isVariableDeclarationList(p.initializer) && p.initializer.declarations.every((d) => ts.isIdentifier(d.name)) ? p.expression.end : p.pos);
        // (every case is asked before a `default` runs, wherever that stands)
        if (ts.isCaseClause(p.parent) && p.parent.expression === p) until = Math.min(until, p.parent.parent.pos);
        if (beforePattern(p)) until = Math.min(until, p.parent.pos);
      }
    }
    return until;
  }
  /** The function of the program that the name stands for, if that can be no other. */
  private functionOfName(e: ts.Expression): ts.FunctionLikeDeclaration | undefined {
    const s = ts.isIdentifier(e) ? this.symbol(e) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    if (!s || !d || this.assigned.get(d)?.length) return undefined;
    // (of several JavaScript takes the last; an overload's signature is none)
    const written = (s.declarations ?? []).filter((x): x is ts.FunctionDeclaration => ts.isFunctionDeclaration(x) && x.body !== undefined), by = ts.isVariableDeclaration(d) && ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const && d.initializer ? bare(d.initializer) : undefined;
    return by ? (ts.isArrowFunction(by) || ts.isFunctionExpression(by) ? by : undefined) : written.length === 1 ? written[0] : undefined;
  }
  /** From here on the variables of `facts` are read as what the tests let through, as far as `region` goes: where they are,
   *  in what is written now (`own`). The caller takes the copies off `refined` again. */
  private refine(facts: Facts, tests: readonly ts.Node[], region: readonly ts.Node[], own = region): void {
    const n = tests[0]!;
    for (const [q, all] of facts) {
      const chosen = this.isChoice(q), paths = all.map((path) => path.filter((t) => !t.through));
      if (paths.every((path) => !path.length)) continue;
      // (whether there is something at all is asked everywhere. By which of several values it is a function chooses)
      const tells = chosen && paths.some((path) => path.some(({ test: t }) => t[0] === "value" || (t[0] === "same" && !this.nulls.has(t[1]))));
      // Flow-tracked locals and 1-level properties are tracked directly in `this.flow` unless needed for `chosen`.
      if (this.flow && !chosen && (this.isFlowProp(q) || this.isFlowLocal(q) || this.isKept(q))) continue;
      if (!this.isRead(q, own) && !(chosen && own.some((n) => ts.isExpression(n) || leavesInside(n) || hasNew(n) || storesInside(n)))) continue;
      const since = Math.min(...paths.flat().map((t) => t.from ?? 0));
      const until = this.holds(this.pathOf.get(q)?.base ?? q, tests, region);
      if (until === undefined) continue;
      const flowHit = this.flow && this.isFlowLocal(q) ? this.flow.get(q) : undefined;
      let copy: number;
      if (flowHit) {
        copy = this.materializeFlow(q, flowHit, n);
      } else {
        copy = this.temp(n);
        this.lets(copy, this.standsNow(q, n), paths, n);
      }
      this.refined.push({ place: q, copy, until, from: since, tests, region, chosen, tells });
    }
  }
  /** Is it a parameter of the function that is written, or a constant in it, by which it may choose what it makes? (It has a `new`.
   *  Nobody asks here for types, or how much is proved would depend on them.) */
  private isChoice(q: number): boolean {
    const { kind, home, node } = this.places[q]!, whole = kind === "variable" && ts.isBindingElement(node) ? ts.walkUpBindingElementsAndPatterns(node) : node;
    if (home !== this.fn || !(kind === "parameter" || (kind === "variable" && (ts.isParameter(whole) || ts.isVariableDeclaration(whole) && (ts.getCombinedNodeFlags(whole) & ts.NodeFlags.Const) !== 0)))) return false;
    const f = ts.findAncestor(node, isFunction);
    if (!f?.body) return false;
    let makes = this.withNew.get(f);
    if (makes === undefined) this.withNew.set(f, makes = this.allApart || hasNew(f.body) || this.saysNothing(f as ts.FunctionLikeDeclaration));
    return makes;
  }
  private choice(e: ts.Expression): number | undefined { const q = ts.isIdentifier(bare(e)) ? this.refinable(e) : undefined; return q !== undefined && this.isChoice(q) ? q : undefined; }
  /** What is called in a branch, or comes out of it, where the tests of such a thing on the way have let something through:
   *  `if (kind & Kind.Leaf) return new Leaf(kind)` gives no Leaf to a call with another kind, nor does `case "leaf":`. */
  private guarded(q: number, at: ts.Node): number {
    // (what it has been assigned since then does not matter: the branch has been entered. And the last test knows of those before)
    for (const { copy } of new Map(this.refined.flatMap((r) => (r.chosen && this.places[r.place]!.home === this.fn ? [[r.place, r] as const] : []))).values()) {
      const d = this.temp(at);
      this.emit(["assume", d, q, ["there", copy], true], at);
      q = d;
    }
    return q;
  }
  /** Writes `body`, which is `region`, where the facts hold. */
  private under(facts: Facts, tests: readonly ts.Node[], region: readonly ts.Node[], body: () => void, own = region, bounds: readonly Bound[] = []): void {
    const depth = this.refined.length, boundDepth = this.bounds.length;
    this.refine(facts, tests, region, own);
    if (bounds.length) this.bounds.push(...bounds);
    body();
    this.refined.length = depth;
    this.bounds.length = boundDepth;
  }
  /** The place to read the variable from at the node, or the property that a test has asked. */
  private read(q: number, at: ts.Node): number {
    if (this.flow) {
      if (this.isFlowLocal(q)) {
        const fe = this.flow.get(q);
        return fe ? this.materializeFlow(q, fe, at) : q;
      }
      if (this.isKept(q)) return this.readKept(q, this.flow.get(q), at);
      if (this.isFlowProp(q)) {
        const fe = this.flow.get(q);
        if (!fe) return q;
        const d = this.temp(at), by = this.flowToRefined(q, fe, at);
        this.emit(["copy", d, by.copy], at);
        const part = this.partOfPlace.get(q)!;
        const baseRead = this.standsNow(part[0], at);
        this.againAt(q, at, by, d, this.gotOf(d, this.unsteady(baseRead, part[1], at, true, by.fromStore === true), baseRead, part[1], at), baseRead, true);
        return d;
      }
    }
    const r = this.refinedAt(q, at);
    if (!r || !this.pathOf.has(q)) return r?.copy ?? q;
    const d = this.temp(at);
    this.emit(["copy", d, r.copy], at);
    this.againAt(q, at, r, d, (to) => ["copy", to, q], undefined, true);
    return d;
  }
  /** The variable that other functions may assign, as a test or a store here has left it, and as it is where one may have run since. */
  private readKept(q: number, fe: FlowEntry | undefined, at: ts.Node): number {
    if (!fe) return q;
    const d = this.temp(at), by = this.flowToRefined(q, fe, at);
    this.emit(["copy", d, by.copy], at);
    this.keptSince(q, by, d, at);
    return d;
  }
  private keptSince(q: number, refined: Refined, to: number, at: ts.Node): void {
    this.kept.add(q);
    this.again.push({ fn: this.fn, at, base: q, names: [], kept: keptName(q), refined, to, raw: (to) => ["copy", to, q] });
  }
  private refinedAt(q: number, at: ts.Node): Refined | undefined { return this.refined.findLast((r) => r.place === q && at.end <= r.until); }
  private againAt(q: number, at: ts.Node, refined: Refined, to: number, raw: Again["raw"], of?: number, allowPureGetter = false): void {
    const { base, names: pathNames } = this.pathOf.get(q)!, through = pathNames.length > 1 ? this.classAccessors.get(pathNames[0]!) : undefined;
    if (through) {
      const by = this.runsAccessor(this.read(base, at), pathNames[0]!, through.flatMap((c) => this.copiesOf(this.classOf.get(c)!)), true, at), other = this.temp(at);
      this.emit(raw(other), at);
      this.emit(["assume", to, other, ["there", by], true], at);
    }
    const kept = this.isKept(base) ? { kept: keptName(base) } : {};
    if (kept.kept !== undefined) this.kept.add(base);
    if (allowPureGetter) {
      if (pathNames.length === 1 && of !== undefined) {
        const info = this.accessorPurity(pathNames[0]!);
        if (info.pureIds.length > 0 && (info.pureReadNames.length > 0 || (refined.fromStore === true && info.hasRoundTripHelper))) {
          this.again.push({
            fn: this.fn, at, base, names: pathNames, ...kept, refined, to, of, raw,
            getterDeps: { name: pathNames[0]!, classes: info.pureIds, names: info.pureReadNames, needsProtoSafe: refined.fromStore === true && info.hasRoundTripHelper },
          });
          return;
        }
      } else {
        const extra = [...new Set(pathNames.flatMap((n) => this.accessorPurity(n).pureReadNames))];
        if (extra.length > 0) {
          this.again.push({ fn: this.fn, at, base, names: [...new Set([...pathNames, ...extra])], mixed: true, ...kept, refined, to, raw });
          return;
        }
      }
    }
    this.again.push({ fn: this.fn, at, base, names: pathNames, ...kept, refined, to, ...(of !== undefined ? { of } : {}), raw });
  }

  // ----- unified flow-sensitive reaching-values analysis -----

  /** True when `q` is a local variable, parameter, or `this` belonging to `this.fn` with no closure assignments. */
  private isFlowLocal(q: number): boolean {
    const hit = this.flowLocalCache.get(q);
    if (hit !== undefined) return hit;
    let ok = false;
    if (!this.pathOf.has(q) && this.flowRoot !== undefined && this.places[q]!.home === this.fn) {
      if (q === this.self) ok = true;
      else {
        const d = this.declaredAt.get(q);
        if (d !== undefined) ok = this.assignments(q).every((a) => owner(a) === this.flowRoot);
      }
    }
    this.flowLocalCache.set(q, ok);
    return ok;
  }
  /** Is it a variable that something else than the function here may assign: one from outside of it, or one that a function in it assigns?
   *  Then what is known of it holds, as with a property, until something is called that does (`settle` asks). */
  private isKept(q: number): boolean {
    let is = this.keptCache.get(q);
    if (is === undefined) {
      const d = this.declaredAt.get(q);
      this.keptCache.set(q, is = d !== undefined && this.flowRoot !== undefined && (ts.isVariableDeclaration(d) || ts.isBindingElement(d) || ts.isParameter(d)) &&
        !this.pathOf.has(q) && this.assignments(q).length > 0 && !this.isFlowLocal(q));
    }
    return is;
  }
  /** Of what is known of it has it to be asked whether it is so still: a property, or a variable that others may assign? */
  private mayChange(q: number): boolean { return this.pathOf.has(q) || this.isKept(q); }
  /** True when `b` can anchor a tracked 1-level property `b.k` in `this.flow` (`this`, any variable: of one that others may assign
   *  `settle` asks whether they have). */
  private isFlowPropBase(b: number): boolean {
    if (this.pathOf.has(b)) return false;
    return b === this.self || this.isFlowLocal(b) || this.assignments(b).length === 0 || this.isKept(b);
  }
  /** Is it the property of a variable that is followed, or a property of that (`b.k`, `b.k.l`)? */
  private isFlowProp(q: number): boolean {
    const p = this.pathOf.get(q);
    return p !== undefined && p.names.length <= 2 && this.isFlowPropBase(p.base);
  }
  /** True when a strict-mode store `b.k = rhs` at `node` guarantees reading `b.k` returns `rhs` (until another mutation). */
  private canStoreNarrowProp(k: string, node: ts.Node): boolean {
    return this.isStrictScope(node) && k !== "length";
  }
  /** The place for the property `b.k` in this function, with no reading of it. */
  private ensurePropPath(b: number, k: string, node: ts.Node): number {
    const pKey = this.pathKey(b, k);
    let q = this.paths.get(pKey);
    if (q === undefined) {
      const up = this.pathOf.get(b);
      q = this.temp(node);
      this.paths.set(pKey, q);
      this.pathOf.set(q, { base: up?.base ?? b, names: [...up?.names ?? [], k] });
      this.partOfPlace.set(q, [b, k]);
    }
    return q;
  }
  private entryFromStore(fe: FlowEntry): boolean {
    if (fe.kind === "union") return fe.leaves.some((l) => this.entryFromStore(l));
    return fe.fromStore === true || (fe.parent !== undefined && this.entryFromStore(fe.parent));
  }
  private entryFrom(fe: FlowEntry): number {
    if (fe.kind === "union") return Math.min(...fe.leaves.map((l) => this.entryFrom(l)));
    return fe.guards.length ? fe.guards.at(-1)!.from : (fe.baseFrom ?? 0);
  }
  private entryOrigins(fe: FlowEntry): readonly ts.Node[] {
    if (fe.kind === "union") return [...new Set(fe.leaves.flatMap((l) => this.entryOrigins(l)))];
    return fe.guards.length ? fe.guards.at(-1)!.tests : (fe.baseOrigins ?? []);
  }
  private leafSlice(l: FlowLeaf): FlowSlice {
    const from = l.guards.length ? l.guards.at(-1)!.from : (l.baseFrom ?? 0);
    const tests = l.guards.length ? l.guards.at(-1)!.tests : (l.baseOrigins ?? []);
    return { from, tests, ...(l.skip?.length ? { skip: l.skip } : {}) };
  }
  private entrySlices(fe: FlowEntry): readonly FlowSlice[] {
    return fe.kind === "leaf" ? [this.leafSlice(fe)] : fe.leaves.map((l) => this.leafSlice(l));
  }
  private addLeafSkip(l: FlowLeaf, sk: ts.Node): FlowLeaf {
    if (this.entryFrom(l) >= sk.end) return l;
    if (l.skip?.includes(sk)) return l;
    // (in a round before this one it may have run, where what is known has been so since before the loop)
    const { tests } = this.leafSlice(l);
    for (let p: ts.Node = sk; p.parent && p !== this.flowRoot; p = p.parent) {
      const loop = p.parent;
      if (ts.isIterationStatement(loop, false) && onlyOnce(loop) !== p && !tests.every((t) => inside(t, loop)) && !this.exitsLoop(sk, loop)) return l;
    }
    return { ...l, skip: l.skip ? [...l.skip, sk] : [sk] };
  }
  private addEntrySkip(fe: FlowEntry, sk: ts.Node): FlowEntry {
    if (fe.kind === "leaf") return this.addLeafSkip(fe, sk);
    let changed = false;
    const leaves = fe.leaves.map((l) => { const nl = this.addLeafSkip(l, sk); if (nl !== l) changed = true; return nl; });
    return changed ? { kind: "union", leaves, ...(fe.place !== undefined ? { place: fe.place } : {}) } : fe;
  }
  private addFlowSkip(env: FlowEnv, sk: ts.Node): FlowEnv {
    const out: FlowEnv = new Map();
    for (const [q, fe] of env) out.set(q, this.mayChange(q) ? this.addEntrySkip(fe, sk) : fe);
    return out;
  }
  private addFlowSkipWays(ways: FlowWays, sk: ts.Node): void {
    for (const [k, env] of ways) ways.set(k, this.addFlowSkip(env, sk));
  }
  /** The place of what a property is read of: the variable as it was known then. */
  private flowBase(b: number, known: FlowEntry | undefined, at: ts.Node): number { return !known ? b : this.isKept(b) ? this.readKept(b, known, at) : this.materializeFlow(b, known, at); }
  /** Lazily materializes a `FlowEntry` into an IR place (emitting `assume`/`copy`/`get` only when actually read or capped). */
  private materializeFlow(q: number, fe: FlowEntry, at: ts.Node): number {
    if (fe.place !== undefined) return fe.place;
    if (fe.kind === "union") {
      const places: number[] = [];
      for (const leaf of fe.leaves) {
        const p = this.materializeFlow(q, leaf, at);
        if (!places.includes(p)) places.push(p);
      }
      if (places.length === 1) return (fe.place = places[0]!);
      const phi = this.temp(at);
      for (const p of places) this.emit(["copy", phi, p], at);
      return (fe.place = phi);
    }
    const isProp = this.pathOf.has(q);
    if (!fe.guards.length) {
      if (fe.baseEntry) return (fe.place = this.materializeFlow(q, fe.baseEntry, at));
      if (isProp && fe.base === q) {
        const part = this.partOfPlace.get(q)!;
        return (fe.place = this.got(this.flowBase(part[0], fe.baseRef, at), part[1], at));
      }
      return (fe.place = fe.base);
    }
    const g = fe.guards.at(-1)!, n = g.tests[0] ?? at;
    let cur: number;
    if (g.stood) cur = g.stood();
    else if (fe.parent) {
      cur = this.materializeFlow(q, fe.parent, n);
      if (isProp) {
        const part = this.partOfPlace.get(q)!;
        const basePlace = this.flowBase(part[0], fe.baseRef, n);
        const mid = this.temp(n), slices = this.entrySlices(fe.parent), parentStore = this.entryFromStore(fe.parent);
        this.emit(["copy", mid, cur], n);
        const raw = this.gotOf(mid, this.unsteady(basePlace, part[1], n, true, parentStore), basePlace, part[1], n);
        this.againAt(q, n, {
          place: q, copy: cur, until: Infinity, from: Math.max(...slices.map((s) => s.from)),
          tests: this.entryOrigins(fe.parent), region: [this.flowRoot!],
          chosen: false, tells: false, flow: true, slices, ...(parentStore ? { fromStore: true as const } : {}),
        }, mid, raw, basePlace, true);
        cur = mid;
      } else if (this.isKept(q)) cur = this.readKept(q, fe.parent, n);
    } else if (isProp && fe.base === q) {
      const part = this.partOfPlace.get(q)!;
      cur = this.got(this.flowBase(part[0], fe.baseRef, n), part[1], g.propNode ?? n);
    } else {
      cur = fe.base;
    }
    const copy = this.temp(n);
    this.lets(copy, cur, g.paths, n);
    if (g.through) {
      const d = this.temp(n), since = { from: g.through.from, tests: [g.through.init] };
      this.emit(["copy", d, copy], n);
      this.againAt(q, n, { place: q, copy, until: Infinity, region: [this.flowRoot!], chosen: false, tells: false, flow: true, slices: [since], ...since }, d, (to) => ["copy", to, cur], g.stood ? undefined : this.flowBase(this.partOfPlace.get(q)![0], fe.baseRef, n), true);
      return (fe.place = d);
    }
    return (fe.place = copy);
  }
  private flowToRefined(q: number, fe: FlowEntry, at: ts.Node): Refined {
    const slices = this.entrySlices(fe), fromStore = this.entryFromStore(fe);
    return {
      place: q, copy: this.materializeFlow(q, fe, at), until: Infinity, from: Math.max(...slices.map((s) => s.from)),
      tests: this.entryOrigins(fe), region: [this.flowRoot!],
      chosen: false, tells: false, flow: true, slices, ...(fromStore ? { fromStore: true as const } : {}),
    };
  }
  private cloneEnv(env: FlowEnv): FlowEnv { return new Map(env); }
  private recordFlowThrow(): void {
    if (this.flow && this.flowLive && this.flowTryStack.length) this.flowTryStack.at(-1)!.push(this.cloneEnv(this.flow));
  }
  /** Removes every tracked property `(b, *)` from `env` after base variable `b` is reassigned. */
  private killFlowBase(env: FlowEnv, b: number): void {
    for (const q of [...env.keys()]) if (this.pathOf.get(q)?.base === b) env.delete(q);
  }
  /** Removes every tracked property, and variable that others may assign, from `env` (e.g. at a `using` block's exit). */
  private killFlowProps(env: FlowEnv): void {
    for (const q of [...env.keys()]) if (this.mayChange(q)) env.delete(q);
  }
  /** True when `q` (a variable or property path) is mentioned anywhere reachable after `at` in `this.flowRoot`. */
  private isFlowUsedAfter(q: number, at: ts.Node): boolean {
    if (!this.flowRoot) return true;
    const { base, names } = this.pathOf.get(q) ?? { base: q, names: [] }, p = this.places[base]!;
    const from = this.flowLoopStart >= 0 ? this.flowLoopStart : at.end;
    return this.isNamed([p.kind === "this" ? "this" : p.name, ...names].join("."), from, this.flowRoot.end);
  }
  /** Records a direct write `q = v` to a local variable in `this.flow`. Never-reassigned locals (`const` / single-init `let`)
   *  already hold `v` in their own place `q` (preserving `places[q].goal`) and do not need an entry until tested. */
  private flowWriteLocal(q: number, v: number, at: ts.Node, fromInit = false): void {
    this.flowEpoch.set(q, (this.flowEpoch.get(q) ?? 0) + 1);
    if (!this.flow) return;
    if (fromInit && !this.assignments(q).length) return;
    this.recordFlowThrow();
    this.killFlowBase(this.flow, q);
    if (this.isFlowLocal(q)) this.flow.set(q, { kind: "leaf", base: v, guards: [], place: v });
    else if (this.isKept(q)) this.flow.set(q, { kind: "leaf", base: v, baseFrom: at.end, baseOrigins: [at], guards: [], fromStore: true, place: v });
    this.recordFlowThrow();
  }
  /** The object that the expression names, where what is stored in it is followed: a variable, or the property of one. */
  private followedBase(e: ts.Expression): { b: number; epoch: number } | undefined {
    let b = this.plainPlace(e);
    if (b === undefined) {
      const of = this.partOf(this.nonNullUnwrap(e)), up = of && this.plainPlace(of.object);
      if (up !== undefined && !isBy(of!.name) && this.isFlowPropBase(up)) b = this.ensurePropPath(up, of!.name, e);
    }
    return b === undefined ? undefined : { b, epoch: this.flowEpoch.get(this.pathOf.get(b)?.base ?? b) ?? 0 };
  }
  /** Records a direct store `b.k = v` in `this.flow` when narrowing is safe (unsafe stores are invalidated by `settle()`). */
  private flowWriteProp({ b, epoch }: { b: number; epoch: number }, k: string, v: number, targetNode: ts.PropertyAccessExpression | ts.ElementAccessExpression, assignNode: ts.Node): void {
    if (!this.flow) return;
    this.recordFlowThrow();
    const up = this.pathOf.get(b), root = up?.base ?? b, q = this.ensurePropPath(b, k, targetNode);
    // (what was known of its properties was so of another thing)
    for (const p of [...this.flow.keys()]) if (this.partOfPlace.get(p)?.[0] === q) this.flow.delete(p);
    if (this.isFlowPropBase(root) && !this.isKept(root) && (this.flowEpoch.get(root) ?? 0) === epoch && this.canStoreNarrowProp(k, targetNode) && (!up || this.isFlowUsedAfter(q, assignNode))) {
      if (up) v = this.storedThere(b, k, v, targetNode, assignNode);
      const baseRef = this.flow.get(root);
      this.flow.set(q, {
        kind: "leaf", base: v, ...(baseRef ? { baseRef } : {}),
        baseFrom: assignNode.end, baseOrigins: [assignNode],
        guards: [], fromStore: true, place: v,
      });
    }
    this.recordFlowThrow();
  }
  /** What `x.a.k` is after `x.a.k = v`: v, or, where `x.a` may have become another thing before that is stored, whatever it has. */
  private storedThere(b: number, k: string, v: number, target: ts.PropertyAccessExpression | ts.ElementAccessExpression, at: ts.Node): number {
    const d = this.temp(at), [x, a] = this.partOfPlace.get(b)!, of = this.read(x, at), has = this.got(this.got(of, a, at), k, at);
    this.emit(["copy", d, v], at);
    const since = { from: target.expression.end, tests: [target.expression] };
    this.againAt(b, at, { place: b, copy: v, until: Infinity, region: [this.flowRoot!], chosen: false, tells: false, flow: true, slices: [since], ...since }, d, (to) => ["copy", to, has], of);
    return d;
  }
  private sameFlowRoot(a: FlowLeaf, b: FlowLeaf): boolean {
    return a.base === b.base && a.baseEntry === b.baseEntry && a.baseRef === b.baseRef &&
      a.baseFrom === b.baseFrom && a.baseOrigins === b.baseOrigins && a.fromStore === b.fromStore;
  }
  private commonGuardPrefix(a: readonly FlowGuard[], b: readonly FlowGuard[]): number {
    const n = Math.min(a.length, b.length);
    let i = 0;
    while (i < n && a[i] === b[i]) i++;
    return i;
  }
  /** Joins multiple `FlowEntry` values for slot `q`, collapsing subsumed and complementary-partition branches back to their parent
   *  before keeping a lazy union (or materializing a single `phi` when above the leaf cap). Returns `undefined` when collapsed to top. */
  private joinFlowEntries(q: number, entries: readonly FlowEntry[], node: ts.Node): FlowEntry | undefined {
    const leaves: FlowLeaf[] = [];
    const pushEntry = (e: FlowEntry): void => {
      if (e.kind === "leaf") { if (!leaves.includes(e)) leaves.push(e); }
      else for (const l of e.leaves) if (!leaves.includes(l)) leaves.push(l);
    };
    for (const e of entries) pushEntry(e);
    let changed = true;
    while (changed) {
      changed = false;
      // 1. Subsumption / dedup: `(root, P) ∪ (root, P ∧ Q) = (root, P)` (what the wider one skips the other skips too)
      for (let i = 0; i < leaves.length; i++) {
        const a = leaves[i]!;
        for (let j = i + 1; j < leaves.length; j++) {
          const b = leaves[j]!;
          if (!this.sameFlowRoot(a, b)) continue;
          const p = this.commonGuardPrefix(a.guards, b.guards);
          const [wide, more] = p === a.guards.length ? [a, b] : [b, a];
          // (what may have run on the one way has not on the other: for something that others may change the two are kept apart)
          if (wide.skip?.length && !wide.skip.every((x) => more.skip?.includes(x)) && this.mayChange(q)) continue;
          if (p === a.guards.length) {
            leaves.splice(j, 1);
            j--;
            changed = true;
          } else if (p === b.guards.length) {
            leaves.splice(i, 1);
            i--;
            changed = true;
            break;
          }
        }
      }
      // 2. Partition collapse: `⋃_{k=0}^{total-1} (parent ∧ split_k) = parent`
      type Group = { parent: FlowEntry | undefined; split: number; total: number; parts: Set<number>; idxs: number[]; sample: FlowLeaf };
      const groups: Group[] = [];
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i]!;
        if (!l.guards.length) continue;
        const last = l.guards.at(-1)!;
        if (!last.split) continue;
        let grp = groups.find((g) => g.split === last.split && g.parent === l.parent && (l.parent !== undefined || this.sameFlowRoot(g.sample, l)));
        if (!grp) groups.push(grp = { parent: l.parent, split: last.split, total: last.total, parts: new Set(), idxs: [], sample: l });
        grp.parts.add(last.part);
        grp.idxs.push(i);
      }
      for (const grp of groups) {
        if (grp.parts.size < grp.total) continue;
        if (!grp.parent) return undefined;
        for (let k = grp.idxs.length - 1; k >= 0; k--) leaves.splice(grp.idxs[k]!, 1);
        pushEntry(grp.parent);
        changed = true;
        break;
      }
    }
    if (!leaves.length) return undefined;
    if (leaves.length === 1) return leaves[0]!;
    const isProp = this.mayChange(q);
    if (isProp) {
      const origins = new Set<ts.Node>();
      for (const l of leaves) for (const o of this.entryOrigins(l)) origins.add(o);
      if (origins.size > 24) return undefined;
    }
    if (leaves.length <= 16) return { kind: "union", leaves };
    // Above leaf cap: materialize once into a single phi leaf.
    const places: number[] = [];
    for (const l of leaves) {
      const p = this.materializeFlow(q, l, node);
      if (!places.includes(p)) places.push(p);
    }
    const phi = places.length === 1 ? places[0]! : this.temp(node);
    if (places.length > 1) for (const p of places) this.emit(["copy", phi, p], node);
    if (!isProp) return { kind: "leaf", base: phi, guards: [], place: phi };
    const origins = [...new Set(leaves.flatMap((l) => this.entryOrigins(l)))];
    const from = Math.min(...leaves.map((l) => this.entryFrom(l)));
    const baseRef = leaves.every((l) => l.baseRef === leaves[0]!.baseRef) ? leaves[0]!.baseRef : undefined;
    const anyStore = leaves.some((l) => this.entryFromStore(l));
    return {
      kind: "leaf", base: phi, ...(baseRef ? { baseRef } : {}),
      baseFrom: from, baseOrigins: origins,
      guards: [], ...(anyStore ? { fromStore: true as const } : {}), place: phi,
    };
  }
  /** Joins two reaching-value maps at a control-flow merge (`null` = unreachable / bottom). */
  private joinEnv(a: FlowEnv | null, b: FlowEnv | null, node: ts.Node): FlowEnv | null {
    return this.joinAllEnvs([a, b], node);
  }
  /** Joins any number of reaching-value maps at once (`null`/`undefined` = unreachable / bottom). */
  private joinAllEnvs(envs: readonly (FlowEnv | null | undefined)[], node: ts.Node): FlowEnv | null {
    const live: FlowEnv[] = [];
    for (const e of envs) if (e) live.push(e);
    if (!live.length) return null;
    if (live.length === 1) return this.cloneEnv(live[0]!);
    let smallest = live[0]!;
    for (let i = 1; i < live.length; i++) if (live[i]!.size < smallest.size) smallest = live[i]!;
    const out: FlowEnv = new Map();
    for (const q of smallest.keys()) {
      const entries: FlowEntry[] = [];
      let allHave = true;
      for (const e of live) {
        const fe = e.get(q);
        if (!fe) { allHave = false; break; }
        entries.push(fe);
      }
      if (!allHave) continue;
      if (entries.every((e) => e === entries[0])) { out.set(q, entries[0]!); continue; }
      const joined = this.joinFlowEntries(q, entries, node);
      if (joined) out.set(q, joined);
    }
    return out;
  }
  private joinWays(a: FlowWays, b: FlowWays, node: ts.Node): FlowWays {
    const out: FlowWays = new Map();
    for (const [k, v] of a) out.set(k, v);
    this.mergeWaysInto(out, b, node);
    return out;
  }
  private mergeWaysInto(dst: FlowWays, src: FlowWays, node: ts.Node, skip?: readonly string[]): void {
    for (const [k, v] of src) {
      if (skip?.includes(k)) continue;
      const prev = dst.get(k);
      dst.set(k, prev ? this.joinEnv(prev, v, node)! : v);
    }
  }
  private addFlowGuard(q: number, prev: FlowEntry | undefined, env: FlowEnv, g: FlowGuard, isProp: boolean): FlowEntry {
    if (!prev) {
      const baseRef = isProp ? env.get(this.pathOf.get(q)!.base) : undefined;
      return { kind: "leaf", base: q, ...(baseRef ? { baseRef } : {}), guards: [g] };
    }
    if (prev.kind === "leaf") {
      return {
        kind: "leaf",
        base: prev.base,
        ...(prev.baseEntry ? { baseEntry: prev.baseEntry } : {}),
        ...(prev.baseRef ? { baseRef: prev.baseRef } : {}),
        ...(prev.baseFrom !== undefined ? { baseFrom: prev.baseFrom } : {}),
        ...(prev.baseOrigins ? { baseOrigins: prev.baseOrigins } : {}),
        guards: [...prev.guards, g],
        parent: prev,
      };
    }
    const baseRef = isProp ? env.get(this.pathOf.get(q)!.base) : undefined;
    return { kind: "leaf", base: 0, baseEntry: prev, ...(baseRef ? { baseRef } : {}), guards: [g], parent: prev };
  }
  private saysOf(paths: readonly Path[]): number | undefined { return paths.flat().some(({ test }) => test[0] === "inst" || (test[0] === "prop" && test[2][0] === "inst")) ? this.saying : undefined; }
  /** Lazily records `facts` (from evaluating `tests`) onto a copy of `env`, skipping any slot assigned inside `tests`. */
  private narrowEnvByFacts(env: FlowEnv, facts: Facts, tests: readonly ts.Node[], split = 0, part = 0, total = 0): FlowEnv {
    if (!facts.size) return this.cloneEnv(env);
    const out = this.cloneEnv(env), n = tests[0]!;
    for (const [q, paths] of facts) {
      const isLocal = this.isFlowLocal(q);
      const isProp = !isLocal && this.isFlowProp(q), isKept = !isLocal && !isProp && this.isKept(q);
      if (!isLocal && !isProp && !isKept) continue;
      const base = isProp ? this.pathOf.get(q)!.base : q;
      // (`x ??= v` asks the very thing that it assigns, and before it does. And where all that is known is of the value that it got in the test, it got no other there)
      const said = paths.flat(), given = said.length && said.every((t) => t.given === said[0]!.given) ? said[0]!.given : undefined;
      if (this.assignments(base).some((a) => a !== given && tests.some((t) => a !== bare(t as ts.Expression) && inside(a, t)))) continue;
      if (!this.isFlowUsedAfter(q, n) && !this.isChoice(q)) continue;
      // (what constants have kept comes first, one after the other: where something has been stored since then, what is known now stays)
      const stood = (at: ts.Node): { stood?: () => number } => (isProp && this.pathOf.get(q)!.names.length > 1 ? { stood: this.stoodThere(q, out, at) } : {});
      const kept = [...new Set(said.flatMap((t) => t.through ?? []))];
      for (const init of kept) {
        const those = paths.map((path) => path.filter((t) => t.through === init));
        if (those.every((path) => path.length)) out.set(q, this.addFlowGuard(q, out.get(q), env, { split: 0, part, total, paths: those, tests: [...tests], from: n.end, through: { from: Math.min(...those.flat().map((t) => t.from ?? 0)), init }, ...stood(n) }, isProp));
      }
      if (kept.length) continue;
      const since = isProp || isKept ? Math.min(...paths.flat().map((t) => t.from ?? 0)) : 0;
      const isTotal = split !== 0 && paths.every((p) => p.every(({ test: t }) => t[0] !== "has" && t[0] !== "tag" && t[0] !== "number" && t[0] !== "prop" && t[0] !== "there"));
      const rawProp = isProp ? this.lastPathNode.get(q) : undefined;
      // (a function that is asked for the test has it elsewhere in the text)
      const propNode = rawProp && rawProp.end <= since && tests.some((t) => inside(rawProp, t)) ? rawProp : undefined;
      const g: FlowGuard = { split: isTotal ? split : 0, part, total, paths, tests: [...tests], from: since, ...(propNode ? { propNode } : {}), ...stood(propNode ?? n) };
      out.set(q, this.addFlowGuard(q, env.get(q), env, g, isProp));
    }
    return out;
  }
  /** What stands at the place now, for when somebody asks. */
  private stoodThere(q: number, env: FlowEnv, node: ts.Node): () => number {
    const [b, k] = this.partOfPlace.get(q)!, by = this.variablesBy.get(k), then: FlowEnv = new Map();
    for (const p of [q, b, this.pathOf.get(q)!.base, ...(by ? [this.variable(by.s)] : [])]) { const known = env.get(p); if (known) then.set(p, known); }
    let d: number | undefined;
    return () => {
      if (d === undefined) { const now = this.flow; this.flow = then; d = this.standsNow(q, node); this.flow = now; }
      return d;
    };
  }
  /** Applies a nullish (`??` / `??=`) test on expression `e` to `env`. */
  private narrowEnvNullish(env: FlowEnv, e: ts.Expression, wantNullish: boolean, split = 0, part = 0, total = 0): FlowEnv {
    const u = this.nonNullUnwrap(e);
    const q = this.refinable(u);
    if (q === undefined) return this.cloneEnv(env);
    const isUndef: Test = ["typeof", "undefined"], isNull: Test = ["same", this.nullVal(u)];
    const from = u.end;
    const facts: Facts = new Map([[q, wantNullish ? [[{ test: isNull, truth: true, from }], [{ test: isUndef, truth: true, from }]]
      : [[{ test: isNull, truth: false, from }, { test: isUndef, truth: false, from }]]]]);
    return this.narrowEnvByFacts(env, facts, [e], split, part, total);
  }
  /** Lowers condition expression `e` once and returns its value plus the reaching states for the truthy and falsy outcomes. */
  private condSplit(e: ts.Expression): { val: number; t: FlowEnv | null; f: FlowEnv | null } {
    this.lastCond = undefined;
    const val = this.expr(e);
    if (!this.flow || !this.flowLive) return { val, t: null, f: null };
    const lc = this.lastCond as { node: ts.Expression; t: FlowEnv | null; f: FlowEnv | null } | undefined;
    if (lc && lc.node === e) {
      this.lastCond = undefined;
      return { val, t: lc.t, f: lc.f };
    }
    this.lastCond = undefined;
    const after = this.flow, split = ts.isCallExpression(this.nonNullUnwrap(e)) ? 0 : ++this.flowSplitId;
    return {
      val,
      t: this.narrowEnvByFacts(after, this.facts(e, true), [e], split, 0, 2),
      f: this.narrowEnvByFacts(after, this.facts(e, false), [e], split, 1, 2),
    };
  }
  /** Allocates deferred loop-header phi places for local variables in `entry` modified inside `loopNode`
   *  (property mutations inside the loop are invalidated by `settle()`). */
  private openLoopPhis(entry: FlowEnv, loopNode: ts.Node): { header: FlowEnv; phis: { q: number; phi: number }[] } {
    const header: FlowEnv = new Map(), phis: { q: number; phi: number }[] = [];
    for (const [q, fe] of entry) {
      if (this.pathOf.has(q)) {
        const { base } = this.pathOf.get(q)!;
        if (this.assignments(base).some((a) => inside(a, loopNode))) continue;
        header.set(q, fe);
      } else if (!this.isKept(q) && this.assignments(q).some((a) => inside(a, loopNode))) {
        // When every write to an initialized block-scoped local is inside this loop and nothing narrows it before entry,
        // its raw place `q` already holds the exact loop-header union (preserving `places[q].goal` and consequence chains). Where the
        // loop goes on only with some of what it stores (`while ((m = m.next))`), that union is less than the place holds.
        const decl = this.declaredAt.get(q);
        if (fe.kind === "leaf" && !fe.guards.length && decl && ts.isVariableDeclaration(decl) && decl.initializer !== undefined &&
          (ts.getCombinedNodeFlags(decl) & ts.NodeFlags.BlockScoped) !== 0 && this.assignments(q).every((a) => inside(a, loopNode)) && !leavesInside(loopNode) && !this.isLessIn(q, loopNode)) {
          continue;
        }
        const phi = this.temp(loopNode);
        this.emit(["copy", phi, this.materializeFlow(q, fe, loopNode)], loopNode);
        header.set(q, { kind: "leaf", base: phi, guards: [], place: phi });
        phis.push({ q, phi });
      } else {
        header.set(q, fe);
      }
    }
    return { header, phis };
  }
  /** Does TypeScript know more of the variable somewhere in there than what it is declared as? */
  private isLessIn(q: number, loop: ts.Node): boolean {
    const d = this.declaredAt.get(q);
    const less = (n: ts.Identifier): boolean => { const s = this.symbol(n); return s !== undefined && key(s) === d && this.typeOf(n) !== this.checker.getTypeOfSymbol(s); };
    const walk = (n: ts.Node): boolean => (ts.isIdentifier(n) ? less(n) : ts.forEachChild(n, (c) => walk(c) || undefined) ?? false);
    return walk(loop);
  }
  /** Closes loop-header phis with back-edge values from `back` (`null` if the back-edge is unreachable). */
  private closeLoopPhis(phis: readonly { q: number; phi: number }[], back: FlowEnv | null, loopNode: ts.Node): void {
    if (!back || !phis.length) return;
    for (const { q, phi } of phis) {
      const b = back.get(q);
      if (b) {
        if (b.kind === "leaf" && b.base === phi && !b.guards.length) continue;
        const bp = this.materializeFlow(q, b, loopNode);
        if (bp !== phi) this.emit(["copy", phi, bp], loopNode);
      } else {
        this.emit(["copy", phi, q], loopNode);
      }
    }
  }

  // ----- array bounds-checked indexing -----

  /** Plain variable or `this` place without side-effecting property reads. */
  private plainPlace(e: ts.Expression): number | undefined {
    e = this.nonNullUnwrap(e);
    if (e.kind === K.ThisKeyword) return this.self;
    const s = ts.isIdentifier(e) ? this.symbol(e) : undefined;
    return s && this.inProgram(s) ? this.variables.get(key(s)) : undefined;
  }
  /** Receiver reference for an array bound (`xs`, `base.prop`, `base["prop"]`, `base.#prop` without loose/prototype accessors). */
  private arrRefOf(e: ts.Expression): ArrRef | undefined {
    e = this.nonNullUnwrap(e);
    if (ts.isPropertyAccessExpression(e) && !ts.isOptionalChain(e)) {
      const prop = this.nameOf(e.name);
      if (prop === undefined || prop === "__proto__" || this.looseAccessors.has(prop) || this.everywhere.has(prop) || this.libraryPath(e) !== undefined) return undefined;
      const base = this.plainPlace(e.expression);
      return base === undefined ? undefined : { base, prop, key: `${base}.${prop}` };
    }
    if (ts.isElementAccessExpression(e) && !ts.isOptionalChain(e)) {
      const prop = this.named(e.argumentExpression);
      if (prop === undefined || prop === "__proto__" || this.looseAccessors.has(prop) || this.everywhere.has(prop) || this.libraryPath(e) !== undefined) return undefined;
      const base = this.plainPlace(e.expression);
      return base === undefined ? undefined : { base, prop, key: `${base}.${prop}` };
    }
    const base = this.plainPlace(e);
    return base === undefined ? undefined : { base, key: `${base}` };
  }
  private parseLenOf(e: ts.Expression): { arr: ArrRef; at: ts.Node; recv: ts.Expression } | undefined {
    e = this.nonNullUnwrap(e);
    if (ts.isPropertyAccessExpression(e) && !ts.isOptionalChain(e) && ts.isIdentifier(e.name) && e.name.text === "length") {
      const arr = this.arrRefOf(e.expression);
      return arr && { arr, at: e, recv: e.expression };
    }
    if (ts.isElementAccessExpression(e) && !ts.isOptionalChain(e) && this.named(e.argumentExpression) === "length") {
      const arr = this.arrRefOf(e.expression);
      return arr && { arr, at: e, recv: e.expression };
    }
    return undefined;
  }
  /** Recognizes `arr.m(...)` and `arr["m"](...)` (unwrapping parens and `!`, excluding optional chains). */
  private parseMethodCall(e: ts.Expression, names: readonly string[]): { call: ts.CallExpression; arr: ArrRef; recv: ts.Expression; name: string } | undefined {
    e = this.nonNullUnwrap(e);
    if (!ts.isCallExpression(e) || ts.isOptionalChain(e)) return undefined;
    const c = this.nonNullUnwrap(e.expression);
    let name: string | undefined;
    let recv: ts.Expression | undefined;
    if (ts.isPropertyAccessExpression(c) && !ts.isOptionalChain(c) && ts.isIdentifier(c.name)) { name = c.name.text; recv = c.expression; }
    else if (ts.isElementAccessExpression(c) && !ts.isOptionalChain(c)) { name = this.named(c.argumentExpression); recv = c.expression; }
    if (name === undefined || recv === undefined || !names.includes(name)) return undefined;
    const arr = this.arrRefOf(recv);
    return arr && { call: e, arr, recv, name };
  }
  /** Lazy guard inhabited if `baseExpr.prop` may be read through an accessor or from outside. */
  private unsteadyGuard(fn: number, baseExpr: ts.Expression, prop: string, node: ts.Node): Guard {
    let g: number | undefined;
    return () => {
      if (g === undefined) {
        const basePlace = this.valueOf.get(baseExpr);
        if (basePlace === undefined) return -1;
        this.writing(fn, () => {
          const any = this.temp(node);
          for (const u of this.unsteady(basePlace, prop, node)) this.emit(["copy", any, u], node);
          g = any;
        });
      }
      return g!;
    };
  }
  /** Lazy guards inhabited if `arrExpr` is not a real program Array, has an own `methodName`, or comes from an unsteady property. */
  private realArrayGuards(fn: number, arrExpr: ts.Expression, node: ts.Node, methodName?: string, allowStr?: boolean): Guard[] | undefined {
    if (this.proxies || this.relinks || (methodName !== undefined && this.everywhere.has(methodName))) return undefined;
    let g: number | undefined;
    const combined: Guard = () => {
      if (g === undefined) {
        const q = this.valueOf.get(arrExpr);
        if (q === undefined) return -1;
        this.writing(fn, () => {
          const bad = this.temp(node);
          if (!allowStr) {
            this.emit(["assume", bad, q, ["arr"], false], node);
          } else {
            const notArr = this.temp(node);
            this.emit(["assume", notArr, q, ["arr"], false], node);
            this.emit(["assume", bad, notArr, ["typeof", "string"], false], node);
          }
          this.emit(["assume", bad, q, ["made", "outside"], true], node);
          if (methodName !== undefined) this.emit(["own", bad, q, methodName], node);
          g = bad;
        });
      }
      return g!;
    };
    const gs: Guard[] = [combined];
    const u = this.nonNullUnwrap(arrExpr);
    if (ts.isPropertyAccessExpression(u) || ts.isElementAccessExpression(u)) {
      const prop = ts.isPropertyAccessExpression(u) ? this.nameOf(u.name) : this.named(u.argumentExpression);
      if (prop !== undefined) gs.push(this.unsteadyGuard(fn, u.expression, prop, node));
    }
    return gs;
  }
  /** Lazy guard inhabited if `expr` may hold a non-number value. */
  private nonNumGuard(fn: number, expr: ts.Expression, node: ts.Node): Guard { return this.notGuard(fn, expr, ["typeof", "number"], node); }
  private notGuard(fn: number, expr: ts.Expression, is: Test, node: ts.Node): Guard {
    let g: number | undefined;
    return () => {
      if (g === undefined) {
        const q = this.valueOf.get(expr);
        if (q === undefined) return -1;
        this.writing(fn, () => {
          const bad = this.temp(node);
          this.emit(["assume", bad, q, is, false], node);
          g = bad;
        });
      }
      return g!;
    };
  }
  /** Visits `b` and all ancestor bounds reachable via `parent` and `also`. */
  private eachBound(b: Bound, f: (cur: Bound) => void): void {
    const seen = new Set<Bound>(), stack: Bound[] = [b];
    while (stack.length) {
      const cur = stack.pop()!;
      if (seen.has(cur)) continue;
      seen.add(cur);
      f(cur);
      if (cur.parent) stack.push(cur.parent);
      if (cur.also) stack.push(cur.also);
    }
  }
  private parseConstNonNegInt(e: ts.Expression): number | undefined {
    const c = this.constantOf(e);
    return typeof c === "number" && Number.isSafeInteger(c) && c >= 0 ? c : undefined;
  }
  /** Interprocedural summary: returns the parameter indices that must be non-negative integers for every normal return
   *  of `fn` to be a non-negative integer (or `null` if `fn` may fall off the end, return `undefined`, or return a negative/fractional number). */
  private fnNonNegReturn(fn: ts.FunctionLikeDeclaration, active = new Set<ts.FunctionLikeDeclaration>()): { reqParams: readonly number[] } | null {
    const cached = this.fnNonNegReturnCache.get(fn);
    if (cached !== undefined) return cached;
    if (active.has(fn) || !fn.body || modified(fn, K.AsyncKeyword) || fn.asteriskToken) return null;
    if (ts.isBlock(fn.body) && !this.leaves(fn.body)) { this.fnNonNegReturnCache.set(fn, null); return null; }
    active.add(fn);
    const paramIdx = new Map<ts.Declaration, number>();
    fn.parameters.forEach((p, idx) => {
      if (ts.isIdentifier(p.name) && !p.dotDotDotToken && !(this.assigned.get(p)?.length)) paramIdx.set(p, idx);
    });
    const candidates: ts.VariableDeclaration[] = [];
    const returns: ts.Expression[] = [];
    let bareReturn = false;
    const scan = (n: ts.Node): void => {
      if (isFunction(n) || ts.isClassLike(n) || ts.isModuleDeclaration(n)) return;
      if (ts.isReturnStatement(n)) {
        if (!n.expression) bareReturn = true;
        else returns.push(n.expression);
      } else if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && ts.isVariableDeclarationList(n.parent) && (n.parent.flags & ts.NodeFlags.BlockScoped) !== 0) {
        const s = this.checker.getSymbolAtLocation(n.name);
        if (s && key(s) === n && (s.declarations?.length ?? 0) === 1 && (this.assigned.get(n) ?? []).every((a) => owner(a) === fn)) candidates.push(n);
      }
      ts.forEachChild(n, scan);
    };
    if (ts.isBlock(fn.body)) ts.forEachChild(fn.body, scan);
    else returns.push(fn.body);
    if (bareReturn || !returns.length) { active.delete(fn); this.fnNonNegReturnCache.set(fn, null); return null; }
    const localDeps = new Map<ts.Declaration, Set<number>>();
    const exprDeps = (e: ts.Expression, self: ts.Declaration | undefined): Set<number> | undefined => {
      e = bare(e);
      if (ts.isNumericLiteral(e)) { const n = Number(e.text); return Number.isSafeInteger(n) && n >= 0 ? new Set() : undefined; }
      if (ts.isIdentifier(e)) {
        const s = this.symbol(e), d = s && this.inProgram(s) ? key(s) : undefined;
        if (d === undefined) return undefined;
        if (d === self) return new Set();
        const pi = paramIdx.get(d);
        if (pi !== undefined) return new Set([pi]);
        const ld = localDeps.get(d);
        return ld ? new Set(ld) : undefined;
      }
      if (ts.isBinaryExpression(e)) {
        if (e.operatorToken.kind === K.PlusToken) {
          const l = exprDeps(e.left, self), r = exprDeps(e.right, self);
          return l && r ? new Set([...l, ...r]) : undefined;
        }
        if (e.operatorToken.kind === K.GreaterThanGreaterThanGreaterThanToken && this.constantOf(e.right) === 0) return new Set();
      }
      if (ts.isConditionalExpression(e)) {
        const t = exprDeps(e.whenTrue, self), f = exprDeps(e.whenFalse, self);
        return t && f ? new Set([...t, ...f]) : undefined;
      }
      if (ts.isCallExpression(e) && !ts.isOptionalChain(e) && !e.arguments.some(ts.isSpreadElement)) {
        const target = this.calledByName(e, e.arguments.length);
        if (target) {
          const sub = this.fnNonNegReturn(target, active);
          if (sub) {
            const out = new Set<number>();
            for (const req of sub.reqParams) {
              if (req >= e.arguments.length) return undefined;
              const ad = exprDeps(e.arguments[req]!, self);
              if (!ad) return undefined;
              for (const x of ad) out.add(x);
            }
            return out;
          }
        }
      }
      return undefined;
    };
    const assignDeps = (a: ts.Node, d: ts.Declaration): Set<number> | undefined => {
      const p = a.parent;
      if (ts.isPostfixUnaryExpression(p) || ts.isPrefixUnaryExpression(p)) return p.operand === a && p.operator === K.PlusPlusToken ? new Set() : undefined;
      if (ts.isBinaryExpression(p) && p.left === a && (p.operatorToken.kind === K.PlusEqualsToken || p.operatorToken.kind === K.EqualsToken)) return exprDeps(p.right, d);
      return undefined;
    };
    let changed = true;
    while (changed) {
      changed = false;
      for (const d of candidates) {
        const init = exprDeps(d.initializer!, undefined);
        if (!init) continue;
        const deps = new Set(init);
        let ok = true;
        for (const a of this.assigned.get(d) ?? []) {
          const ad = assignDeps(a, d);
          if (!ad) { ok = false; break; }
          for (const x of ad) deps.add(x);
        }
        if (!ok) continue;
        const prev = localDeps.get(d);
        if (!prev || prev.size !== deps.size || [...deps].some((x) => !prev.has(x))) { localDeps.set(d, deps); changed = true; }
      }
    }
    const req = new Set<number>();
    let ok = true;
    for (const r of returns) {
      const rd = exprDeps(r, undefined);
      if (!rd) { ok = false; break; }
      for (const x of rd) req.add(x);
    }
    active.delete(fn);
    const res = ok ? { reqParams: [...req].sort((a, b) => a - b) } : null;
    this.fnNonNegReturnCache.set(fn, res);
    return res;
  }
  /** Greatest fixed point over local `let`/`const` declarations in `scope` proved to hold only non-negative integers (or `+Infinity`),
   *  including real array/string/TypedArray `.length` and interprocedural calls proved by `fnNonNegReturn`. (Each is taken to be one until
   *  something else is put into it: what is read of a variable has been put there before, so `let j = i; ... i = j` rest on each other.) */
  private computeNonNegInts(scope: ts.Node): ReadonlyMap<ts.Declaration, { guards: readonly Guard[]; needsProtoSafe: boolean }> {
    const canGuard = scope === this.flowRoot;
    const cacheKey = `${canGuard ? this.fn : -1}:${scope.pos}:${scope.end}`;
    const cached = this.nonNegIntCache.get(cacheKey);
    if (cached) return cached;
    const candidates: ts.VariableDeclaration[] = [];
    const walk = (n: ts.Node): void => {
      if (isFunction(n) || ts.isClassLike(n) || ts.isModuleDeclaration(n)) return;
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && ts.isVariableDeclarationList(n.parent) && (n.parent.flags & ts.NodeFlags.BlockScoped) !== 0) {
        if (!(ts.isVariableStatement(n.parent.parent) && modified(n.parent.parent, K.ExportKeyword))) {
          const s = this.checker.getSymbolAtLocation(n.name);
          if (s && key(s) === n && (s.declarations?.length ?? 0) === 1 && (this.assigned.get(n) ?? []).every((a) => owner(a) === scope)) candidates.push(n);
        }
      }
      ts.forEachChild(n, walk);
    };
    ts.forEachChild(scope, walk);
    const fnId = this.fn;
    const selfPlace = this.self;
    type Info = { guards: Guard[]; needsProtoSafe: boolean };
    const known = new Map<ts.Declaration, Info>();
    // Per-iteration `for (let ...)` variables that are immutable inside `scope` inherit guard-free non-negative integer facts.
    for (let p = scope.parent; p; p = p.parent) {
      if (!ts.isForStatement(p) || !inside(scope, p.statement) || !p.initializer || !ts.isVariableDeclarationList(p.initializer)) continue;
      const loopOwner = owner(p);
      if (!loopOwner) continue;
      let outerNonNegs: ReadonlyMap<ts.Declaration, { guards: readonly Guard[]; needsProtoSafe: boolean }> | undefined;
      for (const d of p.initializer.declarations) {
        if (!this.isImmutableForLet(d, scope)) continue;
        outerNonNegs ??= this.computeNonNegInts(loopOwner);
        const info = outerNonNegs.get(d);
        if (info && !info.guards.length && !info.needsProtoSafe) known.set(d, { guards: [], needsProtoSafe: false });
      }
    }
    const mergeInfo = (a: Info, b: Info): Info => ({
      guards: [...a.guards, ...b.guards.filter((g) => !a.guards.includes(g))],
      needsProtoSafe: a.needsProtoSafe || b.needsProtoSafe,
    });
    const methodCallTarget = (call: ts.CallExpression): { fn: ts.MethodDeclaration; guards: Guard[] } | undefined => {
      if (!canGuard || ts.isOptionalChain(call) || call.arguments.some(ts.isSpreadElement)) return undefined;
      const callee = bare(call.expression);
      let mName: string | undefined;
      if (ts.isPropertyAccessExpression(callee) && !ts.isOptionalChain(callee) && bare(callee.expression).kind === K.ThisKeyword) mName = this.nameOf(callee.name);
      else if (ts.isElementAccessExpression(callee) && !ts.isOptionalChain(callee) && bare(callee.expression).kind === K.ThisKeyword) mName = this.named(callee.argumentExpression);
      if (mName === undefined) return undefined;
      const enclFn = ts.findAncestor(call, (n) => isFunction(n) && !ts.isArrowFunction(n));
      if (!enclFn || !ts.isClassLike(enclFn.parent) || modified(enclFn, K.StaticKeyword)) return undefined;
      const cls = enclFn.parent, clsId = this.classOf.get(cls);
      if (clsId === undefined) return undefined;
      const ms = this.membersOf(cls).get(mName);
      if (!ms || ms.length !== 1 || !ts.isMethodDeclaration(ms[0]!) || !ms[0]!.body || this.hasAccessor(cls, mName)) return undefined;
      const copies = this.copiesOf(clsId);
      let g: number | undefined;
      const guard: Guard = () => {
        if (g === undefined) this.writing(fnId, () => {
          const bad = this.temp(call);
          this.emit(["assume", bad, selfPlace, ["inst", this.placeOfAny(copies, call)], false], call);
          this.emit(["own", bad, selfPlace, mName!], call);
          g = bad;
        });
        return g!;
      };
      return { fn: ms[0]!, guards: [guard] };
    };
    // (the guards of a place are the same ones each time that it is asked for)
    const asked = new Map<ts.Node, unknown>(), once = <T>(n: ts.Node, make: () => T): T => { if (!asked.has(n)) asked.set(n, make()); return asked.get(n) as T; };
    const exprInfo = (e: ts.Expression): Info | undefined => {
      e = bare(e);
      if (ts.isNumericLiteral(e)) { const n = Number(e.text); return Number.isSafeInteger(n) && n >= 0 ? { guards: [], needsProtoSafe: false } : undefined; }
      if (ts.isIdentifier(e)) {
        const s = this.symbol(e), d = s && this.inProgram(s) ? key(s) : undefined;
        if (d === undefined) return undefined;
        const hit = known.get(d);
        return hit ? { guards: [...hit.guards], needsProtoSafe: hit.needsProtoSafe } : undefined;
      }
      if (ts.isBinaryExpression(e)) {
        if (e.operatorToken.kind === K.PlusToken) {
          const l = exprInfo(e.left), r = exprInfo(e.right);
          return l && r ? mergeInfo(l, r) : undefined;
        }
        if (e.operatorToken.kind === K.GreaterThanGreaterThanGreaterThanToken && this.constantOf(e.right) === 0) return { guards: [], needsProtoSafe: false };
      }
      if (ts.isConditionalExpression(e)) {
        const t = exprInfo(e.whenTrue), f = exprInfo(e.whenFalse);
        return t && f ? mergeInfo(t, f) : undefined;
      }
      // `arr.length` on a real Array or string is always a non-negative integer.
      if (canGuard) {
        const e2 = this.nonNullUnwrap(e);
        const recv = ts.isPropertyAccessExpression(e2) && !ts.isOptionalChain(e2) && ts.isIdentifier(e2.name) && e2.name.text === "length" ? e2.expression
          : ts.isElementAccessExpression(e2) && !ts.isOptionalChain(e2) && this.named(e2.argumentExpression) === "length" ? e2.expression
          : undefined;
        if (recv) {
          const gs = once(e2, () => this.realArrayGuards(fnId, recv, e2, undefined, true));
          if (gs) return { guards: gs, needsProtoSafe: false };
        }
      }
      if (ts.isCallExpression(e) && !ts.isOptionalChain(e) && !e.arguments.some(ts.isSpreadElement)) {
        const fnDecl = this.calledByName(e, e.arguments.length);
        const meth = fnDecl ? undefined : once(e, () => methodCallTarget(e));
        const target = fnDecl ?? meth?.fn;
        if (target) {
          const sum = this.fnNonNegReturn(target);
          if (sum) {
            let acc: Info = { guards: meth ? [...meth.guards] : [], needsProtoSafe: meth !== undefined };
            for (const req of sum.reqParams) {
              if (req >= e.arguments.length) return undefined;
              const ai = exprInfo(e.arguments[req]!);
              if (!ai) return undefined;
              acc = mergeInfo(acc, ai);
            }
            return acc;
          }
        }
      }
      return undefined;
    };
    const assignInfo = (a: ts.Node): Info | undefined => {
      const p = a.parent;
      if (ts.isPostfixUnaryExpression(p) || ts.isPrefixUnaryExpression(p)) return p.operand === a && p.operator === K.PlusPlusToken ? { guards: [], needsProtoSafe: false } : undefined;
      if (ts.isBinaryExpression(p) && p.left === a && (p.operatorToken.kind === K.PlusEqualsToken || p.operatorToken.kind === K.EqualsToken)) return exprInfo(p.right);
      return undefined;
    };
    const allInfo = (d: ts.VariableDeclaration): Info | undefined => {
      let acc = exprInfo(d.initializer!);
      for (const a of this.assigned.get(d) ?? []) { const is = acc && assignInfo(a); acc = is && mergeInfo(acc!, is); }
      return acc;
    };
    for (const d of candidates) known.set(d, { guards: [], needsProtoSafe: false });
    for (let changed = true; changed;) {
      changed = false;
      for (const d of candidates) if (known.has(d) && !allInfo(d)) changed = known.delete(d);
    }
    // (what one of them rests on, those rest on that got something of it)
    for (let changed = true; changed;) {
      changed = false;
      for (const [d, prev] of known) {
        const acc = candidates.includes(d as ts.VariableDeclaration) ? allInfo(d as ts.VariableDeclaration)! : prev;
        if (prev.guards.length === acc.guards.length && prev.needsProtoSafe === acc.needsProtoSafe) continue;
        known.set(d, acc);
        changed = true;
      }
    }
    this.nonNegIntCache.set(cacheKey, known);
    return known;
  }
  private parseNonNegIndex(e: ts.Expression, nonNegs: ReadonlyMap<ts.Declaration, { guards: readonly Guard[]; needsProtoSafe: boolean }>): { idx: number; offset: number; offsetVar?: number; deps: number[]; guards: readonly Guard[]; needsProtoSafe: boolean } | undefined {
    e = bare(e);
    const asVar = (x: ts.Expression): { q: number; guards: readonly Guard[]; needsProtoSafe: boolean } | undefined => {
      x = bare(x);
      if (!ts.isIdentifier(x)) return undefined;
      const s = this.symbol(x), d = s && this.inProgram(s) ? key(s) : undefined;
      const info = d ? nonNegs.get(d) : undefined;
      const q = info ? this.variables.get(d!) : undefined;
      return q !== undefined && info ? { q, guards: info.guards, needsProtoSafe: info.needsProtoSafe } : undefined;
    };
    const v = asVar(e);
    if (v !== undefined) return { idx: v.q, offset: 0, deps: [v.q], guards: v.guards, needsProtoSafe: v.needsProtoSafe };
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === K.PlusToken) {
      const lv = asVar(e.left), rv = asVar(e.right);
      if (lv !== undefined && rv !== undefined) return { idx: lv.q, offset: 0, offsetVar: rv.q, deps: [lv.q, rv.q], guards: [...lv.guards, ...rv.guards], needsProtoSafe: lv.needsProtoSafe || rv.needsProtoSafe };
      const lc = this.parseConstNonNegInt(e.left), rc = this.parseConstNonNegInt(e.right);
      if (lv !== undefined && rc !== undefined) return { idx: lv.q, offset: rc, deps: [lv.q], guards: lv.guards, needsProtoSafe: lv.needsProtoSafe };
      if (rv !== undefined && lc !== undefined) return { idx: rv.q, offset: lc, deps: [rv.q], guards: rv.guards, needsProtoSafe: rv.needsProtoSafe };
    }
    return undefined;
  }
  private boundLive(b: Bound, pos: number): boolean {
    let ok = true;
    this.eachBound(b, (cur) => {
      if (!ok) return;
      if (pos > cur.arrUntil) { ok = false; return; }
      if (cur.spec.kind === "lt" && pos > cur.spec.idxUntil) ok = false;
      if (cur.spec.kind === "le" && pos > cur.spec.varUntil) ok = false;
      if (cur.spec.kind === "writeLe" && pos > cur.spec.idxUntil) ok = false;
      if (cur.spec.kind === "decLt" && pos > cur.spec.varUntil) ok = false;
      if (cur.spec.kind === "copyOf" && pos > cur.spec.srcUntil) ok = false;
      if (cur.spec.kind === "lenLe" && pos > cur.spec.otherUntil) ok = false;
    });
    return ok;
  }
  private boundsOf(c: ts.Expression, truth: boolean, tests: readonly ts.Node[], region: readonly ts.Node[]): Bound[] {
    if (!region.length) return [];
    const scope = owner(c);
    if (!scope) return [];
    const nonNegs = this.computeNonNegInts(scope), out: Bound[] = [];
    const addLt = (arr: ArrRef, from: number, info: { idx: number; offset: number; offsetVar?: number; deps: number[]; guards?: readonly Guard[]; needsProtoSafe?: boolean }, parent?: Bound): void => {
      const au = this.holds(arr.base, tests, region);
      if (au === undefined) return;
      const arrUntil = parent ? Math.min(parent.arrUntil, au) : au;
      let idxUntil = Infinity;
      for (const dep of info.deps) { const u = this.holds(dep, tests, region); if (u === undefined) return; idxUntil = Math.min(idxUntil, u); }
      out.push({ arr, arrUntil, from, tests, region, ...(parent ? { parent } : {}), ...(info.guards?.length ? { guards: info.guards } : {}), ...(info.needsProtoSafe ? { needsProtoSafe: true } : {}), spec: { kind: "lt", idx: info.idx, offset: info.offset, ...(info.offsetVar !== undefined ? { offsetVar: info.offsetVar } : {}), idxUntil } });
    };
    const addMin = (arr: ArrRef, from: number, min: number, parent?: Bound): void => {
      if (min < 1) return;
      const au = this.holds(arr.base, tests, region);
      if (au !== undefined) out.push({ arr, arrUntil: parent ? Math.min(parent.arrUntil, au) : au, from, tests, region, ...(parent ? { parent } : {}), spec: { kind: "minLen", min } });
    };
    const addVarMin = (u: number, from: number, min: number, requireNonNeg = false): void => {
      if (min < 1) return;
      for (const parent of this.bounds) {
        if (parent.mayBeNaN || parent.spec.kind !== "le" || parent.spec.varPlace !== u || !parent.spec.isInt || !this.boundLive(parent, from)) continue;
        if (requireNonNeg && !parent.spec.nonNeg) continue;
        const au = this.holds(parent.arr.base, tests, region);
        if (au === undefined) continue;
        const arrUntil = Math.min(parent.arrUntil, au);
        out.push({ arr: parent.arr, arrUntil, from, tests, region, parent, spec: { kind: "minLen", min } });
        out.push({ arr: parent.arr, arrUntil, from, tests, region, parent, spec: { kind: "varMin", varPlace: u, min } });
      }
    };
    const addWriteLe = (arr: ArrRef, from: number, q: number, parent?: Bound): void => {
      const au = this.holds(arr.base, tests, region), iu = this.holds(q, tests, region);
      if (au === undefined || iu === undefined) return;
      const arrUntil = parent ? Math.min(parent.arrUntil, au) : au;
      out.push({ arr, arrUntil, from, tests, region, ...(parent ? { parent } : {}), spec: { kind: "writeLe", idx: q, idxUntil: iu } });
    };
    const addLenLe = (smaller: { arr: ArrRef; recv: ts.Expression; at: ts.Node }, larger: { arr: ArrRef; recv: ts.Expression; at: ts.Node }): void => {
      if (smaller.arr.key === larger.arr.key) return;
      const gs = this.realArrayGuards(this.fn, smaller.recv, smaller.at, undefined, true);
      const au = this.holds(larger.arr.base, tests, region), ou = this.holds(smaller.arr.base, tests, region);
      if (gs && au !== undefined && ou !== undefined) {
        out.push({ arr: larger.arr, arrUntil: au, from: Math.max(smaller.at.end, larger.at.end), tests, region, guards: gs, noGrow: {}, spec: { kind: "lenLe", other: smaller.arr, otherUntil: ou } });
      }
    };
    const go = (e: ts.Expression, t: boolean): void => {
      e = bare(e);
      if (ts.isPrefixUnaryExpression(e) && e.operator === K.ExclamationToken) { go(e.operand, !t); return; }
      if (ts.isBinaryExpression(e)) {
        const op = e.operatorToken.kind;
        if (op === K.AmpersandAmpersandToken && t) { go(e.left, true); go(e.right, true); return; }
        if (op === K.BarBarToken && !t) { go(e.left, false); go(e.right, false); return; }
        // Direct comparisons against `arr.length`: `a < b` (t), `b > a` (t), `a >= b` (!t), `b <= a` (!t).
        // Negated forms are sound only when neither side can be NaN (`nonNegInt` / constant vs real array `.length`).
        // For writes, negative/fractional/NaN numbers never create holes, so any plain variable `q <= arr.length` is sound.
        const checkLt = (smaller: ts.Expression, larger: ts.Expression, positive: boolean): void => {
          const len = this.parseLenOf(larger);
          if (len) {
            const info = this.parseNonNegIndex(smaller, nonNegs);
            if (info) { addLt(len.arr, len.at.end, info); return; }
            const k = this.parseConstNonNegInt(smaller);
            if (k !== undefined) { addMin(len.arr, len.at.end, k + 1); return; }
            const otherLen = this.parseLenOf(smaller);
            if (otherLen && otherLen.arr.key !== len.arr.key) { addLenLe(otherLen, len); return; }
            const q = this.plainPlace(smaller);
            if (q !== undefined) addWriteLe(len.arr, len.at.end, q);
            return;
          }
          // `k < u` (`k >= 0`) where `u <= arr.length` (exact integer) proves `u >= k + 1` and `arr.length >= k + 1`.
          const kLower = this.parseConstNonNegInt(smaller);
          if (kLower !== undefined) {
            const uq = this.plainPlace(larger);
            if (uq !== undefined) addVarMin(uq, larger.end, kLower + 1);
          }
          // `k < i` (`k >= -1`) where `i` is a live `decLt` variable (`i < arr.length`, exact integer) proves `0 <= i < arr.length`.
          const lowerK = this.constantOf(smaller);
          if (positive && typeof lowerK === "number" && Number.isSafeInteger(lowerK) && lowerK >= -1) {
            const q = this.plainPlace(larger);
            if (q !== undefined) {
              for (const parent of this.bounds) {
                if (parent.spec.kind === "decLt" && parent.spec.varPlace === q && this.boundLive(parent, larger.end)) {
                  addLt(parent.arr, larger.end, { idx: q, offset: 0, deps: [q] }, parent);
                }
              }
            }
          }
          // Transitive `i < u` where `u <= arr.length` or `u < arr.length`: positive `<`/`>` only (avoids NaN in `!(i >= NaN)`).
          if (!positive) return;
          const u = this.plainPlace(larger), info = u !== undefined ? this.parseNonNegIndex(smaller, nonNegs) : undefined;
          const sq = u !== undefined && !info ? this.plainPlace(smaller) : undefined;
          if (u === undefined || (!info && sq === undefined)) return;
          for (const parent of this.bounds) {
            if (!this.boundLive(parent, larger.end)) continue;
            if ((parent.spec.kind === "le" && parent.spec.varPlace === u) || (parent.spec.kind === "decLt" && parent.spec.varPlace === u) || (parent.spec.kind === "lt" && parent.spec.idx === u && parent.spec.offsetVar === undefined)) {
              if (info) addLt(parent.arr, larger.end, info, parent);
              else addWriteLe(parent.arr, larger.end, sq!, parent);
            }
          }
        };
        const checkLe = (smaller: ts.Expression, larger: ts.Expression, positive: boolean): void => {
          const len = this.parseLenOf(larger);
          if (len) {
            const k = this.parseConstNonNegInt(smaller);
            if (k !== undefined) { addMin(len.arr, len.at.end, k); return; }
            const info = this.parseNonNegIndex(smaller, nonNegs);
            if (info && info.offset === 0 && info.offsetVar === undefined) {
              const au = this.holds(len.arr.base, tests, region), vu = this.holds(info.idx, tests, region);
              if (au !== undefined && vu !== undefined) out.push({ arr: len.arr, arrUntil: au, from: len.at.end, tests, region, ...(info.guards.length ? { guards: info.guards } : {}), ...(info.needsProtoSafe ? { needsProtoSafe: true } : {}), spec: { kind: "le", varPlace: info.idx, varUntil: vu, isInt: true, nonNeg: true } });
              return;
            }
            const otherLen = this.parseLenOf(smaller);
            if (otherLen && otherLen.arr.key !== len.arr.key) { addLenLe(otherLen, len); return; }
            const q = this.plainPlace(smaller);
            if (q !== undefined) addWriteLe(len.arr, len.at.end, q);
            return;
          }
          // `k <= i` (`k >= 0`): for `decLt` proves `0 <= i < arr.length`; for `le` (`k >= 1`) proves `i >= k` & `arr.length >= k`.
          const lowerK = this.parseConstNonNegInt(smaller);
          if (lowerK !== undefined) {
            const q = this.plainPlace(larger);
            if (q !== undefined) {
              if (lowerK >= 1) addVarMin(q, larger.end, lowerK);
              if (positive) {
                for (const parent of this.bounds) {
                  if (parent.spec.kind === "decLt" && parent.spec.varPlace === q && this.boundLive(parent, larger.end)) {
                    addLt(parent.arr, larger.end, { idx: q, offset: 0, deps: [q] }, parent);
                  }
                }
              }
            }
          }
          if (!positive) return;
          const lb = bare(larger);
          if (ts.isBinaryExpression(lb) && lb.operatorToken.kind === K.MinusToken) {
            const l = this.parseLenOf(lb.left), k = this.parseConstNonNegInt(lb.right), info = l && k !== undefined && k >= 1 ? this.parseNonNegIndex(smaller, nonNegs) : undefined;
            if (l && k !== undefined && k >= 1 && info && info.offsetVar === undefined) addLt(l.arr, l.at.end, { ...info, offset: info.offset + k - 1 });
          }
        };
        if (op === K.LessThanToken) { if (t) checkLt(e.left, e.right, true); else checkLe(e.right, e.left, false); return; }
        if (op === K.GreaterThanToken) { if (t) checkLt(e.right, e.left, true); else checkLe(e.left, e.right, false); return; }
        if (op === K.LessThanEqualsToken) { if (t) checkLe(e.left, e.right, true); else checkLt(e.right, e.left, false); return; }
        if (op === K.GreaterThanEqualsToken) { if (t) checkLe(e.right, e.left, true); else checkLt(e.left, e.right, false); return; }
        if (op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken || op === K.EqualsEqualsToken || op === K.ExclamationEqualsToken) {
          const eq = (op === K.EqualsEqualsEqualsToken || op === K.EqualsEqualsToken) === t;
          const lenL = this.parseLenOf(e.left), lenR = this.parseLenOf(e.right);
          if (eq && lenL && lenR) { addLenLe(lenL, lenR); addLenLe(lenR, lenL); return; }
          const len = lenL ?? lenR, other = lenL ? e.right : e.left;
          const k = len ? this.parseConstNonNegInt(other) : undefined;
          if (len && k !== undefined) {
            if (eq && k >= 1) addMin(len.arr, len.at.end, k);
            else if (!eq && k === 0) addMin(len.arr, len.at.end, 1);
            return;
          }
          // `n === k` (`k >= 1`) or `n !== 0` on a cached non-negative length variable `n <= arr.length`.
          const kL = this.parseConstNonNegInt(e.left), kR = this.parseConstNonNegInt(e.right);
          const kv = kL ?? kR, varExpr = kL !== undefined ? e.right : e.left;
          const uq = kv !== undefined ? this.plainPlace(varExpr) : undefined;
          if (uq !== undefined && kv !== undefined) {
            if (eq && kv >= 1) addVarMin(uq, varExpr.end, kv);
            else if (!eq && kv === 0) addVarMin(uq, varExpr.end, 1, true);
          }
          return;
        }
        return;
      }
      if (t) {
        const len = this.parseLenOf(e);
        if (len) { addMin(len.arr, len.at.end, 1); return; }
        const uq = this.plainPlace(e);
        if (uq !== undefined) addVarMin(uq, e.end, 1, true);
      }
    };
    go(c, truth);
    return out;
  }
  /** Is assignment `a` to declaration `d` a monotonically non-increasing integer decrement (`d--`, `--d`, `d -= k`, `d = d - k`)? */
  private isDecAssign(a: ts.Node, d: ts.Declaration): boolean {
    const p = a.parent;
    if (ts.isPostfixUnaryExpression(p) || ts.isPrefixUnaryExpression(p)) return p.operand === a && p.operator === K.MinusMinusToken;
    if (ts.isBinaryExpression(p) && p.left === a) {
      if (p.operatorToken.kind === K.MinusEqualsToken) return this.parseConstNonNegInt(p.right) !== undefined;
      if (p.operatorToken.kind === K.EqualsToken) {
        const r = bare(p.right);
        if (ts.isBinaryExpression(r) && r.operatorToken.kind === K.MinusToken && this.parseConstNonNegInt(r.right) !== undefined) {
          const l = bare(r.left), s = ts.isIdentifier(l) ? this.symbol(l) : undefined;
          return s !== undefined && this.inProgram(s) && key(s) === d;
        }
      }
    }
    return false;
  }
  /** Is `d` a local block-scoped variable initialized to `arr.length - k` (`k >= 0`) and only monotonically decremented? */
  private isDecVarFor(d: ts.Declaration, arrKey: string, scope: ts.Node): boolean {
    if (!ts.isVariableDeclaration(d) || !ts.isIdentifier(d.name) || !d.initializer || !ts.isVariableDeclarationList(d.parent) || (d.parent.flags & ts.NodeFlags.BlockScoped) === 0) return false;
    if (ts.isVariableStatement(d.parent.parent) && modified(d.parent.parent, K.ExportKeyword)) return false;
    const s = this.checker.getSymbolAtLocation(d.name);
    if (!s || key(s) !== d || (s.declarations?.length ?? 0) !== 1) return false;
    const sets = this.assigned.get(d) ?? [];
    if (!sets.every((a) => owner(a) === scope && this.isDecAssign(a, d))) return false;
    const init = bare(d.initializer);
    const len = this.parseLenOf(init);
    if (len && len.arr.key === arrKey) return true;
    if (ts.isBinaryExpression(init) && init.operatorToken.kind === K.MinusToken) {
      const subLen = this.parseLenOf(init.left), k = this.parseConstNonNegInt(init.right);
      if (subLen && subLen.arr.key === arrKey && k !== undefined) return true;
    }
    return false;
  }
  /** Extracts length bounds from declarations: `const len = arr.length`, `Math.min(...)`, `xs.slice()`, `xs.indexOf(...)`,
   *  `let i = xs.length - 1` (monotone decreasing), `let end = xs.length` (updated only from decreasing vars), and lazy `xs.slice()`. */
  private declBounds(list: ts.VariableDeclarationList, tests: readonly ts.Node[], region: readonly ts.Node[]): void {
    const scope = owner(list);
    for (const d of list.declarations) {
      if (!ts.isIdentifier(d.name)) continue;
      const s = this.checker.getSymbolAtLocation(d.name), decl = s && this.inProgram(s) ? key(s) : undefined, varPlace = decl ? this.variables.get(decl) : undefined;
      if (varPlace === undefined || decl !== d) continue;
      const blockScoped = (list.flags & ts.NodeFlags.BlockScoped) !== 0 && !(ts.isVariableStatement(list.parent) && modified(list.parent, K.ExportKeyword)) && (s!.declarations?.length ?? 0) === 1;
      const sets = this.assigned.get(d) ?? [];
      if (blockScoped && sets.length === 0 && d.initializer) this.declRegion.set(d, { tests, region });
      // Lazy copy-on-write: `let result: T[] | undefined; ... if (result === undefined) result = xs.slice();`
      const bi = d.initializer ? bare(d.initializer) : undefined, biSym = bi && ts.isIdentifier(bi) ? this.symbol(bi) : undefined;
      const isUndefInit = !bi || (ts.isIdentifier(bi) && bi.text === "undefined" && !(biSym && this.inProgram(biSym)));
      if (isUndefInit) {
        if (blockScoped && scope && sets.length > 0 && sets.every((a) => owner(a) === scope)) {
          let src: ArrRef | undefined;
          const calls: { call: ts.CallExpression; recv: ts.Expression }[] = [];
          let ok = true;
          for (const a of sets) {
            const p = a.parent;
            if (!ts.isBinaryExpression(p) || p.left !== a || p.operatorToken.kind !== K.EqualsToken) { ok = false; break; }
            const sl = this.parseMethodCall(p.right, ["slice"]);
            if (!sl || sl.call.arguments.length !== 0 || (src && src.key !== sl.arr.key)) { ok = false; break; }
            src = sl.arr;
            calls.push({ call: sl.call, recv: sl.recv });
          }
          if (ok && src) {
            const au = this.holds(src.base, tests, region);
            const guards: Guard[] = [];
            let guardsOk = true;
            for (const c of calls) {
              const gs = this.realArrayGuards(this.fn, c.recv, c.call, "slice");
              if (!gs) { guardsOk = false; break; }
              guards.push(...gs);
            }
            if (au !== undefined && guardsOk) {
              this.bounds.push({ arr: { base: varPlace, key: `${varPlace}` }, arrUntil: Infinity, from: d.end, tests, region, guards, noGrow: { skipDst: varPlace }, spec: { kind: "copyOf", src, srcUntil: au, dstPlace: varPlace } });
            }
          }
        }
        continue;
      }
      const init = bi!;
      // Monotonically decreasing local variable: `let i = arr.length - k` (`k >= 1`) or `let end = arr.length`
      if (blockScoped && scope && sets.length > 0 && sets.every((a) => owner(a) === scope)) {
        const allDec = sets.every((a) => this.isDecAssign(a, d));
        const initLen = this.parseLenOf(init);
        const initSub = ts.isBinaryExpression(init) && init.operatorToken.kind === K.MinusToken ? { len: this.parseLenOf(init.left), u: this.plainPlace(init.left), leftEnd: init.left.end, k: this.parseConstNonNegInt(init.right) } : undefined;
        if (allDec && initSub && initSub.k !== undefined && initSub.k >= 1) {
          if (initSub.len) {
            const au = this.holds(initSub.len.arr.base, tests, region);
            if (au !== undefined) this.bounds.push({ arr: initSub.len.arr, arrUntil: au, from: initSub.len.at.end, tests, region, spec: { kind: "decLt", varPlace, varUntil: Infinity } });
            continue;
          }
          if (initSub.u !== undefined) {
            for (const parent of this.bounds) {
              if (parent.mayBeNaN || !this.boundLive(parent, initSub.leftEnd)) continue;
              if (((parent.spec.kind === "le" && parent.spec.isInt) || parent.spec.kind === "decLt") && parent.spec.varPlace === initSub.u || (parent.spec.kind === "lt" && parent.spec.idx === initSub.u && parent.spec.offsetVar === undefined)) {
                const au = this.holds(parent.arr.base, tests, region);
                if (au !== undefined) this.bounds.push({ arr: parent.arr, arrUntil: Math.min(parent.arrUntil, au), from: init.end, tests, region, parent, spec: { kind: "decLt", varPlace, varUntil: Infinity } });
              }
            }
            continue;
          }
        }
        if (initLen) {
          const allLe = allDec || sets.every((a) => {
            if (this.isDecAssign(a, d)) return true;
            const p = a.parent;
            if (!ts.isBinaryExpression(p) || p.left !== a || p.operatorToken.kind !== K.EqualsToken) return false;
            const r = bare(p.right), rs = ts.isIdentifier(r) ? this.symbol(r) : undefined, rd = rs && this.inProgram(rs) ? key(rs) : undefined;
            return rd !== undefined && rd.pos >= d.end && region.some((reg) => inside(rd, reg)) && this.isDecVarFor(rd, initLen.arr.key, scope);
          });
          if (allLe) {
            const au = this.holds(initLen.arr.base, tests, region);
            if (au !== undefined) this.bounds.push({ arr: initLen.arr, arrUntil: au, from: initLen.at.end, tests, region, spec: { kind: "le", varPlace, varUntil: Infinity, isInt: true } });
            continue;
          }
        }
      }
      const varUntil = this.holds(varPlace, tests, region);
      if (varUntil === undefined) continue;
      const addLe = (arr: ArrRef, from: number, parent?: Bound, isInt?: true, nonNeg?: true): void => {
        const au = this.holds(arr.base, tests, region);
        if (au === undefined) return;
        const arrUntil = parent ? Math.min(parent.arrUntil, au) : au;
        this.bounds.push({ arr, arrUntil, from, tests, region, ...(parent ? { parent } : {}), spec: { kind: "le", varPlace, varUntil, ...(isInt ? { isInt: true } : {}), ...(nonNeg ? { nonNeg: true } : {}) } });
      };
      const addDecLt = (arr: ArrRef, from: number, parent?: Bound): void => {
        const au = this.holds(arr.base, tests, region);
        if (au === undefined) return;
        const arrUntil = parent ? Math.min(parent.arrUntil, au) : au;
        this.bounds.push({ arr, arrUntil, from, tests, region, ...(parent ? { parent } : {}), spec: { kind: "decLt", varPlace, varUntil } });
      };
      const parseLenSub = (expr: ts.Expression): { arr: ArrRef; from: number; minSub: number } | undefined => {
        const eb = bare(expr);
        const len = this.parseLenOf(eb);
        if (len) return { arr: len.arr, from: len.at.end, minSub: 0 };
        if (ts.isBinaryExpression(eb) && eb.operatorToken.kind === K.MinusToken) {
          const subLen = this.parseLenOf(eb.left);
          if (!subLen) return undefined;
          const k = this.parseConstNonNegInt(eb.right);
          if (k !== undefined) return { arr: subLen.arr, from: subLen.at.end, minSub: k };
          const rb = bare(eb.right);
          if (ts.isConditionalExpression(rb)) {
            const c1 = this.parseConstNonNegInt(rb.whenTrue), c2 = this.parseConstNonNegInt(rb.whenFalse);
            if (c1 !== undefined && c2 !== undefined) return { arr: subLen.arr, from: subLen.at.end, minSub: Math.min(c1, c2) };
          }
        }
        return undefined;
      };
      // (`exact`: the variable is `arg` itself. What `Math.min` gives may be another argument, and that need not be whole)
      const addFromArg = (arg: ts.Expression, exact: boolean): void => {
        const ls = parseLenSub(arg);
        if (ls) {
          if (ls.minSub >= 1 && exact) addDecLt(ls.arr, ls.from);
          else addLe(ls.arr, ls.from, undefined, exact ? true : undefined, exact && this.parseLenOf(bare(arg)) !== undefined ? true : undefined);
          return;
        }
        const ab = bare(arg);
        if (ts.isConditionalExpression(ab)) {
          const tLs = parseLenSub(ab.whenTrue), fLs = parseLenSub(ab.whenFalse);
          if (tLs && fLs && tLs.arr.key === fLs.arr.key) {
            const from = Math.max(tLs.from, fLs.from), minSub = Math.min(tLs.minSub, fLs.minSub);
            if (minSub >= 1 && exact) addDecLt(tLs.arr, from);
            else addLe(tLs.arr, from, undefined, exact ? true : undefined);
            return;
          }
        }
        const u = this.plainPlace(arg);
        if (u === undefined) return;
        for (const parent of this.bounds) {
          if (!this.boundLive(parent, arg.end)) continue;
          if ((parent.spec.kind === "le" && parent.spec.varPlace === u) || (parent.spec.kind === "decLt" && parent.spec.varPlace === u) || (parent.spec.kind === "lt" && parent.spec.idx === u && parent.spec.offsetVar === undefined)) {
            const pIsInt = exact && (parent.spec.kind !== "le" || parent.spec.isInt === true) ? true : undefined;
            const pNonNeg = exact && ((parent.spec.kind === "le" && parent.spec.nonNeg === true) || parent.spec.kind === "lt") ? true : undefined;
            addLe(parent.arr, arg.end, parent, pIsInt, pNonNeg);
          }
        }
      };
      // `const ys = xs.slice()` (0 arguments): `ys` is a brand-new array with `xs.length === ys.length`.
      const sl = this.parseMethodCall(init, ["slice"]);
      if (sl && sl.call.arguments.length === 0) {
        const gs = this.realArrayGuards(this.fn, sl.recv, sl.call, "slice");
        const su = this.holds(sl.arr.base, tests, region);
        if (gs && su !== undefined) {
          this.bounds.push({ arr: { base: varPlace, key: `${varPlace}` }, arrUntil: varUntil, from: sl.call.end, tests, region, guards: gs, noGrow: { skipDst: varPlace }, spec: { kind: "copyOf", src: sl.arr, srcUntil: su, dstPlace: varPlace } });
        }
        continue;
      }
      // `const idx = xs.indexOf(...)` / `lastIndexOf` / `findIndex` / `findLastIndex`: `idx < xs.length` (or `-1`), never creates holes.
      const seek = this.parseMethodCall(init, ["indexOf", "lastIndexOf", "findIndex", "findLastIndex"]);
      if (seek) {
        const gs = this.realArrayGuards(this.fn, seek.recv, seek.call, seek.name);
        const au = this.holds(seek.arr.base, tests, region);
        if (gs && au !== undefined) {
          this.bounds.push({ arr: seek.arr, arrUntil: au, from: seek.call.pos, tests: [seek.call, ...tests], region, guards: gs, spec: { kind: "writeLe", idx: varPlace, idxUntil: varUntil } });
        }
        continue;
      }
      if (ts.isArrayLiteralExpression(init) && !init.elements.some(ts.isOmittedExpression)) {
        let len = 0;
        for (const el of init.elements) { if (ts.isSpreadElement(el)) break; len++; }
        if (len > 0) this.bounds.push({ arr: { base: varPlace, key: `${varPlace}` }, arrUntil: varUntil, from: init.end, tests, region, spec: { kind: "minLen", min: len } });
      } else if (ts.isCallExpression(init) && ts.isPropertyAccessExpression(init.expression) && init.expression.name.text === "split" && this.findsOne(init)) {
        this.bounds.push({ arr: { base: varPlace, key: `${varPlace}` }, arrUntil: varUntil, from: init.end, tests, region, guards: [this.notGuard(this.fn, init.expression.expression, ["typeof", "string"], init)], spec: { kind: "minLen", min: 1 } });
      } else if (ts.isCallExpression(init) && this.libraryPath(bare(init.expression)) === "Math.min" && !init.arguments.some(ts.isSpreadElement)) {
        for (const arg of init.arguments) addFromArg(arg, false);
      } else {
        addFromArg(init, true);
      }
    }
  }
  /** Extracts `limit <= arr.length` / `other.length <= arr.length` after a filling loop `for (let i = start; i < limit; i++) arr.push(x)`. */
  private fillLoopBounds(f: ts.ForStatement, rest: readonly ts.Statement[]): void {
    const scope = owner(f);
    if (!scope || !f.initializer || !ts.isVariableDeclarationList(f.initializer) || f.initializer.declarations.length !== 1) return;
    if ((f.initializer.flags & ts.NodeFlags.BlockScoped) === 0 || !f.condition || !f.incrementor) return;
    const d = f.initializer.declarations[0]!;
    if (!ts.isIdentifier(d.name) || !d.initializer) return;
    const s = this.checker.getSymbolAtLocation(d.name);
    if (!s || key(s) !== d || (s.declarations?.length ?? 0) !== 1) return;
    const sets = this.assigned.get(d) ?? [];
    if (sets.length !== 1 || !inside(sets[0]!, f.incrementor)) return;
    // Incrementor must be `i++`, `++i`, or `i += 1`.
    const inc = bare(f.incrementor);
    const incOk = ((ts.isPostfixUnaryExpression(inc) || ts.isPrefixUnaryExpression(inc)) && inc.operator === K.PlusPlusToken && bare(inc.operand) === sets[0])
      || (ts.isBinaryExpression(inc) && inc.operatorToken.kind === K.PlusEqualsToken && bare(inc.left) === sets[0] && this.parseConstNonNegInt(inc.right) === 1);
    if (!incOk) return;
    // Condition must be `i < limit` or `limit > i`.
    const cond = bare(f.condition);
    if (!ts.isBinaryExpression(cond)) return;
    let limit: ts.Expression | undefined;
    const isI = (e: ts.Expression): boolean => { const x = bare(e); const sym = ts.isIdentifier(x) ? this.symbol(x) : undefined; return sym !== undefined && this.inProgram(sym) && key(sym) === d; };
    if (cond.operatorToken.kind === K.LessThanToken && isI(cond.left)) limit = cond.right;
    else if (cond.operatorToken.kind === K.GreaterThanToken && isI(cond.right)) limit = cond.left;
    if (!limit) return;
    // Loop body must not `break` out early and must contain straight-line `arr.push(x)` calls.
    const w = this.ways(f.statement);
    if ([...w.keys()].some((k) => k.startsWith("break"))) return;
    const stmts = ts.isBlock(f.statement) ? f.statement.statements : [f.statement];
    const pushes: { call: ts.CallExpression; arr: ArrRef; recv: ts.Expression }[] = [];
    for (const st of stmts) {
      if (!ts.isExpressionStatement(st)) break;
      const pushCall = this.parseMethodCall(st.expression, ["push"]);
      if (pushCall && pushCall.call.arguments.length >= 1 && !pushCall.call.arguments.some(ts.isSpreadElement)) pushes.push(pushCall);
    }
    if (!pushes.length) return;
    const startInit = bare(d.initializer), startZero = this.parseConstNonNegInt(startInit) === 0, startPlace = !startZero ? this.plainPlace(startInit) : undefined;
    const limitLen = this.parseLenOf(limit), limitPlace = !limitLen ? this.plainPlace(limit) : undefined;
    if (!limitLen && limitPlace === undefined) return;
    for (const { call, arr, recv } of pushes) {
      // Check start is 0 or already `<= arr.length` (directly or via `copyOf`).
      let startParent: Bound | undefined;
      if (!startZero) {
        if (startPlace === undefined) continue;
        startParent = this.findBoundOnOrCopy(arr, d.initializer.end, (b) =>
          !b.mayBeNaN && ((b.spec.kind === "le" && b.spec.varPlace === startPlace) || (b.spec.kind === "decLt" && b.spec.varPlace === startPlace) || (b.spec.kind === "lt" && b.spec.idx === startPlace && b.spec.offsetVar === undefined)));
        if (!startParent) continue;
      }
      const arrGuards = this.realArrayGuards(this.fn, recv, call, "push");
      const au = this.holds(arr.base, [f], rest);
      if (!arrGuards || au === undefined) continue;
      if (limitLen) {
        if (limitLen.arr.key === arr.key) continue;
        const otherGuards = this.realArrayGuards(this.fn, limitLen.recv, limitLen.at);
        const ou = this.holds(limitLen.arr.base, [f], rest);
        if (!otherGuards || ou === undefined) continue;
        // Shrink of `arr` checked from `f.pos`; growth of `other` checked from `f.end`.
        const loopGuardBound: Bound = { arr, arrUntil: startParent ? Math.min(startParent.arrUntil, au) : au, from: f.pos, tests: [f], region: rest, ...(startParent ? { parent: startParent } : {}), guards: [...arrGuards, ...otherGuards], spec: { kind: "minLen", min: 0 } };
        this.bounds.push({ arr, arrUntil: loopGuardBound.arrUntil, from: f.end, tests: [f], region: rest, parent: loopGuardBound, noGrow: arr.prop === undefined ? { skipDst: arr.base } : {}, spec: { kind: "lenLe", other: limitLen.arr, otherUntil: ou } });
      } else if (limitPlace !== undefined) {
        const vu = this.holds(limitPlace, [f], rest);
        if (vu === undefined) continue;
        const nonNegs = this.computeNonNegInts(scope), limitDecl = this.declaredAt.get(limitPlace);
        const limitInfo = limitDecl ? nonNegs.get(limitDecl) : undefined;
        const mayBeNaN = limitInfo === undefined;
        this.bounds.push({ arr, arrUntil: startParent ? Math.min(startParent.arrUntil, au) : au, from: f.pos, tests: [f], region: rest, ...(startParent ? { parent: startParent } : {}), guards: [...arrGuards, this.nonNumGuard(this.fn, limit, f), ...(limitInfo?.guards ?? [])], ...(limitInfo?.needsProtoSafe ? { needsProtoSafe: true } : {}), ...(mayBeNaN ? { mayBeNaN: true } : {}), spec: { kind: "le", varPlace: limitPlace, varUntil: vu, ...(mayBeNaN ? {} : { isInt: true, nonNeg: true }) } });
      }
    }
  }
  /** Looks up a live bound matching `pred` directly on `arr`, or on `src` through a live `copyOf` / `lenLe` bound targeting `arr`. */
  private findBoundOnOrCopy(arr: ArrRef, pos: number, pred: (b: Bound) => boolean): Bound | undefined {
    for (let i = this.bounds.length - 1; i >= 0; i--) {
      const b = this.bounds[i]!;
      if (b.arr.key === arr.key && pred(b) && this.boundLive(b, pos)) return b;
    }
    for (let i = this.bounds.length - 1; i >= 0; i--) {
      const link = this.bounds[i]!;
      if (link.arr.key !== arr.key || !this.boundLive(link, pos)) continue;
      const src = link.spec.kind === "copyOf" ? link.spec.src : link.spec.kind === "lenLe" ? link.spec.other : undefined;
      if (!src) continue;
      for (let j = this.bounds.length - 1; j >= 0; j--) {
        const b = this.bounds[j]!;
        if (b.arr.key === src.key && pred(b) && this.boundLive(b, pos)) return { ...b, arr, also: link };
      }
    }
    return undefined;
  }
  /** Finds a live bound proving that `e` (`arr[idx]`) accesses a valid index `0 <= idx < arr.length`. */
  private matchBound(e: ts.ElementAccessExpression): Bound | undefined {
    if (!this.bounds.length) return undefined;
    const arr = this.arrRefOf(e.expression);
    if (!arr) return undefined;
    const idx = bare(e.argumentExpression);
    const findMin = (need: number): Bound | undefined => this.findBoundOnOrCopy(arr, e.end, (b) =>
      (b.spec.kind === "minLen" && need <= b.spec.min) || (b.spec.kind === "lt" && !b.spec.offsetVar && need <= b.spec.offset + 1));
    const k = this.parseConstNonNegInt(idx);
    if (k !== undefined) return findMin(k + 1);
    if (ts.isBinaryExpression(idx) && idx.operatorToken.kind === K.MinusToken) {
      const sub = this.parseConstNonNegInt(idx.right);
      if (sub !== undefined && sub >= 1) {
        const len = this.parseLenOf(idx.left);
        if (len && len.arr.key === arr.key) return findMin(sub);
        const u = this.plainPlace(idx.left);
        if (u !== undefined) {
          return this.findBoundOnOrCopy(arr, e.end, (b) => b.spec.kind === "varMin" && b.spec.varPlace === u && sub <= b.spec.min);
        }
      }
    }
    const q = this.plainPlace(idx);
    if (q !== undefined) {
      return this.findBoundOnOrCopy(arr, e.end, (b) => b.spec.kind === "lt" && (b.spec.idx === q || b.spec.offsetVar === q));
    }
    if (ts.isBinaryExpression(idx) && idx.operatorToken.kind === K.PlusToken) {
      const lq = this.plainPlace(idx.left), rq = this.plainPlace(idx.right);
      if (lq !== undefined && rq !== undefined) {
        return this.findBoundOnOrCopy(arr, e.end, (b) => b.spec.kind === "lt" && b.spec.offset === 0 && ((b.spec.idx === lq && b.spec.offsetVar === rq) || (b.spec.idx === rq && b.spec.offsetVar === lq)));
      }
      const lc = this.parseConstNonNegInt(idx.left), rc = this.parseConstNonNegInt(idx.right);
      const vq = lq ?? rq, m = lq !== undefined ? rc : lc;
      if (vq !== undefined && m !== undefined) {
        return this.findBoundOnOrCopy(arr, e.end, (b) => b.spec.kind === "lt" && b.spec.offsetVar === undefined && b.spec.idx === vq && m <= b.spec.offset);
      }
    }
    return undefined;
  }
  /** Finds a live bound proving `idx <= arr.length` (so `arr[idx] = ...` never creates holes), or `"zero"` for constant `0`. */
  private matchWriteBound(t: ts.ElementAccessExpression, storeAt: ts.Node | undefined): "zero" | Bound | undefined {
    const idx = bare(t.argumentExpression);
    const k = this.parseConstNonNegInt(idx);
    // `0 <= arr.length` holds for every array regardless of length changes.
    if (k === 0) return "zero";
    if (!storeAt) return undefined;
    const arr = this.arrRefOf(t.expression);
    if (!arr) return undefined;
    const findLink = (srcKey: string): Bound | undefined => {
      if (srcKey === arr.key) return undefined;
      for (let i = this.bounds.length - 1; i >= 0; i--) {
        const b = this.bounds[i]!;
        if (b.arr.key === arr.key && ((b.spec.kind === "copyOf" && b.spec.src.key === srcKey) || (b.spec.kind === "lenLe" && b.spec.other.key === srcKey)) && this.boundLive(b, t.end)) return b;
      }
      return undefined;
    };
    // `arr[arr.length] = v` and `arr[arr.length - k] = v` (`k >= 1`), or via `copyOf`/`lenLe` `src`.
    const len = this.parseLenOf(idx);
    if (len) {
      const link = len.arr.key === arr.key ? undefined : findLink(len.arr.key);
      if (len.arr.key === arr.key || link) {
        return { arr, arrUntil: link ? link.arrUntil : Infinity, from: len.at.end, tests: [t.argumentExpression], region: [storeAt], ...(link ? { also: link } : {}), spec: { kind: "minLen", min: 0 } };
      }
    }
    if (ts.isBinaryExpression(idx) && idx.operatorToken.kind === K.MinusToken) {
      const subLen = this.parseLenOf(idx.left), sub = this.parseConstNonNegInt(idx.right);
      if (subLen && sub !== undefined && sub >= 1) {
        const link = subLen.arr.key === arr.key ? undefined : findLink(subLen.arr.key);
        if (subLen.arr.key === arr.key || link) {
          return { arr, arrUntil: link ? link.arrUntil : Infinity, from: subLen.at.end, tests: [t.argumentExpression], region: [storeAt], ...(link ? { also: link } : {}), spec: { kind: "minLen", min: 0 } };
        }
      }
    }
    // `arr[arr.indexOf(v)] = w`, `arr[arr.findIndex(f)] = w`, `lastIndexOf`, `findLastIndex` (and via `copyOf`/`lenLe`).
    const seek = this.parseMethodCall(idx, ["indexOf", "lastIndexOf", "findIndex", "findLastIndex"]);
    if (seek) {
      const link = seek.arr.key === arr.key ? undefined : findLink(seek.arr.key);
      if (seek.arr.key === arr.key || link) {
        const gs = this.realArrayGuards(this.fn, seek.recv, seek.call, seek.name);
        if (gs) return { arr, arrUntil: link ? link.arrUntil : Infinity, from: seek.call.pos, tests: [t.argumentExpression], region: [storeAt], ...(link ? { also: link } : {}), guards: gs, spec: { kind: "minLen", min: 0 } };
      }
    }
    if (!this.bounds.length) return undefined;
    const readBound = this.matchBound(t);
    if (readBound) return readBound;
    // Constant `k >= 1` is `<= arr.length` when `arr.length >= k`.
    if (k !== undefined) {
      return this.findBoundOnOrCopy(arr, t.end, (b) =>
        (b.spec.kind === "minLen" && k <= b.spec.min) || (b.spec.kind === "lt" && !b.spec.offsetVar && k <= b.spec.offset + 1));
    }
    // Variable `q` proved `q <= arr.length` (`le`, `writeLe`, `decLt`, or via `copyOf`/`lenLe`).
    const q = this.plainPlace(idx);
    if (q !== undefined) {
      return this.findBoundOnOrCopy(arr, t.end, (b) =>
        (b.spec.kind === "le" && b.spec.varPlace === q) || (b.spec.kind === "writeLe" && b.spec.idx === q) || (b.spec.kind === "decLt" && b.spec.varPlace === q));
    }
    return undefined;
  }
  /** Finds a live bound proving that a `.length` assignment on `t` (`xs.length = rhs`, `xs.length -= k`, `xs.length--`) cannot grow `xs`. */
  private matchLengthBound(t: ts.PropertyAccessExpression | ts.ElementAccessExpression): { storeAt: ts.Node; bound: Bound } | undefined {
    if (ts.isOptionalChain(t)) return undefined;
    let up: ts.Node = t;
    while (isAround(up.parent)) up = up.parent;
    const p = up.parent;
    const arr = this.arrRefOf(t.expression);
    if (!arr) return undefined;
    if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && p.operand === up && p.operator === K.MinusMinusToken) {
      return { storeAt: p, bound: { arr, arrUntil: Infinity, from: t.end, tests: [t], region: [p], spec: { kind: "minLen", min: 0 } } };
    }
    if (!ts.isBinaryExpression(p) || p.left !== up) return undefined;
    const op = p.operatorToken.kind;
    if (op === K.MinusEqualsToken) {
      const scope = owner(p);
      const nonNegs = scope ? this.computeNonNegInts(scope) : new Map();
      const nn = this.parseConstNonNegInt(p.right) !== undefined ? { guards: [] as readonly Guard[], needsProtoSafe: false } : this.parseNonNegIndex(p.right, nonNegs);
      if (nn !== undefined) {
        return { storeAt: p, bound: { arr, arrUntil: Infinity, from: t.end, tests: [t], region: [p], ...(nn.guards.length ? { guards: nn.guards } : {}), ...(nn.needsProtoSafe ? { needsProtoSafe: true } : {}), spec: { kind: "minLen", min: 0 } } };
      }
      return undefined;
    }
    if (op !== K.EqualsToken) return undefined;
    const rhs = bare(p.right);
    // Constant `0` is already marked `shrunk` directly by the kernel rule `setArrLengthShrink`.
    if (this.parseConstNonNegInt(rhs) === 0) return undefined;
    // Inline `xs.length` or `xs.length - k` (`k >= 0`).
    const len = this.parseLenOf(rhs);
    if (len && len.arr.key === arr.key) {
      return { storeAt: p, bound: { arr, arrUntil: Infinity, from: len.at.end, tests: [p.right], region: [p], spec: { kind: "minLen", min: 0 } } };
    }
    if (len && len.arr.key !== arr.key) {
      for (let i = this.bounds.length - 1; i >= 0; i--) {
        const b = this.bounds[i]!;
        if (b.arr.key === arr.key && ((b.spec.kind === "lenLe" && b.spec.other.key === len.arr.key) || (b.spec.kind === "copyOf" && b.spec.src.key === len.arr.key)) && this.boundLive(b, p.end)) {
          return { storeAt: p, bound: b };
        }
      }
    }
    if (ts.isBinaryExpression(rhs) && rhs.operatorToken.kind === K.MinusToken) {
      const subLen = this.parseLenOf(rhs.left), scope = owner(p), nonNegs = scope ? this.computeNonNegInts(scope) : new Map();
      const nn = subLen && subLen.arr.key === arr.key ? (this.parseConstNonNegInt(rhs.right) !== undefined ? { guards: [] as readonly Guard[], needsProtoSafe: false } : this.parseNonNegIndex(rhs.right, nonNegs)) : undefined;
      if (subLen && nn !== undefined) {
        return { storeAt: p, bound: { arr, arrUntil: Infinity, from: subLen.at.end, tests: [p.right], region: [p], ...(nn.guards.length ? { guards: nn.guards } : {}), ...(nn.needsProtoSafe ? { needsProtoSafe: true } : {}), spec: { kind: "minLen", min: 0 } } };
      }
    }
    const q = this.plainPlace(rhs);
    if (q !== undefined) {
      const b = this.findBoundOnOrCopy(arr, p.end, (x) =>
        (x.spec.kind === "le" && x.spec.varPlace === q) ||
        (x.spec.kind === "decLt" && x.spec.varPlace === q) ||
        (x.spec.kind === "writeLe" && x.spec.idx === q) ||
        (x.spec.kind === "lt" && (x.spec.idx === q || x.spec.offsetVar === q)));
      if (b) return { storeAt: p, bound: b };
    }
    return undefined;
  }
  /** Checks whether `arrPlace` is a freshly allocated, unmutated local array (`[...]` or `realArr.slice(...)`) that cannot have
   *  escaped or been shrunk before `at`. Returns its allocation span and real-array guards if so. */
  private freshUnescaped(arrPlace: number, fn: number, at: ts.Node): { alloc: { from: number; tests: readonly ts.Node[]; region: readonly ts.Node[] }; guards: readonly Guard[] } | undefined {
    if (this.accessors.some(isNumberKey) || this.proxies || this.relinks) return undefined;
    const d = this.declaredAt.get(arrPlace);
    if (!d || !ts.isVariableDeclaration(d) || !d.initializer) return undefined;
    const reg = this.declRegion.get(d);
    if (!reg) return undefined;
    let info = this.freshArrCache.get(d);
    if (info === undefined) {
      const init = bare(d.initializer), scope = owner(d);
      let guards: Guard[] | undefined;
      if (ts.isArrayLiteralExpression(init)) guards = [];
      else {
        const sl = this.parseMethodCall(init, ["slice"]);
        if (sl) guards = this.realArrayGuards(fn, sl.recv, sl.call, "slice");
      }
      if (!guards || !scope) { this.freshArrCache.set(d, null); return undefined; }
      const escapes: ts.Node[] = [];
      let alwaysEscaped = false;
      const pushOk = !this.everywhere.has("push");
      const isReadOfLen = (id: ts.Identifier): boolean => {
        let up: ts.Node = id;
        while (isAround(up.parent)) up = up.parent;
        const p = up.parent;
        if (!ts.isPropertyAccessExpression(p) || p.expression !== up || !ts.isIdentifier(p.name) || p.name.text !== "length") return false;
        let pUp: ts.Node = p;
        while (isAround(pUp.parent)) pUp = pUp.parent;
        const gp = pUp.parent;
        if (ts.isDeleteExpression(gp) && gp.expression === pUp) return false;
        if ((ts.isPrefixUnaryExpression(gp) || ts.isPostfixUnaryExpression(gp)) && (gp.operator === K.PlusPlusToken || gp.operator === K.MinusMinusToken) && gp.operand === pUp) return false;
        if (ts.isBinaryExpression(gp) && gp.left === pUp && gp.operatorToken.kind >= K.FirstAssignment && gp.operatorToken.kind <= K.LastAssignment) return false;
        if (ts.isArrayLiteralExpression(gp) || ts.isShorthandPropertyAssignment(gp) || ts.isPropertyAssignment(gp) || ts.isSpreadAssignment(gp) || ts.isSpreadElement(gp)) {
          // Could be destructuring target like `[a.length] = [0]`.
          let top: ts.Node = gp;
          while (ts.isArrayLiteralExpression(top.parent) || ts.isObjectLiteralExpression(top.parent) || ts.isPropertyAssignment(top.parent) || ts.isSpreadElement(top.parent) || ts.isSpreadAssignment(top.parent)) top = top.parent;
          if (ts.isBinaryExpression(top.parent) && top.parent.left === top && top.parent.operatorToken.kind === K.EqualsToken) return false;
          if (ts.isForOfStatement(top.parent) || ts.isForInStatement(top.parent)) return false;
        }
        return true;
      };
      const isSafeElemAccess = (id: ts.Identifier): boolean => {
        let up: ts.Node = id;
        while (isAround(up.parent)) up = up.parent;
        const p = up.parent;
        if (!ts.isElementAccessExpression(p) || p.expression !== up) return false;
        let pUp: ts.Node = p;
        while (isAround(pUp.parent)) pUp = pUp.parent;
        const gp = pUp.parent;
        // `a[0]()` / `a[0]\`...\`` passes `a` as `this`; `delete a[0]` creates holes.
        if (ts.isCallExpression(gp) && gp.expression === pUp) return false;
        if (ts.isTaggedTemplateExpression(gp) && gp.tag === pUp) return false;
        if (ts.isDeleteExpression(gp) && gp.expression === pUp) return false;
        // For writes, string keys like `a["length"] = 0` or `a["push"] = ...` are unsafe; dynamic keys are guarded by `keyGuard`.
        const k = this.named(p.argumentExpression);
        if (k !== undefined && !isIndex(k)) return false;
        return true;
      };
      const isSafePush = (id: ts.Identifier): boolean => {
        if (!pushOk) return false;
        let up: ts.Node = id;
        while (isAround(up.parent)) up = up.parent;
        const p = up.parent;
        if (!ts.isPropertyAccessExpression(p) || p.expression !== up || ts.isOptionalChain(p) || !ts.isIdentifier(p.name) || p.name.text !== "push") return false;
        let pUp: ts.Node = p;
        while (isAround(pUp.parent)) pUp = pUp.parent;
        return ts.isCallExpression(pUp.parent) && pUp.parent.expression === pUp && !ts.isOptionalChain(pUp.parent);
      };
      const isNullishTest = (id: ts.Identifier): boolean => {
        let up: ts.Node = id;
        while (isAround(up.parent)) up = up.parent;
        const p = up.parent;
        if (ts.isTypeOfExpression(p) && p.expression === up) return true;
        if (ts.isBinaryExpression(p) && (p.operatorToken.kind === K.EqualsEqualsEqualsToken || p.operatorToken.kind === K.ExclamationEqualsEqualsToken || p.operatorToken.kind === K.EqualsEqualsToken || p.operatorToken.kind === K.ExclamationEqualsToken)) {
          const other = bare(p.left === up ? p.right : p.left);
          return other.kind === K.UndefinedKeyword || other.kind === K.NullKeyword;
        }
        return false;
      };
      const refsIn = (n: ts.Node): boolean => {
        if (ts.isIdentifier(n)) { const sym = this.symbol(n); return sym !== undefined && this.inProgram(sym) && key(sym) === d; }
        return ts.forEachChild(n, refsIn) === true;
      };
      const walk = (n: ts.Node): void => {
        if (isFunction(n) || ts.isClassLike(n)) {
          if (refsIn(n)) alwaysEscaped = true;
          return;
        }
        if (ts.isIdentifier(n) && n !== d.name) {
          const sym = this.symbol(n);
          if (sym !== undefined && this.inProgram(sym) && key(sym) === d) {
            if (!isReadOfLen(n) && !isSafeElemAccess(n) && !isSafePush(n) && !isNullishTest(n)) escapes.push(n);
          }
          return;
        }
        ts.forEachChild(n, walk);
      };
      ts.forEachChild(scope, walk);
      info = { alloc: { from: d.end, tests: reg.tests, region: reg.region }, guards, alwaysEscaped, escapes };
      this.freshArrCache.set(d, info);
    }
    if (!info || info.alwaysEscaped) return undefined;
    if (info.escapes.some((esc) => this.between(esc, info!.alloc, at))) return undefined;
    return { alloc: info.alloc, guards: info.guards };
  }
  /** Initializes settle-time lookup tables in one pass before `settle()` emits any fallback instructions. */
  private initSettleState(): NonNullable<Lowering["settleState"]> {
    if (this.settleState) return this.settleState;
    if (!this.complete) throw new Error("asked too early what may stand at a place");
    const allWriters = new Map<number, { fn: number; instr: Instr; node: ts.Node }[]>();
    for (let f = 0; f < this.fns.length; f++) {
      const code = this.fns[f]!.code, at = this.at[f]!;
      for (let n = 0; n < code.length; n++) {
        const i = code[n]!, node = at[n]!;
        const d = instrTarget(i);
        if (d !== undefined) push(allWriters, d, { fn: f, instr: i, node });
      }
    }
    // (what is known at a place may be known no more when all is written: then whatever the variable or the property has stands there too)
    for (const { fn, at, base, names, to } of this.again) push(allWriters, to, { fn, instr: names.length ? ["get", to, base, names[names.length - 1]!] : ["copy", to, base], node: at });
    const freshLiteralDefines = new Set<Instr>();
    for (let f = 0; f < this.fns.length; f++) {
      const code = this.fns[f]!.code, at = this.at[f]!;
      for (let n = 0; n < code.length; n++) {
        const i = code[n]!, node = at[n]!;
        if (i[0] !== "define" && i[0] !== "defineIndex") continue;
        const ws = allWriters.get(i[1]);
        if (ws && ws.length === 1 && ws[0]!.fn === f && (ws[0]!.instr[0] === "obj" || ws[0]!.instr[0] === "arr") && (ws[0]!.node === node || inside(node, ws[0]!.node))) {
          freshLiteralDefines.add(i);
        }
      }
    }
    const fnClass = new Map<number, number>();
    const ctorSelfFresh = new Set<number>();
    for (let c = 0; c < this.classes.length; c++) {
      const cls = this.classes[c]!;
      if (cls.library) continue;
      if (!this.returning.has(c) && !this.belowFunctions.has(c) && !this.belowUnread.has(c) && this.ctorCalls(c, true) !== undefined) {
        if (cls.init !== null) ctorSelfFresh.add(cls.init);
        if (cls.ctor !== null) ctorSelfFresh.add(cls.ctor);
      }
      if (!cls.once || this.copiesOf(c).length !== 1) continue;
      if (cls.ctor !== null) fnClass.set(cls.ctor, c);
      if (cls.init !== null) fnClass.set(cls.init, c);
      for (const m of cls.members) {
        if (m[1] === "method") fnClass.set(m[2], c);
        else {
          if (m[2] !== null) fnClass.set(m[2], c);
          if (m[3] !== null) fnClass.set(m[3], c);
        }
      }
    }
    const returnsFresh = new Set<number>();
    const state: NonNullable<Lowering["settleState"]> = {
      allWriters, fnCache: new Map(), freshLiteralDefines,
      fnClass, ctorSelfFresh, returnsFresh, freshInfoCache: new Map(), preExistingCache: new Map(),
    };
    this.settleState = state;
    // Least fixed point for functions whose return value is always freshly allocated during the call.
    const candidates: number[] = [];
    for (let f = 1; f < this.fns.length; f++) {
      const ws = allWriters.get(this.fns[f]!.ret);
      if (ws && ws.length > 0 && ws.every((w) => w.fn === f)) candidates.push(f);
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const f of candidates) {
        if (returnsFresh.has(f)) continue;
        if (this.freshPlaceInfo(f, this.fns[f]!.ret, false, false).fresh) { returnsFresh.add(f); changed = true; }
      }
    }
    return state;
  }
  /** True when `new` instruction `i` at `node` always allocates a brand-new object distinct from all pre-existing objects. */
  private isFreshNew(i: Extract<Instr, ["new", ...unknown[]]>, node: ts.Node): boolean {
    if (this.libraryPlaceNames.has(i[2])) return true;
    const clsDecl = ts.isNewExpression(node) ? this.strictClass(node.expression) : undefined;
    const c = clsDecl !== undefined ? this.classOf.get(clsDecl) : undefined;
    return c !== undefined && !this.returning.has(c) && !this.belowFunctions.has(c) && !this.belowUnread.has(c) && this.ctorCalls(c, true) !== undefined;
  }
  /** Resolves an IR place to the exact finite set of program functions and/or parameters that can reach it, or `undefined` if unknown. */
  private settlersOf: ReadonlyMap<number, readonly number[]> | undefined;
  /** The functions that are written out where a promise is made: they have no name, nobody else calls them, and what they get are the two functions that
   *  settle the promise. */
  private get settlers(): ReadonlyMap<number, readonly number[]> {
    if (this.settlersOf) return this.settlersOf;
    const all = new Map<number, readonly number[]>(), cls = this.libraryIds.get(PROMISE), ctor = cls === undefined ? undefined : this.classes[cls]!.ctor;
    if (typeof ctor === "number") {
      const both = this.fns[ctor]!.code.flatMap((i) => (i[0] === "fn" ? [i[2]] : []));
      for (const [n, f] of this.fnOf) {
        let e: ts.Node = n;
        while (ts.isParenthesizedExpression(e.parent)) e = e.parent;
        const by = e.parent;
        if (both.length === 2 && (ts.isArrowFunction(n) || (ts.isFunctionExpression(n) && !n.name)) && ts.isNewExpression(by) && by.arguments?.[0] === e && this.libraryName(by.expression) === "Promise") all.set(f, both);
      }
    }
    return this.settlersOf = all;
  }
  private resolveFns(q: number): ResolvedFns | undefined {
    const state = this.initSettleState();
    const hit = state.fnCache.get(q);
    if (hit !== undefined) return hit ?? undefined;
    const seen = new Set<number>(), work: number[] = [q];
    const fns = new Set<number>(), params = new Map<string, { fn: number; idx: number }>();
    while (work.length) {
      const p = work.pop()!;
      if (seen.has(p)) continue;
      seen.add(p);
      if (p === this.gone || p === this.keeps) { state.fnCache.set(q, null); return undefined; }
      const home = this.places[p]!.home, hfn = this.fns[home]!;
      if (p === hfn.self || p === hfn.rest) { state.fnCache.set(q, null); return undefined; }
      const pIdx = hfn.params.indexOf(p);
      const settles = pIdx < 0 ? undefined : this.settlers.get(home)?.[pIdx];
      if (settles !== undefined) fns.add(settles);
      else if (pIdx >= 0) params.set(`${home}:${pIdx}`, { fn: home, idx: pIdx });
      for (const { instr } of state.allWriters.get(p) ?? []) {
        if (instr[0] === "fn") fns.add(instr[2]);
        else if (instr[0] === "copy" || instr[0] === "assume") work.push(instr[2]);
        else if (instr[0] === "undef" || instr[0] === "null" || instr[0] === "prim" || instr[0] === "const") continue;
        else { state.fnCache.set(q, null); return undefined; }
      }
      if (fns.size > 8 || params.size > 4) { state.fnCache.set(q, null); return undefined; }
    }
    const res: ResolvedFns = { fns: [...fns], params: [...params.values()] };
    state.fnCache.set(q, res);
    return res;
  }
  /** Computes whether every object in `q` (in function `fn`) is freshly allocated during this execution of `fn`,
   *  together with its allocation sites and any `callm` method-dispatch guards needed when `allowCallm` is true. */
  private freshPlaceInfo(fn: number, q: number, allowCallm: boolean, useCache = true): FreshInfo {
    const state = this.initSettleState();
    // (what is made in one function has been made before to those inside of it)
    const cacheKey = `${fn}:${q}:${allowCallm ? 1 : 0}`;
    if (useCache) {
      const hit = state.freshInfoCache.get(cacheKey);
      if (hit !== undefined) return hit;
    }
    const seen = new Set<number>(), work: number[] = [q];
    const allocs = new Set<Instr | "SELF">(), guards: Guard[] = [];
    let ok = true;
    while (work.length && ok) {
      const p = work.pop()!;
      if (seen.has(p)) continue;
      seen.add(p);
      if (p === this.gone || p === this.keeps || this.places[p]!.home !== fn) { ok = false; break; }
      const hfn = this.fns[fn]!;
      if (p === hfn.self) {
        if (!state.ctorSelfFresh.has(fn)) { ok = false; break; }
        allocs.add("SELF");
      } else if (hfn.params.includes(p) || p === hfn.rest) {
        ok = false; break;
      }
      const ws = state.allWriters.get(p) ?? [];
      const freshNewNodes = ws.length > 1 ? new Set(ws.filter((w) => w.fn === fn && w.instr[0] === "new" && this.isFreshNew(w.instr, w.node)).map((w) => w.node)) : undefined;
      for (const { fn: wf, instr, node } of ws) {
        if (wf !== fn) { ok = false; break; }
        if (freshNewNodes?.has(node) && this.insteadInstrs.has(instr)) continue;
        switch (instr[0]) {
          case "undef": case "null": case "prim": case "const": break;
          case "obj": case "arr": case "nums": allocs.add(instr); break;
          case "new": if (!this.isFreshNew(instr, node)) ok = false; else allocs.add(instr); break;
          case "copy": case "assume": work.push(instr[2]); break;
          case "call": {
            const g = ts.isCallExpression(node) ? this.functionOfName(node.expression) : undefined, id = g && this.fnOf.get(g);
            if (id !== undefined) { if (!state.returnsFresh.has(id)) ok = false; else allocs.add(instr); }
            else {
              const res = this.resolveFns(instr[2]);
              if (!res || res.params.length > 0 || !res.fns.every((fid) => state.returnsFresh.has(fid))) ok = false;
              else allocs.add(instr);
            }
            break;
          }
          case "callm": {
            if (!allowCallm) { ok = false; break; }
            const prog = this.methodDispatchFor(instr[3], node);
            if (!prog || !prog.good.every((m) => state.returnsFresh.has(m.fn))) { ok = false; break; }
            allocs.add(instr);
            const guardOf = (t: number, ...tests: [Test, boolean][]): Guard => {
              let g: number | undefined;
              return () => {
                if (g === undefined) this.writing(fn, () => { g = tests.reduce((s, [test, truth]) => { const d = this.temp(node); this.emit(["assume", d, s, test, truth], node); return d; }, t); });
                return g!;
              };
            };
            const ownOf = (t: number, k: string): Guard => { let g: number | undefined; return () => { if (g === undefined) this.writing(fn, () => this.besideAll(() => this.emit(["own", g = this.temp(node), t, k], node))); return g!; }; };
            const object: [Test, boolean][] = [[["has", "toString"], true], [["made", "outside"], false]];
            const inst = (c: number, truth: boolean): [Test, boolean] => [["inst", this.classPlace(c, node)], truth];
            const handled = prog.good.map((m) => inst(m.cls, false));
            guards.push(guardOf(instr[2], ...object, ...handled), ownOf(instr[2], instr[3]));
            for (const c of prog.badSubs) guards.push(guardOf(instr[2], inst(c, true)));
            if (this.unmade.has("prototype")) guards.push(this.protoGuardFn);
            break;
          }
          default: ok = false; break;
        }
        if (!ok) break;
      }
    }
    const info: FreshInfo = ok ? { fresh: true, allocs, guards } : { fresh: false, allocs: new Set(), guards: [] };
    if (useCache) state.freshInfoCache.set(cacheKey, info);
    return info;
  }
  /** True when every object in `q` (in function `fn`) existed before this execution of `fn` began
   *  (strictly unmodified parameters, rest parameter, or non-constructor `this`). */
  private preExistingInFn(fn: number, q: number): boolean {
    const state = this.initSettleState();
    const cacheKey = `${fn}:${q}`, hit = state.preExistingCache.get(cacheKey);
    if (hit !== undefined) return hit;
    const seen = new Set<number>(), work: number[] = [q], hfn = this.fns[fn]!;
    let ok = true;
    while (work.length && ok) {
      const p = work.pop()!;
      if (seen.has(p)) continue;
      seen.add(p);
      if (p === this.gone || p === this.keeps || this.places[p]!.home !== fn) { ok = false; break; }
      const ws = state.allWriters.get(p) ?? [];
      const isPreParam = hfn.params.includes(p) || p === hfn.rest || (p === hfn.self && !state.ctorSelfFresh.has(fn));
      if (isPreParam) {
        if (ws.length > 0) { ok = false; break; }
        continue;
      }
      if (!ws.length) { ok = false; break; }
      for (const { fn: wf, instr } of ws) {
        if (wf !== fn) { ok = false; break; }
        if (instr[0] === "copy" || instr[0] === "assume") work.push(instr[2]);
        else if (instr[0] === "undef" || instr[0] === "null" || instr[0] === "prim" || instr[0] === "const") continue;
        else { ok = false; break; }
      }
    }
    state.preExistingCache.set(cacheKey, ok);
    return ok;
  }
  /** True when `wTarget` and `of` are both freshly allocated in `fn` from disjoint allocation instructions. */
  private disjointFresh(fn: number, wTarget: number, of: number): boolean {
    const wInfo = this.freshPlaceInfo(fn, wTarget, true);
    if (!wInfo.fresh) return false;
    const oInfo = this.freshPlaceInfo(fn, of, false);
    if (!oInfo.fresh) return false;
    for (const a of wInfo.allocs) if (oInfo.allocs.has(a)) return false;
    return true;
  }
  /** True when every fresh allocation of `q` in `fn` occurs strictly inside `refined.region` after `refined.from`. */
  private isFreshAfter(fn: number, q: number, refined: Refined): boolean {
    const state = this.initSettleState();
    const seen = new Set<number>(), work: number[] = [q];
    while (work.length) {
      const p = work.pop()!;
      if (seen.has(p)) continue;
      seen.add(p);
      if (p === this.fns[fn]!.self) return false;
      for (const { instr, node } of state.allWriters.get(p) ?? []) {
        if (instr[0] === "copy" || instr[0] === "assume") work.push(instr[2]);
        else if (instr[0] === "obj" || instr[0] === "arr" || instr[0] === "nums" || instr[0] === "new" || instr[0] === "call" || instr[0] === "callm") {
          if (node.pos < refined.from || !refined.region.some((r) => inside(node, r))) return false;
        }
      }
    }
    return true;
  }
  /** Heuristic single-class hint from TypeScript's type of `expr` (never trusted: only chooses which `["inst", C]` guard to emit). */
  private hintClassOf(expr: ts.Expression): number | undefined {
    const t = this.typeOf(expr);
    if (t.isUnion()) return undefined;
    const s = t.getSymbol(), c = s && this.classIds.get(key(s));
    return c !== undefined && this.copiesOf(c).length === 1 ? c : undefined;
  }
  /** True when `classPlace(c)` is guaranteed inhabited (unconditional `cls` instruction in `fn 0`, single-copy, non-library). */
  private guaranteedClass(c: number): boolean {
    if (this.classes[c]!.library || this.copiesOf(c).length !== 1) return false;
    const d = this.classValues.get(c);
    return d !== undefined && (this.initSettleState().allWriters.get(d)?.some((w) => w.fn === 0 && w.instr[0] === "cls" && w.instr[2] === c) ?? false);
  }
  /** Lazy guard testing `assume q, ["inst", classPlace(c)], truth`, memoized per `(fn, q, c, truth)`. */
  private classInstGuard(fn: number, q: number, c: number, truth: boolean, node: ts.Node): Guard {
    const k = `${fn}:${q}:${c}:${truth ? 1 : 0}`;
    let g = this.clsGuards.get(k);
    if (!g) {
      let place: number | undefined;
      g = () => {
        if (place === undefined) this.writing(fn, () => {
          place = this.temp(node);
          this.emit(["assume", place, q, ["inst", this.classPlace(c, node)], truth], node);
        });
        return place!;
      };
      this.clsGuards.set(k, g);
    }
    return g;
  }
  /** Conjunction of two lazy guards (inhabited only if both are inhabited). */
  private andGuard(g1: Guard, g2: Guard): Guard {
    let place: number | undefined;
    return () => {
      if (place === undefined) {
        const q1 = g1(), q2 = g2();
        const h1 = this.places[q1]!.home, h2 = this.places[q2]!.home;
        const s1 = h1 === 0 ? q1 : this.shared(h1, g1);
        const s2 = h2 === 0 ? q2 : this.shared(h2, g2);
        const n = this.places[q1]!.node;
        place = this.place("", "value", n, undefined, 0);
        this.writing(0, () => this.emit(["assume", place!, s2, ["there", s1], true], n));
      }
      return place;
    };
  }
  /** Something stands there if it does at one of them. */
  private orGuard(...gs: readonly Guard[]): Guard {
    let place: number | undefined;
    return () => {
      if (place === undefined) {
        const qs = gs.map((g) => { const q = g(), h = this.places[q]!.home; return h === 0 ? q : this.shared(h, g); });
        place = this.place("", "value", this.places[qs[0]!]!.node, undefined, 0);
        this.writing(0, () => { for (const q of qs) this.emit(["copy", place!, q], this.places[q]!.node); });
      }
      return place;
    };
  }

  // ----- what may have changed a property -----
  //
  // A property is what a test has let through until something is stored there. Who asks the text what runs in between has to
  // know all that can run something: a getter, a conversion, an iterator, the name of an error when its stack is first asked
  // for. So nobody asks the text, but the instructions, which have to say all of that anyway. What none of those here is known
  // for may do anything.

  /** Gives the properties that may have changed as they are, when everything has been written. */
  private settle(): void {
    this.initSettleState();
    const emitGuarded = (to: number, at: ts.Node, guards: ReadonlySet<number>, raw: (d: number) => Instr): void => {
      if (guards.size > 64) { this.emit(raw(to), at); return; }
      const x = this.temp(at);
      this.emit(raw(x), at);
      if (guards.size === 1) { for (const g of guards) this.emit(["assume", to, x, ["there", g], true], at); return; }
      const any = this.temp(at);
      for (const g of guards) this.emit(["copy", any, g], at);
      this.emit(["assume", to, x, ["there", any], true], at);
    };
    // (`x[k]` may have any name, and that of a symbol, but no private one and none of a variable: these begin with a number)
    const isSpelled = (k: string): boolean => !/^\ue001\d/.test(k) && !isEntry(k);
    // (what a map has for a key is there until something is taken out, and what has been asked of it is so until anything is put in)
    const matchName = (k: string, names: readonly string[]): boolean => names.includes(told(k)) || (k === INDEX && names.some(isIndexed)) || (k === LESS || k === VALUES ? names.some((n) => isEntry(n) && (k === LESS || n.startsWith(HELD))) : isSpelled(k) && names.some(isBy));
    for (const { fn, at, base, names, mixed, kept, refined, to, of, raw, getterDeps } of this.again) {
      const guards = new Set<number>();
      let changed = false;
      const links = !mixed && this.linksStay();
      /** What the names are read of under which what is stored as `k` may stand, if that is known, and each may be told apart from what it is stored in: as
       *  nobody knows the name, or as it is the size of a collection. */
      const readOf = (k: string): number[] | undefined => {
        const all: number[] = [];
        if (!links) return undefined;
        for (const [n, name] of names.entries()) if (matchName(k, [name])) {
          const q = n === names.length - 1 && of !== undefined ? of : n === 0 ? base : undefined;
          if (q === undefined || !(isBy(name) || isEntry(name) || k === SIZE)) return undefined;
          all.push(q);
        }
        return all;
      };
      /** Something stands there where the property is read of one of the things that tell something else now: an address, or an answer. */
      const tells = (those: readonly number[]): number => {
        const all = ["URL", "Response", "Request"].map((k) => this.libraryIds.get(k));
        let teller = 0;
        this.writing(fn, () => {
          teller = this.temp(at);
          for (const q of those) {
            this.emit(["assume", teller, q, ["inst", this.placeOfAny(all.flatMap((c) => c ?? []), at)], true], at);
            // (one that callers hand over may be of a class that this program does not name)
            if (all.includes(undefined)) this.emit(["assume", teller, q, ["made", "typed"], true], at);
          }
        });
        return teller;
      };
      const oHint = names.length === 1 && of !== undefined && (ts.isPropertyAccessExpression(at) || ts.isElementAccessExpression(at)) ? this.hintClassOf(at.expression) : undefined;
      let pureGuardPlace: number | undefined;
      const pureGuard: Guard | undefined = getterDeps && of !== undefined ? () => {
        if (pureGuardPlace === undefined) this.writing(fn, () => { pureGuardPlace = this.runsAccessor(of, getterDeps.name, getterDeps.classes, true, at); });
        return pureGuardPlace!;
      } : undefined;
      if (getterDeps?.needsProtoSafe && pureGuard) {
        if (!this.protoSafe()) guards.add(pureGuard());
        else if (this.unmade.has("prototype")) guards.add(this.andGuard(this.protoGuardFn, pureGuard)());
      }
      for (const e of this.effects(fn)) {
        if (changed) continue;
        if (refined.slices) {
          if (!refined.slices.some((sl) => this.between(e.node, { from: sl.from, tests: sl.tests, region: refined.region, flow: true, ...(sl.skip ? { skip: sl.skip } : {}) }, at))) continue;
        } else {
          if (!this.between(e.node, refined, at)) continue;
        }
        const all = this.summary(e);
        // (what is said of the property of any name is not changed by a store into something else. An element is stored in one of `elems`)
        const only = all.elems, its = (k: string): boolean => only !== undefined && (k === INDEX || isIndexed(k)) && readOf(k) !== undefined, same = (those: readonly number[], more: readonly Guard[] = []): void => {
          if (!those.length || !only!.length) return;
          const g = this.sameArray(fn, at, only!, those.map((base) => ({ base })));
          for (const h of this.unmade.has("prototype") ? [g, this.protoGuardFn] : [g]) guards.add(more.reduce((g, m) => this.andGuard(m, g), h)());
        };
        const theirs = (k: string): boolean => k !== SIZE && k.startsWith(TELLS) && readOf(k) !== undefined, found = all.names.filter((k) => matchName(k, names));
        if (all.any || all.names.some((k) => k === kept) || found.some((k) => !its(k) && !theirs(k))) { changed = true; continue; }
        for (const k of found) if (theirs(k)) { guards.add(tells(readOf(k)!)); break; }
        same([...new Set(found.filter(its).flatMap((k) => readOf(k)!))]);
        // (a text spells no private name. What each of the others is read of may be what is stored in)
        if (all.texts.length && all.elems?.length !== 0 && names.some(isSpelled)) {
          const those = mixed ? undefined : names.length === 1 ? [of ?? base] : names.length === 2 && of !== undefined ? [base, of] : undefined;
          const one = those && all.elems && this.linksStay() ? [this.sameArray(fn, at, all.elems, those.filter((_, n) => isSpelled(names[n]!)).map((base) => ({ base }))), ...(this.unmade.has("prototype") ? [this.protoGuardFn] : [])] : undefined;
          for (const t of all.texts) if (one) for (const g of one) guards.add(this.andGuard(t, g)()); else guards.add(t());
        }
        for (const gn of all.guardedNames) if (gn.name === kept || matchName(gn.name, names)) { if (gn.name !== kept && its(gn.name)) same(readOf(gn.name)!, [gn.guard]); else guards.add(gn.guard()); }
        for (const w of all.writes) {
          if (!matchName(w.name, names)) continue;
          // Writes to freshly allocated objects in callees (or disjoint/after/vs-preexisting in the same fn) cannot alias `of`.
          // (which of two things made here is the other's prototype nobody asks: where that can be, a store to the one may be seen in the other)
          if (w.freshInFn && (w.fn !== fn || this.isFreshAfter(fn, w.target, refined) || (of !== undefined && !this.relinks && (this.preExistingInFn(fn, of) || this.disjointFresh(fn, w.target, of))))) {
            if (w.freshGuards?.length) {
              for (const fg of w.freshGuards) {
                const fgShared: Guard = w.fn === fn ? fg : () => this.shared(w.fn, fg);
                guards.add(w.edgeGuard ? this.andGuard(w.edgeGuard, fgShared)() : fgShared());
              }
            }
            continue;
          }
          // Try separating `w.target` and `of` via a guaranteed-evaluated class `C` (sound by Law of Excluded Middle).
          // (what a class's instances get from its prototype changes with that, which is no instance)
          const those = readOf(w.name);
          if (names.length === 1 && of !== undefined && this.protoSafe()) {
            const cw = w.hintCls !== undefined && this.guaranteedClass(w.hintCls) && (oHint === undefined || !this.isBelow(oHint, w.hintCls)) ? w.hintCls : undefined;
            const co = cw === undefined && oHint !== undefined && this.guaranteedClass(oHint) && (w.hintCls === undefined || !this.isBelow(w.hintCls, oHint)) ? oHint : undefined;
            const sep = cw ?? co;
            if (sep !== undefined) {
              const isW = cw !== undefined;
              const gwRaw = this.classInstGuard(w.fn, w.target, sep, !isW, w.node);
              const gw: Guard = w.fn === fn ? gwRaw : () => this.shared(w.fn, gwRaw);
              const go = this.classInstGuard(fn, of, sep, isW, at);
              for (const g of this.unmade.has("prototype") ? [gw, go, this.protoGuardFn] : [gw, go]) guards.add(w.edgeGuard ? this.andGuard(w.edgeGuard, g)() : g());
              continue;
            }
          }
          if (those) {
            const g = this.sameArray(fn, at, this.storedIn(w), those.map((base) => ({ base })));
            for (const h of this.unmade.has("prototype") ? [g, this.protoGuardFn] : [g]) guards.add(w.edgeGuard ? this.andGuard(w.edgeGuard, h)() : h());
            continue;
          }
          if (w.edgeGuard) guards.add(w.edgeGuard());
          else { changed = true; break; }
        }
        if (getterDeps && pureGuard && getterDeps.names.length && all.elems?.length !== 0) for (const t of all.texts) guards.add(this.andGuard(t, pureGuard)());
        // Check pure-getter backing-field dependencies guarded by `runsAccessor(of, k, pureClasses)` (no `of` aliasing separation).
        if (!changed && getterDeps && pureGuard && getterDeps.names.length > 0) {
          if (all.names.some((k) => matchName(k, getterDeps.names))) {
            guards.add(pureGuard());
          } else {
            for (const gn of all.guardedNames) if (matchName(gn.name, getterDeps.names)) guards.add(this.andGuard(gn.guard, pureGuard)());
            for (const w of all.writes) {
              if (!matchName(w.name, getterDeps.names)) continue;
              if (w.freshInFn && (w.fn !== fn || this.isFreshAfter(fn, w.target, refined))) {
                if (w.freshGuards?.length) {
                  for (const fg of w.freshGuards) {
                    const fgShared: Guard = w.fn === fn ? fg : () => this.shared(w.fn, fg);
                    guards.add(this.andGuard(w.edgeGuard ? this.andGuard(w.edgeGuard, fgShared) : fgShared, pureGuard)());
                  }
                }
                continue;
              }
              guards.add(w.edgeGuard ? this.andGuard(w.edgeGuard, pureGuard)() : pureGuard());
            }
          }
        }
        if (!changed) for (const g of all.guards) guards.add(g());
      }
      if (!changed && !guards.size) continue;
      this.writing(fn, () => {
        if (changed) { this.emit(raw(to), at); return; }
        emitGuarded(to, at, guards, raw);
      });
    }
    const checkBound = (fn: number, at: ts.Node, bound: Bound, selfSet?: ts.Node, cuts = false): { changed: boolean; guards: Set<number> } => {
      const guards = new Set<number>();
      let changed = false;
      const chain: Bound[] = [];
      const props: string[] = [];
      const noGrowBounds: Bound[] = [];
      this.eachBound(bound, (b) => {
        chain.push(b);
        if (b.arr.prop !== undefined) props.push(b.arr.prop);
        if (b.spec.kind === "copyOf" && b.spec.src.prop !== undefined) props.push(b.spec.src.prop);
        if (b.spec.kind === "lenLe" && b.spec.other.prop !== undefined) props.push(b.spec.other.prop);
        if (b.noGrow !== undefined) noGrowBounds.push(b);
        if (b.guards) for (const g of b.guards) { const q = g(); if (q < 0) changed = true; else guards.add(q); }
        if (b.needsProtoSafe) {
          if (!this.protoSafe()) changed = true;
          else if (this.unmade.has("prototype")) guards.add(this.protoGuardFn());
        }
      });
      // (a length that is stored again may have been a smaller one in between: what it is then made longer by is not there)
      if (cuts && chain.some((b) => this.runsAgain(at, b.tests))) changed = true;
      if (changed) return { changed: true, guards };
      // A fresh unescaped local array with no dependency on another array's length cannot be shrunk by external calls.
      const singleFresh = noGrowBounds.length === 0 && bound.arr.prop === undefined && chain.every((b) => b.arr.key === bound.arr.key)
        ? this.freshUnescaped(bound.arr.base, fn, at) : undefined;
      if (singleFresh) {
        for (const g of singleFresh.guards) { const q = g(); if (q < 0) return { changed: true, guards }; guards.add(q); }
        for (const e of this.effects(fn)) {
          if (selfSet !== undefined && e.selfSet === selfSet) continue;
          if (e.elemTarget === bound.arr.base && e.keyGuard && (e.node === at || this.between(e.node, singleFresh.alloc, at))) guards.add(e.keyGuard());
        }
        return { changed: false, guards };
      }
      // (the length is the array's own: what is done to another one says nothing of it. The property that it stands in is looked at by its name)
      const arrays = new Map<string, { base: number; prop?: string }>();
      for (const b of chain) for (const r of [b.arr, ...(b.spec.kind === "copyOf" ? [b.spec.src] : []), ...(b.spec.kind === "lenLe" ? [b.spec.other] : [])]) arrays.set(r.key, { base: r.base, ...(r.prop !== undefined ? { prop: r.prop } : {}) });
      for (const e of this.effects(fn)) {
        if (changed) break;
        if (selfSet !== undefined && e.selfSet === selfSet) continue;
        const hitSelf = selfSet !== undefined && e.node === at;
        let hit = hitSelf;
        if (!hit) for (const b of chain) if (this.between(e.node, b, at)) { hit = true; break; }
        if (!hit) continue;
        const all = this.summary(e);
        changed = all.any || all.names.some((k) => props.includes(told(k)));
        if (changed) break;
        let same: Guard | undefined;
        /** What is done to some array, if the guard says so: is it one of these? */
        const touches = (by?: Guard): void => {
          if (all.elems && !all.elems.length) return;
          if (all.elems) same ??= this.sameArray(fn, at, all.elems, [...arrays.values()]);
          const g = same && by ? this.andGuard(by, same) : same ?? by;
          if (g) guards.add(g()); else changed = true;
        };
        if (all.names.includes("length")) touches();
        // (and what a text names may be the property that the array stands in)
        if (all.texts.length && all.elems?.length !== 0) {
          const one = all.elems && this.linksStay() ? this.sameArray(fn, at, all.elems, [...arrays.values()].flatMap((a) => (a.prop !== undefined && isSpelled(a.prop) ? [a, { base: a.base }] : [a]))) : undefined;
          for (const t of all.texts) guards.add((one ? this.andGuard(t, one) : t)());
          if (one && this.unmade.has("prototype")) for (const t of all.texts) guards.add(this.andGuard(t, this.protoGuardFn)());
        }
        for (const gn of all.guardedNames) if (gn.name === "length") touches(gn.guard); else if (props.includes(gn.name)) guards.add(gn.guard());
        for (const w of all.writes) {
          if (w.name !== "length" && !props.includes(w.name)) continue;
          if (w.freshInFn && w.fn !== fn) {
            if (w.freshGuards?.length) {
              for (const fg of w.freshGuards) {
                const fgShared: Guard = () => this.shared(w.fn, fg);
                guards.add(w.edgeGuard ? this.andGuard(w.edgeGuard, fgShared)() : fgShared());
              }
            }
            continue;
          }
          if (w.name === "length") touches(w.edgeGuard);
          else if (w.edgeGuard) guards.add(w.edgeGuard());
          else changed = true;
          if (changed) break;
        }
        if (!changed && noGrowBounds.some((ng) => (hitSelf || this.between(e.node, ng, at)) && (e.elemTarget === undefined || e.elemTarget !== ng.noGrow!.skipDst))) {
          if (all.names.includes(INDEX)) touches();
          for (const gn of all.guardedNames) if (gn.name === INDEX) touches(gn.guard);
        }
        if (!changed) for (const g of all.guards) guards.add(g());
      }
      return { changed, guards };
    };
    const emitGuardedTarget = (of: number, at: ts.Node, guards: ReadonlySet<number>, emit: (targetOf: number) => void): void => {
      if (guards.size > 64) { emit(of); return; }
      const guarded = this.temp(at);
      if (guards.size === 1) {
        for (const g of guards) this.emit(["assume", guarded, of, ["there", g], true], at);
      } else {
        const any = this.temp(at);
        for (const g of guards) this.emit(["copy", any, g], at);
        this.emit(["assume", guarded, of, ["there", any], true], at);
      }
      emit(guarded);
    };
    for (const { fn, at, to, of, idx, bound } of this.bounded) {
      const { changed, guards } = checkBound(fn, at, bound);
      if (!changed && !guards.size) continue;
      this.writing(fn, () => {
        // (nothing that happens makes a text shorter)
        const list = this.ofOneText(at, bound) ? this.temp(at) : of;
        if (list !== of) this.emit(["assume", list, of, ["typeof", "string"], false], at);
        if (changed) { this.emit(["index", to, list, idx], at); return; }
        emitGuarded(to, at, guards, (d) => ["index", d, list, idx]);
      });
    }
    for (const { fn, at, target, of, idx, val, bound } of this.boundedWrites) {
      const { changed, guards } = checkBound(fn, at, bound, target);
      if (!changed && !guards.size) continue;
      this.writing(fn, () => {
        if (changed) { this.emit(["setIndex", of, idx, val], at); return; }
        emitGuardedTarget(of, at, guards, (g) => this.emit(["setIndex", g, idx, val], at));
      });
    }
    for (const { fn, at, target, of, val, bound } of this.boundedLengths) {
      const { changed, guards } = checkBound(fn, at, bound, target, true);
      if (!changed && !guards.size) continue;
      this.writing(fn, () => {
        if (changed) { this.emit(["set", of, "length", val], at); return; }
        emitGuardedTarget(of, at, guards, (g) => this.emit(["set", g, "length", val], at));
      });
    }
    this.writeRare();
  }
  /** May it be a text that is read there, and does the bound say nothing but how long that one is, which stands in a variable? */
  private ofOneText(at: ts.ElementAccessExpression, bound: Bound): boolean {
    let one = bound.arr.prop === undefined;
    this.eachBound(bound, ({ arr, spec }) => { for (const r of [arr, ...(spec.kind === "copyOf" ? [spec.src] : []), ...(spec.kind === "lenLe" ? [spec.other] : [])]) if (r.key !== bound.arr.key) one = false; });
    const t = this.typeOf(at.expression);
    return one && (t.isUnion() ? t.types : [t]).some((u) => u.flags & ts.TypeFlags.StringLike);
  }
  /** What stands there where that may happen: what the program has given to things from outside, now that everything is known that may get
   *  there. */
  private writeRare(): void {
    const theirs: Test = ["made", "outside"], some: Test = ["has", "toString"];
    for (const [which, all] of this.rare) for (const { fn, node, by, to } of which === "stored" ? this.stores : this.foundThere) this.writing(fn, () => {
      const test = (q: number, t: Test, truth: boolean, d = this.temp(node)): number => { this.emit(["assume", d, q, t, truth], node); return d; };
      // (a primitive runs nothing when it becomes a text)
      test(which === "stored" ? test(by, some, true) : by, ["there", test(to, theirs, true)], true, all);
    });
  }
  /** Writes something into a function that is not the one here, or that all of it has in common: what holds where it is first
   *  needed does not hold there. */
  private writing(fn: number, write: () => void): void { const outer = this.fn, refined = this.refined, bounds = this.bounds, flow = this.flow, flowKnown = this.flowKnown; this.fn = fn; this.refined = []; this.bounds = []; this.flow = undefined; this.flowKnown = undefined; write(); this.fn = outer; this.refined = refined; this.bounds = bounds; this.flow = flow; this.flowKnown = flowKnown; }
  /** May what happens at `n` happen between the test and the read at `at`? */
  private between(n: ts.Node, { from, tests, region, rounds, flow, skip }: { from: number; tests: readonly ts.Node[]; region: readonly ts.Node[]; rounds?: true; flow?: true; skip?: readonly ts.Node[] }, at: ts.Node): boolean {
    if (rounds && region.some((r) => inside(n, r))) return true;
    for (let p: ts.Node | undefined = at; p; p = p.parent) {
      const here = tests.every((t) => inside(t, p!));
      // (a `for` initializer runs only once before the loop, so body/incrementor effects still precede subsequent iterations)
      const once = here && ts.isIterationStatement(p, false) ? onlyOnce(p) : undefined;
      if (here && (!once || !tests.every((t) => inside(t, once)))) break;
      if (inside(n, p) && this.before(n, p, at)) return true;
      if (here) break;
    }
    // (a `for` goes on behind its body)
    const loop = ts.findAncestor(at, (p) => p.parent !== undefined && ts.isForStatement(p.parent) && p.parent.incrementor === p)?.parent as ts.ForStatement | undefined;
    if (loop && inside(n, loop.statement)) return true;
    if (tests.some((t) => inside(n, t))) return n.end > from && !inside(at, n);
    return region.some((r) => inside(n, r)) && (!flow || (!region.includes(n) && (n.end > from || tests.some((t) => this.runsBehind(n, t, at))))) && !skip?.some((sk) => inside(n, sk))
      && (n.pos < at.end || this.runsBehind(at, n)) && !(inside(at, n) && after(n, at));
  }
  /** Does `n` run behind `m` though it stands in front of it? What is assigned to does behind the value that is taken apart, or gone through; what a
   *  `for` does at the end of a round behind its body; the statements of a clause behind what every `case` asks for. (`at`: where that is asked from.
   *  Within the part that `m` is in, and behind a `for`, `n` has run behind it in the round before only, which `before` sees to.) */
  private runsBehind(n: ts.Node, m: ts.Node, at?: ts.Node): boolean {
    const isIn = (x: ts.Node, ys: readonly (ts.Node | undefined)[]): boolean => ys.some((y) => y !== undefined && inside(x, y));
    const are = (behind: readonly (ts.Node | undefined)[], before: readonly (ts.Node | undefined)[]): boolean => isIn(n, behind) && isIn(m, before) && !(at && isIn(at, before));
    for (let p: ts.Node | undefined = n.parent; p; p = p.parent) {
      if (!inside(m, p)) continue;
      if (ts.isBinaryExpression(p) ? p.operatorToken.kind === K.EqualsToken && isTakenApart(p.left) && are([p.left], [p.right])
        : ts.isVariableDeclaration(p) || ts.isBindingElement(p) || ts.isParameter(p) ? are([p.name], [p.initializer])
        : ts.isForInStatement(p) || ts.isForOfStatement(p) ? are([p.initializer], [p.expression])
        : ts.isForStatement(p) ? are([p.incrementor], [p.statement]) && (!at || isIn(at, [p.incrementor]))
        : ts.isCaseBlock(p) && are(p.clauses.flatMap((c) => [...c.statements]), p.clauses.map((c) => (ts.isCaseClause(c) ? c.expression : undefined)))) return true;
    }
    return false;
  }
  /** May `at` run in one round after the other without the tests in between? */
  private runsAgain(at: ts.Node, tests: readonly ts.Node[]): boolean {
    for (let p = at.parent; p && !isFunction(p); p = p.parent) {
      if (!ts.isIterationStatement(p, false)) continue;
      const once = onlyOnce(p);
      if (tests.every((t) => inside(t, p) && !(once && inside(t, once)))) return false;
      if (!(once && inside(at, once)) && !this.exitsLoop(at, p)) return true;
    }
    return false;
  }
  /** True when `n` lies inside a statement `s` of loop `p` that always exits `p` (`return`/`throw`/`break`),
   *  with no enclosing `try`, `switch`, or inner loop between `s` and `p`, so `n` cannot execute before `at` on any later iteration. */
  private exitsLoop(n: ts.Node, p: ts.IterationStatement): boolean {
    let found = false;
    for (let cur: ts.Node | undefined = n; cur && cur !== p; cur = cur.parent) {
      if (found && (ts.isTryStatement(cur) || ts.isSwitchStatement(cur) || ts.isIterationStatement(cur, false))) return false;
      if (!found && ts.isStatement(cur) && [...this.ways(cur).keys()].every((k) => k === "break")) found = true;
    }
    return found;
  }
  /** Does `n` run before `at` in the construct `p`, though it may stand behind it? What a loop has run in the round before does (but
   *  not before what it begins with, or goes through: that is worked out once); so does what every case of a `switch` asks for, and
   *  what is taken apart by a pattern in front of it. */
  private before(n: ts.Node, p: ts.Node, at: ts.Node): boolean {
    if (ts.isIterationStatement(p, false)) { const once = onlyOnce(p); return (!once || !inside(at, once)) && !this.exitsLoop(n, p); }
    if (ts.isCaseBlock(p)) return p.clauses.some((c) => ts.isCaseClause(c) && inside(n, c.expression));
    const by = ts.isBinaryExpression(p) && isTakenApart(p.left) && inside(at, p.left) ? p.right : (ts.isVariableDeclaration(p) || ts.isBindingElement(p) || ts.isParameter(p)) && inside(at, p.name) ? p.initializer : undefined;
    return by !== undefined && inside(n, by);
  }
  /** What the instructions of a function may do to a property of something that is there already. */
  private effects(f: number): readonly Effect[] {
    let all = this.effectsOf.get(f);
    if (!all) {
      this.effectsOf.set(f, all = []);
      const { code } = this.fns[f]!, at = this.at[f]!;
      // (what is asked for something at each node, and where the library is called, which may call what it keeps)
      // (and what is only read there: what whoever calls the module hands over does nothing then, for so it is promised)
      const asked = new Map<ts.Node, LookedAt[]>(), called = new Set<ts.Node>(), ask = (node: ts.Node, q: number | undefined, read = false): void => { if (q !== undefined) push(asked, node, { q, read }); };
      const rare = new Map<ts.Node, Set<Rare>>(), rarely = (which: Rare, node: ts.Node): void => { rare.set(node, (rare.get(node) ?? new Set()).add(which)); };
      code.forEach((i, n) => {
        // (nor does it where something is handed over that is called later: whoever waits for that, with `await` or `yield`, knows nothing any more. Code that nobody
        //  knows may have put timers of its own in the place of the library's)
        if (this.onlyAsks.has(i) || (this.postponed.has(i) && !this.strangers)) return;
        const node = at[n]!, e = this.effect(i, node, f), to = instrTarget(i);
        if (e) all!.push(e);
        // (what is assigned has been worked out by then. `x ??= v` asks for x first, and that x is still there where it assigns nothing)
        if (to !== undefined && this.kept.has(to)) all!.push({ node: asksFirst(assignEndOf(node)) ? node : assignEndOf(node), any: false, names: [keptName(to)], guards: [], calls: [] });
        if (e?.any) return;
        // (`instanceof` hands something to code from outside where that has the class, and calls nobody else)
        if (i[0] === "lib" && !ts.isBinaryExpression(node) && !this.quietly(node)) called.add(node);
        const looked = looksInto(i, !ts.isCallExpression(node));
        if (this.strangers) for (const q of looked) ask(node, q, this.libraryMode && READING.has(i[0]));
        else if (this.meets) {
          if (i[0] === "set" && !isIndexed(i[2]) && !this.plainly.has(node)) { this.stores.push({ fn: f, node, by: i[3], to: i[1] }); rarely("stored", node); }
          if (looked.length && this.foundThere.length) rarely("asked", node);
        }
      });
      for (const { node, of } of this.looks.get(f) ?? []) {
        if (of !== undefined) { if (this.strangers) ask(node, of, this.libraryMode); continue; }
        const e = node as Call | ts.NewExpression, c = bare(calleeOf(e)), g = this.functionOfName(c), lib = this.libraryPath(c);
        if (g && this.fnOf.has(g)) continue;
        const given = this.quietly(e);
        if (given) { if (given.length) all.push({ node, any: false, names: [], guards: [], calls: [], theirs: this.runsGiven(f, node, given) }); continue; }
        if (lib !== undefined && !OF_THE_LANGUAGE.test(lib)) called.add(node);
        // (a method of the library's may call what it keeps, too: `c.abort()`)
        if (ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c)) ask(node, this.valueOf.get(c.expression));
        if (this.strangers) for (const a of argumentsOf(e)) ask(node, this.valueOf.get(a), this.libraryMode && lib !== undefined && LISTING.has(lib));
      }
      for (const node of new Set([...asked.keys(), ...called])) all.push({ node, any: false, names: [], guards: [], calls: [], theirs: this.runsTheirs(f, node, asked.get(node) ?? [], called.has(node)) });
      for (const [node, which] of rare) all.push({ node, any: false, names: [], guards: [], calls: [], rare: [...which] });
      const method = this.changing.get(f), [whose = "", , k = ""] = method?.split(".") ?? [];
      if (COLLECTIONS.has(whose)) { if (SIZED.has(k)) all.push({ node: this.file, any: false, names: ["size"], guards: [], calls: [] }); }
      else if (method !== undefined) all.push({ node: this.file, any: false, names: [], guards: [this.objectsAt(f, this.fns[f]!.self)], calls: [] });
      for (const { node, name } of this.deletes.get(f) ?? []) all.push({ node, any: name === undefined, names: name === undefined ? [] : [name], guards: [], calls: [] });
    }
    return all;
  }
  /** The objects that stand there. */
  private objectsAt(f: number, q: number): Guard {
    let g: number | undefined;
    return () => { if (g === undefined) this.writing(f, () => { this.emit(["assume", g = this.temp(this.file), q, ["has", "toString"], true], this.file); }); return g!; };
  }
  /** Is that a call of something of the library's that runs nothing of what the library keeps (`QUIET`)? Then what it is given that may be more than a primitive,
   *  and may be run. (Not where somebody may have put something else in its place, or on what it is given, or stands behind a proxy. What is printed is written out
   *  (`print`), but for what the callers of a module hand over; and nothing else from outside runs what the program has made.) */
  private quietly(e: ts.Node): readonly Handed[] | undefined {
    if (this.equips || this.strangers || this.proxies || this.everywhere.size || !ts.isCallExpression(e)) return undefined;
    const c = bare(calleeOf(e)), lib = this.libraryPath(c) ?? this.hashes(c);
    if (lib === undefined || !QUIET.test(lib) || (PRINTS.test(lib) && this.overheard)) return undefined;
    const some: Handed[] = [], parts = (a: ts.Expression, called = false): boolean => {
      const x = inParens(a);
      if (ts.isLiteralExpression(x) && !ts.isRegularExpressionLiteral(x) || x.kind === K.TrueKeyword || x.kind === K.FalseKeyword) return true;
      if (ts.isObjectLiteralExpression(x)) return x.properties.every((p) => ts.isPropertyAssignment(p) && !ts.isComputedPropertyName(p.name) && p.name.text !== "__proto__" && parts(p.initializer));
      if (ts.isArrayLiteralExpression(x)) return x.elements.every((y) => !ts.isSpreadElement(y) && !ts.isOmittedExpression(y) && parts(y));
      const q = this.valueOf.get(a);
      if (q !== undefined) some.push({ q, called });
      return q !== undefined;
    };
    if (SHOWS.test(lib) && !this.libraryMode) return some;
    return e.arguments.every((a, n) => (LATER.test(lib) && n > 1) || (!ts.isSpreadElement(a) && parts(a, WHENEVER.test(lib) || n === (LATER.test(lib) ? 0 : LISTENS.test(lib) ? 1 : -1)))) ? some : undefined;
  }
  private overheardThere: boolean | undefined;
  /** May the program listen to who begins to listen, or stops? (What prints does so for a moment. A name that nobody can read may be that.) */
  private get overheard(): boolean {
    if (this.overheardThere !== undefined) return this.overheardThere;
    const LISTEN = new Set(["on", "once", "addListener", "prependListener", "prependOnceListener"]);
    const told = (t: ts.Type): boolean => (t.isUnion() ? t.types.every(told) : t.isStringLiteral() && !/^(newListener|removeListener)$/.test(t.value));
    const see = (n: ts.Node): boolean => {
      if (ts.isPropertyAccessExpression(n) && LISTEN.has(n.name.text)) { const p = n.parent, g = this.functionOfName(n); if (!(g && this.fnOf.has(g)) && !(ts.isCallExpression(p) && p.expression === n && p.arguments.length > 0 && told(this.typeOf(p.arguments[0]!)))) return true; }
      if (ts.isElementAccessExpression(n) && !(ts.isStringLiteralLike(n.argumentExpression) && !LISTEN.has(n.argumentExpression.text))) { const t = this.typeOf(n.expression); if (t.flags & ts.TypeFlags.Any || t.getProperty("on")) return true; }
      if (ts.isBindingElement(n) && LISTEN.has((n.propertyName ?? n.name).getText())) return true;
      return ts.forEachChild(n, see) === true;
    };
    return this.overheardThere = see(this.file);
  }
  /** Something of what the library keeps stands there where something of what is given is more than a primitive. */
  private runsGiven(f: number, node: ts.Node, given: readonly Handed[]): Guard {
    let g: number | undefined;
    return () => {
      if (g === undefined) this.writing(f, () => {
        const s = this.temp(node), at = this.temp(node);
        for (const { q, called } of given) {
          // (bytes have what bytes have: nothing of the program's that runs can be put on them)
          const some = this.temp(node), mine = this.libraryMode ? some : this.temp(node), other = called ? this.temp(node) : mine;
          this.emit(["assume", some, q, ["made", "numbers"], false], node);
          if (!this.libraryMode) this.emit(["assume", mine, some, ["made", "outside"], false], node);
          if (called) this.emit(["assume", other, mine, ["typeof", "function"], false], node);
          this.emit(["assume", s, other, ["has", "toString"], true], node);
        }
        this.emit(["assume", at, this.ours, ["there", s], true], node);
        g = at;
      });
      return g!;
    };
  }
  /** Something stands there where code from outside may run for what is asked at the node, and calls what the program has made. */
  private runsTheirs(f: number, node: ts.Node, asked: readonly LookedAt[], called: boolean): Guard {
    let g: number | undefined;
    if (!asked.length) return () => this.ours;
    return () => {
      if (g === undefined) this.writing(f, () => {
        const s = this.temp(node), at = this.temp(node);
        for (const { q: at, read } of asked) {
          const q = read ? this.temp(node) : at;
          if (read) this.emit(["assume", q, at, ["made", "typed"], false], node);
          this.emit(["assume", s, q, ["made", "outside"], true], node);
          if (this.strangers) this.goneOut(q, s, node);
        }
        this.emit(["assume", at, s, ["there", this.ours], true], node);
        if (called) this.emit(["copy", at, this.ours], node);
        g = at;
      });
      return g!;
    };
  }
  private effect(i: Instr, node: ts.Node, f: number): Effect | undefined {
    const state = this.initSettleState();
    const is = (e: Partial<Effect>): Effect => ({ node, any: false, names: [], guards: [], calls: [], ...e });
    /** A place for what something stands at `q` of, if the test lets it through. */
    const guard = (q: number, ...tests: [Test | (() => Test), boolean][]): Guard => {
      let g: number | undefined;
      return () => {
        if (g === undefined) this.writing(f, () => { let s = q; for (const [test, truth] of tests) { const d = this.temp(node); this.emit(["assume", d, s, typeof test === "function" ? test() : test, truth], node); s = d; } g = s; });
        return g!;
      };
    };
    const own = (q: number, k: string): Guard => { let g: number | undefined; return () => { if (g === undefined) this.writing(f, () => this.besideAll(() => this.emit(["own", g = this.temp(node), q, k], node))); return g!; }; };
    const object: [Test, boolean][] = [[["has", "toString"], true], [["made", "outside"], false]], noNumber: [Test, boolean] = [["typeof", "number"], false];
    const numbered = this.numbered ??= this.accessors.some(isNumberKey);
    /** Coercion guard: for an array of primitives (with no numbered getters, own methods, proxies, relinks, strangers, or
     *  patched coercers), coercing the array only runs user code if a direct or nested element is a non-array object. */
    const coerces = (q: number): Guard => {
      if (numbered || this.replaces || this.relinks || this.strangers || arrayCoercers.some((k) => this.everywhere.has(k))) return guard(q, ...object);
      let g: number | undefined;
      return () => {
        if (g === undefined) this.writing(f, () => {
          const hasToStr = this.temp(node), own = this.temp(node), bad = this.temp(node);
          // Filter out primitives and `outside` BEFORE checking `["arr"] true`, so `elem` never pulls `this.gone` from `outside`.
          this.emit(["assume", hasToStr, q, ["has", "toString"], true], node);
          this.emit(["assume", own, hasToStr, ["made", "outside"], false], node);
          this.emit(["assume", bad, own, ["arr"], false], node);
          const arrs = this.temp(node), els = this.temp(node), elHas = this.temp(node), elOwn = this.temp(node), nested = this.temp(node);
          this.emit(["assume", arrs, own, ["arr"], true], node);
          this.emit(["elem", els, arrs], node);
          this.emit(["assume", elHas, els, ["has", "toString"], true], node);
          this.emit(["assume", elOwn, elHas, ["made", "outside"], false], node);
          this.emit(["assume", nested, elOwn, ["arr"], true], node);
          this.emit(["elem", els, nested], node);
          this.emit(["assume", bad, elOwn, ["arr"], false], node);
          // (an object that the program writes out does what every object does, but for what it has under one of these names itself)
          const asked = [...coercers, TO_STRING_TAG];
          if (this.libraryMode || this.proxies || asked.some((k) => this.everywhere.has(k) || this.accessors.has(k))) { g = bad; return; }
          const plain = this.temp(node), other = this.temp(node);
          this.emit(["assume", plain, bad, ["made", "literal"], true], node);
          this.emit(["assume", other, bad, ["made", "literal"], false], node);
          for (const k of asked) this.besideAll(() => this.emit(["own", other, plain, k], node));
          g = other;
        });
        return g!;
      };
    };
    /** Those of them whose `stack` may be made when it is asked for: that calls what the program has put into `Error.prepareStackTrace`. (An object or
     *  an array that the program writes out is no error, and has the stack of one only where something has given it that. And what whoever calls
     *  the module hands over runs nothing when it is read: so it is promised.) To be written where `f` is. */
    const stacked = (o: number): number[] => {
      if (this.relinks) return [o];
      let s = o;
      for (const test of [["made", "literal"], ["arr"], ...(this.libraryMode ? [["made", "typed"]] : [])] as Test[]) { const d = this.temp(node); this.emit(["assume", d, s, test, false], node); s = d; }
      if (this.stackGiven === null) return [s];
      const those = this.temp(node);
      this.emit(["assume", those, o, ["same", this.stackGiven], true], node);
      return [s, those];
    };
    /** A URL among these: it makes a text of what is stored under the name of one of its parts, and its other parts change with that one. */
    const addressed = (o: number): Guard => {
      let g: number | undefined;
      return () => { if (g === undefined) this.writing(f, () => { this.emit(["assume", g = this.temp(node), o, ["inst", this.libraryClass("URL")], true], node); }); return g!; };
    };
    const guardAddress = (o: number, val: number): Guard[] => {
      if (!this.libraryNames.has("URL")) return [];
      const urls = addressed(o);
      let g: number | undefined;
      return [() => {
        if (g === undefined) {
          const its = urls();
          this.writing(f, () => {
            let s = val;
            for (const [test, truth] of object) { const d = this.temp(node); this.emit(["assume", d, s, test, truth], node); s = d; }
            this.emit(["assume", g = this.temp(node), s, ["there", its], true], node);
          });
        }
        return g!;
      }];
    };
    const otherParts = (o: number, k: string): WriteSite[] => {
      if (!URL_PARTS.includes(k) || !this.libraryNames.has("URL")) return [];
      const edgeGuard = addressed(o);
      return URL_PARTS.filter((q) => q !== k).map((q) => ({ ...writeSite(o, q), edgeGuard }));
    };
    /** Value coercion guard for `setIndex`: only TypedArrays (`made numbers`) coerce stored values when the index is a number. */
    const guardNums = (o: number, val: number): Guard => {
      let g: number | undefined;
      return () => {
        if (g === undefined) this.writing(f, () => {
          const nums = this.temp(node);
          this.emit(["assume", nums, o, ["made", "numbers"], true], node);
          let s = val;
          for (const [test, truth] of object) { const d = this.temp(node); this.emit(["assume", d, s, test, truth], node); s = d; }
          this.emit(["assume", g = this.temp(node), s, ["there", nums], true], node);
        });
        return g!;
      };
    };
    /** Where what stands at `o` runs something as it is asked for what a text names, if something stands at the guard, or is given that as `value`: what has
     *  an accessor, and an array that is given its length. (What is from outside: `runsTheirs`.) */
    const running = (o: number, text: Guard, value?: number): Guard => {
      let g: number | undefined;
      return () => {
        if (g === undefined) {
          const by = text();
          this.writing(f, () => {
            const those = this.temp(node), part = (...tests: [Test, boolean][]): void => {
              let s = o;
              for (const [n, [test, truth]] of tests.entries()) { const d = n === tests.length - 1 ? those : this.temp(node); this.emit(["assume", d, s, test, truth], node); s = d; }
            };
            if (this.accessors.size) {
              const all = [...new Set([...this.classAccessors.values()].flat())].flatMap((c) => this.copiesOf(this.classOf.get(c)!)), own = this.temp(node);
              if (all.length) part([["inst", this.placeOfAny(all, node)], true]);
              this.besideAll(() => this.emit(["accessor", own, o, null, value === undefined], node));
              part([["there", own], true]);
            }
            if (value !== undefined) {
              const made = this.temp(node);
              this.emit(["assume", made, value, object[0]![0], object[0]![1]], node);
              part([["arr"], true], [["there", made], true]);
            }
            this.emit(["assume", g = this.temp(node), those, ["there", by], true], node);
          });
        }
        return g!;
      };
    };
    /** Receiver-tracked write site for `set`, `define`, and `update`. */
    const writeSite = (target: number, name: string): WriteSite => {
      const freshInfo = this.freshPlaceInfo(f, target, !this.buildingWild);
      let hintCls: number | undefined;
      if (target === this.fns[f]!.self) hintCls = state.fnClass.get(f);
      else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) hintCls = this.hintClassOf(node.expression);
      else if (ts.isBinaryExpression(node)) {
        const lhs = bare(node.left);
        if (ts.isPropertyAccessExpression(lhs) || ts.isElementAccessExpression(lhs)) hintCls = this.hintClassOf(lhs.expression);
      }
      return { name, target, fn: f, node, freshInFn: freshInfo.fresh, ...(freshInfo.guards.length ? { freshGuards: freshInfo.guards } : {}), ...(hintCls !== undefined ? { hintCls } : {}) };
    };
    /** What reading the name of something, or storing it, runs where that is an instance of a class with an accessor there, or
     *  the prototype of one. */
    const accessor = (o: number, k: string, which: (m: ts.ClassElement) => boolean): Partial<Effect> => this.looseAccessors.has(k) ? { any: true } :
      !this.classAccessors.has(k) ? {} : { may: { of: (ids) => { let g: number | undefined; return () => { if (g === undefined) this.writing(f, () => { g = this.runsAccessor(o, k, ids, which === ts.isGetAccessor, node); }); return g!; }; },
        classes: this.classAccessors.get(k)!.flatMap((c) => c.members.filter((m) => (which(m) || ts.isAutoAccessorPropertyDeclaration(m)) && m.name && this.nameOf(m.name) === k).flatMap((m) => this.copiesOf(this.classOf.get(c)!).map((id) => ({ id, calls: this.fnOf.get(m) ?? this.pairs.get(m)?.[which === ts.isGetAccessor ? 0 : 1] })))) } };
    // (a name is spelled for the kernel there: of one that is another here nobody knows anything)
    if ((i[0] === "get" || i[0] === "set" || i[0] === "callm" || i[0] === "define" || i[0] === "preset" || i[0] === "getSuper") && i.some((x) => typeof x === "string" && x.includes("\ue000"))) return is({ any: true });
    switch (i[0]) {
      case "prim": case "const": case "undef": case "null": case "op": case "bitwise": case "fn": case "cls": case "obj": case "arr": case "nums": case "outside": case "typed": case "copy": case "assume": case "own": case "accessor": case "protoOf": case "home": case "target":
      // (a literal and a class get theirs as they are made: what the library gives an object later it defines as well. What a
      //  delete takes away the narrowing asks of `deletes`)
      case "getter": case "setter": case "throw": case "catch": case "norule": case "delete": return undefined;
      // (one that has been made for this call, or for this literal)
      // (what is gone through may be an array with a getter)
      case "elem": case "spread": return numbered ? is({ any: true }) : undefined;
      case "values": return undefined;
      case "assign": {
        const guards = this.accessors.size || this.proxies ? [guard(i[2], ...(this.proxies ? [[["has", "toString"], true] as [Test, boolean]] : object))] : [];
        // (what has only been made to take it nobody has asked before)
        if (state.allWriters.get(i[1])?.every(({ instr }) => instr[0] === "obj")) return guards.length ? is({ guards }) : undefined;
        return is({ names: [INDEX], elems: [{ fn: f, q: i[1] }], texts: () => i[2], guards });
      }
      case "putElem": {
        const recv = ts.isCallExpression(node) && (ts.isPropertyAccessExpression(bare(node.expression)) || ts.isElementAccessExpression(bare(node.expression)))
          ? this.plainPlace((bare(node.expression) as ts.PropertyAccessExpression | ts.ElementAccessExpression).expression) : undefined;
        return is(numbered ? { any: true } : { names: [INDEX], elems: [{ fn: f, q: i[1] }], ...(recv !== undefined ? { elemTarget: recv } : {}) });
      }
      case "shrink": return is({ names: ["length"], elems: [{ fn: f, q: i[1] }], selfSet: node });
      case "lib": return is({ names: [INDEX, "length"] });
      case "coerce": return is({ guards: [coerces(i[1])] });
      // (the first line of an error's stack is made when somebody asks for that, by whatever name; reading a property of `null` always throws before any accessor runs)
      case "get": {
        if (ts.isPropertyAccessExpression(node) && bare(node.expression).kind === K.NullKeyword) return undefined;
        const its = accessor(i[2], i[3], ts.isGetAccessor);
        if (i[3] !== "stack") return is(its);
        let g: number | undefined;
        return is({ ...its, guards: [() => {
          if (g === undefined) this.writing(f, () => { g = this.temp(node); for (const q of stacked(i[2])) this.emit(["copy", g, q], node); });
          return g!;
        }] });
      }
      case "getSuper": return this.accessors.has(i[4]) ? is({ any: true }) : undefined;
      case "index": {
        if (numbered) return is({ guards: [guard(i[2], ...(this.everywhere.size ? [] : [[["has", "toString"], true] as [Test, boolean]])), guard(i[3], ...object)] });
        const keyObj = guard(i[3], ...object), accGuard = running(i[2], guard(i[3], noNumber, ...(this.accessors.has("undefined") ? [] : [[["typeof", "undefined"], false] as [Test, boolean]])));
        let stackPlace: number | undefined;
        const stackGuard: Guard = () => {
          if (stackPlace === undefined) this.writing(f, () => {
            const k = this.temp(node), eq = this.temp(node);
            this.emit(["const", k, "str", "stack"], node);
            this.emit(["assume", eq, i[3], ["same", k], true], node);
            stackPlace = this.temp(node);
            for (const q of stacked(i[2])) this.emit(["assume", stackPlace, eq, ["there", q], true], node);
          });
          return stackPlace!;
        };
        return is({ guards: [keyObj, ...(this.accessors.size ? [accGuard] : []), stackGuard] });
      }
      case "define": return state.freshLiteralDefines.has(i) ? undefined : is({ writes: [writeSite(i[1], i[2])], elems: [{ fn: f, q: i[1] }] });
      // (an object that is only being made nobody has seen, but what gives the name becomes a text)
      case "defineIndex": return is(state.freshLiteralDefines.has(i) ? { guards: [coerces(i[2])] } : { any: true });
      case "preset": return is({ names: [i[2]] });
      case "update": return is({ names: this.changedWith(node), writes: [writeSite(i[2], i[3])], elems: [{ fn: f, q: i[2] }] });
      case "set": {
        const recv = ts.isElementAccessExpression(node) ? this.plainPlace(node.expression) : undefined;
        return is({ ...accessor(i[1], i[2], ts.isSetAccessor), names: [...(isIndexed(i[2]) ? [INDEX] : []), ...this.changedWith(node)], writes: [writeSite(i[1], i[2]), ...otherParts(i[1], i[2])], elems: [{ fn: f, q: i[1] }], guards: isIndexed(i[2]) ? [guard(i[3], ...object)] : URL_PARTS.includes(i[2]) ? guardAddress(i[1], i[3]) : [], selfSet: node, ...(recv !== undefined && namesElement(i[2]) ? { elemTarget: recv } : {}) });
      }
      case "setIndex": {
        const recv = ts.isElementAccessExpression(node) ? this.plainPlace(node.expression) : undefined;
        const kg = guard(i[2], noNumber);
        // (a text may be the name of an accessor, and an object says one when it is asked. There is no rule for `__proto__`)
        return numbered ? is({ any: true, selfSet: node }) : is({ names: [INDEX], elems: [{ fn: f, q: i[1] }], guards: [guard(i[2], ...object), running(i[1], kg, i[3]), guardNums(i[1], i[3])], texts: kg, selfSet: node, ...(recv !== undefined ? { elemTarget: recv, keyGuard: kg } : {}) });
      }
      case "call": {
        const args = i[4], hasMore = i[5] !== undefined;
        const g = ts.isCallExpression(node) ? this.functionOfName(node.expression) : undefined, id = g && this.fnOf.get(g);
        if (id !== undefined) return is({ calls: [{ fn: id, args, hasMore }] });
        const resolved = this.resolveFns(i[2]);
        if (resolved && resolved.params.every((p) => p.fn === f)) {
          const calls: CallEdge[] = resolved.fns.map((fnId) => ({ fn: fnId, args, hasMore }));
          const paramCalls = resolved.params.map((p) => p.idx);
          if (!calls.length && !paramCalls.length) return undefined;
          const paramFallback = paramCalls.length && this.libCallInstrs.has(i) ? guard(i[2], [["typeof", "function"], true]) : undefined;
          return is({ calls, ...(paramCalls.length ? { paramCalls } : {}), ...(paramFallback ? { paramFallback } : {}) });
        }
        // Library-emitted internal calls (e.g. `byItsSymbol`, `replaces`, `ownly`, `serialized`) are dead when callee is empty.
        if (this.libCallInstrs.has(i)) return is({ guards: [guard(i[2], [["typeof", "function"], true])] });
        // Method calls lowered as `get f, o, k; call d, f, o, ...args` because another class declares an accessor named `k`.
        let cur = i[2];
        for (let hops = 0; hops < 8; hops++) {
          const ws = state.allWriters.get(cur);
          if (!ws || ws.length !== 1 || ws[0]!.fn !== f) break;
          const wi = ws[0]!.instr;
          if (wi[0] === "assume") { cur = wi[2]; continue; }
          if (wi[0] === "get" && wi[2] === i[3]) {
            if (this.buildingWild) return !this.looseAccessors.has(wi[3]) ? undefined : is({ any: true });
            const k = wi[3], prog = this.methodDispatchFor(k, node);
            if (prog) {
              const inst = (c: number, truth: boolean): [Test, boolean] => [["inst", this.classPlace(c, node)], truth];
              const handled = prog.good.map((m) => inst(m.cls, false));
              const badGuards = prog.badSubs.map((c) => guard(i[3], inst(c, true)));
              const protoGuard: Guard[] = this.unmade.has("prototype") ? [this.protoGuardFn] : [];
              return is({
                names: SIZED.has(k) ? ["size"] : [],
                calls: prog.good.map((m) => ({ fn: m.fn, args, hasMore, ...(prog.good.length > 1 ? { guard: guard(i[3], inst(m.cls, true)) } : {}) })),
                guards: [guard(i[3], ...object, ...handled), own(i[3], k), ...badGuards, ...protoGuard],
              });
            }
          }
          break;
        }
        return is({ any: true });
      }
      case "new": {
        const lib = this.libraryPlaceNames.get(i[2]);
        if (lib !== undefined) {
          if (lib === EACH || lib === HELPER || lib === GENERATOR || lib === ASYNC_GENERATOR || lib === "TextEncoder" || lib === "node:fs.Stats" || lib === BIGINT_STATS || lib === "node:fs.Dirent" || lib === "node:child_process.ChildProcess") return undefined;
          if ((lib === "ArrayBuffer" || lib === "SharedArrayBuffer") && i[4] === undefined) {
            if (i[3].length === 0) return undefined;
            if (i[3].length === 1) return is({ guards: [coerces(i[3][0]!)] });
            return is({ guards: [coerces(i[3][0]!), guard(i[3][1]!, ...object)] });
          }
          if (lib === "DataView" && i[4] === undefined) {
            const cs = i[3].slice(1, 3);
            return cs.length ? is({ guards: cs.map(coerces) }) : undefined;
          }
          if ((lib === "Map" || lib === "Set" || lib === "WeakMap" || lib === "WeakSet") && i[4] === undefined) {
            if (i[3].length === 0) return undefined;
            if (i[3].length === 1) {
              const isMap = lib === "Map" || lib === "WeakMap";
              const adder = isMap ? "set" : "add";
              if (!this.relinks && !this.prototypeAt && !this.everywhere.has(ITERATOR) && !this.everywhere.has("next") && !this.everywhere.has(adder) && !this.accessors.has(ITERATOR)) {
                const from = i[3][0]!;
                const id = (k: string): number | undefined => this.libraryIds.get(k);
                const helper = id(HELPER), generator = id(GENERATOR);
                const inst = (c: number, truth: boolean): [Test, boolean] => [["inst", this.classPlace(c, node)], truth];
                const noSub = (c: number | undefined): c is number => c !== undefined && !this.classes.some((x, n) => x.parent === c && n !== helper && n !== generator);
                const exclusions: [Test, boolean][] = [];
                if (!numbered && (!isMap || !this.strangers)) exclusions.push([["arr"], false]);
                const mapId = id("Map"), setId = id("Set"), eachId = id(EACH);
                if (noSub(mapId) && !(isMap && [...this.everywhere].some(isNumberKey))) exclusions.push(inst(mapId, false));
                if (noSub(setId) && (!isMap || (!numbered && !this.strangers))) exclusions.push(inst(setId, false));
                const allowEach = !this.borrowedArrays && !numbered && (!isMap || !this.strangers) && noSub(eachId);
                if (allowEach) exclusions.push(inst(eachId, false));
                if (!isMap || !this.strangers) exclusions.push([["made", "numbers"], false]);
                return is({
                  guards: [
                    guard(from, [["has", "toString"], true], ...exclusions),
                    own(from, ITERATOR),
                    ...(allowEach ? [own(from, "next")] : []),
                    ...(allowEach ? [helper, generator].flatMap((c) => (c === undefined ? [] : [guard(from, inst(c, true))])) : []),
                  ],
                });
              }
            }
          }
          // (each is made a text, and an address that has nothing put on it gives its own)
          if (lib === "URL" && i[4] === undefined) {
            const its: [Test, boolean][] = this.protoSafe() && !["toString", TO_PRIMITIVE].some((k) => this.looseAccessors.has(k) || this.everywhere.has(k)) ? [[["inst", i[2]], false]] : [];
            return is({ guards: i[3].flatMap((a) => [guard(a, ...object, ...its), ...(its.length ? [own(a, "toString"), own(a, TO_PRIMITIVE)] : [])]) });
          }
          // (what it is given it calls at once, and that is written out in what makes one. Code that nobody knows may have asked to be told of each)
          if (lib === PROMISE && !this.strangers && i[4] === undefined) { const { init, ctor } = this.classes[this.libraryIds.get(lib)!]!; return is({ calls: [init, ctor].flatMap((fn) => (fn === null || fn === undefined ? [] : [{ fn, args: i[3], hasMore: false }])) }); }
          if ((lib === "Date" || lib === "RegExp" || lib === "TextDecoder" || lib === "URLSearchParams" || OF_THE_WEB.includes(lib)) && i[4] === undefined) return i[3].length ? is({ guards: i[3].map((a) => guard(a, ...object)) }) : undefined;
          if (ERRORS.includes(lib) && !OF_ERRORS.has(lib) && i[4] === undefined) {
            if (i[3].length === 0) return undefined;
            if (i[3].length === 1) return is({ guards: [coerces(i[3][0]!)] });
            if (i[3].length === 2) return is({ guards: [coerces(i[3][0]!), ...(this.accessors.has("cause") || this.proxies ? [guard(i[3][1]!, ...(this.proxies ? [[["has", "toString"], true] as [Test, boolean]] : object))] : [])] });
          }
          return is({ any: true });
        }
        const clsDecl = ts.isNewExpression(node) ? this.strictClass(node.expression) : undefined;
        const id = clsDecl && this.classOf.get(clsDecl), calls = id !== undefined ? this.ctorCalls(id, true) : undefined;
        return calls === undefined ? is({ any: true }) : calls.length ? is({ calls: calls.map((fnId) => ({ fn: fnId, args: i[3], hasMore: i[4] !== undefined })) }) : undefined;
      }
      case "super": {
        const calls = this.ctorCalls(i[2], false);
        return calls === undefined ? is({ any: true }) : calls.length ? is({ calls: calls.map((fnId) => ({ fn: fnId, args: i[3], hasMore: i[4] !== undefined })) }) : undefined;
      }
      // (a collection of the library's keeps and gives things, and calls nobody, unless a class below writes its own method. What
      //  the `map` of an iterator gives calls its function each time that it is asked for more)
      case "callm": {
        // (it runs only where something has a method by that name)
        const plainly = this.protoSafe() && !this.everywhere.has(i[3]) && !this.looseAccessors.has(i[3]), found: [Test, boolean][] = [...object, ...(plainly ? [[["has", i[3]], true] as [Test, boolean]] : [])];
        // (bytes run nothing by these but what they are given: only code that nobody knows can put a function on them)
        const ofBytes = plainly && !this.strangers && OF_BYTES.test(i[3]) && i[5] === undefined;
        if (ofBytes) found.push([["made", "numbers"], false]);
        const given = ofBytes ? i[4].map((q) => guard(q, ...object, [() => { const b = this.temp(node); this.emit(["assume", b, i[2], ["made", "numbers"], true], node); return ["there", b]; }, true])) : [];
        const id = (k: string): number | undefined => this.libraryIds.get(k), helper = id(HELPER), generator = id(GENERATOR), inst = (c: number, truth: boolean): [Test, boolean] => [["inst", this.classPlace(c, node)], truth];
        // (the next step of an array's iterator can run its getters, or those of what it has been borrowed for)
        const searches = SEARCHES.has(i[3]) && id("URLSearchParams") !== undefined;
        const stored = [...(i[3] === "delete" || i[3] === "clear" ? [writeSite(i[2], LESS)] : i[3] === "set" ? [writeSite(i[2], VALUES)] : []), ...(searches && i[3] !== "sort" || SIZED.has(i[3]) ? [writeSite(i[2], SIZE)] : [])];
        const kept = KEEPING.has(i[3]) ? ["Map", "Set", "WeakMap", "WeakSet", ...(this.borrowedArrays || numbered ? [] : [EACH])].flatMap((k) => { const c = id(k); return c === undefined || this.classes.some((x, n) => x.parent === c && n !== helper && n !== generator) ? [] : [inst(c, false)]; }) : [];
        // (what these do by their own methods is written out. Who listens to a signal is called by what stops it. And where nobody knows which methods of the
        //  program's these are, a class below may have one)
        const ofProgram = this.methodDispatchFor(i[3], node, kept.length > 0);
        // (where the type tells of another class nobody asks what these do: were it one of them all the same, it would be something of which nothing is known)
        const its = !plainly || this.ofAnother(node) ? [] : [...(PATTERNS_OWN.has(i[3]) ? ["RegExp"] : []), ...WRITTEN_OUT].flatMap((k) => {
          const cls = this.strangers && k === "Promise" ? undefined : id(k);
          return cls === undefined || ofProgram === undefined && this.classes.some((x, c) => !x.library && x.members.some(([m]) => m === i[3]) && this.isUnder(c, cls)) ? [] : this.classes[cls]!.members.flatMap((m) => (m[0] === i[3] && m[1] === "method" ? [{ cls, fn: m[2] }] : []));
        });
        // (whatever reads a body uses it: a method of the response, or one of what its body gives, which may have any name)
        const changed = [...(searches ? ["search", "href"] : []), ...(id("Response") !== undefined ? ["bodyUsed"] : [])].map((k) => TELLS + k);
        const prog = ofProgram ?? (its.length ? { good: [], badSubs: [] } : undefined);
        if (prog) {
          const runs = [...prog.good, ...its], handled = [...kept, ...runs.map((m) => inst(m.cls, false))];
          const badGuards = [...prog.badSubs.map((c) => guard(i[2], inst(c, true))), ...(kept.length ? [helper, generator].flatMap((c) => (c === undefined ? [] : [guard(i[2], inst(c, true))])) : [])];
          // (nobody puts another `prototype` in place of that of one of the library's classes)
          const protoGuard: Guard[] = ofProgram && this.unmade.has("prototype") ? [this.protoGuardFn] : [];
          const args = i[4], hasMore = i[5] !== undefined;
          return is({
            names: changed, writes: stored,
            calls: runs.map((m) => ({ fn: m.fn, args, hasMore, ...(runs.length > 1 || kept.length > 0 ? { guard: guard(i[2], inst(m.cls, true)) } : {}) })),
            guards: [guard(i[2], ...found, ...handled), own(i[2], i[3]), ...given, ...badGuards, ...protoGuard],
          });
        }
        const steps = kept.length ? [helper, generator] : [];
        // (and its own methods may have been replaced on it. A generator's code runs where its `next` is called. What is put in
        //  or taken out changes the size, which is the library's getter)
        return is({ names: changed, writes: stored, guards: [guard(i[2], ...found, ...kept), ...(kept.length ? [own(i[2], i[3])] : []), ...given, ...steps.flatMap((c) => (c === undefined ? [] : [guard(i[2], inst(c, true))]))] });
      }
      default: return is({ any: true });
    }
  }
  /** Lazily computes, for every `FnId`, the exact set of parameter indices that can flow into a `paramCall`. */
  private calledParamsOf(fn: number): ReadonlySet<number> | undefined {
    if (!this.calledParamsMap) {
      const map = new Map<number, Set<number>>();
      const add = (f: number, idx: number): boolean => {
        let s = map.get(f);
        if (!s) map.set(f, s = new Set());
        if (s.has(idx)) return false;
        s.add(idx);
        return true;
      };
      const edges: { caller: number; callee: number; args: readonly number[] }[] = [];
      for (let f = 0; f < this.fns.length; f++) {
        for (const e of this.effects(f)) {
          if (e.paramCalls) for (const idx of e.paramCalls) add(f, idx);
          for (const c of e.calls) if (!c.hasMore && c.args && c.args.length) edges.push({ caller: f, callee: c.fn, args: c.args });
        }
      }
      let changed = true;
      while (changed) {
        changed = false;
        for (const { caller, callee, args } of edges) {
          const needed = map.get(callee);
          if (!needed) continue;
          for (const j of needed) {
            if (j >= args.length) continue;
            const res = this.resolveFns(args[j]!);
            if (!res) continue;
            for (const p of res.params) if (p.fn === caller && add(caller, p.idx)) changed = true;
          }
        }
      }
      this.calledParamsMap = map;
    }
    return this.calledParamsMap.get(fn);
  }
  /** Single lazily-materialized module-level guard combining all direct guards/theirs/accessed/rare of function `f`. */
  private fnOwnGuard(f: number): Guard | undefined {
    const hit = this.fnOwnGuards.get(f);
    if (hit !== undefined) return hit ?? undefined;
    const gs: Guard[] = [], theirs: Guard[] = [], rares = new Set<Rare>();
    for (const e of this.effects(f)) {
      for (const g of e.guards) gs.push(() => this.shared(f, g));
      if (e.theirs) theirs.push(e.theirs);
      const { guard, rare } = this.accessed(e);
      if (guard) gs.push(() => this.shared(f, guard));
      for (const w of [...(e.rare ?? []), ...rare]) rares.add(w);
    }
    if (theirs.length) gs.push(() => this.theirsIn(f, theirs));
    for (const w of rares) gs.push(() => { const q = this.rare.get(w) ?? this.place("", "value", this.file, undefined, 0); this.rare.set(w, q); return q; });
    if (!gs.length) { this.fnOwnGuards.set(f, null); return undefined; }
    if (gs.length === 1) { this.fnOwnGuards.set(f, gs[0]!); return gs[0]!; }
    let collapsed: number | undefined;
    const combined: Guard = () => {
      if (collapsed === undefined) {
        collapsed = this.place("", "value", this.file, undefined, 0);
        this.writing(0, () => { for (const g of gs) { const q = g(); this.emit(["copy", collapsed!, q], this.places[q]!.node); } });
      }
      return collapsed;
    };
    this.fnOwnGuards.set(f, combined);
    return combined;
  }
  /** Gathers what is `Touched`; nothing when nobody knows that of all of it, or when it is too much. */
  private touching(): { by: (e: Effect, more: readonly string[], called: boolean) => void; all: (some: Touched | undefined) => void; found: () => Touched | undefined } {
    const all = new Map<string, Touched[number]>(), isElement = (k: string): boolean => k === INDEX || isIndexed(k);
    let known = true, only: Touched | undefined;
    const add = (t: Touched[number]): void => { all.set(`${t.fn}|${t.q}`, t); if (all.size > 400) known = false; };
    return {
      by: (e, more, called) => {
        if (more.some(isElement)) known = false;
        if (!known || (!e.names.some(isElement) && !e.writes?.some((w) => isElement(w.name)))) return;
        if (!e.elems) { known = false; return; }
        only = undefined;
        // (what a function that is called makes itself has not been there before the call)
        for (const t of e.elems) { const made = called ? this.freshPlaceInfo(t.fn, t.q, false) : undefined; if (!made?.fresh || made.guards.length) add(t); }
      },
      all: (some) => { if (!some) known = false; if (!known || !some!.length) return; only = all.size ? undefined : some; for (const t of some!) add(t); },
      found: () => (known ? only ?? [...all.values()] : undefined),
    };
  }
  /** Something stands there where one of `arrays`, as the function has them, may be one of those that are touched. */
  private sameArray(fn: number, at: ts.Node, touched: Touched, arrays: readonly { base: number; prop?: string }[]): Guard {
    let g: number | undefined;
    return () => {
      if (g === undefined) {
        let any = this.touchedAt.get(touched);
        if (any === undefined) {
          this.touchedAt.set(touched, any = this.place("", "value", this.file, undefined, 0));
          for (const t of touched) this.writing(t.fn, () => this.emit(["copy", any!, t.q], this.places[t.q]!.node));
        }
        this.writing(fn, () => {
          g = this.temp(at);
          for (const { base, prop } of arrays) {
            let q = base;
            if (prop !== undefined) this.emit(["get", q = this.temp(at), base, prop], at);
            this.emit(["assume", g, q, ["same", any!], true], at);
          }
        });
      }
      return g!;
    };
  }
  private readonly touchedAt = new Map<Touched, number>();
  private readonly storedAt = new Map<WriteSite, Touched>();
  private storedIn(w: WriteSite): Touched {
    let t = this.storedAt.get(w);
    if (!t) this.storedAt.set(w, t = [{ fn: w.fn, q: w.target }]);
    return t;
  }
  /** Gathers what is stored in what, each with the guard that says whether that call is made; of a name that is stored in many
   *  things only the name is kept, in one of the other two. */
  private gathering(names: Set<string>, guardedNames: { name: string; guard: Guard }[]): { add: (w: WriteSite) => void; all: Map<string, WriteSite> } {
    const all = new Map<string, WriteSite>(), ofName = new Map<string, number>();
    const add = (w: WriteSite): void => {
      if (names.has(w.name)) return;
      const k = `${w.name}|${w.target}|${w.fn}|${w.edgeGuard ? 1 : 0}`, same = all.get(k);
      // (another call may come to the same store, and has a guard of its own)
      if (same) { if (same.edgeGuard && w.edgeGuard && same.edgeGuard !== w.edgeGuard) all.set(k, { ...same, edgeGuard: this.orGuard(same.edgeGuard, w.edgeGuard) }); return; }
      const cnt = (ofName.get(w.name) ?? 0) + 1;
      if (cnt > 8 || all.size >= 48) {
        if (w.edgeGuard) { guardedNames.push({ name: w.name, guard: w.edgeGuard }); return; }
        names.add(w.name);
        for (const [k, was] of all) if (was.name === w.name) all.delete(k);
        return;
      }
      ofName.set(w.name, cnt);
      all.set(k, w);
    };
    return { add, all };
  }
  /** The same with all that the functions do which it calls (instantiating parameter-held callbacks at call sites). */
  private summary(e: Effect): Summary {
    const known = this.summaries.get(e);
    if (known) return known;
    const EMPTY_ENV: ReadonlyMap<number, readonly number[] | undefined> = new Map();
    const envKey = (env: ReadonlyMap<number, readonly number[] | undefined>): string => {
      if (!env.size) return "";
      return [...env].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}=${v === undefined ? "?" : v.join(",")}`).join(";");
    };
    const buildCalleeEnv = (
      callee: number, args: readonly number[] | undefined, hasMore: boolean | undefined,
      callerFn: number | undefined, callerEnv: ReadonlyMap<number, readonly number[] | undefined>,
    ): ReadonlyMap<number, readonly number[] | undefined> => {
      const needed = this.calledParamsOf(callee);
      if (!needed || !needed.size || hasMore || args === undefined) return EMPTY_ENV;
      const out = new Map<number, readonly number[] | undefined>();
      for (const idx of needed) {
        if (idx >= args.length) { out.set(idx, []); continue; }
        const res = this.resolveFns(args[idx]!);
        if (!res) continue;
        const fns = new Set<number>(res.fns);
        let ok = true;
        for (const p of res.params) {
          if (callerFn === undefined || p.fn !== callerFn) { ok = false; break; }
          const bound = callerEnv.get(p.idx);
          if (bound === undefined) { ok = false; break; }
          for (const fid of bound) fns.add(fid);
        }
        if (ok && fns.size <= 8) out.set(idx, [...fns]);
      }
      return out.size ? out : EMPTY_ENV;
    };
    const activeFnKeys = new Set<string>();
    const collectFn = (rootFn: number, rootEnv: ReadonlyMap<number, readonly number[] | undefined>, initD: number, guardDepth: number): Summary => {
      const rootKey = `${rootFn}|${envKey(rootEnv)}|${guardDepth}`;
      const memoHit = this.fnSummaries.get(rootKey);
      if (memoHit) return memoHit;
      activeFnKeys.add(rootKey);
      const met = new Set<string>([`${rootFn}|${envKey(rootEnv)}`]), fnGuardsAdded = new Set<number>();
      const nameSet = new Set<string>(), guardedNames: { name: string; guard: Guard }[] = [];
      const { add: addWrite, all: writeMap } = this.gathering(nameSet, guardedNames);
      const guardSet = new Set<Guard>(), touched = this.touching(), texts = new Set<Guard>();
      const visitFn = (f: number, env: ReadonlyMap<number, readonly number[] | undefined>, d: number): boolean => {
        if (!fnGuardsAdded.has(f)) {
          fnGuardsAdded.add(f);
          const ownG = this.fnOwnGuard(f);
          if (ownG) guardSet.add(ownG);
        }
        for (const eff of this.effects(f)) {
          if (eff.any) return true;
          for (const k of eff.names) nameSet.add(k);
          if (eff.writes) for (const w of eff.writes) if (!w.freshInFn || w.freshGuards?.length) addWrite(w.edgeGuard ? { ...w, edgeGuard: () => this.shared(f, w.edgeGuard!) } : w);
          const { names: more } = this.accessed(eff);
          for (const k of more) nameSet.add(k);
          touched.by(eff, more, true);
          if (eff.texts) texts.add(eff.texts);
          if (eff.paramCalls) {
            for (const idx of eff.paramCalls) {
              const bound = env.get(idx);
              if (bound === undefined) {
                if (eff.paramFallback) { guardSet.add(() => this.shared(f, eff.paramFallback!)); break; }
                return true;
              }
              for (const cbFn of bound) {
                const key = `${cbFn}|`;
                if (!met.has(key)) { met.add(key); if (visitFn(cbFn, EMPTY_ENV, d + 1)) return true; }
              }
            }
          }
          for (const edge of eff.calls) {
            const calleeEnv = buildCalleeEnv(edge.fn, edge.args, edge.hasMore, f, env);
            const nextD = d + (calleeEnv.size ? 1 : 0);
            const baseKey = `${edge.fn}|${envKey(calleeEnv)}`;
            if (edge.guard && guardDepth === 0 && eff.calls.length <= 4 && !activeFnKeys.has(`${baseKey}|1`) && !activeFnKeys.has(`${baseKey}|0`) && !met.has(baseKey)) {
              const egShared: Guard = () => this.shared(f, edge.guard!);
              if (nextD > 12) { guardSet.add(egShared); continue; }
              const sub = collectFn(edge.fn, calleeEnv, nextD, 1);
              if (sub.any) { guardSet.add(egShared); continue; }
              touched.all(sub.elems);
              for (const k of sub.names) guardedNames.push({ name: k, guard: egShared });
              for (const gn of sub.guardedNames) guardedNames.push({ name: gn.name, guard: this.andGuard(egShared, gn.guard) });
              for (const w of sub.writes) addWrite({ ...w, edgeGuard: w.edgeGuard ? this.andGuard(egShared, w.edgeGuard) : egShared });
              for (const sg of sub.guards) guardSet.add(this.andGuard(egShared, sg));
              for (const t of sub.texts) texts.add(this.andGuard(egShared, t));
              continue;
            }
            if (nextD > 12) return true;
            if (!met.has(baseKey)) { met.add(baseKey); if (visitFn(edge.fn, calleeEnv, nextD)) return true; }
          }
        }
        return false;
      };
      const isAny = visitFn(rootFn, rootEnv, initD);
      activeFnKeys.delete(rootKey);
      let finalGuards: Guard[] = [];
      if (!isAny) {
        const gs = [...guardSet];
        if (gs.length <= 1) finalGuards = gs;
        else {
          let collapsed: number | undefined;
          finalGuards = [() => {
            if (collapsed === undefined) {
              collapsed = this.place("", "value", this.file, undefined, 0);
              this.writing(0, () => { for (const g of gs) { const q = g(); this.emit(["copy", collapsed!, q], this.places[q]!.node); } });
            }
            return collapsed;
          }];
        }
      }
      const out: Summary = isAny ? { any: true, names: [], guardedNames: [], writes: [], guards: [], texts: [] } : { any: false, elems: touched.found(), names: [...nameSet], guardedNames, writes: [...writeMap.values()], guards: finalGuards, texts: texts.size ? [this.orGuard(...texts)] : [] };
      this.fnSummaries.set(rootKey, out);
      return out;
    };
    const collectTop = (eff: Effect): Summary => {
      if (eff.any || (eff.paramCalls?.length && !eff.paramFallback)) return { any: true, names: [], guardedNames: [], writes: [], guards: [], texts: [] };
      const nameSet = new Set<string>(eff.names);
      const guardedNames: { name: string; guard: Guard }[] = [];
      const { add: addWrite, all: writeMap } = this.gathering(nameSet, guardedNames);
      const guardSet = new Set<Guard>(), touched = this.touching(), texts = new Set<Guard>(eff.texts ? [eff.texts] : []);
      if (eff.paramCalls?.length && eff.paramFallback) guardSet.add(eff.paramFallback);
      if (eff.writes) for (const w of eff.writes) addWrite(w);
      for (const g of eff.guards) guardSet.add(g);
      if (eff.theirs) guardSet.add(eff.theirs);
      const { names: more, guard, rare } = this.accessed(eff);
      for (const k of more) nameSet.add(k);
      touched.by(eff, more, false);
      if (guard) guardSet.add(guard);
      for (const which of [...(eff.rare ?? []), ...rare]) guardSet.add(() => { const q = this.rare.get(which) ?? this.place("", "value", this.file, undefined, 0); this.rare.set(which, q); return q; });
      for (const edge of eff.calls) {
        const calleeEnv = buildCalleeEnv(edge.fn, edge.args, edge.hasMore, undefined, EMPTY_ENV);
        const sub = collectFn(edge.fn, calleeEnv, calleeEnv.size ? 1 : 0, edge.guard ? 1 : 0);
        if (edge.guard) {
          const eg = edge.guard;
          if (sub.any) { guardSet.add(eg); continue; }
          touched.all(sub.elems);
          for (const k of sub.names) guardedNames.push({ name: k, guard: eg });
          for (const gn of sub.guardedNames) guardedNames.push({ name: gn.name, guard: this.andGuard(eg, gn.guard) });
          for (const w of sub.writes) addWrite({ ...w, edgeGuard: w.edgeGuard ? this.andGuard(eg, w.edgeGuard) : eg });
          for (const sg of sub.guards) guardSet.add(this.andGuard(eg, sg));
          for (const t of sub.texts) texts.add(this.andGuard(eg, t));
        } else {
          if (sub.any) return { any: true, names: [], guardedNames: [], writes: [], guards: [], texts: [] };
          touched.all(sub.elems);
          for (const k of sub.names) nameSet.add(k);
          for (const gn of sub.guardedNames) guardedNames.push(gn);
          for (const w of sub.writes) addWrite(w);
          for (const sg of sub.guards) guardSet.add(sg);
          for (const t of sub.texts) texts.add(t);
        }
      }
      const gs = [...guardSet];
      let finalGuards = gs;
      if (gs.length > 1) {
        let collapsed: number | undefined;
        finalGuards = [() => {
          if (collapsed === undefined) {
            const qs = gs.map((g) => g());
            const home = qs.map((q) => this.places[q]!.home).find((h) => h !== 0) ?? 0;
            collapsed = this.place("", "value", eff.node, undefined, home);
            this.writing(home, () => { for (const q of qs) this.emit(["copy", collapsed!, q], this.places[q]!.node); });
          }
          return collapsed;
        }];
      }
      return { any: false, elems: touched.found(), names: [...nameSet], guardedNames, writes: [...writeMap.values()], guards: finalGuards, texts: [...texts] };
    };
    const out = collectTop(e);
    this.summaries.set(e, out);
    return out;
  }
  /** May program class prototypes be mutated, relinked, proxied, or read as values? When false, class prototype methods stay fixed. */
  private protoSafe(): boolean { return this.linksStay() && !this.strangers && !this.libraryMode; }
  /** Does nothing that the program makes get another prototype, or get into the hands of the program as a prototype, or stand for something else, as a
   *  proxy does? (Code from outside is taken to give nothing another one.) */
  private linksStay(): boolean {
    // (nobody knows before all of it is written: what stands further down may do it)
    if (!this.complete) throw new Error("asked too early whether prototypes change");
    return this.linksStayCache ??= !this.relinks && !this.proxies && !this.userProto && !this.computedProtoMembers &&
      !this.fns.some(({ code }) => code.some((i) => i[0] === "get" && i[3] === "prototype" && !this.internalProtoGets.has(i[1])));
  }
  private complete = false;
  private linksPlace: number | undefined;
  /** Something, where one of the program's prototypes may change: for what is written before that is known. */
  private linksChange(): number { return this.linksPlace ??= this.place("", "value", this.file, undefined, 0); }
  private sayLinks(): void {
    const at = this.linksPlace, stay = this.linksStay();
    if (at === undefined) return;
    const by = stay && this.unmade.has("prototype") ? this.protoIndexedGuard() : undefined;
    this.writing(0, () => { if (by !== undefined) this.emit(["copy", at, by], this.file); else this.emit(["assume", at, this.constant("bool", "true", this.file), ["typeof", "undefined"], stay], this.file); });
  }
  /** Guard place inhabited if any dynamic `o[k]` ever indexes a program class (which could read `C["prototype"]` when `"prototype"` is unmade). */
  private protoIndexedGuard(): number {
    if (this.protoIdxPlace !== undefined) return this.protoIdxPlace;
    const all = this.place("", "value", this.file, undefined, 0);
    // (nothing stands there where nothing is read so)
    this.writing(0, () => this.emit(["assume", all, this.constant("bool", "true", this.file), ["typeof", "undefined"], true], this.file));
    for (let f = 0; f < this.fns.length; f++) {
      const code = this.fns[f]!.code, at = this.at[f]!;
      const len = code.length;
      for (let n = 0; n < len; n++) {
        const i = code[n]!;
        if (i[0] === "index") this.writing(f, () => this.emit(["copy", all, i[2]], at[n]!));
      }
    }
    const cls = this.place("", "value", this.file, undefined, 0);
    this.writing(0, () => {
      const fn = this.temp(this.file), own = this.temp(this.file);
      this.emit(["assume", fn, all, ["typeof", "function"], true], this.file);
      this.emit(["assume", own, fn, ["made", "function"], false], this.file);
      this.emit(["assume", cls, own, ["made", "outside"], false], this.file);
    });
    return this.protoIdxPlace = cls;
  }
  /** Resolves known program class constructors/super calls to their init/ctor function IDs, or `undefined` if unknown/unsafe.
   *  (A constructor of the library's runs what the program gives it: `new S([1])` calls the `add` of a class S below Set, and
   *  `new E(x)` makes a text of x.) */
  private ctorCalls(id: number, withInit: boolean): readonly number[] | undefined {
    const chain = this.upFrom(id), top = chain.at(-1)!, topDecl = this.decls[top];
    if ((topDecl && extendedBy(topDecl) !== undefined) ||
        chain.some((q) => this.classes[q]!.library || this.belowFunctions.has(q) || this.belowUnread.has(q) || this.extending.has(q))) return undefined;
    const calls: number[] = [];
    if (withInit) for (const q of chain) { const h = this.classes[q]!.init; if (h !== null) calls.push(h); }
    for (const q of chain) { const h = this.classes[q]!.ctor; if (h !== null) { calls.push(h); break; } }
    return calls;
  }
  /** The functions that may do anything, by themselves or by what they call. (A method that is called by its name is not looked at: this
   *  only says which methods it is of use to look into.) */
  private get wild(): ReadonlySet<number> {
    if (this.wildOnes) return this.wildOnes;
    const all = this.wildOnes = new Set<number>(), callers = new Map<number, number[]>();
    this.buildingWild = true;
    try {
      this.fns.forEach(({ code }, f) => {
        if (this.deletes.get(f)?.some((d) => d.name === undefined)) all.add(f);
        code.forEach((i, n) => {
          const e = i[0] === "callm" ? undefined : this.effect(i, this.at[f]![n]!, f);
          if (e?.any || (e?.paramCalls?.length && !e.paramFallback)) all.add(f);
          for (const c of e?.calls ?? []) push(callers, c.fn, f);
        });
      });
    } finally {
      this.buildingWild = false;
    }
    for (const f of all) for (const by of callers.get(f) ?? []) all.add(by);      // (which grows while it is gone through)
    return all;
  }
  /** The methods that the call may run of what is an instance of one of the program's classes: `good`, of these classes; and `badSubs`, the
   *  classes below them of whose methods nothing is said. (Whether it is such an instance, and none of the latter, the effect asks.) The
   *  type of the receiver says which classes to take, if it names some. */
  private methodDispatchFor(k: string, node: ts.Node, requireHint = false): { good: { cls: number; fn: number }[]; badSubs: number[] } | undefined {
    if (!this.protoSafe() || this.looseAccessors.has(k)) return undefined;
    this.methods ??= Map.groupBy(this.classes.flatMap((c, cls) => (c.library ? [] : c.members.flatMap(([name, what, fn]) => (what === "method" ? [{ name, cls, fn }] : [])))), (m) => m.name);
    const all = this.methods.get(k) ?? [];
    const accClasses = (this.classAccessors.get(k) ?? []).flatMap((c) => this.copiesOf(this.classOf.get(c)!));
    const accSet = new Set(accClasses);
    const callee = ts.isCallExpression(node) || ts.isTaggedTemplateExpression(node) ? bare(calleeOf(node)) : undefined, t = callee && (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) ? this.typeOf(callee.expression) : undefined;
    const hinted = (t?.isUnion() ? t.types : t ? [t] : []).flatMap((u) => { const s = u.getSymbol(), c = s && this.classIds.get(key(s)); return c === undefined ? [] : this.copiesOf(c); });
    if (requireHint && !hinted.length) return undefined;
    const resolveFor = (h: number): { cls: number; fn: number } | undefined => {
      for (const q of this.upFrom(h)) {
        if (accSet.has(q)) return undefined;
        const m = all.find((x) => x.cls === q);
        if (m) return { cls: h, fn: m.fn };
      }
      return undefined;
    };
    const found = hinted.flatMap((h) => { const by = resolveFor(h); return [...(by ? [by] : []), ...all.filter((m) => m.cls !== h && this.isBelow(m.cls, h))]; });
    const good = [...new Map((hinted.length ? found : all).filter((m) => !this.wild.has(m.fn)).map((m) => [m.cls, m])).values()];
    if (!good.length || good.length > (hinted.length ? 16 : 4)) return undefined;
    const badSubs = [...new Set([
      ...all.filter((m) => !good.some((g) => g.cls === m.cls) && good.some((g) => this.isBelow(m.cls, g.cls))).map((m) => m.cls),
      ...accClasses.filter((a) => good.some((g) => this.isBelow(a, g.cls))),
    ])];
    return { good, badSubs };
  }
  /** Under which names may something else stand once the program has stored this into something of a caller's of which only the library's declarations
   *  tell? `e.textContent = ""` takes the children of an element away, so `e.firstChild` is asked for again. (What can only be of one kind stays so.) */
  private changedWith(node: ts.Node): string[] {
    const to = bare((ts.isBinaryExpression(node) ? node.left : node) as ts.Expression);
    if (!this.libraryMode || !ts.isPropertyAccessExpression(to) && !ts.isElementAccessExpression(to)) return [];
    const t = this.checker.getNonNullableType(this.checker.getApparentType(this.checker.getTypeAtLocation(bare(to.expression))));
    let known = this.withOthers.get(t);
    if (!known) {
      const said = (u: ts.Type): boolean => u.isUnionOrIntersection() ? u.types.some(said) : (u.flags & ts.TypeFlags.Object) !== 0 && (this.isMade(u) || (u.isClassOrInterface() ? this.checker.getBaseTypes(u) : []).some(said));
      const many = (u: ts.Type): boolean => u.isUnion() || (u.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
      this.withOthers.set(t, known = !said(t) ? [] : this.checker.getPropertiesOfType(t).flatMap((p) =>
        (p.declarations ?? []).some((d) => this.ofLibrary(d)) && many(this.checker.getTypeOfSymbolAtLocation(p, this.file)) ? this.lowerPropName(p) ?? [] : []));
    }
    return known;
  }
  private readonly withOthers = new Map<ts.Type, string[]>();
  /** Is that a class of the library's, or of Node's, of which nothing is written here? */
  private isMade(t: ts.Type): boolean { const s = t.getSymbol(); return s !== undefined && (s.flags & ts.SymbolFlags.Value) !== 0 && this.described.has(this.lowerType(t)); }
  /** Is the method called for something that has the type of a class of the program's, or of a collection? */
  private ofAnother(node: ts.Node): boolean {
    const callee = ts.isCallExpression(node) ? bare(calleeOf(node)) : undefined, t = callee && ts.isPropertyAccessExpression(callee) ? this.typeOf(callee.expression) : undefined;
    return t !== undefined && (t.isUnion() ? t.types : [t]).every((u) => {
      const s = u.getSymbol();
      return s ? this.classIds.has(key(s)) || this.isDefaultLibOnly(s) && /^(Readonly|Weak)?(Map|Set)$/.test(s.name) : (u.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) !== 0;
    });
  }
  /** What the accessors do that the instruction may call: the names under which they store something, and a guard for the
   *  instances of those that may do anything. (One for all of them: there may be many, and many that read the name.) */
  private accessed(e: Effect): Stored & { guard: Guard | undefined } {
    let known = this.accessedBy.get(e);
    if (!known) {
      const unique = [...new Map((e.may?.classes ?? []).map((x) => [`${x.id}:${x.calls ?? ""}`, x])).values()];
      const oneClass = unique.length > 0 && unique.every((u) => u.id === unique[0]!.id);
      const names: string[] = [], rare = new Set<Rare>(), any: number[] = [], extra: Guard[] = [];
      for (const { id, calls } of unique) {
        const all = calls === undefined ? undefined : this.storedBy(calls);
        if (all) { names.push(...all.names); for (const w of all.rare) rare.add(w); continue; }
        const guarded = calls !== undefined ? this.guardedBy(calls) : undefined;
        if (guarded && (oneClass || !guarded.names.length)) {
          names.push(...guarded.names);
          for (const w of guarded.rare) rare.add(w);
          const run = e.may!.of([id]);
          let conj: number | undefined;
          extra.push(() => {
            if (conj === undefined) {
              const r = run(), rHome = this.places[r]!.home, rNode = this.places[r]!.node;
              conj = this.place("", "value", rNode, undefined, rHome);
              const g = guarded.guard();
              this.writing(rHome, () => this.emit(["assume", conj!, g, ["there", r], true], rNode));
            }
            return conj;
          });
        } else any.push(id);
      }
      const base = any.length ? e.may!.of(any) : undefined;
      let merged: number | undefined;
      const guard: Guard | undefined = !extra.length ? base : !base && extra.length === 1 ? extra[0] : () => {
        if (merged === undefined) {
          const first = (base ?? extra[0]!)();
          const home = this.places[first]!.home, node = this.places[first]!.node;
          merged = this.place("", "value", node, undefined, home);
          const qs = [...(base ? [base()] : []), ...extra.map((g) => g())];
          this.writing(home, () => { for (const q of qs) this.emit(["copy", merged!, q], node); });
        }
        return merged;
      };
      this.accessedBy.set(e, known = { names, rare, guard });
    }
    return known;
  }
  /** Like `storedBy`, but allows effects with guards (returning a module-level guard place) when no `any: true` is reachable. */
  private guardedBy(f: number): (Stored & { guard: Guard }) | undefined {
    if (this.guardedStoring.has(f)) return this.guardedStoring.get(f);
    this.guardedStoring.set(f, undefined);
    const met = new Set([f]), names: string[] = [], rare = new Set<Rare>(), gs: Guard[] = [];
    for (const g of met) for (const e of this.effects(g)) {
      if (e.any || (e.paramCalls?.length && !e.paramFallback)) return undefined;
      if (e.paramCalls?.length && e.paramFallback) gs.push(() => this.shared(g, e.paramFallback!));
      names.push(...e.names);
      if (e.writes) for (const w of e.writes) if (!w.freshInFn || w.freshGuards?.length) names.push(w.name);
      if (e.rare) for (const w of e.rare) rare.add(w);
      for (const cg of [...e.guards, ...(e.texts ? [e.texts] : [])]) gs.push(() => this.shared(g, cg));
      if (e.theirs) gs.push(() => this.shared(g, e.theirs!));
      const nestedAny: number[] = [];
      for (const { id, calls } of e.may?.classes ?? []) {
        const all = calls === undefined ? undefined : this.storedBy(calls);
        if (all) { names.push(...all.names); for (const w of all.rare) rare.add(w); }
        else nestedAny.push(id);
      }
      if (nestedAny.length) { const ng = e.may!.of([...new Set(nestedAny)]); gs.push(() => this.shared(g, ng)); }
      for (const c of e.calls) met.add(c.fn);
    }
    if (!gs.length) return undefined;
    let combined: number | undefined;
    const guard: Guard = () => {
      if (combined === undefined) {
        combined = this.place("", "value", this.file, undefined, 0);
        this.writing(0, () => { for (const g of gs) { const q = g(); this.emit(["copy", combined!, q], this.places[q]!.node); } });
      }
      return combined;
    };
    const res = { names, rare, guard };
    this.guardedStoring.set(f, res);
    return res;
  }
  /** The names under which the function, with all that it may call, stores something, and what is rare of what it does, if it does
   *  nothing else to a property. */
  private storedBy(f: number): Stored | undefined {
    if (this.storing.has(f)) return this.storing.get(f);
    const met = new Set([f]), names: string[] = [], rare = new Set<Rare>();
    let only = true;
    for (const g of met) for (const e of this.effects(g)) {              // (which grows while it is gone through)
      const may = e.may?.classes ?? [];
      only &&= !e.any && !e.paramCalls?.length && !e.guards.length && !e.theirs && may.every((m) => m.calls !== undefined);
      names.push(...e.names);
      if (e.writes) for (const w of e.writes) if (!w.freshInFn || w.freshGuards?.length) names.push(w.name);
      for (const w of e.rare ?? []) rare.add(w);
      for (const c of [...e.calls.map((x) => x.fn), ...may.map((m) => m.calls)]) if (c !== undefined) met.add(c);
    }
    const all = only ? { names, rare } : undefined;
    this.storing.set(f, all);
    return all;
  }
  /** And one for all that a function that is called may ask something from outside for. */
  private theirsIn(f: number, gs: readonly Guard[]): number {
    let d = this.theirsOf.get(f);
    if (d === undefined) { this.theirsOf.set(f, d = this.place("", "value", this.file, undefined, 0)); for (const g of gs) { const q = g(); this.writing(f, () => this.emit(["copy", d!, q], this.places[q]!.node)); } }
    return d;
  }
  private shared(f: number, g: Guard): number {
    let d = this.sharedBy.get(g);
    if (d === undefined) {
      const q = g();
      if (this.places[q]!.home === 0) { this.sharedBy.set(g, q); return q; }
      d = this.place("", "value", this.places[q]!.node, undefined, 0);
      this.writing(f, () => this.emit(["copy", d!, q], this.places[q]!.node));
      this.sharedBy.set(g, d);
    }
    return d;
  }

  // ----- expressions -----

  /** Where nothing but a primitive ever stands. */
  private readonly primitives = new Set<number>();
  /** Writes the expression and gives the place of its value. */
  private expr(e: ts.Expression): number {
    this.take(e);
    const before = this.flow && this.flowLive && mayBeLeftOut(e) ? this.cloneEnv(this.flow) : undefined;
    const v = this.value(e), given = this.libraryMode && this.mayBeGiven(e) ? this.remade(v, this.typeOf(e), e) : v;
    const q = ts.isCallExpression(e) || ts.isAwaitExpression(e) ? this.lookedApart(given, this.typeOf(e), () => this.finding.of(e), e) : given;
    this.valueOf.set(e, q);
    if (isPrimitive(e)) this.primitives.add(q);
    for (const { to, from, ks } of (ts.isCallExpression(e) && this.assigning.get(e)) || []) this.keepsNames(to, this.valueOf.get(from) ?? this.undef(from), ks, e);
    // (what it assigns is assigned only where it runs)
    if (before) { this.flow = this.joinEnv(before, this.flow ?? null, e) ?? new Map(); this.lastCond = undefined; }
    return q;
  }
  /** The arguments of a call. One is asked for what the parameter's type is for this call, unless the function asks the same
   *  itself: in `new Box<A>(x)` the parameter is a `T`, an overload's signature is not the function that runs, and behind a
   *  method or a function's type any function may stand. From a spread on they are the elements of an array. As many of them as the
   *  function says that it takes are handed over one by one all the same, read by their index: where the array has fewer that
   *  gives undefined, which is what a parameter gets that is handed nothing. */
  private given(e: Call | ts.NewExpression): Args {
    const ps = this.checker.getResolvedSignature(e)?.getParameters() ?? [], args = argumentsOf(e), spread = args.findIndex(ts.isSpreadElement), known = spread < 0 ? args.length : spread;
    const end = ps[ps.length - 1], by = end?.valueDeclaration, rest = by && ts.isParameter(by) && by.dotDotDotToken ? end : undefined, own = rest ? ps.length - 1 : ps.length;
    const ask = (q: number, at: ts.Node, p: ts.Symbol, types: readonly ts.Type[]): number => {
      const goal = this.goalOf(...types), of = p.valueDeclaration;
      if (goal === undefined || goal === this.places[q]!.goal) return q;
      if (of && ts.isParameter(of) && this.runs(of.parent, e) && goal === this.goalOf(this.typeOf(of))) return q;
      const fromLib = of !== undefined && this.program.isSourceFileDefaultLibrary(of.getSourceFile());
      const d = this.place(p.name, "argument", at, goal, this.fn);
      if (fromLib && !this.hasNumericEnum(goal)) this.theirAsking.add(d);
      this.emit(["copy", d, q], at);
      return d;
    };
    const typeOf = (p: ts.Symbol): ts.Type => this.checker.getTypeOfSymbolAtLocation(p, e);
    // (how many there are by their types: `...t` of a tuple `[A, B]` stands for two)
    const count = args.reduce((n, a) => n + (ts.isSpreadElement(a) ? this.lengthOf(this.typeOf(a.expression)) : 1), 0);
    const front = rest ? this.inFront(typeOf(rest)) : 0, behind = (j: number): ts.Type[] => this.restOf(typeOf(rest!), j, count - own, j >= front && count === Infinity);
    const fixed = args.slice(0, known).map((a, i) => {
      const q = i === 0 && ts.isTaggedTemplateExpression(e) ? this.texts(e.template) : this.expr(a), p = ps[i];
      return i < own && p ? ask(q, a, p, [typeOf(p)]) : rest ? ask(q, a, rest, behind(i - own)) : q;
    });
    if (spread < 0) return [fixed];
    const more = this.temp(e), at = args[spread]!, handed: number[] = [];
    this.emit(["arr", more], e);
    let read: (i: number) => number;
    if (args.length > spread + 1) { this.fill(more, args.slice(spread)); read = (i) => { const q = this.temp(at); this.emit(["get", q, more, String(i)], at); return q; }; }
    else { this.take(at); read = this.oneOf(this.spread(more, at as ts.SpreadElement, 0), more, at); }
    const some = args.length === spread + 1 && this.isHandedOn((at as ts.SpreadElement).expression) ? APART : 0;
    for (let i = known; i < own; i++) handed.push(ask(read(i - known), at, ps[i]!, [typeOf(ps[i]!)]));
    if (!rest) for (let i = Math.max(own, known); i < known + some; i++) handed.push(read(i - known));
    if (rest) {
      // (by their index go those that the parameter's type has in front, or all where their number is known. Behind them
      // nobody knows which is which)
      const others = this.temp(at), each = count === Infinity ? Math.max(front, known + some - own) : count - own;
      for (let j = Math.max(0, known - own); j < each; j++) handed.push(ask(read(own + j - known), at, rest, behind(j)));
      this.emit(["arr", others], at);
      this.emit(["spread", others, more, Math.max(0, own + each - known), 0], at);
      const q = this.temp(at);
      this.emit(["elem", q, others], at);
      ask(q, at, rest, this.restOf(typeOf(rest), front, Infinity, true));
    }
    return handed.length ? this.oneAfterOther([...fixed, ...handed], more, handed.length, at) : [fixed, more];
  }
  /** These arguments, and behind them those of `more` that are not among them: all but the first `n`. */
  private oneAfterOther(fixed: readonly number[], more: number, n: number, at: ts.Node): Args {
    const others = this.temp(at);
    this.emit(["arr", others], at);
    this.emit(["spread", others, more, n, 0], at);
    return [[...fixed], others];
  }
  /** Reads one of the elements that a spread of `from` has put into the array `more`. An array knows how many it has had from its beginning
   *  on, which `more` does not. */
  private oneOf(from: number, more: number, at: ts.Node): (i: number) => number {
    const list = this.temp(at), other = this.temp(at), rest = this.temp(at);
    this.emit(["assume", list, from, ["arr"], true], at);
    this.emit(["assume", other, from, ["arr"], false], at);
    this.emit(["assume", rest, more, ["there", other], true], at);
    return (i) => { const q = this.temp(at); for (const o of [list, rest]) this.emit(["get", q, o, String(i)], at); return q; };
  }
  /** Is it a parameter that takes all the rest, and is only handed on? */
  private isHandedOn(e: ts.Expression): boolean {
    const x = bare(e), s = ts.isIdentifier(x) ? this.symbol(x) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    return d !== undefined && ts.isParameter(d) && d.dotDotDotToken !== undefined && this.handedOn(d);
  }
  private readonly onlyHanded = new Map<ts.ParameterDeclaration, boolean>();
  /** `(...xs) => f(...xs)`, `f.apply(this, xs)`: the first few of what the call hands over are parameters of their own then, so that `f` gets each
   *  where it belongs, and undefined only where the call has left it out. (Whoever goes through the list would be told of an undefined that nobody
   *  has put there, and so would a type that has none.) */
  private handedOn(p: ts.ParameterDeclaration): boolean {
    let is = this.onlyHanded.get(p);
    if (is !== undefined) return is;
    const s = ts.isIdentifier(p.name) ? this.symbol(p.name) : undefined, t = this.typeOf(p), each = this.checker.getIndexTypeOfType(this.checker.getBaseConstraintOfType(t) ?? t, ts.IndexKind.Number);
    let some = false;
    const only = (n: ts.Node): boolean => {
      if (n !== p.name && ts.isIdentifier(n) && refers(n) && this.symbol(n) === s) {
        let x: ts.Node = n;
        while (isAround(x.parent)) x = x.parent;
        // (as a tuple it has no more elements than that says)
        const by = x.parent, call = ts.isSpreadElement(by) ? by.parent : by;
        if (x !== n && this.checker.isTupleType(this.typeOf(x as ts.Expression))) return false;
        if (ts.isPropertyAccessExpression(by)) return by.name.text === "length";
        if (!(ts.isCallExpression(call) || ts.isNewExpression(call)) || call.expression === x) return false;
        if (ts.isSpreadElement(by) ? call.arguments?.at(-1) === by : ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === "apply" && call.arguments!.length > 1 && call.arguments!.at(-1) === x) return some = true;
        return ts.isPropertyAccessExpression(call.expression) && call.expression.getText() === "JSON.stringify";
      }
      return !ts.forEachChild(n, (c) => !ts.isTypeNode(c) && !only(c));
    };
    is = s !== undefined && each !== undefined && (each.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0 && !ts.forEachChild(p.parent, (c) => !only(c)) && some;
    this.onlyHanded.set(p, is);
    return is;
  }
  /** What a list hands over to a function that takes so many. */
  private appliedTo(takes: number, from: number, e: ts.Node): Args {
    const all = applied(this.out(e, true), from), read = this.oneOf(from, all, e);
    return takes ? this.oneAfterOther(Array.from({ length: takes }, (_, i) => read(i)), all, takes, e) : [[], all];
  }
  /** How many parameters the function says that it has: of one that takes all the rest as many as its type tells apart. */
  private takes(e: ts.Expression): number {
    const each = (p: ts.Symbol): number => { const d = p.valueDeclaration; return d && ts.isParameter(d) && d.dotDotDotToken ? this.inFront(this.checker.getTypeOfSymbolAtLocation(p, e)) : 1; };
    const t = this.checker.getTypeAtLocation(e);
    return Math.max(0, ...[...t.getCallSignatures(), ...t.getConstructSignatures()].map((s) => s.parameters.reduce((n, p) => n + each(p), 0)));
  }
  /** The arguments one by one, for a function of the library's: of those that a spread hands over the first, and then what any
   *  of the others may be. (Where all of them are treated `alike` there is no first: it would be undefined where there is none.) */
  private oneByOne([fixed, more]: Args, at: ts.Node, apart = APART): [args: number[], more: number | undefined] {
    if (more === undefined) return [fixed, undefined];
    const x = this.temp(at), others = this.temp(at);
    this.emit(["arr", others], at);
    this.emit(["spread", others, more, apart, 0], at);
    this.emit(["elem", x, others], at);
    return [[...fixed, ...Array.from({ length: apart }, (_, i) => { const a = this.temp(at); this.emit(["get", a, more, String(i)], at); return a; }), x], x];
  }
  /** Puts the elements of a literal, or arguments, into the array: each at its index, until there is a spread. */
  private fill(d: number, xs: readonly ts.Expression[]): void {
    let index: number | undefined = 0;
    for (const x of xs) {
      if (ts.isOmittedExpression(x)) { this.take(x); const u = this.undef(x); this.emit(index === undefined ? ["putElem", d, u] : ["define", d, String(index++), u], x); continue; }
      if (ts.isSpreadElement(x)) { this.take(x); this.spread(d, x, index); index = undefined; continue; }
      const q = this.expr(x);
      this.emit(index === undefined ? ["putElem", d, q] : ["define", d, String(index++), q], x);
    }
  }
  /** All that `...x` gives comes to the array: from the index on, where that is known. Gives what is gone through. */
  private spread(d: number, x: ts.SpreadElement, index: number | undefined): number {
    const e = x.expression, o = this.receiver(e, "[Symbol.iterator]()");
    if (index !== undefined) this.emit(["spread", d, o, 0, index], x);
    this.emit(["putElem", d, this.iterated(o, [this.typeOf(e)], e, x, index === undefined ? iterate : byIterator)], x);
    return o;
  }
  /** The object before the dot, at `o`, is given to the call as well: it is asked for what the signature's `this` is. */
  private givenThis(e: Call, object: ts.Expression, o: number): number {
    const p = thisOf(this.checker.getResolvedSignature(e)), goal = p && this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, e));
    if (goal === undefined || goal === this.places[o]!.goal) return o;
    const of = p?.valueDeclaration, fromLib = of !== undefined && this.program.isSourceFileDefaultLibrary(of.getSourceFile());
    const d = this.place("this", "argument", object, goal);
    if (fromLib && !this.hasNumericEnum(goal)) this.theirAsking.add(d);
    this.emit(["copy", d, o], object);
    return d;
  }
  /** Is the function that the checker finds for the call the one that runs? (Else its parameters say nothing of this call:
   *  a method can be another class's, a variable can have another function, and what is a `typeof C` another class.) */
  private runs(f: ts.Node, e: Call | ts.NewExpression): boolean {
    if (!isFunction(f) || !f.body) return false;
    let c: ts.Expression = calleeOf(e);
    while (ts.isParenthesizedExpression(c)) c = c.expression;
    const s = ts.isIdentifier(c) ? this.symbol(c) : undefined, d = s && key(s);
    if (c === f || c.kind === K.SuperKeyword) return true;      // (what `extends` names is a class of the program)
    return d !== undefined && !this.assigned.get(d)?.length && (d === f || (ts.isVariableDeclaration(d) ? d.initializer === f : ts.isClassDeclaration(d)));
  }
  /** Where the values of the class can be found from anywhere. */
  private classPlace(c: number, e: ts.Node): number {
    const lib = [...this.libraryIds].find(([, id]) => id === c)?.[0];
    if (lib !== undefined) return this.libraryPlaces.get(lib)!;
    let q = this.classPlaces.get(c);
    if (q === undefined) {
      this.classPlaces.set(c, q = this.place("", "value", e, undefined, 0));
      const outer = this.fn, d = this.classValues.get(c);
      if (d !== undefined) { this.fn = this.places[d]!.home; this.emit(["copy", q, d], this.decls[c]!); this.fn = outer; }
    }
    return q;
  }
  /** The same for any of several classes. (A test of an instance lets through what is one of any class that stands there.) */
  private placeOfAny(classes: readonly number[], e: ts.Node): number {
    const key = [...new Set(classes)].sort((a, b) => a - b).join(" ");
    let q = this.placesOfAny.get(key);
    if (q === undefined) {
      this.placesOfAny.set(key, q = this.place("", "value", e, undefined, 0));
      this.writing(0, () => { for (const c of new Set(classes)) this.emit(["copy", q!, this.classPlace(c, e)], e); });
    }
    return q;
  }
  /** All of these numbers. */
  private placeOfNumbers(members: readonly string[], e: ts.Node): number {
    const key = `= ${members.join(" ")}`;
    let q = this.placesOfAny.get(key);
    if (q === undefined) {
      this.placesOfAny.set(key, q = this.place("", "value", e, undefined, 0));
      this.writing(0, () => { for (const k of members) this.emit(["const", q!, "num", k], e); });
    }
    return q;
  }
  /** What comes past a cast, if that is a test. */
  private passed(q: number, goal: number, e: ts.Node): number {
    if (!this.tested) return q;
    const ns = this.places[q]!.numbers;
    if (ns) {
      const d = this.temp(e), only = (of: number, test: Test, to = this.temp(e), truth = true): number => { this.emit(["assume", to, of, test, truth], e); return to; };
      if (ns.members.length) only(q, ["same", this.placeOfNumbers(ns.members, e)], d);
      // (that a text has these bits, or is so much, may be true as well)
      const whole = ns.flags.length + ns.ranges.length ? only(only(q, ["typeof", "number"]), ["value", "whole"]) : q;
      for (const f of ns.flags) for (const is of new Set([0, ~f >>> 0])) only(whole, ["value", "bits", ~f >>> 0, is], d);
      for (const [first, last] of ns.ranges) only(only(whole, ["value", "least", first]), ["value", "least", last + 1], d, false);
      if (ns.undef) only(q, ["typeof", "undefined"], d);
      if (ns.null) only(q, ["same", this.nullVal(e)], d);
      return d;
    }
    const cs = this.classGoalsOf(goal);
    if (!cs || !cs.length) return q;
    const d = this.temp(e);
    const prog = { types: this.types } as Program;
    for (const c of cs) { const by = this.classPlace(c, e), of = this.decls[c]; if (of && ts.isClassLike(of)) this.classOfPlace.set(by, of); this.emit(["assume", d, q, ["inst", by], true], e); }
    if (tyAcceptsNullish(prog, goal, "undef")) this.emit(["assume", d, q, ["typeof", "undefined"], true], e);
    if (tyAcceptsNullish(prog, goal, "null")) this.emit(["assume", d, q, ["same", this.nullVal(e)], true], e);
    return d;
  }
  /** The classes that the result of the call is for this call, where its function says only that it is a T (used by `--tested-casts`). */
  private givenFor(e: ts.CallExpression): number | undefined {
    const s = this.checker.getResolvedSignature(e), d = s?.declaration, by = d && !ts.isJSDocSignature(d) && this.checker.getSignatureFromDeclaration(d), t = by && this.checker.getReturnTypeOfSignature(by);
    const open = (t: ts.Type): boolean => (t.flags & ts.TypeFlags.TypeParameter) !== 0 || (t.isUnion() && t.types.some(open));
    const goal = t && open(t) ? this.goalOf(this.typeOf(e)) : undefined;
    return goal !== undefined && this.classGoalsOf(goal)?.length ? goal : undefined;
  }
  /** (The type of `f<string>` is no reference to another, and has none that anyone may ask for.) */
  private typeArgumentsOf(t: ts.Type): readonly ts.Type[] { return (t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? this.checker.getTypeArguments(t as ts.TypeReference) : []; }
  /** What the call gives is asked for what its signature says, unless the function that runs asks that itself: behind a type any
   *  function may stand, and what a type says of a function is asked in this way alone. */
  private answer(e: ts.CallExpression, d: number): number {
    if (this.givenAsAnything(e)) return d;
    const s = this.checker.getResolvedSignature(e), by = s?.declaration, t = s?.getReturnType();
    if (!t || (by && !ts.isJSDocSignature(by) && this.runs(by, e) && !by.typeParameters)) return d;
    // (the library's own functions give what they say. What is in one of its things the program has put there)
    if (by && this.program.isSourceFileDefaultLibrary(by.getSourceFile()) && !this.typeArgumentsOf(this.typeOf(ts.isPropertyAccessExpression(e.expression) ? e.expression.expression : e.expression)).length) return d;
    const goal = this.goalOf(t);
    if (goal === undefined || goal === this.places[d]!.goal) return d;
    const q = this.place(this.textOf(e), "answer", e, ts.isOptionalChain(e) ? this.unionTy([goal, this.internTy(["undef"], "undefined")]) : goal);
    this.emit(["copy", q, d], e);
    return q;
  }
  /** Is it given to a parameter that says of itself that anything may stand there (`x: T | {} | undefined | null`)? So are the
   *  tests that `--write` puts around a call: whoever calls one does not believe the type yet. */
  private givenAsAnything(e: ts.Expression): boolean {
    const by = e.parent, i = ts.isCallExpression(by) ? by.arguments.indexOf(e) : -1;
    if (i < 0) return false;
    const f = this.checker.getResolvedSignature(by as ts.CallExpression)?.declaration, p = f?.parameters[i] as ts.ParameterDeclaration | undefined;
    if (!p?.type || p.dotDotDotToken || !ts.isUnionTypeNode(p.type)) return false;
    const has = (is: (t: ts.TypeNode) => boolean): boolean => (p.type as ts.UnionTypeNode).types.some(is);
    return has((t) => ts.isTypeLiteralNode(t) && !t.members.length) && has((t) => t.kind === K.UndefinedKeyword) && has((t) => ts.isLiteralTypeNode(t) && t.literal.kind === K.NullKeyword);
  }
  private claim(e: ts.Expression, goal: number): number { return this.place(this.textOf(e), "claim", e, goal); }
  /** Type accepting every non-nullish value (`v !== undefined && v !== null`). */
  private nonNullGoal(): number {
    return this.nonNullId ??= this.unionTy([
      this.internTy(["object"], "object"),
      ...(["num", "str", "bool", "big", "sym"] as PKind[]).map((k) => this.internTy(["prim", k], k)),
    ], "non-null");
  }
  /** The place of an expression that has just been written. */
  private written(e: ts.Node): number | undefined { return this.valueOf.get(e); }

  private value(e: ts.Expression): number {
    switch (e.kind) {
      case K.ParenthesizedExpression: case K.ExpressionWithTypeArguments: {
        const inner = (e as ts.ParenthesizedExpression | ts.ExpressionWithTypeArguments).expression, v = this.expr(inner);
        if (this.lastCond && this.lastCond.node === inner) this.lastCond.node = e;
        return v;
      }
      case K.NonNullExpression: {
        const nn = e as ts.NonNullExpression, s = this.expr(nn.expression);
        if (this.lastCond && this.lastCond.node === nn.expression) this.lastCond.node = e;
        if (!this.tested || this.onlyClasses || !canTestNonNull(nn)) return s;
        const q = this.place(this.textOf(e), "nonnull", e, this.nonNullGoal());
        this.emit(["copy", q, s], e);
        const nu = this.temp(e), d = this.temp(e);
        this.emit(["assume", nu, q, ["typeof", "undefined"], false], e);
        this.emit(["assume", d, nu, ["same", this.nullVal(e)], false], e);
        return d;
      }
      case K.AsExpression: case K.TypeAssertionExpression: case K.SatisfiesExpression: {
        const c = e as ts.AsExpression | ts.TypeAssertion | ts.SatisfiesExpression;       // (`satisfies` says it too)
        const s = this.expr(c.expression), goal = this.goalOf(this.checker.getTypeFromTypeNode(c.type));
        if (this.lastCond && this.lastCond.node === c.expression) this.lastCond.node = e;
        if (goal === undefined) return s;
        const d = this.claim(e, goal), numbers = this.tested && !this.onlyClasses ? this.numbersOf(goal) : undefined;
        if (numbers) this.places[d] = { ...this.places[d]!, numbers };
        this.emit(["copy", d, s], e);
        this.claims.set(e, d);
        return this.passed(d, goal, e);
      }
      case K.NumericLiteral: return this.constant("num", String(Number((e as ts.NumericLiteral).text)), e);
      case K.BigIntLiteral: return this.constant("big", bigOf(e as ts.BigIntLiteral), e);
      case K.StringLiteral: case K.NoSubstitutionTemplateLiteral: return this.constant("str", (e as ts.StringLiteralLike).text, e);
      case K.TrueKeyword: return this.constant("bool", "true", e);
      case K.FalseKeyword: return this.constant("bool", "false", e);
      case K.NullKeyword: return this.nullVal(e);
      case K.RegularExpressionLiteral: { const d = this.temp(e); this.emit(["new", d, this.libraryClass("RegExp"), []], e); return d; }
      case K.TemplateExpression: {
        const t = e as ts.TemplateExpression;
        this.take(t.head);
        for (const s of t.templateSpans) { this.take(s, s.literal); this.coerce(this.expr(s.expression), s); }
        return this.prim("str", e);
      }
      case K.TaggedTemplateExpression: return this.call(e as ts.TaggedTemplateExpression);
      case K.ThisKeyword: return this.read(this.self, e);
      case K.Identifier: return this.identifier(e as ts.Identifier);
      case K.FunctionExpression: case K.ArrowFunction: {
        const f = this.lowerFunction(e as ts.FunctionExpression | ts.ArrowFunction);
        const d = this.temp(e);
        this.emit(["fn", d, f], e);
        const name = (e as ts.FunctionExpression).name;
        if (name) { const s = this.symbol(name); this.take(name); if (s) this.emit(["copy", this.variable(s), d], e); }
        return d;
      }
      case K.ClassExpression: return this.classLike(e as ts.ClassExpression);
      case K.ObjectLiteralExpression: return this.object(e as ts.ObjectLiteralExpression);
      case K.ArrayLiteralExpression: {
        const d = this.temp(e), xs = (e as ts.ArrayLiteralExpression).elements;
        this.makers.set(e, "arr");
        let len = 0;
        if (!xs.some(ts.isOmittedExpression)) {
          for (const x of xs) { if (ts.isSpreadElement(x)) break; len++; }
        }
        this.emit(len > 0 ? ["arr", d, len] : ["arr", d], e);
        this.fill(d, xs);
        return d;
      }
      case K.PropertyAccessExpression: return this.property(e as ts.PropertyAccessExpression);
      case K.ElementAccessExpression: return this.element(e as ts.ElementAccessExpression);
      case K.CallExpression: {
        const c = e as ts.CallExpression, to = this.functionOfName(c.expression);
        if (to && c.arguments.some((a) => this.choice(a) !== undefined)) this.handsOn.push([this.fn, to]);
        const d = this.heldThere(c, this.call(c)), goal = this.tested ? this.givenFor(c) : undefined, put = this.flow && this.flowLive ? this.entryOf(c, HAS, "set") : undefined, has = put && this.isIn(put.object, put.name, c, "set");
        if (has) this.flow = this.narrowEnvByFacts(this.flow!, has, [c]);
        if (goal === undefined) return this.answer(c, d);
        const q = this.place(this.textOf(e), "given", e, goal);
        this.emit(["copy", q, d], e);
        return this.passed(q, goal, e);
      }
      case K.NewExpression: {
        const c = e as ts.NewExpression;
        const lib = this.libraryPath(bare(c.expression));
        if (lib !== undefined && !isKnownClass(lib)) {
          const f = libraryNews.get(lib), its = nodeNews.get(lib);
          this.takeAll(c.expression);
          const d = this.temp(e);
          const [args, more] = this.oneByOne(this.given(c), e);
          if (this.follows) {
            if (lib === "Proxy") { const of = c.arguments?.[0] && this.typeOf(c.arguments[0]).getSymbol(), stands = of && this.classIds.get(key(of)); if (stands !== undefined) this.stoodFor.add(stands); this.followed.make(e, d, args[0]!, args[1]!, this.namesOfProxy(this.typeOf(c), this.checker.getContextualType(c), c.arguments?.[0] && this.typeOf(c.arguments[0]))); return d; }
            this.unfollowed(e, args, more);
          }
          if (f) { this.inName(lib, () => { f(this.out(e), args, d, this.saidOf(c), more); }); return d; }
          // (whatever it is, `new` gives an object)
          const u = this.temp(e), some = this.temp(e);
          if (its) this.inName(lib, () => { its(this.out(e), args, u, this.saidOf(c), more); }); else this.asUnwritten(lib, args, u, e, `new ${lib}`);
          for (const t of ["object", "function"]) this.emit(["assume", some, u, ["typeof", t], true], e);
          this.emit(["assume", d, some, ["has", "toString"], true], e);
          return d;
        }
        const f = this.expr(c.expression);
        const d = this.temp(e);
        const args = this.given(c);
        this.itself(true, () => { construct(this.out(e, true), d, f, args); });
        this.instead(d, f, e);
        return d;
      }
      case K.MetaProperty: {
        // (an arrow function has that of the function around it. Nobody but `new` gives any other than undefined)
        const m = e as ts.MetaProperty;
        this.take(m.name);
        if (m.keywordToken !== K.NewKeyword) return this.stranger(e);      // (an object of Node's, which the program may change)
        const { makes, self } = this.fns[this.places[this.self]!.home]!, made = makes === "objects";
        if (this.making === undefined && !made) return this.undef(e);
        const d = this.temp(e);
        this.emit(["target", d, self], e);
        if (made) this.emit(["undef", d], e);
        this.emit(["copy", d, this.newTargets], e);
        madeOutside(this.out(e), d, self);
        return d;
      }
      case K.YieldExpression: return this.yield(e as ts.YieldExpression);
      case K.AwaitExpression: {
        // (at the top of a module it waits too. Meanwhile anything may happen: the promise that it makes says so as well, as a
        //  `new` does, but not because that is what happens)
        if (!this.awaits()) return this.refuse(e, "await outside of an async function");
        push(this.deletes, this.fn, { node: e, name: undefined });
        const v = this.expr((e as ts.AwaitExpression).expression);
        this.recordFlowThrow();
        return awaited(this.out(e, true), v);
      }
      case K.PrefixUnaryExpression: case K.PostfixUnaryExpression: return this.unary(e as ts.PrefixUnaryExpression | ts.PostfixUnaryExpression);
      case K.TypeOfExpression: {
        const of = (e as ts.TypeOfExpression).expression;
        if (this.libraryName(bare(of)) === "Symbol") this.takeAll(of); else this.expr(of);
        const d = this.temp(e);
        for (const k of ["string", "number", "bigint", "boolean", "symbol", "undefined", "object", "function"]) this.emit(["const", d, "str", k], e);
        return d;
      }
      case K.DeleteExpression: {
        // (what is deleted may be undefined afterwards, as it may be before it is there)
        let o: ts.Expression = (e as ts.DeleteExpression).expression;
        for (; isAround(o); o = o.expression) this.take(o);
        if (!(ts.isPropertyAccessExpression(o) || ts.isElementAccessExpression(o)) || o.expression.kind === K.SuperKeyword) return this.refuse(e, "deleting something else than a property");
        this.take(o, o.questionDotToken);
        if (/^process\.env\./.test(this.libraryPath(o) ?? "")) { this.takeAll(o); return this.prim("bool", e); }
        const less = this.receiver(o.expression, "delete");
        const name = ts.isPropertyAccessExpression(o) ? this.nameOf(o.name) : this.keyOf(o.argumentExpression), by = ts.isPropertyAccessExpression(o) ? undefined : this.index(o.argumentExpression);
        if (name !== undefined || by === undefined) this.emit(["delete", less, name ?? null], e); else this.deleteBy(less, by, o as ts.ElementAccessExpression, e);
        push(this.deletes, this.fn, { node: e, name: ts.isPropertyAccessExpression(o) ? this.nameOf(o.name) : this.named(o.argumentExpression) });
        if (ts.isPropertyAccessExpression(o)) this.take(o.name); else this.coerce(by!, o);
        return this.prim("bool", e);
      }
      case K.VoidExpression: this.expr((e as ts.VoidExpression).expression); return this.undef(e);
      case K.BinaryExpression: return this.binary(e as ts.BinaryExpression);
      case K.ConditionalExpression: {
        const c = e as ts.ConditionalExpression;
        this.take(c.questionToken, c.colonToken);
        const cond = this.condSplit(c.condition);
        const d = this.temp(e);
        const savedFlow = this.flow, savedLive = this.flowLive;
        let tEnv: FlowEnv | null = null, fEnv: FlowEnv | null = null;
        let tSplit: { t: FlowEnv | null; f: FlowEnv | null } | undefined, fSplit: { t: FlowEnv | null; f: FlowEnv | null } | undefined;
        if (cond.t) { this.flow = this.cloneEnv(cond.t); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
        this.under(this.facts(c.condition, true), [c.condition], [c.whenTrue], () => {
          const r = this.condSplit(c.whenTrue);
          this.emit(["copy", d, this.guarded(r.val, c.whenTrue)], c.whenTrue);
          tEnv = this.flowLive && this.flow ? this.flow : null;
          tSplit = { t: r.t, f: r.f };
        }, [c.whenTrue], this.boundsOf(c.condition, true, [c.condition], [c.whenTrue]));
        if (cond.f) { this.flow = this.addFlowSkip(cond.f, c.whenTrue); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
        this.under(this.facts(c.condition, false), [c.condition], [c.whenFalse], () => {
          const r = this.condSplit(c.whenFalse);
          this.emit(["copy", d, this.guarded(r.val, c.whenFalse)], c.whenFalse);
          fEnv = this.flowLive && this.flow ? this.flow : null;
          fSplit = { t: r.t, f: r.f };
        }, [c.whenFalse], this.boundsOf(c.condition, false, [c.condition], [c.whenFalse]));
        this.flowLive = savedLive;
        if (savedFlow && savedLive) {
          const tOut = tEnv ? this.addFlowSkip(tEnv, c.whenFalse) : null;
          const tSplitT = tSplit?.t ? this.addFlowSkip(tSplit.t, c.whenFalse) : null;
          const tSplitF = tSplit?.f ? this.addFlowSkip(tSplit.f, c.whenFalse) : null;
          this.flow = this.joinEnv(tOut, fEnv, e) ?? new Map();
          this.lastCond = { node: e, t: this.joinEnv(tSplitT, fSplit?.t ?? null, e), f: this.joinEnv(tSplitF, fSplit?.f ?? null, e) };
        } else {
          this.flow = savedFlow;
        }
        return d;
      }
      case K.JsxElement: case K.JsxSelfClosingElement: case K.JsxFragment: return this.refuse(e, "JSX that is no call of a function that the program names");
      default: return this.refuse(e, kind(e));
    }
  }

  /** The global `undefined`. (A parameter may have the name too.) */
  private isUndefined(e: ts.Expression): boolean { return ts.isIdentifier(e) && e.text === "undefined" && !this.symbol(e)?.declarations?.length; }
  private identifier(e: ts.Identifier): number {
    const all = this.meaning(e), space = all && this.spaceOf(e, all);
    if (space) return this.ofSpace(e, all, space);
    const s = this.symbol(e);
    if (this.isUndefined(e)) return this.undef(e);
    // (inside of an enum its members have names)
    if (s && s.flags & ts.SymbolFlags.EnumMember) { const d = this.temp(e), of = this.checker.getSymbolAtLocation((key(s)!.parent as ts.EnumDeclaration).name)!; this.emit(["get", d, this.variable(of), s.name], e); return d; }
    if (e.text === "arguments" && !s?.declarations?.length) {
      const q = this.argumentsOf(e);
      if (q !== undefined) return q;
    }
    const lib = this.libraryName(e);
    if (isKnownClass(lib)) return this.libraryClass(lib!);
    if (lib !== undefined) return lib === "Symbol" ? this.asItIs(lib, e) : this.libraryPart(lib, e);
    const why = this.noVariable(e, s);
    if (s && s.flags & ts.SymbolFlags.Enum && !this.enumsAsObjects.has(key(s)) && this.enumValues(s)) throw new Error("an enum is read where nobody was seen to ask for it");
    if (!s || why) return this.elsewhere(e, s) ?? this.refuse(e, `${e.text}, ${why}`);
    const q = this.read(this.variable(s), e), by = key(s);
    // (where the program assigns to a class's name, TypeScript writes another variable for it inside of the class, which is set
    //  only when the static fields and blocks have run. For one that has decorators itself it does as well: that is set when they have run)
    if (!by || !ts.isClassLike(by) || !(this.assigned.get(by)?.length || decoratorsOf(by).length) || !ts.findAncestor(e, (p) => p === by)) return q;
    const d = this.temp(e);
    this.emit(["copy", d, q], e);
    this.emit(["undef", d], e);
    return d;
  }
  /** A function of the library's is one for all that have it, and from outside may come another name for it (`xs.push` is
   *  `Array.prototype.push`): what the program puts on what comes from there has gone out, and may be on this. */
  private alsoPut(d: number, k: string | undefined, e: ts.Node, byPath = false): number {
    if (!this.puts || (k !== undefined && !isTheirName(k) && !NODE_THEIR_NAMES.has(k))) return d;
    const all = this.temp(e), f = this.temp(e);
    this.emit(["copy", all, d], e);
    // (by its path it is known to be the library's, whatever it does: some are like functions of the program's. `Math.PI` is none)
    if (byPath) this.emit(["assume", f, d, ["typeof", "function"], true], e);
    else this.emit(["assume", f, d, ["made", "library"], true], e);
    this.emit(["assume", all, this.nobodys, ["there", f], true], e);
    return all;
  }
  /** What the library has under the path and nobody has written out here, as a value. A function is as good as one from outside,
   *  but for those of which more is known. These are the library's own things, as an object is. (`Object` has some that do more than
   *  any code may, and a proxy may be one of a class's prototype.) A symbol is any. A text or a number it may have there may be
   *  another one, or none, when the program runs. */
  private asItIs(path: string, e: ts.Node): number {
    const kind = kindThere(path);
    if (isSpecies(path, e)) return this.prim("sym", e);
    // (one that Node does not have. If another has it, it is a symbol)
    if (/^Symbol\.\w+$/.test(path) && kind === "undefined") { const d = this.prim("sym", e); this.emit(["undef", d], e); return d; }
    // (such a prototype is one of the library's own things, as `Object.getPrototypeOf([])` is, and what is stored there has no rule. It is
    //  followed where nothing else leads to it as if it came from outside: not where its function is code that nobody has read)
    if (isSharedPrototype(path)) {
      this.prototypeAt ??= e;
      return this.libraryOwn(e);
    }
    // (what a function has there of which nothing is known is as little known as what any other name of it gives)
    const of = /^(\w+)\.prototype$/.exec(path)?.[1];
    if (of !== undefined && of !== "Symbol" && kindThere(of) === "function" && !isKnownClass(of) && !isKnown(of)) return this.stranger(e);
    if (UNLIKE.test(path) || /^Symbol(\.|$)|\.prototype$/.test(path)) return this.refuse(e, `the library's ${path} as a value`);
    if (FILLING.test(path)) this.fills = true;
    if (kind === "function" && !isKnown(path)) return this.stranger(e);
    if (kind === "symbol") return this.prim("sym", e);
    const d = this.libraryOwn(e);
    if (kind === "function" || kind === "object") return d;
    const q = this.temp(e);
    this.emit(["undef", q], e);
    this.emit(["null", q], e);
    for (const k of ["str", "num", "bool", "big", "sym"] as const) this.emit(["prim", q, k], e);
    if (kind === "undefined") this.emit(["copy", q, d], e);
    return q;
  }
  /** What stands under a name that the program does not declare: what it imports from a module that nobody knows, what the
   *  library has under it, or what other code has put there. (What is only declared inside of a function may be an outer
   *  function's variable at run time.) */
  private elsewhere(e: ts.Identifier, s: ts.Symbol | undefined): number | undefined {
    if (s && this.inProgram(s)) return undefined;
    const all = s?.declarations ?? [], at = (d: ts.Declaration): ts.Node => (ts.isVariableDeclaration(d) ? d.parent.parent.parent : d.parent);
    const by = all[0] && ts.findAncestor(all[0], ts.isImportDeclaration);
    if (by) return this.ofTheProgram(by) ? undefined : this.stranger(e);
    // (a name that nothing declares TypeScript calls an error)
    if (!(e.text in globalThis) && !all.length || !all.every((d) => d.getSourceFile() !== this.file || ts.isSourceFile(at(d)) || ts.isModuleBlock(at(d)))) return undefined;
    return e.text in globalThis ? this.libraryOwn(e) : this.stranger(e);
  }
  /** Does the name stand for the global object: its own, or that of a constant that holds it? */
  private isGlobalObject(e: ts.Expression): boolean {
    if (!ts.isIdentifier(e)) return false;
    const s = this.meaning(e), d = s?.declarations?.length === 1 && s.declarations[0];
    if (!s?.declarations?.length) return e.text === "globalThis" || e.text === "global";
    return d !== undefined && d !== false && ts.isVariableDeclaration(d) && ts.isIdentifier(d.name) && (ts.getCombinedNodeFlags(d) & ts.NodeFlags.BlockScoped) === ts.NodeFlags.Const && !ambient(d) && d.initializer !== undefined && ts.isIdentifier(bare(d.initializer)) &&
      bare(d.initializer) !== e && /^global(This)?$/.test((bare(d.initializer) as ts.Identifier).text) && !this.meaning(bare(d.initializer) as ts.Identifier)?.declarations?.length;
  }
  /** The name under which something of the global object is read or stored, where Node has nothing by it. */
  private ownName(t: ts.Node): string | undefined {
    const k = ts.isPropertyAccessExpression(t) ? t.name.text : ts.isElementAccessExpression(t) && ts.isStringLiteral(t.argumentExpression) ? t.argumentExpression.text : undefined;
    if (k === undefined || k in globalThis || ownSymbols.has(k) || unmadeNames.has(k)) return undefined;
    return this.ofGlobalObject(t as ts.PropertyAccessExpression) ? k : undefined;
  }
  /** Is it the global object that is asked there? (A cast to a class would be asked.) */
  private ofGlobalObject(t: ts.PropertyAccessExpression | ts.ElementAccessExpression): boolean {
    let of: ts.Expression = t.expression;
    for (; isAround(of); of = of.expression) if (this.goalOf(this.typeOf(of))) return false;
    return this.isGlobalObject(of);
  }
  /** Is it such a name, in a program in which one sees all that is asked of the global object? */
  private isOwnGlobal(t: ts.Node): boolean { return this.ownName(t) !== undefined && !this.globalGoes; }
  /** Is what is asked of the global object seen where it stands: a name, or whether there is one? */
  private seenThere(e: ts.Identifier): boolean {
    let x: ts.Expression = e;
    while (isAround(x.parent) && x.parent.expression === x) x = x.parent;
    const p = x.parent;
    // (what a namespace exports is found by its name in there as well: `N.g`)
    if (ts.isVariableDeclaration(p)) return !(ts.getCombinedModifierFlags(p) & ts.ModifierFlags.Export && ts.findAncestor(p, ts.isModuleBlock)) && (p.initializer === x && ts.isIdentifier(p.name) && this.isGlobalObject(p.name) || p.name === e);
    if (ts.isBinaryExpression(p)) return p.operatorToken.kind === K.InKeyword && p.right === x && ts.isStringLiteral(p.left);
    // (what is called there gets the global object for its `this`: Node's own functions make nothing of that)
    const own = this.ownName(p);
    if (own !== undefined) return !isCallee(p as ts.Expression);
    return ts.isPropertyAccessExpression(p) && p.expression === x && p.name.text in globalThis && !/^(global|globalThis|self|constructor|valueOf|__\w+__)$/.test(p.name.text);
  }
  private globals(): number {
    if (this.ownGlobals === undefined) { const q = this.ownGlobals = this.place("globalThis", "value", this.file, undefined, 0); this.writing(0, () => this.emit(["obj", q], this.file)); }
    return this.ownGlobals;
  }
  /** What the program has put on the global object under the name, or nothing; and where there is code that nobody knows what that
   *  has put there, as it finds what the program does. (So does whoever reads the bare name of what the environment is said to have.) */
  private ofGlobal(e: ts.PropertyAccessExpression | ts.ElementAccessExpression): number {
    this.takeAll(e);
    const k = this.ownName(e)!, d = this.temp(e);
    if (this.checker.resolveName(k, this.file, ts.SymbolFlags.Value, false)?.declarations?.some((d) => ambient(d) || d.getSourceFile() !== this.file)) this.strange = true;
    this.emit(["get", d, this.globals(), k], e);
    if (this.strangers) { const theirs = this.temp(e); this.emit(["lib", theirs, []], e); this.emit(["copy", d, theirs], e); }
    return d;
  }
  private putGlobal(k: string, v: number, e: ts.Node): void {
    this.emit(["set", this.globals(), k, v], e);
    if (this.strangers) this.emit(["lib", this.temp(e), [v]], e);
  }
  /** Is the import one of a module of the program's: the one that it stands in, or one that is used as a value? */
  private ofTheProgram(i: ts.ImportDeclaration): boolean {
    const module = this.checker.getSymbolAtLocation(i.moduleSpecifier)?.declarations?.[0];
    return joinOf(this.file)?.spaces.has(i.getStart(this.file)) === true || module !== undefined && ts.isSourceFile(module) && !module.isDeclarationFile;
  }
  /** Something that code has made of which nobody knows anything. */
  private stranger(n: ts.Node): number { this.strange = true; const d = this.temp(n); this.emit(["outside", d], n); return d; }
  /** The object with all that a call was given, beyond the parameters too: one for every call, that is there from the beginning.
   *  An arrow function sees that of the function around it, and a member's name that is worked out that around the class. */
  private argumentsOf(e: ts.Identifier): number | undefined {
    let below: ts.Node = e, f: ts.Node | undefined = e.parent;
    for (; f && !(isFunction(f) && !ts.isArrowFunction(f) && f.name !== below); below = f, f = f.parent) if (ts.isPropertyDeclaration(f) && f.initializer === below || ts.isClassStaticBlockDeclaration(f) || ts.isModuleDeclaration(f)) return undefined;
    // (of the module itself there is none: the name is not declared, which throws, and to `typeof` it is undefined)
    if (!f) return this.undef(e);
    const id = this.fnOf.get(f);
    if (id === undefined) return undefined;
    const there = this.handed.get(id);
    this.argumentsAt.set(e, there?.by ?? e);
    if (there) return there.q;
    const d = this.place("arguments", "value", e, undefined, id), fn = this.fns[id]!;
    this.handed.set(id, { by: e, q: d });
    this.writing(id, () => {
      const x = this.temp(e);
      if (fn.rest === null) this.emit(["arr", fn.rest = this.temp(e)], e);
      this.emit(["obj", d], e);
      for (const q of fn.params) this.emit(["copy", x, q], e);
      this.emit(["elem", x, fn.rest!], e);
      this.emit(["defineIndex", d, this.prim("num", e), x], e);
      this.emit(["define", d, "length", this.prim("num", e)], e);
      this.emit(["define", d, ITERATOR, this.libraryValue("Array.prototype.values", e)!], e);
      // (who asks it for its `callee` is thrown an error, but in a script that may not be strict: there that is the function)
      const strict = this.isStrictScope((f as ts.FunctionLikeDeclaration).body!), refusing = (why: string): number => {
        const q = this.temp(e), code = this.libraryCode(MADE, 0, false, () => {});
        this.writing(code, () => this.emit(["norule", why], e));
        this.emit(["fn", q, code], e);
        return q;
      };
      let thrown = 0;
      if (strict) this.emit(["fn", thrown = this.temp(e), this.libraryCode(MADE, 0, false, () => {})], e); else thrown = refusing("the `callee` of `arguments` in a script that may not be strict");
      this.emit(["getter", d, "callee", thrown], e);
      this.emit(["setter", d, "callee", thrown, true], e);
      // (there a parameter becomes what is stored under its number too)
      if (!strict && this.sharesArguments(f as ts.FunctionLikeDeclaration)) {
        const why = "storing in `arguments`, and by that in a parameter, in a script that may not be strict";
        if (this.redefines) this.emit(["norule", why], e);
        this.emit(["accessorIndex", d, this.prim("num", e), refusing(why), false], e);
      }
    });
    return d;
  }
  /** Has a function that is not strict parameters which are one with what stands in its `arguments`, and may something be stored there: is it named
   *  for anything but its length or something that is read of it? */
  private sharesArguments(f: ts.FunctionLikeDeclaration): boolean {
    const its = f.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this"));
    if (!its.length || !its.every((p) => ts.isIdentifier(p.name) && !p.initializer && !p.dotDotDotToken)) return false;
    const leaves = (n: ts.Node): boolean => {
      if (isFunction(n) && !ts.isArrowFunction(n)) return ts.forEachChild(n, (c) => (c !== n.name ? undefined : leaves(c) || undefined)) ?? false;
      if (ts.isIdentifier(n) && n.text === "arguments") {
        let on: ts.Node = n;
        while (isAround(on.parent)) on = on.parent;
        const p = on.parent;
        return !((ts.isPropertyAccessExpression(p) && p.name.text === "length" || ts.isElementAccessExpression(p) && !(ts.isCallExpression(p.parent) && p.parent.expression === p)) && p.expression === on && !this.overwritten.has(p));
      }
      return ts.forEachChild(n, (c) => leaves(c) || undefined) ?? false;
    };
    return ts.forEachChild(f, (c) => leaves(c) || undefined) ?? false;
  }
  /** Why the name cannot be read or assigned as a variable, a function or a class of the program's. */
  private noVariable(e: ts.Identifier, s: ts.Symbol | undefined): string | undefined {
    return !s || !this.inProgram(s) ? "which the program does not declare" : this.unseen(e, s) ? "which a parameter's default value does not see"
      : this.namedOtherwise(e, s) ? "which is not the same variable in everything that makes JavaScript of TypeScript"
      : s.flags & (ts.SymbolFlags.Enum | ts.SymbolFlags.ValueModule) && this.assigned.get(key(s))?.length ? "an enum or a namespace that is assigned" : s.declarations?.some(exportedFrom) && this.assigned.get(key(s))?.length ? "a function or a class that a namespace exports and that is assigned" : s.flags & ts.SymbolFlags.EnumMember && this.assigned.get(key(s))?.length ? "an enum's member that is assigned as a variable" : undefined;
  }

  private shapeOf(keys: Iterable<string>): number {
    const sorted = [...new Set([...keys].filter((k) => k !== "__proto__" && !objectMembers.has(k)).map(spell))].sort();
    if (!sorted.length) return 0;
    const k = sorted.join("\u0000");
    let id = this.shapeIds.get(k);
    if (id === undefined) { id = this.shapes.length; this.shapes.push(sorted); this.shapeIds.set(k, id); }
    return id;
  }

  /** The names of what everything of the type has. (Where it may be undefined or a primitive that is nothing.) */
  private namesOf(t: ts.Type): string[] {
    if (t.flags & ts.TypeFlags.Instantiable) t = this.checker.getBaseConstraintOfType(t) ?? t;
    if (t.isUnion()) { const all = t.types.map((u) => new Set(this.namesOf(u))); return [...all[0]!].filter((k) => all.every((ks) => ks.has(k))); }
    if (!(t.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) || this.hidden.has(undefined)) return [];
    return this.checker.getPropertiesOfType(t).flatMap((p) => {
      const k = p.flags & ts.SymbolFlags.Optional || String(p.escapedName).startsWith("__#") ? undefined : this.lowerPropName(p);
      return k === undefined || !k.startsWith("\ue000") && k !== p.name || k === "__proto__" || objectMembers.has(k) || namesElement(k) || this.hidden.has(k) ? [] : [k];
    });
  }
  /** The types of what a caller hands over that has the name by its class, or uncounted: a copy of it has it not. (What they are is known in the end.) */
  private readonly byClass = new Map<string, number>();
  /** Does something of the type have the name so? What the library declares may be so, whatever it is. */
  private hasByClass(t: ts.Type, k: string): boolean {
    return this.checker.getPropertiesOfType(t).some((p) => this.lowerPropName(p) === k && !!p.declarations?.some((d) => this.ofLibrary(d)
      || (ts.isClassLike(d.parent) || ts.isParameter(d)) && (p.flags & (ts.SymbolFlags.Method | ts.SymbolFlags.Accessor) || uncounted.has(k))));
  }
  /** An object has these names from its beginning on, for what is spread into it has them, as its type says. That is read there, and where what is
   *  spread may not have one itself it is taken away again: `k in d` asks for that. An instance has its fields, but nothing that it finds in its
   *  class. (What a caller hands over has itself what its type says, but for that: the answer says that it takes that for granted.) */
  private keepsNames(d: number, of: number, names: readonly string[], n: ts.Node): void {
    if (!names.length) return;
    const test = (q: number, t: Test, truth: boolean, to = this.temp(n)): number => { this.emit(["assume", to, q, t, truth], n); return to; };
    const literal = test(of, ["made", "literal"], true), rest = test(of, ["made", "literal"], false);
    const typed = this.libraryMode ? test(rest, ["made", "typed"], true) : undefined, other = typed === undefined ? rest : test(rest, ["made", "typed"], false);
    for (const k of names) {
      const v = this.temp(n);
      this.emit(["get", v, literal, k], n);
      this.emit(["define", d, k, v], n);
      const lacks = test(literal, ["has", k], false);
      if (uncounted.has(k)) this.emit(["copy", lacks, other], n);
      else { test(other, ["has", k], false, lacks); test(other, ["born", k], false, lacks); }
      if (typed !== undefined) {
        let slot = this.byClass.get(k);
        if (slot === undefined) this.byClass.set(k, slot = this.types.push(["never"]) - 1);
        test(typed, ["isa", this.internTy(["obj", [[k, false, this.internTy(["any"], "any")]], null])], false, lacks);
        test(typed, ["isa", slot], true, lacks);
      }
      this.emit(["delete", where(this.out(n, true), d, lacks), k], n);
    }
  }
  /** The names of what stands there: those that its type tells of, and where that is a type parameter's or none those that it may well have, for so has
   *  what the program hands over for it. (Whoever asks reads each of them.) */
  private namesIn(e: ts.Node, seen = new Set<ts.Node>()): string[] {
    if (ts.isParameter(e)) {
      const at = (e.parent as ts.SignatureDeclaration).parameters.indexOf(e);
      if (e.dotDotDotToken || seen.has(e)) return [];
      seen.add(e);
      return [...new Set(this.callsWritten(e.parent).flatMap((c) => { const a = c.arguments[at]; return a && !c.arguments.slice(0, at + 1).some(ts.isSpreadElement) ? this.namesIn(a, seen) : []; }))];
    }
    const t = this.typeOf(e), told = this.namesOf(t), x = ts.isExpression(e) ? bare(e) : e;
    if (!(t.flags & (ts.TypeFlags.Instantiable | ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive | ts.TypeFlags.Intersection))) return told;
    if (ts.isObjectLiteralExpression(x)) return [...new Set([...told, ...x.properties.flatMap((p) => (ts.isSpreadAssignment(p) ? this.namesIn(p.expression, seen) : []))])];
    const d = ts.isIdentifier(x) ? this.checker.getSymbolAtLocation(x)?.valueDeclaration : undefined;
    const more = x !== e && !ts.isIdentifier(x) ? this.namesIn(x, seen) : d && ts.isParameter(d) ? this.namesIn(d, seen) : d && ts.isVariableDeclaration(d) && d.initializer && !seen.has(d) ? this.namesIn(d.initializer, seen.add(d)) : [];
    return more.length > MANY_NAMES ? told : [...new Set([...told, ...more])].filter((k) => !this.hidden.has(k));
  }
  private calledFrom: Map<ts.Node, ts.CallExpression[]> | undefined;
  /** The calls of the program that are written as calls of that function. */
  private callsWritten(f: ts.Node): readonly ts.CallExpression[] {
    if (!this.calledFrom) {
      const all = this.calledFrom = new Map<ts.Node, ts.CallExpression[]>(), walk = (n: ts.Node): void => {
        const d = ts.isCallExpression(n) ? this.checker.getResolvedSignature(n)?.declaration : undefined;
        if (d) push(all, d, n as ts.CallExpression);
        ts.forEachChild(n, walk);
      };
      walk(this.file);
    }
    return this.calledFrom.get(f) ?? [];
  }

  private object(e: ts.ObjectLiteralExpression): number {
    const d = this.temp(e);
    this.makers.set(e, "obj");
    // (a getter has the name from the beginning on as well. What only a setter has reads as undefined)
    // (a name that has only a setter there gives undefined: the rule for accessors says so)
    const born = new Set<string>();
    // (whatever is spread before such a name: what that has there is read, and is gone before anybody sees the object)
    const hidden = new Map<ts.SpreadAssignment, string[]>();
    e.properties.forEach((p, i) => {
      if (ts.isSpreadAssignment(p)) return;
      const k = this.nameOf(p.name);
      if (k === undefined || ts.isPrivateIdentifier(p.name)) return;
      if (ts.isPropertyAssignment(p) && isPrototype(p.name)) return;
      born.add(k);
      for (const q of e.properties.slice(0, i)) if (ts.isSpreadAssignment(q)) push(hidden, q, k);
    });
    // (and what is spread into it has the names that its type says, or says at its place that it has not)
    const given: [k: string, from: ts.Expression][] = [], giving = (from: ts.Expression, set = false): void => {
      // (what may well be there, and is not, leaves what has been under that name before)
      const told = new Set(this.namesOf(this.typeOf(from))), kept = new Set(given.map(([k]) => k));
      for (const k of this.namesIn(from)) if (!born.has(k) && !(set && this.settable.has(k)) && (told.has(k) || !kept.has(k))) given.push([k, from]);
    };
    e.properties.forEach((p) => { if (ts.isSpreadAssignment(p)) giving(p.expression); });
    let whole: ts.Expression = e;
    while (isAround(whole.parent)) whole = whole.parent;
    const call = whole.parent, into = ts.isCallExpression(call) && call.arguments[0] === whole && !call.arguments.some(ts.isSpreadElement) && this.libraryPath(call.expression) === "Object.assign";
    // (`Object.assign` gives a value to the setter that it finds above the object, and the object has no such name then)
    if (into) for (const from of call.arguments.slice(1)) giving(from, true);
    const last = new Map(given), sources = new Map<ts.Expression, string[]>();
    for (const [k, from] of last) { born.add(k); push(sources, from, k); }
    if (into) this.assigning.set(call as ts.CallExpression, [...sources].filter(([from]) => from.parent === call).map(([from, ks]) => ({ to: d, from, ks })));
    const sh = this.shapeOf(born);
    this.emit(["obj", d, sh], e);
    for (const p of e.properties) {
      this.take(p);
      if (ts.isSpreadAssignment(p)) {
        const of = this.receiver(p.expression, "{ ... }"), but = hidden.get(p) ?? [];
        copying(this.out(p, true), of);
        for (const k of but) this.emit(["get", this.temp(p), of, k], p);
        this.emit(["assign", d, of, but], p);
        this.keepsNames(d, of, sources.get(p.expression) ?? [], p);
        continue;
      }
      const key = this.key(p.name);
      if (key === undefined && ts.isComputedPropertyName(p.name)) {
        this.take(p.name);
        const i = this.expr(p.name.expression);
        if (ts.isPropertyAssignment(p)) this.emit(["defineIndex", d, i, this.expr(p.initializer)], p); else this.member(p as ts.MethodDeclaration, d, i, this.functionOf(p as ts.MethodDeclaration, undefined, d));
        continue;
      }
      if (key === undefined || ts.isPrivateIdentifier(p.name)) { this.refuse(p, "a private name in an object literal"); continue; }
      // (written so it is no property: the object inherits from what stands there, if that is one or null)
      if (ts.isPropertyAssignment(p) && isPrototype(p.name)) below(this.out(p, true), d, this.expr(p.initializer));
      else if (ts.isPropertyAssignment(p)) this.emit(["define", d, key, this.expr(p.initializer)], p);
      else if (ts.isShorthandPropertyAssignment(p)) {
        const q = this.identifier(p.name);
        this.emit(["define", d, key, q], p);
      } else this.itsOwn(p, d, key, this.functionOf(p, undefined, d), e.properties);
    }
    return d;
  }
  /** The object gets the method or the accessor `p` of its own, one of those that are written there (`all`). */
  private itsOwn(p: ts.MethodDeclaration | ts.AccessorDeclaration, o: number, k: string, f: number, all: readonly (ts.ObjectLiteralElementLike | ts.ClassElement)[]): void {
    this.emit(ts.isMethodDeclaration(p) ? ["define", o, k, f] : ts.isGetAccessor(p) ? ["getter", o, k, f] : this.besideGetter(p, k, all) ? ["setter", o, k, f, true] : ["setter", o, k, f], p);
  }
  /** Does a getter come with the setter? Not where something between the two may be given the name: a value that takes the place of the getter
   *  leaves the setter without one. */
  private besideGetter(p: ts.SetAccessorDeclaration, k: string, all: readonly (ts.ObjectLiteralElementLike | ts.ClassElement)[]): boolean {
    const others = all.filter((q) => modified(q, K.StaticKeyword) === modified(p, K.StaticKeyword)), at = others.indexOf(p);
    // (one whose name is not known here may be of that name, too)
    const next = (those: readonly (ts.ObjectLiteralElementLike | ts.ClassElement)[]) => those.find((q) => [k, undefined].includes(q.name && this.nameOf(q.name)));
    return [others.slice(0, at).reverse(), others.slice(at + 1)].some((those) => { const q = next(those); return q?.name !== undefined && ts.isGetAccessor(q) && this.nameOf(q.name) === k; });
  }
  /** What `accessor x` keeps its value under: a private name that nobody can write. */
  private behindAccessor(m: ts.AutoAccessorPropertyDeclaration): string { return `\ue001${this.classOf.get(m.parent)!}#${this.nameOf(m.name) ?? m.pos} accessor storage`; }
  /** The two functions of `accessor x`, which the language says and nobody wrote. (Those of a class itself, `of`, ask that by its name in TypeScript's
   *  translation, whatever they are called for.) */
  private pairOf(m: ts.AutoAccessorPropertyDeclaration, cls: number, of: number | undefined, behind: string): readonly [get: number, set: number] {
    const goal = this.goalOf(this.typeOf(m)), name = `${this.classes[cls]!.name}.${m.name.getText(this.file)}`;
    const own = (write: (fn: Fn) => void, params: (f: number) => number[], gives: number | undefined): number => {
      const f = this.fns.length, fn: Fn = { name, self: this.place("this", "this", m, of !== undefined ? undefined : this.classGoal(cls), f), params: params(f), rest: null, ret: this.place("result", "result", m, gives, f), code: [], makes: "nothing" };
      this.fns.push(fn);
      this.at.push([]);
      this.writing(f, () => { write(fn); });
      return f;
    };
    const pair = [own((fn) => { this.emit(["get", fn.ret, of ?? fn.self, behind], m); }, () => [], goal),
      own((fn) => { this.emit(["set", of ?? fn.self, behind, fn.params[0]!], m); this.emit(["undef", fn.ret], m); }, (f) => [this.place(m.name.getText(this.file), "parameter", m, goal, f)], undefined)] as const;
    this.pairs.set(m, pair);
    return pair;
  }
  /** The place of the function that a method or an accessor is, of an object (`home`) or of a class, there (`fixed`) of that
   *  itself and not of its instances. */
  private functionOf(p: ts.MethodDeclaration | ts.AccessorDeclaration, cls?: number, home?: number, fixed = true): number {
    const t = this.temp(p);
    this.emit(["fn", t, this.lowerFunction(p, cls, fixed, home)], p);
    return t;
  }
  /** The function at `f` becomes a method or an accessor of the object, under the name that has been worked out at `i`. */
  private member(m: ts.MethodDeclaration | ts.AccessorDeclaration, o: number, i: number, f: number): void {
    this.emit(ts.isMethodDeclaration(m) ? ["defineIndex", o, i, f] : ["accessorIndex", o, i, f, ts.isGetAccessor(m)], m);
  }
  /** The name a property is declared under, where it is written out. */
  private key(n: ts.PropertyName): string | undefined {
    const k = this.nameOf(n);
    if (k !== undefined) this.takeAll(n);
    return k;
  }
  private nameOf(n: ts.PropertyName | ts.StringLiteralLike): string | undefined {
    if (ts.isPrivateIdentifier(n)) return this.privateName(n);
    return ts.isNumericLiteral(n) ? String(Number(n.text)) : ts.isComputedPropertyName(n) ? this.named(n.expression) ?? (ts.isPropertyAssignment(n.parent) ? this.ofEnum(n.expression) : undefined) : ts.isBigIntLiteral(n) ? bigOf(n) : n.text;
  }
  /** The name that a member of an enum spells: `{ [Color.red]: x }`. (Which enums are more than what is written of them is known once the program has been
   *  looked through.) */
  private ofEnum(e: ts.Expression): string | undefined {
    if (!this.looked || !ts.isPropertyAccessExpression(e) || ts.isOptionalChain(e) || !ts.isIdentifier(e.expression)) return undefined;
    const s = this.symbol(e.expression), v = s && s.flags & ts.SymbolFlags.Enum ? this.enumValues(s)?.get(e.name.text) : undefined;
    return v === undefined || this.namedOtherwise(e.expression, s!) ? undefined : String(v);
  }
  /** `#x`: a name that only one class has, the nearest around it that declares one, whatever the type of the object. (What a
   *  class extends stands outside of it.) */
  private privateName(n: ts.PrivateIdentifier): string | undefined {
    for (let from: ts.Node = n, c = n.parent as ts.Node | undefined; c; from = c, c = c.parent) {
      if (!ts.isClassLike(c) || ts.isHeritageClause(from) || !c.members.some((m) => m.name && ts.isPrivateIdentifier(m.name) && m.name.text === n.text)) continue;
      return `\ue001${this.classOf.get(c)!}${n.text}`;
    }
    return undefined;
  }
  /** The name of the property that an index writes out. */
  private named(e: ts.Expression): string | undefined {
    if (ts.isStringLiteralLike(e)) return e.text;
    return ts.isPropertyAccessExpression(e) && this.libraryName(e.expression) === "Symbol" ? SYMBOLS.get(e.name.text) : undefined;
  }

  /** The object of a member access, at a place that its declared class is asked of. (`this` has been asked where the
   *  function begins; again only where its type has become another since, behind a type guard.) */
  private receiver(e: ts.Expression, member: string): number {
    if (e.kind === K.SuperKeyword) return this.refuse(e, "what is stored in super's property");
    // (behind `?.` nothing is read where there is nothing, whether the type tells of that or not: `xs[i]?.k`. And what follows in the chain
    //  is undefined then)
    const at = this.chainOf(e), none = !at ? [] : at.questionDotToken ? [this.checker.getUndefinedType(), this.checker.getNullType()] : [this.checker.getUndefinedType()];
    return this.relied(e, this.expr(e), [this.butFound(e), ...none], member);
  }
  /** Its type, but for the `Record<"k", unknown>` that TypeScript adds where an `in` has found the name: that has been asked of the value itself, and says
   *  nothing of what stands there. */
  private butFound(e: ts.Expression): ts.Type {
    const t = this.typeOf(e), s = t.isIntersection() ? this.checker.getSymbolAtLocation(e) : undefined, found = (u: ts.Type): boolean => u.aliasSymbol?.name === "Record" && u.aliasSymbol.declarations?.every((d) => this.ofLibrary(d)) === true &&
      (u.aliasTypeArguments![0]!.flags & ts.TypeFlags.StringLiteral) !== 0 && (u.aliasTypeArguments![1]!.flags & ts.TypeFlags.Unknown) !== 0;
    if (!s || !t.isIntersection() || !t.types.some(found)) return t;
    const by = this.checker.getTypeOfSymbol(s), rest = t.types.filter((u) => !found(u));
    return rest.length === 1 && !(by.isUnionOrIntersection() ? by.types : [by]).some((u) => found(u) || u.isIntersection()) ? rest[0]! : t;
  }
  /** What reads it in an optional chain. */
  private chainOf(e: ts.Expression): ts.PropertyAccessChain | ts.ElementAccessChain | ts.CallChain | undefined {
    const p = e.parent;
    return (ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p) || ts.isCallExpression(p)) && p.expression === e && ts.isOptionalChain(p) ? p : undefined;
  }
  /** The value at `o`, whose property is read because of its type, which is one of these. */
  private relied(e: ts.Node, o: number, types: readonly ts.Type[], member: string): number {
    const goal = this.goalOf(...types);
    if (goal === undefined || (e.kind === K.ThisKeyword && this.places[this.self]!.goal === goal)) return o;
    const d = this.place(member, "receiver", e, goal);
    this.emit(["copy", d, o], e);
    return d;
  }
  /** What iterating over the expression gives. (That is a call of its `[Symbol.iterator]()`, and of the `next()` of what that
   *  gives.) */
  private each(e: ts.Expression, at: ts.Node): number { return this.iterated(this.receiver(e, "[Symbol.iterator]()"), [this.typeOf(e)], e, at); }
  /** What `for await` over the expression gives, and an async generator's `yield*`, and what the latter comes out as. */
  private eachAwaited(e: ts.Expression, at: ts.Node, through?: { sent: number }): { each: number; last: number } {
    const types = [this.typeOf(e)], asked = ({ iterators, results }: { iterators: ts.Type[]; results: ts.Type[] }): Asked => (q, what) => (what === "iterator" ? this.relied(e, q, iterators, ".next()") : this.relied(e, q, results, ".value"));
    return awaitedEach(this.out(at), this.receiver(e, "[Symbol.asyncIterator]()"), { async: asked(this.iteration(types, true)), sync: asked(this.iteration(types)) }, through);
  }
  private iterated(o: number, types: readonly ts.Type[], e: ts.Node, at: ts.Node, by = iterate): number {
    const { iterators, results } = this.iteration(types);
    return by(this.out(at), o, (q, what) => (what === "iterator" ? this.relied(e, q, iterators, ".next()") : this.relied(e, q, results, ".value")));
  }
  /** `E.A` or `E["A"]`: the enum itself, not another object that has its type, and the member by the name that is written. */
  private enumMember(e: ts.PropertyAccessExpression | ts.ElementAccessExpression): number | undefined {
    const of = ts.isIdentifier(e.expression) ? this.symbol(e.expression) : undefined;
    const k = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression.text : undefined;
    const v = of && of.flags & ts.SymbolFlags.Enum && k !== undefined ? this.enumValues(of)?.get(k) : undefined;
    if (v === undefined) return undefined;
    if (this.namedOtherwise(e.expression as ts.Identifier, of!)) { this.takeAll(e); return this.refuse(e.expression, `${(e.expression as ts.Identifier).text}, which is not the same variable in everything that makes JavaScript of TypeScript`); }
    this.takeAll(e);
    const d = this.constant(typeof v === "number" ? "num" : "str", String(v), e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);      // (before its statement has run the enum is undefined)
    return d;
  }
  /** What the members of an enum read as, where that is sure; undefined where it is not. An enum is an object that its
   *  statement fills in: a second declaration adds its members later, and another name for it can write to it. */
  private enumValues(s: ts.Symbol): Map<string, string | number> | undefined {
    if (!this.enums.has(key(s))) {
      const d = s.declarations?.length === 1 ? s.declarations[0]! : undefined;
      this.enums.set(key(s), d && ts.isEnumDeclaration(d) && d.getSourceFile() === this.file && !ambient(d) && !this.enumsAsValues.has(key(s)) ? this.enumMembers(d) : undefined);
    }
    return this.enums.get(key(s));
  }
  /** The members of an enum's declaration and their values, where all of them are written out; undefined where one is not.
   *  A number's member is stored under the number too: that can be another member's name, and it turns the value into a
   *  text. A name from outside the enum, what comes to NaN or Infinity, and a power are not the same in everything that
   *  makes JavaScript of TypeScript. */
  private enumMembers(d: ts.EnumDeclaration): Map<string, string | number> | undefined {
    const out = new Map<string, string | number>(), isIt = (s: ts.Symbol | undefined): boolean => s !== undefined && key(s) === d;
    const number = (e: ts.Expression): boolean => ts.isNumericLiteral(e) || (ts.isParenthesizedExpression(e) && number(e.expression)) ||
      (ts.isPrefixUnaryExpression(e) && number(e.operand)) ||
      (ts.isBinaryExpression(e) && e.operatorToken.kind !== K.AsteriskAsteriskToken && number(e.left) && number(e.right)) ||
      (ts.isIdentifier(e) && typeof out.get(e.text) === "number") ||                                // (inside the enum that is its member)
      (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && typeof (isIt(this.symbol(e.expression)) ? out : before(this.symbol(e.expression)))?.get(e.name.text) === "number");
    // (another enum, whose statement has run by then)
    const before = (s: ts.Symbol | undefined): Map<string, string | number> | undefined => { const o = s && s.flags & ts.SymbolFlags.Enum ? key(s) : undefined; return o && o.parent === this.file && d.parent === this.file && o.pos < d.pos ? this.enumValues(s!) : undefined; };
    for (const m of d.members) {
      const k = ts.isIdentifier(m.name) || ts.isStringLiteralLike(m.name) ? m.name.text : "__proto__", v = this.checker.getConstantValue(m), by = m.initializer;
      if (k === "__proto__" || String(Number(k)) === k || v === undefined || !(typeof v === "string" ? by && ts.isStringLiteralLike(by) : Number.isFinite(v) && (!by || number(by)))) return undefined;
      out.set(k, v);
    }
    return out;
  }
  /** The object that a declaration fills in: what the name stands for already, by a declaration before this one, or a new one.
   *  (Before the first of them has run there is none. Of a class or a function beside it the name is that, and nothing before.) */
  private filled(n: ts.EnumDeclaration | ts.ModuleDeclaration, s: ts.Symbol): number {
    const q = this.variable(s), o = this.temp(n), space = exportedFrom(n), more = s.declarations!.length > 1 || space !== undefined;
    const there = s.declarations!.some((d) => d.parent === n.parent && !ambient(d) && (ts.isClassDeclaration(d) || ts.isFunctionDeclaration(d) && d.body !== undefined));
    if (!there) this.emit(["undef", q], n);
    if (space) { const was = this.temp(n); this.emit(["get", was, this.objectOf(space), s.name], n); this.emit(["assume", q, was, ["typeof", "undefined"], false], n); }
    if (!there || space) { this.emit(["obj", o], n); this.emit(["copy", q, o], n); }
    if (more) for (const t of ["object", "function"]) this.emit(["assume", o, q, ["typeof", t], true], n);
    if (space) this.emit(["set", this.objectOf(space), s.name, o], n);
    return o;
  }
  /** A namespace is an object too, which its statement fills in as a function's body would run, once. (Node's own translation makes a
   *  `var` of one that stands in a block, and takes what has the namespace's name in it for the namespace here and there.) */
  private space(n: ts.ModuleDeclaration): void {
    const named = (x: ts.Node): boolean => { const own = (x as ts.NamedDeclaration).name; return own !== undefined && ts.isIdentifier(own) && own.text === n.name.text && !ts.isPropertyAccessExpression(x) && !ts.isClassElement(x) && !ts.isObjectLiteralElement(x) && !ts.isTypeElement(x) && !ts.isEnumMember(x) || (ts.forEachChild(x, (c) => named(c) || undefined) ?? false); };
    if (!leavesSpace(n)) { this.takeAll(n); return; }
    if (!n.body || ts.isIdentifier(n.body) || !(ts.isSourceFile(n.parent) || ts.isModuleBlock(n.parent) || ts.isModuleDeclaration(n.parent)) || named(n.body)) { this.refuse(n, "a namespace in a block, or with something in it that has its name"); return; }
    this.takeModifiers(n);
    this.take(n.name, n.body);
    this.makers.set(n, "obj");
    this.filled(n, this.checker.getSymbolAtLocation(n.name)!);
    this.within++;
    if (ts.isModuleBlock(n.body)) this.block(n.body.statements); else this.space(n.body);
    this.within--;
  }
  /** What a namespace exports becomes its object's property where its statement has run. */
  private exported(s: ts.ClassDeclaration | ts.FunctionDeclaration, d: number): void {
    const space = exportedFrom(s);
    if (!space) return;
    if (s.name && !modified(s, K.DefaultKeyword)) this.emit(["set", this.objectOf(space), s.name.text, d], s); else this.refuse(s, "a default export of a namespace");
  }
  /** Writes what the statement of an enum does: `E[E["A"] = 1] = "A"`, and for a text `E["A"] = "a"`. Which of the two it is for what
   *  is worked out as the program runs both are said. */
  private enumObject(d: ts.EnumDeclaration, s: ts.Symbol): void {
    this.takeModifiers(d);
    this.take(d.name);
    this.makers.set(d, "obj");
    const names = this.writtenOut(d, s), o = names ? this.temp(d) : this.filled(d, s);
    if (names) {
      if (!this.runsFirst(d, s)) this.emit(["undef", this.variable(s)], d);
      this.emit(["obj", o, this.shapeOf(names)], d);
    }
    for (const m of d.members) {
      const k = ts.isIdentifier(m.name) || ts.isStringLiteralLike(m.name) ? m.name.text : "__proto__", v = this.checker.getConstantValue(m), by = m.initializer;
      this.take(m);
      this.takeAll(m.name);
      if (k === "__proto__" || String(Number(k)) === k || !(by ? this.computes(by, m, v) : typeof v === "number")) { this.refuse(m, "an enum's member that is not the same in everything that makes JavaScript of TypeScript"); continue; }
      const name = this.constant("str", k, m);
      let q: number;
      if (v === undefined) q = this.expr(by!); else { q = this.constant(typeof v === "number" ? "num" : "str", String(v), m); if (by) this.takeAll(by); }
      const sets = names ? "define" : "set";
      this.emit([sets, o, k, q], m);
      if (typeof v === "number") this.emit([sets, o, String(v), name], m); else if (v === undefined) this.emit(["setIndex", o, q, name], m);
    }
    if (names) this.emit(["copy", this.variable(s), o], d);
  }
  /** The names that the object of an enum has when anyone gets to see it, where one statement gives it all and works out nothing. (An accessor that every
   *  object has under such a name would get what is stored there.) */
  private writtenOut(d: ts.EnumDeclaration, s: ts.Symbol): string[] | undefined {
    if (s.declarations!.length > 1 || exportedFrom(d)) return undefined;
    const names: string[] = [];
    for (const m of d.members) {
      const v = this.checker.getConstantValue(m);
      if (v === undefined || !(ts.isIdentifier(m.name) || ts.isStringLiteralLike(m.name))) return undefined;
      names.push(m.name.text, ...(typeof v === "number" ? [String(v)] : []));
    }
    return names.some((k) => this.accessors.has(k) || this.everywhere.has(k)) || this.looseAccessors.size ? undefined : names;
  }
  /** Does nothing get undefined for the enum before its statement has run? (It becomes a `var` at the top of the program, and a `let` everywhere else,
   *  which throws.) */
  private runsFirst(d: ts.EnumDeclaration, s: ts.Symbol): boolean {
    if (d.parent !== this.file) return true;
    const all = this.file.statements, at = all.indexOf(d);
    return !this.openTo().length && all.slice(0, at).every((t) => inert(t, (n) => this.symbol(n) !== s));
  }
  /** Does everything that makes JavaScript of TypeScript make the same of the member's value, `v` where TypeScript knows it? It stands in
   *  a function of its own, a power's last digit depends on who works it out, without types nobody knows what is a text, and a member
   *  that is named there may be named by its own value again: a copy of what that is made of, or, of one further down, a
   *  name that nothing declares. */
  private computes(by: ts.Expression, m: ts.EnumMember, v: string | number | undefined): boolean {
    const member = (e: ts.Node): ts.EnumMember | undefined => {
      const n = ts.isIdentifier(e) ? e : ts.isPropertyAccessExpression(e) ? e.name : ts.isElementAccessExpression(e) && ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression : undefined;
      const s = n && this.checker.getSymbolAtLocation(n), d = s && s.flags & ts.SymbolFlags.EnumMember ? key(s) : undefined;
      return d as ts.EnumMember | undefined;
    };
    // (made of literals, and of members that are)
    const plain = (e: ts.Expression): boolean => { e = bare(e); const of = member(e);
      return of ? of.initializer === undefined || plain(of.initializer) : ts.isNumericLiteral(e) || ts.isStringLiteralLike(e) || ts.isPrefixUnaryExpression(e) && e.operator !== K.PlusPlusToken && e.operator !== K.MinusMinusToken && plain(e.operand) || ts.isBinaryExpression(e) && !stores(e.operatorToken.kind) && plain(e.left) && plain(e.right) ||
        ts.isPropertyAccessExpression(e) && e.name.text === "length" && ts.isStringLiteralLike(bare(e.expression)); };
    const same = (e: ts.Node, inner = false): boolean => {
      if (!inner && [K.ThisKeyword, K.SuperKeyword, K.AwaitExpression, K.YieldExpression].includes(e.kind) || !inner && ts.isIdentifier(e) && e.text === "arguments") return false;
      if (ts.isBinaryExpression(e) && e.operatorToken.kind === K.AsteriskAsteriskToken && v !== undefined && !Number.isSafeInteger(v)) return false;
      const of = member(e), s = ts.isIdentifier(e) ? this.symbol(e) : undefined;
      if (of) {
        const its = this.checker.getSymbolAtLocation(of.parent.name)!, own = its === this.checker.getSymbolAtLocation(m.parent.name);
        return of.getSourceFile() === this.file && of.end <= m.pos && (of.initializer === undefined || plain(of.initializer)) && (own || v === undefined || this.enumValues(its) !== undefined);
      }
      if (typeof v === "string" && s) return false;
      const within = inner || isFunction(e) && !ts.isArrowFunction(e);
      return !ts.forEachChild(e, (c) => !ts.isTypeNode(c) && !same(c, within));
    };
    const text = (e: ts.Expression): boolean => { e = bare(e); return ts.isTemplateExpression(e) || ts.isStringLiteralLike(e) || ts.isBinaryExpression(e) && e.operatorToken.kind === K.PlusToken && (text(e.left) || text(e.right)); };
    return same(by) && (v === undefined ? !text(by) : typeof v === "string" || Number.isFinite(v));
  }
  /** A constant for the prototype itself: a known method that is taken from it is that method, for nothing can be stored there. Where
   *  every use takes one nobody gets hold of the prototype. */
  private methodsOnly(d: ts.VariableDeclaration, e: ts.PropertyAccessExpression): void {
    const lib = this.libraryPath(e), id = d.name;
    if ((lib !== "Array.prototype" && lib !== "Object.prototype") || !ts.isIdentifier(id) ||
        !ts.isVariableDeclarationList(d.parent) || !(d.parent.flags & ts.NodeFlags.Const) || ambient(d)) return;
    const s = this.symbol(id);
    if (s?.declarations?.length !== 1) return;
    const uses = new Map<ts.PropertyAccessExpression, string>();
    const escapes = (n: ts.Node): boolean => {
      if (!ts.isIdentifier(n)) { let some = false; ts.forEachChild(n, (c) => { some = escapes(c) || some; }); return some; }
      if (n === id || n.text !== id.text) return false;
      const p = n.parent;
      if (ts.isExportSpecifier(p)) return true;
      if (this.symbol(n) !== s) return false;
      if (!ts.isPropertyAccessExpression(p) || p.expression !== n) return true;
      const path = `${lib}.${p.name.text}`, at = p.parent;
      if (!borrowed.has(path)) return true;
      uses.set(p, path);
      return !(ts.isTypeOfExpression(at) || (ts.isPropertyAccessExpression(at) && at.expression === p) ||
        (ts.isVariableDeclaration(at) && at.initializer === p && ts.isIdentifier(at.name)) ||
        (ts.isCallExpression(at) && at.arguments[0] === p && this.libraryPath(at.expression) === "Reflect.apply"));
    };
    if (!escapes(this.file) && uses.size) this.prototypeMethods.set(e, lib);
    for (const [use, path] of uses) this.prototypeMethods.set(use, path);
  }
  private property(e: ts.PropertyAccessExpression): number {
    if (this.isOwnGlobal(e)) return this.ofGlobal(e);
    const c = this.enumMember(e);
    if (c !== undefined) return c;
    const lib = this.libraryPath(e), of = this.libraryPath(e.expression);
    const method = this.prototypeMethods.get(e) ?? methodOfLiteral(e);
    if (method && borrowed.has(method)) {
      this.receiver(e.expression, `.${e.name.text}`);
      this.take(e.name, e.questionDotToken);
      return this.alsoPut(this.libraryValue(method, e)!, undefined, e, true);
    }
    if (method) {
      this.takeAll(e);
      return this.libraryOwn(e);
    }
    // (what one of the library's classes has itself it has as any class does, and so has its prototype)
    if (this.isPartOf(of, lib)) {
      this.takeAll(e);
      return this.libraryPart(lib, e);
    }
    // (where the module is)
    if (ts.isMetaProperty(e.expression) && e.expression.keywordToken === K.ImportKeyword && !this.metaGoes && isWhere(e)) { this.takeAll(e); return this.prim("str", e); }
    const k = this.nameOf(e.name);
    if (k === undefined) return this.refuse(e, "a private name that no class here has");
    this.take(e.name, e.questionDotToken);
    if (e.expression.kind === K.SuperKeyword) return this.superMember(e, k);
    const o = this.receiver(e.expression, `.${e.name.text}`);
    this.parts.set(e, { object: o });
    const d = this.temp(e), known = this.narrowed(e), taken = this.takenFrom(e.expression, k);
    if (k === "__proto__") this.inherited(d, o, e);
    else if (known) this.emitNarrowed(known, d, o, k, e, (to, of) => ["get", to, this.methodsOf(of, k, to, e), k]); else if (taken) this.emit(["copy", d, this.libraryValue(taken, e)!], e); else this.emit(["get", d, this.methodsOf(o, k, d, e), k], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return this.alsoPut(d, k, e);
  }
  /** Is it one of the things that the library has under its own names, and not as one of its classes has them? */
  private isPartOf(of: string | undefined, lib: string | undefined): lib is string {
    return lib !== undefined && (!this.isValue(of) || libraryCalls.has(lib) || nodeCalls.has(lib)) && !isKnownClass(of) && !isTheirs(of) || this.isValue(lib);
  }
  private libraryPart(lib: string, e: ts.Node): number {
    const v = this.libraryValue(lib, e);
    return v === undefined ? this.asItIs(lib, e) : this.alsoPut(v, undefined, e, true);
  }
  /** `const { log, table: t } = console`: where each name takes one of these things it is what `console.log` is, and nobody gets hold of what it
   *  is taken from. */
  private takenApart(d: ts.VariableDeclaration): string | undefined {
    const of = ts.isObjectBindingPattern(d.name) && d.initializer ? this.libraryPath(d.initializer) : undefined;
    return of !== undefined && (d.name as ts.ObjectBindingPattern).elements.every((e) => {
      const n = e.propertyName ?? e.name, k = ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : undefined;
      return !e.dotDotDotToken && k !== undefined && !this.everywhere.has(k) && mayBeTaken(`${of}.${k}`) && this.isPartOf(of, `${of}.${k}`);
    }) ? of : undefined;
  }
  /** `o.__proto__`: what the object inherits from, since no program gives it a property of that name (see `maySpell`). It is all
   *  objects' prototype that has the accessor: what has been given another may not inherit from that, and then has nothing there. */
  private inherited(d: number, o: number, e: ts.Node): void {
    prototypeOf(this.out(e), d, o);
    if (this.relinks) this.emit(["undef", d], e);
  }
  /** One of the library's own things. */
  private libraryOwn(n: ts.Node): number { this.owns = true; const d = this.temp(n); theirOwn(this.out(n), d); return d; }
  /** The prototype of the class: the home of its methods. */
  private homeOf(c: number, e: ts.Node): number { const h = this.temp(e); for (const d of this.copiesOf(c)) this.emit(["home", h, d], e); return h; }
  /** What `super` finds in: what the home of the method inherits from. Where that is no class with one above it this is the
   *  prototype of all objects (`theirs`), or what the program has put there. */
  private overHome({ parent, home: [of, home] }: NonNullable<Lowering["above"]>, e: ts.Node): { up: number; theirs: number | undefined } {
    const all = this.temp(e);
    let h = home;
    if (of === "class") h = this.homeOf(home, e);
    this.emit(["protoOf", all, h], e);
    if (parent !== null) return { up: all, theirs: undefined };
    const theirs = this.temp(e), up = this.temp(e);
    this.emit(["assume", theirs, all, ["made", "outside"], true], e);
    this.emit(["assume", up, all, ["made", "outside"], false], e);
    if (of === "class" && this.belowUnread.has(home)) {
      // (an object that has it under any name: `super` finds nothing in what is from outside)
      const has = this.temp(e);
      this.emit(["obj", has], e);
      this.hasAnything(has, home, e);
      this.emit(["copy", up, has], e);
    }
    return { up, theirs };
  }
  /** What `super` finds in, one thing after the other: the prototypes above the method's home, or the classes above the class;
   *  but for what the library has at the top. */
  private allOver({ value, fixed, home: [of, home] }: NonNullable<Lowering["above"]>, e: ts.Node): number {
    const all = this.temp(e), up = this.temp(e);
    if (!fixed) this.emit(["protoOf", all, of === "class" ? this.homeOf(home, e) : home], e);
    else if (value !== null) this.emit(["copy", all, value], e);
    this.emit(["assume", up, all, ["made", "outside"], false], e);
    this.emit(["protoOf", all, up], e);
    return up;
  }
  /** `super.k = v`: a setter that `super` finds runs for `this`. Where it finds none `this` gets a property of its own, and an
   *  accessor of its class is not asked. */
  private superStore(k: string | number, v: number, e: ts.Expression): void {
    const above = this.above;
    if (above === undefined) { this.refuse(e, "what is stored in super's property"); return; }
    if (k === "__proto__") { this.put(this.self, k, v, e); return; }      // (which all objects have from the same prototype)
    // (what is no object cannot be given one, which throws)
    const some = this.temp(e), o = this.temp(e);
    for (const t of ["object", "function"]) this.emit(["assume", some, this.self, ["typeof", t], true], e);
    for (const truth of [true, false]) this.emit(["assume", o, some, ["has", "toString"], truth], e);
    this.emit(typeof k === "string" ? ["define", o, k, v] : ["defineIndex", o, k, v], e);
    this.overs(this.temp(e), above, k, false, [v], e);
    // (and what all objects have found in the library's own prototypes)
    for (const c of typeof k === "string" ? [k] : this.everywhere) if (this.everywhere.has(c)) this.emit(["call", this.temp(e), this.commonAt(c).setter, this.self, [v]], e);
  }
  /** Runs the getters, or the setters, that `super` finds under the name, or under any where it is worked out. */
  private overs(d: number, above: NonNullable<Lowering["above"]>, k: string | number, get: boolean, args: number[], e: ts.Node): void {
    if (typeof k === "string" ? !this.accessors.has(k) : !this.accessors.size) return;
    const f = this.temp(e);
    this.emit(["accessor", f, this.allOver(above, e), typeof k === "string" ? k : null, get], e);
    this.emit(["call", d, f, this.self, args], e);
  }
  /** `super.k`: what is found there, for `this`; or in what is static what the class above has. `called`: without what all
   *  objects have, where the name is worked out. */
  private superMember(e: ts.PropertyAccessExpression | ts.ElementAccessExpression, k: string | undefined, called = false): number {
    const above = this.above, d = this.temp(e);
    this.take(e.expression);
    // (whatever is above, what the program has put on the library's own prototypes is further up)
    if (k !== undefined && this.everywhere.has(k)) this.emit(["getSuper", d, this.self, this.nullVal(e), k], e);
    if (k === undefined) {
      const i = this.index((e as ts.ElementAccessExpression).argumentExpression);
      if (above === undefined || (above.fixed && above.value === null)) return this.refuse(e, "super's property by a computed name");
      for (const c of this.everywhere) this.emit(["getSuper", d, this.self, this.nullVal(e), c], e);
      this.overs(d, above, i, true, [], e);
      // (a getter there runs for the thing above as well, which is more than is true)
      if (above.fixed) this.emit(["index", d, above.value!, i], e);
      else { const { up, theirs } = this.overHome(above, e); for (const o of called ? [up] : [up, theirs]) if (o !== undefined) this.emit(["index", d, o, i], e); }
      return this.alsoPut(d, undefined, e);
    }
    if (above?.fixed && above.value !== null) {
      this.emit(["get", d, above.value, k], e);
      // (which asks a getter there for the class above, and it runs for this one)
      this.overs(d, above, k, true, [], e);
    } else if (above && !above.fixed) {
      const { up, theirs } = this.overHome(above, e);
      this.emit(["getSuper", d, this.self, up, k], e);
      if (theirs !== undefined) this.emit(objectMembers.has(k) ? ["get", d, theirs, k] : ["undef", d], e);
    } else if (above === undefined) return this.refuse(e, "super's property");
    // (where no class is above, it is what all functions have from the library)
    else if (k === "name" || k === "length") return this.prim(k === "name" ? "str" : "num", e);
    else if (this.everywhere.has(k)) this.emit(["undef", d], e);
    else return k !== "prototype" && (functionMembers.has(k) || objectMembers.has(k)) ? this.libraryOwn(e) : this.undef(e);
    return this.alsoPut(d, k, e);
  }
  /** What `x[k]` gives, of which a test or a store may have said something. */
  private element(e: ts.ElementAccessExpression): number {
    const all = this.elementAsItIs(e), name = this.partOf(e)?.name, o = this.parts.get(e)?.object;
    if (name === undefined || !isBy(name) || o === undefined) return all;
    const known = this.narrowed(e);
    if (!known) return all;
    const { q, by } = known, d = this.temp(e);
    this.emit(["copy", d, by.copy], e);
    for (const of of this.unsteady(o, name, e, true, by.fromStore === true)) this.emit(["assume", d, all, ["there", of], true], e);
    this.againAt(q, e, by, d, (to) => ["copy", to, all], o, true);
    return d;
  }
  private elementAsItIs(e: ts.ElementAccessExpression): number {
    if (this.isOwnGlobal(e)) return this.ofGlobal(e);
    const c = this.enumMember(e);
    if (c !== undefined) return c;
    this.take(e.questionDotToken);
    const path = this.methodPath(e);
    if (path !== undefined && borrowed.has(path)) { this.takeAll(e); return this.alsoPut(this.libraryValue(path, e)!, undefined, e, true); }
    const k = this.named(e.argumentExpression);
    if (e.expression.kind === K.SuperKeyword) { if (k !== undefined) this.takeAll(e.argumentExpression); return this.superMember(e, k); }
    const o = this.receiver(e.expression, "[...]");
    const i = this.index(e.argumentExpression), asked = this.temp(e), byText = k === undefined && this.asksByText(e.argumentExpression), d = byText ? this.temp(e) : asked;
    const known = isBy(this.partOf(e)?.name ?? "") ? undefined : this.narrowed(e), taken = this.takenFrom(e.expression, k);
    this.parts.set(e, { object: o, index: i });
    const raw = (to: number, of: number): Instr => (k !== undefined ? ["get", to, this.methodsOf(of, k, to, e), k] : ["index", to, of, known ? i : this.byName(e.expression, i, d, e)]);
    // (a list of theirs has what its type says up to its end, and a tuple has it by its number)
    const at = bare(e.argumentExpression), nth = this.libraryMode && k === undefined && ts.isNumericLiteral(at) && namesElement(at.text) ? at.text : undefined;
    const bound = !ts.isOptionalChain(e) && k === undefined && !known && !taken ? this.matchBound(e) : undefined;
    const itsOwn = k === undefined && !known && !taken && !bound ? this.keyOfItself(e) : undefined;
    if (k === "__proto__") this.inherited(d, o, e);
    else if (itsOwn) {
      const since = itsOwn.since;
      this.ofItself(asked, o, i, itsOwn.own, (to, of) => raw(to, of), e, since !== undefined);
      if (since) {
        const all = this.temp(e);
        this.emit(raw(all, o), e);
        // (a getter runs between the two as well, for the second time. And code of theirs may also delete something of what whoever calls the module hands over)
        if (since.property) this.againAt(since.by.place, e, since.by, asked, (to) => ["copy", to, all], this.parts.get(bare(e.expression))!.object);
        else this.again.push({ fn: this.fn, at: e, base: since.by.place, names: [], refined: since.by, to: asked, raw: (to) => ["copy", to, all] });
      }
      if (ts.isOptionalChain(e)) this.emit(["undef", asked], e); return this.alsoPut(asked, k, e); }
    else if (known) this.emitNarrowed(known, d, o, this.partOf(e)!.name, e, raw);
    else if (taken) this.emit(["copy", d, this.libraryValue(taken, e)!], e);
    else if (bound) {
      const idx = this.byName(e.expression, i, d, e), { theirs, rest } = this.libraryMode ? this.byWhose(o, e) : { theirs: undefined, rest: o };
      this.emit(["index", d, rest, idx, true], e);
      if (theirs !== undefined) {
        const list = this.checker.getNonNullableType(this.typeOf(e.expression)), tuple = nth !== undefined && (list.isUnion() ? list.types : [list]).every((t) => this.checker.isTupleType(t));
        this.emit(tuple ? ["get", d, theirs, nth] : ["elem", d, theirs], e);
        if (!tuple) this.bounded.push({ fn: this.fn, at: e, to: d, of: theirs, idx, bound });
      }
      if (bound.arr.prop !== undefined) {
        const baseExpr = (this.nonNullUnwrap(e.expression) as ts.PropertyAccessExpression | ts.ElementAccessExpression).expression;
        const basePlace = this.valueOf.get(baseExpr) ?? this.read(bound.arr.base, e);
        for (const u of this.unsteady(basePlace, bound.arr.prop, e)) {
          const uProp = this.temp(e);
          this.emit(["get", uProp, u, bound.arr.prop], e);
          this.emit(["index", d, uProp, idx], e);
        }
      }
      this.bounded.push({ fn: this.fn, at: e, to: d, of: rest, idx, bound });
    } else this.emit(raw(d, o), e);
    if (byText) this.ofDictionary(asked, d, o, i, e);
    if (ts.isOptionalChain(e)) this.emit(["undef", asked], e);
    return this.alsoPut(asked, k, e);
  }
  /** Is it `o[k]` where k is one of the names that the library has just listed of `o` itself: `for (const k of Object.keys(o))`, or a function that is
   *  given to a method of that list? Then `o` has it itself. (`for (const k in o)` also lists what is inherited: "listed". And `Reflect.ownKeys` what the
   *  library keeps under a name that is not counted: "all".) Not where code from outside may have deleted it meanwhile. */
  private keyOfItself(e: ts.ElementAccessExpression): { own: Listed; since?: KeptSince } | undefined {
    const of = this.sameThere(e.expression), part = of === undefined ? this.textIn(e.expression) : undefined, i = bare(e.argumentExpression), s = ts.isIdentifier(i) ? this.symbol(i) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    if ((of === undefined && part === undefined) || d === undefined || this.assigned.get(d)?.length) return undefined;
    let own: Listed = "own", listed: ts.Expression | undefined;
    const isIt = (x: ts.Expression): boolean => { listed = x; return of !== undefined ? this.sameThere(x) === of : this.textIn(x) === part; };
    const lists = (x: ts.Expression): boolean => {
      x = bare(x);
      if (!ts.isCallExpression(x) || ts.isOptionalChain(x)) return false;
      const by = this.libraryPath(bare(x.expression));
      if (by === "Reflect.ownKeys" || by === "Object.getOwnPropertyNames" || by === "Object.getOwnPropertySymbols") own = "all";
      if (own === "all" || by === "Object.keys") return x.arguments.length === 1 && isIt(x.arguments[0]!);
      return ts.isPropertyAccessExpression(x.expression) && OF_THE_SAME.has(x.expression.name.text) && (x.expression.name.text !== "filter" || seesNoList(x.arguments[0])) && lists(x.expression.expression);
    };
    // (who is told the list itself, as the third argument, may put another name there)
    const seesNoList = (f: ts.Expression | undefined): boolean => f !== undefined && ts.isArrowFunction(f) && f.parameters.length < 3 && !f.parameters.some((q) => q.dotDotDotToken);
    if (ts.isParameter(d)) {
      const f = d.parent, call = f.parent;
      const is = ts.isIdentifier(d.name) && !d.initializer && ts.isArrowFunction(f) && seesNoList(f) && f.parameters[0] === d && ts.isCallExpression(call) && call.arguments[0] === f && !ts.isOptionalChain(call)
        && ts.isPropertyAccessExpression(call.expression) && ONE_BY_ONE.has(call.expression.name.text) && lists(call.expression.expression);
      if (!is || (of !== undefined && !this.libraryMode)) return is ? { own } : undefined;
      // (what another function of the chain does in between nobody looks at here)
      const quiet = (x: ts.Expression): boolean => { const c = bare(x) as ts.CallExpression; return c === listed!.parent || (!c.arguments.length && quiet((c.expression as ts.PropertyAccessExpression).expression)); };
      const since = quiet((call.expression as ts.PropertyAccessExpression).expression) ? this.keptSinceListed(e.expression, listed!, f) : undefined;
      return since || of !== undefined ? { own, ...(since ? { since } : {}) } : undefined;
    }
    if (!ts.isVariableDeclaration(d) || !ts.isIdentifier(d.name) || !(ts.getCombinedNodeFlags(d) & ts.NodeFlags.BlockScoped)) return undefined;
    const loop = d.parent.parent;
    if (!ts.isForInStatement(loop) && !ts.isForOfStatement(loop)) return undefined;
    if (ts.isForInStatement(loop) ? this.relinks || this.everywhere.size || !isIt(loop.expression) : loop.awaitModifier !== undefined || !lists(loop.expression)) return undefined;
    if (ts.isForInStatement(loop)) own = "listed";
    const since = of !== undefined && !this.libraryMode ? undefined : this.keptSinceListed(e.expression, listed!, loop);
    return since || of !== undefined ? { own, ...(since ? { since } : {}) } : undefined;
  }
  /** A property of `this`, or of a variable that nobody assigns, whose names a loop goes through, or one after the other a function: is it the same thing at `e`?
   *  (Where something may have changed it since, or it may be another each time that it is read, whoever asks has to say what holds then.) */
  private keptSinceListed(e: ts.Expression, listed: ts.Expression, by: ts.ForInOrOfStatement | ts.ArrowFunction): KeptSince | undefined {
    if (ts.findAncestor(e, (p) => p === by || isFunction(p)) !== by) return undefined;
    const part = this.partOf(bare(e)), base = part && this.refinable(part.object);
    if (part && (base === undefined || this.pathOf.has(base) || this.assignments(base).length || isBy(part.name) || isEntry(part.name))) return undefined;
    const q = this.refinable(e);
    if (q === undefined || this.refinable(listed) !== q) return undefined;
    return { property: part !== undefined, by: { place: q, copy: q, until: by.end, from: listed.end, chosen: false, tells: false, ...(ts.isArrowFunction(by) ? { tests: [listed], region: [by], rounds: true } : { tests: [by.expression], region: [by.statement] }) } };
  }
  /** What a name stands for that is always the same while it is there. (A `var` that is given something counts as written again: it is one for all rounds of a loop.) */
  private sameThere(e: ts.Expression): ts.Symbol | undefined {
    const b = bare(e), s = ts.isIdentifier(b) ? this.symbol(b) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    return d !== undefined && !this.assigned.get(d)?.length && (ts.isParameter(d) || ts.isVariableDeclaration(d)) ? s : undefined;
  }
  /** What stands in the object under a name of its own. An object of the program's gives what it keeps, whatever the name is. All else is asked as ever
   *  (`raw`), and so is what the program deletes something of: then what it inherits is found, or nothing. `kept`: somebody else sees to it that nothing
   *  has run since that may have deleted something of what whoever calls the module hands over. */
  private ofItself(d: number, o: number, i: number, which: Listed, raw: (to: number, of: number) => Instr, e: ts.Node, kept = false): void {
    const test = (q: number, t: Test, truth: boolean): number => { const to = this.temp(e); this.emit(["assume", to, q, t, truth], e); return to; }, rest = this.temp(e), things: Test[] = which === "own" ? [["typeof", "object"], ["typeof", "function"]] : [["made", "literal"]];
    // (what whoever calls the module hands over has what `Object.values` would give)
    if (which !== "all" && this.libraryMode && kept) {
      const all = o, copy = this.temp(e), theirs = test(all, ["made", "typed"], true);
      this.emit(["obj", copy], e);
      this.emit(["assign", copy, theirs, []], e);
      this.emit(["values", d, copy], e);
      for (const q of this.lessened) this.emit(["assume", rest, theirs, ["same", q], true], e);
      o = test(all, ["made", "typed"], false);
    }
    let mine = this.temp(e), none = o;
    for (const t of things) { this.emit(["assume", mine, o, t, true], e); none = test(none, t, false); }
    // (what whoever calls the module hands over has nothing itself that its class has for it, whose `constructor` its type does not say)
    if (which === "all" && this.libraryMode) {
      const theirs = test(none, ["made", "typed"], true), keys = ["constructor", "prototype"].reduce((q, k) => test(q, ["same", this.constant("str", k, e)], false), i);
      none = test(none, ["made", "typed"], false);
      this.emit(["index", d, theirs, keys], e);
    }
    this.emit(["copy", rest, none], e);
    // (of what is the library's nobody knows what it has itself, and an array has a rule of its own for its elements)
    for (const t of [["arr"], ["made", "numbers"], ["made", "library"], ["made", "theirs"], ["made", "shared"]] as Test[]) { this.emit(["assume", rest, mine, t, true], e); mine = test(mine, t, false); }
    this.emit(["values", d, mine], e);
    // (a getter is asked, and where there is a setter alone it is undefined)
    if (this.accessors.size) {
      const [get, set] = [this.temp(e), this.temp(e)];
      this.emit(["accessor", get, mine, null, true], e);
      this.emit(["call", d, get, mine, []], e);
      this.emit(["accessor", set, mine, null, false], e);
      this.emit(["assume", d, this.undef(e), ["there", set], true], e);
    }
    this.lessened.forEach((q, i) => this.emit(["assume", rest, test(mine, ["made", "literal"], i === 0), ["same", q], true], e));
    this.emit(raw(d, rest), e);
  }
  /** May what stands between the brackets be a text? (Where the program gives nothing another prototype, and puts nothing on that of all
   *  objects.) */
  private asksByText(e: ts.Expression): boolean {
    if (this.relinks || this.everywhere.size) return false;
    const t = this.typeOf(e), other = ts.TypeFlags.NumberLike | ts.TypeFlags.BigIntLike | ts.TypeFlags.ESSymbolLike | ts.TypeFlags.BooleanLike;
    return !(t.isUnion() ? t.types : [t]).every((u) => u.flags & other);
  }
  /** What `o[k]` gives (`raw`), where k is a text. An object finds there, besides what it keeps itself, what every object has: `toString`
   *  and five more; a function `call` as well, and an array `push`. The rules say of these that they come from outside, and with one of them
   *  comes whatever has ever gone out. So what comes from outside goes on only where the thing keeps such a thing itself, and else those do.
   *  (One that `Object.create(null)` has made finds none of them. And a text of the program's own may be one of the names that no text
   *  made as it runs is taken for: what is there has more to it, and stays from outside. Which text it is shows where something is stored by
   *  it.) */
  private ofDictionary(d: number, raw: number, o: number, i: number, e: ts.Node): void {
    const test = (q: number, t: Test, truth: boolean): number => { const to = this.temp(e); this.emit(["assume", to, q, t, truth], e); return to; }, out = this.out(e);
    const give = (q: number, ...there: number[]): void => { this.emit(["copy", d, there.reduce((v, t) => where(out, v, t), q)], e); };
    if (this.follows) { give(raw, this.followed.those(e, o)); o = this.followed.others(e, o); }
    this.emit(["assume", d, raw, ["made", "outside"], false], e);
    // (what keeps to its type is told from what may be anything: that a thing keeps the one says nothing of the other)
    const strange = (q: number): number => { const out = test(q, ["made", "outside"], true); return this.libraryMode ? test(out, ["made", "typed"], false) : out; };
    if (this.libraryMode) this.emit(["assume", d, raw, ["made", "typed"], true], e);
    const theirs = strange(raw), kept = this.temp(e);
    const literal = test(o, ["made", "literal"], true), fn = test(test(o, ["made", "function"], true), ["made", "library"], false), array = test(test(test(o, ["arr"], true), ["made", "outside"], false), ["made", "numbers"], false);
    // (of undefined and null nothing is read)
    const rest = test(test(test(test(test(o, ["made", "literal"], false), ["made", "function"], false), ["arr"], false), ["typeof", "undefined"], false), ["same", this.nullVal(e)], false);
    for (const m of ["outside", "numbers"] as const) this.emit(["assume", rest, test(o, ["arr"], true), ["made", m], true], e);
    // (and what a function of the library's has that no other has: `String.fromCharCode`)
    const by = [rest, test(test(o, ["made", "function"], true), ["made", "library"], true), strange(kept)];
    for (const q of [literal, fn, array]) {
      this.emit(["values", kept, q], e);
      if (this.accessors.size) { const f = this.temp(e); this.emit(["accessor", f, q, null, true], e); by.push(f); }
    }
    const names = [...sharedNames].filter((k) => this.unmade.has(k));
    if (names.length) {
      const by_ = this.temp(e);
      this.emit(["fn", by_, this.libraryCode(MADE, 0, false, () => {}, "objects")], e);
      this.write(["setIndex", by_, i, by_], e);
      for (const k of names) { const f = this.temp(e); this.emit(["own", f, by_, k], e); by.push(f); }
    }
    for (const q of by) give(theirs, q);
    give(this.ofAllObjects(), theirs, test(literal, ["prop", BARE, ["truthy"]], false));
    give(this.handedOut(OF_FUNCTIONS), theirs, fn);
    give(this.handedOut(OF_ARRAYS), theirs, array);
  }
  private onlyOnce(name: string, body: (o: Out, self: number, args: number[], more: number | undefined, d: number) => void): number {
    let q = this.onceMade.get(name);
    if (q === undefined) {
      this.onceMade.set(name, q = this.place(name, "value", this.file, undefined, 0));
      const code = this.libraryCode(name, 0, true, (o, fn) => { const [args, more] = this.oneByOne([[], fn.rest!], this.file); body(o, fn.self, args, more, fn.ret); }, "nothing");
      this.writing(0, () => this.emit(["fn", q!, code], this.file));
    }
    return q;
  }
  /** One function for all that every function has (`call`, `apply`, `bind`), and one for all that every array has: what they do for what they
   *  are called on, and with what they are given, may be anything that code from outside does. */
  private handedOut(name: string): number {
    return this.onlyOnce(name, (o, self, args, more, d) => { const theirs = o.temp(); opaque(o, theirs); o.emit(["call", d, theirs, self, args, ...(more === undefined ? [] : [more])] as Instr); });
  }
  /** One function for the six that every object has and that a text may name. */
  private ofAllObjects(): number {
    return this.onlyOnce(OF_ALL, (o, self, args, _more, d) => {
      for (const k of ["toString", "valueOf", "hasOwnProperty", "propertyIsEnumerable", "isPrototypeOf"]) borrowed.get(`Object.prototype.${k}`)!.method(o, self, args, d);
      // (`toLocaleString` calls the object's `toString`, and gives what that gives: a text, where that is the one every object has)
      const own = o.temp(), literal = o.temp(), other = o.temp();
      o.emit(["assume", literal, self, ["made", "literal"], true]);
      o.emit(["own", own, literal, "toString"]);
      o.emit(["call", d, own, literal, []]);
      o.emit(["assume", other, self, ["made", "literal"], false]);
      o.emit(["callm", d, other, "toString", []]);
    });
  }
  /** What an array, a text or a number has from the library under the name, where that is called with a `this` of its own
   *  (`xs.push.apply(xs, ys)`): these have nothing themselves. Gives the rest, which is asked for the name. */
  private methodsOf(o: number, k: string, d: number, e: ts.Expression): number {
    let p: ts.Node = e;
    while (isAround(p.parent)) p = p.parent;
    if (!isReceived(e) && !(ts.isVariableDeclaration(p.parent) && p.parent.initializer === p && this.receiving.has(p.parent))) return o;
    for (const [from, test] of [["Array", ["arr"]], ["String", ["typeof", "string"]], ["Number", ["typeof", "number"]], ["Boolean", ["typeof", "boolean"]], ["BigInt", ["typeof", "bigint"]], ["Symbol", ["typeof", "symbol"]]] as [string, Test][]) {
      const path = `${/^(hasOwnProperty|propertyIsEnumerable|isPrototypeOf)$/.test(k) || (from === "Array" && k === "valueOf") ? "Object" : from}.prototype.${k}`;
      if (!borrowed.has(path)) continue;
      const some = this.temp(e), rest = this.temp(e);
      this.emit(["assume", some, o, test, true], e);
      this.emit(["copy", d, where(this.out(e), this.libraryValue(path, e)!, some)], e);
      if (this.replaces && from === "Array") this.emit(["own", d, some, k], e);
      this.emit(["assume", rest, o, test, false], e);
      o = rest;
    }
    return o;
  }
  /** What stands between the brackets. A symbol written out has already given the name to read. */
  private index(e: ts.Expression): number {
    if (ts.isStringLiteralLike(e) || this.named(e) === undefined) return this.expr(e);
    this.takeAll(e);
    return this.prim("sym", e);
  }

  /** `delete o[k]`: where k is one of the names that may well be meant only that is gone, and otherwise there may be nothing under any name. (Which names
   *  are asked for takes nothing from what is said: those that o may well have, and k may be.) */
  private deleteBy(o: number, k: number, at: ts.ElementAccessExpression, e: ts.Node): void {
    let any = k;
    const texts = (t: ts.Type): string[] => t.isUnion() ? t.types.flatMap(texts) : t.isStringLiteral() ? [t.value] : [], by = this.typeOf(at.argumentExpression);
    const names = [...new Set([...this.propsTold(this.typeOf(at.expression)), ...this.namesIn(at.expression), ...texts(this.checker.getBaseConstraintOfType(by) ?? by)])].filter((n) => !n.startsWith("\ue000") && !unmadeNames.has(n));
    for (const n of names.length > MANY_NAMES ? [] : names) {
      const text = this.constant("str", n, e), is = this.temp(e), on = this.temp(e), other = this.temp(e);
      this.emit(["assume", is, k, ["same", text], true], e);
      this.emit(["assume", on, o, ["there", is], true], e);
      this.emit(["delete", on, n], e);
      this.emit(["assume", other, any, ["same", text], false], e);
      any = other;
    }
    const rest = this.temp(e);
    this.emit(["assume", rest, o, ["there", any], true], e);
    this.emit(["delete", rest, null], e);
  }

  /** A method by its written name, including the one under the iterator symbol. */
  private methodPath(e: ts.Expression): string | undefined {
    e = inParens(e);
    if (ts.isPropertyAccessExpression(e)) return this.prototypeMethods.get(e) ?? this.libraryPath(e) ?? methodOfLiteral(e);
    if (!ts.isElementAccessExpression(e)) return this.libraryName(e);
    const k = this.named(e.argumentExpression), path = this.libraryPath(e.expression);
    return k !== undefined && path?.endsWith(".prototype") ? `${path}.${k}` : undefined;
  }
  /** Only a known method or a constant that holds it. Another object may have its own
   *  `call`, or a function that chooses a constructor by its receiver. */
  private borrowedMethod(e: ts.Expression): boolean {
    const path = this.methodPath(bare(e)) ?? this.libraryAlias(e);
    return path !== undefined && borrowed.has(path);
  }
  /** Hand over the receiver separately. A bound function keeps both the receiver and the
   *  arguments given now. Those that it gets at its call follow them. */
  private withReceiver(k: Receiving, f: number, [fixed, more]: Args, e: Call): number {
    const d = this.temp(e);
    let self = fixed[0];
    const args = fixed.slice(1);
    if (self === undefined && more !== undefined) {
      self = this.temp(e);
      this.emit(["get", self, more, "0"], e);
      const rest = this.temp(e);
      this.emit(["arr", rest], e);
      this.emit(["spread", rest, more, 1, 0], e);
      more = rest;
    }
    const receiver = self ?? this.undef(e), c = bare(ts.isTaggedTemplateExpression(e) ? e.tag : e.expression);
    const lib = this.libraryPath(c), takes = this.takes(lib === "Reflect.apply" ? argumentsOf(e)[0]! : ts.isPropertyAccessExpression(c) || ts.isElementAccessExpression(c) ? c.expression : c);
    if (k === "apply") {
      const from = args[0] ?? (more === undefined ? undefined : this.oneByOne([[], more], e)[0][0]);
      if (from === undefined) this.emitFor(["call", d, f, receiver, []], lib === "Reflect.apply" ? lib : "Function.prototype.apply", e);
      else {
        const list = argumentsOf(e)[lib === "Reflect.apply" ? 2 : 1], given = this.appliedTo(Math.max(takes, list && this.isHandedOn(list) ? APART : 0), from, e);
        this.emitFor(["call", d, f, receiver, ...given], lib === "Reflect.apply" ? lib : "Function.prototype.apply", e);
      }
    } else if (k === "call") this.emitFor(more === undefined ? ["call", d, f, receiver, args] : ["call", d, f, receiver, args, more], "Function.prototype.call", e);
    else {
      // (the new function gets its length and its name from this one, which may have accessors there)
      for (const own of ["length", "name"]) if (this.accessors.has(own)) this.emit(["get", this.temp(e), f, own], e);
      this.emit(["fn", d, this.libraryCode(MADE, more === undefined ? Math.max(0, takes - args.length) : 0, true, (o, fn) => {
        // (after a spread nobody knows where the later arguments begin)
        if (more !== undefined) {
          const v = o.temp();
          o.emit(["elem", v, more]);
          o.emit(["elem", v, fn.rest!]);
          o.emit(["putElem", fn.rest!, v]);
        }
        // (`new` of it is `new` of what it was made of, without the receiver)
        const given: Args = [[...args, ...fn.params], fn.rest!], called = o.temp(), anew = o.temp();
        o.emit(["assume", called, fn.self, ["born", ANEW], false]);
        const its = where(o, f, called);
        this.inName("Function.prototype.bind", () => { o.emit(["call", fn.ret, its, receiver, ...given]); });
        o.emit(["assume", anew, fn.self, ["born", ANEW], true]);
        let of = where(o, f, anew);
        // (for code from outside a function of the library's makes nothing that anyone here would see, or throws)
        if (this.meets) {
          const some = o.temp(), theirs = o.temp(), here = o.temp();
          o.emit(["assume", some, of, ["made", "library"], false]);
          o.emit(["assume", theirs, of, ["made", "library"], true]);
          o.emit(["assume", here, anew, ["born", ANEW_THERE], false]);
          o.emit(["copy", some, where(o, theirs, here)]);
          of = some;
        }
        construct(o, fn.ret, of, given, anew);
      }, "bound")], e);
    }
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }

  /** Calls a method by a name that nobody knows on what is a text, a number or a truth value there: each gives something of
   *  the library's, if what it is given is plain. Gives the rest, which is asked for what it has under the name. */
  private ofPrimitives(o: number, [fixed, more]: Args, d: number, e: ts.Node): number {
    const out = this.out(e), p = this.temp(e), r = this.temp(e), rest = this.temp(e), each = this.temp(e);
    // (a symbol is an "other", as a bigint is)
    for (const t of ["string", "number", "boolean", "bigint", "symbol"]) this.emit(["assume", p, o, ["typeof", t], true], e);
    if (more !== undefined) this.emit(["elem", each, more], e);
    this.emit(["lib", r, [...fixed, ...(more === undefined ? [] : [each])].map((q) => where(out, q, p))], e);
    this.emit(["copy", d, where(out, r, p)], e);
    for (const t of ["object", "function"]) this.emit(["assume", rest, o, ["typeof", t], true], e);
    return rest;
  }
  /** A call of a function of the library's that has no rule of its own, or none for this use of it. */
  private asUnwritten(path: string, args: readonly number[], d: number, e: ts.Node, what: string): number {
    if (UNLIKE.test(path)) return this.refuse(e, what);
    if (FILLING.test(path)) this.fills = true;
    this.unfollowed(e, args);
    this.inName(path, () => { unwritten(this.out(e), path, args, d); });
    this.lent.push({ fn: this.fn, node: e, args, asked: false });
    return d;
  }
  private lookedInto(node: ts.Node, of: number): number { push(this.looks, this.fn, { node, of }); return of; }
  /** What a tag gets first: an array of the texts as they are read, with another of them as they are written. Both are made once for
   *  their place in the program, before it runs, however often that comes by there, and nobody can change them. (A text that
   *  cannot be read is undefined.) */
  private texts(t: ts.TemplateLiteral): number {
    const parts = ts.isTemplateExpression(t) ? [t.head, ...t.templateSpans.map((s) => s.literal)] : [t];
    this.take(t, ...parts, ...(ts.isTemplateExpression(t) ? t.templateSpans : []));
    const d = this.place("", "value", t, undefined, 0), raw = this.place("", "value", t, undefined, 0);
    this.writing(0, () => {
      this.emit(["arr", d, parts.length], t);
      this.emit(["arr", raw, parts.length], t);
      this.emit(["set", d, "raw", raw], t);
      parts.forEach((p, i) => {
        const wrong = ((p as unknown as { templateFlags?: number }).templateFlags ?? 0) !== 0, written = p.getText(this.file).replace(/^[`}]|(`|\$\{)$/g, "").replace(/\r\n?/g, "\n");
        this.emit(["define", d, String(i), wrong ? this.undef(p) : this.constant("str", p.text, p)], p);
        this.emit(["define", raw, String(i), this.constant("str", written, p)], p);
      });
    });
    return d;
  }
  /** `import(name)` of what is no module of the program's: it comes from outside, or there is none and the promise is rejected. (Only where
   *  the name says that by itself: `cloudflare:workers`. Under a path, or a bare name, may stand one of the program's, and what the
   *  modules of Node's have is known by their names.) */
  private imported(e: Call, c: ts.Expression): number {
    const [of, ...more] = argumentsOf(e), name = of && this.constantOf(of);
    if (typeof name !== "string" || more.length || !/^[a-z][\w+.-]*:/.test(name) || /^(node|file|data|blob):/.test(name)) return this.refuse(e, "import() of what may be a module of the program's or of Node's");
    this.take(c);
    this.expr(of!);
    const o = this.out(e, true), p = promised(o);
    settle(o, p, this.stranger(e));
    return p.p;
  }
  /** The path of a method of what `createHash` has made: it is seen where it was made, or stands in a constant. (Where the program puts anything on what comes
   *  from outside that may be the method.) */
  private hashes(c: ts.Expression): string | undefined {
    const makes = (e: ts.Expression): boolean => {
      e = inParens(e);
      if (ts.isIdentifier(e)) {
        const s = this.symbol(e), d = s?.declarations?.length === 1 ? s.valueDeclaration : undefined;
        return !!d && ts.isVariableDeclaration(d) && ts.isIdentifier(d.name) && !!d.initializer && (ts.getCombinedNodeFlags(d) & ts.NodeFlags.BlockScoped) === ts.NodeFlags.Const && makes(d.initializer);
      }
      if (!ts.isCallExpression(e) || e.questionDotToken) return false;
      const f = inParens(e.expression);
      return /^node:crypto\.create(Hash|Hmac)$/.test(this.libraryPath(f) ?? "") || this.hashes(f) === "node:crypto.(hash).update";
    };
    if (this.equips || !ts.isPropertyAccessExpression(c) || c.questionDotToken) return undefined;
    const path = `node:crypto.(hash).${c.name.text}`;
    if (!hashing.has(path) || !makes(c.expression)) return undefined;
    this.hashed = true;
    return path;
  }
  /** Is it asked for its length where it stands, and for nothing else? */
  private isCounted(e: ts.Expression): boolean {
    while (isAround(e.parent)) e = e.parent;
    return ts.isPropertyAccessExpression(e.parent) && e.parent.expression === e && e.parent.name.text === "length" && !this.overwritten.has(e.parent);
  }
  private call(e: Call): number {
    push(this.looks, this.fn, { node: e, of: undefined });
    let c: ts.Expression = calleeOf(e);
    // (`(a.b)()`, `(a.b as F)()` and `a.b!()` call b with a for `this`; `(0, a.b)()` does not)
    while (isAround(c)) {
      if ("type" in c && this.classGoalsOf(this.goalOf(this.checker.getTypeFromTypeNode(c.type)))) return this.refuse(e, "a call of what is cast to a class");
      this.take(c);
      c = c.expression;
    }
    if (c.kind === K.SuperKeyword) {
      this.take(c);
      if (this.making === undefined) return this.refuse(e, "super(...) outside a constructor");
      const args = this.given(e), all = this.copiesOf(this.making), self = this.fns[this.places[this.self]!.home]!.self;
      // (the constructor above is given the instance, whatever another one has returned for it. Where that is one of several each
      //  gets those of its own)
      for (const c of all) {
        const above = this.classes[c]!.parent, of = above === null && !this.aboveIs.has(c) || all.length === 1 ? self : this.temp(e);
        if (of !== self) this.emit(["assume", of, self, ["inst", this.classPlace(c, e)], true], e);
        if (above !== null) this.emitCall(["super", of, above, ...args], e);
        else if (this.aboveIs.has(c)) this.superFunction(c, of, args, e);
      }
      return this.self;                          // (the value of `super(...)` is `this`)
    }
    if (ts.isCallExpression(e)) this.take(e.questionDotToken);
    if (c.kind === K.ImportKeyword) return this.imported(e, c);
    const hash = this.hashes(c);
    if (hash !== undefined && ts.isCallExpression(e)) {
      const { name, expression } = c as ts.PropertyAccessExpression;
      this.take(c); this.take(name);
      this.expr(expression);
      const d = this.temp(e), [args, more] = this.oneByOne(this.given(e), e);
      return hashing.get(hash)!(this.out(e), args, d, this.saidOf(e), more) ? d : this.refuse(e, `this use of ${hash}`);
    }
    const lib = this.libraryPath(c), known = lib === undefined || ts.isTaggedTemplateExpression(e) ? undefined : libraryCalls.get(lib) ?? alsoCalled.get(lib) ?? nodeCalls.get(lib);
    if (lib === "String.raw" && ts.isTaggedTemplateExpression(e)) {      // (it makes texts of the values, in their order)
      this.takeAll(c);
      const [[, ...values]] = this.given(e);
      for (const v of values) this.coerce(v, e);
      return this.prim("str", e);
    }
    // (what the library does with its arguments is looked up in the text of a call)
    if (ts.isTaggedTemplateExpression(e) && lib !== undefined) return this.refuse(e, "one of the library's own functions as a tag");
    // (whoever asks only how many there are gets hold of none of the library's symbols, whatever they are of)
    if ((lib === "Object.getOwnPropertySymbols" || lib === "Reflect.ownKeys") && argumentsOf(e).length === 1 && this.isCounted(e)) {
      this.takeAll(c);
      const d = this.temp(e);
      this.unfollowed(e, this.given(e)[0]);
      this.out(e).emit(["arr", d]);
      for (const k of ["str", "sym"] as const) this.emit(["putElem", d, this.prim(k, e)], e);
      return d;
    }
    if (known) {
      this.takeAll(c);
      const d = this.temp(e);
      const [args, more] = this.oneByOne(this.given(e), e), keys = this.keysOf(e);
      // (what Reflect deletes may be undefined afterwards, as it is for `delete`)
      if (lib === "Reflect.deleteProperty") push(this.deletes, this.fn, { node: e, name: more === undefined ? keys[1] : undefined });
      if (lib === "Object.create") this.makers.set(e, "obj");
      if (lib === "Object.getOwnPropertyDescriptors" && args[0] !== undefined) this.describedAt.set(e, args[0]);
      const ok = this.inName(lib!, () => this.follows && this.givenProxies(lib!, e, args, more, d, keys) || known(this.out(e), args, d, this.saidOf(e), more, keys));
      if (ok && ts.isOptionalChain(e)) this.emit(["undef", d], e);
      return ok ? d : this.asUnwritten(lib!, args, d, e, `this use of ${lib}`);
    }
    // (it is a function itself, and one that does nothing)
    if (lib === "Function.prototype" || this.libraryAlias(c) === "Function.prototype") { this.expr(c); this.given(e); return this.undef(e); }
    if (lib === "Reflect.apply" && argumentsOf(e).length) {
      this.takeAll(c);
      const [args] = this.oneByOne(this.given(e), e);
      return this.withReceiver("apply", args[0]!, [args.slice(1)], e);
    }
    // (`Math.max.apply(null, xs)`: what stands before is a function as any other)
    const before = ts.isPropertyAccessExpression(c) && isReceiving(c.name.text) ? { k: c.name.text, path: this.libraryPath(c.expression) } : undefined;
    if (before?.path !== undefined && !before.path.startsWith("Function.")) this.saidByName.add(e);
    if (before?.path !== undefined && !this.isValue(before.path)) {
      const f = this.libraryValue(before.path, c);
      if (f !== undefined) { this.takeAll(c); return this.withReceiver(before.k, this.alsoPut(f, undefined, (c as ts.PropertyAccessExpression).expression, true), this.given(e), e); }
    }
    // (a method of a value that the library has is asked of that, and one of a class's prototype)
    const owner = ts.isPropertyAccessExpression(c) ? this.libraryPath(c.expression) : undefined;
    if (lib !== undefined && !this.isValue(owner) && !isTheirs(owner)) {
      this.takeAll(c);
      // (`Array.prototype.push(1)` puts it on what every array inherits from)
      if (owner !== undefined && isSharedPrototype(owner)) {
        const d = this.temp(e), own = this.libraryOwn(c), args = this.given(e), method = borrowed.get(lib)?.method;
        if (method) { const each = this.oneByOne(args, e)[0]; this.unfollowed(e, each); method(this.out(e), own, each, d); } else this.emit(["callm", d, own, (c as ts.PropertyAccessExpression).name.text, ...args], e);
        return d;
      }
      // (`Math.valueOf()` is Math: every object has that from the library)
      if (owner !== undefined && ts.isPropertyAccessExpression(c) && c.name.text === "valueOf") { const v = this.expr(c.expression); this.given(e); return v; }
      return this.asUnwritten(lib, this.oneByOne(this.given(e), e)[0], this.temp(e), e, lib);
    }
    const by = ts.isPropertyAccessExpression(c) ? c.name : ts.isElementAccessExpression(c) ? c.argumentExpression : undefined;
    const of = c as ts.PropertyAccessExpression | ts.ElementAccessExpression;
    if (by) {                                               // `a.b(...)` and `a[b](...)`: a is `this`
      let k = ts.isPropertyAccessExpression(of) ? this.nameOf(of.name) : this.named(of.argumentExpression);
      this.take(of, of.questionDotToken);
      if (of.expression.kind === K.SuperKeyword) {
        if (k !== undefined) this.takeAll(by);
        this.take(of.expression);
        const above = this.above, d = this.temp(e);
        // (the name is worked out before what is handed over)
        const f = above === undefined || above.fixed || k === undefined ? this.superMember(of, k, true) : undefined, args = this.given(e);
        // (what all objects have from the library asks `this`)
        const top = (k: string): boolean => { const all = borrowed.get(`Object.prototype.${k}`); if (all) { const each = this.oneByOne(args, e)[0]; this.unfollowed(e, [this.self, ...each]); all.method(this.out(e), this.self, each, d); } return all !== undefined; };
        if (f !== undefined) {
          this.emitCall(["call", d, f, this.self, ...args], e);
          if (k === undefined && !above?.fixed && above?.parent === null) LOOKING.forEach(top);
        } else {
          const { up, theirs } = this.overHome(above!, e);
          this.emitCall(["callSuper", d, this.self, up, k!, ...args], e);
          if (this.everywhere.has(k!)) this.emitCall(["callSuper", d, this.self, this.nullVal(e), k!, ...args], e);
          // (what none of them has would throw)
          if (theirs !== undefined && !top(k!) && objectMembers.has(k!)) this.emitCall(["callSuper", d, this.self, theirs, k!, ...args], e);
        }
        if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
        return d;
      }
      let o = this.receiver(of.expression, k === undefined ? "[...]()" : k === ITERATOR ? "[Symbol.iterator]()" : `.${ts.isPropertyAccessExpression(of) ? of.name.text : k}()`), f: number | undefined, i: number | undefined;
      if (k === undefined) {
        i = this.expr(by as ts.Expression);
        // (a name that a constant holds is as good as one that stands there; an array's elements the kernel knows by their index)
        const known = this.constantOf(by as ts.Expression);
        if (typeof known === "string" && !isIndexed(known)) { k = known; i = undefined; }
      } else this.takeAll(by);
      o = this.givenThis(e, of.expression, o);
      const args = this.given(e), [fixed, more] = args;
      const d = this.temp(e), alias = this.libraryAlias(of.expression, k) ?? this.takenFrom(of.expression, k)?.split(".")[0];
      if (i !== undefined) { o = this.ofPrimitives(o, args, d, e); f = this.temp(of); this.emit(["index", f, o, this.byName(of.expression, i, f, of)], of); if (this.asksByText(by as ts.Expression)) { const raw = f; this.ofDictionary(f = this.temp(of), raw, o, i, of); } }
      if (isReceiving(k)) {
        if (this.borrowedMethod(of.expression)) return this.withReceiver(k, o, args, e);
        // (a function has these from the library, or what the program has put there. Whatever else it is, a class with a
        //  `static call` among them, has what it was given under the name)
        const f = this.temp(of), its = this.temp(of), rest = this.temp(of), own = this.temp(of);
        this.emit(["assume", its, o, ["made", "function"], true], of);
        this.emit(["copy", f, its], of);
        this.emit(["assume", rest, o, ["made", "function"], false], of);
        o = rest;
        // (so has one that whoever calls hands over, if no type says that something of its own stands there)
        if (this.libraryMode && !this.otherwise.has(k)) {
          const typed = this.temp(of), other = this.temp(of);
          this.emit(["assume", typed, rest, ["made", "typed"], true], of);
          this.emit(["assume", f, typed, ["typeof", "function"], true], of);
          this.emit(["assume", other, typed, ["typeof", "function"], false], of);
          this.emit(["assume", other, rest, ["made", "typed"], false], of);
          o = other;
        }
        this.emit(["copy", d, where(this.out(e), this.withReceiver(k, f, args, e), f)], e);
        this.emit(["own", own, its, k], of);
        this.emitCall(["call", d, own, its, ...args], e);
      }
      if (alias !== undefined && k !== undefined) {
        const path = `${alias}.${k}`, method = libraryCalls.get(path);
        if (method) {
          const [each, rest] = this.oneByOne(args, e);
          this.unfollowed(e, each, rest);
          return this.inName(path, () => method(this.out(e), each, d, this.saidOf(e), rest)) ? d : this.asUnwritten(path, each, d, e, `this use of ${path}`);
        }
      }
      // (a pattern made here has never been in the hands of the program)
      const pattern = k === undefined ? undefined : patternCalls.get(k), baseInfo = this.freshPatternInfo(of.expression), its = k === "exec" ? this.patternOf(of.expression) : undefined;
      if (its !== undefined && more === undefined) {
        const each = this.oneByOne(args, e)[0];
        this.unfollowed(e, [o, ...each]);
        execWritten(this.out(e), o, each, d, its);
        if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
        return d;
      }
      if (pattern && baseInfo !== undefined) {
        const each = this.oneByOne(args, e)[0];
        this.unfollowed(e, [o, ...each]);
        if (k === "exec") patternExec(this.out(e), each, d, baseInfo);
        else pattern(this.out(e), o, each, d);
        return d;      // (one that has just been made is there, with the methods of all)
      }
      // (a thing of theirs has what every object has, where its type does not tell of the name: they put nothing in place of a method. What
      //  the program made itself and they have got hold of answers as it always does)
      const always = this.libraryMode && more === undefined && k !== undefined && (k !== "toString" || !fixed.length) ? OF_EACH.get(k) : undefined;
      if (always) {
        const typed = this.temp(e), quiet = this.temp(e), others = this.temp(e), own = this.temp(e), there = (q: number): number => where(this.out(e), q, quiet);
        this.emit(["assume", typed, o, ["made", "typed"], true], e);
        this.emit(["assume", others, o, ["made", "typed"], false], e);
        this.emit(["assume", others, typed, ["unsaid", k!], false], e);
        this.emit(["assume", quiet, typed, ["unsaid", k!], true], e);
        this.emit(["assume", own, this.theirThings, ["has", k!], true], e);
        this.emit(["copy", others, there(own)], e);
        if (always === "str") this.emit(["coerce", quiet], e); else if (fixed[0] !== undefined) this.emit(["coerce", there(fixed[0])], e);
        this.emit(["copy", d, there(this.prim(always, e))], e);
        o = others;
      }
      // what is an array runs the array's method, a string its own, and something from outside what it may have; the rest
      // what it has under the name (where a spread says which argument is which, the array's method is left to the kernel,
      // which has no rule for it. Something from outside on which the program puts things may have one of its own there)
      const written = (methods: ReadonlyMap<string, ArrayCall>): ArrayCall | undefined => (k !== undefined && (more === undefined || fixed.length >= (alike.get(k) ?? Infinity)) ? methods.get(k) : undefined);
      const outside = this.strangers || this.equips ? undefined : written(outsideCalls), theirs = this.libraryMode ? written(arrayCalls) : undefined;
      if (theirs) {
        // (an array that whoever calls hands over, and which keeps to its type, has its methods from the library: what these give, and what
        //  they call a function with, is what stands in it. What may be no array goes on as something from outside)
        const own = this.temp(e), from = this.temp(e), a = this.temp(e), other = this.temp(e), r = this.temp(e), there = (q: number): number => where(this.out(e), q, a);
        this.emit(["assume", from, o, ["made", "outside"], true], e);
        const t = this.checker.getNonNullableType(this.typeOf(of as ts.Expression));
        if (this.checker.isArrayType(t) || this.checker.isTupleType(t)) this.emit(["assume", a, from, ["arr"], true], e);
        else {
          // (one whose type tells of the name does what that says, whatever it is)
          const typed = this.temp(e), says = this.temp(e);
          this.emit(["assume", typed, from, ["made", "typed"], true], e);
          this.emit(["assume", says, from, ["made", "typed"], false], e);
          this.emit(["assume", says, typed, ["unsaid", k!], true], e);
          this.emit(["assume", a, says, ["arr"], true], e);
          this.emit(["assume", other, typed, ["unsaid", k!], false], e);
        }
        const each = this.oneByOne(args, e, 0)[0].map(there);
        this.unfollowed(e, each);
        this.inName(`Array.prototype.${k}`, () => { theirs(this.out(e), a, each, r); ownly(this.out(e), a, k!, args, d); });
        this.emit(["copy", d, there(r)], e);
        this.emit(["assume", other, from, ["arr"], false], e);
        this.emit(["assume", own, o, ["made", "outside"], false], e);
        this.emit(["copy", own, other], e);
        o = own;
      }
      const KINDS = new Map([["string", "String"], ["number", "Number"], ["numbers", "TypedArray"]]);
      const kinds: [Test, ArrayCall | undefined][] = [[["made", "outside"], outside], [["typeof", "string"], written(stringCalls)], [["typeof", "number"], written(numericCalls)], [["arr"], written(arrayCalls)], [["made", "numbers"], written(numberCalls)]];
      // (one of a caller's whose type tells of the name does what that says, whatever else it may be)
      let says: number | undefined;
      if (this.libraryMode && k !== undefined && kinds.some(([, m]) => m)) {
        const typed = this.temp(e), others = this.temp(e);
        says = this.temp(e);
        this.emit(["assume", typed, o, ["made", "typed"], true], e);
        this.emit(["assume", others, o, ["made", "typed"], false], e);
        this.emit(["assume", others, typed, ["unsaid", k], true], e);
        this.emit(["assume", says, typed, ["unsaid", k], false], e);
        o = others;
      }
      for (const [test, method] of kinds) {
        // (something from outside may be an array and may be a string. If it is not asked here it is not asked as one of
        //  those either, but by the name)
        if (!method && !(test[0] === "made" && test[1] === "outside" && kinds.some(([, m]) => m))) continue;
        const a = this.temp(e), rest = this.temp(e), r = this.temp(e);
        // (where there is none nothing of it happens)
        const there = (q: number): number => where(this.out(e), q, a);
        this.emit(["assume", a, o, test, true], e);
        if (method) this.inName(test[1] === "outside" ? undefined : `${KINDS.get(test[1] as string) ?? "Array"}.prototype.${k}`, () => {
          const each = this.oneByOne(args, e, 0)[0], by = argumentsOf(e)[0];
          this.unfollowed(e, test[0] === "arr" && (PASSING.has(k!) || (COMPARING.has(k!) && each.length === 1)) ? [a] : [a, ...each.map(there)]);
          const freshArg = test[0] === "typeof" && test[1] === "string" && by && !ts.isSpreadElement(by) ? this.freshPatternInfo(by) : undefined;
          const litArg = test[0] === "typeof" && test[1] === "string" && by && !ts.isSpreadElement(by) && ts.isStringLiteralLike(bare(by)) ? (bare(by) as ts.StringLiteralLike).text : undefined;
          const its = test[0] === "typeof" && test[1] === "string" && by && !ts.isSpreadElement(by) ? this.patternOf(by) : undefined;
          if (test[0] === "typeof" && test[1] === "string" && (k === "match" || k === "matchAll" || k === "search")) {
            if (freshArg !== undefined) {
              if (k === "match") matchWithPattern(this.out(e), freshArg, r);
              else if (k === "matchAll") matchAllWithPattern(this.out(e), freshArg, r);
              else this.emit(["prim", r, "num"], e);
            } else if (k === "match") matchAny(this.out(e), a, each.map(there), r, litArg !== undefined ? analyzeRegex(litArg, "") : undefined, its);
            else if (k === "matchAll") matchAllAny(this.out(e), a, each.map(there), r, litArg !== undefined ? analyzeRegex(litArg, "g") : undefined, its);
            else searchAny(this.out(e), a, each.map(there), r);
          } else {
            // (between the finds of a pattern whose groups all find something there are texts alone, as between those of a text)
            if (k === "split" && each.length && freshArg && freshArg.groups === freshArg.sure.size) each[0] = this.prim("str", e);
            if ((k === "replace" || k === "replaceAll") && freshArg && test[1] === "string") replaceAny(this.out(e), a, each.map(there), r, freshArg);
            else if (its && k === "replace") replaceAny(this.out(e), a, each.map(there), r, undefined, its);
            else if (k === "split") splitAny(this.out(e), a, each.map(there), r, its, ts.isCallExpression(e) && this.findsOne(e));
            else method(this.out(e), a, each.map(there), r);
            // (what callers hand over may have one of theirs there)
            if (test[1] === "outside" && this.libraryMode && !this.asDeclared(of)) this.emit(["lib", r, each.map(there)], e);
          }
          // (its result apart: what the library makes for the method it goes on writing to)
          if (test[0] === "arr") ownly(this.out(e), a, k!, args, d);
          const parted = test[0] === "arr" && (k === "pop" || k === "shift" || (k === "at" && by && /^(-1|0)$/.test(by.getText()))) ? this.partedAt(of.expression) : undefined;
          if (parted === undefined) this.emit(["copy", d, there(r)], e);
          else {
            // (there is a first part, and a last one, where it was a text that has been split)
            const part = this.temp(e), other = this.temp(e);
            this.emit(["assume", part, r, ["typeof", "undefined"], false], e);
            this.emit(["copy", d, there(part)], e);
            this.emit(["assume", other, parted, ["typeof", "string"], false], e);
            this.emit(["copy", d, where(this.out(e), there(r), other)], e);
          }
        }); else { const at = this.givenHere(e, d, a, k!, args); this.emitCall(["callm", d, at, k!, ...args], e); }
        this.emit(["assume", rest, o, test, false], e);
        o = rest;
      }
      if (says !== undefined) { const all = this.temp(e); this.emit(["copy", all, o], e); this.emit(["copy", all, says], e); o = all; }
      if (more === undefined && (k === "hasOwnProperty" || k === "propertyIsEnumerable")) { this.unfollowed(e, [o, ...fixed]); o = keyQuestion(this.out(e), o, k, fixed, d); }
      // (what a getter gives is read before it is called)
      // (so is one of a caller's that the program has put into a thing of its own, where its type says something for each call)
      const signed = this.signedHere(e, args)?.declaration;
      if (k !== undefined && (this.accessors.has(k) || (signed && !ts.isMethodSignature(signed) && !ts.isMethodDeclaration(signed)))) { f = this.temp(of); this.emit(["get", f, o, k], of); }
      if (f === undefined) o = this.givenHere(e, d, o, k!, args); else f = this.givenHere(e, d, f, undefined, args);
      this.emitCall(f !== undefined ? ["call", d, f, o, ...args] : ["callm", d, o, k!, ...args], e);
      if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
      return d;
    }
    // (what is a namespace's property is called for that. It has no value of its own to be recorded: who takes it out of there
    //  calls it for nothing)
    const all = ts.isIdentifier(c) ? this.meaning(c) : undefined, space = all && this.spaceOf(c as ts.Identifier, all), self = this.undef(e);
    if (space) { this.take(c); this.emit(["copy", self, this.objectOf(space)], e); }
    const f = space ? this.ofSpace(c as ts.Identifier, all, space) : this.expr(c);
    const args = this.given(e);
    const d = this.temp(e);
    const called = this.givenHere(e, d, f, undefined, args);
    this.emitCall(["call", d, called, self, ...args], e);
    if (ts.isOptionalChain(e)) this.emit(["undef", d], e);
    return d;
  }
  /** The things of the library's that are made here in place of what a caller hands over by this type, for the type alone does not say how the parts of
   *  one go together: a promise, memory, or the kinds of array of numbers in it. (One of Node's `Buffer` is a `Uint8Array` too.) */
  private remadeAs(t: ts.Type): string[] {
    const name = t.flags & ts.TypeFlags.Object && this.isDefaultLibOnly(t.getSymbol()) ? t.getSymbol()!.name : "";
    return name === "ArrayBufferView" ? [...NUMBERS, "Buffer"] : name === "Uint8Array" ? [name, "Buffer"] : /^((Shared)?ArrayBuffer|Buffer|Promise)$/.test(name) || NUMBERS.includes(name) ? [name] : [];
  }
  private isRemade(t: ts.Type): boolean { return t.isUnion() ? t.types.some((u) => this.isRemade(u)) : this.remadeAs(t).length > 0; }
  private readonly handedOver: { all: number; slot: number; type: ts.Type; node: ts.Node }[] = [];
  /** Is it where something first comes to that a caller has handed over in something else? (`bindName` has those that a pattern takes out.) */
  private mayBeGiven(e: ts.Expression): boolean {
    return ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isCallExpression(e) || ts.isAwaitExpression(e) || (ts.isIdentifier(e) && this.meaning(e)?.valueDeclaration?.kind === ts.SyntaxKind.Parameter);
  }
  /** What is made here for a type of which callers have something. */
  private madeFor(type: ts.Type, node: ts.Node): { all: number; slot: number } {
    let its = this.handedOver.find((h) => h.type === type);
    if (!its) this.handedOver.push(its = { all: this.place("", "value", node, undefined, 0), slot: this.types.push(["any"]) - 1, type, node });
    return its;
  }
  /** What stands there, with what is made here in place of each such thing that a caller has handed over in something else, or that a function of
   *  theirs gives. (One that came by another type than is written here stays as it is.) */
  private remade(d: number, t: ts.Type, e: ts.Node): number {
    if (!this.libraryMode || this.marked || !this.isRemade(t)) return d;
    const test = (of: number, t: Test, truth: boolean, to = this.temp(e)): number => { this.emit(["assume", to, of, t, truth], e); return to; };
    const to = test(d, ["made", "typed"], false);
    let rest = test(d, ["made", "typed"], true);
    // (a test before this may have let through what its type does not: it is looked for by the type as it is declared too)
    const sym = ts.isPropertyAccessExpression(e) ? this.checker.getPropertyOfType(this.checker.getApparentType(this.checker.getNonNullableType(this.typeOf(e.expression))), e.name.text) : undefined, declared = sym && this.checker.getTypeOfSymbol(sym);
    for (const type of new Set([t, ...(declared ? [declared] : [])].flatMap((u) => (u.isUnion() ? u.types : [u])))) {
      if (!this.isRemade(type)) continue;
      const its = this.madeFor(type, e);
      test(its.all, ["there", test(rest, ["isa", its.slot], true)], true, to);
      rest = test(rest, ["isa", its.slot], false);
    }
    this.emit(["copy", to, rest], e);
    return to;
  }
  /** What a function of a caller's gives, and what it does with what it is handed, is told by its type for this call, where its signature has
   *  type parameters of its own or is one of several. These are called here (`givenBy`), and what is left of `o` (the function, or what the
   *  method `k` is called on) is given back. It is so only where what is handed over says what a type parameter stands for:
   *  `get<T>(k: string): T` and `on<T>(f: (x: T) => void)` are casts, for no function can keep to that. */
  private givenHere(e: Call, d: number, o: number, k: string | undefined, args: Args): number {
    const s = this.signedHere(e, args);
    if (!s) return o;
    const typed = this.temp(e), its = k === undefined ? typed : this.temp(e), rest = this.temp(e), all = this.place("", "value", e, undefined, 0), ps = s.getParameters();
    this.emit(["assume", typed, o, ["made", "typed"], true], e);
    this.emit(["assume", rest, o, ["made", "typed"], false], e);
    if (k !== undefined) { this.emit(["assume", its, typed, ["unsaid", k], false], e); this.emit(["assume", rest, typed, ["unsaid", k], true], e); }
    const takes = args[0].flatMap((a, i) => {
      const p = ps[Math.min(i, ps.length - 1)], by = p?.valueDeclaration, q = this.place("", "value", e, undefined, 0), more = by && ts.isParameter(by) && by.dotDotDotToken !== undefined;
      this.emit(["assume", q, a, ["there", its], true], e);
      if (!p || (i >= ps.length && !more)) return [{ q, type: this.checker.getAnyType() }];
      const t = this.checker.getTypeOfSymbolAtLocation(p, e);
      return (more ? this.restOf(t, i - ps.length + 1, args[0].length - ps.length + 1) : [t]).map((type) => ({ q, type }));
    });
    this.emit(["assume", d, all, ["there", its], true], e);
    this.givenBy.push({ all, type: s.getReturnType(), node: e, takes, by: s });
    return rest;
  }
  /** The signature of the call, where that says more than the type of what is called. */
  private signedHere(e: Call, args: Args): ts.Signature | undefined {
    const s = this.libraryMode && ts.isCallExpression(e) ? this.checker.getResolvedSignature(e) : undefined, by = s?.declaration;
    if (!s || !by || ts.isJSDocSignature(by) || !by.type || args[1] !== undefined) return undefined;
    if (!by.typeParameters?.length && this.checker.getNonNullableType(this.typeOf((e as ts.CallExpression).expression)).getCallSignatures().length < 2) return undefined;
    const front = by.parameters.filter((p) => !(ts.isIdentifier(p.name) && p.name.text === "this")), handed = front.slice(0, args[0].length);
    const known = (p: ts.TypeParameterDeclaration): boolean => {
      const of = this.checker.getSymbolAtLocation(p.name)!;
      return p.default?.kind === K.NeverKeyword || handed.some((q) => q.type && this.gives(q.type, of, true)) || !(this.gives(by.type!, of, true) || front.some((q) => q.type && this.gives(q.type, of, false)));
    };
    return (by.typeParameters ?? []).every(known) ? s : undefined;
  }
  private readonly givenBy: { all: number; type: ts.Type; node: ts.Node; takes: { q: number; type: ts.Type }[]; by: ts.Signature }[] = [];
  /** Does something of the type written there give a value of the type parameter (or, with `co` false, take one)? */
  private gives(n: ts.Node, of: ts.Symbol, co: boolean, deep = 0): boolean {
    if (ts.isTypeReferenceNode(n)) {
      const by = this.checker.getSymbolAtLocation(n.typeName), s = by && by.flags & ts.SymbolFlags.Alias ? this.checker.getAliasedSymbol(by) : by;
      if (s === of) return co;
      const ds = (s?.declarations ?? []).filter((d) => ts.isTypeAliasDeclaration(d) || ts.isInterfaceDeclaration(d) || ts.isClassLike(d));
      return (n.typeArguments ?? []).some((a, i) => {
        // (what the library's own types take a type for they give)
        if (deep > 4 || !ds.length || ds.every((d) => this.program.isSourceFileDefaultLibrary(d.getSourceFile()))) return this.gives(a, of, co, deep);
        return ds.some((d) => { const p = d.typeParameters?.[i], its = p && this.checker.getSymbolAtLocation(p.name); return its !== undefined && [true, false].some((c) => this.gives(a, of, c === co, deep + 1) && this.givesIn(d, its, c, deep + 1)); });
      });
    }
    if (ts.isFunctionLike(n)) return n.parameters.some((p) => p.type && this.gives(p.type, of, !co, deep)) || (n.type !== undefined && this.gives(n.type, of, co, deep));
    return ts.forEachChild(n, (c) => this.gives(c, of, co, deep) || undefined) === true;
  }
  private givesIn(d: ts.Declaration, of: ts.Symbol, co: boolean, deep: number): boolean {
    if (ts.isTypeAliasDeclaration(d)) return this.gives(d.type, of, co, deep);
    return ts.forEachChild(d, (m) => (ts.isTypeElement(m) || ts.isClassElement(m) || ts.isHeritageClause(m)) && this.gives(m, of, co, deep) || undefined) === true;
  }

  /** How the pattern was written that a constant holds from its beginning. (One with an accessor under the name of a flag says of itself what it likes.) */
  private patternOf(e: ts.Expression): PatternInfo | undefined {
    const b = bare(e), s = ts.isIdentifier(b) ? this.symbol(b) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    if (!d || !ts.isVariableDeclaration(d) || !d.initializer || !ts.isIdentifier(d.name) || !(ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const) || ts.isForOfStatement(d.parent.parent)) return undefined;
    return ["flags", ...FLAGS].some((k) => this.accessors.has(k)) ? undefined : this.freshPatternInfo(d.initializer);
  }
  /** Does this `split` give one part at least, if it is that of a text? It does but where the text is empty and what it is split at is found in
   *  that: `"".split("")`. (What pattern a variable has is not asked: somebody may have put something on that.) */
  private findsOne(e: ts.CallExpression): boolean {
    const [at, ...more] = e.arguments;
    if (at === undefined || more.length || ts.isSpreadElement(at)) return !e.arguments.length;
    const by = bare(at), s = ts.isIdentifier(by) ? this.symbol(by) : undefined, d = s && this.inProgram(s) ? key(s) : undefined;
    const x = d && ts.isVariableDeclaration(d) && d.initializer && ts.getCombinedNodeFlags(d) & ts.NodeFlags.Const ? bare(d.initializer) : by;
    if (ts.isStringLiteralLike(x)) return x.text !== "";
    if (!ts.isRegularExpressionLiteral(by)) return false;
    try { return !new RegExp(...literalRegexParts(by)).test(""); } catch { return false; }
  }
  /** What has been split there, if the expression is a `split` that gives one part at least: its place. */
  private partedAt(e: ts.Expression): number | undefined {
    const c = this.nonNullUnwrap(e), of = ts.isCallExpression(c) ? this.nonNullUnwrap(c.expression) : undefined;
    return of && ts.isPropertyAccessExpression(of) && of.name.text === "split" && this.findsOne(c as ts.CallExpression) ? this.valueOf.get(of.expression) : undefined;
  }
  /** Pattern info when `e` constructs a brand-new built-in `RegExp` inline (a regex literal or `new RegExp(...)`).
   *  Returns undefined for variables or `RegExp(...)` calls without `new` (which can return an existing object with own `.exec`). */
  private freshPatternInfo(e: ts.Expression): PatternInfo | undefined {
    const b = bare(e);
    if (ts.isRegularExpressionLiteral(b)) {
      const [source, flags] = literalRegexParts(b);
      return analyzeRegex(source, flags);
    }
    if (ts.isNewExpression(b) && this.libraryPath(b.expression) === "RegExp") {
      const args = b.arguments ?? [];
      if (args.some(ts.isSpreadElement)) return UNKNOWN_PATTERN;
      if (args.length === 0) return analyzeRegex("", "");
      const a0 = bare(args[0]!), a1 = args[1] && bare(args[1]);
      let source: string | undefined, defaultFlags: string | undefined;
      if (ts.isStringLiteralLike(a0)) { source = a0.text; defaultFlags = ""; }
      else if (ts.isRegularExpressionLiteral(a0)) { [source, defaultFlags] = literalRegexParts(a0); }
      const flags = args.length < 2 ? defaultFlags : a1 && ts.isStringLiteralLike(a1) ? a1.text : undefined;
      return analyzeRegex(source, flags);
    }
    return undefined;
  }

  /** The names of properties that the arguments spell, where those are written out. */
  private keysOf(e: Call | ts.NewExpression): (string | undefined)[] {
    const args = argumentsOf(e), spread = args.findIndex(ts.isSpreadElement);
    return args.slice(0, spread < 0 ? args.length : spread).map((a) => (ts.isTaggedTemplateExpression(a.parent) ? undefined : this.keyOf(a)));
  }
  /** The name of a property that the expression spells, where that is written out: a text, a number, a constant of either,
   *  or a symbol of the library's. */
  private keyOf(e: ts.Expression): string | undefined {
    const n = this.named(bare(e));
    if (n !== undefined) return n;
    const v = this.constantOf(e);
    return v === undefined ? undefined : String(v);
  }
  /** The arguments' texts, up to where a spread says which is which. */
  private saidOf(e: Call | ts.NewExpression): (string | null | undefined)[] {
    const args = argumentsOf(e), spread = args.findIndex(ts.isSpreadElement);
    return args.slice(0, spread < 0 ? args.length : spread).map((a) => (bare(a).kind === K.NullKeyword ? null : ts.isTaggedTemplateExpression(a.parent) ? undefined : this.said(a)));
  }
  /** The text of a string that is written out, "" for what is no string in any case; undefined when it may be any. */
  private said(e: ts.Expression): string | undefined {
    e = bare(e);
    if (ts.isStringLiteralLike(e)) return e.text;
    if (ts.isNumericLiteral(e) || e.kind === K.TrueKeyword || e.kind === K.FalseKeyword || e.kind === K.NullKeyword || ts.isTypeOfExpression(e) || ts.isVoidExpression(e) ||
      ts.isPrefixUnaryExpression(e) || ts.isPostfixUnaryExpression(e) || ts.isObjectLiteralExpression(e) || ts.isArrayLiteralExpression(e) || ts.isNewExpression(e)) return "";
    return ts.isBinaryExpression(e) && NO_STRING.has(e.operatorToken.kind) ? "" : undefined;
  }

  /** May the code here wait? In an async function, and at the top of the module. */
  private awaits(): boolean { return this.waiting !== undefined || this.asyncGenerator || (this.fn === 0 && !this.within); }
  /** What a function gives back: a generator's object keeps it (an async generator's what it waits for), and an async
   *  function's promise is settled by it. */
  private returned(v: number, at: ts.Node): void {
    if (this.generator !== undefined) this.emit(["set", this.generator, RETURNED, this.asyncGenerator ? awaited(this.out(at, true), v) : v], at);
    else if (this.waiting !== undefined) settle(this.out(at), this.waiting, v);
    else this.emit(["copy", this.fns[this.fn]!.ret, v], at);
  }
  /** `yield x` keeps x where the generator's object gives it, and comes out as what `next(v)` hands in. Meanwhile anything may
   *  happen. `yield* xs` gives what xs gives, hands on what `next` hands in, and comes out as what xs has returned. An async
   *  generator waits for x first; its `yield*` goes through an async iterator, and what that gives is not waited for again,
   *  unless it is what the generator returns with. */
  private yield(e: ts.YieldExpression): number {
    const g = this.generator, d = this.temp(e);
    // (in front of the body is no generator yet)
    if (g === undefined) return this.refuse(e, "yield outside of a generator");
    push(this.deletes, this.fn, { node: e, name: undefined });
    this.take(e.asteriskToken);
    if (!e.asteriskToken) {
      const v = e.expression ? this.expr(e.expression) : this.undef(e);
      this.recordFlowThrow();
      this.emit(["set", g, VALUES, this.asyncGenerator ? awaited(this.out(e, true), v) : v], e);
      this.emit(["get", d, g, SENT], e);
      this.emit(["undef", d], e);
      return d;
    }
    const sent = this.temp(e), of = e.expression!;
    this.emit(["get", sent, g, SENT], e);
    if (this.asyncGenerator) {
      this.emit(["get", sent, g, REJECTED], e);
      const { each, last } = this.eachAwaited(of, e, { sent });
      this.recordFlowThrow();
      this.emit(["set", g, VALUES, each], e);
      this.emit(["set", g, RETURNED, awaited(this.out(e, true), last)], e);
      this.emit(["copy", d, last], e);
      return d;
    }
    // (what an iterator has returned is what `yield*` comes out as)
    const returned = this.temp(e);
    const x = this.iterated(this.receiver(of, "[Symbol.iterator]()"), [this.typeOf(of)], of, e, (o, from, asked) => {
      const { each, last } = delegated(o, from, asked, { generator: g, sent });
      o.emit(["elem", each, from]);
      o.emit(["copy", returned, last]);
      return each;
    });
    this.recordFlowThrow();
    this.emit(["set", g, VALUES, x], e);
    this.emit(["set", g, RETURNED, returned], e);
    this.emit(["copy", d, returned], e);
    return d;
  }
  private unary(e: ts.PrefixUnaryExpression | ts.PostfixUnaryExpression): number {
    if (e.operator === K.ExclamationToken) {
      const sub = this.condSplit(e.operand);
      if (this.flow && this.flowLive) this.lastCond = { node: e, t: sub.f, f: sub.t };
      return this.prim("bool", e);
    }
    const s = this.expr(e.operand);
    this.coerce(s, e);
    // (`-1` is a constant, but there is no text for `-0`)
    const is = steps(e) ? undefined : this.constantOf(e);
    if (typeof is === "number" && is !== 0) return this.constant("num", String(is), e);
    if (e.operator === K.MinusToken && ts.isBigIntLiteral(e.operand)) return this.constant("big", String(-BigInt(bigOf(e.operand))), e);
    const d = this.temp(e);
    if (e.operator !== K.TildeToken) this.emit(["op", d, [s], false], e);
    // (of a bigint, or of an object whose `valueOf` gives one, `+x` gives nothing: it throws)
    if (e.operator === K.PlusToken) { const n = this.temp(e); this.emit(["assume", n, d, ["typeof", "number"], true], e); return n; }
    if (e.operator === K.TildeToken) {
      // (`~x` is `x ^ -1`, and a bigint of what is one as a number: a bigint, or an object whose `valueOf` gives one)
      const big = this.temp(e);
      this.emit(["bitwise", d, s, this.constant("num", "-1", e), "xor"], e);
      this.emit(["op", big, [s], false], e);
      this.emit(["assume", d, big, ["typeof", "bigint"], true], e);
    }
    if (steps(e)) { const q = this.counted(e, d); this.plainly.add(bare(e.operand)); this.target(e.operand, () => q); return q; }
    return d;
  }
  /** `for (let k = First; k <= Last; k++)` with a k of an enum: what `k++` makes there is a whole number, no less than the first and no
   *  more than the one behind the last. Nothing else may assign to it: only where the condition has come true does it grow. */
  private counted(e: ts.PrefixUnaryExpression | ts.PostfixUnaryExpression, d: number): number {
    const f = ts.findAncestor(e, ts.isForStatement), k = bare(e.operand), s = ts.isIdentifier(k) ? this.symbol(k) : undefined, v = s && this.inProgram(s) ? key(s) : undefined;
    if (e.operator !== K.PlusPlusToken || !f?.incrementor || bare(f.incrementor) !== e || !f.condition || !v || !ts.isVariableDeclaration(v) || v.parent !== f.initializer) return d;
    const sets = this.assigned.get(v) ?? [], c = bare(f.condition), is = (x: ts.Expression): boolean => { const y = bare(x); return ts.isIdentifier(y) && this.symbol(y) === s; };
    if (!(this.typeOf(k).flags & ts.TypeFlags.EnumLike) || !v.initializer || sets.length !== 1 || bare(sets[0] as ts.Expression) !== k || !ts.isBinaryExpression(c)) return d;
    const first = this.constantOf(v.initializer), op = c.operatorToken.kind, turned = op === K.GreaterThanToken || op === K.GreaterThanEqualsToken;
    const last = is(turned ? c.right : c.left) ? this.constantOf(turned ? c.left : c.right) : undefined;
    if (typeof first !== "number" || (first | 0) !== first || typeof last !== "number" || (!turned && op !== K.LessThanToken && op !== K.LessThanEqualsToken)) return d;
    const most = op === K.LessThanToken || op === K.GreaterThanToken ? Math.ceil(last) : Math.floor(last) + 1;
    if (!(most < 2 ** 31)) return d;
    const whole = this.temp(e), from = this.temp(e), q = this.temp(e);
    this.emit(["assume", whole, d, ["value", "whole"], true], e);
    this.emit(["assume", from, whole, ["value", "least", first], true], e);
    this.emit(["assume", q, from, ["value", "least", most + 1], false], e);
    return q;
  }

  private binary(e: ts.BinaryExpression): number {
    const op = e.operatorToken.kind;
    this.take(e.operatorToken);
    if (stores(op) && isPrimitive(e.right)) this.plainly.add(bare(e.left));
    if (op === K.EqualsToken) return this.target(e.left, () => this.expr(e.right), [this.typeOf(e.right)]);
    if (op === K.CommaToken) {
      this.expr(e.left);
      const r = this.condSplit(e.right);
      if (this.flow && this.flowLive) this.lastCond = { node: e, t: r.t, f: r.f };
      return r.val;
    }
    if (op === K.AmpersandAmpersandToken || op === K.BarBarToken || op === K.QuestionQuestionToken) {
      const d = this.temp(e);
      if (op === K.QuestionQuestionToken) {
        const L = this.condSplit(e.left);
        const nu = this.temp(e.left);
        this.emit(["assume", nu, L.val, ["typeof", "undefined"], false], e.left);
        this.emit(["assume", d, nu, ["same", this.nullVal(e.left)], false], e.left);
        const savedFlow = this.flow, savedLive = this.flowLive;
        const split = savedFlow && savedLive ? ++this.flowSplitId : 0;
        const keepEnv = savedFlow && savedLive ? this.addFlowSkip(this.narrowEnvNullish(savedFlow, e.left, false, split, 0, 2), e.right) : null;
        if (savedFlow && savedLive) {
          const runBase = L.f && this.refinable(this.nonNullUnwrap(e.left)) === undefined ? L.f : savedFlow;
          this.flow = this.narrowEnvNullish(runBase, e.left, true, split, 1, 2);
        }
        let afterRight: FlowEnv | null = null;
        this.under(this.facts(e.left, false), [e.left], [e.right], () => {
          this.emit(["copy", d, this.expr(e.right)], e.right);
          afterRight = this.flowLive && this.flow ? this.flow : null;
        }, [e.right], []);
        this.flowLive = savedLive;
        if (savedFlow && savedLive) this.flow = this.joinEnv(keepEnv, afterRight, e) ?? new Map();
        else this.flow = savedFlow;
        return d;
      }
      const isAnd = op === K.AmpersandAmpersandToken;
      const L = this.condSplit(e.left);
      this.emit(["assume", d, L.val, ["truthy"], !isAnd], e.left);
      const savedFlow = this.flow, savedLive = this.flowLive;
      const runEnv = isAnd ? L.t : L.f, shortEnv = isAnd ? L.f : L.t;
      if (runEnv) { this.flow = this.cloneEnv(runEnv); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
      let afterRight: FlowEnv | null = null;
      let R: { val: number; t: FlowEnv | null; f: FlowEnv | null } = { val: d, t: null, f: null };
      const bs = this.boundsOf(e.left, isAnd, [e.left], [e.right]);
      this.under(this.facts(e.left, isAnd), [e.left], [e.right], () => {
        R = this.condSplit(e.right);
        this.emit(["copy", d, this.guarded(R.val, e.right)], e.right);
        afterRight = this.flowLive && this.flow ? this.flow : null;
      }, [e.right], bs);
      this.flowLive = savedLive;
      if (savedFlow && savedLive) {
        const shortSkipped = shortEnv ? this.addFlowSkip(shortEnv, e.right) : null;
        this.flow = this.joinEnv(shortSkipped, afterRight, e) ?? new Map();
        this.lastCond = { node: e, t: isAnd ? R.t : this.joinEnv(shortSkipped, R.t, e), f: isAnd ? this.joinEnv(shortSkipped, R.f, e) : R.f };
      } else {
        this.flow = savedFlow;
      }
      return d;
    }
    if (op === K.AmpersandAmpersandEqualsToken || op === K.BarBarEqualsToken || op === K.QuestionQuestionEqualsToken) {
      const l = this.expr(e.left), d = this.temp(e);
      if (op === K.QuestionQuestionEqualsToken) {
        const nu = this.temp(e.left);
        this.emit(["assume", nu, l, ["typeof", "undefined"], false], e.left);
        this.emit(["assume", d, nu, ["same", this.nullVal(e.left)], false], e.left);
      } else {
        this.emit(["assume", d, l, ["truthy"], op === K.BarBarEqualsToken], e.left);
      }
      const savedFlow = this.flow, savedLive = this.flowLive;
      let keepEnv: FlowEnv | null = null;
      if (savedFlow && savedLive) {
        const split = ++this.flowSplitId;
        keepEnv = this.addFlowSkip(
          op === K.QuestionQuestionEqualsToken ? this.narrowEnvNullish(savedFlow, e.left, false, split, 0, 2)
            : this.narrowEnvByFacts(savedFlow, this.facts(e.left, op === K.BarBarEqualsToken), [e.left], split, 0, 2),
          e.right,
        );
        this.flow = op === K.QuestionQuestionEqualsToken ? this.narrowEnvNullish(savedFlow, e.left, true, split, 1, 2)
          : this.narrowEnvByFacts(savedFlow, this.facts(e.left, op === K.AmpersandAmpersandEqualsToken), [e.left], split, 1, 2);
      }
      let r = l;
      this.target(e.left, () => (r = this.expr(e.right)));
      this.emit(["copy", d, r], e.right);
      if (savedFlow && savedLive) this.flow = this.joinEnv(keepEnv, this.flow ?? null, e) ?? new Map();
      else this.flow = savedFlow;
      this.flowLive = savedLive;
      return d;
    }
    if (op === K.InstanceOfKeyword) {
      const l = this.expr(e.left), lib = this.libraryName(e.right);
      let r: number;
      if (lib === undefined || isKnownClass(lib)) r = this.expr(e.right);
      else { this.take(e.right); this.valueOf.set(e.right, r = this.libraryOwn(e.right)); }
      for (const q of [l, r]) this.lookedInto(e, q);
      // (what is asked whether something is its instance may answer by a method of its own, under a symbol that no code here names)
      this.unfollowed(e, [r]);
      if (this.follows) this.followed.ask(e, this.followed.those(e, l), "getPrototypeOf", []);
      instance(this.out(e, true), l, r);
      return this.prim("bool", e);
    }
    if (op === K.InKeyword) {
      const k = ts.isPrivateIdentifier(e.left) ? undefined : this.expr(e.left);
      if (k === undefined) this.take(e.left); else this.coerce(k, e.left);
      const o = this.lookedInto(e, this.expr(e.right)), asked = this.libraryMode && k !== undefined ? this.constantOf(e.left) : undefined, of = typeof asked === "string" ? this.typeOf(e.right) : undefined;
      if (of?.isUnion() && of.types.some((u) => u.getProperty(asked as string)) && !of.types.every((u) => u.getProperty(asked as string))) this.askedOf.add(asked as string);
      if (this.follows && k !== undefined) this.followed.ask(e, this.followed.those(e, o), "has", [this.followed.key(e, { at: k })]);
      if (this.follows && this.choice(e.left) !== undefined) this.besideAll(() => this.askedIn.set(e, this.followed.named(e, o)));
      return this.prim("bool", e);
    }
    const l = this.expr(e.left), r = this.expr(e.right);
    if (op === K.EqualsEqualsEqualsToken || op === K.ExclamationEqualsEqualsToken) return this.prim("bool", e);
    const nullish = (x: ts.Expression): boolean => x.kind === K.NullKeyword || this.isUndefined(x);
    if ((op === K.EqualsEqualsToken || op === K.ExclamationEqualsToken) && (nullish(e.left) || nullish(e.right))) return this.prim("bool", e);
    this.coerce(l, e.left);
    this.coerce(r, e.right);
    switch (op) {
      case K.EqualsEqualsToken: case K.ExclamationEqualsToken:
      case K.LessThanToken: case K.LessThanEqualsToken: case K.GreaterThanToken: case K.GreaterThanEqualsToken:
        return this.prim("bool", e);
      case K.PlusToken: case K.PlusEqualsToken: case K.MinusToken: case K.MinusEqualsToken:
      case K.AsteriskToken: case K.AsteriskEqualsToken: case K.SlashToken: case K.SlashEqualsToken:
      case K.PercentToken: case K.PercentEqualsToken: case K.AsteriskAsteriskToken: case K.AsteriskAsteriskEqualsToken:
      case K.AmpersandToken: case K.AmpersandEqualsToken: case K.BarToken: case K.BarEqualsToken:
      case K.CaretToken: case K.CaretEqualsToken: case K.LessThanLessThanToken: case K.LessThanLessThanEqualsToken:
      case K.GreaterThanGreaterThanToken: case K.GreaterThanGreaterThanEqualsToken:
      case K.GreaterThanGreaterThanGreaterThanToken: case K.GreaterThanGreaterThanGreaterThanEqualsToken: {
        const d = this.temp(e);
        // (`A | B` of two constants is one as well)
        const is = stores(op) ? undefined : this.constantOf(e);
        const bits = BITWISE.get(op);
        if (stores(op)) this.plainly.add(bare(e.left));
        // (a cast around the target is asked for what is stored through it, which the update does not hand it)
        if (bits && stores(op) && !claimsAround(e.left) && this.inOne(bare(e.left), d, r, bits)) return d;
        if (typeof is === "number") this.emit(["const", d, "num", String(is)], e);
        else if (bits) this.emit(["bitwise", d, l, r, bits], e);
        else this.emit(["op", d, [l, r], op === K.PlusToken || op === K.PlusEqualsToken], e);
        if (stores(op)) this.target(e.left, () => d);
        return d;
      }
      default: return this.refuse(e, `the operator ${ts.tokenToString(op) ?? K[op]}`);
    }
  }

  /** `x.k |= r`, with what comes of it at `d`: of several objects that may stand there each gets what comes of its own, and not of
   *  another's. (An instance of a class with an accessor of the name is read, and then stored into.) False where it has to be
   *  written as a read and a store for all of them: where such a class may never be made, for a test that something is no
   *  instance of a class lets nothing through where there is none. What is made at the top of the module is there. */
  private inOne(t: ts.Expression, d: number, r: number, op: Bitwise): boolean {
    const name = ts.isPropertyAccessExpression(t) ? this.nameOf(t.name) : undefined, object = this.parts.get(t)?.object;
    if (name === undefined || object === undefined || this.looseAccessors.has(name) || isIndexed(name) || this.libraryPath(t) !== undefined) return false;
    const inside = (c: ts.Node): boolean => ts.findAncestor(c.parent, (p) => isFunction(p) || ts.isClassLike(p) || ts.isClassStaticBlockDeclaration(p)) !== undefined;
    if ((this.classAccessors.get(name) ?? []).some(inside)) return false;
    this.take((t as ts.PropertyAccessExpression).name);
    const some = (q: number, c: number, truth: boolean): number => { const s = this.temp(t); this.emit(["assume", s, q, ["inst", c], truth], t); return s; };
    const classes = (this.classAccessors.get(name) ?? []).flatMap((c) => this.copiesOf(this.classOf.get(c)!));
    this.emit(["update", d, classes.reduce((q, c) => some(q, this.classPlace(c, t), false), object), name, r, op], t);
    if (classes.length) {
      const o = some(object, this.placeOfAny(classes, t), true), x = this.temp(t), y = this.temp(t);
      this.emit(["get", x, o, name], t);
      this.emit(["bitwise", y, x, r, op], t);
      this.emit(["set", o, name, y], t);
      this.emit(["copy", d, y], t);
    }
    this.stored(t as ts.PropertyAccessExpression, d);
    return true;
  }
  /** The value under the name in the object. (`o.__proto__ = v` gives it another prototype. A class keeps the `prototype` that it
   *  has: the store throws there, and gives it nothing.) */
  private put(o: number, k: string, v: number, t: ts.Expression): void {
    if (k === "__proto__") { this.inherit(o, v, t); return; }
    if (k === "length" && (ts.isPropertyAccessExpression(t) || ts.isElementAccessExpression(t))) {
      const lb = this.matchLengthBound(t);
      if (lb) {
        const isArr = this.temp(t), arr = this.temp(t), other = this.temp(t), nonNum = this.temp(t), num = this.temp(t), shrunkArr = this.temp(t);
        const { theirs, rest } = this.libraryMode ? this.byWhose(o, t) : { theirs: undefined, rest: o };
        this.emit(["assume", isArr, rest, ["arr"], true], t);
        this.emit(["assume", arr, isArr, ["made", "outside"], false], t);
        this.emit(["assume", other, rest, ["arr"], false], t);
        this.emit(["assume", other, isArr, ["made", "outside"], true], t);
        this.emit(["set", other, "length", v], t);
        this.emit(["assume", nonNum, v, ["typeof", "number"], false], t);
        this.emit(["set", arr, "length", nonNum], t);
        this.emit(["assume", num, v, ["typeof", "number"], true], t);
        this.emit(["assume", shrunkArr, arr, ["there", num], true], t);
        this.emit(["shrink", shrunkArr], t);
        if (lb.bound.arr.prop !== undefined) {
          const baseExpr = (this.nonNullUnwrap(t.expression) as ts.PropertyAccessExpression | ts.ElementAccessExpression).expression;
          const basePlace = this.valueOf.get(baseExpr) ?? this.read(lb.bound.arr.base, t);
          for (const u of this.unsteady(basePlace, lb.bound.arr.prop, t)) {
            const uProp = this.temp(t);
            this.emit(["get", uProp, u, lb.bound.arr.prop], t);
            this.emit(["set", uProp, "length", num], t);
          }
        }
        if (theirs !== undefined) {
          const shorter = this.temp(t);
          this.emit(["set", theirs, "length", nonNum], t);
          this.emit(["assume", shorter, theirs, ["there", num], true], t);
          this.emit(["shrink", shorter], t);
        }
        for (const of of theirs === undefined ? [arr] : [arr, theirs]) this.boundedLengths.push({ fn: this.fn, at: lb.storeAt, target: t, of, val: num, bound: lb.bound });
        return;
      }
    }
    const to = k === "prototype" ? this.temp(t) : o;
    if (to !== o) for (const [test, truth] of [[["typeof", "function"], false], [["made", "function"], true]] as [Test, boolean][]) this.emit(["assume", to, o, test, truth], t);
    this.emit(["set", to, k, v], t);
  }
  /** `t = v`: the target's own parts are evaluated first, then the value. (Those of `x.n += 1`, `x.n++` and `x.n ??= v` have
   *  been, when the target was read.) `types`: those that the value may have, for a pattern. */
  private target(t: ts.Expression, value: () => number, types: readonly ts.Type[] = [], from = 0): number {
    this.take(t);
    if (isAround(t)) {
      // (a cast says here what may be stored; where it has been read, it is asked once for both)
      const goal = "type" in t ? this.goalOf(this.checker.getTypeFromTypeNode(t.type)) : undefined;
      // (what is stored is asked where the cast is, and not past it, where a cast that is a test lets through what passes)
      return this.target(t.expression, goal === undefined ? value : () => { const v = value(); this.emit(["copy", this.claims.get(t) ?? this.claim(t, goal), v], t); return v; }, types, from);
    }
    const given = value;
    value = () => this.guarded(given(), t);
    if (isPattern(t)) { const v = value(); this.takeApart(t, v, types, this.partsOf(t), from); return v; }
    if (ts.isIdentifier(t)) {
      const all = this.meaning(t), space = all && this.spaceOf(t, all);
      if (space) {
        const v = value(), why = all.flags & ts.SymbolFlags.Variable ? this.noExport(t, all, true) : "which another declaration of the namespace exports";
        if (why) this.refuse(t, `an assignment to ${t.text}, ${why}`); else this.emit(["set", this.objectOf(space), all.name, v], t);
        return v;
      }
      const s = this.symbol(t);
      const v = value(), why = this.noVariable(t, s);
      if (s && !why) { const q = this.variable(s); this.emit(["copy", q, v], t); this.flowWriteLocal(q, v, assignEndOf(t)); }
      // (what nothing declares is an error in a module, and a name on the global object where Node takes the text for a script)
      else if (!s && !(t.text in globalThis) && !this.meaning(t) && !ownSymbols.has(t.text) && !unmadeNames.has(t.text) && (this.isModule || !this.globalGoes)) { if (!this.isModule) this.putGlobal(t.text, v, t); }
      else if (t.text in globalThis || this.elsewhere(t, s) === undefined) this.refuse(t, `an assignment to ${t.text}, ${why}`);
      else this.emit(["lib", this.temp(t), [v]], t);
      return v;
    }
    const parts = this.parts.get(t);
    // (whether Node warns of what is old. What is no truth value would be read there again)
    if (ts.isPropertyAccessExpression(t) && t.name.text === "noDeprecation" && this.libraryPath(bare(t.expression)) === "process" && ts.isBinaryExpression(t.parent) && [K.TrueKeyword, K.FalseKeyword].includes(t.parent.right.kind)) { this.takeAll(t); return value(); }
    if (this.isOwnGlobal(t)) {
      this.takeAll(t);
      const v = value();
      this.putGlobal(this.ownName(t)!, v, t);
      return v;
    }
    // (the program's exit status, and a variable for the programs that it starts, which is a text)
    if (/^process\.env\./.test(this.libraryPath(t) ?? "")) { this.takeAll(t); const v = value(); this.coerce(v, t); return v; }
    // (what is stored there is read by V8 alone, and what a program reads there comes from outside)
    // (of something that is no number Node says what it is, and asks its class for its name)
    if (/^(Error\.stackTraceLimit|process\.exitCode)$/.test(this.libraryPath(t) ?? "")) { this.takeAll(t); const v = value(); this.emit(["lib", this.temp(t), [v]], t); return v; }
    const name = ts.isPropertyAccessExpression(t) ? this.nameOf(t.name) : undefined;
    if ((ts.isPropertyAccessExpression(t) || ts.isElementAccessExpression(t)) && t.expression.kind === K.SuperKeyword) {
      const k = name ?? (ts.isElementAccessExpression(t) ? this.named(t.argumentExpression) : undefined);
      this.take(t.expression);
      if (k !== undefined) this.takeAll(t);
      const i = k ?? this.index((t as ts.ElementAccessExpression).argumentExpression), v = value();
      this.superStore(i, this.stored(t, v), t);
      return v;
    }
    if (ts.isPropertyAccessExpression(t) && name !== undefined) {
      this.take(t.name);
      const o = parts?.object ?? this.receiver(t.expression, `.${t.name.text} =`);
      const base = this.followedBase(t.expression);
      const v = value();
      this.put(o, name, this.stored(t, v), t);
      if (base) this.flowWriteProp(base, name, v, t, assignEndOf(t));
      return v;
    }
    if (ts.isElementAccessExpression(t)) {
      const o = parts?.object ?? this.receiver(t.expression, "[...] ="), i = parts?.index ?? this.index(t.argumentExpression);
      const base = this.followedBase(t.expression);
      const v = value(), s = this.stored(t, v), k = this.named(t.argumentExpression), by = k === undefined ? this.partOf(t)?.name : undefined;
      if (k !== undefined) {
        this.put(o, k, s, t);
        if (base) this.flowWriteProp(base, k, v, t, assignEndOf(t));
      } else {
        let up: ts.Node = t;
        while (isAround(up.parent)) up = up.parent;
        const p = up.parent;
        const storeAt = (ts.isBinaryExpression(p) && p.left === up && p.operatorToken.kind >= K.FirstAssignment && p.operatorToken.kind <= K.LastAssignment) ||
          ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && p.operand === up && (p.operator === K.PlusPlusToken || p.operator === K.MinusMinusToken))
          ? p : undefined;
        const wb = !ts.isOptionalChain(t) ? this.matchWriteBound(t, storeAt) : undefined;
        if (wb === "zero") {
          this.emit(["setIndex", o, i, s, true], t);
        } else if (wb) {
          this.emit(["setIndex", o, i, s, true], t);
          if (wb.arr.prop !== undefined) {
            const baseExpr = (this.nonNullUnwrap(t.expression) as ts.PropertyAccessExpression | ts.ElementAccessExpression).expression;
            const basePlace = this.valueOf.get(baseExpr) ?? this.read(wb.arr.base, t);
            for (const u of this.unsteady(basePlace, wb.arr.prop, t)) {
              const uProp = this.temp(t);
              this.emit(["get", uProp, u, wb.arr.prop], t);
              this.emit(["setIndex", uProp, i, s], t);
            }
          }
          this.boundedWrites.push({ fn: this.fn, at: storeAt!, target: t, of: o, idx: i, val: s, bound: wb });
        } else {
          this.emit(["setIndex", o, i, s], t);
        }
        if (base && by !== undefined && isBy(by)) this.flowWriteProp(base, by, v, t, assignEndOf(t));
      }
      return v;
    }
    this.refuse(t, `an assignment to ${kind(t)}`);
    return value();
  }
  /** What is stored in a class's field. It is asked for what the field's type is for this object, where the class itself asks
   *  for something else: the `v` of a `Box<A>` is an A, that of a `Box` can be anything. And for what the type of an object
   *  of a class, or of a class itself, says of a name that the class does not have: by an index signature, or
   *  `C & { x: A }`. What is declared as an accessor is given what is stored there, whatever the object is. */
  private stored(t: ts.PropertyAccessExpression | ts.ElementAccessExpression, v: number): number {
    // (what stands in the brackets has a declaration too, which is not the field's, where it is not the name itself)
    const name = ts.isPropertyAccessExpression(t) ? t.name : ts.isStringLiteralLike(t.argumentExpression) ? t.argumentExpression : undefined;
    const d = name && this.checker.getSymbolAtLocation(name)?.valueDeclaration, field = d && this.isField(d) ? d : undefined, k = name && this.nameOf(name);
    // (what is static is asked for in the class that declares it, and stored in the one that is named here; and where some
    // class has an accessor of the name, the field may never get it)
    const there = field && !modified(field, K.StaticKeyword) && !(k !== undefined && this.accessors.has(k)) ? field : undefined;
    const goal = this.goalOf(this.typeOf(t));
    if (goal === undefined || (there && goal === this.goalOf(this.typeOf(there))) || goal === this.places[v]!.goal) return v;
    const fromLib = d !== undefined && this.program.isSourceFileDefaultLibrary(d.getSourceFile());
    const q = this.place(this.textOf(t), "stored", t, goal);
    if (fromLib && !this.hasNumericEnum(goal)) this.theirAsking.add(q);
    this.emit(["copy", q, v], t);
    return q;
  }

  // ----- patterns -----

  /** Takes the value at `v`, which has one of the types, apart as a pattern says: reads each part and hands it on. An array
   *  gives what it has at each index, anything else what its iterator gives. `from`: with the elements from there on. */
  /** Do the types say of an object that it is one of several kinds? */
  private isOneOfSeveral(types: readonly ts.Type[]): boolean {
    return types.some((t) => { const of = this.checker.getBaseConstraintOfType(t) ?? t; return of.isUnion() && of.types.filter((u) => u.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)).length > 1; });
  }
  private takeApart(p: ts.Node, v: number, types: readonly ts.Type[], parts: readonly Part[], from = 0): void {
    const array = ts.isArrayBindingPattern(p) || ts.isArrayLiteralExpression(p);
    // (a parameter has been asked for what it is, and the rest of an array has been made here)
    const apart = ts.isVariableDeclaration(p.parent) ? this.takenApart(p.parent) : undefined;
    const o = ts.isParameter(p.parent) || ts.isSpreadElement(p.parent) || apart !== undefined ? v : this.relied(p, v, types, this.textOf(p));
    let there = o, rest: number | undefined, other: number | undefined;
    if (array) {
      rest = this.temp(p);
      there = this.temp(p);
      this.emit(["assume", there, o, ["arr"], true], p);
      this.emit(["assume", rest, o, ["arr"], false], p);
      other = this.iterated(rest, types, p, p);
    }
    if (ts.isBindingName(p) && parts.length > 1 && this.isOneOfSeveral(types)) this.takenOutOf.set(p, { from: there, rest: other === undefined ? undefined : { those: rest!, gave: other } });
    for (const { node, key, initial, to } of parts) {
      const q = this.temp(node);
      if (typeof key === "object" && "from" in key) {
        if (other === undefined) {
          const taken = parts.flatMap((x) => (typeof x.key === "string" ? [x.key] : [])), told = types.map((t) => this.namesOf(t)).reduce((a, b) => a.filter((k) => b.includes(k))), source = ts.isVariableDeclaration(p.parent) ? p.parent.initializer : ts.isParameter(p.parent) ? p.parent : undefined, names = parts.some((x) => typeof x.key === "object" && !("from" in x.key)) ? [] : [...new Set([...told, ...(source && types.length === 1 ? this.namesIn(source) : [])])].filter((k) => !taken.some((x) => spell(x) === k)), sh = this.shapeOf(names);
          copying(this.out(node, true), o);
          this.emit(["obj", q, sh], node);
          this.emit(["assign", q, o, taken], node);
          this.keepsNames(q, o, names, node);
        } else {
          this.emit(["arr", q], node);
          this.emit(["spread", q, there, key.from, 0], node);
          this.emit(["putElem", q, other], node);
        }
        to(q, types, from + key.from);
        continue;
      }
      const its = this.temp(node);
      if (apart !== undefined) this.emit(["copy", its, this.libraryPart(`${apart}.${key as string}`, node)], node); else if (typeof key === "string") this.emit(["get", its, there, key], node); else this.emit(["index", its, there, this.expr(key)], node);
      const raw = initial ? this.temp(node) : q;
      this.emit(["copy", raw, this.alsoPut(its, typeof key === "string" ? key : undefined, node)], node);
      if (other !== undefined) { this.emit(["copy", raw, other], node); this.emit(["assume", raw, this.undef(node), ["there", rest!], true], node); }
      if (initial) { this.emit(["assume", q, raw, ["typeof", "undefined"], false], node); this.emit(["copy", q, this.expr(initial)], node); }
      to(q, [...this.partTypes(types, array, typeof key === "string" ? key : this.typeOf(key), from), ...(initial ? [this.typeOf(initial)] : [])], 0);
    }
  }
  /** The parts of the pattern on the left of an assignment. */
  private partsOf(t: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression): Part[] {
    const part = (node: ts.Node, key: Part["key"], e: ts.Expression): Part => {
      const [target, initial] = withInitial(e);
      this.take(e, (e as Partial<ts.BinaryExpression>).operatorToken);
      return { node, key, initial, to: (q, types, from) => void this.target(target, () => q, types, from) };
    };
    if (ts.isArrayLiteralExpression(t)) return t.elements.flatMap((x, i): Part[] => {
      this.take(x);
      return ts.isOmittedExpression(x) ? [] : ts.isSpreadElement(x) ? [part(x, { from: i }, x.expression)] : [part(x, String(i), x)];
    });
    return t.properties.flatMap((x): Part[] => {
      this.take(x);
      if (ts.isShorthandPropertyAssignment(x)) { this.take(x.equalsToken); return [{ node: x, key: x.name.text, initial: x.objectAssignmentInitializer, to: (q) => void this.target(x.name, () => q) }]; }
      if (ts.isPropertyAssignment(x)) return [part(x, this.keyed(x.name), x.initializer)];
      if (ts.isSpreadAssignment(x)) return [part(x, { from: 0 }, x.expression)];
      this.refuse(x, `${kind(x)} in a pattern`);
      return [];
    });
  }
  /** The name that a pattern takes, or the expression for it. */
  private keyed(n: ts.PropertyName): string | ts.Expression {
    this.take(n);
    return this.key(n) ?? (n as ts.ComputedPropertyName).expression;
  }
  /** The types that one part of a value with one of the types may have. (For a declaration TypeScript says it itself.) `key`:
   *  a name, or the type of one that is computed. */
  private partTypes(types: readonly ts.Type[], array: boolean, key: string | ts.Type, from: number): ts.Type[] {
    const names = typeof key === "string" ? [key] : (key.isUnion() ? key.types : [key]).map((k) => (k.isStringLiteral() || k.isNumberLiteral() ? String(k.value) : ""));
    return names.flatMap((name) => this.apart(types).flatMap((t) => {
      // (what stands behind the front of a tuple has no name of its own)
      if (array && this.checker.isTupleType(t)) return this.restOf(t, Number(name) + from, Infinity);
      const own = this.memberTypes([t], (k) => k === (array ? String(Number(name) + from) : name));
      return own.length ? own : array ? this.eachTypes([t]) : [(/^\d+$/.test(name) ? t.getNumberIndexType() : undefined) ?? t.getStringIndexType() ?? []].flat();
    }));
  }
  /** Those of what iterating over the value gives. */
  private eachTypes(types: readonly ts.Type[], async = false): ts.Type[] {
    const waited = (xs: ts.Type[]): ts.Type[] => (async ? xs.map((t) => this.checker.getAwaitedType(t) ?? t) : xs);
    return this.apart(types).flatMap((t) => { const v = t.getNumberIndexType(); return v ? waited([v]) : [...(async ? this.iteration([t], true).values : []), ...waited(this.iteration([t]).values)]; });
  }
  /** The types one by one, where a value may have one or another: for a type parameter what it is in any case. */
  private apart(types: readonly ts.Type[]): ts.Type[] { return types.flatMap((t) => (t.isUnion() ? this.apart(t.types) : [this.checker.getApparentType(t)])); }
  private memberTypes(types: readonly ts.Type[], is: (name: string) => boolean): ts.Type[] {
    return this.apart(types).flatMap((t) => (t.flags & ts.TypeFlags.Any ? [t] : this.checker.getPropertiesOfType(t).filter((p) => is(p.name)).map((p) => this.checker.getTypeOfSymbolAtLocation(p, this.file))));
  }
  /** What the program's types say of iterating over a value of one of them: the types of the iterators, of what their `next()`
   *  gives (of an async one, what is waited for) and of the values in that. */
  private iteration(types: readonly ts.Type[], async = false): { iterators: ts.Type[]; results: ts.Type[]; values: ts.Type[] } {
    const gives = (from: readonly ts.Type[], is: (name: string) => boolean): ts.Type[] => this.apart(this.memberTypes(from, is)).flatMap((t) => (t.flags & ts.TypeFlags.Any ? [t] : t.getCallSignatures().map((s) => s.getReturnType())));
    const iterators = gives(types, (k) => k.startsWith(async ? "__@asyncIterator" : "__@iterator")), results = gives(iterators, (k) => k === "next").map((t) => (async ? this.checker.getAwaitedType(t) ?? t : t));
    // (what stands with `done: true` is none of them)
    const going = this.apart(results).filter((t) => !this.memberTypes([t], (k) => k === "done").some((d) => this.checker.typeToString(d) === "true"));
    return { iterators, results, values: this.memberTypes(going, (k) => k === "value") };
  }

  /** Is it the type of a class itself (`typeof C`) or of its instances, or has it such a part? */
  /** Is it a field of a class, also by a declaration in an interface of the class's name? */
  private isField(d: ts.Declaration): boolean {
    return ts.isPropertyDeclaration(d) && !ts.isAutoAccessorPropertyDeclaration(d) || ts.isParameter(d) || (ts.isPropertySignature(d) && ts.isInterfaceDeclaration(d.parent) && ((this.checker.getSymbolAtLocation(d.parent.name)?.flags ?? 0) & ts.SymbolFlags.Class) !== 0);
  }

  // ----- functions and classes -----

  /** What the place where a function stands asks of its `this`: the body's first mention of it has that type, and where it
   *  has none, the signatures there (`as`) may still have one. */
  private thisAt(n: ts.FunctionLikeDeclaration, as: readonly ts.Signature[]): number | undefined {
    const mention = (x: ts.Node): ts.Node | undefined => (x.kind === K.ThisKeyword ? x : isFunction(x) && !ts.isArrowFunction(x) || ts.isClassLike(x) ? undefined : ts.forEachChild(x, mention));
    const own = n.body && mention(n.body), by = as.flatMap((s) => thisOf(s) ?? []);
    if (own) return this.goalOf(this.typeOf(own));
    return by.length === as.length ? this.goalOf(...by.map((s) => this.checker.getTypeOfSymbolAtLocation(s, n))) : undefined;
  }

  /** `super(...)` where a function stands above the class: that is called with the instance for its `this`, and where it returns an object
   *  that is what the class makes. */
  private superFunction(c: number, self: number, args: Args, e: ts.Node): void {
    const r = this.temp(e), o = this.temp(e);
    this.emitCall(["call", r, this.aboveIs.get(c)!, self, ...args], e);
    if (this.belowUnread.has(c)) return;                    // (which gives back the instance)
    for (const t of ["object", "function"]) this.emit(["assume", o, r, ["typeof", t], true], e);
    this.emit(["define", this.classPlace(c, e), RETURNS, o], e);
  }
  /** Under any name the thing has what the library's own class above that of the program may have there: itself something from outside, or a text. */
  private hasAnything(o: number, c: number, n: ts.Node): void {
    const v = this.temp(n);
    this.emit(["copy", v, this.aboveIs.get(c)!], n);
    for (const kind of ["str", "num", "bool", "big", "sym"] as const) this.emit(["prim", v, kind], n);
    this.emit(["undef", v], n);
    this.emit(["null", v], n);
    for (const kind of ["str", "num", "big", "sym"] as const) this.emit(["defineIndex", o, this.prim(kind, n), v], n);
  }
  private belowThem(cls: Class, c: number, d: number, n: ts.Node): void {
    this.belowFunction(c, d, n);
    // (a class that says nothing of its constructor hands on what it is given)
    if (cls.ctor === null) this.classes[c]!.ctor = this.libraryCode(`${cls.name}.constructor`, 0, true, (_o, fn) => { this.superFunction(c, fn.self, [[], fn.rest!], n); this.emit(["undef", fn.ret], n); }, "nothing");
  }
  /** The class below a function finds there what it has not itself, and so do its instances in what stands under its `prototype`. */
  private belowFunction(c: number, d: number, n: ts.Node): void {
    if (this.belowUnread.has(c)) {
      // (whatever nobody knows stands under any name in the class and in its prototype, as if they had it themselves: another
      //  prototype for that would be one that a promise may have as well)
      const home = this.temp(n);
      this.emit(["home", home, c], n);
      for (const o of [home, d]) this.hasAnything(o, c, n);
      return;
    }
    const f = this.aboveIs.get(c)!, home = this.temp(n), proto = this.temp(n), some = this.temp(n), none = this.temp(n), name = this.prim("str", n);
    this.emit(["home", home, c], n);
    this.emit(["own", proto, f, "prototype"], n);
    // (another primitive throws there)
    this.emit(["assume", some, proto, ["has", "toString"], true], n);
    this.emit(["assume", none, proto, ["same", this.nullVal(n)], true], n);
    refusedWhere(this.out(n), none, "extending a function whose prototype may be null");
    this.emit(["relink", home, some], n);
    this.belowAt.set(d, [f, n]);
    for (const get of [true, false]) { const g = this.temp(n); this.emit(["accessor", g, f, null, get], n); this.emit(["accessorIndex", d, name, g, get], n); }
  }
  /** The function's number; its code is written where nothing else of the current function is. */
  private lowerFunction(n: ts.FunctionLikeDeclaration, cls?: number, fixed = false, home?: number): number {
    const id = this.fns.length, arrow = ts.isArrowFunction(n);
    const thisParam = n.parameters.find((p) => ts.isIdentifier(p.name) && p.name.text === "this"), as = this.declaredAs(n);
    const name = (n.name ? n.name.getText(this.file) : ts.isConstructorDeclaration(n) ? "constructor" : "(function)");
    const other = ts.isConstructorDeclaration(n) && this.returnsAbove(cls);      // (`this` may be what the constructor above has returned)
    const self = this.place("this", "this", thisParam ?? n, other ? undefined : thisParam ? this.goalOf(this.typeOf(thisParam)) : cls !== undefined ? (fixed ? undefined : this.classGoal(cls)) : arrow ? undefined : this.thisAt(n, as), id);
    // (what a getter gives may be said by the setter alone)
    const said = n.type ?? (ts.isGetAccessor(n) ? this.checker.getSymbolAtLocation(n.name)?.declarations?.find(ts.isSetAccessor)?.parameters[0]?.type : undefined);
    const placed = ts.isAccessor(n) ? this.placedAs(n) : undefined;      // (what it gives, or is given)
    const ret = this.place("result", "result", n, said ? this.goalOf(this.checker.getTypeFromTypeNode(said)) : as.length ? this.goalOf(...as.map((s) => s.getReturnType())) : placed ? this.goalOf(placed) : this.givenAbove(n), id);
    const makes: Makes = n.asteriskToken ? "generators" : (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n)) && !modified(n, K.AsyncKeyword) ? (this.constructs ? "objects" : "unknown") : "nothing";
    const fn: Fn = { name: cls !== undefined ? `${this.classes[cls]!.name}.${name}` : name, self, params: [], rest: null, ret, code: [], makes };
    this.fns.push(fn);
    this.at.push([]);
    this.fnOf.set(n, id);
    const settled = this.settled, inherited = this.constants(n);
    const outer = { settled, fn: this.fn, self: this.self, refined: this.refined, bounds: this.bounds, known: this.known, making: this.making, above: this.above, flow: this.flow, flowLive: this.flowLive, flowRoot: this.flowRoot, flowTryStack: this.flowTryStack, flowLocalCache: this.flowLocalCache, keptCache: this.keptCache, lastCond: this.lastCond, flowLoopStart: this.flowLoopStart, flowKnown: this.flowKnown };
    this.fn = id;
    if (!arrow) { this.self = self; this.making = ts.isConstructorDeclaration(n) ? cls : undefined; if (cls === undefined) this.above = home === undefined ? undefined : { parent: null, value: null, fixed: false, home: ["object", home] }; }
    this.refined = inherited;
    this.bounds = [];
    this.flow = new Map();
    this.flowLive = true;
    this.flowRoot = n;
    this.flowTryStack = [];
    this.flowLocalCache = new Map();
    this.keptCache = new Map();
    this.lastCond = undefined;
    this.flowLoopStart = -1;
    this.flowKnown = undefined;
    if (other) {
      this.thisOf.set(n, this.self = this.place("this", "this", n, this.classGoal(cls!), id));
      this.emit(["copy", this.self, self], n);
      this.insteadOf(this.self, cls!, this.above!.value!, n);
    }
    this.takeModifiers(n);
    if (arrow) this.take(n.equalsGreaterThanToken);
    const given: [ts.ParameterDeclaration, number][] = [];
    for (const p of n.parameters) {
      this.take(p);
      this.takeModifiers(p);
      if (p === thisParam) { this.take(p.name); continue; }
      if (!ts.isIdentifier(p.name) && ts.isParameterPropertyDeclaration(p, n)) { this.refuse(p, "a parameter property that is a pattern"); continue; }
      this.take(p.name, p.questionToken, p.dotDotDotToken);
      const q = this.place(this.textOf(p.name), "parameter", p, this.goalOf(placed && !p.type ? placed : this.typeOf(p)));
      // (what the call puts into the array for it goes there, whatever the variable has been given since)
      if (p.dotDotDotToken) {
        this.emit(["arr", fn.rest = this.temp(p)], p);
        // (as many as its type tells apart are parameters of their own, and stand in the array from its beginning on: one that is handed nothing
        //  is undefined there as well, and one that is handed behind them stands behind them)
        const front = this.inFront(this.typeOf(p)) || (this.handedOn(p) ? APART : 0);
        if (front) {
          const all = this.temp(p);
          this.emit(["arr", all, front], p);
          for (let i = 0; i < front; i++) {
            const x = this.temp(p), none = this.temp(p), few = this.temp(p), those = this.temp(p);
            fn.params.push(x);
            // (and where that is so the call may have handed over no more than those before it: then `"0" in xs` is false)
            this.emit(["assume", none, x, ["typeof", "undefined"], true], p);
            this.emit(i ? ["arr", few, i] : ["arr", few], p);
            for (const [j, y] of fn.params.slice(-i - 1, -1).entries()) this.emit(["define", few, String(j), y], p);
            this.emit(["assume", those, few, ["there", none], true], p);
            this.emit(["copy", q, those], p);
            this.emit(["define", all, String(i), x], p);
          }
          this.emit(["spread", all, fn.rest, 0, front], p);
          this.emit(["copy", q, all], p);
        } else this.emit(["copy", q, fn.rest], p);
      }
      else if (p.initializer) { const raw = this.temp(p); fn.params.push(raw); this.emit(["assume", q, raw, ["typeof", "undefined"], false], p); }
      else if (this.isTold(this.typeOf(p))) { const raw = this.temp(p); fn.params.push(this.lookedApart(raw, this.typeOf(p), () => this.finding.ofVariable(p), p, q) === raw ? q : raw); }
      else fn.params.push(q);
      given.push([p, q]);
      this.bind(p, q);
    }
    // (when all have their places: a function in a default value may use a later parameter)
    for (const [p, q] of given) {
      if (p.initializer) this.emit(["copy", q, this.expr(p.initializer)], p);
      if (!ts.isIdentifier(p.name)) this.bindName(p.name, q, p);
      else if (ts.isParameterPropertyDeclaration(p, n)) this.emit(["set", this.self, p.name.text, q], p);
    }
    const generator = this.generator, waiting = this.waiting, asyncGenerator = this.asyncGenerator;
    this.generator = this.waiting = undefined;
    this.asyncGenerator = false;
    if (modified(n, K.AsyncKeyword) && n.asteriskToken) {
      // (as a generator's, and what its object gives is a promise)
      this.take(n.asteriskToken, ...(ts.getModifiers(n) ?? []));
      this.generator = this.temp(n);
      this.asyncGenerator = true;
      this.emit(["new", this.generator, this.libraryClass(ASYNC_GENERATOR), []], n);
      this.emit(["copy", ret, this.generator], n);
    } else if (modified(n, K.AsyncKeyword)) {
      // (what the call gives is a promise, which what the body returns settles. The body runs until its first `await` at
      //  once, and the rest later, which here is in any case)
      this.take(...(ts.getModifiers(n) ?? []));
      const p = this.temp(n), resolve = this.temp(n), reject = this.temp(n);
      this.emit(["new", p, this.libraryClass(PROMISE), []], n);
      this.emit(["get", resolve, p, RESOLVE], n);
      this.emit(["get", reject, p, REJECT], n);
      this.waiting = { p, resolve, reject };
      this.emit(["copy", ret, p], n);
    } else if (n.asteriskToken) {
      // (what the call gives is the generator's object; the body runs when that is asked for more, which here is in any case)
      this.take(n.asteriskToken);
      this.generator = this.temp(n);
      this.emit(["new", this.generator, this.libraryClass(GENERATOR), []], n);
      this.emit(["copy", ret, this.generator], n);
    }
    const body = n.body;
    if (!body) this.emit(["norule", "a function without a body"], n);
    else if (ts.isBlock(body)) { this.take(body); this.block(body.statements); const later = this.generator !== undefined || this.waiting !== undefined; if (!this.leaves(body)) { const last = later ? this.temp(body) : ret; this.emitFallthrough(body, last); if (later) this.returned(last, body); } else if (!later && !returns(body)) this.resultless.add(ret); }
    else this.returned(this.expr(body), body);
    this.generator = generator;
    this.waiting = waiting;
    this.asyncGenerator = asyncGenerator;
    ({ settled: this.settled, fn: this.fn, self: this.self, refined: this.refined, bounds: this.bounds, known: this.known, making: this.making, above: this.above, flow: this.flow, flowLive: this.flowLive, flowRoot: this.flowRoot, flowTryStack: this.flowTryStack, flowLocalCache: this.flowLocalCache, keptCache: this.keptCache, lastCond: this.lastCond, flowLoopStart: this.flowLoopStart, flowKnown: this.flowKnown } = outer);
    return id;
  }

  /** Emits the implicit `return undefined` at the end of a function body, guarded by unmatched discriminant values
   *  when control can only fall off the end via exhaustive constant `switch` statement(s) without `default`. */
  private emitFallthrough(body: ts.Block, ret: number): void {
    interface SwitchExit { sw: ts.SwitchStatement; disc: number; consts: (number | string | boolean)[] }
    const collect = (s: ts.Statement): SwitchExit[] | null => {
      if (this.leaves(s)) return [];
      if (ts.isBlock(s)) {
        for (const st of s.statements) if (this.leaves(st)) return [];
        const last = s.statements[s.statements.length - 1];
        return last ? collect(last) : null;
      }
      if (ts.isIfStatement(s)) {
        const a = collect(s.thenStatement);
        if (a === null || !s.elseStatement) return null;
        const b = collect(s.elseStatement);
        return b === null ? null : [...a, ...b];
      }
      if (ts.isSwitchStatement(s)) {
        const clauses = s.caseBlock.clauses;
        if (!clauses.length || !clauses.every(ts.isCaseClause)) return null;
        if (clauses.some((c, i) => [...this.waysOfAll(c.statements).keys()].some((k) => k !== "" || i === clauses.length - 1))) return null;
        const disc = this.valueOf.get(s.expression);
        if (disc === undefined) return null;
        const consts: (number | string | boolean)[] = [];
        for (const c of clauses) {
          const ce = bare(c.expression);
          const v = ce.kind === K.TrueKeyword ? true : ce.kind === K.FalseKeyword ? false : this.constantOf(ce);
          if (v === undefined || (typeof v === "number" && !Number.isFinite(v))) return null;
          consts.push(v);
        }
        return [{ sw: s, disc, consts }];
      }
      return null;
    };
    const guards = collect(body);
    if (!guards || !guards.length) { this.emit(["undef", ret], body); return; }
    for (const { sw, disc, consts } of guards) {
      let rest = disc;
      for (const val of consts) {
        const k = this.temp(sw), next = this.temp(sw);
        this.emit(["const", k, typeof val === "number" ? "num" : typeof val === "string" ? "str" : "bool", String(val)], sw);
        this.emit(["assume", next, rest, ["same", k], false], sw);
        rest = next;
      }
      this.emit(["assume", ret, this.undef(body), ["there", rest], true], body);
    }
  }

  /** What was tested and holds in a function written here, whenever that runs: of the variables that are never assigned. (Of a
   *  property nothing is known there: it has another place in each function.) */
  private constants(scope: ts.Node): Refined[] {
    const out = this.refined.filter((r) => !this.assignments(r.place).length), settled: number[] = [];
    if (this.flow) {
      const seen = new Set(out.map((r) => r.place));
      for (const [q, fe] of this.flow) {
        if (seen.has(q) || this.pathOf.has(q) || !this.isRead(q, [scope])) continue;
        if (this.assignments(q).length) { if (this.settles(q, scope)) settled.push(q); else continue; }
        out.push({ place: q, copy: this.materializeFlow(q, fe, scope), until: Infinity, from: 0, tests: [], region: [scope], chosen: false, tells: false });
      }
    }
    if (settled.length) this.settled = new Set([...this.settled, ...settled]);
    return out;
  }
  /** Has the variable, whenever the function `f` is made here, what it will have for good? Only the function here assigns it, then, and has done so
   *  before: in a statement in front of the one that has `f` in it, and no loop goes round both but one that has the variable anew each time.
   *  (`let x = m.get(k); if (!x) m.set(k, x = []); return () => x.length;`. A declaration is there before the statements in front of it have run.) */
  private settles(q: number, f: ts.Node): boolean {
    const d = this.declaredAt.get(q), whole = d && ts.isBindingElement(d) ? ts.walkUpBindingElementsAndPatterns(d) : d;
    if (!whole || !this.isFlowLocal(q) || !(ts.isArrowFunction(f) || ts.isFunctionExpression(f) || (isFunction(f) && ts.isObjectLiteralExpression(f.parent)))) return false;
    if (!ts.isParameter(whole) && !(ts.isVariableDeclaration(whole) && ts.getCombinedNodeFlags(whole) & ts.NodeFlags.BlockScoped)) return false;
    return this.assignments(q).every((a) => {
      if (a.pos >= f.pos) return false;
      let p = a;
      while (!inside(f, p.parent)) p = p.parent;
      const both = p.parent;
      if (!(ts.isBlock(both) || ts.isSourceFile(both) || ts.isModuleBlock(both) || ts.isCaseOrDefaultClause(both) || ts.isCaseBlock(both) || ts.isTryStatement(both) || (ts.isIfStatement(both) && both.expression === p))) return false;
      return !ts.findAncestor(both, (l) => l === this.flowRoot ? "quit" : ts.isIterationStatement(l, false) && !inside(whole, l.statement) && !((ts.isForOfStatement(l) || ts.isForInStatement(l)) && inside(whole, l.initializer)));
    });
  }

  /** May an instance of the class, or of one below it, find an accessor under the name? */
  private hasAccessor(n: ts.ClassLikeDeclaration, k: string): boolean {
    const id = this.classOf.get(n)!, mine = this.copiesOf(id);
    if (this.relinks || this.returnsAbove(id)) return this.accessors.has(k);
    return this.looseAccessors.has(k) || (this.classAccessors.get(k) ?? []).some((c) => this.copiesOf(this.classOf.get(c)!).some((b) => mine.some((a) => this.isBelow(a, b) || this.isBelow(b, a))));
  }
  /** Where `accessor k` of the class is all that an instance of it, or of one below it, can have under the name: what that keeps its value under. */
  private pairAlone(n: ts.ClassLikeDeclaration, k: string): string | undefined {
    const m = n.members.find((m) => ts.isAutoAccessorPropertyDeclaration(m) && !modified(m, K.StaticKeyword) && this.nameOf(m.name) === k) as ts.AutoAccessorPropertyDeclaration | undefined, id = this.classOf.get(n)!, mine = this.copiesOf(id);
    if (!m || this.relinks || this.returnsAbove(id) || this.looseAccessors.has(k) || this.membersOf(n).has(k)) return undefined;
    return this.classAccessors.get(k)!.some((c) => c !== n && this.copiesOf(this.classOf.get(c)!).some((b) => mine.some((a) => this.isBelow(a, b) || this.isBelow(b, a)))) ? undefined : this.behindAccessor(m);
  }
  /** The class of the program that `new` makes an instance of there, where it is the same one each time. */
  private strictClass(e: ts.Expression): ts.ClassLikeDeclaration | undefined {
    e = bare(e);
    const c = this.classNamed(e), s = ts.isIdentifier(e) ? this.symbol(e) : undefined;
    return c === undefined || this.copies.has(c) || (s && this.assigned.has(key(s))) ? undefined : this.decls[c];
  }
  /** Which of its fields does each instance of the class have before any code can look at it? The constructor, with those above, stores
   *  them one after the other as long as what is being made goes nowhere, or only into its own fields. */
  private born(n: ts.ClassLikeDeclaration): ReadonlySet<string> {
    let names = this.bornOf.get(n);
    if (!names) {
      this.bornOf.set(n, new Set());                       // (a class can extend itself)
      this.bornOf.set(n, names = this.constructing(n, new Map(), []).names);
    }
    return names;
  }
  /** Which names does the class itself have before anything can look at it? Its methods and accessors, and those of its fields that get their
   *  values one after the other, as long as none of these does anything with the class. (Outside of it nobody can name it before it is done.) */
  private staticsOf(n: ts.ClassLikeDeclaration): { names: ReadonlySet<string>; shown: boolean } {
    const names = new Set<string>(), holding = new Set<string>(), called = new Set<string>(), there = new Set<string>(), of = (m: ts.ClassElement): string | undefined => m.name && this.nameOf(m.name);
    const fixed = n.members.filter((m) => modified(m, K.StaticKeyword) || ts.isClassStaticBlockDeclaration(m));
    for (const m of fixed) if ((ts.isMethodDeclaration(m) && m.body) || ts.isAccessor(m) || ts.isAutoAccessorPropertyDeclaration(m)) {
      const k = of(m);
      if (k === undefined) continue;
      called.add(k);
      if (!ts.isSetAccessor(m)) names.add(k);
    }
    /** (`own`: `this` is the class there.) */
    const itself = (e: ts.Node, own: boolean): boolean => ((e.kind === K.ThisKeyword || e.kind === K.SuperKeyword) && own) || (ts.isIdentifier(e) && e.text === n.name?.text);
    // (inside a class `this` may still be this one: where that says what it extends)
    const within = (e: ts.Node, own: boolean): boolean => own && (!isFunction(e) || ts.isArrowFunction(e));
    const mentions = (e: ts.Node, own: boolean): boolean => itself(e, own) || (ts.forEachChild(e, (c) => mentions(c, within(e, own))) ?? false);
    const around = (e: ts.Node): ts.Node => (isAround(e.parent) ? around(e.parent) : e);
    const asked = (p: ts.Node): p is ts.PropertyAccessExpression | ts.ElementAccessExpression => ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p);
    const nameIn = (p: ts.PropertyAccessExpression | ts.ElementAccessExpression): string | undefined => (ts.isPropertyAccessExpression(p) ? this.nameOf(p.name) : this.named(p.argumentExpression));
    /** Does nothing in it do anything with the class but read what that has, where this does not lead back to it? */
    const quiet = (e: ts.Node, own: boolean): boolean => {
      if (!mentions(e, own)) return true;
      if (!itself(e, own)) return !ts.forEachChild(e, (c) => !quiet(c, within(e, own)));
      const it = around(e), p = it.parent, k = asked(p) && p.expression === it && e.kind !== K.SuperKeyword ? nameIn(p) : undefined;
      if (k === undefined || !names.has(k) || holding.has(k) || called.has(k)) return false;
      const of = around(p), g = of.parent;
      return !((ts.isCallExpression(g) && g.expression === of) || ts.isTaggedTemplateExpression(g));
    };
    /** Does it do no more than to give something that holds the class? */
    const keeps = (e: ts.Expression): boolean => {
      e = bare(e);
      if (itself(e, true) && e.kind !== K.SuperKeyword || ts.isArrowFunction(e) || ts.isFunctionExpression(e)) return true;
      if (ts.isArrayLiteralExpression(e)) return e.elements.every((x) => !ts.isSpreadElement(x) && (quiet(x, true) || keeps(x)));
      if (ts.isObjectLiteralExpression(e)) return e.properties.every((x) => ts.isPropertyAssignment(x) && !ts.isComputedPropertyName(x.name) && !isPrototype(x.name) && (quiet(x.initializer, true) || keeps(x.initializer)));
      return ts.isNewExpression(e) && itself(bare(e.expression), true) && (e.arguments ?? []).every((x) => quiet(x, true)) && this.buildsAlone(n, mentions);
    };
    const store = (k: string | undefined, e: ts.Expression): boolean => {
      if (!quiet(e, true)) { if (k === undefined || !keeps(e)) return false; holding.add(k); }
      if (k !== undefined) names.add(k);
      return true;
    };
    const run = (s: ts.Statement): boolean => {
      if (ts.isBlock(s)) return s.statements.every(run);
      const e = ts.isExpressionStatement(s) ? bare(s.expression) : undefined;
      const to = e && ts.isBinaryExpression(e) && e.operatorToken.kind === K.EqualsToken ? bare(e.left) : undefined;
      if (e && ts.isBinaryExpression(e) && to && asked(to) && itself(bare(to.expression), true) && to.expression.kind !== K.SuperKeyword) {
        const k = nameIn(to);
        // (an accessor that it inherits would take the value, unless the class has a field there)
        return k !== undefined && (there.has(k) || !this.looseAccessors.has(k)) && store(k, e.right);
      }
      return quiet(s, true);
    };
    // (its decorators are given the class itself, and those of its members what these are: that may name it)
    if (decoratorsOf(n).length || this.adds.has(n.pos) || n.members.some((m) => this.adds.has(m.pos)) || n.members.some((m) => decoratorsOf(m).length > 0 && namesWithin(m, (e) => e.text === n.name?.text))) return { names: new Set(), shown: true };
    let shown = false;                                               // (or asked for what it has not got yet)
    for (const m of fixed) {
      if (ts.isClassStaticBlockDeclaration(m)) { shown ||= !m.body.statements.every(run); continue; }
      if (!ts.isPropertyDeclaration(m) || isOnlySaid(m)) continue;
      const k = ts.isAutoAccessorPropertyDeclaration(m) ? this.behindAccessor(m) : of(m);
      if (k !== undefined) there.add(k);
      // (one without a value is undefined from then on, whatever it was)
      if (!m.initializer) { if (k !== undefined) names.delete(k); continue; }
      shown ||= !store(k, m.initializer);
    }
    return { names: new Set([...names].filter((k) => !namesElement(k))), shown };
  }
  /** Where may the class be asked for by its name while it is made, though it is nothing by then? What a private member of its instances names it by,
   *  and then everything in it, TypeScript's own translation keeps in a variable that gets the class when that is done. */
  private namedTooEarly(n: ts.ClassLikeDeclaration, shown: boolean): ts.Node | undefined {
    const itself = n.name && this.checker.getSymbolAtLocation(n.name);
    const named = (e: ts.Node, into: boolean): ts.Node | undefined => (ts.isIdentifier(e) && e !== n.name && e.text === n.name?.text && this.checker.getSymbolAtLocation(e) === itself && !ts.isPartOfTypeNode(e) ? e : !into && isFunction(e) ? undefined : ts.forEachChild(e, (c) => named(c, into)));
    // (a class with decorators is translated in another way)
    if (!itself || isDecorated(n) || !n.members.some((m) => m.name && ts.isPrivateIdentifier(m.name) && !modified(m, K.StaticKeyword) && !ts.isAutoAccessorPropertyDeclaration(m) && named(m, true))) return undefined;
    for (const m of n.members) if (ts.isClassStaticBlockDeclaration(m) || (ts.isPropertyDeclaration(m) && modified(m, K.StaticKeyword) && m.initializer)) { const at = named(ts.isPropertyDeclaration(m) ? m.initializer! : m, false); if (at) return at; }
    return shown ? n.name : undefined;
  }
  /** Does making an instance of the class show nobody that, nor ask the class for anything? */
  private buildsAlone(n: ts.ClassLikeDeclaration, mentions: (e: ts.Node, own: boolean) => boolean): boolean {
    if (extendedBy(n) || !this.constructing(n, new Map(), []).whole) return false;
    // (an accessor, or `constructor`, of an instance that is not done is asked for in no constructor that is whole)
    const asks = (e: ts.Node): boolean => (ts.isPropertyAccessExpression(e) && e.expression.kind === K.ThisKeyword && this.isMethod(n, this.nameOf(e.name)!))
      || ts.isMetaProperty(e) || (ts.forEachChild(e, asks) ?? false);
    return n.members.every((m) => (ts.isConstructorDeclaration(m) || (ts.isPropertyDeclaration(m) && !modified(m, K.StaticKeyword)) ? !mentions(m, false) && !asks(m) : true));
  }
  /** What the constructor of the class does, with those above, until what it makes goes somewhere. (`whole`: it never does. Then what
   *  it has been given goes nowhere else than into its fields either.) `given`: which of its arguments are such things themselves,
   *  or hold them. */
  private constructing(n: ts.ClassLikeDeclaration, given: ReadonlyMap<number, Growing | null>, around: readonly ts.ClassLikeDeclaration[]): Constructed {
    const up = extendedBy(n), theirs = up && this.libraryName(up), above = up && theirs === undefined ? this.classNamed(up) : undefined, over = above === undefined ? undefined : this.decls[above];
    const lib = theirs !== undefined && this.madeAlone(n, theirs) ? classDef(theirs) : undefined;
    if ((up && !over && !lib) || around.includes(n) || around.length > 8) return { of: n, names: new Set(), holding: new Set(), whole: false };
    const ctor = n.members.find((m): m is ts.ConstructorDeclaration => ts.isConstructorDeclaration(m) && m.body !== undefined), ss = ctor?.body!.statements ?? [], inside = [...around, n];
    const params = new Map<ts.Declaration | undefined, Growing | null>();
    const stands = (it: Growing | null): Stands => (e) => {
      if (e.kind === K.ThisKeyword) return it;
      // (`this.p` has the declaration of a parameter `p` that is a property)
      if (!given.size || !ts.isIdentifier(e) || (ts.isPropertyAccessExpression(e.parent) && e.parent.name === e)) return undefined;
      if (e.text === "arguments") return null;
      const s = this.symbol(e);
      return s && params.get(key(s));
    };
    let whole = true;
    for (const [j, p] of ctor?.parameters.entries() ?? []) {
      if ([...given.keys()].some((i) => i === j || (i > j && p.dotDotDotToken))) { if (ts.isIdentifier(p.name) && !p.dotDotDotToken) params.set(p, given.get(j)!); else whole = false; }
      // (nothing is there yet where the parameters get their values, or above `super(...)`)
      for (const e of [p.initializer, ts.isIdentifier(p.name) ? undefined : p.name]) if (e && !this.harmless(e, stands(null))) whole = false;
    }
    const first = up && ctor ? ss.findIndex((s) => ts.isExpressionStatement(s) && ts.isCallExpression(s.expression) && s.expression.expression.kind === K.SuperKeyword) : -1;
    if (!ss.slice(0, Math.max(first, 0)).every((s) => this.harmless(s, stands(null)))) whole = false;
    const handed = !ctor ? given : first < 0 ? undefined : this.whatIsHanded(((ss[first] as ts.ExpressionStatement).expression as ts.CallExpression).arguments, stands(null), inside);
    const base = over ? this.constructing(over, handed ?? new Map(), inside) : lib && { of: n, names: new Set(lib.born), holding: new Set<string>(), whole: handed?.size === 0 };
    // (`this` is nothing until `super(...)` is done: whatever that is given, all that the class above stores is there then)
    const it: Constructed = { of: n, names: new Set(over ? this.born(over) : lib?.born), holding: new Set(base?.holding), whole: whole && (!base || (base.whole && handed !== undefined)) };
    // (what a method's decorator has added with `addInitializer` is given the instance before that has its first field)
    if (this.adds.has(n.pos)) it.whole = false;
    /** `defined`: nothing runs a setter there. */
    const store = (st: Constructed, k: string | undefined, e: ts.Expression | undefined, defined: boolean): void => {
      if (k !== undefined && !defined) k = this.pairAlone(n, k) ?? k;
      if (k === undefined || (!defined && this.hasAccessor(n, k)) || this.isMethod(n, k)) st.whole = false;
      const atOnce = e && this.stepsAtOnce(e), f = atOnce && bare((bare(e) as ts.NewExpression).arguments![0]!);
      if (f && ts.isArrowFunction(f)) {
        // (a private field that is not there yet throws)
        const stops = atOnce!.some((x) => {
          const to = x && bare(x.left), other = !to || !ts.isPropertyAccessExpression(to) || to.expression.kind !== K.ThisKeyword || defined && ts.isPrivateIdentifier(to.name);
          if (!other) store(st, this.nameOf(to.name), x!.right, false);
          return other;
        });
        if (stops && !this.harmless(f.body, stands(st))) st.whole = false;
      }
      else if (e && st.whole && !this.harmless(e, stands(st))) if (this.onlyKeeps(e, stands(st), inside)) st.holding.add(k!); else st.whole = false;
      if (st.whole) st.names.add(k!);
    };
    // (a parameter that is a property is there, and undefined, before the fields get their values)
    const properties = (ctor?.parameters ?? []).flatMap((p) => (ts.isParameterPropertyDeclaration(p, p.parent) ? [[(p.name as ts.Identifier).text, p] as const] : []));
    for (const [k] of properties) it.names.delete(k);
    for (const m of n.members) if (ts.isPropertyDeclaration(m) && !modified(m, K.StaticKeyword) && !isOnlySaid(m)) {
      const k = ts.isAutoAccessorPropertyDeclaration(m) ? this.behindAccessor(m) : this.nameOf(m.name);
      // (a field without a value is there, and undefined, also where the class above has stored something under the name)
      if (this.adds.has(m.pos)) it.whole = false;
      if (m.initializer || k === undefined || decoratorsOf(m).length) store(it, k, m.initializer, true); else it.names.delete(k);
    }
    for (const [k, p] of properties) { store(it, k, undefined, false); if (params.has(p)) it.holding.add(k); }
    const walk = (s: ts.Statement, st: Constructed): void => {
      if (!st.whole) return;
      if (ts.isBlock(s)) { for (const x of s.statements) walk(x, st); return; }
      if (ts.isIfStatement(s)) {
        st.whole = this.harmless(s.expression, stands(st));
        const [a, b] = [s.thenStatement, s.elseStatement].map((x) => { const own = { ...st, names: new Set(st.names), holding: new Set(st.holding) }; if (x) walk(x, own); return own; }) as [Constructed, Constructed];
        st.names = new Set([...a.names].filter((k) => b.names.has(k)));
        st.holding = new Set([...a.holding, ...b.holding]);
        st.whole = a.whole && b.whole;
        return;
      }
      const by = ts.isExpressionStatement(s) ? bare(s.expression) : undefined, e = by && ts.isBinaryExpression(by) && by.operatorToken.kind === K.EqualsToken ? by : undefined, to = e && bare(e.left);
      if (e && to && ts.isPropertyAccessExpression(to) && to.expression.kind === K.ThisKeyword) store(st, this.nameOf(to.name), e.right, false);
      else st.whole = this.harmless(s, stands(st)) && !leavesInside(s);
    };
    for (const s of ss.slice(first + 1)) walk(s, it);
    return it;
  }
  /** Does the constructor of the library's class above show nobody what it makes? A collection puts what it is given into itself by a
   *  method, which may be the class's own, or that of one below it. */
  private madeAlone(n: ts.ClassLikeDeclaration, above: string): boolean {
    if (!MADE_ALONE.has(above)) return false;
    const by = MADE_ALONE.get(above);
    if (by === undefined) return true;
    if (!this.allowBornMethods || this.protoIndexed) return false;
    this.usesMethods = true;
    return !this.membersOf(n).has(by) && !this.hasAccessor(n, by);
  }
  /** Does the expression do nothing with what is being made but give something that holds it: that itself, a function, or an instance of
   *  a class whose constructor does no more? */
  private onlyKeeps(e: ts.Expression, stands: Stands, around: readonly ts.ClassLikeDeclaration[]): boolean {
    e = bare(e);
    if (stands(e) !== undefined || ts.isArrowFunction(e) || ts.isFunctionExpression(e)) return true;
    const c = ts.isNewExpression(e) ? this.strictClass(e.expression) : undefined, given = c && this.whatIsHanded((e as ts.NewExpression).arguments ?? [], stands, around);
    return given !== undefined && this.constructing(c!, given, around).whole;
  }
  /** Which of the arguments are what is being made, or hold it. undefined: something else is done with it there. */
  private whatIsHanded(args: readonly ts.Expression[], stands: Stands, around: readonly ts.ClassLikeDeclaration[]): ReadonlyMap<number, Growing | null> | undefined {
    const out = new Map<number, Growing | null>();
    for (const [j, a] of args.entries()) if (!this.harmless(a, stands)) { if (!this.onlyKeeps(a, stands, around)) return undefined; out.set(j, stands(bare(a)) ?? null); }
    return out.size && args.some(ts.isSpreadElement) ? undefined : out;
  }
  /** Does nothing in it take what is being made anywhere, or ask that for something that it may not have yet, or that holds it?
   *  (A function runs later, when a class below may have taken away again what is there now.) `asked`: the methods of one such thing that are being
   *  looked at, where the expression stands in one of them. */
  private harmless(e: ts.Node, stands: Stands, asked?: Set<ts.Node>): boolean {
    if (ts.isClassLike(e) || e.kind === K.SuperKeyword) return false;
    const it = stands(e);
    if (it === undefined) { const within: Stands = isFunction(e) ? (n) => stands(n) && null : stands; return !ts.forEachChild(e, (c) => !this.harmless(c, within, asked)); }
    const p = e.parent, k = ts.isPropertyAccessExpression(p) && p.expression === e ? this.nameOf(p.name) : undefined;
    if (it === null || k === undefined || this.hasAccessor(it.of, k)) return false;
    let of: ts.Node = p;
    while (isAround(of.parent)) of = of.parent;
    const g = of.parent;
    if ((ts.isCallExpression(g) && g.expression === of) || ts.isTaggedTemplateExpression(g)) return this.isMethod(it.of, k) && this.membersOf(it.of).get(k)!.every((m) => ts.isMethodDeclaration(m) && this.harmlessMethod(m, it, asked ?? new Set()));
    return (it.names.has(k) && !it.holding.has(k)) || (ts.isBinaryExpression(g) && g.left === of && g.operatorToken.kind === K.EqualsToken && !this.isMethod(it.of, k));
  }
  /** The same of what a method does when it is called for that. (Whether a class can have got another one is known at the end.) */
  private harmlessMethod(m: ts.MethodDeclaration, it: Growing, asked: Set<ts.Node>): boolean {
    if (!this.allowBornMethods || this.protoIndexed) return false;
    this.usesMethods = true;
    if (asked.has(m)) return true;                         // (what else it does is being looked at)
    asked.add(m);
    return [...m.parameters, m.body!].every((x) => this.harmless(x, (n) => (n.kind === K.ThisKeyword ? it : undefined), asked));
  }
  private isMethod(n: ts.ClassLikeDeclaration, k: string): boolean { return this.membersOf(n).get(k)?.some(ts.isMethodDeclaration) === true; }
  /** What an instance of the class, or of one below it, may have under a name: the fields, and the methods. (Of those above the class
   *  only the nearest.) */
  private membersOf(n: ts.ClassLikeDeclaration): ReadonlyMap<string, readonly ts.Declaration[]> {
    let out = this.membersOfClass.get(n);
    if (out) return out;
    this.membersOfClass.set(n, out = new Map());
    const mine = this.copiesOf(this.classOf.get(n)!), above = new Set(mine.flatMap((c) => this.upFrom(c)).reverse().map((c) => this.decls[c]));
    const below = [...this.classOf].flatMap(([d, id]) => (ts.isClassLike(d) && !above.has(d) && this.copiesOf(id).some((c) => mine.some((of) => this.isBelow(c, of))) ? [d] : []));
    for (const d of [...above, ...below]) for (const m of d?.members ?? []) {
      if (ts.isConstructorDeclaration(m)) for (const p of m.parameters) { if (ts.isParameterPropertyDeclaration(p, m)) push(out, (p.name as ts.Identifier).text, p); }
      const k = m.name && !modified(m, K.StaticKeyword) && (ts.isPropertyDeclaration(m) && !ts.isAutoAccessorPropertyDeclaration(m) || (ts.isMethodDeclaration(m) && m.body)) ? this.nameOf(m.name) : undefined;
      if (k !== undefined) out.set(k, [...(out.get(k) ?? []).filter((x) => !(ts.isMethodDeclaration(x) && above.has(d) && mine.length === 1)), m]);
    }
    return out;
  }
  /** What stands where a class extends the expression. Of a property (`N.C`) only what somebody has put there: where there is none
   *  yet it is undefined, and that throws. (Not null, which could be extended, and which is the same value here.) */
  private extendable(e: ts.Expression): number {
    const v = this.expr(e), x = bare(e), of = ts.isPropertyAccessExpression(x) && !ts.isOptionalChain(x) ? this.valueOf.get(x.expression) : undefined, k = of === undefined ? undefined : this.nameOf((x as ts.PropertyAccessExpression).name);
    if (of === undefined || k === undefined || this.accessors.has(k) || this.libraryPath(x) !== undefined) return v;
    const d = this.temp(e), other = this.temp(e), up = this.temp(e), some = this.temp(e), there = this.temp(e);
    this.emit(["own", d, of, k], e);
    if (ts.isPrivateIdentifier((x as ts.PropertyAccessExpression).name)) return d;      // (which nothing inherits, and where there is none that throws)
    // (which stands in what the program has made as an object, and is not found in anything above it)
    this.emit(["protoOf", up, of], e);
    this.emit(["assume", there, of, ["has", "toString"], true], e);
    this.emit(["assume", other, there, ["made", "literal"], false], e);
    this.emit(["assume", some, up, ["has", "toString"], true], e);
    this.emit(["assume", other, some, ["made", "shared"], false], e);
    refusedWhere(this.out(e), other, "extending what is found elsewhere than in an object of the program's");
    return d;
  }
  /** The decorators of the class, or of one of its members, are worked out where that stands: what is called, and for what (`@a.b` is called for `a`). */
  private decorating(n: ts.Node): readonly Decorating[] {
    const leaves = (e: ts.Node): boolean => e.kind === K.SuperKeyword || ts.isPrivateIdentifier(e) || ts.isIdentifier(e) && e.text === "arguments" || !isFunction(e) && (ts.isAwaitExpression(e) || ts.isYieldExpression(e)) || (ts.forEachChild(e, (c) => leaves(c) || undefined) ?? false);
    return decoratorsOf(n).map((at) => {
      this.take(at);
      const e = at.expression, c = bare(e);
      if (leaves(e)) return { f: this.refuse(e, "`super`, `arguments`, `await`, `yield` or a private name in a decorator"), on: this.undef(at), at };
      const f = this.expr(e);
      if (!ts.isPropertyAccessExpression(c) && !ts.isElementAccessExpression(c)) return { f, on: this.undef(at), at };
      const on = this.valueOf.get(c.expression), own = this.temp(at), bound = this.temp(at), its = this.temp(at);
      if (on === undefined) return { f: this.refuse(e, "a decorator taken from the library, an enum or `globalThis`"), on: f, at };
      // (it is bound by the function's own `bind`)
      this.emit(["assume", own, f, ["made", "function"], true], at);
      this.emit(["own", bound, own, "bind"], at);
      this.emit(["assume", its, bound, ["typeof", "undefined"], false], at);
      refusedWhere(this.out(at), its, "a decorator with a `bind` of its own");
      return { f, on, at };
    });
  }
  /** What TypeScript's translation does with them (`__esDecorate`): the last is called first, with what stands there by then (`now`) and with a new object that tells it of
   *  that. What it adds is run later (`added`), and what it gives is up to `took`. */
  private decorate(by: readonly Decorating[], kind: string, says: (at: ts.Node) => [string, number][], added: number, now: (at: ts.Node) => number, took: (r: number, at: ts.Node) => void): void {
    for (const { f, on, at } of [...by].reverse()) {
      const r = this.temp(at), add = this.temp(at);
      this.emit(["fn", add, this.libraryCode(MADE, 1, false, (o, { params: [g], ret }) => {
        const its = o.temp();
        o.emit(["assume", its, g!, ["typeof", "function"], true]);
        o.emit(["copy", added, its]);
        o.emit(["undef", ret]);
      }, "objects")], at);
      const told = this.objectWith([["kind", this.constant("str", kind, at)], ...says(at), ["addInitializer", add], ["metadata", this.undef(at)]], at);
      this.emit(["call", r, f, on, [now(at), told]], at);
      took(r, at);
    }
  }
  private objectWith(all: readonly (readonly [string, number])[], n: ts.Node): number {
    const d = this.temp(n);
    this.emit(["obj", d, this.shapeOf(all.map(([k]) => k))], n);
    for (const [k, v] of all) this.emit(["define", d, k, v], n);
    return d;
  }
  /** What a decorator is told of the member: how it is called, and functions that ask an object for that. */
  private toldOf(m: ts.ClassElement, k: string | undefined, i: number | undefined): (at: ts.Node) => [string, number][] {
    const name = m.name!, own = ts.isPrivateIdentifier(name), called = this.temp(name), bool = (b: boolean): number => this.constant("bool", String(b), m);
    if (i === undefined && ts.isComputedPropertyName(name)) i = this.expr(name.expression);
    if (i === undefined) this.emit(["const", called, "str", own ? name.text : k!], name);
    else {
      const rest = this.temp(name), text = this.temp(name);
      this.emit(["assume", called, i, ["typeof", "symbol"], true], name);
      this.emit(["assume", rest, i, ["typeof", "symbol"], false], name);
      this.emit(k === undefined ? ["prim", text, "str"] : ["const", text, "str", k], name);
      this.emit(["assume", called, text, ["there", rest], true], name);
    }
    const asks = (params: number, body: (o: Out, args: number[], d: number) => void): number => { const t = this.temp(m); this.emit(["fn", t, this.out(m).code(params, body)], m); return t; };
    const access: [string, number][] = [["has", asks(1, (o, _, d) => { o.emit(["prim", d, "bool"]); })]];
    if (!ts.isSetAccessor(m)) access.push(["get", asks(1, (o, [x], d) => { o.emit(k === undefined ? ["index", d, x!, i!] : ["get", d, x!, k]); })]);
    if (!ts.isGetAccessor(m) && !ts.isMethodDeclaration(m)) access.push(["set", asks(2, (o, [x, v], d) => { o.emit(k === undefined ? ["setIndex", x!, i!, v!] : ["set", x!, k, v!]); o.emit(["undef", d]); })]);
    return (at) => [["name", called], ["static", bool(modified(m, K.StaticKeyword))], ["private", bool(own)], ["access", this.objectWith(access, at)]];
  }
  /** The function that a decorator gives, and what there is where it gives none. (Anything else throws.) */
  private gaveOf(r: number, at: ts.Node): Gave {
    const f = this.temp(at), none = this.temp(at);
    this.emit(["assume", f, r, ["typeof", "function"], true], at);
    this.emit(["assume", none, r, ["typeof", "undefined"], true], at);
    return { f, none };
  }
  /** That, or what stood there before. */
  private inPlaceOf(now: number, { f, none }: Gave, at: ts.Node): number {
    const d = this.temp(at);
    this.emit(["copy", d, f], at);
    this.emit(["assume", d, now, ["there", none], true], at);
    return d;
  }
  private firstOf(m: ts.PropertyDeclaration, by: readonly Decorating[], k: string | undefined, i: number | undefined, added: number): readonly Gave[] {
    const first: Gave[] = [];
    if (by.length) this.decorate(by, "field", this.toldOf(m, k, i), added, (at) => this.undef(at), (r, at) => { first.unshift(this.gaveOf(r, at)); });
    return first;
  }
  /** What a field begins with, after the functions that its decorators have given for that: the first one's is called first. */
  private begun(v: number, first: readonly Gave[], self: number, m: ts.Node): number {
    for (const { f, none } of first) {
      const d = this.temp(m);
      this.added.push([m.pos, f]);
      this.emit(["call", d, f, self, [v]], m);
      this.emit(["assume", d, v, ["there", none], true], m);
      v = d;
    }
    return v;
  }
  /** Writes the class, and gives the place of its value. */
  private classLike(n: ts.ClassLikeDeclaration): number {
    const id = this.classOf.get(n)!, cls = this.classes[id]!, s = n.name && this.checker.getSymbolAtLocation(n.name);
    // (where the program assigns its name, what is put on the class is not put on whatever else stands there)
    const name = s && this.variable(s), d = name !== undefined && !this.assigned.has(key(s!)) ? name : this.temp(n);
    this.takeModifiers(n);
    this.take(n.name);
    if (isDecorated(n) && this.proxies) this.emit(["norule", "decorators in a program that makes proxies"], n);
    if (isDecorated(n) && this.program.getCompilerOptions().experimentalDecorators) this.emit(["norule", "decorators as they were before the language had them (`experimentalDecorators`)"], n);
    const byClass = this.decorating(n), added = this.temp(n), [ofInstance, ofClass] = [this.temp(n), this.temp(n)];
    const made = new Map<number, number>();
    let sup: number | null = null, checked = true;
    const parents: (number | null)[] = [], only: number[] = [];      // (of each of its numbers, and where the class is made with that)
    for (const h of n.heritageClauses ?? []) {
      if (h.token === K.ImplementsKeyword) { this.takeAll(h); continue; }
      this.take(h);
      for (const t of h.types) {
        this.take(t);
        const bases = this.basesOf(t.expression), sure = this.isSure(t.expression), lib = this.libraryName(t.expression) ?? (sure && this.basedOn(bases![0]!) === undefined ? bases![0] : undefined);
        if (bases && !sure) {
          this.extending.set(t.expression.pos, sup = this.extendable(t.expression));
          this.unfollowed(t, [sup]);
          checked = false;
          // (which of them it is the class says that stands there. Nothing else can be extended, and then there is no class)
          const made = this.temp(t), of = this.temp(t), own = this.temp(t);
          this.emit(["assume", made, sup, ["typeof", "function"], true], t);
          this.emit(["assume", of, made, ["made", "function"], false], t);
          this.emit(["assume", own, of, ["made", "outside"], false], t);
          for (const by of bases) {
            if (by === FUNCTION) {
              const fn = this.temp(t), one = this.temp(t);
              this.emit(["assume", fn, made, ["made", "function"], true], t);
              this.emit(["assume", one, fn, ["made", "maker"], true], t);
              this.aboveIs.set(this.copiesOf(id)[parents.length]!, one);
              parents.push(null);
              only.push(one);
              continue;
            }
            if (by === PROMISE || UNBELOW.has(by) || nodeClasses.has(by)) { this.refuse(t.expression, `a class below ${by}`); continue; }
            if (this.basedOn(by) === undefined) this.libraryClass(by);
            parents.push(this.basedOn(by) ?? this.libraryIds.get(by)!);
            const one = bases.every((k) => k === by || k === FUNCTION) ? own : this.temp(t);
            if (one !== own) this.emit(["assume", one, own, ["tag", IS, this.constant("str", by, t)], true], t);
            only.push(one);
          }
          if (!bases.length) { parents.push(null); only.push(own); }
          for (const [k, c] of this.copiesOf(id).entries()) this.classes[c]!.parent = parents[k]!;      // (which its constructor asks for)
          continue;
        }
        if (isKnownClass(lib)) this.libraryClass(lib!);
        if (this.belowUnread.has(id)) {
          // (it has no parent here, and the library's own function for what it inherits from, as any class without one)
          const theirs = this.temp(t);
          this.takeAll(t.expression);
          this.emit(["assume", theirs, this.stranger(t), ["made", "outside"], true], t);
          this.aboveIs.set(id, sup = theirs);
          continue;
        }
        const p = lib !== undefined ? this.libraryIds.get(lib) : this.classNamed(t.expression);
        if (p === undefined) {
          // (what stands there the certificate says, and this is written again with that: `Meant.bases`)
          if (lib === undefined) { const from = this.extendable(t.expression); this.extending.set(t.expression.pos, from); this.unfollowed(t, [from]); } else this.takeAll(t.expression);
          this.emit(["norule", "extends something that is no class of the program"], t.expression);
          continue;
        }
        // (what a promise's methods give is made by the constructor that the promise has, and its `then` may be another's)
        if (lib === PROMISE) { this.refuse(t.expression, "a class below Promise"); continue; }
        if (lib !== undefined && UNBELOW.has(lib)) { this.refuse(t.expression, `a class below ${lib}`); continue; }
        if (lib !== undefined && nodeClasses.has(lib)) { this.refuse(t.expression, `a class below ${lib}`); continue; }
        // (the first of the circle would have to be there before it is made: where nothing else stands there nobody ever makes one)
        if (this.isBelow(p, id)) {
          const none = this.temp(t);
          sup = this.expr(t.expression);
          this.circles.set(sup, this.upFrom(id));
          this.emit(["assume", none, sup, ["same", this.nullVal(t)], true], t);
          checked = false;
          parents.push(null);
          only.push(none);
          continue;
        }
        cls.parent = p;
        sup = sure ? this.extendable(t.expression) : this.expr(t.expression);
        if (sure) this.extending.set(t.expression.pos, sup);
      }
    }
    // (where one of several has none, `super` finds what all objects have as well)
    const parent = this.copiesOf(id).some((c) => this.classes[c]!.parent === null) ? null : cls.parent;
    // the code that runs for each instance, and the code that runs once for the class itself
    const body = (what: string, node: ts.Node, goal: number | undefined): number => {
      const f = this.fns.length, self = this.place("this", "this", node, goal, f);
      this.fns.push({ name: `${cls.name}.(${what})`, self, params: [], rest: null, ret: this.place("result", "result", node, undefined, f), code: [], makes: "nothing" });
      this.at.push([]);
      return f;
    };
    const inBody = (f: number, fixed: boolean, write: (self: number) => void, root?: ts.Node): void => {
      const inherited = this.constants(root ?? n);
      const outer = { fn: this.fn, self: this.self, refined: this.refined, bounds: this.bounds, making: this.making, above: this.above, flow: this.flow, flowLive: this.flowLive, flowRoot: this.flowRoot, flowTryStack: this.flowTryStack, flowLocalCache: this.flowLocalCache, keptCache: this.keptCache, lastCond: this.lastCond, flowLoopStart: this.flowLoopStart, flowKnown: this.flowKnown };
      this.fn = f;
      this.self = this.fns[f]!.self;
      this.refined = inherited;
      this.bounds = [];
      this.making = undefined;
      this.above = { parent, value: sup, fixed, home: ["class", id] };
      this.flow = root ? new Map() : undefined;
      this.flowLive = true;
      this.flowRoot = root;
      this.flowTryStack = [];
      this.flowLocalCache = new Map();
      this.keptCache = new Map();
      this.lastCond = undefined;
      this.flowLoopStart = -1;
      this.flowKnown = undefined;
      write(this.self);
      ({ fn: this.fn, self: this.self, refined: this.refined, bounds: this.bounds, making: this.making, above: this.above, flow: this.flow, flowLive: this.flowLive, flowRoot: this.flowRoot, flowTryStack: this.flowTryStack, flowLocalCache: this.flowLocalCache, keptCache: this.keptCache, lastCond: this.lastCond, flowLoopStart: this.flowLoopStart, flowKnown: this.flowKnown } = outer);
    };
    const init = cls.init = body("fields", n, this.classGoal(id)), above = this.above, born = this.born(n);
    cls.born = [...born].map(spell);
    const { names: statics, shown } = this.staticsOf(n), early = this.namedTooEarly(n, shown);
    if (early) this.emit(["norule", "the name of a class while that is made, where a private member names it too: TypeScript's translation has nothing there yet"], early);
    if (statics.size) cls.statics = [...statics].map(spell);
    let own: number | undefined;
    const inInit = (write: (self: number) => void): void => inBody(init, false, write), inClass = (write: (self: number) => void, root?: ts.Node): void => inBody(own ??= body("static", n, undefined), true, write, root);
    // (what the decorators have added is run for the instance and for the class, whatever that has got by then)
    const run = (those: number, self: number): void => this.emit(["call", this.temp(n), those, self, []], n);
    for (const fixed of [false, true]) if (n.members.some((m) => decoratorsOf(m).length > 0 && modified(m, K.StaticKeyword) === fixed)) (fixed ? inClass : inInit)((self) => run(fixed ? ofClass : ofInstance, self));
    for (const m of n.members) {
      this.take(m);
      const fixed = modified(m, K.StaticKeyword);
      this.take(ts.getModifiers(m as ts.PropertyDeclaration)?.find((x) => x.kind === K.StaticKeyword));
      if (ts.isSemicolonClassElement(m)) continue;
      if (ts.isIndexSignatureDeclaration(m) || (ts.isPropertyDeclaration(m) && isOnlySaid(m))) { this.takeAll(m); continue; }
      if (ts.isClassStaticBlockDeclaration(m)) { this.take(m.body); inClass(() => this.block(m.body.statements), m); continue; }
      this.above = { parent, value: sup, fixed, home: ["class", id] };
      if (ts.isConstructorDeclaration(m)) {
        if (!m.body) { this.takeAll(m); continue; }
        if (cls.ctor !== null) { this.refuse(m, "a constructor written twice"); continue; }
        cls.ctor = this.lowerFunction(m, id);
        for (const p of m.parameters) if (ts.isParameterPropertyDeclaration(p, m) && ts.isIdentifier(p.name)) {
          const k = p.name.text;
          if (!born.has(k)) inInit((self) => this.emit(["define", self, k, this.undef(p)], p));      // (there, and undefined, before the argument comes)
        }
        continue;
      }
      // (a class has no other members)
      if (!ts.isPropertyDeclaration(m) && !ts.isMethodDeclaration(m) && !ts.isAccessor(m)) throw new Error(`${kind(m)} in a class`);
      this.above = above;
      const by = ts.isPropertyDeclaration(m) || m.body ? this.decorating(m) : [], extra = this.temp(m);
      if (by.length) {
        this.emit(["copy", fixed ? ofClass : ofInstance, extra], m);
        this.added.push([ts.isPropertyDeclaration(m) ? m.pos : n.pos, extra]);
      }
      this.above = { parent, value: sup, fixed, home: ["class", id] };
      if (by.length && ts.isPrivateIdentifier(m.name) && (!ts.isPropertyDeclaration(m) || ts.isAutoAccessorPropertyDeclaration(m))) { this.refuse(m, "a decorator of a private method or accessor"); continue; }
      /** What stands there after the decorators of a method, or of one half of an accessor, takes its place. */
      const instead = (m: ts.MethodDeclaration | ts.AccessorDeclaration, k: string | undefined, i: number | undefined, f: number): void => {
        if (!by.length) return;
        const on = fixed ? d : this.homeOf(id, m);
        let now = f;
        this.decorate(by, ts.isMethodDeclaration(m) ? "method" : ts.isGetAccessor(m) ? "getter" : "setter", this.toldOf(m, k, i), extra, () => now, (r, at) => { now = this.inPlaceOf(now, this.gaveOf(r, at), at); });
        if (k === undefined) this.member(m, on, i!, now); else this.itsOwn(m, on, k, now, n.members);
      };
      const k = this.key(m.name);
      if (ts.isAutoAccessorPropertyDeclaration(m)) {
        this.takeModifiers(m);
        this.take(m.questionToken, m.exclamationToken, ts.getModifiers(m)?.find((x) => x.kind === K.AccessorKeyword));
        let i: number | undefined;
        if (k === undefined) {
          this.take(m.name);
          this.above = above;
          i = this.expr((m.name as ts.ComputedPropertyName).expression);
          this.above = { parent, value: sup, fixed, home: ["class", id] };
          this.coerce(i, m.name);
        }
        const behind = this.behindAccessor(m), [get, set] = this.pairOf(m, id, fixed ? d : undefined, behind), name = `${cls.name}.${m.name.getText(this.file)}`, goal = this.goalOf(this.typeOf(m));
        const first: Gave[] = [], pair = [get, set].map((f) => { const t = this.temp(m); this.emit(["fn", t, f], m); return t; }) as [number, number];
        if (by.length) this.decorate(by, "accessor", this.toldOf(m, k, i), extra, (at) => this.objectWith([["get", pair[0]], ["set", pair[1]]], at), (r, at) => {
          const some = this.temp(at), none = this.temp(at);
          this.emit(["assume", some, r, ["typeof", "object"], true], at);
          this.emit(["assume", none, r, ["typeof", "undefined"], true], at);
          const [g, s, init] = ["get", "set", "init"].map((k) => {
            const v = this.temp(at);
            this.emit(["get", v, some, k], at);
            const its = this.gaveOf(v, at);
            this.emit(["copy", its.none, none], at);
            return its;
          }) as [Gave, Gave, Gave];
          pair[0] = this.inPlaceOf(pair[0], g, at);
          pair[1] = this.inPlaceOf(pair[1], s, at);
          first.unshift(init);
        });
        (fixed ? inClass : inInit)((self) => {
          if (m.initializer || by.length || !(fixed ? statics : born).has(behind)) this.emit(["define", self, behind, this.begun(m.initializer ? this.expr(m.initializer) : this.undef(m), first, self, m)], m);
          if (goal !== undefined) this.askField(name, m, goal, self, behind, true);
        });
        const there = k === undefined || fixed ? undefined : cls.members.find(([name]) => name === spell(k));
        if (there) this.refuse(m, "an accessor written twice");
        else if (k !== undefined && !fixed) cls.members.push([spell(k), "accessor", get, set]);
        if (!there && (k === undefined || fixed || by.length)) {
          const on = fixed ? d : this.homeOf(id, m), [g, s] = pair;
          if (!fixed) this.computedProtoMembers = true;
          this.emit(i === undefined ? ["getter", on, k!, g] : ["accessorIndex", on, i, g, true], m);
          this.emit(i === undefined ? ["setter", on, k!, s, true] : ["accessorIndex", on, i, s, false], m);
        }
        continue;
      }
      if (k === undefined) {
        this.take(m.name, m.questionToken, m.exclamationToken);
        if (!ts.isPropertyDeclaration(m) && !m.body) { this.takeAll(m); continue; }
        // (the name is worked out once, with the class: outside of it, where `super` is what it is there)
        this.above = above;
        const i = this.expr((m.name as ts.ComputedPropertyName).expression);
        this.above = { parent, value: sup, fixed, home: ["class", id] };
        if (!ts.isPropertyDeclaration(m)) {
          let on = d;
          if (!fixed) on = this.homeOf(id, m);
          if (!fixed) this.computedProtoMembers = true;
          const f = this.functionOf(m, id, undefined, fixed);
          this.member(m, on, i, f);
          instead(m, k, i, f);
          continue;
        }
        this.takeModifiers(m);
        const value = m.initializer, goal = this.goalOf(this.typeOf(m));
        this.coerce(i, m.name);
        // (a name that TypeScript knows is there to be asked for, and any other is as good as unknown)
        const known = (this.checker.getTypeAtLocation((m.name as ts.ComputedPropertyName).expression).flags & (ts.TypeFlags.StringOrNumberLiteral | ts.TypeFlags.UniqueESSymbol)) !== 0;
        const first = this.firstOf(m, by, k, i, extra);
        (fixed ? inClass : inInit)((self) => {
          const v = this.begun(value ? this.expr(value) : this.undef(m), first, self, m);
          this.emit(["defineIndex", self, i, v], m);
          if (!goal) return;
          const q = this.place(`${cls.name}.${m.name.getText(this.file)}`, "field", m, goal);
          this.emit(["copy", q, v], m);
          if (known) this.emit(["index", q, self, i], m);
        });
        continue;
      }
      if (ts.isPropertyDeclaration(m)) {
        this.takeModifiers(m);
        this.take(m.questionToken, m.exclamationToken);
        if (this.wasOtherwise(m, k, fixed)) this.refuse(m, "a field as it was before the language had them (`useDefineForClassFields`)");
        const first = this.firstOf(m, by, k, undefined, extra);
        (fixed ? inClass : inInit)((self) => {
          if (m.initializer || by.length || !(fixed ? statics : born).has(k)) this.emit(["define", self, k, this.begun(m.initializer ? this.expr(m.initializer) : this.undef(m), first, self, m)], m);
          const goal = fixed ? this.goalOf(this.typeOf(m)) : undefined;
          if (goal !== undefined) this.askField(`${cls.name}.${m.name.getText(this.file)}`, m, goal, self, k, true);
        });
        continue;
      }
      this.take((m as ts.MethodDeclaration).questionToken);
      if (!m.body) { this.takeAll(m); continue; }
      if (fixed) {
        const f = this.functionOf(m, id);
        this.itsOwn(m, d, k, f, n.members);
        instead(m, k, undefined, f);
        continue;
      }
      const there = cls.members.findIndex(([name]) => name === spell(k)), old = cls.members[there], half = ts.isGetAccessor(m) ? 2 : 3;
      // (two of another kind are an error of the binder's)
      if (old && ts.isMethodDeclaration(m)) { this.refuse(m, "a method written twice"); continue; }
      const f = this.lowerFunction(m, id), t = this.temp(m);
      if (by.length) { this.emit(["fn", t, f], m); instead(m, k, undefined, t); }
      if (ts.isMethodDeclaration(m)) cls.members.push([spell(k), "method", f]);
      else if (old?.[1] === "accessor") old[half] = f;
      else cls.members.push([spell(k), "accessor", half === 2 ? f : null, half === 3 ? f : null]);
    }
    this.above = above;
    inInit((self) => this.fields(n, cls, self));
    if (checked) {
      this.emit(["cls", d, id, this.belowUnread.has(id) ? null : sup], n);
      this.mark(d, id, n);
      if (this.belowUnread.has(id)) this.belowThem(cls, id, d, n);
    }
    else for (const [k, c] of this.copiesOf(id).entries()) {
      Object.assign(this.classes[c]!, cls, { parent: parents[k]! });
      const any = this.temp(n), q = this.temp(n);
      this.emit(["cls", any, c, null], n);
      this.emit(["assume", q, any, ["there", only[k]!], true], n);
      this.emit(["copy", d, q], n);
      this.mark(q, c, n);
      made.set(c, q);
      if (!this.aboveIs.has(c)) continue;
      this.belowThem(cls, c, q, n);
    }
    if (name !== undefined && name !== d) this.emit(["copy", name, d], n);
    // (what a constructor above has returned gets this class's fields and private members, as if it were the instance)
    if (this.returnsAbove(id)) {
      const o = this.temp(n), t = this.temp(n);
      this.insteadOf(o, id, sup!, n);
      this.emit(["fn", t, init], n);
      this.emit(["call", this.temp(n), t, o, []], n);
      for (const m of n.members) if ((ts.isMethodDeclaration(m) || ts.isAccessor(m)) && ts.isPrivateIdentifier(m.name) && !modified(m, K.StaticKeyword) && this.fnOf.has(m)) {
        const f = this.temp(m);
        this.emit(["fn", f, this.fnOf.get(m)!], m);
        this.itsOwn(m, o, this.privateName(m.name)!, f, n.members);
      }
      for (const m of n.members) if (ts.isAutoAccessorPropertyDeclaration(m) && ts.isPrivateIdentifier(m.name) && !modified(m, K.StaticKeyword)) for (const [j, f] of this.pairs.get(m)!.entries()) {
        const g = this.temp(m);
        this.emit(["fn", g, f], m);
        this.emit(j ? ["setter", o, this.privateName(m.name)!, g, true] : ["getter", o, this.privateName(m.name)!, g], m);
      }
    }
    for (const [c, q] of made.size ? made : [[id, d] as const]) {
      const there = this.classPlaces.get(c);
      if (there !== undefined) this.emit(["copy", there, q], n); else this.classValues.set(c, q);
    }
    if (own !== undefined) { const t = this.temp(n); this.emit(["fn", t, own], n); this.emit(["call", this.temp(n), t, d, []], n); }
    if (byClass.length) {
      if (n.members.some((m) => m.name && modified(m, K.StaticKeyword) && (this.nameOf(m.name) ?? "name") === "name")) this.emit(["norule", "a decorator of a class that has a static `name`"], n);
      const called = n.name ? this.constant("str", n.name.text, n) : this.prim("str", n);
      this.decorate(byClass, "class", () => [["name", called]], added, () => d, (r, at) => { refusedWhere(this.out(at), this.gaveOf(r, at).f, "a decorator that puts something else in the place of the class"); });
      run(added, d);
    }
    return d;
  }

  /** Asks for what the object's own property holds, be it nothing. (What an accessor of the name gives is asked of that.)
   *  Without a name: for what it holds under any symbol. */
  private askField(name: string, by: ts.Declaration, goal: number, o: number, k: string | undefined, definite = false, hasAcc = k !== undefined && (this.accessors.has(k) || this.looseAccessors.has(k))): void {
    const q = this.place(name, "field", by, goal), { code } = this.fns[this.fn]!, from = code.length;
    if (k !== undefined && !definite && !hasAcc) {
      this.emit(["get", q, o, k], by);
    } else {
      if (!definite) this.emit(["undef", q], by);
      this.emit(k !== undefined ? ["own", q, o, k] : ["index", q, o, this.prim("sym", by)], by);
    }
    // (what a getter of the instance's own gives there, one that the library has given it under the name)
    if (k === undefined ? this.looseAccessors.size > 0 : this.looseAccessors.has(k)) {
      const g = this.temp(by), r = this.temp(by);
      this.emit(["accessor", g, o, k ?? null, true], by);
      this.emit(["call", r, g, o, []], by);
      this.emit(["copy", q, r], by);
    }
    for (const i of code.slice(from)) this.onlyAsks.add(i);
  }
  /** Asks for what the class's fields hold: those that it writes, those that an interface of its name declares or inherits,
   *  and a base class's where they have another type here (`class Names extends Box<Name>`). What the base class has been
   *  asked itself holds for this one's instances too. A field that is declared twice is asked for both. */
  private fields(n: ts.ClassLikeDeclaration, cls: Class, self: number): void {
    const base = n.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)?.types[0]?.expression, s = base && ts.isIdentifier(base) ? this.symbol(base) : undefined;
    const above = s && this.checker.getDeclaredTypeOfSymbol(s);      // (as the base class knows itself: not `Box<Name>`)
    const asks = (p: ts.Symbol): number | undefined => this.goalOf(this.checker.getTypeOfSymbolAtLocation(p, n));
    const itself = this.typeOf(n).getSymbol();                       // (an expression has the type of the class, not of an instance)
    for (const p of itself ? this.checker.getPropertiesOfType(this.checker.getDeclaredTypeOfSymbol(itself)) : []) {
      const d = key(p) ?? n;                                         // (`Record<"a", A>` declares none)
      if (ts.isMethodSignature(d) || ts.isMethodDeclaration(d) || (ts.isPropertyDeclaration(d) && ts.isAutoAccessorPropertyDeclaration(d)) || (ts.isAccessor(d) && (d.body || modified(d, K.AbstractKeyword)))) continue;      // (its functions ask for what they give and get, those of a class below if it has none)
      if (this.program.isSourceFileDefaultLibrary(d.getSourceFile())) continue;      // (what the library's classes have themselves is theirs to give)
      const goal = asks(p), same = above?.getProperty(p.name), own = d.parent === n || d.parent.parent === n;      // (or its constructor's)
      const name = (d as ts.NamedDeclaration).name as ts.PropertyName | undefined, symbol = String(p.escapedName).startsWith("__@");
      const k = name && (symbol || ts.isPrivateIdentifier(name)) ? this.nameOf(name) : symbol ? undefined : p.name;
      if (own && name && ts.isComputedPropertyName(name) && ts.isPropertyDeclaration(d) && this.nameOf(name) === undefined) continue;      // (it asks where it is written)
      const shown = !name || !(symbol || ts.isPrivateIdentifier(name)) ? p.name : name.getText(d.getSourceFile());
      const hasAcc = k !== undefined && this.hasAccessor(n, k);
      const ask = (by: ts.Declaration, goal: number): void => this.askField(`${cls.name}.${shown}`, by, goal, self, k, hasAcc && cls.born.includes(spell(k)) && !this.deleted.has(k) && !namesElement(k), hasAcc);
      if (goal !== undefined && (own || goal !== (same && asks(same)))) ask(d, goal);
      for (const by of same ? [] : p.declarations ?? []) {
        const said = by !== d && this.isField(by) ? (by as ts.PropertyDeclaration).type : undefined, also = said && this.goalOf(this.checker.getTypeFromTypeNode(said));
        if (also !== undefined) ask(by, also);
      }
    }
  }

  // ----- statements -----

  /** True when `s` is guaranteed by JS syntax to execute in strict mode (inside a class body, an actual ES module with import/export, or `"use strict"`). */
  private isStrictScope(s: ts.Node): boolean {
    if (ts.findAncestor(s, ts.isClassLike) !== undefined) return true;
    const hasUseStrict = (ss: readonly ts.Statement[]): boolean => {
      for (const st of ss) {
        if (!ts.isExpressionStatement(st) || !ts.isStringLiteral(st.expression)) break;
        if (st.expression.text === "use strict") return true;
      }
      return false;
    };
    if (this.fileIsStrict ??= joinOf(this.file) !== undefined || hasUseStrict(this.file.statements) || this.file.statements.some((st) =>
      ts.isImportDeclaration(st) || ts.isExportDeclaration(st) || ts.isExportAssignment(st) || modified(st, K.ExportKeyword))) return true;
    for (let p: ts.Node | undefined = s.parent; p; p = p.parent) {
      if (isFunction(p) && p.body && ts.isBlock(p.body) && hasUseStrict(p.body.statements)) return true;
    }
    return false;
  }
  private fileIsStrict: boolean | undefined;

  /** `known`: how much of `refined` holds where the block begins. A function declared in it can be called from there on,
   *  before any test that stands above its text. Returns reaching values for normal completion (`""`) and abrupt exits (`break`/`continue`). */
  private block(ss: readonly ts.Statement[], known = this.refined.length, flowKnown?: FlowEnv): FlowWays {
    const depth = this.refined.length, boundDepth = this.bounds.length, outer = this.known, outerFlowKnown = this.flowKnown;
    this.known = known;
    const hasUsing = ss.some((s) => ts.isVariableStatement(s) && (s.declarationList.flags & ts.NodeFlags.Using) !== 0);
    const exits: FlowWays = new Map();
    let cur: FlowEnv | null = this.flow && this.flowLive ? this.cloneEnv(this.flow) : null;
    const deadFallback = this.flow ? this.cloneEnv(this.flow) : undefined;
    if (flowKnown !== undefined) this.flowKnown = flowKnown;
    else if (ss.some(ts.isFunctionDeclaration)) this.flowKnown = cur ? this.cloneEnv(cur) : deadFallback;
    ss.forEach((s, i) => {
      if (cur !== null) { this.flow = cur; this.flowLive = true; }
      else { this.flow = deadFallback ? this.cloneEnv(deadFallback) : undefined; this.flowLive = false; }
      const w = this.statement(s);
      if (cur !== null) {
        this.mergeWaysInto(exits, w, s, [""]);
        cur = w.get("") ?? null;
      }
      // after `if (test) return`, the rest runs where the test came out false; and so on behind `else if (another) return`
      const rest = ss.slice(i + 1);
      if (rest.length && ts.isVariableStatement(s)) this.declBounds(s.declarationList, [s], rest);
      if (rest.length && ts.isForStatement(s)) this.fillLoopBounds(s, rest);
      if (rest.length && ts.isWhileStatement(s)) {
        if (![...this.ways(s.statement).keys()].some((k) => k.startsWith("break"))) {
          const bs = this.boundsOf(s.expression, false, [s.expression], rest);
          if (bs.length) this.bounds.push(...bs);
        }
      }
      const savedFlow = this.flow;
      if (cur !== null) this.flow = cur;
      if (rest.length && ts.isExpressionStatement(s)) this.refine(this.cameBack(s.expression), [s.expression], rest);
      for (let c: ts.Statement | undefined = s; c && ts.isIfStatement(c);) {
        const then = this.leaves(c.thenStatement), otherwise = c.elseStatement !== undefined && this.leaves(c.elseStatement), ran: ts.Statement | undefined = then ? c.elseStatement : c.thenStatement;
        if (then === otherwise) break;
        const reg = ran ? [ran, ...rest] : rest;
        this.refine(this.facts(c.expression, !then), [c.expression], reg);
        const bs = this.boundsOf(c.expression, !then, [c.expression], reg);
        if (bs.length) this.bounds.push(...bs);
        c = ran;
      }
      // (and behind a `switch` that has no `default` and leaves in every `case`, where it was none of them)
      if (rest.length && ts.isSwitchStatement(s)) {
        const { expression, caseBlock: { clauses } } = s, cases = clauses.filter(ts.isCaseClause), ways = clauses.map((c) => this.waysOfAll(c.statements));
        if (cases.length && cases.length === clauses.length && !ways.some((w) => w.has("break")) && !ways.at(-1)!.has("")) this.refine(this.noneOf(s), [expression, ...cases.map((c) => c.expression)], rest);
      }
      this.flow = savedFlow;
    });
    if (cur !== null) exits.set("", cur);
    if (hasUsing) {
      for (const env of exits.values()) this.killFlowProps(env);
      if (cur !== null) { this.flow = cur; this.flowLive = true; this.recordFlowThrow(); }
    }
    if (cur !== null) { this.flow = cur; this.flowLive = true; }
    this.refined.length = depth;
    this.bounds.length = boundDepth;
    this.known = outer;
    this.flowKnown = outerFlowKnown;
    return exits;
  }

  private statement(s: ts.Statement, labels: readonly string[] = []): FlowWays {
    const normal = (): FlowWays => (this.flow && this.flowLive ? new Map([["", this.flow]]) : new Map());
    this.take(s);
    if (ambient(s)) { this.takeAll(s); return normal(); }           // (nothing runs; a use of the name is refused)
    switch (s.kind) {
      case K.InterfaceDeclaration: case K.TypeAliasDeclaration: this.takeAll(s); return normal();
      case K.EmptyStatement: case K.DebuggerStatement: return normal();
      case K.EnumDeclaration: {
        const e = s as ts.EnumDeclaration, of = this.checker.getSymbolAtLocation(e.name)!;
        // (where nobody asks for the object its members are what is written)
        if (this.enumValues(of) && !this.enumsAsObjects.has(key(of))) this.takeAll(s); else this.enumObject(e, of);
        return normal();
      }
      case K.ImportDeclaration: {
        // (an import of types is none at run time, and of Node's modules each name has its rules where it is used)
        const i = s as ts.ImportDeclaration, names = i.importClause?.namedBindings;
        const types = i.importClause?.isTypeOnly || (names && !i.importClause!.name && ts.isNamedImports(names) && names.elements.length > 0 && names.elements.every((x) => x.isTypeOnly));
        if (!types && this.ofTheProgram(i)) { this.refuse(s, "a module of the program that is used as a value"); return normal(); }
        this.takeAll(s);
        return normal();
      }
      case K.ExportDeclaration: {
        const e = s as ts.ExportDeclaration;
        if (e.moduleSpecifier) this.refuse(s, "an export from another module"); else if (this.within) this.refuse(s, "an export of names in a namespace"); else this.takeAll(s);
        return normal();
      }
      case K.ModuleDeclaration: this.space(s as ts.ModuleDeclaration); return normal();
      case K.ClassDeclaration: this.exported(s as ts.ClassDeclaration, this.classLike(s as ts.ClassDeclaration)); return normal();
      case K.FunctionDeclaration: {
        const f = s as ts.FunctionDeclaration;
        if (!f.body) { this.takeAll(s); return normal(); }        // an overload's signature: a type
        const sym = f.name && this.checker.getSymbolAtLocation(f.name);
        this.take(f.name);
        const d = sym ? this.variable(sym) : this.temp(s), refined = this.refined, savedFlow = this.flow;
        this.refined = refined.slice(0, this.known);
        this.flow = this.flowKnown;
        this.emit(["fn", d, this.lowerFunction(f)], s);
        this.refined = refined;
        this.flow = savedFlow;
        this.exported(f, d);
        return normal();
      }
      case K.VariableStatement: this.takeModifiers(s); this.declarations((s as ts.VariableStatement).declarationList); return normal();
      case K.ExpressionStatement: {
        const e = (s as ts.ExpressionStatement).expression;
        this.expr(e);
        if (this.isExitsCall(e)) return new Map();
        if (this.flow && this.flowLive) this.flow = this.narrowEnvByFacts(this.flow, this.cameBack(e), [e]);
        return normal();
      }
      case K.Block: return this.block((s as ts.Block).statements);
      case K.IfStatement: {
        const c = s as ts.IfStatement;
        const cond = this.condSplit(c.expression);
        const savedFlow = this.flow, savedLive = this.flowLive;
        let wT: FlowWays = new Map(), wE: FlowWays = new Map();
        if (cond.t) { this.flow = this.cloneEnv(cond.t); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
        this.under(this.facts(c.expression, true), [c.expression], [c.thenStatement], () => { wT = this.statement(c.thenStatement); }, [c.thenStatement], this.boundsOf(c.expression, true, [c.expression], [c.thenStatement]));
        if (!cond.t) wT = new Map();
        const e = c.elseStatement;
        if (e) {
          this.addFlowSkipWays(wT, e);
          if (cond.f) { this.flow = this.addFlowSkip(cond.f, c.thenStatement); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
          this.under(this.facts(c.expression, false), [c.expression], [e], () => { wE = this.statement(e); }, [e], this.boundsOf(c.expression, false, [c.expression], [e]));
          if (!cond.f) wE = new Map();
        } else if (cond.f) {
          wE = new Map([["", this.addFlowSkip(cond.f, c.thenStatement)]]);
        }
        this.flowLive = savedLive;
        const joined = this.joinWays(wT, wE, s);
        if (savedFlow && savedLive) this.flow = joined.get("") ?? savedFlow;
        else this.flow = savedFlow;
        return joined;
      }
      case K.ForStatement: {
        const f = s as ts.ForStatement, boundDepth = this.bounds.length;
        const savedLive = this.flowLive, savedLoopStart = this.flowLoopStart;
        const againKeys = ["", "continue", ...labels.map((l) => `continue ${l}`)];
        if (f.initializer) {
          if (ts.isVariableDeclarationList(f.initializer)) {
            this.declarations(f.initializer);
            this.declBounds(f.initializer, [f.initializer], [f]);
          } else this.expr(f.initializer);
        }
        if (this.flowLoopStart < 0) this.flowLoopStart = f.pos;
        const entry = this.flow && this.flowLive ? this.flow : null;
        const { header, phis } = entry ? this.openLoopPhis(entry, f) : { header: null, phis: [] };
        if (header) { this.flow = this.cloneEnv(header); this.flowLive = true; }
        const cond = f.condition ? this.condSplit(f.condition) : { val: 0, t: header ? this.cloneEnv(header) : null, f: header ? this.cloneEnv(header) : null };
        const facts: Facts = f.condition ? this.facts(f.condition, true) : new Map(), tests = [f.condition ?? s];
        const bs = f.condition ? this.boundsOf(f.condition, true, tests, [f.statement]) : [];
        let wBody: FlowWays = new Map();
        if (cond.t) { this.flow = this.cloneEnv(cond.t); this.flowLive = true; } else { this.flowLive = false; }
        this.under(facts, tests, [f.statement], () => { wBody = this.statement(f.statement); }, [f.statement], bs);
        if (!cond.t) wBody = new Map();
        const toIncr = this.joinAllEnvs(againKeys.map((k) => wBody.get(k)), f);
        let back: FlowEnv | null = toIncr;
        const inc = f.incrementor;
        if (inc) {
          if (toIncr) { this.flow = this.cloneEnv(toIncr); this.flowLive = true; } else { this.flow = header ? this.cloneEnv(header) : this.flow; this.flowLive = false; }
          // (it runs after the body, whose assignments end what was tested)
          this.under(new Map([...facts].filter(([q]) => this.holds(this.pathOf.get(q)?.base ?? q, tests, [f.statement]) === Infinity)), tests, [inc], () => { this.expr(inc); });
          back = toIncr && this.flow ? this.flow : null;
        }
        this.closeLoopPhis(phis, back, f);
        this.bounds.length = boundDepth;
        this.flowLive = savedLive;
        this.flowLoopStart = savedLoopStart;
        const exits: FlowWays = new Map();
        this.mergeWaysInto(exits, wBody, f, [...againKeys, "break"]);
        const normalOut = this.joinAllEnvs([isAlwaysTrue(f.condition) ? null : cond.f, wBody.get("break")], f);
        if (normalOut) exits.set("", normalOut);
        if (normalOut) this.flow = normalOut;
        return exits;
      }
      case K.WhileStatement: {
        const w = s as ts.WhileStatement, savedLive = this.flowLive, savedLoopStart = this.flowLoopStart;
        if (this.flowLoopStart < 0) this.flowLoopStart = w.pos;
        const againKeys = ["", "continue", ...labels.map((l) => `continue ${l}`)];
        const entry = this.flow && this.flowLive ? this.flow : null;
        const { header, phis } = entry ? this.openLoopPhis(entry, w) : { header: null, phis: [] };
        if (header) { this.flow = this.cloneEnv(header); this.flowLive = true; }
        const cond = this.condSplit(w.expression);
        let wBody: FlowWays = new Map();
        if (cond.t) { this.flow = this.cloneEnv(cond.t); this.flowLive = true; } else { this.flowLive = false; }
        this.under(this.facts(w.expression, true), [w.expression], [w.statement], () => { wBody = this.statement(w.statement); }, [w.statement], this.boundsOf(w.expression, true, [w.expression], [w.statement]));
        if (!cond.t) wBody = new Map();
        const back = this.joinAllEnvs(againKeys.map((k) => wBody.get(k)), w);
        this.closeLoopPhis(phis, back, w);
        this.flowLive = savedLive;
        this.flowLoopStart = savedLoopStart;
        const exits: FlowWays = new Map();
        this.mergeWaysInto(exits, wBody, w, [...againKeys, "break"]);
        const normalOut = this.joinAllEnvs([isAlwaysTrue(w.expression) ? null : cond.f, wBody.get("break")], w);
        if (normalOut) exits.set("", normalOut);
        if (normalOut) this.flow = normalOut;
        return exits;
      }
      case K.DoStatement: {
        const d = s as ts.DoStatement, savedLive = this.flowLive, savedLoopStart = this.flowLoopStart;
        if (this.flowLoopStart < 0) this.flowLoopStart = d.pos;
        const againKeys = ["", "continue", ...labels.map((l) => `continue ${l}`)];
        const entry = this.flow && this.flowLive ? this.flow : null;
        const { header, phis } = entry ? this.openLoopPhis(entry, d) : { header: null, phis: [] };
        if (header) { this.flow = this.cloneEnv(header); this.flowLive = true; }
        const wBody = header ? this.statement(d.statement) : (this.statement(d.statement), new Map<string, FlowEnv>());
        const toCond = this.joinAllEnvs(againKeys.map((k) => wBody.get(k)), d);
        if (toCond) { this.flow = this.cloneEnv(toCond); this.flowLive = true; } else { this.flow = header ? this.cloneEnv(header) : this.flow; this.flowLive = false; }
        const cond = this.condSplit(d.expression);
        this.closeLoopPhis(phis, toCond ? cond.t : null, d);
        this.flowLive = savedLive;
        this.flowLoopStart = savedLoopStart;
        const exits: FlowWays = new Map();
        this.mergeWaysInto(exits, wBody, d, [...againKeys, "break"]);
        const normalOut = this.joinAllEnvs([isAlwaysTrue(d.expression) || !toCond ? null : cond.f, wBody.get("break")], d);
        if (normalOut) exits.set("", normalOut);
        if (normalOut) this.flow = normalOut;
        return exits;
      }
      case K.ForInStatement: case K.ForOfStatement: {
        const f = s as ts.ForOfStatement | ts.ForInStatement, names = ts.isForInStatement(f), waits = !names && f.awaitModifier !== undefined;
        if (waits && !this.awaits()) { this.refuse(s, "for await outside of an async function"); return normal(); }
        // (the names that an object has are texts, and to go through them runs nothing but what a proxy asks its handler for before
        //  each round. `for await` waits there, and at the end: meanwhile anything may happen)
        if (waits) { this.take(f.awaitModifier); push(this.deletes, this.fn, { node: s, name: undefined }); }
        const savedLive = this.flowLive, savedLoopStart = this.flowLoopStart;
        const againKeys = ["", "continue", ...labels.map((l) => `continue ${l}`)];
        const of = names ? this.lookedInto(s, this.expr(f.expression)) : undefined;
        this.unfollowed(s, [of]);
        const x = of !== undefined ? everyName(this.out(s), of, this.everywhere.size || this.typeOf(f.expression).flags & ts.TypeFlags.Any ? [] : this.namesToldOf(f.expression)) : waits ? this.eachAwaited(f.expression, s).each : this.each(f.expression, s), l = f.initializer;
        if (waits) this.recordFlowThrow();
        if (this.flowLoopStart < 0) this.flowLoopStart = f.pos;
        const entry = this.flow && this.flowLive ? this.flow : null;
        const { header, phis } = entry ? this.openLoopPhis(entry, f) : { header: null, phis: [] };
        if (header) { this.flow = this.cloneEnv(header); this.flowLive = true; }
        let iterUsing = false;
        if (ts.isVariableDeclarationList(l)) {
          const d = l.declarations[0];
          if (!d) { this.refuse(s, "a loop without a variable"); return normal(); }
          if (this.caught(l, d)) { this.refuse(s, "a var with the name of a caught value"); return normal(); }
          this.take(l, d);
          this.bindName(d.name, x, l);
          if (l.flags & ts.NodeFlags.Using) { this.disposes(l, x, l); iterUsing = true; }
          if (!(l.flags & ts.NodeFlags.BlockScoped)) for (const n of namesIn(d.name)) this.bindName(n, this.undef(d), d, true);
        } else this.target(l, () => x, names ? [] : this.eachTypes([this.typeOf(f.expression)], waits));
        const there = header && !names && !waits && ts.isVariableDeclarationList(l) ? this.goneThrough(f as ts.ForOfStatement, l, x) : undefined;
        if (there) this.flow = this.narrowEnvByFacts(this.flow!, there, [l]);
        const wBody = header ? this.statement(f.statement) : (this.statement(f.statement), new Map<string, FlowEnv>());
        if (iterUsing) for (const env of wBody.values()) this.killFlowProps(env);
        const back = this.joinAllEnvs(againKeys.map((k) => wBody.get(k)), f);
        this.closeLoopPhis(phis, back, f);
        this.flowLive = savedLive;
        this.flowLoopStart = savedLoopStart;
        const exits: FlowWays = new Map();
        this.mergeWaysInto(exits, wBody, f, [...againKeys, "break"]);
        const normalOut = this.joinAllEnvs([header, wBody.get("break")], f);
        if (normalOut) { if (iterUsing) this.killFlowProps(normalOut); exits.set("", normalOut); this.flow = normalOut; }
        return exits;
      }
      case K.ReturnStatement: {
        const r = s as ts.ReturnStatement;
        const f = ts.findAncestor(s, isFunction);
        const v = this.guarded(r.expression ? this.expr(r.expression) : this.undef(s), s);
        // (what is no object is none to `new`, or an error)
        if (r.expression && f && ts.isConstructorDeclaration(f)) for (const c of this.copiesOf(this.making!)) this.emit(["define", this.classPlace(c, s), RETURNS, v], s);
        else this.returned(v, s);
        return new Map();
      }
      case K.ThrowStatement: {
        this.emit(["throw", this.expr((s as ts.ThrowStatement).expression)], s);
        this.recordFlowThrow();
        return new Map();
      }
      case K.TryStatement: {
        const t = s as ts.TryStatement, savedFlow = this.flow, savedLive = this.flowLive;
        const entry = savedFlow && savedLive ? this.cloneEnv(savedFlow) : null;
        const tryThrows: FlowEnv[] = entry ? [this.cloneEnv(entry)] : [];
        this.flowTryStack.push(tryThrows);
        if (entry) { this.flow = this.cloneEnv(entry); this.flowLive = true; }
        const wTry = this.statement(t.tryBlock);
        this.flowTryStack.pop();
        if (!t.catchClause && !t.finallyBlock) {
          if (this.flowTryStack.length) for (const env of tryThrows) this.flowTryStack.at(-1)!.push(env);
          this.flowLive = savedLive;
          if (wTry.has("")) this.flow = wTry.get("")!;
          return wTry;
        }
        const throwFromTry = this.joinAllEnvs(tryThrows, t);
        let wTC: FlowWays = wTry;
        let escapeThrows: FlowEnv[] = [];
        const c = t.catchClause;
        if (c) {
          this.take(c);
          const catchThrows: FlowEnv[] | undefined = t.finallyBlock ? (throwFromTry ? [this.cloneEnv(throwFromTry)] : []) : undefined;
          if (catchThrows) this.flowTryStack.push(catchThrows);
          if (throwFromTry) { this.flow = this.cloneEnv(throwFromTry); this.flowLive = true; this.recordFlowThrow(); }
          else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
          if (c.variableDeclaration) {
            const q = this.temp(c);
            this.take(c.variableDeclaration);
            this.emit(["catch", q], c);
            this.bindName(c.variableDeclaration.name, q, c.variableDeclaration);
          }
          const wCatch = throwFromTry ? this.statement(c.block) : (this.statement(c.block), new Map<string, FlowEnv>());
          if (catchThrows) {
            this.flowTryStack.pop();
            escapeThrows = catchThrows;
          }
          wTC = this.joinWays(wTry, wCatch, t);
        } else {
          escapeThrows = tryThrows;
        }
        if (!t.finallyBlock) {
          if (this.flowTryStack.length) for (const env of escapeThrows) this.flowTryStack.at(-1)!.push(env);
          this.flowLive = savedLive;
          if (wTC.has("")) this.flow = wTC.get("")!;
          return wTC;
        }
        const finIn = this.joinAllEnvs([...wTC.values(), ...escapeThrows], t.finallyBlock);
        const finSnap = finIn ? new Map(finIn) : null;
        if (finIn) { this.flow = this.cloneEnv(finIn); this.flowLive = true; }
        else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
        const wFin = finIn ? this.statement(t.finallyBlock) : (this.statement(t.finallyBlock), new Map<string, FlowEnv>());
        this.flowLive = savedLive;
        if (!wFin.has("")) {
          if (savedFlow && savedLive) this.flow = savedFlow;
          return wFin;
        }
        const finNormal = wFin.get("")!;
        const mergeAfterFinally = (tcEnv: FlowEnv): FlowEnv => {
          const merged: FlowEnv = new Map();
          for (const [q, fEntry] of finNormal) {
            if (finSnap?.get(q) === fEntry) {
              const prev = tcEnv.get(q);
              if (prev) merged.set(q, prev);
            } else {
              merged.set(q, fEntry);
            }
          }
          for (const [q, tcEntry] of tcEnv) {
            if (merged.has(q) || finNormal.has(q)) continue;
            if (!this.pathOf.has(q)) {
              if (!this.assignments(q).some((a) => inside(a, t.finallyBlock!))) merged.set(q, tcEntry);
            } else {
              const { base } = this.pathOf.get(q)!;
              if (!this.assignments(base).some((a) => inside(a, t.finallyBlock!))) merged.set(q, tcEntry);
            }
          }
          return merged;
        };
        const out: FlowWays = new Map();
        for (const [k, tcEnv] of wTC) out.set(k, mergeAfterFinally(tcEnv));
        this.mergeWaysInto(out, wFin, t, [""]);
        if (this.flowTryStack.length) for (const env of escapeThrows) this.flowTryStack.at(-1)!.push(mergeAfterFinally(env));
        if (out.has("")) this.flow = out.get("")!;
        return out;
      }
      case K.SwitchStatement: return this.switch(s as ts.SwitchStatement);
      case K.BreakStatement: case K.ContinueStatement: {
        const b = s as ts.BreakOrContinueStatement;
        this.take(b.label);
        if (!this.flow || !this.flowLive) return new Map();
        const k = s.kind === K.BreakStatement ? "break" : "continue";
        return new Map([[b.label ? `${k} ${b.label.text}` : k, this.cloneEnv(this.flow)]]);
      }
      case K.LabeledStatement: {
        const l = s as ts.LabeledStatement, name = l.label.text;
        this.take(l.label);
        const w = this.statement(l.statement, [...labels, name]);
        const brk = w.get(`break ${name}`);
        if (brk) {
          w.delete(`break ${name}`);
          const prev = w.get("") ?? null;
          const next = this.joinEnv(prev, brk, s)!;
          w.set("", next);
          if (this.flowLive) this.flow = next;
        }
        return w;
      }
      default: this.refuse(s, kind(s)); return normal();
    }
  }

  /** `new Promise((resolve, reject) => { a = resolve; b = reject; })`: a promise calls that at once. What is done in there, one after the other, and undefined for the
   *  rest from where something else is done than to store what it is given, or a function: if that throws nobody hears of it, and what stands behind it is not done. */
  private stepsAtOnce(e: ts.Expression): (ts.BinaryExpression | undefined)[] | undefined {
    e = bare(e);
    const f = ts.isNewExpression(e) && e.arguments?.length === 1 && this.libraryPath(e.expression) === "Promise" ? bare(e.arguments[0]!) : undefined;
    if (!f || !(ts.isArrowFunction(f) || ts.isFunctionExpression(f)) || f.asteriskToken || !f.parameters.every((p) => ts.isIdentifier(p.name) && !p.initializer)) return undefined;
    const given = new Set(f.parameters.map((p) => this.checker.getSymbolAtLocation(p.name))), out: (ts.BinaryExpression | undefined)[] = [];
    const steps = (x: ts.Expression): boolean => {
      x = bare(x);
      if (!ts.isBinaryExpression(x)) return false;
      if (x.operatorToken.kind === K.CommaToken) return steps(x.left) && steps(x.right);
      const by = bare(x.right);
      if (x.operatorToken.kind !== K.EqualsToken || !(ts.isArrowFunction(by) || ts.isFunctionExpression(by) || ts.isIdentifier(by) && given.has(this.symbol(by)))) return false;
      out.push(x);
      return true;
    };
    if (!(ts.isBlock(f.body) ? f.body.statements.every((t) => ts.isExpressionStatement(t) && steps(t.expression)) : steps(f.body))) out.push(undefined);
    return out;
  }
  /** Is the variable assigned, and has it got something wherever the program reads it? Where it has not, or something else than an assignment names
   *  it before (a function that reads it may be called at any time), what it holds first is undefined. */
  private definitelyAssigned(d: ts.VariableDeclaration, l: ts.VariableDeclarationList): boolean {
    if ((l.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Let || !ts.isIdentifier(d.name)) return false;
    const stmt = l.parent, scope = stmt.parent, sym = this.checker.getSymbolAtLocation(d.name)!;
    if (!ts.isVariableStatement(stmt) || modified(stmt, K.ExportKeyword) || !(ts.isBlock(scope) || ts.isSourceFile(scope))) return false;
    const names = (n: ts.Node): boolean => (ts.isIdentifier(n) ? this.symbol(n) === sym : ts.forEachChild(n, names) === true);
    // (a function declaration is there before what stands above it)
    const early = (n: ts.Node): boolean => (ts.isFunctionDeclaration(n) ? names(n) : !isFunction(n) && ts.forEachChild(n, early) === true);
    const at = scope.statements.indexOf(stmt), others = l.declarations.slice(l.declarations.indexOf(d) + 1);
    if (early(scope) || [...scope.statements.slice(0, at), ...others].some(names)) return false;
    let sure = true, some = false;
    const handed = (e: ts.NewExpression): boolean => {
      for (const x of this.stepsAtOnce(e) ?? []) {
        const to = x && bare(x.left), s = to && ts.isIdentifier(to) ? this.symbol(to) : undefined, its = s?.valueDeclaration;
        if (s === sym) return true;
        // (one that stands above it has been declared by then)
        if (!its || !ts.isVariableDeclaration(its) || !ts.isVariableDeclarationList(its.parent) || its.parent.parent.parent !== scope || its.end > e.pos) return false;
      }
      return false;
    };
    /** Has it got something where `n` has been evaluated (and has come out as `truth`)? Undefined where it may have been read or handed over before. */
    const got = (n: ts.Node, truth?: boolean): boolean | undefined => {
      if (!names(n)) return false;
      const e = ts.isExpression(n) ? bare(n) : n;
      if (ts.isPrefixUnaryExpression(e) && e.operator === K.ExclamationToken) return got(e.operand, truth === undefined ? undefined : !truth);
      // (what is evaluated first there)
      const lead: readonly ts.Node[] = ts.isConditionalExpression(e) ? [e.condition] : ts.isCallExpression(e) ? [e.expression, ...(ts.isOptionalChain(e) ? [] : e.arguments)] :
        ts.isTypeOfExpression(e) || ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e) || ts.isAwaitExpression(e) ? [e.expression] :
        ts.isVariableStatement(e) ? e.declarationList.declarations.flatMap((v) => (ts.isIdentifier(v.name) ? v.initializer ?? [] : [])) :
        ts.isNewExpression(e) && !this.stepsAtOnce(e) ? [e.expression, ...(e.arguments ?? [])] : ts.isArrayLiteralExpression(e) ? e.elements :
        ts.isObjectLiteralExpression(e) ? e.properties.flatMap((v): ts.Node[] => (ts.isPropertyAssignment(v) && !ts.isComputedPropertyName(v.name) ? [v.initializer] : [v])) : [];
      for (const x of lead) { const is = got(x); if (is !== false) return is; }
      if (ts.isNewExpression(e)) return handed(e) || undefined;
      if (!ts.isBinaryExpression(e)) return undefined;
      const op = e.operatorToken.kind;
      if (op === K.EqualsToken && ts.isIdentifier(bare(e.left)) && names(e.left)) return names(e.right) ? undefined : true;
      if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) {
        // (what stands on the right is evaluated only where the left has come out so)
        const on = op === K.AmpersandAmpersandToken, l = got(e.left, on), r = l || l === undefined ? l : got(e.right, truth);
        if (truth === on || r === undefined) return r;
        const past = got(e.left, !on);
        return past && r;
      }
      if (stores(op) || op === K.QuestionQuestionToken) return undefined;
      const l = got(e.left);
      return l || l === undefined ? l : got(e.right);
    };
    const look: Look = (n, before, truth) => {
      if (before) return true;
      const is = got(ts.isExpressionStatement(n) ? n.expression : n, truth);
      if (is === undefined) sure = false;
      some ||= is === true;
      return is === true;
    };
    this.waysOfAll(scope.statements.slice(at + 1), false, look);
    return sure && some;
  }

  private declarations(l: ts.VariableDeclarationList): void {
    this.take(l);
    const using = (l.flags & ts.NodeFlags.Using) !== 0;
    for (const d of l.declarations) {
      if (this.caught(l, d)) { this.refuse(d, "a var with the name of a caught value"); continue; }
      this.take(d, d.exclamationToken);
      const space = exportedFrom(d);
      if (space && !ts.isIdentifier(d.name)) { this.refuse(d, "a pattern whose names a namespace exports"); continue; }
      if (!d.initializer && !space && !using && this.definitelyAssigned(d, l)) {
        this.take(d.name);
        continue;
      }
      const apart = this.takenApart(d);
      if (apart) this.takeAll(d.initializer!);
      const v = apart ? this.temp(d) : d.initializer ? this.expr(d.initializer) : this.undef(d);
      if (space) {
        // (one without a value is not there until it gets one, whatever there is by its name)
        const o = this.objectOf(space), k = (d.name as ts.Identifier).text, goal = this.goalOf(d.type ? this.checker.getTypeFromTypeNode(d.type) : this.typeOf(d));
        this.take(d.name);
        if (d.initializer) this.emit(["set", o, k, v], d);
        if (goal !== undefined) this.askField(`${space.name.text}.${k}`, d, goal, o, k, d.initializer !== undefined);
        continue;
      }
      this.bindName(d.name, v, d, !d.initializer && !(l.flags & ts.NodeFlags.BlockScoped));
      if (!apart) this.keepsAnswer(d);
      if (using) this.disposes(l, v, d);
      // (a `var` is undefined before its declaration has run)
      if (!(l.flags & ts.NodeFlags.BlockScoped)) for (const n of namesIn(d.name)) this.bindName(n, this.undef(d), d, true);
      this.askedAgain(d);
    }
  }
  /** `using x = v`: at the end of what is around it the thing is asked to let go, whatever has been thrown there. (It may as well be where
   *  it is declared: no test inside of the block holds behind it, and between one in front and a read behind stand both.) */
  private disposes(l: ts.VariableDeclarationList, v: number, at: ts.Node): void {
    const waits = (l.flags & ts.NodeFlags.BlockScoped) === ts.NodeFlags.AwaitUsing;
    if (waits && !this.awaits()) { this.refuse(l, "await outside of an async function"); return; }
    disposed(this.out(at, true), v, waits);
  }
  /** `var x: any; var x: A;` is one variable, and each of its declarations asks for what it says. */
  private askedAgain(d: ts.VariableDeclaration): void {
    const s = this.checker.getSymbolAtLocation(d.name), goal = d.type && this.goalOf(this.checker.getTypeFromTypeNode(d.type));
    if (s && goal !== undefined && key(s) !== d) this.emit(["copy", this.place(s.name, "variable", d, goal), this.variable(s)], d);
  }
  /** `catch (e) { var e = 1; }` declares a variable of the function and assigns the clause's. (With a pattern in the clause
   *  it is no program.) */
  private caught(l: ts.VariableDeclarationList, d: ts.VariableDeclaration): boolean {
    const names = l.flags & ts.NodeFlags.BlockScoped ? [] : namesIn(d.name).map((n) => n.text);
    for (let p: ts.Node = l.parent; !isFunction(p) && !ts.isSourceFile(p); p = p.parent) {
      const e = ts.isCatchClause(p) ? p.variableDeclaration?.name : undefined;
      if (e && ts.isIdentifier(e) && names.includes(e.text)) return true;
    }
    return false;
  }
  /** Gives the value at `v` to the name, or to each name of the pattern its part. */
  private bindName(n: ts.BindingName, v: number, at: ts.Node, hoist = false): void {
    if (ts.isIdentifier(n)) {
      const s = this.checker.getSymbolAtLocation(n);
      this.take(n);
      if (s) {
        const q = this.variable(s), of = n.parent;
        if (!hoist && (ts.isBindingElement(of) || ts.isVariableDeclaration(of) && ts.isForOfStatement(of.parent.parent))) v = this.remade(v, this.typeOf(n), n);
        if (!hoist && (ts.isBindingElement(of) || ts.isVariableDeclaration(of))) v = this.lookedApart(v, this.typeOf(n), () => this.finding.ofVariable(of), n);
        this.emit(["copy", q, v], at);          // (a name that is missing is an error of the parser's)
        if (!hoist) this.flowWriteLocal(q, v, at, true);
      }
      return;
    }
    this.take(n);
    const array = ts.isArrayBindingPattern(n);
    this.takeApart(n, v, [this.typeOf(n)], n.elements.flatMap((e, i): Part[] => {
      this.take(e);
      if (ts.isOmittedExpression(e)) return [];
      this.take(e.dotDotDotToken);
      const s = this.checker.getSymbolAtLocation(e.name);
      // (a name that has been declared before has that declaration's type, and what this one says is not asked: a pattern may have a type)
      const whole = ts.walkUpBindingElementsAndPatterns(e);
      if (s && key(s) !== e && (ts.isParameter(whole) || whole.type)) { this.refuse(e, "a pattern with a name that is declared before"); return []; }
      const name = e.propertyName ?? (e.name as ts.Identifier);
      return [{ node: e, key: e.dotDotDotToken ? { from: i } : array ? String(i) : this.keyed(name), initial: e.initializer, to: (q) => this.bindName(e.name, q, e, hoist) }];
    }));
  }

  /** What is asked is none of the cases. */
  private noneOf({ expression, caseBlock: { clauses } }: ts.SwitchStatement): Facts {
    return clauses.filter(ts.isCaseClause).reduce<Facts>((l, x) => both(l, this.tag(expression, x.expression, false)), new Map());
  }
  private switch(s: ts.SwitchStatement): FlowWays {
    this.take(s.caseBlock);
    this.expr(s.expression);
    const clauses = s.caseBlock.clauses, cases = clauses.filter(ts.isCaseClause), asks = this.truthOf(s.expression) !== undefined;
    const savedFlow = this.flow, savedLive = this.flowLive;
    const switchFlowKnown = savedFlow && clauses.some((c) => c.statements.some(ts.isFunctionDeclaration)) ? this.cloneEnv(savedFlow) : this.flowKnown;
    let testEnv: FlowEnv | null = savedFlow && savedLive ? this.cloneEnv(savedFlow) : null;
    const caseEnvs: (FlowEnv | null)[] = [], askedExprs: ts.Expression[] = [];
    const switchSplit = testEnv ? ++this.flowSplitId : 0, total = cases.length + 1;
    let negFacts: Facts = new Map(), caseIdx = 0;
    for (const c of clauses) {
      this.take(c);
      if (ts.isCaseClause(c)) {
        if (testEnv) { this.flow = this.cloneEnv(testEnv); this.flowLive = true; } else { this.flowLive = false; }
        // (what is asked for comes behind the others that it has not been)
        if (asks && askedExprs.length) {
          const before = [s.expression, ...askedExprs];
          if (this.flow && testEnv) this.flow = this.narrowEnvByFacts(this.flow, negFacts, before, ++this.flowSplitId, 0, 2);
          this.under(negFacts, before, [c.expression], () => void this.expr(c.expression));
        } else this.expr(c.expression);
        askedExprs.push(c.expression);
        const afterExpr = testEnv && this.flow ? this.flow : null;
        const tests = [s.expression, ...askedExprs];
        caseEnvs.push(afterExpr ? this.narrowEnvByFacts(afterExpr, this.tag(s.expression, c.expression, true), tests, switchSplit, caseIdx++, total) : null);
        negFacts = both(negFacts, this.tag(s.expression, c.expression, false));
        testEnv = afterExpr;
      } else {
        caseEnvs.push(null);
      }
    }
    const defaultEnv = testEnv ? this.narrowEnvByFacts(testEnv, negFacts, [s.expression, ...askedExprs], switchSplit, cases.length, total) : null;
    let before: Facts | undefined;                        // what is known where the clause before goes on into this one
    const known = this.refined.length;                    // (the clauses are one block: a function of one is there in all)
    let begin = 0;                                         // (who comes to a clause comes from the test, or from those before it that go on)
    let pendingEnvs: FlowEnv[] = [];
    const exitLists = new Map<string, FlowEnv[]>();
    for (const [i, c] of clauses.entries()) {
      if (!before) begin = i;
      const own: Facts = ts.isCaseClause(c) ? this.tag(s.expression, c.expression, true) : this.noneOf(s), facts = before ? either(before, own) : own;
      const ownEnv = ts.isCaseClause(c) ? caseEnvs[i]! : defaultEnv;
      if (ownEnv) {
        let skipped = ownEnv;
        for (let j = 0; j < i; j++) skipped = this.addFlowSkip(skipped, clauses[j]!);
        pendingEnvs.push(skipped);
      }
      if (!c.statements.length) {
        before = facts;
        continue;
      }
      const bodyIn = this.joinAllEnvs(pendingEnvs, c);
      pendingEnvs = [];
      if (bodyIn) { this.flow = this.cloneEnv(bodyIn); this.flowLive = true; } else { this.flow = savedFlow ? this.cloneEnv(savedFlow) : undefined; this.flowLive = false; }
      let wClause: FlowWays = new Map();
      this.under(facts, [s.expression, ...cases.map((x) => x.expression)], clauses.slice(begin).flatMap((x) => [...x.statements]), () => { wClause = this.block(c.statements, known, switchFlowKnown); }, [...c.statements]);
      if (!bodyIn) wClause = new Map();
      for (const [k, v] of wClause) if (k !== "") push(exitLists, k, v);
      const norm = wClause.get("");
      if (norm) pendingEnvs.push(norm);
      before = this.waysOfAll(c.statements).has("") ? facts : undefined;
    }
    this.flowLive = savedLive;
    const exits: FlowWays = new Map();
    for (const [k, list] of exitLists) {
      if (k === "break") continue;
      const joined = this.joinAllEnvs(list, s);
      if (joined) exits.set(k, joined);
    }
    const normalOut = this.joinAllEnvs([...pendingEnvs, clauses.some(ts.isDefaultClause) ? null : defaultEnv, ...(exitLists.get("break") ?? [])], s);
    if (normalOut) { exits.set("", normalOut); this.flow = normalOut; }
    else if (savedFlow) this.flow = savedFlow;
    return exits;
  }
}
/** `function f(x) { if (x === null || x instanceof A) return x as any; throw new TypeError("no A"); }`: gives back what it is given. */
export function gives(f: ts.FunctionDeclaration): boolean {
  const x = f.parameters[0]?.name;
  if (!f.body || f.parameters.length !== 1 || !ts.isIdentifier(x!) || f.asteriskToken || f.modifiers) return false;
  const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; }, isX = (e: ts.Expression): boolean => { e = bare(e); return ts.isIdentifier(e) && e.text === x.text; };
  const isNumber = (e: ts.Expression): boolean => ts.isNumericLiteral(e) || (ts.isPrefixUnaryExpression(e) && e.operator === K.MinusToken && ts.isNumericLiteral(e.operand));
  // (what is asked of a number, once it is one: with anything else `|`, `&` and `<=` may run code)
  const ofBits = (e: ts.Expression): boolean => ts.isBinaryExpression(e) && (e.operatorToken.kind === K.AmpersandAmpersandToken ? ofBits(e.left) && bits(e.right)
    : e.operatorToken.kind === K.EqualsEqualsEqualsToken && ts.isTypeOfExpression(e.left) && isX(e.left.expression) && ts.isStringLiteral(e.right) && e.right.text === "number");
  const bits = (e: ts.Expression): boolean => {
    if (!ts.isBinaryExpression(e)) return false;
    if (e.operatorToken.kind === K.GreaterThanEqualsToken || e.operatorToken.kind === K.LessThanEqualsToken) return isX(e.left) && isNumber(e.right);
    if (e.operatorToken.kind !== K.EqualsEqualsEqualsToken) return false;
    const l = bare(e.left);
    return ts.isBinaryExpression(l) && isX(l.left) && isNumber(l.right) && (l.operatorToken.kind === K.BarToken ? isX(e.right) : l.operatorToken.kind === K.AmpersandToken && isNumber(e.right));
  };
  const asks = (e: ts.Expression): boolean => ts.isBinaryExpression(e) && (e.operatorToken.kind === K.BarBarToken ? asks(e.left) && asks(e.right)
    : ofBits(e) || isX(e.left) && (e.operatorToken.kind === K.InstanceOfKeyword ? ts.isIdentifier(e.right) : e.operatorToken.kind === K.EqualsEqualsEqualsToken && (isNumber(e.right) || e.right.kind === K.NullKeyword || (ts.isIdentifier(e.right) && e.right.text === "undefined"))));
  const fine = (s: ts.Statement): boolean => ts.isReturnStatement(s) ? s.expression !== undefined && isX(s.expression)
    : ts.isIfStatement(s) ? asks(s.expression) && !s.elseStatement && fine(s.thenStatement)
      : ts.isTryStatement(s) ? s.tryBlock.statements.every(fine) && s.catchClause?.block.statements.length === 0 && !s.finallyBlock
        : ts.isThrowStatement(s) && ts.isNewExpression(s.expression) && ts.isIdentifier(s.expression.expression) && s.expression.expression.text === "TypeError" && (s.expression.arguments ?? []).every(ts.isStringLiteral);
  const ss = f.body.statements;
  return ss.length > 0 && ts.isThrowStatement(ss.at(-1)!) && ss.every(fine);
}
