// Finds a certificate: what can stand at every place, kept in every property and array, thrown and called.
//
// Not trusted. What comes to one place goes on to all that is filled from there, each value once; and an instruction that
// looks at values is taken up again when there are more of them, for those alone. That goes on until nothing grows any
// more. Where each value came from is remembered for the report. The kernel checks the result, whatever happened here.
//
// How far calls are told apart is decided here too (`context`, `site`). It is a matter of precision and of time, never of
// truth.
import { cramped } from "./memory.ts";
import { Keyed, Lists, NO_ROOM, Pairs, Rows } from "./numbers.ts";
import { ANY_NAME, ASKS, HOLES, NUMBERED, OTHER, TAKEN, TO_PRIMITIVE, TO_STRING_TAG, sources, target, type Answer, type Args, type AVal, type Bitwise, type Cert, type Fn, type Instr, type Numeric, type PKind, type Program, type Test, type Ty } from "./ir.ts";
import { Tables, settled, unlike, answers, arrayCoercers, arrayKeeps, arrHit, asksArrays, bag, bitwise, alike, coercers, covers, either, foreign, functionMembers, givenKinds, highest, isBig, isIndex, isLiteral, isMade, isIndexBelow, isSharp, isOutside, keysOf, ownSymbols, symbolNames, mayBig, maySame, mayNumber, maySpell, mayStr, mayTruthy, namesElement, noThing, numsGiven, objectMembers, plain, unspelled, withAnswer, told, upper } from "./tables.ts";

/** What is kept in one place, property or array has a number, from 1 on. */
export type Holder = number;
/** What it is. `all`: all that a thing has, put together for whoever asks for any of it. (Of some there is nothing to say.) */
export type Kept = { place: number } | { field: number; key: string } | { elem: number } | { all: number } | { by: "throw" | "prototype" | "accessor" } | undefined;
/** How a value came to where it is kept: by which instruction, and from where (0: it was made there). */
export interface Origin { f: number; n: number; from: Holder }

/** What is known of a holder: the list of its values as they came, the last arrival of some, and how many of them have gone
 *  on; whether it waits for that; how many numbers and texts are told by themselves; the first and the last of the edges to
 *  where all that comes here goes on; who takes each value once, and who has looked at them together, and looks again when
 *  there are more; and what it is: a number, and in the lowest bits of what. */
const VALUES = 0, ARRIVED = 1, SENT = 2, WAITS = 3, LITERALS = 4, FIRST = 5, LAST = 6, TAKERS = 7, READERS = 8, IS = 9, WHOLE = 10, TOLD = 11, BASE = 12, HOLDER = 13;
const PLACE = 1, FIELD = 2, ELEM = 3, ALL = 4, THROWN = 5, ABOVE = 6, ACCESSOR = 7;
/** An arrival: how one value came to the holder, and all behind it up to the next arrival; which of its values that is; and
 *  the arrival before. (An edge brings many at once.) */
const HOW = 0, SINCE = 1, BEFORE = 2, ARRIVAL = 3;
/** A call that enters a context: the caller's, its instruction (one higher here, or 0), the function, the context that has
 *  made it, its `this`, and the one that it enters. */
const ENTERED = 5, ENTER = 6;
/** An edge, the way from one holder to another, laid by an instruction. With a turn another value arrives, or none (-1).
 *  And the next of those that go on from the same. */
const FROM = 0, TO = 1, AT = 2, TURN = 3, NEXT = 4, EDGE = 5;
/** What the turn is, and the step that has laid the edge. */
const WHAT = 0, BY = 1, TURNED = 2;
type Turn = (v: number) => number;
/** A step: an instruction in one of its contexts; or what happens when a value (one higher here, or 0), at the instruction,
 *  becomes a primitive. `DONE`: how many of the values that it takes one by one it has been through, at each of up to two
 *  places; with `AGAIN` it begins anew, since something else that it has looked at has grown. */
const CONTEXT = 0, WHERE = 1, VALUE = 2, STATE = 3, DONE = 4, STEP = 6;
const WAITING = 1, AGAIN = 2;
/** Where something that an instruction looks at grows it begins anew, with all that stands where it reads, calls or stores: with hundreds of things, for each of which something
 *  grows. So after `OFTEN` times it takes each by itself (`ALONE`), and then only the one begins anew that has looked at what grew. (From `ONCE` on the state counts.) */
const ALONE = 4, ONCE = 8, OFTEN = 6;
const BY_THEMSELVES: ReadonlySet<Instr[0]> = new Set(["get", "set", "own", "index", "setIndex", "callm", "call", "elem", "values", "accessor", "spread", "assign"]);

/** An instruction for which there is no rule, and why; `at`: where the program calls for it, when it is the library's. `of`: there is none for
 *  this value at this place of the instruction, or, without a value, for what is no number there. */
export interface Gap { f: number; n: number; why: string; at: { f: number; n: number }; of?: { operand: number; value: AVal | undefined; id?: number | undefined } }
/** A value with its number, and how it first came to where it stands. */
export interface Held { value: AVal; id: number; origin: Origin }

export interface Proof {
  cert: Cert;
  /** The same, with what it says of the types for these goals. */
  certFor(goals: readonly (readonly [place: number, ty: number])[]): Cert;
  /** Where something from outside is called: context and instruction. (The kernel sees to it that what is handed over there has gone out.) */
  callsOut: readonly (readonly [x: number, n: number])[];
  /** Is it all that there is? Not where there was no room for that. */
  finished: boolean;
  /** Which of the ways to tell calls apart has come to an end: the later ones tell less apart. */
  way: number;
  /** How many values it has put somewhere. */
  size: number;
  gaps: Gap[];
  /** The values at a place in all runs of its function, context by context. */
  at(place: number): Held[];
  /** What the holder is, for the way back that is told of a value. */
  is(h: Holder): Kept;
  /** How the value came there, back to where it was made. */
  back(h: Holder, value: number): Origin[];
  /** Is the function ever called? */
  runs(f: number): boolean;
  /** Is it an instance of one of the classes? Where the program has made something else its prototype, or that of one on the way
   *  to the class's, it is none any more: then this says where. */
  isOne(v: AVal, classes: readonly number[]): boolean | Origin;
  /** Does value `id` satisfy declared type `tid` in the certificate (mirroring the kernel's `proved`)? */
  satisfies(id: number, tid: number): boolean;
  /** Where a value that does not satisfy the type speaks against it, if that is something that it keeps: the names on the way there, each
   *  a property's or null for any of many, and what stands there: more than one thing where some of several types speak against each, and
   *  none where a getter gives it that has not run. */
  against(id: number, tid: number): Against | undefined;
  /** May `instanceof` say so of it, whether or not it is one? */
  seems(v: AVal, classes: readonly number[]): boolean;
  /** May a test of the value alone come out so, as the search itself decides it? */
  passes(id: number, test: Test, truth: boolean): boolean;
  /** Where a thing with this name is made. */
  madeAt(name: number): { f: number; n: number };
}

export interface Against { at: readonly (string | null)[]; values: readonly AVal[] }

/** `told`: which of its function's calls it is for, roughly. `by`: the context that entered it first, and where (outside of
 *  the library). `self`: the object that its method was called on. `places`: where the holders of its places begin. `outer`:
 *  is it for the calls that code from outside can make? */
interface Context { f: number; around: number; depth: number; told: string; by: number; at: number; call: string; self: number | undefined; places: number; outer: boolean }

/** How far things are told apart, and how many values that may come to: where it is more, the search begins again with the
 *  next, and gives up after the last. (What is told apart multiplies what is kept; but where nothing is, all that a program
 *  has comes to wherever it hands something through, and that is the most there can be.) */
interface Way {
  /** The calls of a function are told apart while its contexts have no more than so many instructions together, and `CALLS`
   *  in any case: hundreds of a small function's, four of a large one's. (Then as many again, more roughly.) */
  calls: number;
  /** Objects made inside of methods of objects made inside of methods ... are one from here on. (An iterator's result is
   *  the third.) */
  depth: number;
  /** In so many places instances of one class are made. */
  sites: number;
  /** Where there are more literals than that, it is any number or any text. (In a large program every text gets to where a
   *  path goes, and that was four fifths of all there was.) */
  literals: number;
  /** Only what its types leave open is told apart (`Apart`): for the rest the types say by themselves what comes together. */
  typed: boolean;
  room: number;
}
/** All that a test of a property asks, with the values to compare with: two that ask the same let the same through. */
function asksWhat(t: Test & { 0: "tag" | "number" | "prop" }, es: readonly number[], truth: boolean): string {
  return `${t[0]} ${truth} ${t[0] === "tag" ? es[0] : t[0] === "prop" ? (t[2][0] === "inst" ? `inst ${es[0]}` : t[2].join(" ")) : t.slice(2).join(" ")} ${t[1]}`;
}
/** A test has not let the value through: nor does it while all that it has looked at together holds as many values as it did, and,
 *  where it lacked something that a prototype may get, no prototype has got anything for the first time (`woken`). */
interface Refusal { v: number; on: Holder[]; born: number[]; many: number; lacks: boolean; woken: number }
/** What a step has asked of values, of how many it has, and those of them that have not come through. */
interface Asked { ask: number; done: number; refused: Refusal[]; through: Map<number, number> | undefined }
const WAYS: Way[] = [{ calls: 1000, depth: 3, sites: 48, literals: 1000, typed: false, room: 3_000_000 },
  // (a class of lists that gives new ones, each of which gives new ones, has so many after three times: once is most often enough)
  { calls: 1000, depth: 1, sites: 12, literals: 1000, typed: false, room: 3_000_000 }, { calls: 20_000, depth: 8, sites: 1000, literals: 48, typed: true, room: 40_000_000 },
  { calls: 0, depth: 2, sites: 0, literals: 32, typed: false, room: 40_000_000 }];
const CALLS = 4;
/** Where a class has too many instances to tell them all apart, so many times as many are told by where they are made and for which call. */
const ROUGHLY = 4;
/** (Of what gives something by what it is given each call counts, also in a small program, and also where it is long.) */
const OPEN = 8000;
/** A program of so many instructions is large. (Of 180,000 lines it has 770,000, and puts eighteen million values somewhere.) */
const LARGE = 500_000;
/** So much room there is for each instruction, where the first ways had too little: a small program that needs more than that has not enough in a large one. */
const APIECE_OF_ROOM = 200;
/** The search with calls told apart is given up as well where it only looks again and again at what there is: so many times, and
 *  so many more for each value that it has put somewhere. (Of a program of 180,000 lines it looks at each three times.) */
const LOOKS = 20_000_000, AGAINST = 50;
/** Of so many numbers that a test lets through each is told by itself. */
const FEW = 8;
/** Of what stands somewhere every primitive, and one thing of each sort that `===` tells apart, or -1. */
interface Sorts { plain: number[]; literal: number; made: number; other: number }
const NO_SORTS = (): Sorts => ({ plain: [], literal: -1, made: -1, other: -1 });
const SOME_WHOLE: AVal = ["prim", "num", [true, "whole"]] as unknown as AVal;
/** So many accessors of a thing are gone through for each name. */
const MANY = 8;
const BY_THE_OUTSIDE = "by the outside";
/** In one instruction this tells which arguments they are. */
const SHAPES = 64, shapeOf = ([fixed, more]: Args, d: number | undefined): number => Math.min(fixed.length, 15) * 4 + (more === undefined ? 0 : 2) + (d === undefined ? 0 : 1);
/** So many places are looked through, one behind the other, for something from outside. */
const SIEVES = 32;
/** What the library makes is told apart so much further: the iterator of a `Map`, what its `next()` gives, and the pair in that
 *  are made in methods of methods. So is which `Map`
 *  it is, since one for all would mix everything that is ever kept in any: up to so many, and then one for each expression
 *  that makes them. */
const DEEPER = 3, COLLECTIONS = 2000;
/** The methods of the library's that are told apart by the instruction that calls them besides the object. */
const SITED = new Set(["Promise.then", "Promise.catch", "Promise.finally", "Set.union", ...["DisposableStack", "AsyncDisposableStack"].flatMap((c) => ["use", "adopt", "defer"].map((m) => `${c}.${m}`)), "node:child_process.ChildProcess.on"]);
/** One number for two: the first times so many, and the second. */
const APIECE = 2 ** 26;
/** The first indices of an array are told apart, as of a pair. Further on it has elements. */
const INDICES = 8;

/** The functions whose types leave open what they are given and what they give (a type parameter, `any`), each with what
 *  tells it apart: its calls, or the object for a method of a class with type parameters; and those classes. (Whoever says so
 *  may be wrong: what is proved is proved all the same.) `one`: those that do the same whoever calls them, and with all that they are given. */
export interface Apart { fns: ReadonlyMap<number, "calls" | "object">; classes: ReadonlySet<number>; one?: ReadonlySet<number> }
/** `library`: the functions that belong to the library's classes. `limit`: how many values may be kept. (The tests ask for
 *  certificates that are not finished, and for little room: `room` before the last way is gone, `most` in that one, too, which is
 *  given up then like the others where it only looks again and again. `looks`: what `LOOKS` and `AGAINST` say.) `endsAt`: where
 *  something has no rule for this reason, nobody asks for the rest. `unmet`: nor where something that the program has made gets out: it has been lowered as if nothing did, and
 *  is again. What is said then is not all that there is. `from`: the ways before this one had no room for a part of the program. */
export interface Wanted { from?: number; library?: ReadonlySet<number>; apart?: Apart; limit?: number; room?: number; most?: number; looks?: readonly [number, number]; endsAt?: string; unmet?: boolean }
export function prove(p: Program, { library = new Set(), apart = { fns: new Map(), classes: new Set() }, limit = Infinity, room = Infinity, most = Infinity, looks = [LOOKS, AGAINST], endsAt, unmet = false, from = 0 }: Wanted = {}): Proof {
  // (a large program has no room for the first way, and it takes time to find that out)
  const size = p.fns.reduce((n, f) => n + f.code.length, 0), large = size > LARGE, least = WAYS[0]!.room;
  try {
    for (const way of WAYS.slice(Math.max(from, large ? 2 : 0))) { const found = search(p, library, apart, way, limit, Math.min(way.room, way.calls > 0 ? Math.min(room, Math.max(least, size * APIECE_OF_ROOM)) : most), way.calls === 0 && most === Infinity ? undefined : looks, endsAt, unmet); if (found) return found; }
  } catch (e) { if (e !== NO_RULE) throw e; }
  // (nothing is left but to say so)
  return { ...search(p, library, apart, WAYS.at(-1)!, 0, Infinity, undefined, undefined)!, finished: false };
}
/** A prototype has lost something that its class has declared, or `new` has made an object of a function, which inherits from what
 *  stands under that one's `prototype`. Then whatever finds something in a prototype has to look where that is found now, which
 *  costs time, and few programs do such a thing: the search begins again, and looks. */
const LINKED = new Error("a thing inherits from something else than its class's prototype");
/** What nobody asks for the rest of a program with has turned up. */
const NO_RULE = new Error("something has no rule");
/** (What is too much is let go of before the search begins again.) */
function search(p: Program, library: ReadonlySet<number>, apart: Apart, way: Way, limit: number, room: number, most: Wanted["looks"], endsAt: string | undefined, unmet = false, relinks = false): Proof | undefined {
  const s = new Prover(p, library, apart, way, Math.min(limit, room), most, endsAt, unmet, relinks);
  let enough = true;
  try { s.run(); } catch (e) {
    if (e !== NO_ROOM) s.drop();
    if (e === LINKED) return search(p, library, apart, way, limit, room, most, endsAt, unmet, true);
    if (e !== NO_ROOM) throw e;
    enough = false;
  }
  if (enough && s.size < room && !s.lost) return s.proof();
  s.drop();
  return undefined;
}

/** The tests that ask nothing but the value itself, which is always the same: what they let through does not depend on where they stand. */
const ASKS_IT_ALONE: ReadonlySet<string> = new Set(["arr", "typeof", "made", "unsaid", "born", "body", "isa"]);
/** What so many tests one after the other have let through of a base is one itself, and where there are so many of these, of so few: there would be one for each choice of tests. */
const CHOICES = 12, MANY_BASES = 2000, FEWER_CHOICES = 2;
/** Where in an instruction the thing stands that it reads, changes or calls. */
const THING: ReadonlyMap<Instr[0], number> = new Map([...(["get", "own", "accessor", "protoOf", "index", "elem", "values", "assume", "call", "callm", "new"] as const).map((k) => [k, 2] as const),
  ...(["set", "define", "preset", "getter", "setter", "setIndex", "defineIndex", "accessorIndex", "putElem", "putNamed", "delete", "relink", "assign", "spread"] as const).map((k) => [k, 1] as const)]);
/** Those that have a name worked out at the second place. */
const NAMED_BY: ReadonlySet<Instr[0]> = new Set(["setIndex", "defineIndex"]);
/** (Nobody adds to it.) */
const NONE: number[] = [];
class Prover {
  private readonly p: Program;
  private readonly library: ReadonlySet<number>;
  private readonly apart: Apart;
  private readonly t: Tables;
  /** The constructors, and the functions that set an instance's fields. */
  private readonly builds: ReadonlySet<number>;
  /** For each function how many of its calls are told apart. */
  private readonly calls: readonly number[];
  private readonly way: Way;
  /** Does it go on, however often it has looked? */
  private readonly most: Wanted["looks"];
  private readonly endsAt: string | undefined;
  /** Is it over where something that the program has made gets out? And has that been so? */
  private readonly unmet: boolean;
  private met = false;
  /** The places into which one test alone puts anything. */
  private readonly onlyTested: ReadonlySet<number>;
  private readonly limit: number;
  private work = 0;
  private readonly vals: AVal[] = [];
  /** Of each value what it is without a literal's text. */
  private readonly whole: number[] = [];
  /** What a property is asked, by a number from 1 on, and of which values it has come out so. */
  private readonly asked = new Map<string, number>();
  private readonly passed = new Pairs();
  private readonly covered = new Uint32Array(1 << 17);
  private readonly ids = new Map<string, number>();
  private readonly ctxs: Context[] = [];
  private readonly ctxOf = new Map<string, number>();
  /** How many contexts each function has of those that are told apart in full, and of the rough ones. */
  private readonly full: number[];
  private readonly rough: number[];
  private readonly enters = new Keyed(ENTER, ENTERED);
  /** The context in which code from outside runs a function, by that and the context that it was made in. */
  private readonly outers = new Map<number, number>();
  /** The instructions, with their contexts, by which something is called that comes from outside. */
  private readonly callsOut = new Set<number>();
  /** Of a holder behind a test of what made a value those in front of it, and of one in the entry what its values are copied or let through from. */
  private readonly sieved = new Map<Holder, Holder[]>();
  /** The holders of which it has been found that something from outside may have been in front. */
  private readonly behindOutside = new Set<Holder>();
  /** What a call does but for its `this`, for a context that code from outside runs: a step by itself, once for each of the
   *  instructions. (Whatever has gone out is called there with whatever has: that is so many calls that each has to be looked
   *  at once.) */
  private rests: (() => void)[] = [];
  private readonly rested = new Pairs();
  /** The same for functions from outside: once for each of the instructions and each way to be handed something and to give something back. */
  private readonly handedTo = new Pairs();
  private readonly waysTo = new Map<string, number>();
  /** The step for which it is done, where one goes through what another one has found; and which of those there are. */
  private asker = 0;
  private readonly accessed = new Keyed(3, 3);
  private readonly sites = new Map<string, number>();
  private readonly things: { f: number; n: number; depth: number }[] = [];
  private readonly siteOf = new Map<string, number>();
  private readonly instances = new Map<number, Set<number>>();
  /** All that is kept anywhere, and how it got there: see the names of the columns above. */
  private readonly holders = new Rows(HOLDER);
  private readonly values = new Lists(this.holders, VALUES);
  private readonly arrivals = new Rows(ARRIVAL);
  private readonly takers = new Lists(this.holders, TAKERS);
  private readonly readers = new Lists(this.holders, READERS);
  /** What comes from one of a few holders in which there is much, as from what code from outside has got hold of, is not written down again
   *  in each of the others: such a one only says that all of that is there, now and later. These few are the bases, and have a number;
   *  how the whole of one came to a holder stands by the two. (Nine of ten values that a library has anywhere are of that kind.) */
  private readonly wholes = new Lists(this.holders, WHOLE);
  private readonly bases: Holder[] = [0];
  private readonly cameWhole = new Map<number, number>();
  /** What tests let through of a base is a base as well: of which one, by which tests, and after how many; and that one by what it is of. */
  private readonly rootOf: number[] = [];
  private readonly testsOf: number[][] = [];
  private readonly depthOf: number[] = [];
  private readonly partOf = new Map<string, number>();
  /** Who is told of a base only when there is something in it. */
  private readonly awaiting = new Map<number, [to: Holder, how: number][]>();
  /** The turns that ask nothing but the value: whether each gives a value as it is or not at all; and the tests that may give another one. */
  private readonly sieves = new Map<number, boolean>();
  private readonly changing = new Set<number>();
  /** How far a step has been through the bases whose whole is at the first and the second of the places that it takes values from; and does the step begin anew? */
  private throughBases = new Map<number, Map<number, number>>();
  private anew = false;
  private readonly edges = new Rows(EDGE);
  private readonly turned = new Rows(TURNED);
  private readonly steps = new Rows(STEP);
  /** How values came to where they are kept that came by no edge: the instruction, and from where. */
  private readonly origins = new Rows(2);
  /** Of an instruction, by its number among all of the program's, the origin of what is made there. */
  private readonly made: Int32Array;
  /** The turns, and those that many edges have, by what they do. */
  private turns: Turn[] = [(v) => v];
  private readonly common = new Map<number | string, number>();
  /** The names of the properties, by their holders; of a holder the values of which only what a test has said is known; and
   *  what every number there has answered, where only a test lets any in. */
  private readonly keys = new Map<Holder, string>();
  private readonly likes = new Map<Holder, number[]>();
  private readonly tested = new Map<Holder, AVal>();
  /** The numbers of the enums that are asked for as those from one to another, the fewest first. */
  private readonly ranges: readonly AVal[];
  /** The bits of the flags that are asked for. */
  private readonly flags: readonly number[];
  /** The number of a function's first instruction among all, and of each instruction the function; of a place its number among
   *  those of its function, and how many each has. */
  private readonly begins: Int32Array;
  private readonly inside: Int32Array;
  private readonly placeOf: Int32Array;
  private readonly placesOf: Int32Array;
  /** The holders of the places of each context; and of places that the module uses and that are another function's. */
  private readonly slots = new Rows(1);
  private readonly strange = new Map<number, Holder>();
  private readonly evals = new Map<number, Holder>();
  private readonly field = new Map<number, Map<string, Holder>>();
  private readonly elems = new Map<number, Holder>();
  /** The properties an object may have lost by deletion, setter replacement, or escape (`null`: any property). */
  private readonly deleted = new Map<number, Set<string | null>>();
  /** The names under which an object has none of what it may have under others: those that the first type of what was put into it tells of. */
  private readonly without = new Map<number, ReadonlySet<string>>();
  /** Steps that read a born property of a value while it was not yet deleted. */
  private readonly bornWaiters = new Map<number, Set<number>>();
  /** What the program has made the prototype of a thing; that, with all that is found from there; and what a thing finds so,
   *  itself or by a prototype above it. (Only where the program does anything of the kind.) */
  private readonly relinks: boolean;
  /** Does the program delete anything itself? Only then what somebody hands over loses something. */
  private readonly deletes: boolean;
  /** Does the program give something an accessor under a name that is worked out, or (`tagged`) one that says how the
   *  library's `toString` calls it? */
  private readonly loose: boolean;
  private readonly tagged: boolean;
  private readonly links = new Map<number, Holder>();
  private readonly beyond = new Map<number, Holder>();
  private readonly finds = new Map<number, Holder>();
  /** The accessors that an object or a class has itself. */
  private readonly getters = new Map<number, Map<string, Holder>>();
  private readonly setters = new Map<number, Map<string, Holder>>();
  /** All that each thing has itself, under whatever name; what it has under those of elements; and all that reading any gives
   *  but for what its getters do. */
  private readonly alls = new Map<number, Holder>();
  private readonly numbers = new Map<number, Holder>();
  private readonly anys = new Map<number, Holder>();
  /** Where goes what an instance or a class is given under names that nobody knows, if it ever is. */
  private readonly later = new Map<number, { by: number; to: Holder }[]>();
  /** What is done when a thing has something under another name; and who has looked at the names of its accessors. */
  private readonly followers = new Map<number, { by: number; f: (k: string, h: Holder) => void }[]>();
  private readonly watchers = new Map<number, Set<number>>();
  /** The steps for which an instance or a prototype has no accessor of its own yet, or a prototype above has not been given
   *  anything: the first that one gets wakes them. (Few have any: a holder for each name that is read of each instance would be
   *  much of the memory.) */
  private readonly lacking = new Set<number>();
  /** How often those have been woken. */
  private woken = 0;
  /** What the steps that test a property have asked; what has been refused, by what is asked and the value; and the one that is
   *  looked for now. */
  private readonly askedBy = new Map<number, Asked>();
  private readonly refusals = new Map<number, Map<number, Refusal>>();
  private refusal: Refusal | undefined;
  /** The prototypes of a class's chain, by the class. */
  private readonly chainProtos = new Map<number, number[]>();
  /** What has been copied from which thing to which. */
  private readonly copied = new Set<string>();
  private readonly thrown: Holder;
  private readonly coerced: Holder;
  private readonly shrunk: Holder;
  /** What code from outside has got hold of; and the module's instructions that say what it does with that. */
  private gone: Holder = 0;
  /** What the library keeps where the program can find it again. */
  private keeps: Holder = 0;
  /** What the program has stored in something from outside of which a type is known. */
  private stored: Holder = 0;
  private readonly theirs: ReadonlySet<number>;
  /** Is it said what that does with something of the program's? */
  private readonly meets: boolean;
  /** The functions of the library's that never ask who `this` is, as what `bind` makes: they do the same for every object. */
  private readonly aloof: ReadonlySet<number>;
  private readonly gaps = new Map<string, Gap>();
  private readonly flat: number[];
  private readonly outside: number[];
  /** Which holder goes on to which other, by the turn too; and of which a step has said that nothing but what is plain may be there. */
  private readonly laid = new Pairs();
  private readonly needed = new Pairs();
  private readonly lengthWatched = new Pairs();
  /** What the search alone needs of all that, and what tells what it has found. */
  private readonly passing = [this.takers, this.readers, this.turned, this.steps, this.laid, this.needed, this.lengthWatched, this.rested, this.handedTo, this.accessed];
  private readonly lasting = [this.holders, this.values, this.wholes, this.arrivals, this.edges, this.origins, this.slots, this.enters];
  size = 0;
  private looks = 0;
  private grown: Holder[] = [];
  private waiting: number[] = [];
  /** The step that is done now: its context, its function, the instruction in that and among all. */
  private now = this.steps.add();
  private x = 0;
  private f = 0;
  private n = 0;
  private here = 0;
  /** How what the step puts somewhere has come there (one for all that comes from one holder). */
  private origin = 0;

  constructor(p: Program, library: ReadonlySet<number>, apart: Apart, way: Way, limit: number, most: Wanted["looks"], endsAt: string | undefined, unmet: boolean, relinks: boolean) {
    this.p = p;
    this.most = most;
    this.library = library;
    this.apart = apart;
    const width = (t: Ty): number => (t[0] === "like" && t[1].length === 3 && t[1][0]![1] === "least" && t[1][1]![1] === "least" ? t[1][1]![2] - t[1][0]![2] : 0);
    this.ranges = p.types.filter((t): t is Extract<Ty, ["like", ...unknown[]]> => width(t) > 0).sort((a, b) => width(a) - width(b)).map((t) => ["prim", "num", ...t[1]] as unknown as AVal);
    this.flags = p.types.flatMap((t) => (t[0] === "like" && t[1][0]?.[0] && t[1][0][1] === "bits" && t[1][0][3] === 0 ? [~t[1][0][2]] : []));
    this.relinks = relinks || p.fns.some((f) => f.code.some((i) => i[0] === "relink"));
    this.deletes = p.fns.some((f) => f.code.some((i) => i[0] === "delete"));
    this.loose = p.fns.some((f) => f.code.some((i) => i[0] === "accessorIndex"));
    this.tagged = this.loose || p.fns.some((f) => f.code.some((i) => i[0] === "getter" && i[2] === TO_STRING_TAG)) || p.classes.some((c) => c.members.some((m) => m[0] === TO_STRING_TAG && m[1] === "accessor"));
    this.builds = new Set(p.classes.flatMap((c) => [c.ctor, c.init]).filter((f) => f !== null));
    const written = new Map<number, number>(), tests = new Set<number>();
    for (const { code } of p.fns) for (const i of code) { const q = target(i); if (q !== undefined) written.set(q, (written.get(q) ?? 0) + 1); if (i[0] === "assume" && i[3][0] === "value") tests.add(i[1]); }
    this.onlyTested = new Set([...tests].filter((q) => written.get(q) === 1));
    // (without what is only there because a type asks for it, or how far calls are told apart would depend on the types)
    const size = (f: Fn): number => f.code.reduce((n, i) => (i[0] === "copy" || i[0] === "own" || i[0] === "undef" || i[0] === "null" ? n : n + 1), 1);
    this.calls = p.fns.map((f, i) => (way.calls > 0 && (!way.typed || apart.fns.has(i)) ? Math.max(CALLS, Math.floor((apart.fns.get(i) === "calls" ? Math.max(way.calls, OPEN) : way.calls) / size(f))) : 0));
    this.way = way;
    this.endsAt = endsAt;
    this.unmet = unmet;
    this.limit = limit;
    this.t = new Tables(p, true);
    this.full = p.fns.map(() => 0);
    this.rough = p.fns.map(() => 0);
    this.begins = new Int32Array(p.fns.length + 1);
    p.fns.forEach((f, i) => { this.begins[i + 1] = this.begins[i]! + f.code.length; });
    const all = this.begins[p.fns.length]!;
    this.made = new Int32Array(all + 1);
    this.inside = new Int32Array(all + 1);
    p.fns.forEach((_, i) => this.inside.fill(i, this.begins[i]!, this.begins[i + 1]!));
    this.placesOf = new Int32Array(p.fns.length);
    this.placeOf = Int32Array.from(p.home, (f) => this.placesOf[f]!++);
    this.thrown = this.holder(THROWN);
    this.coerced = this.holder();
    this.shrunk = this.holder();
    for (const h of [this.coerced, this.shrunk, this.thrown]) this.based(h);
    const theirs = p.fns[0]!.code.findIndex((i) => i[0] === "outside" && i[1] === p.out);
    this.meets = theirs >= 0;
    this.theirs = new Set(p.fns[0]!.code.flatMap((i, n) => ((this.meets && n >= theirs) || target(i) === p.out || sources(i).includes(p.out) ? [n] : [])));
    const asked = new Set(p.fns.flatMap((f) => f.code.flatMap(sources)));
    this.aloof = new Set([...library].filter((f) => !asked.has(p.fns[f]!.self)));
    // (in the order in which the kernel names them: it is quick where two sets have one order)
    this.outside = [this.val(["outside"]), this.val(["undef"]), this.val(["null"]), ...(["num", "str", "bool", "big", "sym"] as PKind[]).map((k) => this.val(["prim", k]))];
    this.flat = this.outside.slice(1);
  }

  /** Has it given up? What was still to be done then is gone, however much comes after that. */
  lost = false;
  /** Has it looked at things too often? (What tells nothing apart goes on to the end.) */
  private tooOften(): boolean { return this.most !== undefined && this.looks > this.most[0] + this.most[1] * this.size; }
  run(): void {
    this.begin(0, 0, 0, "", undefined);
    this.gone = this.in(0, this.p.out);
    this.keeps = this.in(0, this.p.kept);
    this.stored = this.in(0, this.p.given);
    for (const h of new Set([this.gone, this.keeps, this.stored])) this.based(h);
    while (this.waiting.length > 0 && this.size < this.limit && !this.lost && !this.met) {
      const steps = this.waiting;
      this.waiting = [];
      for (const s of steps) {
        const { of } = this.steps, i = s * STEP, v = of[i + VALUE]!;
        this.anew = of[i + DONE] === 0 && of[i + DONE + 1] === 0;
        let state = of[i + STATE]! & ~(WAITING | AGAIN);
        this.turnTo(s);
        if ((of[i + STATE]! & AGAIN) !== 0 && (state & ALONE) === 0) {
          this.anew = true;
          of[i + DONE] = of[i + DONE + 1] = 0;
          this.throughBases.delete(2 * s); this.throughBases.delete(2 * s + 1);
          if ((state += ONCE) >= OFTEN * ONCE && v === 0 && BY_THEMSELVES.has(this.p.fns[this.f]!.code[this.n]![0])) state |= ALONE;
        }
        of[i + STATE] = state;
        if (this.met || (this.lost = this.tooOften())) break;
        if (v === 0) this.step(this.p.fns[this.f]!.code[this.n]!); else if (v > 0) this.primitive(v - 1); else this.rests[-v - 1]!();
      }
      // (first everything goes as far as it does by itself)
      while (this.grown.length > 0 && !this.met) { const hs = this.grown; this.grown = []; for (const h of hs) this.send(h); }
    }
    // (what is left to ask is what stands where, and how it came there)
    for (const t of this.passing) t.drop();
    for (const m of [this.askedBy, this.refusals, this.common, this.ids, this.ctxOf, this.followers, this.watchers, this.later, this.lacking, this.bornWaiters, this.copied]) m.clear();
    this.throughBases = new Map();
    this.sorts.clear();
    this.turns = [];
    this.rests = [];
  }
  drop(): void { for (const t of [...this.passing, ...this.lasting]) t.drop(); }
  proof(): Proof {
    const sets: number[][] = [], known = new Map<string, number>(), full = (h: Holder): boolean => h !== 0 && this.many(h) > 0;
    // (whoever has as many of the same row's values has the same)
    const same = new Map<number | string, number>();
    const set = (h: Holder): number => {
      const own = this.values.whose(h) * 2 ** 27 + this.values.count(h), as = this.wholes.count(h) === 0 ? own : `${this.values.count(h) === 0 ? "" : own} ${this.wholes.all(h).sort((a, b) => a - b).join()}`;
      let i = same.get(as);
      if (i !== undefined) return i;
      const values = this.allOf(h).sort((a, b) => a - b), key = values.join();
      i = known.get(key);
      if (i === undefined) { known.set(key, (i = sets.length)); sets.push(values); }
      same.set(as, i);
      return i;
    };
    const named = (of: Map<number, Map<string, Holder>>): [number, string, number][] => [...of].flatMap(([v, m]) => [...m].filter(([, h]) => full(h)).map(([k, h]): [number, string, number] => [v, k, set(h)]));
    const cert: Cert = {
      vals: this.vals,
      sets,
      ctxs: this.ctxs.map((c) => [c.f, c.around]),
      enter: Array.from({ length: this.enters.count - 1 }, (_, i): Cert["enter"][number] => { const [x, n, f, e, self, y] = this.enters.of.subarray(ENTER * (i + 1)); return [x!, n === 0 ? null : n! - 1, f!, e!, self!, y!]; }),
      outer: [...this.outers].map(([k, y]) => [Math.floor(k / APIECE), k % APIECE, y]),
      site: [...this.siteOf].map(([k, s]) => { const [x, n] = k.split(" "); return [Number(x), Number(n), s]; }),
      place: this.ctxs.flatMap((c, x) => this.placesIn(c, x).filter(full).map((h): [number, number, number] => [x, this.holders.of[h * HOLDER + IS]! >> 3, set(h)])),
      field: named(this.field),
      elems: [...this.elems].filter(([, h]) => full(h)).map(([v, h]): [number, number] => [v, set(h)]),
      anys: [...this.anys].map(([v, h]): [number, number] => [v, set(h)]),
      getters: named(this.getters),
      setters: named(this.setters),
      links: [...this.links].filter(([, h]) => full(h)).map(([v, h]): [number, number] => [v, set(h)]),
      finds: [...this.beyond].filter(([, h]) => full(h)).map(([v, h]): [number, number] => [v, set(h)]),
      thrown: set(this.thrown),
      coerced: set(this.coerced),
      evals: [...this.evals].map(([c, h]) => [c, this.allOf(h)]),
      deleted: [...this.deleted].map(([v, ks]): [number, (string | null)[]] => [v, ks.has(null) ? [null] : [...ks]]),
      shrunk: set(this.shrunk),
      apart: [...this.without].map(([v, ks]): [number, string[]] => [v, [...ks]]),
      ...this.t.compared(),
    };
    const called = new Map<number, Context[]>(), main = this.ctxs[0]!;
    const linked = new Map(cert.links.map(([v]) => [this.vals[v]!.join(" "), this.links.get(v)!]));
    // (where the program has made something else its prototype than that of one of these classes)
    const other = (v: AVal, classes: readonly (number | null)[]): Origin | undefined => {
      const h = linked.get(v.join(" ")), at = h === undefined ? -1 : this.allOf(h).findIndex((b) => { const to = this.vals[b]!; return to[0] !== "proto" || !classes.includes(to[1]); });
      return at < 0 ? undefined : this.cameBy(this.arrived(h!)[at]!);
    };
    const isOne = (v: AVal, classes: readonly number[]): boolean | Origin => {
      const chain = v[0] === "inst" ? this.t.chain(v[1]) : [];
      if (!linked.size) return chain.some((c) => classes.includes(c));
      // (what inherits from the prototype of a class on the way up to one of them is one, where all on the way do as they are written)
      let is: boolean | Origin = false;
      for (const [up, c] of chain.entries()) if (is !== true && classes.includes(c)) is = other(v, chain.slice(0, up + 1)) ?? chain.slice(0, up).map((r) => other(["proto", r], [this.p.classes[r]!.parent])).find((o) => o !== undefined) ?? true;
      return is;
    };
    // (the classes that code from outside may have got hold of. The search is over: nothing waits for more of them)
    const handed = new Set(this.allOf(this.gone).flatMap((g) => { const u = this.vals[g]!; return u[0] === "cls" ? [u[1]] : []; }));
    const seems = (v: AVal, classes: readonly number[]): boolean =>
      [v, ...(v[0] === "inst" || v[0] === "proto" ? this.t.chain(v[1]).map((c): AVal => ["proto", c]) : [])].some((a) => linked.has(a.join(" "))) || classes.some((c) => this.t.mayInst(v, ["cls", c], true)
        // (a proxy of the program's own instance, or what code from outside has made with a class that it got hold of)
        || (isOutside(v) && handed.has(c)))
      // (nor does `instanceof` ask what a proxy's trap gives)
      || this.t.read(v, ASKS) === "born";
    for (const c of this.ctxs) { const same = called.get(c.f); if (same) same.push(c); else called.set(c.f, [c]); }
    // (a place whose function is not around the code that uses it is the module's, to the kernel)
    const at = (q: number): Held[] => [...new Set([...called.get(this.p.home[q]!) ?? [], main])].flatMap((c) => { const h = this.slotIn(c, q), how = this.arrived(h); return this.allOf(h).map((id, i) => ({ value: this.vals[id]!, id, origin: this.cameBy(how[i]!) })); });

    // Coinductive type checker mirroring Kernel.lean's `allowedStep` / `closedAllowed` / `provedIn`.
    let idx: {
      everywhere: Map<number, number[][]>;
      fields: Map<number, [string, number[]][]>;
      elems: Map<number, number[]>;
      getters: Map<number, [string, number[]][]>;
      links: Map<number, number[]>;
      finds: Map<number, number[]>;
      evals: Map<number, number[]>;
      deleted: Map<number, (string | null)[]>;
      apart: Map<number, ReadonlySet<string>>;
      shrunk: Set<number>;
      comes: number[];
      foreign: number[];
      shared: number[];
      undefId: number;
      nullId: number;
      numId: number;
      sharedId: number;
      outsideId: number;
    } | undefined;
    const index = () => {
      if (idx) return idx;
      const everywhere = new Map<number, number[][]>();
      for (const [, q, s] of cert.place) { const a = everywhere.get(q); if (a) a.push(cert.sets[s]!); else everywhere.set(q, [cert.sets[s]!]); }
      const fields = new Map<number, [string, number[]][]>();
      for (const [v, k, s] of cert.field) { const a = fields.get(v); if (a) a.push([k, cert.sets[s]!]); else fields.set(v, [[k, cert.sets[s]!]]); }
      const elems = new Map<number, number[]>(cert.elems.map(([v, s]) => [v, cert.sets[s]!]));
      const getters = new Map<number, [string, number[]][]>();
      for (const [v, k, s] of cert.getters) { const a = getters.get(v); if (a) a.push([k, cert.sets[s]!]); else getters.set(v, [[k, cert.sets[s]!]]); }
      const links = new Map<number, number[]>(cert.links.map(([v, s]) => [v, cert.sets[s]!]));
      const finds = new Map<number, number[]>(cert.finds.map(([v, s]) => [v, cert.sets[s]!]));
      const evals = new Map<number, number[]>(cert.evals);
      const deleted = new Map<number, (string | null)[]>(cert.deleted), apart = new Map(cert.apart.map(([v, ks]) => [v, new Set(ks)]));
      const shrunk = new Set<number>(cert.sets[cert.shrunk]!);
      const valIds = new Map<string, number>(cert.vals.map((v, i) => [v.join("\u0000"), i]));
      const idOf = (v: AVal): number => valIds.get(v.join("\u0000")) ?? -1;
      const gone = this.allOf(this.gone), keptVals = this.allOf(this.keeps);
      const undefId = idOf(["undef"]), nullId = idOf(["null"]), numId = idOf(["prim", "num"]), outsideId = idOf(["outside"]), sharedId = idOf(["shared"]);
      const foreignIds = this.outside.filter((i) => i >= 0);
      const sharedIds = sharedId >= 0 ? [...foreignIds, sharedId] : foreignIds;
      const comes = [...foreignIds, ...gone, ...keptVals];
      idx = { everywhere, fields, elems, getters, links, finds, evals, deleted, apart, shrunk, comes, foreign: foreignIds, shared: sharedIds, undefId, nullId, numId, sharedId, outsideId };
      return idx;
    };
    // (whether a value satisfies a type is decided once: many places ask it of the same ones)
    let judge: { is: (id: number, tid: number) => boolean; against: (id: number, tid: number) => Against | undefined } | undefined;
    const satisfies = (id: number, tid: number): boolean => (judge ??= judging()).is(id, tid), against = (id: number, tid: number): Against | undefined => (judge ??= judging()).against(id, tid);
    const judging = (): NonNullable<typeof judge> => {
      const ix = index();
      const valIds = new Map<string, number>(cert.vals.map((v, i) => [v.join("\u0000"), i]));
      const idOf = (v: AVal): number => valIds.get(v.join("\u0000")) ?? -1;
      const named = new Map<[string, number[]][], Map<string, number[]>>();
      const lookup = (l: [string, number[]][], k: string): number[] => {
        if (l.length < 8) { for (const [x, S] of l) if (x === k) return S; return []; }
        let by = named.get(l);
        if (!by) { by = new Map(); for (const [x, S] of l) if (!by.has(x)) by.set(x, S); named.set(l, by); }
        return by.get(k) ?? [];
      };
      const fieldsOf = (v: number): [string, number[]][] => ix.fields.get(v) ?? [];
      const elemsOf = (v: number): number[] => ix.elems.get(v) ?? [];
      const numberedOf = (v: number): number[] => lookup(fieldsOf(v), NUMBERED);
      const looseOf = (v: number, num: boolean): number[] => {
        const a = cert.vals[v]!;
        if (a[0] === "arr") return num ? elemsOf(v) : lookup(fieldsOf(v), ANY_NAME);
        return num ? [...elemsOf(v), ...numberedOf(v)] : elemsOf(v);
      };
      const fieldOf = (v: number, k: string): number[] => {
        const a = cert.vals[v]!;
        const base = lookup(fieldsOf(v), k);
        if (unspelled(a, k)) return base;
        if (a[0] === "arr" && !arrayKeeps(k)) return [...base, ...lookup(fieldsOf(v), TAKEN)];
        return [...base, ...looseOf(v, namesElement(k)), ...((a[0] === "obj" || a[0] === "inst" || a[0] === "typed") && !ix.apart.get(v)?.has(k) ? lookup(fieldsOf(v), OTHER) : [])];
      };
      const isDel = (v: number, k: string): boolean => { const ds = ix.deleted.get(v); return ds !== undefined && (ds.includes(null) || ds.includes(k)); };
      const isShr = (v: number): boolean => ix.shrunk.has(v);
      const foundOf = (v: number): number[] => ix.finds.get(v) ?? [];
      const protosAbove = (v: number): number[] => {
        const a = cert.vals[v]!;
        if (a[0] !== "inst" && a[0] !== "proto") return [];
        return this.t.chain(a[1]).map((c) => idOf(["proto", c])).filter((i) => i >= 0);
      };
      const classesUp = (c: number): number[] => this.t.chain(c).map((q) => idOf(["cls", q])).filter((i) => i >= 0);
      const heldOf = (v: number, k: string): number[] => {
        const a = cert.vals[v]!;
        return a[0] === "cls" ? classesUp(a[1]).flatMap((q) => fieldOf(q, k)) : fieldOf(v, k);
      };
      const inherited = (v: number, k: string): number[] => protosAbove(v).flatMap((q) => fieldOf(q, k));
      // (a method or a getter of a class that nobody has read stands nowhere, and is there all the same)
      const madeBy = (m: [number, number] | undefined): AVal[] => m ? (ix.evals.get(m[0]) ?? []).map((e): AVal => ["fn", m[1], e]) : [];
      const getterAt = (v: number, k: string): AVal[] => {
        const l = ix.getters.get(v) ?? [];
        return [...lookup(l, k), ...lookup(l, ANY_NAME), ...(namesElement(k) ? lookup(l, NUMBERED) : [])].map((i) => cert.vals[i]!);
      };
      const gettersOf = (v: number, k: string): AVal[] => {
        const a = cert.vals[v]!;
        if (a[0] === "inst" || a[0] === "proto") return [...madeBy(this.t.getter(a[1], k)), ...getterAt(v, k), ...protosAbove(v).flatMap((q) => getterAt(q, k))];
        if (a[0] === "cls") return classesUp(a[1]).flatMap((q) => getterAt(q, k));
        return getterAt(v, k);
      };
      const gettersAll = (v: number, k: string): AVal[] => [v, ...foundOf(v)].flatMap((b) => gettersOf(b, k));
      const inhabitAVals = (tid: number): AVal[] => {
        const { hasAny, vals } = this.t.inhabitOf(tid);
        return [...(hasAny ? ix.comes.map((i) => cert.vals[i]!) : []), ...vals];
      };
      const typedReadVals = (tid: number, k: string): AVal[] => {
        const r = this.t.propRead(tid, k);
        switch (r.kind) {
          case "known": return [...(r.opt ? [["undef"] as AVal] : []), ...inhabitAVals(r.ty)];
          case "num": return [["prim", "num"]];
          case "size": return [["undef"], ["prim", "num"]];
          case "absent": return [["undef"]];
          case "any": return ix.comes.map((i) => cert.vals[i]!);
        }
      };
      const readSet = (a: AVal, k: string): AVal[] | undefined => {
        const v = idOf(a), what = this.t.read(a, k);
        const toV = (ids: number[]): AVal[] => ids.map((i) => cert.vals[i]!);
        const shared: AVal[] = this.t.shared(a, k) ? [["shared"]] : [];
        switch (what) {
          case "own": return [...(isSharp(k) ? [] : [["undef"] as AVal]), ...(v >= 0 ? [...toV(heldOf(v, k)), ...toV(inherited(v, k))] : [])];
          case "member": {
            const m = a[0] === "inst" || a[0] === "proto" ? madeBy(this.t.method(a[1], k)) : [];
            const del = !isSharp(k) && ((v >= 0 && isDel(v, k)) || ((a[0] === "inst" || a[0] === "proto" || a[0] === "cls") && this.t.chain(a[1]).some((c) => { const p = idOf([a[0] === "cls" ? "cls" : "proto", c]); return p >= 0 && isDel(p, k); })));
            return [...(del ? [["undef"] as AVal] : []), ...m, ...(v >= 0 ? [...toV(heldOf(v, k)), ...toV(inherited(v, k))] : [])];
          }
          case "born": {
            const h = v >= 0 ? toV(heldOf(v, k)) : [];
            return v >= 0 && !isSharp(k) && (isDel(v, k) || isShr(v)) ? [["undef"], ...h, ...toV(inherited(v, k))] : h;
          }
          case "library": return [["undef"], ["outside"], ...(v >= 0 ? [...toV(heldOf(v, k)), ...toV(inherited(v, k))] : []), ...shared];
          case "static": return [...toV(ix.foreign), ...(v >= 0 ? toV(heldOf(v, k)) : []), ...shared];
          case "made": return [...(a[0] === "inst" || a[0] === "proto" ? [["cls", a[1]] as AVal] : []), ...(v >= 0 ? [...toV(heldOf(v, k)), ...toV(inherited(v, k))] : [])];
          case "proto": return a[0] === "cls" ? [["proto", a[1]]] : [];
          case "num": return [["prim", "num"]];
          case "size": return [["undef"], ["prim", "num"]];
          case "absent": return [["undef"]];
          case "plain": {
            const ans = a[0] === "outside" ? toV(ix.comes) : a[0] === "shared" ? toV(ix.shared) : toV(ix.foreign);
            const giv = a[0] === "nums" && numsGiven(k) ? toV(ix.comes) : [];
            return [...ans, ...shared, ...giv];
          }
          case "typedRead": return a[0] === "typed" ? [...typedReadVals(a[1], k), ...(v >= 0 ? toV(fieldOf(v, k)) : []), ...shared, ...(v >= 0 && !isSharp(k) && isDel(v, k) && this.t.propRead(a[1], k).kind === "known" ? [["undef"] as AVal] : [])] : undefined;
          case "throws": return [];
          case "unknown": return undefined;
        }
      };
      const readAll = (a: AVal, k: string): AVal[] | undefined => {
        const v = idOf(a), fs = v >= 0 ? foundOf(v) : [];
        const mi = this.t.inherits(a, k) || (this.t.read(a, k) === "born" && v >= 0 && isDel(v, k));
        if (!fs.length || !mi) return readSet(a, k);
        const bs = [a, ...fs.map((i) => cert.vals[i]!)], out: AVal[] = isSharp(k) ? [] : [["undef"]];
        for (const b of bs) { const S = readSet(b, k); if (!S) return undefined; out.push(...S); }
        return out;
      };
      /** May the array have nothing under this index? */
      const lacks = (a: AVal, i: number): boolean => a[0] === "arr" && readAll(a, String(i))?.some((w) => w[0] === "undef") !== false;
      const allowedStep = (ok: (b: AVal, t: number) => boolean, tid: number, a: AVal): boolean => {
        const t = this.t.tyOf(tid), v = idOf(a);
        switch (t[0]) {
          case "any": return true;
          case "never": return false;
          case "undef": return a[0] === "undef";
          case "null": return a[0] === "null";
          case "object": return !noThing(a);
          case "made": return this.isMade(a, t[1]) || (a[0] === "typed" && this.t.isBelow(a[1], tid));
          case "ctor": return a[0] === "cls" ? t[1].includes(a[1]) : a[0] === "typed" && this.t.isBelow(a[1], tid);
          case "prim": return (a[0] === "prim" || a[0] === "const") && a[1] === t[1];
          case "lit": return a[0] === "const" && a[1] === t[1] && a[2] === t[2] && t[1] !== "sym";
          case "like": return t[1].length > 0 && covers(["prim", "num", ...t[1]] as unknown as AVal, a);
          case "cls":
            if (a[0] === "inst") return isOne(a, t[1]) === true;
            if (a[0] === "typed") return this.t.isBelow(a[1], tid);
            return false;
          case "arr": {
            const shape = a[0] === "arr" || (a[0] === "typed" && this.t.isBelow(a[1], tid));
            if (!shape) return false;
            if (v < 0) return true;
            if (!elemsOf(v).every((w) => ok(cert.vals[w]!, t[1]))) return false;
            if (a[0] !== "arr" && !numberedOf(v).every((w) => ok(cert.vals[w]!, t[1]))) return false;
            return fieldsOf(v).every(([k, S]) => !namesElement(k) || S.every((w) => ok(cert.vals[w]!, t[1])));
          }
          case "tuple": {
            const shape = a[0] === "arr" || (a[0] === "typed" && this.t.isBelow(a[1], tid));
            if (!shape || !t[1].every((et, i) => !lacks(a, i) || ok(["undef"], et))) return false;
            if (v < 0) return true;
            const any = a[0] === "arr" ? elemsOf(v) : [...elemsOf(v), ...numberedOf(v)];
            if (!any.every((w) => t[1].every((et) => ok(cert.vals[w]!, et)) && (t[2] !== null && ok(cert.vals[w]!, t[2])))) return false;
            return fieldsOf(v).every(([k, S]) => {
              const matched = t[1].every((et, i) => k !== String(i) || S.every((w) => ok(cert.vals[w]!, et)));
              if (!matched) return false;
              if (!isIndex(k) || t[1].some((_, i) => k === String(i))) return true;
              return t[2] !== null ? S.every((w) => ok(cert.vals[w]!, t[2]!)) : S.length === 0;
            });
          }
          case "obj": {
            if (a[0] === "undef" || a[0] === "null") return false;
            if (a[0] === "typed" && !this.t.isBelow(a[1], tid)) return false;
            const propsOk = t[1].every(([k, opt, pt]) => {
              const S = readAll(a, k);
              if (!S) return false;
              if (!S.every((w) => (opt && w[0] === "undef") || ok(w, pt))) return false;
              const gs = v >= 0 ? gettersAll(v, k) : [];
              return gs.every((g) => {
                if (g[0] !== "fn") return false;
                const fn = this.p.fns[g[1]];
                if (!fn) return false;
                const rets = ix.everywhere.get(fn.ret) ?? [];
                // (one that has not run gives nothing yet; one that has run for this and gives nothing always throws)
                return (rets.length > 0 || ix.everywhere.get(fn.self)?.some((R) => R.includes(v)) === true) && rets.every((R) => R.every((w) => { const wv = cert.vals[w]!; return (opt && wv[0] === "undef") || ok(wv, pt); }));
              });
            });
            if (!propsOk) return false;
            if (t[2] === null) return true;
            const it = t[2];
            if (noThing(a) || (!told(a) && this.t.tyOf(it)[0] !== "any")) return false;
            if (v < 0) return true;
            return elemsOf(v).every((w) => ok(cert.vals[w]!, it)) && fieldsOf(v).every(([, S]) => S.every((w) => ok(cert.vals[w]!, it)));
          }
          case "fn":
            if (a[0] === "fn") return true;
            if (a[0] === "typed") return this.t.isBelow(a[1], tid);
            return false;
          case "union": return t[1].some((u) => ok(a, u));
          case "inter": return t[1].every((u) => ok(a, u));
        }
      };
      const collectStep = (tid: number, a: AVal): [AVal, number][] => {
        const t = this.t.tyOf(tid), v = idOf(a);
        switch (t[0]) {
          case "arr": {
            if (v < 0) return [];
            const ws = [...elemsOf(v), ...(a[0] === "arr" ? [] : numberedOf(v)), ...fieldsOf(v).filter(([k]) => namesElement(k)).flatMap(([, S]) => S)];
            return ws.map((w): [AVal, number] => [cert.vals[w]!, t[1]]);
          }
          case "tuple": {
            const out = t[1].flatMap((et, i): [AVal, number][] => (lacks(a, i) ? [[["undef"], et]] : []));
            if (v < 0) return out;
            const any = a[0] === "arr" ? elemsOf(v) : [...elemsOf(v), ...numberedOf(v)];
            for (const w of any) { for (const et of t[1]) out.push([cert.vals[w]!, et]); if (t[2] !== null) out.push([cert.vals[w]!, t[2]]); }
            for (const [k, S] of fieldsOf(v)) {
              if (!isIndex(k)) continue;
              let hit = false;
              for (let i = 0; i < t[1].length; i++) if (k === String(i)) { hit = true; for (const w of S) out.push([cert.vals[w]!, t[1][i]!]); }
              if (!hit && t[2] !== null) for (const w of S) out.push([cert.vals[w]!, t[2]]);
            }
            return out;
          }
          case "obj": {
            const out: [AVal, number][] = [];
            for (const [k, , pt] of t[1]) {
              for (const w of readAll(a, k) ?? []) out.push([w, pt]);
              if (v >= 0) for (const g of gettersAll(v, k)) {
                if (g[0] === "fn") {
                  const fn = this.p.fns[g[1]];
                  if (fn) for (const R of ix.everywhere.get(fn.ret) ?? []) for (const w of R) out.push([cert.vals[w]!, pt]);
                }
              }
            }
            if (t[2] !== null && v >= 0) {
              for (const w of elemsOf(v)) out.push([cert.vals[w]!, t[2]]);
              for (const [, S] of fieldsOf(v)) for (const w of S) out.push([cert.vals[w]!, t[2]]);
            }
            return out;
          }
          case "union": case "inter": return t[1].map((u): [AVal, number] => [a, u]);
          default: return [];
        }
      };
      /** Does the value alone speak against the type, whatever is kept in it? (Where the types go deeper than that, it is not said.) */
      const cannotBe = (a: AVal, tid: number, deep = 8): boolean => {
        const t = this.t.tyOf(tid);
        if (deep === 0) return false;
        switch (t[0]) {
          case "union": return t[1].every((u) => cannotBe(a, u, deep - 1));
          case "inter": return t[1].some((u) => cannotBe(a, u, deep - 1));
          case "obj": return a[0] === "undef" || a[0] === "null";
          case "arr": case "tuple": return a[0] !== "arr" && a[0] !== "typed";
          default: return !allowedStep(() => true, tid, a);
        }
      };
      // What is asked of a value leads to what is asked of others, in circles: all of it holds that nothing in it speaks against. What has
      // been decided once stays so, for everything that it leads to has been looked at with it.
      const ids = new Map<string, number>(cert.vals.map((v, i) => [v.join("\u0000"), i])), known = new Map<number, boolean>(), T = this.p.types.length;
      const pairOf = (a: AVal, tid: number): number => { const k = a.join("\u0000"); let id = ids.get(k); if (id === undefined) ids.set(k, (id = ids.size)); return id * T + tid; };
      const is = (id: number, tid: number): boolean => {
        const root = id * T + tid, before = known.get(root);
        if (before !== undefined) return before;
        const pairs = new Map<number, [AVal, number]>([[root, [cert.vals[id]!, tid]]]), of = new Map<number, number[]>();
        const wrong = new Set<number>(), ok = (b: AVal, u: number): boolean => { const k = pairOf(b, u); return known.get(k) ?? (pairs.has(k) && !wrong.has(k)); };
        // (a pair that is wrong at the first sight leads nowhere: where a thousand values come from outside each of them has each of
        //  them under any name, for every type there is)
        for (const [k, [a, t]] of pairs) {
          if (!allowedStep((b, u) => !cannotBe(b, u), t, a)) { wrong.add(k); continue; }
          for (const [b, u] of collectStep(t, a)) {
            const next = pairOf(b, u);
            if (known.has(next) || cannotBe(b, u)) continue;
            if (!pairs.has(next)) pairs.set(next, [b, u]);
            const by = of.get(next);
            if (by) by.push(k); else of.set(next, [k]);
          }
        }
        const work = [...pairs.keys()];
        while (work.length) {
          const k = work.pop()!, [a, t] = pairs.get(k)!;
          if (wrong.has(k) || allowedStep(ok, t, a)) continue;
          wrong.add(k);
          work.push(...(of.get(k) ?? []));
        }
        for (const k of pairs.keys()) known.set(k, !wrong.has(k));
        return known.get(root)!;
      };
      // Each thing that the value keeps and that the type does not let stand there, or `true` where it is the value itself that is of another kind.
      // Of several types the one that has the fewest against it is meant. What comes back to a value that is being asked for says nothing.
      const said = new Map<number, readonly Against[] | true>(), DEEP = 12;
      const reasons = (a: AVal, tid: number, deep: number): readonly Against[] | true => {
        const t = this.t.tyOf(tid), v = idOf(a), pair = pairOf(a, tid), before = said.get(pair);
        if (before) return before;
        if (deep === 0) return [];
        if (v < 0 || cannotBe(a, tid)) return true;
        said.set(pair, []);
        const bad = (b: AVal, u: number): boolean => cannotBe(b, u) || known.get(pairOf(b, u)) === false;
        const under = (k: string | null, bs: readonly AVal[], u: number, opt = false): Against[] => {
          for (const b of bs) if (!(opt && b[0] === "undef") && bad(b, u)) {
            const r = reasons(b, u, deep - 1), more = r === true ? { at: [], values: [b] } : r[0];
            if (more) return [{ at: [k, ...more.at], values: more.values }];
          }
          return [];
        };
        const all = (vs: readonly number[]): AVal[] => vs.map((w) => cert.vals[w]!), numbers = (): AVal[] => all(fieldsOf(v).flatMap(([k, S]) => (namesElement(k) ? S : [])));
        const out = ((): readonly Against[] | true => {
          switch (t[0]) {
            case "union": {
              const each = t[1].map((u) => reasons(a, u, deep - 1)), some = each.filter((r) => r !== true && r.length > 0) as (readonly Against[])[], least = some.filter((r) => r.length === Math.min(...some.map((s) => s.length))), at = least[0]?.[0]!.at;
              if (at === undefined) return each.every((r) => r === true) || [];
              return least.every(([r]) => r!.at.join("\u0000") === at.join("\u0000")) ? [{ at, values: [...new Set(least.flatMap(([r]) => r!.values))] }, ...least[0]!.slice(1)] : least[0]!;
            }
            case "inter": return t[1].filter((u) => bad(a, u)).map((u) => reasons(a, u, deep - 1)).find((r) => r === true || r.length) ?? [];
            case "arr": {
              const of = a[0] === "typed" ? this.t.tyOf(a[1]) : undefined, its = of?.[0] === "arr" ? inhabitAVals(of[1]) : [];
              return a[0] !== "arr" && !its.length || under(null, [...its, ...all([...elemsOf(v), ...numberedOf(v)]), ...numbers()], t[1]);
            }
            case "tuple": {
              if (a[0] !== "arr") return true;
              const more = fieldsOf(v).filter(([k]) => isIndex(k) && Number(k) >= t[1].length);
              return [...t[1].flatMap((u, n) => under(String(n), [...all([...fieldOf(v, String(n))]), ...(lacks(a, n) ? [["undef"] as AVal] : [])], u)), ...(t[2] === null ? more.map(([k, S]) => ({ at: [k], values: all(S.slice(0, 1)) })) : under(null, all([...elemsOf(v), ...more.flatMap(([, S]) => S)]), t[2]))];
            }
            case "obj": {
              if (a[0] === "prim" || a[0] === "const") return true;
              const out = t[1].flatMap(([k, opt, u]): Against[] => {
                const gives = gettersAll(v, k).map((g) => (g[0] === "fn" ? ix.everywhere.get(this.p.fns[g[1]]?.ret ?? -1) ?? [] : [])), r = under(k, [...(readAll(a, k) ?? []), ...gives.flat().flatMap(all)], u, opt);
                return r.length || gives.every((R) => R.length) ? r : [{ at: [k], values: [] }];
              });
              if (t[2] !== null) for (const [k, S] of [...fieldsOf(v), [null, elemsOf(v)] as const]) out.push(...under(k !== null && /^[^\ue001]/.test(k) ? k : null, all(S), t[2]));
              return out;
            }
            default: return true;
          }
        })();
        said.set(pair, out);
        return out;
      };
      return { is, against: (id, tid) => { const r = is(id, tid) || reasons(cert.vals[id]!, tid, DEEP); return r === true ? undefined : r[0]; } };
    };
    // (which types are below which the kernel is told for what is asked of it)
    const certFor = (goals: readonly (readonly [place: number, ty: number])[]): Cert => { for (const [q, tid] of goals) for (const { id } of at(q)) satisfies(id, tid); return { ...cert, ...this.t.compared() }; };
    return { cert, certFor, callsOut: [...this.callsOut].map((k) => [Math.floor(k / APIECE), k % APIECE]), finished: true, way: WAYS.indexOf(this.way), size: this.size, gaps: [...this.gaps.values()], at, is: (h) => this.is(h), back: (h, v) => this.back(h, v),
      runs: (f) => called.has(f), isOne, satisfies, against, seems, passes: (id, test, truth) => this.passes(id, test, truth), madeAt: (s) => this.things[s]! };
  }
  /** The holders of the context's places, as they came to be. */
  private placesIn(c: Context, x: number): Holder[] {
    const hs = [...this.slots.of.subarray(c.places, c.places + this.placesOf[c.f]!)].filter((h) => h !== 0);
    return (x === 0 ? [...hs, ...this.strange.values()] : hs).sort((a, b) => a - b);
  }
  /** The holder of the place there, if anybody has asked for it: 0 if not. (The place is the function's, or the module is asked.) */
  private slotIn(c: Context, q: number): Holder { return this.p.home[q] === c.f ? this.slots.of[c.places + this.placeOf[q]!]! : this.strange.get(q) ?? 0; }
  private is(h: Holder): Kept {
    const of = this.holders.of[h * HOLDER + IS]!, i = of >> 3;
    switch (of & 7) {
      case PLACE: return { place: i };
      case FIELD: return { field: i, key: this.keys.get(h)! };
      case ELEM: return { elem: i };
      case ALL: return { all: i };
      case THROWN: return { by: "throw" };
      case ABOVE: return { by: "prototype" };
      case ACCESSOR: return { by: "accessor" };
      default: return undefined;
    }
  }
  /** How each of the values there came, from the one on: the number of an origin, or below 0 that of an edge. */
  private arrived(h: Holder, from = 0): number[] {
    const { of } = this.arrivals, how: number[] = [];
    let end = this.values.count(h);
    for (let a = this.holders.of[h * HOLDER + ARRIVED]! * ARRIVAL; end > from; a = of[a + BEFORE]! * ARRIVAL) for (const since = Math.max(from, of[a + SINCE]!); end > since; end--) how.push(of[a + HOW]!);
    how.reverse();
    if (from === 0) { const been = new Set(this.wholes.count(h) > 0 ? this.values.all(h) : []); for (const b of this.wholes.all(h)) for (const v of this.values.all(this.bases[b]!)) if (!been.has(v)) { been.add(v); how.push(this.cameIn(h, b, v)); } }
    return how;
  }
  /** The same of the value, if it is there. */
  private howOf(h: Holder, v: number): number | undefined {
    const i = this.values.indexOf(h, v);
    if (i >= 0) return this.arrivedAs(h, i);
    for (const b of this.wholes.all(h)) if (this.values.has(this.bases[b]!, v)) return this.cameIn(h, b, v);
    return undefined;
  }
  /** And of one that came with the whole of the base. (A test may have made another value of what is there: `false` of a truth value. That one was nowhere before.) */
  private cameIn(h: Holder, b: number, v: number): number {
    const by = this.cameWhole.get(h * APIECE + b)!, { from } = this.cameBy(by);
    return from === 0 || this.holds(from, v) ? by : this.originAt(this.atOf(by), 0);
  }
  /** The way back. (What is there with the whole of a base has come there with that, and where that has it from it may be there with the whole of another by now: not every way
   *  back ends.) */
  private back(h: Holder, v: number): Origin[] {
    const met = new Set<Holder>(), way: { by: number; more: number[] }[] = [], all = (h: Holder): number[] => {
      const i = this.values.indexOf(h, v);
      return [...this.wholes.all(h).flatMap((b) => (this.values.has(this.bases[b]!, v) ? [this.cameIn(h, b, v)] : [])).reverse(), ...(i >= 0 ? [this.arrivedAs(h, i)] : [])];
    };
    for (let more = h === 0 ? [] : all(h); ;) {
      const by = more.pop();
      if (by === undefined) { const last = way.pop(); if (!last) return []; more = last.more; continue; }
      way.push({ by, more });
      const { from } = this.cameBy(by);
      if (from === 0) return way.map((x) => this.cameBy(x.by));
      if (met.has(from)) { way.pop(); continue; }
      met.add(from);
      more = all(from);
    }
  }
  /** The same of the one with that number in the list. */
  private arrivedAs(h: Holder, i: number): number {
    const { of } = this.arrivals;
    let a = this.holders.of[h * HOLDER + ARRIVED]! * ARRIVAL;
    while (of[a + SINCE]! > i) a = of[a + BEFORE]! * ARRIVAL;
    return of[a + HOW]!;
  }
  private atOf(by: number): number { return by > 0 ? this.origins.of[2 * by]! : this.edges.of[-by * EDGE + AT]!; }
  private cameBy(by: number): Origin { return { ...this.instruction(this.atOf(by)), from: by > 0 ? this.origins.of[2 * by + 1]! : this.edges.of[-by * EDGE + FROM]! }; }
  /** The instruction with the number among all, by its function and its number there. */
  private instruction(at: number): { f: number; n: number } { const f = this.inside[at]!; return { f, n: at - this.begins[f]! }; }

  // ----- values and where they are kept -----

  private val(v: AVal): number {
    const k = v.join("\u0000");
    let i = this.ids.get(k);
    if (i === undefined) { this.ids.set(k, (i = this.vals.length)); this.vals.push(v); this.whole.push(v[0] === "const" && maySpell(v[1], v[2]) && !ownSymbols.has(v[2]) && asksArrays(v[2]) !== "symbol" ? this.val(["prim", v[1]]) : answers(v) ? this.val(["prim", "num"]) : i); }
    return i;
  }
  /** When `assume d, undef, [there, there], true` replays a stored `undefined` from a library slot (`k + " is undefined"`),
   *  point its origin back to the slot's own field holder (`k`) so routes and cause grouping trace through `Map`/`Set`/iterators. */
  private slotOrigin(h: Holder, s: Holder): Holder | undefined {
    const undef = this.flat[0]!;
    if (this.howOf(s, undef) === undefined) return undefined;
    const yes = this.ids.get("const\u0000bool\u0000true");
    if (yes === undefined) return undefined;
    const i1 = this.howOf(h, yes);
    if (i1 === undefined) return undefined;
    const h1 = this.cameBy(i1).from;
    if (h1 === 0) return undefined;
    const i2 = this.howOf(h1, yes);
    if (i2 === undefined) return undefined;
    const h2 = this.cameBy(i2).from;
    const is = h2 !== 0 ? this.is(h2) : undefined;
    if (!is || !("field" in is) || !is.key.endsWith(" is undefined")) return undefined;
    const base = this.field.get(is.field)?.get(is.key.slice(0, -" is undefined".length));
    return base !== undefined && this.howOf(base, undef) !== undefined ? base : undefined;
  }
  private asking(what: string): number { let n = this.asked.get(what); if (n === undefined) this.asked.set(what, (n = this.asked.size + 1)); return n; }
  /** Is every number that is called so among those of the other? (It is asked of the same two again and again: what was asked last stands here.) */
  private covers(by: number, v: number): boolean {
    const { covered } = this, i = ((Math.imul(by, 0x9e3779b1) ^ Math.imul(v, 0x85ebca6b)) >>> 16) * 2;
    if (covered[i] === by + 1 && covered[i + 1]! >>> 1 === v) return (covered[i + 1]! & 1) === 1;
    const is = covers(this.vals[by]!, this.vals[v]!);
    covered[i] = by + 1;
    covered[i + 1] = v * 2 + (is ? 1 : 0);
    return is;
  }
  private holder(is = 0, of = 0): Holder { const h = this.holders.add(); this.holders.of[h * HOLDER + IS] = of << 3 | is; return h; }
  private newStep(x: number, at: number, value: number): number { const s = this.steps.add(), i = s * STEP, { of } = this.steps; of[i + CONTEXT] = x; of[i + WHERE] = at; of[i + VALUE] = value; return s; }
  private turnTo(s: number): void { const { of } = this.steps, i = s * STEP; this.now = this.asker = s; this.x = of[i + CONTEXT]!; this.here = of[i + WHERE]!; this.f = this.inside[this.here]!; this.n = this.here - this.begins[this.f]!; }
  /** The origin of what the instruction makes, or takes from there. */
  private originAt(at: number, from: Holder): number {
    if (from === 0 && this.made[at] !== 0) return this.made[at]!;
    const { of } = this.origins;
    if (from !== 0 && this.origin !== 0 && of[2 * this.origin] === at && of[2 * this.origin + 1] === from) return this.origin;
    const o = this.origins.add();
    this.origins.of[2 * o] = at;
    this.origins.of[2 * o + 1] = from;
    if (from === 0) this.made[at] = o; else this.origin = o;
    return o;
  }
  private put(h: Holder, v: number, from: Holder = 0): void { this.come(h, v, 0, from); }
  /** What an operator makes of the two, that goes bit by bit. (Of flags it makes one number after the other: these are counted with those of
   *  which only something is known. Where it makes one of the two again, no more come of it.) */
  private combined(h: Holder, op: Bitwise, a: AVal, b: AVal): void {
    // (of a bigint and a number comes nothing: they throw)
    if (isBig(a) || isBig(b)) return;
    const v = bitwise(op, a, b), of = (w: AVal): boolean => w[0] === "const" && v[0] === "const" && w[1] === "num" && w[2] === v[2];
    this.come(h, this.val(v), 0, 0, !(of(a) || of(b)));
  }
  /** What the numbers have in common, of which all have the highest bit, or none, or of none it is known: what is put together of flags has it, or
   *  not, and with one of each nothing would be left. (Where all of them lie between the first and the last member of a large enum, that is said of them and not
   *  what the two are that lie farthest apart: a next one lies there as well, and changes nothing.) */
  private inCommon(those: readonly AVal[], a: AVal): AVal {
    const all = those.reduce<AVal>(either, a), range = this.ranges.find((r) => [...those, a].every((b) => covers(r, b)));
    return range ? answers(range)!.reduce(withAnswer, all) : all;
  }
  /** One of many numbers that have given these answers: which it is is no longer said, but that it is whole, and the enum that has it. (And where
   *  there are flags that have all of its bits, that it has none but what all of these have: so it is still one of each of them. It may have
   *  all others as well, `~Flags.A`.) */
  private roughly(a: AVal, asked: AVal): AVal {
    if (!covers(SOME_WHOLE, a)) return asked;
    const n = Number(a[2]), of = (n: number): number => this.flags.reduce((all, m) => ((n & ~m) === 0 ? all & m : all), -1), has = of(n), bits = has === -1 ? of(~n) : has, in_ = answers(this.ranges.find((r) => covers(r, a)) ?? SOME_WHOLE)!.reduce(withAnswer, asked);
    return bits === -1 ? in_ : withAnswer(in_, [true, "bits", ~bits >>> 0, has === -1 ? ~bits >>> 0 : 0]);
  }
  /** The value comes there: by an edge, or an origin (`by`), or as the instruction puts it there, from another holder or not. `made`: it is
   *  one of those that an operator makes. */
  private come(h: Holder, v: number, by: number, from: Holder = 0, made = false): void {
    const whole = this.whole[v]!;
    if (whole !== v) {
      if (this.values.has(h, v)) return;
      const a = this.vals[v]!, known = made || answers(a) !== undefined, number = a[1] === "num";
      if (this.values.has(h, whole)) v = whole; else {
        const likes = this.likes.get(h);
        // (a number is there already among those like it)
        if (number && likes?.some((l) => answers(this.vals[l]!) && this.covers(l, v))) return;
        if (made && this.values.has(h, v)) return;
        // (where there are many, what they have in common is known of one more)
        if (known ? (likes?.length ?? 0) >= FEW : this.holders.of[h * HOLDER + LITERALS]!++ >= this.way.literals) v = number ? this.val(this.inCommon(this.values.all(h).map((w) => this.vals[w]!).filter((b) => (b[0] === "const" || b[0] === "prim") && b[1] === "num" && highest(b) === highest(a)), a)) : whole;
        if ((made || answers(this.vals[v]!)) && this.vals[v]!.length > 2 && !this.values.has(h, v)) if (likes) likes.push(v); else this.likes.set(h, [v]);
      }
    }
    this.add(h, v, by, from);
  }
  /** (What is added need not be a value: a class statement has contexts.) */
  private add(h: Holder, v: number, by: number, from: Holder = 0): void {
    if (this.size >= this.limit || (this.wholes.count(h) > 0 && this.inWhole(h, v)) || !this.values.add(h, v)) return;
    this.size++;
    this.worked();
    const { of } = this.holders, i = h * HOLDER, how = by === 0 ? this.originAt(this.here, from) : by, before = of[i + ARRIVED]!;
    if (before === 0 || this.arrivals.of[before * ARRIVAL + HOW] !== how) { const a = this.arrivals.add(); this.arrivals.of.set([how, this.values.count(h) - 1, before], a * ARRIVAL); of[i + ARRIVED] = a; }
    if (of[i + WAITS] === 0) { of[i + WAITS] = 1; this.grown.push(h); }
    if (of[i + BASE] !== 0) this.begun(h);
  }
  // ----- what is there as a whole -----

  /** The holder is a base from now on. Gives its number. */
  private based(h: Holder): number {
    const i = h * HOLDER + BASE;
    if (this.holders.of[i] === 0) this.holders.of[i] = this.bases.push(h) - 1;
    return this.holders.of[i]!;
  }
  /** Is the value in one of the bases whose whole is there? */
  private inWhole(h: Holder, v: number): boolean {
    for (let j = 0, n = this.wholes.count(h); j < n; j++) if (this.values.has(this.bases[this.wholes.at(h, j)]!, v)) return true;
    return false;
  }
  private holds(h: Holder, v: number): boolean { return this.values.has(h, v) || (this.wholes.count(h) > 0 && this.inWhole(h, v)); }
  /** How many are there, one that is in two bases counted twice. */
  private many(h: Holder): number {
    let n = this.values.count(h);
    for (let j = 0, k = this.wholes.count(h); j < k; j++) n += this.values.count(this.bases[this.wholes.at(h, j)]!);
    return n;
  }
  /** All that are there, each once. */
  private allOf(h: Holder): number[] {
    const own = this.values.all(h), n = this.wholes.count(h);
    if (n === 0) return own;
    const all = new Set(own);
    for (let j = 0; j < n; j++) for (const v of this.values.all(this.bases[this.wholes.at(h, j)]!)) all.add(v);
    return [...all];
  }
  /** Does it take the whole of a base? The bases themselves have values alone, but for what is thrown. */
  private takesWhole(h: Holder): boolean { return this.holders.of[h * HOLDER + BASE] === 0 || h === this.thrown; }
  /** All that is in the base is there from now on. */
  private takes(h: Holder, b: number, how: number): void {
    const base = this.bases[b]!, { of } = this.holders, i = h * HOLDER;
    if (h === base) return;
    if (!this.takesWhole(h)) { if (this.laid.add(base * 8 + 7, h)) this.connect(base, h, 0, this.here); return; }
    // (most choices of tests let nothing through, and of what they would let through further on there would be ever more of these)
    if (this.values.count(base) === 0) { const all = this.awaiting.get(b); if (all) all.push([h, how]); else this.awaiting.set(b, [[h, how]]); return; }
    if (!this.wholes.add(h, b)) return;
    this.cameWhole.set(h * APIECE + b, how);
    this.size++;
    this.worked(4);
    if (of[i + WAITS] === 0) { of[i + WAITS] = 1; this.grown.push(h); }
  }
  /** Something is in the base. */
  private begun(h: Holder): void {
    const b = this.holders.of[h * HOLDER + BASE]!, all = this.awaiting.get(b);
    if (!all) return;
    this.awaiting.delete(b);
    for (const [to, how] of all) this.takes(to, b, how);
  }
  /** The bases whose whole is there: of a base it is one itself. */
  private wholesOf(h: Holder): number[] { const b = this.holders.of[h * HOLDER + BASE]!; return b === 0 ? this.wholes.all(h) : [b, ...this.wholes.all(h)]; }
  /** Is what a test lets through of it a base again? Else its values are gone through one by one, wherever its whole is. */
  private divides(b: number): boolean { return b !== 0 && (this.depthOf[b] ?? 0) < (this.bases.length < MANY_BASES ? CHOICES : FEWER_CHOICES); }
  /** The base that has what the test lets through of the other one; `fill` sees to it that it gets there. There is one for all who ask the same of the same, in whatever order
   *  they ask it. (But where a test may give another value than it is asked of, what it gives is something new to begin with.) */
  private part(b: number, test: number, fill: (from: Holder, to: Holder) => void): number {
    const been = this.testsOf[b] ?? [];
    if (been.includes(test)) return b;
    const sieve = test < 0 ? !this.changing.has(-test) : this.sieves.get(test)!, root = sieve ? this.rootOf[b] ?? b : b, tests = sieve ? [...been, test].sort((x, y) => x - y) : [test], key = `${root} ${tests.join()}`;
    let part = this.partOf.get(key);
    if (part === undefined) {
      const to = this.holder();
      this.partOf.set(key, (part = this.based(to)));
      this.rootOf[part] = sieve ? root : part;
      this.testsOf[part] = tests;
      this.depthOf[part] = (this.depthOf[b] ?? 0) + 1;
      fill(this.bases[b]!, to);
    }
    return part;
  }
  /** Is all that the base has in this one, which it is a part of? */
  private isPart(b: number, of: Holder): boolean { return this.bases[this.rootOf[b] ?? b] === of && (this.testsOf[b] ?? []).every((t) => t < 0 || this.sieves.get(t)!); }
  /** Is the whole of a base there of which this one is a part? */
  private isWithin(h: Holder, b: number): boolean {
    const root = this.rootOf[b] ?? b, tests = this.testsOf[b] ?? [];
    for (let j = 0; j < this.wholes.count(h); j++) { const c = this.wholes.at(h, j); if (c !== b && (this.rootOf[c] ?? c) === root && (this.testsOf[c] ?? []).every((t) => tests.includes(t))) return true; }
    return false;
  }
  /** What a test lets through of each base whose whole is there comes to the other. A step of its own goes through a base, one for all who ask the same: `asks` tells of all
   *  that is asked, and `sieve` whether what is let through is always the value itself. */
  private sift(s: Holder, d: Holder, asks: string, sieve: boolean, does: (from: Holder, to: Holder) => void): void {
    const all = this.wholesOf(s).filter((b) => this.divides(b));
    if (all.length === 0) return;
    const test = this.asking(asks);
    if (!sieve) this.changing.add(test);
    for (const b of all) this.takes(d, this.part(b, -test, (from, to) => this.wake(this.newStep(this.x, this.here, -this.rests.push(() => does(from, to))))), this.originAt(this.here, s));
  }

  /** All that is in the one, now and later, comes to the other, as it is or as it turns out; `as` tells one turn from another
   *  between the same two. */
  private flow(from: Holder, to: Holder, as = 0, turn = 0): void {
    if ((turn !== 0 || from !== to) && this.laid.add(from * 8 + as, to)) this.lay(from, to, turn);
  }
  /** The number of the turn. With a key it is one for all that have the key. */
  private turn(does: Turn, key?: number | string): number {
    let t = key === undefined ? undefined : this.common.get(key);
    if (t === undefined) { t = this.turns.push(does) - 1; if (key !== undefined) this.common.set(key, t); }
    return t;
  }
  /** So much memory has been taken, roughly: one for a value or an edge, more for a context and for each call that enters one.
   *  (A program may take more for what ties its values together than for them.) Now and then it is looked at. */
  private worked(much = 1): void { if ((this.work += much) > 1 << 16) { this.work = 0; if (cramped([...this.passing, ...this.lasting].reduce((n, t) => n + t.bytes, 0))) throw NO_ROOM; } }
  private lay(from: Holder, to: Holder, turn = 0, at = this.here): void {
    const b = this.holders.of[from * HOLDER + BASE]!;
    if (b === 0 || from === this.thrown || !(turn === 0 ? this.takesWhole(to) : this.sieves.has(turn) && this.divides(b))) { this.connect(from, to, turn, at); return; }
    if (turn !== 0 && this.sieves.get(turn)! && this.isPart(b, to)) return;
    // (nothing goes over this edge: it only tells how that came there)
    const e = this.edges.add();
    this.edges.of.set([from, to, at], e * EDGE);
    this.worked();
    this.takes(to, turn === 0 ? b : this.part(b, turn, (from, part) => this.connect(from, part, turn, at)), -e);
  }
  private connect(from: Holder, to: Holder, turn: number, at: number): void {
    this.worked();
    const e = this.edges.add(), i = e * EDGE, { of } = this.edges, hs = this.holders.of, last = hs[from * HOLDER + LAST]!;
    of[i + FROM] = from;
    of[i + TO] = to;
    of[i + AT] = at;
    if (turn !== 0) { const t = this.turned.add(); this.turned.of[t * TURNED + WHAT] = turn; this.turned.of[t * TURNED + BY] = this.now; of[i + TURN] = t; }
    if (last === 0) hs[from * HOLDER + FIRST] = e; else of[last * EDGE + NEXT] = e;
    hs[from * HOLDER + LAST] = e;
    this.pass(e, from, 0);
    if (this.wholes.count(from) > 0) this.passWhole(e, from, 0);
  }
  /** So does the whole of each base from there on. (What a turn makes of it that asks nothing but the value is made once; another goes through its values for each of the edges.) */
  private passWhole(e: number, h: Holder, begin: number): void {
    const { of } = this.edges, i = e * EDGE, to = of[i + TO]!, at = of[i + AT]!, t = of[i + TURN]!, what = t === 0 ? 0 : this.turned.of[t * TURNED + WHAT]!, by = t === 0 ? 0 : this.turned.of[t * TURNED + BY]!;
    for (let j = begin; j < this.wholes.count(h); j++) {
      const b = this.wholes.at(h, j);
      // (what it is a part of is there too, and goes on by itself)
      if (this.isWithin(h, b)) continue;
      if (t === 0) this.takes(to, b, -e);
      else if (this.sieves.has(what) && this.divides(b)) {
        if (!(this.sieves.get(what)! && this.isPart(b, to))) this.takes(to, this.part(b, what, (from, p) => this.connect(from, p, what, at)), -e);
      } else { const { now } = this; this.now = by; this.connect(this.bases[b]!, to, what, at); this.now = now; }
    }
  }
  /** The same of one that asks nothing but the value; `sieve`: it gives the value itself or none. */
  private plainTurn(does: Turn, key: string, sieve = true): number { const t = this.turn(does, key); this.sieves.set(t, sieve); return t; }
  /** Those of the values from there on (up to `end`, or all) go over the edge. */
  private pass(e: number, h: Holder, begin: number, end = Infinity): void {
    const to = this.edges.of[e * EDGE + TO]!, t = this.edges.of[e * EDGE + TURN]!;
    if (t === 0) {
      // (what has been thrown is caught at many places)
      if (h === this.thrown) { if (this.takesWhole(to)) { this.takes(to, this.holders.of[h * HOLDER + BASE]!, -e); return; } }
      const till = Math.min(end, this.values.count(h));
      if (till > begin && !this.followed(e, h, begin, till, to)) for (const v of this.values.missing(h, begin, till, to)) this.come(to, v, -e);
      return;
    }
    const turn = this.turns[this.turned.of[t * TURNED + WHAT]!]!;
    for (let i = begin; i < end && i < this.values.count(h); i++) {
      const v = this.values.at(h, i), w = turn(v);
      // (another value is made on the way: it was nowhere before)
      if (w >= 0) this.come(to, w, w === v ? -e : this.originAt(this.edges.of[e * EDGE + AT]!, 0));
    }
  }
  /** Where nothing has come but over this edge, and all that has, there is no need for a second list. False where there is. */
  private followed(e: number, h: Holder, begin: number, end: number, to: Holder): boolean {
    const { of } = this.holders, i = to * HOLDER, how = of[i + ARRIVED]! * ARRIVAL, much = end - begin;
    if (this.values.count(to) !== begin || (how !== 0 && (this.arrivals.of[how + HOW] !== -e || this.arrivals.of[how + BEFORE] !== 0)) || this.size + much > this.limit) return false;
    // (what `come` does with a literal it has done with the same ones before them, there, but for a number where there are many)
    const known: number[] = [], likes = this.likes.get(to);
    let literals = 0;
    for (let j = begin; j < end; j++) { const v = this.values.at(h, j); if (this.whole[v] !== v) if (answers(this.vals[v]!)) known.push(v); else literals++; }
    if ((likes?.length ?? 0) + known.length > FEW || !this.values.share(h, end, to)) return false;
    of[i + LITERALS]! += literals;
    if (likes) likes.push(...known); else if (known.length) this.likes.set(to, known);
    this.size += much;
    this.worked(much);
    if (how === 0) { const a = this.arrivals.add(); this.arrivals.of.set([-e, 0, 0], a * ARRIVAL); of[i + ARRIVED] = a; }
    if (of[i + WAITS] === 0) { of[i + WAITS] = 1; this.grown.push(to); }
    if (of[i + BASE] !== 0) this.begun(to);
    return true;
  }
  /** What has come since goes on, and whoever looks at it looks again. */
  private send(h: Holder): void {
    const i = h * HOLDER, from = this.holders.of[i + SENT]!, to = this.values.count(h), told = this.holders.of[i + TOLD]!, whole = this.wholes.count(h);
    this.holders.of[i + WAITS] = 0;
    this.holders.of[i + SENT] = to;
    this.holders.of[i + TOLD] = whole;
    for (let e = this.holders.of[i + FIRST]!; e !== 0; e = this.edges.of[e * EDGE + NEXT]!) {
      const t = this.edges.of[e * EDGE + TURN]!;
      if (t !== 0) this.turnTo(this.turned.of[t * TURNED + BY]!);
      if (to > from) this.pass(e, h, from, to);
      if (whole > told) this.passWhole(e, h, told);
    }
    for (let j = 0; j < this.takers.count(h); j++) this.wake(this.takers.at(h, j));
    for (let j = 0; j < this.readers.count(h); j++) this.wakeAnew(this.readers.at(h, j));
    if (h === this.coerced) { const how = this.arrived(h, from); for (let j = from; j < to; j++) this.wake(this.newStep(0, this.atOf(how[j - from]!), this.values.at(h, j) + 1)); }
    if (h === this.gone) for (let j = from; j < to; j++) {
      const v = this.values.at(h, j), a = this.vals[v]!;
      this.markDeleted(v, null);
      if (this.unmet && !plain(a) && !isOutside(a)) this.met = true;
    }
  }
  private wake(s: number): void { const { of } = this.steps, i = s * STEP + STATE; if ((of[i]! & WAITING) === 0) { of[i]! |= WAITING; this.waiting.push(s); } }
  private wakeAnew(s: number): void { this.steps.of[s * STEP + STATE]! |= AGAIN; this.wake(s); }
  /** The step waits for a prototype to get something. */
  private lacks(): void { this.lacking.add(this.now); if (this.refusal) this.refusal.lacks = true; }
  private wakeLacking(): void { this.woken++; for (const s of this.lacking) this.wakeAnew(s); this.lacking.clear(); }
  /** The step begins anew when there is more there. */
  private reads(h: Holder): void { this.readsAt(h); for (let j = 0, n = this.wholes.count(h); j < n; j++) this.readsAt(this.bases[this.wholes.at(h, j)]!); }
  private readsAt(h: Holder): void { this.readers.add(h, this.now); if (this.refusal) { this.refusal.on.push(h); this.refusal.many += this.values.count(h) + this.wholes.count(h); } }
  /** The values there. Who asks so begins anew when there are more. */
  private look(h: Holder): number[] { this.reads(h); const vs = this.allOf(h); this.looks += vs.length + 1; return vs; }
  /** Is there any? */
  private any(h: Holder): boolean { this.reads(h); return this.many(h) > 0; }
  /** Those there that the step has not been through yet, and it will come back for more. (`i`: the first or the second of the
   *  places that it takes them from. `own`: but for those of the bases that are divided; `alone`: of all bases.) */
  private fresh(h: Holder, i: 0 | 1 = 0, own = false, alone = false): number[] {
    this.takers.add(h, this.now);
    const { of } = this.steps, d = this.now * STEP + DONE + i;
    if (own && this.divides(this.holders.of[h * HOLDER + BASE]!)) return [];
    const vs = this.values.all(h, of[d]!);
    of[d] = this.values.count(h);
    for (let j = 0, n = this.wholes.count(h); j < n; j++) {
      const b = this.wholes.at(h, j);
      if (alone || own && this.divides(b)) continue;
      const base = this.bases[b]!, key = 2 * this.now + i;
      this.takers.add(base, this.now);
      let been = this.throughBases.get(key);
      if (!been) this.throughBases.set(key, (been = new Map()));
      const more = this.values.all(base, been.get(b) ?? 0);
      been.set(b, this.values.count(base));
      for (const v of more) if (!this.values.has(h, v)) vs.push(v);
    }
    this.looks += vs.length + 1;
    return vs;
  }
  /** Those that it has been through there until now. */
  private before(h: Holder, i: 0 | 1): () => number[] {
    const n = this.steps.of[this.now * STEP + DONE + i]!, been = [...this.throughBases.get(2 * this.now + i) ?? []];
    return () => [...this.values.all(h).slice(0, n), ...been.flatMap(([b, n]) => this.values.all(this.bases[b]!).slice(0, n))];
  }
  /** Does it once for each two of the values there. (`own`: not for those of the first that are there with the whole of a base that is divided, of which others ask.) */
  private cross(a: Holder, b: Holder, f: (v: number, w: number) => void, own = false): void {
    const those = this.before(a, 0), others = this.before(b, 1), vs = this.fresh(a, 0, own), ws = this.fresh(b, 1), each = (v: number, w: number): void => this.byItself(() => f(v, w));
    if (ws.length) for (const v of those()) for (const w of ws) each(v, w);
    if (vs.length) for (const w of [...others(), ...ws]) for (const v of vs) each(v, w);
  }
  /** The same for functions and what they are called for. Of those from outside each is called for one, and what else it is called for goes where that goes: there may be hundreds of both. */
  private crossCalls(f: Holder, self: Holder, call: (g: number, v: number) => void, but = (_: number): boolean => false): void {
    const those = this.before(f, 0), others = this.before(self, 1), gs = this.fresh(f), ws = this.fresh(self, 1), each = (g: number, v: number): void => this.byItself(() => call(g, v));
    if (!gs.length && !ws.length) return;
    const been = others(), ours = (g: number): boolean => this.vals[g]![0] === "fn" && !but(g), old = ws.length ? those() : [];
    for (const g of old.filter(ours)) for (const v of ws) each(g, v);
    for (const g of gs.filter(ours)) for (const v of [...been, ...ws]) each(g, v);
    const first = been[0] ?? ws[0];
    if (first !== undefined) for (const g of [...(been.length ? [] : old), ...gs]) if (this.t.callsLibrary(this.vals[g]!) && !but(g)) {
      call(g, first);
      if (this.t.callTo(this.vals[g]!).length) this.calledFor(this.vals[g]!, self); else if (this.vals[g]![0] !== "shared") this.goes(self);
    }
  }
  /** The same for things and the names that they are asked for something by. What is no primitive is asked for a text, of which nobody knows more: so all of these are one name, however many
   *  there are. */
  private crossNames(a: Holder, b: Holder, f: (v: number, w: number) => void): void {
    const those = this.before(a, 0), others = this.before(b, 1), vs = this.fresh(a), ws = this.fresh(b, 1);
    if (!vs.length && !ws.length) return;
    const been = others(), old = ws.length ? those() : [], text = this.val(["prim", "str"]), named = (ws: number[]): Set<number> => new Set(ws.map((w) => (noThing(this.vals[w]!) ? w : text)));
    const before = named(been), more = [...named(ws)].filter((w) => !before.has(w)), each = (v: number, w: number): void => this.byItself(() => f(v, w));
    if ([...old, ...vs].some((v) => { const o = this.vals[v]![0]; return o !== "undef" && o !== "null"; })) for (const w of vs.length ? [...been, ...ws] : ws) this.asks(w, b);
    for (const v of old) for (const w of more) each(v, w);
    for (const v of vs) for (const w of [...before, ...more]) each(v, w);
  }
  /** The same, for a test that says of things no more than whether they may be the same. All things of a sort answer alike there, but that one that a literal has made is no other such: so each is held against
   *  one of each sort, and against itself. (There may be thousands at either place, as of what callers hand back.) */
  private crossSame(a: Holder, b: Holder, f: (v: number, w: number) => void, own: boolean): void {
    const { now } = this, anew = this.steps.of[now * STEP + DONE + 1] === 0 && !this.throughBases.get(2 * now + 1)?.size, those = this.before(a, 0), vs = this.fresh(a, 0, own), ws = this.fresh(b, 1), one = NO_SORTS();
    let met = this.sorts.get(now);
    if (!met || anew) this.sorts.set(now, (met = NO_SORTS()));
    let more = false;
    for (const w of ws) {
      const e = this.vals[w]!, sort = e[0] === "prim" || e[0] === "const" || e[0] === "undef" || e[0] === "null" ? undefined : isLiteral(e) ? "literal" : isMade(e) ? "made" : "other";
      if (sort === undefined) { met.plain.push(w); one.plain.push(w); more = true; }
      else {
        if (met[sort] < 0) { met[sort] = one[sort] = w; more = true; }
        if (sort === "literal" && this.holds(a, w)) f(w, w);
      }
    }
    const against = (v: number, { plain, literal, made, other }: Sorts): void => {
      const x = this.vals[v]![0], thing = !(x === "prim" || x === "const" || x === "undef" || x === "null");
      for (const w of thing ? plain.slice(0, 1) : plain) f(v, w);
      for (const w of [literal, made, other]) if (w >= 0) f(v, w);
    };
    if (more) for (const v of those()) against(v, one);
    for (const v of vs) { against(v, met); if (isLiteral(this.vals[v]!) && this.holds(b, v)) f(v, v); }
  }
  /** What a step of that kind has met at the other place: every primitive, and one thing of each sort. */
  private readonly sorts = new Map<number, Sorts>();
  /** What the thing has under the name, in one of the tables. */
  private named(of: Map<number, Map<string, Holder>>, v: number, k: string, is: number): Holder {
    let m = of.get(v);
    if (!m) {
      of.set(v, (m = new Map()));
      const a = this.vals[v]![0];
      if (((of === this.getters || of === this.setters) && (a === "inst" || a === "proto")) || (of === this.field && a === "proto")) {
        this.wakeLacking();
      }
    }
    let h = m.get(k);
    if (!h) {
      m.set(k, (h = is === ACCESSOR ? this.holder(is) : this.holder(is, v)));
      if (is === FIELD) this.keys.set(h, k);
      if (of === this.field) { const { now } = this; for (const { by, f } of this.followers.get(v) ?? []) { this.turnTo(by); f(k, h); } this.turnTo(now); }
    }
    return h;
  }
  /** Does it for all that the thing has under a name, now and later. */
  private follow(v: number, f: (k: string, h: Holder) => void): void {
    const all = this.followers.get(v), one = { by: this.now, f };
    if (all) all.push(one); else this.followers.set(v, [one]);
    for (const [k, h] of [...this.field.get(v) ?? []]) f(k, h);
  }
  /** The accessors that something may have given it itself, by the names. (Whoever asks for one by name makes a place for it, and there may be a hundred of these with nothing there.) */
  private all(of: "getters" | "setters", v: number): [string, Holder][] {
    let s = this.watchers.get(v);
    if (!s) this.watchers.set(v, (s = new Set()));
    s.add(this.now);
    return [...this.installed[of].get(v) ?? []];
  }
  private readonly installed = { getters: new Map<number, Map<string, Holder>>(), setters: new Map<number, Map<string, Holder>>() };
  /** Where one goes that an instruction gives it. Who goes through all that it has begins anew with a new name. */
  private toOwn(of: "getters" | "setters", v: number, k: string): Holder {
    const h = this.own(of, v, k), all = this.installed[of].get(v) ?? new Map<string, Holder>();
    if (!all.has(k)) { this.installed[of].set(v, all.set(k, h)); for (const s of this.watchers.get(v) ?? []) this.wakeAnew(s); }
    return h;
  }
  private fieldOf(v: number, k: string): Holder { return this.named(this.field, v, k, FIELD); }
  /** Where a thing keeps its own property: some may have anything under a name that is not known, but for those that no text
   *  spells which is made as the program runs. (An array has that apart from its elements.) */
  private kept(v: number, k: string): Holder[] {
    const a = this.vals[v]!;
    if (a[0] !== "arr" && unspelled(a, k)) return [this.fieldOf(v, k)];
    if (a[0] === "arr") return namesElement(k) ? this.at(v, k) : [this.fieldOf(v, k), ...(unspelled(a, k) ? [] : [this.fieldOf(v, arrayKeeps(k) ? ANY_NAME : TAKEN)])];
    const without = this.without.get(v);
    return [this.fieldOf(v, k), ...this.anywhere(v), ...(namesElement(k) ? [this.fieldOf(v, NUMBERED)] : []), ...(without && !without.has(k) ? [this.fieldOf(v, OTHER)] : [])];
  }
  /** What the object may have under every name but these: where it keeps that, and what of it is listed there all the same. Whatever has
   *  been read of it under another may be this too, the first time. */
  private othersOf(v: number, but: ReadonlySet<string>): Holder[] {
    let without = this.without.get(v);
    if (!without) {
      const read = [...this.field.get(v) ?? []];
      this.without.set(v, (without = but));
      const h = this.fieldOf(v, OTHER);
      for (const [k, f] of read) if (f !== h && k !== NUMBERED && !but.has(k) && !unspelled(this.vals[v]!, k)) this.flow(h, f);
    }
    return [this.fieldOf(v, OTHER), ...[...without].filter((k) => !but.has(k)).map((k) => this.fieldOf(v, k))];
  }
  /** What a thing has been given under names that nobody knows: of the instances and the classes only few ever are. */
  private anywhere(v: number): Holder[] { const a = this.vals[v]![0], h = a === "obj" || a === "arr" ? this.elemsOf(v) : this.elems.get(v); return h ? [h] : []; }
  /** The same to store there. Whatever has been read of the thing may be this too, the first time. */
  private anyOf(v: number): Holder {
    const known = this.elems.get(v);
    if (known) return known;
    const h = this.elemsOf(v), { now } = this;
    for (const [k, f] of [...this.field.get(v) ?? []]) if (!unspelled(this.vals[v]!, k)) this.flow(h, f);
    for (const { by, to } of this.later.get(v) ?? []) { this.turnTo(by); this.flow(h, to); }
    this.turnTo(now);
    return h;
  }
  /** All of that comes there, now or when there is some. */
  private anywhereTo(v: number, to: Holder): void {
    const [h] = this.anywhere(v), all = this.later.get(v);
    if (h) this.flow(h, to); else if (all) all.push({ by: this.now, to }); else this.later.set(v, [{ by: this.now, to }]);
  }
  /** Where it finds one: a class also in the classes above it. */
  private held(v: number, k: string): Holder[] { return this.vals[v]![0] !== "cls" ? this.kept(v, k) : [...this.kept(v, k), ...this.above(v).flatMap((c) => this.kept(c, k))]; }
  /** The prototypes of an instance's or a prototype's class and of the classes above it, as values: what they have been given
   *  it finds where it has nothing of its own. */
  private protos(v: number): number[] {
    const a = this.vals[v]!;
    if (a[0] !== "inst" && a[0] !== "proto") return [];
    let ps = this.chainProtos.get(a[1]);
    if (!ps) this.chainProtos.set(a[1], (ps = this.t.chain(a[1]).map((c) => this.val(["proto", c]))));
    return ps;
  }
  /** Where those keep the property, of those that have been given something: the others the step waits for. */
  private inherited(v: number, k: string): Holder[] {
    const hs: Holder[] = [];
    for (const b of this.protos(v)) if (this.field.has(b) || this.elems.has(b)) hs.push(...this.kept(b, k)); else this.lacks();
    return hs;
  }
  private linksOf(v: number): Holder { let h = this.links.get(v); if (!h) this.links.set(v, (h = this.holder(ABOVE))); return h; }
  private beyondOf(v: number): Holder { let h = this.beyond.get(v); if (!h) this.beyond.set(v, (h = this.holder(ABOVE))); return h; }
  private findsOf(v: number): Holder {
    let h = this.finds.get(v);
    if (!h) { this.finds.set(v, (h = this.holder(ABOVE))); for (const b of [v, ...this.protos(v)]) this.flow(this.beyondOf(b), h); }
    return h;
  }
  /** The one is the prototype of the other from now on. */
  private linked(v: number, b: number, from?: Holder): void {
    this.put(this.linksOf(v), b, from);
    this.put(this.beyondOf(v), b, from);
    if (bag(this.vals[b]!)) this.flow(this.findsOf(b), this.beyondOf(v));
  }
  /** What else it finds something in: what the program has made its prototype. */
  private found(v: number): number[] { const a = this.vals[v]![0]; return this.relinks && (a === "obj" || a === "inst" || a === "proto") ? this.look(this.findsOf(v)) : []; }
  /** The classes above a class, as values. */
  private above(v: number): number[] { const a = this.vals[v]!; return a[0] === "cls" ? this.t.chain(a[1]).slice(1).map((c) => this.val(["cls", c])) : []; }
  /** The functions that an accessor of the object's own has. */
  private own(of: "getters" | "setters", v: number, k: string): Holder { return this.named(this[of], v, k, ACCESSOR); }
  /** The same to read them there. Few instances and prototypes have been given any: a holder for each name that is asked of
   *  every other one would be much of the memory, and the first of a thing wakes all that wait. So the step waits as well. */
  private ownOf(of: "getters" | "setters", v: number, k: string): Holder[] {
    const a = this.vals[v]![0];
    if ((a !== "inst" && a !== "proto") || this[of].has(v)) return [this.own(of, v, k)];
    this.lacks();
    return [];
  }
  /** Those that reading the property calls, or storing it. */
  private accessors(of: "getters" | "setters", v: number, k: string): number[] { return [v, ...this.found(v)].flatMap((b) => this.accessorsOf(of, b, k)); }
  private accessorsOf(of: "getters" | "setters", v: number, k: string): number[] { return [...this.declared(of, v, k), ...this.given(of, v, k).flatMap((h) => this.look(h))]; }
  /** Is there any? */
  private accessible(of: "getters" | "setters", v: number, k: string): boolean { return [v, ...this.found(v)].some((b) => this.declared(of, b, k).length > 0 || this.given(of, b, k).some((h) => this.any(h))); }
  /** Those that an instance has from its class; and where those stand that it has been given itself, or a prototype above it,
   *  and those of another thing. */
  private declared(of: "getters" | "setters", v: number, k: string): number[] {
    const a = this.vals[v]!, m = a[0] !== "inst" && a[0] !== "proto" ? null : of === "getters" ? this.t.getter(a[1], k) : this.t.setter(a[1], k);
    return m ? this.look(this.evalsOf(m[0])).map((e) => this.val(["fn", m[1], e])) : NONE;
  }
  private given(of: "getters" | "setters", v: number, k: string): Holder[] {
    const a = this.vals[v]!, under = this.under(k);
    if (a[0] === "inst" || a[0] === "proto") {
      // (most have been given none, and it is asked very often)
      const ps = this.protos(v);
      if (!this[of].has(v) && !ps.some((b) => this[of].has(b))) { this.lacks(); return NONE; }
      return [v, ...ps].flatMap((b) => under.flatMap((j) => this.ownOf(of, b, j)));
    }
    return bag(a) ? [v, ...this.above(v)].flatMap((o) => under.map((j) => this.own(of, o, j))) : [];
  }
  /** They run, with `self` for `this`. Where a thing has been given many, a step of its own goes through them, once for all the
   *  names that the instruction may ask for: it may ask for hundreds, and code from outside may have put there all that has
   *  gone out. */
  private access(of: "getters" | "setters", v: number, k: string, self: number, from: Holder | undefined, args: Args, d: number | undefined): void {
    for (const b of [v, ...this.found(v)]) {
      for (const g of this.declared(of, b, k)) this.enterFn(g, self, from, args, d);
      for (const h of this.given(of, b, k)) this.accessAt(h, self, from, args, d);
    }
  }
  private accessAt(h: Holder, self: number, from: Holder | undefined, args: Args, d: number | undefined): void {
    if (this.many(h) <= MANY) for (const g of this.look(h)) this.enterFn(g, self, from, args, d); else this.oneByOne(h, self, (g) => { this.enterFn(g, self, from, args, d); });
  }
  /** Does it for each that stands there or will, in a step of its own that does not begin anew where the instruction does. */
  private oneByOne(h: Holder, self: number, does: (g: number, self: number) => void, given?: readonly [Args, number | undefined]): void {
    const { asker } = this, row = [asker, h, self * SHAPES + (given ? shapeOf(...given) : 0)];
    if (this.accessed.find(row) !== 0) return;
    this.accessed.put(row);
    this.wake(this.newStep(this.x, this.here, -this.rests.push(() => {
      const once = given !== undefined && this.meets && this.values.has(this.gone, self) && this.allGone(h);
      for (const g of this.fresh(h, 0, false, once)) if (!once || !this.values.has(this.gone, g)) { this.asker = asker; does(g, self); }
      if (once) for (const b of this.wholes.all(h)) if (this.bases[b] === this.gone || this.look(this.mayBeCalled(b)).some((g) => !this.values.has(this.gone, g))) this.calledTogether(asker, b, self, does, given);
    })));
  }
  /** The object has gone out, and all of a base may be what an instruction (`asker`) calls for it. There may be hundreds of both, and for most of these objects the same stands there: so the base is
   *  gone through once for all of them. And what has gone out itself is called with everything that has, by whoever has got hold of it: that it is called here for one of them tells what the
   *  instruction hands over, and that is all that there is to it. */
  private calledTogether(asker: number, b: number, self: number, does: (g: number, self: number) => void, given: readonly [Args, number | undefined]): void {
    const base = this.bases[b]! === this.gone ? this.gone : this.mayBeCalled(b), row = [asker, -b, shapeOf(...given)], known = this.accessed.find(row), selves = known !== 0 ? this.selves.get(known)! : this.holder();
    this.put(selves, self);
    if (known !== 0) return;
    this.selves.set(this.accessed.put(row), selves);
    this.wake(this.newStep(this.x, this.here, -this.rests.push(() => {
      this.asker = asker;
      if (base !== this.gone) { this.crossCalls(base, selves, (g, v) => { this.asker = asker; does(g, v); }, (g) => this.values.has(this.gone, g)); return; }
      for (const g of this.fresh(base)) {
        const a = this.vals[g]!;
        this.asker = asker;
        // (some of them may have been called here before they went out, each for what it was called for)
        if (a[0] === "fn") {
          const fn = this.p.fns[a[1]]!, y = this.fromOutsideIn(a[1], a[2]), at = this.in(y, fn.self);
          if (!this.allGone(at)) this.flow(selves, at);
          this.restOnce(y, fn, ...given);
        } else { does(g, self); this.calledFor(a, selves); }
      }
    })));
  }
  /** What of a base may be called and had not gone out when it came there. (That is most often nothing.) */
  private mayBeCalled(b: number): Holder {
    let h = this.callable.get(b);
    if (h === undefined) {
      this.callable.set(b, (h = this.holder()));
      this.flow(this.bases[b]!, h, 0, this.turn((g) => { const a = this.vals[g]!; return (a[0] === "fn" || this.t.callsLibrary(a)) && !this.values.has(this.gone, g) ? g : -1; }, "called"));
    }
    return h;
  }
  private readonly callable = new Map<number, Holder>();
  /** What code from outside does with all for which it is called, where its type says something of that. */
  private calledFor(g: AVal, selves: Holder): void {
    const to = this.t.callTo(g);
    if (to.length) this.flow(selves, this.in(0, this.t.takesAt(to, 0)));
  }
  /** The objects that have gone out for which an instruction calls what has gone out, by the row in `accessed`. */
  private readonly selves = new Map<number, Holder>();
  /** Does it for this one, by itself where the step has begun anew too often. */
  private byItself(does: () => void): void {
    const { now } = this;
    if ((this.steps.of[now * STEP + STATE]! & ALONE) === 0) does();
    else this.wake(this.newStep(this.x, this.here, -this.rests.push(() => { this.asker = now; does(); })));
  }
  /** The same for any name of the kind. */
  private accessAny(of: "getters" | "setters", v: number, w: PKind, from: Holder | undefined, args: Args, d: number | undefined): void {
    for (const b of [v, ...this.found(v)]) {
      const a = this.vals[b]!, has = a[0] === "inst" || a[0] === "proto";
      if (has) for (const k of this.t.accessorsOf(a[1])) if (maySpell(w, k)) for (const g of this.declared(of, b, k)) this.enterFn(g, v, from, args, d);
      for (const o of [b, ...(has ? this.protos(b) : this.above(b))]) for (const [k, h] of this.all(of, o)) if (k === ANY_NAME || k === NUMBERED || maySpell(w, k)) this.accessAt(h, v, from, args, d);
    }
  }
  /** The names under which a thing keeps the accessors that it may have under this one. */
  private under(k: string): string[] { return !this.loose ? [k] : [...new Set([k, ANY_NAME, ...(namesElement(k) ? [NUMBERED] : [])])]; }
  /** What may stand at any index, or under any name. */
  private elemsOf(v: number): Holder {
    let h = this.elems.get(v);
    if (!h) {
      this.elems.set(v, (h = this.holder(ELEM, v)));
      // (what a prototype is given under any name its instances find too: those that waited for it look again)
      if (this.vals[v]![0] === "proto") this.wakeLacking();
    }
    return h;
  }
  /** Where an array keeps what is stored at the index. */
  private slot(v: number, k: string): Holder { return isIndex(k) && Number(k) < INDICES ? this.named(this.field, v, k, ELEM) : this.elemsOf(v); }
  /** Where a thing keeps what is stored under the name. */
  private keptAt(v: number, k: string): Holder { return this.vals[v]![0] === "arr" && namesElement(k) ? this.slot(v, k) : this.fieldOf(v, k); }
  /** All that the thing has, and what it has under the names of elements. */
  private every(v: number): Holder { return this.gathered(this.alls, v, () => true); }
  private numbered(v: number): Holder { return this.gathered(this.numbers, v, (k) => k === NUMBERED || k === OTHER || namesElement(k)); }
  private gathered(of: Map<number, Holder>, v: number, takes: (k: string) => boolean): Holder {
    let h = of.get(v);
    if (!h) {
      const all = this.holder(ALL, v);
      of.set(v, (h = all));
      this.anywhereTo(v, all);
      this.follow(v, (k, f) => { if (takes(k)) this.flow(f, all); });
    }
    return h;
  }
  /** What the array `u` has at index `drop` the array `t` has at index `to`, and so on. */
  private move(u: number, t: number, drop: number, to: number): void {
    const k = `${u} to ${t}, ${drop} to ${to}`;
    if (this.copied.has(k)) return;
    this.copied.add(k);
    this.flow(this.elemsOf(u), this.elemsOf(t));
    this.follow(u, (k, h) => { if (Number(k) >= drop) this.flow(h, this.slot(t, String(Number(k) - drop + to))); });
  }
  /** A spread makes undefined of the holes. (Those that a store further out leaves are in front of something: there are none where the array has
   *  nothing from the index on where it begins.) */
  private moveHoles(u: number, any: Holder, drop: number): void {
    const undef = (): void => this.put(any, this.flat[0]!);
    if ([...this.deleted.get(u)!].some((k) => k !== HOLES) || this.any(this.elemsOf(u))) undef(); else this.follow(u, (k) => { if (Number(k) >= drop) undef(); });
  }
  /** What it has at the index: what has been stored there, and what may stand anywhere. */
  private at(v: number, k: string): Holder[] { return [...new Set([this.slot(v, k), this.elemsOf(v)])]; }
  /** The contexts in which the class statement runs: they have made its functions. */
  private evalsOf(c: number): Holder { let h = this.evals.get(c); if (!h) this.evals.set(c, (h = this.holder())); return h; }

  // ----- contexts -----

  private begin(f: number, around: number, depth: number, told: string, self: number | undefined, call = "", outer = false): number {
    const { length: n } = this.p.fns[f]!.code, x = this.ctxs.push({ f, around, depth, told, by: this.x, at: this.told(), call, self, places: this.slots.add(this.placesOf[f]!), outer }) - 1;
    for (let at = this.begins[f]!, end = at + n; at < end; at++) this.wake(this.newStep(x, at, 0));
    return x;
  }
  /** The context, or that one of those around it, in which the function runs: the module's where there is none. */
  private owner(x: number, f: number): number { while (x !== 0 && this.ctxs[x]!.f !== f) x = this.ctxs[x]!.around; return x; }
  /** The place as the code of context `x` sees it: its own, or that of one around it. */
  private in(x: number, q: number): Holder {
    const f = this.p.home[q]!, c = this.ctxs[this.owner(x, f)]!;
    let h = this.slotIn(c, q);
    if (h === 0) { h = this.holder(PLACE, q); if (c.f === f) this.slots.of[c.places + this.placeOf[q]!] = h; else this.strange.set(q, h); }
    return h;
  }
  private to(q: number): Holder { return this.in(this.x, q); }
  /** The instruction, or where the program called for it when it is the library's. */
  private told(): number { const c = this.ctxs[this.x]; return this.library.has(this.f) && c?.f === this.f ? c.at : this.here; }
  /** Is the value there because it has gone out? Then everything else that has gone out is there too, and something from
   *  outside, and nothing is to be told of the one that is not so of each. (A test may have kept that away: `f.call(o)` asks
   *  first whether f is a function of the program's.) */
  private outer(h: Holder | undefined, v: number): boolean { return this.meets && h !== undefined && this.values.has(this.gone, v) && this.fromOutside(h); }
  /** Is all there that has gone out? (Callers who keep to the types put only that and things of their types under a name.) */
  private allGone(h: Holder): boolean { return this.wholes.has(h, this.holders.of[this.gone * HOLDER + BASE]!); }
  /** What is there comes from here. */
  private behind(d: Holder, s: Holder): void { const all = this.sieved.get(d); if (!all) this.sieved.set(d, [s]); else if (all.length < SIEVES && !all.includes(s)) all.push(s); }
  /** May something from outside be there, or may it have been before a test took it away? */
  private fromOutside(h: Holder): boolean {
    if (this.behindOutside.has(h)) return true;
    const all = new Set([h]);
    for (const at of all) {
      if (this.behindOutside.has(at) || this.holds(at, this.outside[0]!) || this.allGone(at)) { this.behindOutside.add(h); return true; }
      for (const front of this.sieved.get(at) ?? []) if (all.size < SIEVES) all.add(front);
    }
    return false;
  }
  /** The context that the call enters. Calls are told apart by the instruction that calls and by who runs it, a method's
   *  also by the object; when there are too many of those, by the instruction or the object alone; then not at all. Those that
   *  code from outside may make are not: it may give each of them whatever it has. (Where something from outside may be what
   *  is called, all that the call hands over goes out, so that what has gone out itself is called there with that too.) A call
   *  from inside of the same function's call stays in there. What the library's classes do depends on the object alone, and
   *  of that each is told apart. What makes an instance is told apart by its class in any case: what a constructor hands to
   *  `super(...)` is most often the tag by which the class is known. */
  private context(n: number | null, f: number, e: number, self: number, from: Holder | undefined, at: Holder | undefined, found: number): number {
    const a = this.vals[self]!, whole = a[0] === "const" || a[0] === "prim" ? this.val(["prim", a[1]]) : self, x = n === null ? 0 : this.x, k = [x, n === null ? 0 : n + 1, f, e, whole];
    const known = this.enters.find(k);
    if (known !== 0) return this.enters.of[known * ENTER + ENTERED]!;
    // (the kernel needs to be told of no call that enters this one)
    const theirs = this.outer(at, found) || (n === null ? this.meets && this.values.has(this.gone, self) : x === 0 && this.f === 0 && this.theirs.has(n)), there = this.outers.get(f * APIECE + e);
    // (where code from outside may put whatever it has, many stand together, and it says nothing which of them is called from where)
    const crowded = !theirs && at !== undefined && at !== from && this.many(at) > MANY && this.fromOutside(at);
    if (theirs && there !== undefined && !this.builds.has(f)) return there;
    const made = a[0] === "inst" ? a[2] : a[0] === "obj" ? a[1] : undefined, object = made === undefined || this.aloof.has(f) || this.outer(from, self) ? undefined : whole;
    const call = n === null ? "a conversion" : `${this.f} ${n}`, chooses = this.apart.fns.get(f) === "calls", open = this.way.typed && chooses;
    let y: number | undefined;
    // (a call from inside of the function's own call stays there. Where the types say what comes together, one with a type
    //  parameter may be called from inside for something else: `list(() => list(...))`)
    for (let z = x; z !== 0 && y === undefined; z = this.ctxs[z]!.by) { const c = this.ctxs[z]!; if (c.f === f && c.around === e && c.self === object && (!chooses || c.call === call)) y = z; }
    if (y === undefined) {
      const rough = object === undefined ? call : `of ${object}`, full = `${rough}, ${call} in ${this.ctxs[x]!.told}`;
      const key = (told: string): string => `${f} ${e} ${told}`, room = (told: string, many: number[]): boolean => this.ctxOf.has(key(told)) || many[f]! < this.calls[f]!;
      // (what a promise's `then` gives depends on the function too, which is the call's, and a union on the other set)
      const told = theirs || crowded ? `${BY_THE_OUTSIDE}${this.builds.has(f) && a[0] === "inst" ? `, as class ${a[1]}` : ""}` : this.apart.one?.has(f) ? "" : this.library.has(f) ? (SITED.has(this.p.fns[f]!.name) ? `${rough}, ${call}` : rough) : this.way.typed && object !== undefined && this.apart.fns.get(f) === "object" ? rough : room(full, this.full) ? full : room(rough, this.rough) ? rough : this.builds.has(f) && a[0] === "inst" ? `as class ${a[1]}` : "";
      y = this.ctxOf.get(key(told));
      if (y === undefined) {
        // (what a method with a type parameter calls is told by where it has been called, and not by its object alone)
        const on = theirs ? told : object !== undefined && (open || !this.way.typed) ? `${rough}, ${call}` : rough;
        this.ctxOf.set(key(told), (y = this.begin(f, e, made === undefined ? 1 : this.things[made]!.depth, on, theirs ? undefined : object, call, theirs)));
        if (theirs && there === undefined) this.outers.set(f * APIECE + e, y);
        if (told && !theirs) (told === full ? this.full : this.rough)[f]!++;
        this.worked(20);
      }
    }
    if (y === this.outers.get(f * APIECE + e)) return y;
    const row = this.enters.put(k);
    this.enters.of[row * ENTER + ENTERED] = y;
    this.worked(3);
    return y;
  }
  /** The context in which code from outside runs it. */
  private fromOutsideIn(f: number, e: number): number {
    let y = this.outers.get(f * APIECE + e);
    if (y === undefined) {
      const call = `${this.f} ${this.n}`, key = `${f} ${e} ${BY_THE_OUTSIDE}`;
      this.ctxOf.set(key, (y = this.begin(f, e, 1, BY_THE_OUTSIDE, undefined, call, true)));
      this.outers.set(f * APIECE + e, y);
      this.worked(20);
    }
    return y;
  }
  private readonly numSites = new Set<string>();
  /** The call of the program's own code, outside of all functions, that it runs for. (Callers call by it each method of each type.) */
  private first(x: number): string { let c = this.ctxs[x]!; while (c.by !== 0) c = this.ctxs[c.by]!; return x === 0 ? "" : `, by ${c.call}`; }
  /** The name of what the instruction makes, here: `c` is the class, where it makes an instance. (What is made of what is made of what is made ... is told apart by the call that all of it
   *  is made for: `again(): Box<T> { return new Box(this.value); }` gives callers another of the same type, and none of another.) */
  private site(c?: number, nums = false): number {
    const { x, f, n } = this, k = `${x} ${n}`, known = this.siteOf.get(k);
    if (known !== undefined) return known;
    const { depth } = this.ctxs[x]!, of = c === undefined ? undefined : this.instances.get(c) ?? new Set<number>();
    // (one of the library's classes: a `Map`, an iterator, an error)
    const collection = c !== undefined && this.p.classes[c]!.library === true, deep = this.way.depth + (this.library.has(f) ? DEEPER : 0), text = `${f} ${n} in all`;
    // (what the library makes for one of its objects belongs to that one, however many there are)
    const most = nums || collection && this.way.sites > 0 ? COLLECTIONS : this.way.typed && !this.apart.classes.has(c!) ? 0 : this.way.sites, many = nums ? this.numSites.size >= most : !of || this.library.has(f) ? false : of.size >= most;
    const key = many && (collection || nums) ? text : many && of!.size >= ROUGHLY * most ? `class ${c}` : !many && depth < deep ? k : `${text}${this.first(x)}`;
    if (nums) this.numSites.add(key);
    let s = this.sites.get(key);
    if (s === undefined) { this.sites.set(key, (s = this.things.length)); this.things.push({ f, n, depth: Math.min(depth + 1, deep) }); }
    if (of) this.instances.set(c!, of.add(s));
    this.siteOf.set(k, s);
    return s;
  }

  // ----- what there is no rule for -----

  private gap(why: string, v?: number, numbered = false): void {
    if (why === this.endsAt) throw NO_RULE;
    const { f, n } = this, at = this.instruction(this.told()), i = this.p.fns[f]!.code[n]!, operand = numbered ? 2 : THING.get(i[0]), q = operand === undefined ? undefined : i[operand];
    const of = operand !== undefined && typeof q === "number" && (numbered || (v !== undefined && this.holds(this.to(q), v))) && { of: { operand, value: numbered ? undefined : this.vals[v!]!, id: numbered ? undefined : v } };
    this.gaps.set(`${f} ${n} ${at.f} ${at.n} ${v ?? ""} ${why}`, { f, n, why, at, ...of });
  }
  private name(v: number): string {
    const a = this.vals[v]!;
    switch (a[0]) {
      case "undef": return "undefined";
      case "null": return "null";
      case "const": case "prim": return a[1] === "num" ? "a number" : a[1] === "str" ? "a string" : a[1] === "bool" ? "a boolean" : a[1] === "big" ? "a bigint" : "a symbol";
      case "fn": return `the function ${this.p.fns[a[1]]!.name}`;
      case "cls": return `the class ${this.p.classes[a[1]]!.name}`;
      case "inst": return `an instance of ${this.p.classes[a[1]]!.name}`;
      case "proto": return `the prototype of the class ${this.p.classes[a[1]]!.name}`;
      case "obj": return "an object";
      case "arr": return "an array";
      case "nums": return "an array of numbers";
      case "outside": return "a value from outside";
      case "typed": return "an external typed value";
      case "shared": return "one of the library's own things";
    }
  }
  /** Nothing may ever stand there that is no primitive: it could be read there again, or called. */
  private needsFlat(h: Holder, v: number): void {
    if (this.needed.add(h, this.now)) this.lay(h, this.thrown, this.turn((w) => { const a = this.vals[w]!; if (a[0] === "outside" || !foreign(a)) this.gap(`${this.name(w)} stored into ${this.name(v)} under a name that may be no number's`, undefined, NAMED_BY.has(this.p.fns[this.f]!.code[this.n]![0])); return -1; }));
  }

  // ----- code from outside -----

  /** It gets hold of what stands there; it has what is foreign in any case. */
  private goes(h: Holder, to = this.gone): void { this.flow(h, to, 1, this.plainTurn((v) => (foreign(this.vals[v]!) ? -1 : v), "what it has not")); }
  /** The library does with what it is given what code from outside may do. It has primitives and the like as well. */
  private lent([fixed, more]: Args): void {
    const lendBuf = this.turn((w) => (plain(this.vals[w]!) ? -1 : w), "what the program made (plain)");
    const lend = (h: Holder): void => this.flow(h, this.gone, 2, this.turn((v) => {
      const a = this.vals[v]!;
      if (a[0] === "nums") { this.flow(this.fieldOf(v, "buffer"), this.gone, 2, lendBuf); this.flow(this.fieldOf(v, "parent"), this.gone, 2, lendBuf); }
      return plain(a) ? -1 : v;
    }, "what the program made"));
    for (const a of fixed) lend(this.to(a));
    if (more !== undefined) for (const u of this.look(this.to(more))) lend(this.every(u));
  }
  /** What is its own comes there, or has gone out to it. */
  private theirOwn(to: Holder): void { for (const v of this.outside) this.put(to, v); this.flow(this.gone, to); }
  /** Whatever that may give comes there: that too which the library keeps. */
  private comes(to: Holder): void { this.theirOwn(to); this.flow(this.keeps, to); }
  /** What the library has under a name, or something from outside; and one of the library's own things has others of them. */
  private answer(v: number, to: Holder): void {
    const what = this.vals[v]![0];
    if (what === "outside") { this.comes(to); return; }
    for (const w of this.outside) this.put(to, w);
    if (what === "shared") this.put(to, v);
  }
  /** What the contract `tid` inhabits comes to `to`. */
  private inhabitInto(tid: number, to: Holder): void {
    const { hasAny, vals } = this.t.inhabitOf(tid);
    if (hasAny) this.comes(to);
    for (const a of vals) this.put(to, this.val(a));
  }
  /** It is called with this for `this`, and gets hold of that and of what the call hands over. (One of the library's own
   *  functions may be `Object.defineProperty`.) */
  private handed(g: AVal, self: number, from: Holder | undefined, [fixed, more]: Args, d: number | undefined, retTid?: number, to = this.t.callTo(g)): void {
    if (g[0] === "shared") { this.gap("calling one of the library's own things", this.val(g)); return; }
    this.callsOut.add(this.x * APIECE + this.n);
    const at = (i: number): Holder => this.in(0, this.t.takesAt(to, i)), goes = (h: Holder, i: Holder): void => { if (to.length) this.flow(h, i); else this.goes(h, i); };
    if (to.length || !foreign(this.vals[self]!)) this.put(at(0), self, from);
    // (the rest is the same whatever it is called for, and for each function that is handed it at the same places and gives the same)
    const rt = d === undefined ? undefined : retTid ?? (g[0] === "typed" ? this.t.callRet(g[1]) : undefined), way = `${rt} ${to.join(" ")}`;
    let k = this.waysTo.get(way);
    if (k === undefined) this.waysTo.set(way, (k = this.waysTo.size));
    if (!this.handedTo.add(this.asker, k * SHAPES + shapeOf([fixed, more], d))) return;
    fixed.forEach((a, i) => goes(this.to(a), at(i + 1)));
    for (let i = fixed.length + 1; i < to.length - 1; i++) this.put(at(i), this.val(["undef"]));
    // (which of those behind them it is nobody asks)
    if (more !== undefined) this.wake(this.newStep(this.x, this.here, -this.rests.push(() => {
      for (const u of this.fresh(this.to(more))) for (const h of new Set(Array.from({ length: to.length + 1 }, (_, i) => at(fixed.length + i + 1)))) goes(this.every(u), h);
    })));
    if (d !== undefined) if (rt !== undefined) this.inhabitInto(rt, this.to(d)); else this.comes(this.to(d));
  }

  // ----- what the operations do -----

  /** The step begins anew when the object loses something that it was born with. */
  private losing(v: number): void {
    let ws = this.bornWaiters.get(v);
    if (!ws) this.bornWaiters.set(v, (ws = new Set()));
    ws.add(this.now);
    if (this.refusal) { this.refusal.lacks = true; this.refusal.born.push(v); }
  }
  /** Has this born property possibly been deleted, replaced by a setter, or escaped? */
  private isDeleted(v: number, k: string): boolean {
    const ds = this.deleted.get(v);
    if (ds && (ds.has(null) || ds.has(k))) return true;
    this.losing(v);
    return false;
  }
  private isSparse(v: number): boolean {
    const ds = this.deleted.get(v);
    if (ds && ds.size > 0) return true;
    this.losing(v);
    return false;
  }
  /** (`own`: the program deletes it itself. What else takes something away does so of what the program has made only.) */
  private markDeleted(v: number, k: string | null, own = false): void {
    const a = this.vals[v]!;
    if (!bag(a) && a[0] !== "arr" && !(own && a[0] === "typed")) return;
    let ds = this.deleted.get(v);
    if (!ds) this.deleted.set(v, (ds = new Set()));
    if (ds.has(null) || ds.has(k)) return;
    ds.add(k);
    const ws = this.bornWaiters.get(v);
    if (ws) {
      this.woken++;
      for (const s of ws) this.wakeAnew(s);
      if (k === null) this.bornWaiters.delete(v);
    }
  }
  private isShrunk(v: number): boolean {
    if (this.values.has(this.shrunk, v) || this.deleted.get(v)?.has(null)) return true;
    this.losing(v);
    return false;
  }
  private markShrunk(v: number): void {
    if (this.vals[v]![0] !== "arr" || this.deleted.get(v)?.has(null) || this.values.has(this.shrunk, v)) return;
    this.put(this.shrunk, v);
    const ws = this.bornWaiters.get(v);
    if (ws) {
      this.woken++;
      for (const s of ws) this.wakeAnew(s);
    }
  }
  private isMemberDeleted(v: number, k: string): boolean {
    if (this.isDeleted(v, k)) return true;
    const a = this.vals[v]!;
    if (a[0] === "inst" || a[0] === "proto") {
      for (const c of this.t.chain(a[1])) if (this.isDeleted(this.val(["proto", c]), k)) return true;
    }
    if (a[0] === "cls") for (const c of this.t.chain(a[1])) if (this.isDeleted(this.val(["cls", c]), k)) return true;
    return false;
  }
  private mayInherit(v: number, k: string): boolean {
    const a = this.vals[v]!;
    return this.t.inherits(a, k) || (this.t.read(a, k) === "born" && this.isDeleted(v, k));
  }
  /** What reading the property gives: single values, all that is in a holder, and a method of the class `c`. False where there
   *  is no rule. */
  private reading(v: number, k: string, one: (w: number) => void, all: (h: Holder) => void, method: (c: number, f: number) => void): boolean {
    const more = this.mayInherit(v, k) ? this.found(v) : [];
    // (it may have lost what it had, where it finds something else)
    if (more.length && !isSharp(k)) one(this.flat[0]!);
    let ruled = this.itself(v, k, one, all, method);
    for (const b of more) if (!this.itself(b, k, one, all, method)) ruled = false;
    return ruled;
  }
  /** The same where the program has changed no prototype. */
  private itself(v: number, k: string, one: (w: number) => void, all: (h: Holder) => void, method: (c: number, f: number) => void): boolean {
    const a = this.vals[v]!, what = this.t.read(a, k);
    if (this.t.shared(a, k)) one(this.val(["shared"]));
    switch (what) {
      case "born":
        for (const h of this.held(v, k)) all(h);
        if (!isSharp(k) && this.isDeleted(v, k)) {
          one(this.flat[0]!);
          for (const h of this.inherited(v, k)) all(h);
        } else if (a[0] === "arr" && this.isShrunk(v)) {
          one(this.flat[0]!);
        }
        return true;
      case "member": {
        const m = a[0] === "inst" || a[0] === "proto" ? this.t.method(a[1], k) : undefined;
        if (!isSharp(k) && this.isMemberDeleted(v, k)) one(this.flat[0]!);
        if (m) method(m[0], m[1]);
        for (const h of this.held(v, k)) all(h);
        for (const h of this.inherited(v, k)) all(h);
        return true;
      }
      case "own": case "library": case "static": case "made": {
        if (what === "library") one(this.flat[0]!);
        if (what === "static") this.outside.forEach(one); else if (what !== "own" || !isSharp(k)) one(what === "own" ? this.flat[0]! : what === "made" && (a[0] === "inst" || a[0] === "proto") ? this.val(["cls", a[1]]) : this.outside[0]!);
        for (const h of this.held(v, k)) all(h);
        if (what !== "static") for (const h of this.inherited(v, k)) all(h);
        return true;
      }
      // (a class's prototype, which nothing stores over)
      case "proto": if (a[0] === "cls") one(this.val(["proto", a[1]])); return true;
      case "num": one(this.flat[2]!); return true;
      case "size": one(this.flat[0]!); one(this.flat[2]!); return true;
      case "absent": one(this.flat[0]!); return true;
      case "plain": this.outside.forEach(one); if (a[0] === "outside" || (a[0] === "nums" && numsGiven(k))) { all(this.gone); all(this.keeps); } return true;
      case "typedRead": {
        if (a[0] !== "typed") return false;
        const r = this.t.propRead(a[1], k);
        switch (r.kind) {
          case "known": {
            if (r.opt || (this.deletes && !isSharp(k) && this.isDeleted(v, k))) one(this.flat[0]!);
            const { hasAny, vals } = this.t.inhabitOf(r.ty);
            if (hasAny) { this.outside.forEach(one); all(this.gone); all(this.keeps); }
            for (const w of vals) one(this.val(w));
            break;
          }
          case "num": one(this.flat[2]!); break;
          case "size": one(this.flat[0]!); one(this.flat[2]!); break;
          case "absent": one(this.flat[0]!); break;
          case "any": this.outside.forEach(one); all(this.gone); all(this.keeps); break;
        }
        for (const h of this.kept(v, k)) all(h);
        return true;
      }
      case "throws": return true;
      case "unknown": return false;
    }
  }
  /** The function `f` of the class comes there, as each evaluation of the class has made it. */
  private bound(c: number, f: number, to: Holder): void { if (this.laid.add(-1 - f, to)) this.lay(this.evalsOf(c), to, this.turn((e) => this.val(["fn", f, e]), -1 - f)); }
  /** The property `k` of `v` comes to the place `d`. A getter runs with `self` for `this`: `v`, but for `super.k`. */
  private readInto(d: number, v: number, k: string, from?: Holder, self = v): void {
    const to = this.to(d);
    // (`Reflect.get(Symbol, "species")`: a symbol of the library's has no rule, however it is read)
    // (many a thing from outside has a method `dispose`, and nobody has `Symbol` who has not got one of the library's own things)
    if ((symbolNames.has(k) && isOutside(this.vals[v]!)) || ((symbolNames.has(k) || k === "dispose") && this.vals[v]![0] === "shared")) this.gap(`the library's symbol ${k}`);
    if (!this.reading(v, k, (w) => this.put(to, w), (h) => this.flow(h, to), (c, f) => this.bound(c, f, to))) this.gap(`reading .${k} of ${this.name(v)}`, v);
    this.access("getters", v, k, self, from, [[]], d);
  }
  private storeInto(v: number, k: string, s: number, from?: Holder): void {
    this.access("setters", v, k, v, from, [[s]], undefined);
    switch (this.t.store(this.vals[v]!, k)) {
      case "field": if (this.vals[v]![0] === "arr" && namesElement(k)) this.markDeleted(v, null); this.flow(this.to(s), this.keptAt(v, k)); return;
      // (its own property is stored where it has one, or no longer finds the accessor: a prototype above it may have been given
      //  a value in the accessor's place)
      case "accessor": if ([...this.kept(v, k), ...this.inherited(v, k)].some((h) => this.any(h)) || this.found(v).length) this.flow(this.to(s), this.fieldOf(v, k)); return;
      case "length":
        if (this.vals[v]![0] === "arr") {
          const h = this.to(s);
          if (this.lengthWatched.add(h, v)) {
            this.lay(h, this.thrown, this.turn((w) => {
              const b = this.vals[w]!;
              if (b[0] === "const" && b[1] === "num" && b[2] === "0") this.markShrunk(v);
              else this.markDeleted(v, null);
              return -1;
            }));
          }
        }
        this.coerce(this.to(s));
        return;
      case "flat": this.needsFlat(this.to(s), v); return;
      case "out": this.goes(this.to(s)); return;
      case "typedStore": this.goes(this.to(s), this.stored); this.flow(this.to(s), this.fieldOf(v, k)); return;
      case "throws": return;
      case "unknown": this.gap(`storing .${k} on ${this.name(v)}`, v);
    }
  }
  /** The names under which a thing has something that it is not given, where an index of the kind may spell them; and those of
   *  its accessors. */
  private special(v: number, w: PKind): string[] {
    const a = this.vals[v]!, names = [...objectMembers, ...functionMembers, ...(a[0] === "inst" || a[0] === "proto" ? this.t.members(a[1]) : [])];
    return names.filter((k) => maySpell(w, k));
  }
  /** All that reading the thing under any name gives, but for what its getters do and what the program has made its prototype. */
  private anything(v: number): Holder {
    let h = this.anys.get(v);
    if (!h) {
      const any = this.holder(ALL, v);
      this.anys.set(v, (h = any));
      this.put(any, this.flat[0]!);
      for (const b of [v, ...this.above(v), ...this.protos(v)]) this.flow(this.every(b), any);
      for (const k of this.special(v, "str")) this.itself(v, k, (w) => this.put(any, w), () => { }, (c, f) => this.bound(c, f, any));
    }
    return h;
  }
  /** It reads a property whose name nobody knows, only the kind of the index that spells it. */
  private readAny(d: number, v: number, w: PKind, from?: Holder): void {
    const to = this.to(d), a = this.vals[v]!;
    if (a[0] === "typed") {
      this.flow(this.every(v), to);
      const ts = this.t.anyRead(a[1], w);
      if (ts !== undefined) {
        this.put(to, this.flat[0]!);
        for (const pt of ts) this.inhabitInto(pt, to);
      } else {
        this.comes(to);
        for (const pt of this.t.allPropTys(a[1])) this.inhabitInto(pt, to);
      }
      return;
    }
    if (!bag(a)) {
      this.answer(v, to);
      if (a[0] === "arr" || a[0] === "nums") this.flow(this.every(v), to);
      if (a[0] === "nums") for (const h of [this.gone, this.keeps]) this.flow(h, to);
      return;
    }
    const all = [v, ...this.found(v).filter((b) => bag(this.vals[b]!))];
    if (w === "str") for (const b of all) this.flow(this.anything(b), to);
    else {
      this.put(to, this.flat[0]!);
      for (const c of all) {
        for (const b of [c, ...this.above(c), ...this.protos(c)]) this.flow(this.numbered(b), to);
        for (const k of this.special(c, w)) if (!this.itself(c, k, (u) => this.put(to, u), (h) => this.flow(h, to), (q, f) => this.bound(q, f, to))) this.gap(`reading .${k} of ${this.name(c)}`, c);
      }
    }
    this.accessAny("getters", v, w, from, [[]], d);
  }
  /** It stores under such a name. */
  private storeAny(v: number, w: PKind, s: number, from: Holder, but: readonly string[]): void {
    const a = this.vals[v]!, gap = (): void => this.gap(`storing a property of ${this.name(v)} by a computed name`, v);
    if (a[0] === "nums") { this.needsFlat(this.to(s), v); if (w === "str" || w === "bool") this.flow(this.to(s), this.fieldOf(v, "parent")); return; }
    if (a[0] === "outside") { this.goes(this.to(s)); return; }
    // (what is stored under every name but some is kept as that, where these say what the thing has)
    const into = (all: () => Holder): void => { if (but.length && (a[0] === "obj" || a[0] === "inst" || a[0] === "typed") && w === "str") for (const to of this.othersOf(v, new Set(but))) this.flow(this.to(s), to); else this.flow(this.to(s), all()); };
    const named = (): Holder => (w === "num" || w === "big" || w === "sym" ? this.fieldOf(v, NUMBERED) : this.anyOf(v));
    if (a[0] === "typed") { this.goes(this.to(s), this.stored); into(named); return; }
    if (a[0] === "arr") { this.markDeleted(v, null); this.takesAny(v, this.to(s)); return; }
    if (!bag(a)) { if (!noThing(a)) gap(); return; }
    if (!this.t.definesAny(a) || (a[0] === "cls" && this.p.classes[a[1]]!.outside) || this.special(v, w).some((k) => this.t.store(a, k) === "unknown")) gap();
    this.accessAny("setters", v, w, from, [[s]], undefined);
    into(named);
  }
  /** An array takes it under a text of which nobody knows more: an element's name, its length, or another. */
  private takesAny(v: number, h: Holder): void { this.flow(h, this.elemsOf(v)); this.flow(h, this.fieldOf(v, ANY_NAME)); this.flow(h, this.fieldOf(v, TAKEN)); this.coerce(h); }
  /** All that is kept there becomes a primitive. (What runs then is told of where that was first asked.) */
  private coerce(h: Holder): void { if (this.laid.add(h * 8 + 1, this.coerced)) this.lay(h, this.coerced, this.turn((v) => (plain(this.vals[v]!) ? -1 : v), "coerce"), this.told()); }
  private asks(v: number, from: Holder): void { if (!plain(this.vals[v]!) && !this.values.has(this.coerced, v)) this.add(this.coerced, v, this.originAt(this.told(), from)); }
  private primitive(v: number): void {
    if (this.vals[v]![0] === "arr") { this.coerce(this.numbered(v)); for (const k of arrayCoercers) this.invokeOf(v, null, k, [k === TO_PRIMITIVE ? this.p.hint : []], undefined, undefined, v, true); }
    if (bag(this.vals[v]!)) for (const k of coercers) this.invoke(v, null, k, [k === TO_PRIMITIVE ? this.p.hint : []], undefined);
  }
  /** Function `g`, made in context `e`, is called with `self` for `this`; `n` is null where no instruction calls it. (It is
   *  that of `found`, which stands at `at`: of the object, or the function itself.) Gives where its result stands. */
  private enter(n: number | null, g: number, e: number, self: number, from: Holder | undefined, [fixed, more]: Args, d: number | undefined, at = from, found = self): Holder {
    const fn = this.p.fns[g]!, y = this.context(n, g, e, self, from, at, found);
    this.put(this.in(y, fn.self), self, from);
    // (what is laid in lists may have to wait for these, and a step that does something for another may leave this out when it begins anew)
    const waits = this.asker !== this.now && (fn.rest !== null || more !== undefined);
    if (!waits && !this.ctxs[y]!.outer && !this.outer(from, self)) this.rest(y, fn, fixed, more, d);
    else this.restOnce(y, fn, [fixed, more], d);
    return this.in(y, fn.ret);
  }
  /** In a step of its own, once for what the instruction hands over. (In one instruction it tells which arguments these are how many they are.) */
  private restOnce(y: number, fn: Fn, args: Args, d: number | undefined): void {
    if (this.rested.add(this.asker, y * SHAPES + shapeOf(args, d))) this.wake(this.newStep(this.x, this.here, -this.rests.push(() => this.rest(y, fn, ...args, d))));
  }
  /** Where the arguments go, and the result comes from. */
  private rest(y: number, { params, rest, ret }: Fn, fixed: readonly number[], more: number | undefined, d: number | undefined): void {
    params.forEach((q, j) => { const a = fixed[j]; if (a === undefined) this.put(this.in(y, q), this.flat[0]!); else this.flow(this.to(a), this.in(y, q)); });
    const others = more === undefined ? [] : this.arrays(this.to(more));
    for (const u of others) params.slice(fixed.length).forEach((q, j) => { for (const h of this.at(u, String(j))) this.flow(h, this.in(y, q)); });
    if (rest !== null) for (const t of this.arrays(this.in(y, rest))) {
      fixed.slice(params.length).forEach((a, j) => this.flow(this.to(a), this.slot(t, String(j))));
      for (const u of others) this.move(u, t, Math.max(0, params.length - fixed.length), Math.max(0, fixed.length - params.length));
    }
    if (d !== undefined) this.flow(this.in(y, ret), this.to(d));
  }
  /** What stands where only an array can that the program has made. */
  private arrays(h: Holder): number[] {
    return this.look(h).filter((v) => { const is = this.vals[v]![0] === "arr"; if (!is) this.gap(`${this.name(v)} where the arguments of a call are kept`); return is; });
  }
  /** The same of a function's value, by the instruction that is looked at. */
  private enterFn(g: number, self: number, from: Holder | undefined, args: Args, d: number | undefined): Holder | undefined {
    const f = this.vals[g]!;
    return f[0] === "fn" ? this.enter(this.n, f[1], f[2], self, from, args, d) : undefined;
  }
  /** The object `t` gets what the value has itself, but for these names. */
  private assign(t: number, u: number, but: readonly string[], from: Holder): void {
    const a = this.vals[u]!, any = this.elemsOf(t), key = `${u} into ${t} but ${but.join()}`, into = (k: string): Holder => (k === ANY_NAME || k === TAKEN ? any : this.fieldOf(t, k));
    if (a[0] === "outside" || a[0] === "shared") this.answer(u, any);
    if ((a[0] === "const" || a[0] === "prim") && a[1] === "str") this.put(any, this.val(["prim", "str"]));
    // (and what code from outside has put there under another name)
    if (a[0] === "nums") this.comes(any);
    if (!this.copied.has(key)) {
      this.copied.add(key);
      this.anywhereTo(u, any);
      this.follow(u, (k, h) => { if (k === OTHER) for (const to of this.othersOf(t, new Set([...this.without.get(u)!, ...but]))) this.flow(h, to); else if (!but.includes(k)) this.flow(h, into(k)); });
      if (a[0] === "typed") {
        const told = this.t.declared(a[1]), i = this.t.indexed(a[1]);
        const { hasAny, vals } = i === undefined ? { hasAny: true, vals: [] } : this.t.inhabitOf(i);
        for (const to of this.othersOf(t, new Set([...told, ...but]))) { if (hasAny) this.comes(to); for (const w of vals) this.put(to, this.val(w)); }
        for (const k of told) if (!but.includes(k)) this.reading(u, k, (w) => this.put(this.fieldOf(t, k), w), (h) => this.flow(h, this.fieldOf(t, k)), () => { });
      }
    }
    // (what has accessors of its own)
    if (!bag(a)) return;
    for (const [k, h] of this.all("getters", u)) if (!but.includes(k)) for (const g of this.look(h)) { const r = this.enterFn(g, u, from, [[]], undefined); if (r) this.flow(r, into(k)); }
    // (what has a setter gives undefined to whoever copies it, unless a getter came with that)
    for (const [k, h] of this.all("setters", u)) if (!but.includes(k) && this.any(h) && (k === ANY_NAME || k === NUMBERED ? this.isSparse(u) : this.isDeleted(u, k))) this.put(into(k), this.flat[0]!);
  }
  /** The constructor that makes an instance of the class runs on it. */
  private construct(c: number, v: number, n: number, args: Args, from?: Holder, at?: Holder, found?: number): void {
    const h = this.t.ctor(c);
    if (h) for (const e of this.look(this.evalsOf(h[0]))) this.enter(n, h[1], e, v, from, args, undefined, at, found);
  }
  /** `new` calls the function `g` with an object that it makes, which finds more in what stands under the function's
   *  `prototype`. What comes is that object, or another that the function returns. */
  private make(d: number, g: number, n: number, args: Args, at: Holder): void {
    const f = this.vals[g]! as ["fn", number, number], makes = this.t.makes(f[1]);
    if (makes === "bound") this.gap("`new` of a function that `bind` has made and that a type hides", g);
    else if (makes === "library" || makes === "unknown") this.gap(`new of ${this.name(g)}`, g);
    if (makes !== "objects") return;                        // (an arrow function, a method and a generator make nothing: the call throws)
    if (!this.relinks) throw LINKED;
    const v = this.val(["obj", this.site()]), to = this.to(d), prototype = this.fieldOf(g, "prototype");
    this.put(to, v);
    for (const b of this.look(prototype)) this.inherits(v, b, prototype);
    this.flow(this.enter(n, f[1], f[2], v, undefined, args, undefined, at, g), to, 5, this.turn((w) => (noThing(this.vals[w]!) ? -1 : w), "an object"));
  }
  /** What stands at the holder is made the prototype of the other. */
  private inherits(v: number, b: number, from: Holder): void {
    switch (this.t.relink(this.vals[v]!, this.vals[b]!)) {
      case "links": this.linked(v, b, from); break;
      case "nothing": break;
      case "unknown": this.gap(this.vals[b]![0] === "null" ? `leaving ${this.name(v)} without a prototype` : `making ${this.name(b)} the prototype of ${this.name(v)}`);
    }
  }
  /** The method `k` that `v` has is called with `self` for `this`: with `v`, but for `super.k()`. */
  private invoke(v: number, n: number | null, k: string, args: Args, d: number | undefined, from?: Holder, self = v): void {
    for (const b of [v, ...this.found(v)]) this.invokeOf(b, n, k, args, d, from, self);
    // (the library's own method asks the object for its tag)
    if (k === "toString" && this.tagged) for (const g of this.accessors("getters", self, TO_STRING_TAG)) { const f = this.vals[g]!; if (f[0] === "fn") { this.enter(n, f[1], f[2], self, from, [[]], undefined); for (const b of [v, ...this.found(v)]) this.asBoth(g, b, n, k, args, d, from, self); } }
  }
  /** What `super.k` is read in (`up`) for each `this` (`o`); the rest has no rule, whether or not there is a `this`. */
  private overHome(o: Holder, up: Holder, k: string, one: (v: number, b: number) => void): void {
    for (const b of this.look(up)) if (!upper(this.vals[b]!)) this.gap(`super.${k} of ${this.name(b)}`);
    this.cross(o, up, (v, b) => { if (upper(this.vals[b]!)) one(v, b); });
  }
  /** A getter that has run here for `self` may be what is called for it as well, and that is one call to the kernel: so it gets there what a call hands over, where all that stands there is called
   *  together. */
  private asBoth(g: number, v: number, n: number | null, k: string, args: Args, d: number | undefined, from: Holder | undefined, self: number): void {
    const f = this.vals[g]!;
    if (this.meets && f[0] === "fn" && [...this.held(v, k), ...this.inherited(v, k)].some((h) => this.many(h) > MANY && this.look(h).includes(g))) this.enter(n, f[1], f[2], self, from, args, d);
  }
  /** (`own`: only what it has itself there. What it has from the library is written out) */
  private invokeOf(v: number, n: number | null, k: string, args: Args, d: number | undefined, from: Holder | undefined, self: number, own = false): void {
    const a = this.vals[v]!;
    const each = (h: Holder): void => {
      const call = (g: number, self: number): void => {
        const b = this.vals[g]!;
        if (b[0] === "fn") this.enter(n, b[1], b[2], self, from, args, d, ...(this.fromOutside(h) ? [h, g] : [])); else if (this.t.callsLibrary(b)) this.handed(b, self, from, args, d);
      };
      if (this.many(h) <= MANY) for (const g of this.look(h)) call(g, self); else this.oneByOne(h, self, call, [args, d]);
    };
    for (const h of [...this.held(v, k), ...this.inherited(v, k)]) each(h);
    if (own) return;
    // (a getter runs, and what it gives is called)
    for (const g of this.accessorsOf("getters", v, k)) { const f = this.vals[g]!; if (f[0] === "fn") { each(this.enter(n, f[1], f[2], self, from, [[]], undefined)); this.asBoth(g, v, n, k, args, d, from, self); } }
    const m = a[0] === "inst" || a[0] === "proto" ? this.t.method(a[1], k) : undefined;
    if (m) for (const e of this.look(this.evalsOf(m[0]))) this.enter(n, m[1], e, self, from, args, d);
    const gives = (vs: number[]): void => { if (d !== undefined) for (const w of vs) this.put(this.to(d), w); };
    switch (this.t.invoke(a, k)) {
      case "throws": return;
      case "prim": { const { kinds, undef } = givenKinds(k); this.lent(args); gives([...(undef ? [this.flat[0]!] : []), ...kinds.map((w) => this.val(["prim", w]))]); return; }
      case "self": if (d !== undefined) this.put(this.to(d), self, from); return;
      case "nums": {
        this.lent(args);
        const r = this.val(["nums", this.site(undefined, true)]);
        this.flow(this.fieldOf(v, "buffer"), this.fieldOf(r, "buffer"));
        this.flow(this.fieldOf(v, "parent"), this.fieldOf(r, "parent"));
        for (const k of ["\ue001slice", "\ue001of"]) this.flow(this.fieldOf(v, k), this.fieldOf(r, k));
        for (const w of this.outside) { this.put(this.fieldOf(r, "buffer"), w); this.put(this.fieldOf(r, "parent"), w); }
        gives([r]);
        return;
      }
      case "plain": this.lent(args); if (d !== undefined) this.answer(v, this.to(d)); return;
      case "out": this.handed(["outside"], self, from, args, d); return;
      case "typedCall": {
        if (a[0] !== "typed") { this.gap(`calling .${k}() of ${this.name(v)}`, v); return; }
        this.handed(["outside"], self, from, args, d, this.t.methodRet(a[1], k), this.t.methodTo(a[1], k));
        return;
      }
      case "unknown": this.gap(`calling .${k}() of ${this.name(v)}`, v);
    }
  }
  private isMade(a: AVal, by: Extract<Test, ["made", string]>[1]): boolean {
    const theirs = (a[0] === "cls" || a[0] === "proto") && this.p.classes[a[1]]!.library === true, makes = a[0] === "fn" ? this.t.makes(a[1]) : undefined;
    switch (by) {
      case "library": return makes === "library" || (a[0] === "cls" && theirs);
      case "maker": return makes === "objects" || (a[0] === "cls" && !theirs);
      case "bound": return makes === "bound";
      case "theirs": return a[0] === "proto" && theirs;
      case "outside": return a[0] === "outside" || a[0] === "shared" || a[0] === "typed";
      default: return a[0] === { literal: "obj", function: "fn", numbers: "nums", prototype: "proto", shared: "shared", typed: "typed" }[by];
    }
  }
  /** May the test of the value come out so? (What is asked of two values, and of a number itself, `step` goes through.) */
  private passes(v: number, t: Test, truth: boolean, es: readonly number[] = []): boolean {
    const a = this.vals[v]!;
    switch (t[0]) {
      case "inst": case "same": case "there": case "value": return false;
      case "has": return this.t.mayHave(a, t[1], truth) || this.found(v).length > 0 || (!truth && (this.t.read(a, t[1]) === "born" ? this.isDeleted(v, t[1]) || this.isShrunk(v) : this.t.read(a, t[1]) === "typedRead" && this.isDeleted(v, t[1]))) || (truth && ([...this.kept(v, t[1]), ...this.inherited(v, t[1])].some((h) => this.any(h)) || this.accessible("getters", v, t[1]) || this.accessible("setters", v, t[1])));
      case "arr": return this.t.mayArr(a, truth);
      case "sparse": return !truth || (a[0] === "arr" && this.isSparse(v));
      case "typeof": return this.t.mayTypeof(a, t[1], truth);
      case "truthy": return mayTruthy(a, truth);
      case "made": return this.isMade(a, t[1]) === truth;
      case "unsaid": return this.t.unsaid(a, t[1]) === truth;
      case "born": return this.t.bornWith(a, t[1]) === truth;
      case "body": return (a[0] === "fn" && a[1] === t[1]) === truth;
      case "isa": return a[0] === "typed" ? this.t.mayBelow(a[1], t[1], truth) : !truth;
      case "tag": case "number": case "prop": {
        const is = (w: number): boolean => {
          const b = this.vals[w]!;
          if (t[0] === "tag") return es.some((e) => maySame(b, this.vals[e]!, truth));
          if (t[0] === "number") return mayNumber(b, t.slice(2) as unknown as Numeric, truth);
          const pt = t[2];
          switch (pt[0]) {
            case "truthy": return mayTruthy(b, truth);
            case "typeof": return this.t.mayTypeof(b, pt[1], truth);
            case "arr": return this.t.mayArr(b, truth);
            case "inst": return es.some((e) => {
              const c = this.vals[e]!;
              return this.t.mayInst(b, c, truth) || this.found(w).some((q) => this.t.mayFindInst(this.vals[q]!, c, truth)) || (isOutside(b) && this.look(this.gone).some((g) => alike(this.vals[g]!, c)));
            });
          }
        };
        // (what a getter gives this time is not what it gave when it was asked)
        let may = this.accessible("getters", v, t[1]);
        this.reading(v, t[1], (w) => { may ||= is(w); }, (h) => { may ||= this.look(h).some(is); }, (c, f) => { may ||= this.look(this.evalsOf(c)).some((e) => is(this.val(["fn", f, e]))); });
        return may;
      }
    }
  }

  /** What the test of a property lets through goes from the one to the other. Such a step begins anew again and again: what it has
   *  let through is there then, and the others it asks only where there is more to be found than there was. (`only`: the value
   *  to compare with, where a step of its own goes through a base for it.) */
  private askProperty(s: Holder, d: Holder, t: Test & { 0: "tag" | "number" | "prop" }, truth: boolean, only?: readonly number[]): void {
    const { of } = this.steps, i = this.now * STEP + DONE, been = this.askedBy.get(this.now), { anew } = this;
    if (been && anew) { of[i] = been.done; if (been.through) this.throughBases.set(2 * this.now, been.through); }
    const other = t[0] === "tag" ? t[2] : t[0] === "prop" && t[2][0] === "inst" ? t[2][1] : undefined, es = only ?? (other === undefined ? [] : this.look(this.to(other)));
    // (of the bases whose whole is there steps of their own ask, each with one value to compare with)
    const apart = only === undefined && es.length <= MANY && this.wholesOf(s).length > 0;
    if (apart) for (const e of other === undefined ? [[]] : es.map((e) => [e])) this.sift(s, d, asksWhat(t, e, truth), true, (s, d) => this.askProperty(s, d, t, truth, e));
    let vs = this.fresh(s, 0, apart), before = been?.refused ?? [];
    if (!vs.length && !before.length) return;
    // (0: with several values to compare with nothing is remembered)
    const ask = es.length > 1 ? 0 : this.asking(asksWhat(t, es, truth)), refused: Refusal[] = [];
    if (been && ask !== been.ask) { vs = this.allOf(s); before = []; }
    for (const r of before) { const still = !anew || this.stands(r) ? r : this.refuses(r.v, s, d, t, truth, es, ask); if (still) refused.push(still); }
    for (const v of vs) { const r = this.refuses(v, s, d, t, truth, es, ask); if (r) refused.push(r); }
    if (ask === 0) this.askedBy.delete(this.now); else this.askedBy.set(this.now, { ask, done: this.steps.of[i]!, refused, through: this.throughBases.get(2 * this.now) });
  }
  private stands(r: Refusal): boolean { return (!r.lacks || r.woken === this.woken) && r.on.reduce((n, h) => n + this.values.count(h) + this.wholes.count(h), 0) === r.many; }
  /** Asks it of one value, which goes on if it is let through. */
  private refuses(v: number, s: Holder, d: Holder, t: Test & { 0: "tag" | "number" | "prop" }, truth: boolean, es: readonly number[], ask: number): Refusal | undefined {
    if (this.t.read(this.vals[v]!, t[1]) === "unknown") { this.gap(`reading .${t[1]} of ${this.name(v)}`, v); return undefined; }
    if (this.holds(d, v)) return undefined;
    // (what has come out so once may always come out so: there is never less to be found)
    if (ask !== 0 && this.passed.has(ask, v)) { this.put(d, v, s); return undefined; }
    let of = this.refusals.get(ask);
    const known = of?.get(v);
    if (known && this.stands(known)) { for (const h of known.on) this.reads(h); for (const o of known.born) this.losing(o); if (known.lacks) this.lacks(); return known; }
    const r = this.refusal = { v, on: [], born: [], many: 0, lacks: false, woken: this.woken }, may = this.passes(v, t, truth, es);
    this.refusal = undefined;
    if (may) { if (ask !== 0) this.passed.add(ask, v); this.put(d, v, s); return undefined; }
    if (ask !== 0) { if (!of) this.refusals.set(ask, (of = new Map())); of.set(v, r); }
    return r;
  }

  private step(i: Instr): void {
    const { x, n } = this;
    switch (i[0]) {
      case "prim": this.put(this.to(i[1]), this.val(["prim", i[2]])); return;
      case "const": {
        const d = this.to(i[1]), v = this.val(["const", i[2], i[3]]);
        this.put(d, v);
        // (one that is there already among those like it is still asked for by itself, where the program writes it)
        if (!this.holds(d, v) && !this.holds(d, this.whole[v]!)) this.add(d, v, 0);
      } return;
      case "undef": this.put(this.to(i[1]), this.flat[0]!); return;
      case "null": this.put(this.to(i[1]), this.flat[1]!); return;
      case "op": {
        const d = this.to(i[1]), str = this.val(["prim", "str"]), joins = i[3] && i[2].length === 2;
        const counts = (a: number): boolean => this.look(this.to(a)).some((v) => { const w = this.vals[v]!; return !(isBig(w) || joins && (w[0] === "const" || w[0] === "prim") && w[1] === "str"); });
        // (a text and anything are a text, and a bigint and a number throw)
        if (i[2].every(counts)) this.put(d, this.val(["prim", "num"]));
        // (and a bigint comes of bigints alone)
        if (i[2].every((a) => this.look(this.to(a)).some((v) => mayBig(this.vals[v]!)))) this.put(d, this.val(["prim", "big"]));
        if (i[3]) for (const a of i[2]) this.flow(this.to(a), d, 3, this.turn((v) => (mayStr(this.vals[v]!) ? str : -1), "text"));
        return;
      }
      case "bitwise": {
        const d = this.to(i[1]), op = i[4];
        this.cross(this.to(i[2]), this.to(i[3]), (v, w) => {
          const a = this.vals[v]!, b = this.vals[w]!;
          this.combined(d, op, a, b);
          if (mayBig(a) && mayBig(b)) this.put(d, this.val(["prim", "big"]));
        });
        return;
      }
      case "update": {
        const o = this.to(i[2]), d = this.to(i[1]), k = i[3], op = i[5];
        // (a thing of which nobody knows that has no rule, whether or not there is anything to put together with it)
        const ruled = (v: number): boolean => { const a = this.vals[v]!, store = this.t.store(a, k); return (store === "field" || store === "typedStore" || store === "throws" || store === "out") && this.t.read(a, k) !== "unknown" && !this.accessible("getters", v, k) && !this.accessible("setters", v, k); };
        for (const v of this.look(o)) if (!ruled(v)) this.gap(`changing .${k} of ${this.name(v)}`, v);
        this.cross(o, this.to(i[4]), (v, w) => {
          if (!ruled(v)) return;
          const b = this.vals[w]!, st = this.t.store(this.vals[v]!, k), to = st === "field" || st === "typedStore" ? [d, this.fieldOf(v, k)] : [d];
          const come = (u: number): void => { const a = this.vals[u]!; for (const h of to) { this.combined(h, op, a, b); if (mayBig(a) && mayBig(b)) this.put(h, this.val(["prim", "big"])); } };
          const made = (u: number): number => (isBig(this.vals[u]!) || isBig(b) ? -1 : this.val(bitwise(op, this.vals[u]!, b))), big = (u: number): number => (mayBig(this.vals[u]!) && mayBig(b) ? this.val(["prim", "big"]) : -1);
          if (!this.reading(v, k, come, (h) => { for (const t of to) { this.lay(h, t, this.turn(made)); if (mayBig(b)) this.lay(h, t, this.turn(big)); } }, (c, f) => { for (const e of this.look(this.evalsOf(c))) come(this.val(["fn", f, e])); }))
            this.gap(`reading .${k} of ${this.name(v)}`, v);
        });
        return;
      }
      case "fn": {
        const f = this.val(["fn", i[2], x]);
        this.put(this.to(i[1]), f);
        // (one that makes objects has one for them to inherit from, and that has the function for its `constructor`, unless it gets another at once)
        if (this.t.makes(i[2]) === "objects" && !this.p.fns[i[2]]!.born?.includes("prototype")) { const proto = this.val(["obj", this.site()]); this.put(this.fieldOf(f, "prototype"), proto); this.put(this.fieldOf(proto, "constructor"), f); }
        return;
      }
      case "cls":
        this.add(this.evalsOf(i[2]), x, 0);
        this.put(this.to(i[1]), this.val(["cls", i[2]]));
        if (i[3] !== null) for (const v of this.fresh(this.to(i[3]))) { const a = this.vals[v]!; if (a[0] !== "cls" || a[1] !== this.p.classes[i[2]]!.parent) this.gap(`extending ${this.name(v)}`); }
        return;
      case "obj": this.put(this.to(i[1]), this.val(i[2] ? ["obj", this.site(), i[2]] : ["obj", this.site()])); return;
      case "arr": this.put(this.to(i[1]), this.val(i[3] ? ["arr", this.site(), i[2] ?? 0, i[3]] : i[2] ? ["arr", this.site(), i[2]] : ["arr", this.site()])); return;
      case "nums": this.put(this.to(i[1]), this.val(["nums", this.site(undefined, true)])); return;
      case "outside": this.theirOwn(this.to(i[1])); return;
      case "typed": this.inhabitInto(i[2], this.to(i[1])); return;
      case "lib":
        this.lent([i[2]]);
        // (which may give it back)
        for (const a of i[2]) this.flow(this.to(a), this.to(i[1]), 6, this.turn((v) => (this.vals[v]![0] === "shared" ? v : -1), "shared"));
        this.comes(this.to(i[1]));
        return;
      case "copy": {
        const s = this.to(i[2]), d = this.to(i[1]);
        if (this.meets && this.f === 0) this.behind(d, s);
        this.flow(s, d);
        return;
      }
      case "assume": {
        const s = this.to(i[2]), d = this.to(i[1]), t = i[3], truth = i[4];
        // (what the entry asks next of what is left does not change where that came from)
        if (this.meets && (t[0] === "made" || this.f === 0)) this.behind(d, s);
        if (t[0] === "inst" || t[0] === "same") {
          const other = this.to(t[1]), es = this.wholesOf(s).length > 0 ? this.look(other) : [], own = es.length <= MANY;
          if (t[0] === "inst") {
            const ask = (v: number, e: number, s: Holder, d: Holder): void => {
              const a = this.vals[v]!, b = this.vals[e]!;
              if (this.t.mayInst(a, b, truth) || this.found(v).some((q) => this.t.mayFindInst(this.vals[q]!, b, truth))) this.put(d, v, s);
              // (code from outside that has the class may have made something an instance of it)
              else if (isOutside(a)) this.connect(this.gone, d, this.turn((w) => { if (alike(this.vals[w]!, b)) this.put(d, v, s); return -1; }), this.here);
            };
            if (own) for (const e of es) this.sift(s, d, `inst ${e} ${truth}`, true, (s, d) => { for (const v of this.fresh(s)) ask(v, e, s, d); });
            this.cross(s, other, (v, e) => ask(v, e, s, d), own);
          }
          // (what equals a number, a text or a truth value is that)
          else {
            const ask = (v: number, e: number, s: Holder, d: Holder): void => {
              const a = this.vals[v]!, b = this.vals[e]!;
              if (!maySame(a, b, truth)) return;
              const left = truth ? a : unlike(a, b);
              if (truth && a[0] === "prim" && b[0] === "const" && a[1] === b[1] && a[1] !== "sym") this.put(d, e, other);
              else if (left === a) this.put(d, v, s); else this.put(d, this.val(left));
            };
            if (own) for (const e of es) this.sift(s, d, `same ${e} ${truth}`, false, (s, d) => { for (const v of this.fresh(s)) ask(v, e, s, d); });
            this.crossSame(s, other, (v, e) => ask(v, e, s, d), own);
          }
        }
        // (whatever it is, if there is something at the other place)
        else if (t[0] === "there") {
          const h = this.to(t[1]);
          if (this.any(h)) {
            const src = this.slotOrigin(h, s);
            if (src !== undefined) this.put(d, this.flat[0]!, src);
            this.flow(s, d);
          }
        }
        // (and of a number is known what it was asked)
        else if (t[0] === "value") {
          const test = t.slice(1) as unknown as Numeric, answer: Answer = [truth, ...test], was = this.tested.get(s), of = withAnswer(was && this.onlyTested.has(i[2]) ? was : ["prim", "num"], answer);
          this.tested.set(d, of);
          this.lay(s, d, this.turn((v) => {
            const a = this.vals[v]!;
            if (!mayNumber(a, test, truth)) return -1;
            // (nor of one that is known is more said, where there are many)
            return this.val(a[0] === "const" && a[1] === "num" && maySpell("num", a[2]) && this.holders.of[d * HOLDER + LITERALS]! >= FEW ? this.roughly(a, this.tested.get(d)!) : withAnswer(a, answer));
          }));
        } else if (t[0] === "tag" || t[0] === "number" || t[0] === "prop") {
          this.askProperty(s, d, t, truth);
        } else if (t[0] === "has") {
          const ask = (s: Holder, d: Holder, own: boolean): void => { for (const v of this.fresh(s, 0, own)) if (!this.holds(d, v) && this.passes(v, t, truth)) this.put(d, v, s); };
          this.sift(s, d, `has ${t[1]} ${truth}`, true, (s, d) => ask(s, d, false));
          ask(s, d, true);
        } else if (t[0] === "truthy") this.lay(s, d, this.plainTurn((v) => (this.passes(v, t, truth) ? this.val(settled(this.vals[v]!, truth)) : -1), `truthy ${truth}`, false));
        else this.lay(s, d, ASKS_IT_ALONE.has(t[0]) ? this.plainTurn((v) => (this.passes(v, t, truth) ? v : -1), `${JSON.stringify(t)} ${truth}`) : this.turn((v) => (this.passes(v, t, truth) ? v : -1), this.here));
        return;
      }
      case "get": { const o = this.to(i[2]); for (const v of this.fresh(o)) this.byItself(() => this.readInto(i[1], v, i[3], o)); return; }
      case "set": { const o = this.to(i[1]); for (const v of this.fresh(o)) this.byItself(() => this.storeInto(v, i[2], i[3], o)); return; }
      case "own": for (const v of this.fresh(this.to(i[2]))) this.byItself(() => {
        for (const h of this.kept(v, i[3])) this.flow(h, this.to(i[1]));
        const a = this.vals[v]!, m = a[0] === "proto" ? this.t.method(a[1], i[3]) : undefined;
        if (m) this.bound(m[0], m[1], this.to(i[1]));
        if (a[0] === "shared") this.answer(v, this.to(i[1]));
      }); return;
      // (what a prototype has lost is looked for in the one above it, as if the program had made that one its prototype anew)
      case "delete": for (const v of this.fresh(this.to(i[1]))) {
        this.markDeleted(v, i[2], true);
        const now = this.t.loss(this.vals[v]!, i[2]);
        if (now === "unknown") this.gap(`deleting a property of ${this.name(v)}`, v);
        else if (now !== "nothing") {
          if (!this.relinks) throw LINKED;
          this.linked(v, this.val(now));
        }
      } return;
      case "shrink": for (const v of this.fresh(this.to(i[1]))) this.markShrunk(v); return;
      case "protoOf": for (const v of this.fresh(this.to(i[2]))) {
        const a = this.vals[v]!, d = this.to(i[1]), shared = this.val(["shared"]), parent = a[0] === "inst" || a[0] === "proto" || a[0] === "cls" ? this.p.classes[a[1]]!.parent : null;
        switch (a[0]) {
          case "undef": case "null": break;
          // (what these inherit from is another object than the class's prototype)
          case "inst": this.put(d, this.val(["proto", a[1]])); if (this.p.classes[a[1]]!.hidden) this.put(d, shared); break;
          case "proto": case "cls": this.put(d, parent === null ? shared : this.val([a[0], parent])); break;
          // (one may have been made with no prototype, and one from outside may have a property of the name itself)
          case "obj": this.put(d, shared); this.put(d, this.flat[1]!); break;
          case "outside": case "typed": this.comes(d); this.put(d, shared); break;
          case "shared": this.answer(v, d); break;
          default: this.put(d, shared);
        }
        if (this.relinks) this.flow(this.linksOf(v), d);
      } return;
      case "relink": { const s = this.to(i[2]); this.cross(this.to(i[1]), s, (v, b) => this.inherits(v, b, s)); return; }
      case "home": this.put(this.to(i[1]), this.val(["proto", i[2]])); return;
      case "target": {
        // (a function's own `this`: whether `new` has called it is not told apart)
        const { f, around } = this.ctxs[this.owner(x, this.p.home[i[2]]!)]!;
        if (this.t.makes(f) === "objects") this.put(this.to(i[1]), this.val(["fn", f, around]));
        for (const v of this.fresh(this.to(i[2]))) { const a = this.vals[v]!; if (a[0] === "inst") this.put(this.to(i[1]), this.val(["cls", a[1]])); }
        return;
      }
      // (of every name, which it looks at again when the object gets another)
      case "accessor": for (const v of this.fresh(this.to(i[2]))) this.byItself(() => {
        const of = i[4] ? "getters" : "setters";
        for (const b of i[5] ? [v, ...this.found(v)] : [v]) for (const c of i[5] ? [b, ...this.above(b), ...this.protos(b)] : [b])
          for (const h of i[3] === null ? this.all(of, c).map(([, h]) => h) : this.under(i[3]).flatMap((k) => this.ownOf(of, c, k))) this.flow(h, this.to(i[1]));
        const a = this.vals[v]!;
        if (a[0] === "proto") for (const k of i[3] === null ? this.t.members(a[1]) : [i[3]]) {
          const m = i[4] ? this.t.getter(a[1], k) : this.t.setter(a[1], k);
          if (m) this.bound(m[0], m[1], this.to(i[1]));
        }
        if (a[0] === "shared") this.put(this.to(i[1]), v);
      }); return;
      case "define": for (const v of this.fresh(this.to(i[1]))) {
        const a = this.vals[v]!;
        if (isOutside(a)) { this.goes(this.to(i[3])); if (a[0] === "typed") this.flow(this.to(i[3]), this.fieldOf(v, i[2])); }
        else if (this.t.defines(a, i[2])) {
          if (a[0] === "arr" && namesElement(i[2]) && !isIndexBelow(i[2], a[2] ?? 0)) this.markDeleted(v, null);
          this.flow(this.to(i[3]), this.keptAt(v, i[2]));
        } else this.gap(`giving ${this.name(v)} a property .${i[2]}`, v);
      } return;
      case "preset": for (const v of this.fresh(this.to(i[1]))) {
        if (bag(this.vals[v]!)) this.flow(this.to(i[3]), this.fieldOf(v, i[2])); else this.gap(`the library's ${i[2]} of ${this.name(v)}`, v);
      } return;
      case "getter": case "setter": for (const v of this.fresh(this.to(i[1]))) {
        if (isOutside(this.vals[v]!)) { this.goes(this.to(i[3])); continue; }
        if (i[0] === "setter" && !i[4]) this.markDeleted(v, i[2]);
        if (!this.t.accessors(this.vals[v]!, i[2])) { this.gap(`giving ${this.name(v)} an accessor .${i[2]}`, v); continue; }
        this.flow(this.to(i[3]), this.toOwn(i[0] === "getter" ? "getters" : "setters", v, i[2]), 4, this.turn((f) => (this.vals[f]![0] === "fn" ? f : -1), "function"));
      } return;
      case "getSuper": { const o = this.to(i[2]); this.overHome(o, this.to(i[3]), i[4], (v, b) => this.readInto(i[1], b, i[4], o, v)); return; }
      case "index": this.crossNames(this.to(i[2]), this.to(i[3]), (v, x) => {
        const o = this.vals[v]!, a = this.vals[x]!, d = this.to(i[1]);
        switch (this.t.index(o, a)) {
          case "elem": {
            let needUndef: boolean;
            if (i[4]) {
              const hit = arrHit(o, a);
              needUndef = !((a[0] === "const" || a[0] === "prim") && a[1] === "num") || (hit === undefined ? this.isSparse(v) : this.isDeleted(v, hit) || this.isShrunk(v) && this.isSparse(v));
            } else {
              const hit = arrHit(o, a);
              needUndef = hit === undefined || this.isDeleted(v, hit) || this.isShrunk(v);
            }
            if (needUndef) this.put(d, this.flat[0]!);
            for (const h of a[0] === "const" ? this.at(v, a[2]) : [this.numbered(v)]) this.flow(h, d);
            break;
          }
          case "key": {
            const ks = keysOf(a);
            if (ks) for (const k of ks) this.readInto(i[1], v, k, this.to(i[2])); else this.readAny(i[1], v, a[0] === "prim" ? a[1] : "str", this.to(i[2]));
            break;
          }
          case "number": this.put(d, this.flat[0]!); this.put(d, this.flat[2]!); break;
          case "char": if (!i[4]) this.put(d, this.flat[0]!); this.put(d, this.val(["prim", "str"])); break;
          case "flat": this.comes(d); break;
          case "plain": this.answer(v, d); break;
          case "throws": break;
        }
      }); return;
      case "setIndex": this.crossNames(this.to(i[1]), this.to(i[2]), (v, x) => {
        const a = this.vals[x]!;
        switch (this.t.index(this.vals[v]!, a)) {
          // (what has been there from the beginning on is replaced, and leaves no hole before it, unless the array has been made shorter)
          case "elem": if ((!i[4] || !((a[0] === "const" || a[0] === "prim") && a[1] === "num")) && (arrHit(this.vals[v]!, a) === undefined || this.isShrunk(v))) this.markDeleted(v, this.isShrunk(v) ? null : HOLES); this.flow(this.to(i[3]), a[0] === "const" ? this.keptAt(v, a[2]) : this.elemsOf(v)); break;
          case "key": {
            const ks = keysOf(a);
            if (ks) for (const k of ks) {
              if (this.vals[v]![0] === "arr" && (namesElement(k) || k === "length")) this.markDeleted(v, null);
              this.storeInto(v, k, i[3], this.to(i[1]));
            } else this.storeAny(v, a[0] === "prim" ? a[1] : "str", i[3], this.to(i[1]), i[5] ?? []);
            break;
          }
          case "char": case "throws": break;
          case "number": this.coerce(this.to(i[3])); break;
          case "flat": this.needsFlat(this.to(i[3]), v); break;
          case "plain": if (this.vals[v]![0] === "outside") this.goes(this.to(i[3])); break;
        }
      }); return;
      // (what something from outside is given has gone out whatever the name is)
      case "defineIndex":
        for (const v of this.look(this.to(i[1]))) if (isOutside(this.vals[v]!)) this.goes(this.to(i[3]));
        this.crossNames(this.to(i[1]), this.to(i[2]), (v, x) => {
          const o = this.vals[v]!, a = this.vals[x]!, ks = keysOf(a), s = this.to(i[3]);
          if (o[0] === "arr") this.markDeleted(v, null);
          if (o[0] === "typed") {
            if (ks) for (const k of ks) this.flow(s, this.fieldOf(v, k));
            else this.flow(s, this.anyOf(v));
            return;
          }
          if (o[0] === "outside") return;
          const number = a[0] === "prim" && (a[1] === "num" || a[1] === "big" || a[1] === "sym");
          const sizes = (k: string): boolean => o[0] === "arr" && k === "length";
          if (ks ? !ks.every((k) => sizes(k) || this.t.defines(o, k)) : !this.t.definesAny(o) && o[0] !== "arr") this.gap(`giving ${this.name(v)} a property by a computed name`, v);
          else if (ks) for (const k of ks) { if (sizes(k)) this.coerce(s); else this.flow(s, this.keptAt(v, k)); }
          else if (o[0] === "arr" && !number) this.takesAny(v, s);
          else this.flow(s, o[0] === "arr" ? this.elemsOf(v) : a[0] === "prim" && a[1] !== "str" ? this.fieldOf(v, NUMBERED) : this.anyOf(v));
        }); return;
      case "accessorIndex":
        for (const v of this.look(this.to(i[1]))) if (isOutside(this.vals[v]!)) this.goes(this.to(i[3]));
        if (!i[4]) for (const v of this.look(this.to(i[1]))) this.markDeleted(v, null);
        this.crossNames(this.to(i[1]), this.to(i[2]), (v, x) => {
        const o = this.vals[v]!, a = this.vals[x]!, ks = keysOf(a), f = this.to(i[3]);
        if (isOutside(o)) return;
        if (ks ? !ks.every((k) => this.t.accessors(o, k)) : !this.t.accessorsAny(o)) this.gap(`giving ${this.name(v)} an accessor by a computed name`, v);
        else for (const k of ks ?? [a[0] === "prim" && a[1] !== "str" ? NUMBERED : ANY_NAME]) this.flow(f, this.toOwn(i[4] ? "getters" : "setters", v, k), 4, this.turn((g) => (this.vals[g]![0] === "fn" ? g : -1), "function"));
      }); return;
      case "elem": for (const v of this.fresh(this.to(i[2]))) this.byItself(() => {
        const d = this.to(i[1]), a = this.vals[v]!;
        switch (this.t.iterate(a)) {
          case "elems": if (this.isSparse(v)) this.put(d, this.flat[0]!); this.flow(this.numbered(v), d); break;
          case "chars": this.put(d, this.val(["prim", "str"])); break;
          case "numbers": this.put(d, this.flat[2]!); break;
          case "plain": case "library": this.answer(v, d); break;
          case "typedIter": {
            const ts = a[0] === "typed" ? this.t.iterElem(a[1]) : undefined;
            if (ts !== undefined) for (const pt of ts) this.inhabitInto(pt, d); else this.comes(d);
            this.flow(this.numbered(v), d);
            break;
          }
          case "throws": break;
        }
      }); return;
      case "putElem": for (const v of this.fresh(this.to(i[1]))) switch (this.t.iterate(this.vals[v]!)) {
        case "elems": this.flow(this.to(i[2]), this.elemsOf(v)); break;
        case "chars": case "throws": break;
        case "plain": this.goes(this.to(i[2])); break;
        case "typedIter": this.goes(this.to(i[2]), this.stored); this.flow(this.to(i[2]), this.fieldOf(v, NUMBERED)); break;
        case "numbers": case "library": this.gap(`adding an element to ${this.name(v)}`, v);
      } return;
      case "putNamed": for (const v of this.fresh(this.to(i[1]))) if (this.vals[v]![0] === "arr") this.flow(this.to(i[2]), this.fieldOf(v, ANY_NAME)); return;
      case "spread": {
        for (const t of this.look(this.to(i[1]))) if (this.vals[t]![0] !== "arr") this.gap(`putting elements into ${this.name(t)}`, t);
        this.cross(this.to(i[1]), this.to(i[2]), (t, u) => {
          if (this.vals[t]![0] !== "arr") return;
          const any = this.elemsOf(t), ua = this.vals[u]!;
          switch (this.t.iterate(ua)) {
            case "elems": if (this.isSparse(u)) this.moveHoles(u, any, i[3]); this.move(u, t, i[3], i[4]); break;
            case "chars": this.put(any, this.val(["prim", "str"])); break;
            case "numbers": this.put(any, this.flat[2]!); break;
            case "plain": case "library": this.answer(u, any); break;
            case "typedIter": {
              const ts = ua[0] === "typed" ? this.t.iterElem(ua[1]) : undefined;
              if (ts !== undefined) for (const pt of ts) this.inhabitInto(pt, any); else this.comes(any);
              this.flow(this.numbered(u), any);
              break;
            }
            case "throws": break;
          }
        });
        return;
      }
      case "assign": {
        for (const t of this.look(this.to(i[1]))) if (this.vals[t]![0] !== "obj") this.gap(`giving ${this.name(t)} what another thing has`, t);
        this.cross(this.to(i[1]), this.to(i[2]), (t, u) => { if (this.vals[t]![0] === "obj") this.assign(t, u, i[3], this.to(i[2])); });
        return;
      }
      case "values": for (const v of this.fresh(this.to(i[2]))) this.byItself(() => {
        this.flow(this.every(v), this.to(i[1]));
        const a = this.vals[v]!;
        if (a[0] === "proto") for (const k of this.t.members(a[1])) { const m = this.t.method(a[1], k); if (m) this.bound(m[0], m[1], this.to(i[1])); }
        if (a[0] === "shared") this.answer(v, this.to(i[1]));
      }); return;
      case "coerce": this.coerce(this.to(i[1])); return;
      case "call": {
        const f = this.to(i[2]), self = this.to(i[3]);
        this.crossCalls(f, self, (g, v) => {
          const a = this.vals[g]!;
          if (a[0] === "fn") this.enter(n, a[1], a[2], v, self, [i[4], i[5]], i[1], f, g); else if (this.t.callsLibrary(a)) this.handed(a, v, self, [i[4], i[5]], i[1]);
        });
        return;
      }
      case "callm": { const o = this.to(i[2]); for (const v of this.fresh(o)) this.byItself(() => this.invoke(v, n, i[3], [i[4], i[5]], i[1], o)); return; }
      case "callSuper": { const o = this.to(i[2]); this.overHome(o, this.to(i[3]), i[4], (v, b) => this.invoke(b, n, i[4], [i[5], i[6]], i[1], o, v)); return; }
      case "new": for (const g of this.fresh(this.to(i[2]))) {
        const a = this.vals[g]!, at = this.to(i[2]);
        if (isOutside(a)) this.handed(["outside"], this.flat[0]!, undefined, [i[3], i[4]], i[1]);
        else if (a[0] === "shared") this.gap(`new of ${this.name(g)}`, g);
        else if (a[0] === "fn") this.make(i[1], g, n, [i[3], i[4]], at);
        else if (a[0] === "cls") {
          const v = this.val(["inst", a[1], this.site(a[1])]);
          this.put(this.to(i[1]), v);
          for (const q of this.t.chain(a[1])) { const h = this.p.classes[q]!.init; if (h !== null) for (const e of this.look(this.evalsOf(q))) this.enter(n, h, e, v, undefined, [[]], undefined, at, g); }
          this.construct(a[1], v, n, [i[3], i[4]], undefined, at, g);
        }
      } return;
      case "super": { const o = this.to(i[1]); for (const v of this.fresh(o)) this.construct(i[2], v, n, [i[3], i[4]], o); return; }
      case "throw": this.flow(this.to(i[1]), this.thrown); return;
      case "catch": this.flow(this.thrown, this.to(i[1])); for (const v of this.outside) this.put(this.to(i[1]), v); return;
      case "norule": this.gap(i[1]); return;
    }
  }
}
