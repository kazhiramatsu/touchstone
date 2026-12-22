// Finds a certificate: what can stand at every place, kept in every property and array, thrown and called.
//
// Not trusted. What comes to one place goes on to all that is filled from there, each value once; and an instruction that
// looks at values is taken up again when there are more of them, for those alone. That goes on until nothing grows any
// more. Where each value came from is remembered for the report. The kernel checks the result, whatever happened here.
//
// How far calls are told apart is decided here too (`context`, `site`). It is a matter of precision and of time, never of
// truth.
import { getHeapStatistics, setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { NUMBERED, target, type Answer, type Args, type AVal, type Cert, type Fn, type Instr, type Numeric, type PKind, type Program, type Test } from "./ir.ts";
import { Tables, answers, bag, bitwise, covers, either, functionMembers, givenKinds, isIndex, keysOf, ownSymbols, symbolNames, mayArr, mayBig, mayEq, mayNumber, maySpell, mayStr, mayTypeof, namesElement, objectMembers, plain, withAnswer } from "./tables.ts";

/** How a value came to where it is kept: by which instruction, and from where. */
export interface Origin { f: number; n: number; from: Holder | undefined }
/** What is kept in one place, property or array: values by their numbers, as they came, each with how it came. `all`: all
 *  that a thing has, put together for whoever asks for any of it. */
export interface Holder {
  is: { place: number } | { field: number; key: string } | { elem: number } | { all: number } | undefined;
  id: number;
  values: number[];
  origins: Origin[];
  /** How many numbers and texts are told by themselves. `likes`: those of which only what a test has said is known. */
  literals: number;
  likes: number[] | undefined;
  /** What every number here has answered, where only a test lets any in. */
  tested: AVal | undefined;
  /** Where all that comes here goes on to, and how many of the values have gone there. */
  edges: Edge[];
  sent: number;
  waits: boolean;
  /** Who takes each value once, and who has looked at them together, and looks again when there are more. */
  takers: Step[];
  readers: Step[];
}
/** How a value first came to where it stands, behind it on its way. */
export const cameBy = (h: Holder, value: number): Origin | undefined => h.origins[h.values.indexOf(value)];
/** The way from one place to another, laid by an instruction. With `turn` another value arrives, `made` there, or none (-1). */
interface Edge extends Origin { to: Holder; by: Step; turn: ((v: number) => number) | undefined; made: Origin | undefined }
/** An instruction in one of its contexts; or what happens when `value`, at the instruction, becomes a primitive. `done`: how
 *  many of the values that it takes one by one it has been through, at each of up to two places; with `again` it begins
 *  anew, since something else that it has looked at has grown. */
interface Step { id: number; x: number; f: number; n: number; value: number | undefined; waits: boolean; again: boolean; done: [number, number] }

/** An instruction for which there is no rule, and why; `at`: where the program calls for it, when it is the library's. */
export interface Gap { f: number; n: number; why: string; at: { f: number; n: number } }
/** A value with its number, and how it first came to where it stands. */
export interface Held { value: AVal; id: number; origin: Origin }

export interface Proof {
  cert: Cert;
  /** Is it all that there is? Not where there was no room for that. */
  finished: boolean;
  /** How many values it has put somewhere. */
  size: number;
  gaps: Gap[];
  /** The values at a place in all runs of its function, context by context. */
  at(place: number): Held[];
  /** Is the function ever called? */
  runs(f: number): boolean;
  /** Where a thing with this name is made. */
  madeAt(name: number): { f: number; n: number };
}

/** `told`: which of its function's calls it is for, roughly. `by`: the context that entered it first, and where (outside of
 *  the library). `self`: the object that its method was called on. */
interface Context { f: number; around: number; depth: number; told: string; by: number; at: { f: number; n: number }; call: string; self: number | undefined; places: Map<number, Holder> }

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
const WAYS: Way[] = [{ calls: 1000, depth: 3, sites: 48, literals: 1000, typed: false, room: 3_000_000 }, { calls: 20_000, depth: 8, sites: 1000, literals: 32, typed: true, room: 40_000_000 },
  { calls: 0, depth: 2, sites: 0, literals: 32, typed: false, room: 40_000_000 }];
const CALLS = 4;
/** Of so many numbers that a test lets through each is told by itself. */
const FEW = 8;
/** What the library makes is told apart so much further: the iterator of a `Map`, what its `next()` gives, and the pair in that
 *  are made in methods of methods. So is which `Map`
 *  it is, since one for all would mix everything that is ever kept in any: up to so many, and then one for each expression
 *  that makes them. */
const DEEPER = 3, COLLECTIONS = 2000;
/** The methods of the library's that are told apart by the instruction that calls them besides the object. */
const SITED = new Set(["Promise.then", "Promise.catch", "Promise.finally"]);
/** The first indices of an array are told apart, as of a pair. Further on it has elements. */
const INDICES = 8;

/** The functions whose types leave open what they are given and what they give (a type parameter, `any`), each with what
 *  tells it apart: its calls, or the object for a method of a class with type parameters; and those classes. (Whoever says so
 *  may be wrong: what is proved is proved all the same.) */
export interface Apart { fns: ReadonlyMap<number, "calls" | "object">; classes: ReadonlySet<number> }
/** `library`: the functions that belong to the library's classes. `limit`: how many values may be kept. (The tests ask for
 *  certificates that are not finished, and for little room.) */
export interface Wanted { library?: ReadonlySet<number>; apart?: Apart; limit?: number; room?: number }
export function prove(p: Program, { library = new Set(), apart = { fns: new Map(), classes: new Set() }, limit = Infinity, room = Infinity }: Wanted = {}): Proof {
  for (const way of WAYS) { const found = search(p, library, apart, way, limit, way.calls > 0 ? Math.min(way.room, room) : way.room); if (found) return found; }
  // (nothing is left but to say so)
  return { ...search(p, library, apart, WAYS.at(-1)!, 0, Infinity)!, finished: false };
}
/** (What is too much is let go of before the search begins again.) */
function search(p: Program, library: ReadonlySet<number>, apart: Apart, way: Way, limit: number, room: number): Proof | undefined {
  const s = new Prover(p, library, apart, way, Math.min(limit, room));
  try { s.run(); } catch (e) { if (e === NO_ROOM) return undefined; throw e; }
  return s.size < room ? s.proof() : undefined;
}

const NO_ROOM = new Error("no memory for more");
let collect: (() => void) | undefined;
/** Is most of the memory in use that Node gives the process? (Without any left it would end with no answer at all. What nobody
 *  needs any more is let go of first: Node itself does that later.) */
function cramped(): boolean {
  // (what is new there has a part of the limit for itself)
  const full = (part: number): boolean => { const { used_heap_size: used, heap_size_limit: most } = getHeapStatistics(); return used > part * (most - 0x1000_0000); };
  if (!full(0.8)) return false;
  if (!collect) { setFlagsFromString("--expose-gc"); collect = runInNewContext("gc") as () => void; }
  collect();
  return full(0.7);
}

/** Pairs of numbers, close together in memory: a large program has tens of millions. */
class Pairs {
  private slots = new Int32Array(1 << 12);          // (two numbers each; the second is kept one higher, so 0 is a free slot)
  private size = 0;
  private find(a: number, b: number): number {
    const { slots } = this, mask = slots.length / 2 - 1;
    let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    for (let i = (h ^ (h >>> 13)) & mask; ; i = (i + 1) & mask) if (slots[2 * i + 1] === 0 || (slots[2 * i + 1] === b + 1 && slots[2 * i] === a)) return i;
  }
  has(a: number, b: number): boolean { return this.slots[2 * this.find(a, b) + 1] !== 0; }
  /** Puts it there. False where it was there before. */
  add(a: number, b: number): boolean {
    const i = this.find(a, b);
    if (this.slots[2 * i + 1] !== 0) return false;
    this.slots[2 * i] = a;
    this.slots[2 * i + 1] = b + 1;
    if (++this.size * 10 > this.slots.length * 3) this.grow();
    return true;
  }
  private grow(): void {
    const old = this.slots;
    this.slots = new Int32Array(old.length * 2);
    for (let j = 0; j < old.length; j += 2) if (old[j + 1] !== 0) { const i = this.find(old[j]!, old[j + 1]! - 1); this.slots[2 * i] = old[j]!; this.slots[2 * i + 1] = old[j + 1]!; }
  }
}
/** A list that nobody has put anything into. */
const NONE: never[] = [];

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
  /** The places into which one test alone puts anything. */
  private readonly onlyTested: ReadonlySet<number>;
  private readonly limit: number;
  private work = 0;
  private readonly vals: AVal[] = [];
  /** Of each value what it is without a literal's text. */
  private readonly whole: number[] = [];
  private readonly ids = new Map<string, number>();
  private readonly ctxs: Context[] = [];
  private readonly ctxOf = new Map<string, number>();
  /** How many contexts each function has of those that are told apart in full, and of the rough ones. */
  private readonly full: number[];
  private readonly rough: number[];
  private readonly enters = new Map<string, Cert["enter"][number]>();
  private readonly sites = new Map<string, number>();
  private readonly made: { f: number; n: number; depth: number }[] = [];
  private readonly siteOf = new Map<string, number>();
  private readonly instances = new Map<number, Set<number>>();
  private readonly evals = new Map<number, Holder>();
  private readonly field = new Map<number, Map<string, Holder>>();
  private readonly elems = new Map<number, Holder>();
  /** The accessors that an object or a class has itself. */
  private readonly getters = new Map<number, Map<string, Holder>>();
  private readonly setters = new Map<number, Map<string, Holder>>();
  /** All that each thing has itself, under whatever name; what it has under those of elements; and all that reading any gives
   *  but for what its getters do. */
  private readonly alls = new Map<number, Holder>();
  private readonly numbers = new Map<number, Holder>();
  private readonly anys = new Map<number, Holder>();
  /** Where goes what an instance or a class is given under names that nobody knows, if it ever is. */
  private readonly later = new Map<number, { by: Step; to: Holder }[]>();
  /** What is done when a thing has something under another name; and who has looked at the names of its accessors. */
  private readonly followers = new Map<number, { by: Step; f: (k: string, h: Holder) => void }[]>();
  private readonly watchers = new Map<number, Set<Step>>();
  /** Those that have asked an instance without one for an accessor of its own: they look again when an instance gets one. */
  /** The steps for which an instance or a prototype has no accessor of its own yet, or a prototype above has not been given
   *  anything: the first that one gets wakes them. (Few have any: a holder for each name that is read of each instance would be
   *  much of the memory.) */
  private readonly lacking = new Set<Step>();
  /** The prototypes of a class's chain, by the class. */
  private readonly chainProtos = new Map<number, number[]>();
  /** What has been copied from which thing to which. */
  private readonly copied = new Set<string>();
  private readonly thrown: Holder;
  private readonly coerced: Holder;
  private readonly gaps = new Map<string, Gap>();
  private readonly flat: number[];
  private readonly outside: number[];
  /** Which value stands in which holder, which holder goes on to which other (by the turn too), and who has looked at it. */
  private readonly there = new Pairs();
  private readonly laid = new Pairs();
  private readonly looked = new Pairs();
  private holders = 0;
  private steps = 0;
  size = 0;
  private grown: Holder[] = [];
  private waiting: Step[] = [];
  private now: Step = this.newStep(0, 0, 0, undefined);
  /** How what the step puts somewhere has come there (one object for all that comes from one holder). */
  private origin: Origin | undefined;

  constructor(p: Program, library: ReadonlySet<number>, apart: Apart, way: Way, limit: number) {
    this.p = p;
    this.library = library;
    this.apart = apart;
    this.builds = new Set(p.classes.flatMap((c) => [c.ctor, c.init]).filter((f) => f !== null));
    const written = new Map<number, number>(), tests = new Set<number>();
    for (const { code } of p.fns) for (const i of code) { const q = target(i); if (q !== undefined) written.set(q, (written.get(q) ?? 0) + 1); if (i[0] === "assume" && i[3][0] === "value") tests.add(i[1]); }
    this.onlyTested = new Set([...tests].filter((q) => written.get(q) === 1));
    // (without what is only there because a type asks for it, or how far calls are told apart would depend on the types)
    const size = (f: Fn): number => f.code.reduce((n, i) => (i[0] === "copy" || i[0] === "own" || i[0] === "undef" ? n : n + 1), 1);
    this.calls = p.fns.map((f, i) => (way.calls > 0 && (!way.typed || apart.fns.has(i)) ? Math.max(CALLS, Math.floor(way.calls / size(f))) : 0));
    this.way = way;
    this.limit = limit;
    this.t = new Tables(p);
    this.full = p.fns.map(() => 0);
    this.rough = p.fns.map(() => 0);
    this.thrown = this.holder(undefined);
    this.coerced = this.holder(undefined);
    // (in the order in which the kernel names them: it is quick where two sets have one order)
    this.outside = [this.val(["outside"]), this.val(["undef"]), ...(["num", "str", "bool", "other"] as PKind[]).map((k) => this.val(["prim", k]))];
    this.flat = this.outside.slice(1);
  }

  run(): void {
    this.begin(0, 0, 0, "", undefined);
    while (this.waiting.length > 0 && this.size < this.limit) {
      const steps = this.waiting;
      this.waiting = [];
      for (const s of steps) {
        s.waits = false;
        if (s.again) { s.again = false; s.done = [0, 0]; }
        this.now = s;
        this.origin = undefined;
        if (s.value === undefined) this.step(this.p.fns[s.f]!.code[s.n]!); else this.primitive(s.value);
      }
      // (first everything goes as far as it does by itself)
      while (this.grown.length > 0) { const hs = this.grown; this.grown = []; for (const h of hs) this.send(h); }
    }
  }
  proof(): Proof {
    const sets: number[][] = [], known = new Map<string, number>(), full = (h: Holder): boolean => h.values.length > 0;
    const set = (h: Holder): number => {
      const values = [...h.values].sort((a, b) => a - b), key = values.join();
      let i = known.get(key);
      if (i === undefined) { known.set(key, (i = sets.length)); sets.push(values); }
      return i;
    };
    const named = (of: Map<number, Map<string, Holder>>): [number, string, number][] => [...of].flatMap(([v, m]) => [...m].filter(([, h]) => full(h)).map(([k, h]): [number, string, number] => [v, k, set(h)]));
    const cert: Cert = {
      vals: this.vals,
      sets,
      ctxs: this.ctxs.map((c) => [c.f, c.around]),
      enter: [...this.enters.values()],
      site: [...this.siteOf].map(([k, s]) => { const [x, n] = k.split(" "); return [Number(x), Number(n), s]; }),
      place: this.ctxs.flatMap((c, x) => [...c.places].filter(([, h]) => full(h)).map(([q, h]): [number, number, number] => [x, q, set(h)])),
      field: named(this.field),
      elems: [...this.elems].filter(([, h]) => full(h)).map(([v, h]): [number, number] => [v, set(h)]),
      getters: named(this.getters),
      setters: named(this.setters),
      thrown: set(this.thrown),
      coerced: set(this.coerced),
      evals: [...this.evals].map(([c, h]) => [c, h.values]),
    };
    const called = new Map<number, Context[]>(), main = this.ctxs[0]!;
    for (const c of this.ctxs) { const same = called.get(c.f); if (same) same.push(c); else called.set(c.f, [c]); }
    // (a place whose function is not around the code that uses it is the module's, to the kernel)
    const at = (q: number): Held[] => [...new Set([...called.get(this.p.home[q]!) ?? [], main])].flatMap((c) => { const h = c.places.get(q); return h ? h.values.map((id, i) => ({ value: this.vals[id]!, id, origin: h.origins[i]! })) : []; });
    return { cert, finished: true, size: this.size, gaps: [...this.gaps.values()], at, runs: (f) => called.has(f), madeAt: (s) => this.made[s]! };
  }

  // ----- values and where they are kept -----

  private val(v: AVal): number {
    const k = v.join("\u0000");
    let i = this.ids.get(k);
    if (i === undefined) { this.ids.set(k, (i = this.vals.length)); this.vals.push(v); this.whole.push(v[0] === "const" && maySpell(v[1], v[2]) && !ownSymbols.has(v[2]) ? this.val(["prim", v[1]]) : answers(v) ? this.val(["prim", "num"]) : i); }
    return i;
  }
  private holder(is: Holder["is"]): Holder { return { is, id: this.holders++, values: NONE, origins: NONE, literals: 0, likes: undefined, tested: undefined, edges: NONE, sent: 0, waits: false, takers: NONE, readers: NONE }; }
  private newStep(x: number, f: number, n: number, value: number | undefined): Step { return { id: this.steps++, x, f, n, value, waits: false, again: false, done: [0, 0] }; }
  private put(h: Holder, v: number, from?: Holder): void {
    if (!this.origin || this.origin.from !== from) this.origin = { f: this.now.f, n: this.now.n, from };
    this.come(h, v, this.origin);
  }
  private come(h: Holder, v: number, by: Origin): void {
    const whole = this.whole[v]!;
    if (whole !== v && !this.there.has(h.id, v)) {
      const a = this.vals[v]!, known = answers(a) !== undefined, number = a[1] === "num";
      if (this.there.has(h.id, whole)) v = whole; else {
        // (a number is there already among those like it)
        if (number && h.likes?.some((l) => covers(this.vals[l]!, a))) return;
        // (where there are many, what they have in common is known of one more)
        if (known ? (h.likes?.length ?? 0) >= FEW : h.literals++ >= this.way.literals) v = number ? this.val(h.values.reduce<AVal>((all, w) => { const b = this.vals[w]!; return (b[0] === "const" || b[0] === "prim") && b[1] === "num" ? either(all, b) : all; }, a)) : whole;
        if (answers(this.vals[v]!) && !this.there.has(h.id, v)) (h.likes ??= []).push(v);
      }
    }
    this.add(h, v, by);
  }
  /** (What is added need not be a value: a class statement has contexts.) */
  private add(h: Holder, v: number, by: Origin): void {
    if (this.size >= this.limit || !this.there.add(h.id, v)) return;
    this.size++;
    this.worked();
    if (h.values === NONE) { h.values = [v]; h.origins = [by]; } else { h.values.push(v); h.origins.push(by); }
    if (!h.waits) { h.waits = true; this.grown.push(h); }
  }
  /** All that is in the one, now and later, comes to the other, as it is or as it turns out; `as` tells one turn from another
   *  between the same two. */
  private flow(from: Holder, to: Holder, as = 0, turn?: (v: number) => number): void {
    if ((turn || from !== to) && this.laid.add(from.id * 8 + as, to.id)) this.lay(from, to, turn);
  }
  /** So much memory has been taken, roughly: one for a value or an edge, more for a context and for each call that enters one.
   *  (A program may take more for what ties its values together than for them.) Now and then it is looked at. */
  private worked(much = 1): void { if ((this.work += much) > 1 << 16) { this.work = 0; if (cramped()) throw NO_ROOM; } }
  private lay(from: Holder, to: Holder, turn?: (v: number) => number, { f, n }: { f: number; n: number } = this.now): void {
    this.worked();
    const e: Edge = { f, n, from, to, by: this.now, turn, made: undefined };
    if (from.edges === NONE) from.edges = [e]; else from.edges.push(e);
    for (let i = 0; i < from.values.length; i++) this.pass(e, from.values[i]!);
  }
  private pass(e: Edge, v: number): void {
    const w = e.turn ? e.turn(v) : v;
    // (another value is made on the way: it was nowhere before)
    if (w >= 0) this.come(e.to, w, w === v ? e : (e.made ??= { f: e.f, n: e.n, from: undefined }));
  }
  /** What has come since goes on, and whoever looks at it looks again. */
  private send(h: Holder): void {
    const from = h.sent, to = h.values.length;
    h.waits = false;
    h.sent = to;
    for (const e of h.edges) { if (e.turn) this.now = e.by; for (let i = from; i < to; i++) this.pass(e, h.values[i]!); }
    for (const s of h.takers) this.wake(s);
    for (const s of h.readers) { s.again = true; this.wake(s); }
    if (h === this.coerced) for (let i = from; i < to; i++) this.wake(this.newStep(0, h.origins[i]!.f, h.origins[i]!.n, h.values[i]!));
  }
  private wake(s: Step): void { if (!s.waits) { s.waits = true; this.waiting.push(s); } }
  /** The values there. Who asks so begins anew when there are more. */
  private look(h: Holder): readonly number[] {
    if (this.looked.add(h.id, this.now.id)) { if (h.readers === NONE) h.readers = [this.now]; else h.readers.push(this.now); }
    return h.values;
  }
  /** Those there that the step has not been through yet, and it will come back for more. (`i`: the first or the second of the
   *  places that it takes them from.) */
  private fresh(h: Holder, i: 0 | 1 = 0): number[] {
    if (this.looked.add(-1 - h.id, this.now.id)) { if (h.takers === NONE) h.takers = [this.now]; else h.takers.push(this.now); }
    const vs = h.values.slice(this.now.done[i]);
    this.now.done[i] = h.values.length;
    return vs;
  }
  /** Does it once for each two of the values there. */
  private cross(a: Holder, b: Holder, f: (v: number, w: number) => void): void {
    const [i, j] = this.now.done, vs = this.fresh(a), ws = this.fresh(b, 1);
    if (ws.length) for (const v of a.values.slice(0, i)) for (const w of ws) f(v, w);
    if (vs.length) for (const w of b.values.slice(0, j + ws.length)) for (const v of vs) f(v, w);
  }
  /** What the thing has under the name, in one of the tables. */
  private named(of: Map<number, Map<string, Holder>>, v: number, k: string, is: Holder["is"]): Holder {
    let m = of.get(v);
    if (!m) {
      of.set(v, (m = new Map()));
      const a = this.vals[v]![0];
      if (((of === this.getters || of === this.setters) && (a === "inst" || a === "proto")) || (of === this.field && a === "proto")) {
        for (const s of this.lacking) { s.again = true; this.wake(s); }
        this.lacking.clear();
      }
    }
    let h = m.get(k);
    if (!h) {
      m.set(k, (h = this.holder(is)));
      if (of === this.field) { const { now, origin } = this; for (const { by, f } of this.followers.get(v) ?? []) { this.now = by; this.origin = undefined; f(k, h); } this.now = now; this.origin = origin; }
      else for (const s of this.watchers.get(v) ?? []) { s.again = true; this.wake(s); }
    }
    return h;
  }
  /** Does it for all that the thing has under a name, now and later. */
  private follow(v: number, f: (k: string, h: Holder) => void): void {
    const all = this.followers.get(v), one = { by: this.now, f };
    if (all) all.push(one); else this.followers.set(v, [one]);
    for (const [k, h] of [...this.field.get(v) ?? []]) f(k, h);
  }
  /** The accessors that it has itself, by the names. */
  private all(of: Map<number, Map<string, Holder>>, v: number): [string, Holder][] {
    let s = this.watchers.get(v);
    if (!s) this.watchers.set(v, (s = new Set()));
    s.add(this.now);
    return [...of.get(v) ?? []];
  }
  private fieldOf(v: number, k: string): Holder { return this.named(this.field, v, k, { field: v, key: k }); }
  /** Where a thing keeps its own property: some may have anything under a name that is not known. */
  private kept(v: number, k: string): Holder[] {
    const a = this.vals[v]![0];
    return a === "arr" ? (namesElement(k) ? this.at(v, k) : []) : [this.fieldOf(v, k), ...this.anywhere(v), ...(namesElement(k) ? [this.fieldOf(v, NUMBERED)] : [])];
  }
  /** What a thing has been given under names that nobody knows: of the instances and the classes only few ever are. */
  private anywhere(v: number): Holder[] { const a = this.vals[v]![0], h = a === "obj" || a === "arr" ? this.elemsOf(v) : this.elems.get(v); return h ? [h] : []; }
  /** The same to store there. Whatever has been read of the thing may be this too, the first time. */
  private anyOf(v: number): Holder {
    const known = this.elems.get(v);
    if (known) return known;
    const h = this.elemsOf(v), { now } = this;
    for (const f of [...this.field.get(v)?.values() ?? []]) this.flow(h, f);
    for (const { by, to } of this.later.get(v) ?? []) { this.now = by; this.flow(h, to); }
    this.now = now;
    return h;
  }
  /** All of that comes there, now or when there is some. */
  private anywhereTo(v: number, to: Holder): void {
    const [h] = this.anywhere(v), all = this.later.get(v);
    if (h) this.flow(h, to); else if (all) all.push({ by: this.now, to }); else this.later.set(v, [{ by: this.now, to }]);
  }
  /** Where it finds one: a class also in the classes above it. */
  private held(v: number, k: string): Holder[] { return [...this.kept(v, k), ...this.above(v).flatMap((c) => this.kept(c, k))]; }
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
    for (const b of this.protos(v)) if (this.field.has(b) || this.elems.has(b)) hs.push(...this.kept(b, k)); else this.lacking.add(this.now);
    return hs;
  }
  /** The classes above a class, as values. */
  private above(v: number): number[] { const a = this.vals[v]!; return a[0] === "cls" ? this.t.chain(a[1]).slice(1).map((c) => this.val(["cls", c])) : []; }
  /** The functions that an accessor of the object's own has. */
  private own(of: "getters" | "setters", v: number, k: string): Holder { return this.named(this[of], v, k, undefined); }
  /** The same to read them there. Few instances and prototypes have been given any: a holder for each name that is asked of
   *  every other one would be much of the memory, and the first of a thing wakes all that wait. So the step waits as well. */
  private ownOf(of: "getters" | "setters", v: number, k: string): Holder[] {
    const a = this.vals[v]![0];
    if ((a !== "inst" && a !== "proto") || this[of].has(v)) return [this.own(of, v, k)];
    this.lacking.add(this.now);
    return [];
  }
  /** Those that reading the property calls, or storing it. */
  private accessors(of: "getters" | "setters", v: number, k: string): number[] {
    const a = this.vals[v]!;
    // (an instance has what its class has, and what it has been given itself)
    if (a[0] === "inst" || a[0] === "proto") {
      const m = of === "getters" ? this.t.getter(a[1], k) : this.t.setter(a[1], k), theirs = m ? this.look(this.evalsOf(m[0])).map((e) => this.val(["fn", m[1], e])) : [];
      // (and what the prototypes above have been given)
      const all = [...theirs];
      for (const b of [v, ...this.protos(v)]) for (const h of this.ownOf(of, b, k)) all.push(...this.look(h));
      return all;
    }
    return a[0] === "obj" || a[0] === "cls" ? [v, ...this.above(v)].flatMap((o) => [...this.look(this.own(of, o, k))]) : [];
  }
  /** What may stand at any index, or under any name. */
  private elemsOf(v: number): Holder {
    let h = this.elems.get(v);
    if (!h) {
      this.elems.set(v, (h = this.holder({ elem: v })));
      // (what a prototype is given under any name its instances find too: those that waited for it look again)
      if (this.vals[v]![0] === "proto") { for (const s of this.lacking) { s.again = true; this.wake(s); } this.lacking.clear(); }
    }
    return h;
  }
  /** Where an array keeps what is stored at the index. */
  private slot(v: number, k: string): Holder { return isIndex(k) && Number(k) < INDICES ? this.named(this.field, v, k, { elem: v }) : this.elemsOf(v); }
  /** All that the thing has, and what it has under the names of elements. */
  private every(v: number): Holder { return this.gathered(this.alls, v, () => true); }
  private numbered(v: number): Holder { return this.gathered(this.numbers, v, (k) => k === NUMBERED || namesElement(k)); }
  private gathered(of: Map<number, Holder>, v: number, takes: (k: string) => boolean): Holder {
    let h = of.get(v);
    if (!h) {
      const all = this.holder({ all: v });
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
  /** What it has at the index: what has been stored there, and what may stand anywhere. */
  private at(v: number, k: string): Holder[] { return [...new Set([this.slot(v, k), this.elemsOf(v)])]; }
  /** The contexts in which the class statement runs: they have made its functions. */
  private evalsOf(c: number): Holder { let h = this.evals.get(c); if (!h) this.evals.set(c, (h = this.holder(undefined))); return h; }

  // ----- contexts -----

  private begin(f: number, around: number, depth: number, told: string, self: number | undefined, call = ""): number {
    const x = this.ctxs.push({ f, around, depth, told, by: this.now.x, at: this.told(), call, self, places: new Map() }) - 1;
    this.p.fns[f]!.code.forEach((_, n) => this.wake(this.newStep(x, f, n, undefined)));
    return x;
  }
  /** The place as the code of context `x` sees it: its own, or that of one around it. */
  private in(x: number, q: number): Holder {
    while (x !== 0 && this.ctxs[x]!.f !== this.p.home[q]) x = this.ctxs[x]!.around;
    const ps = this.ctxs[x]!.places;
    let h = ps.get(q);
    if (!h) ps.set(q, (h = this.holder({ place: q })));
    return h;
  }
  private to(q: number): Holder { return this.in(this.now.x, q); }
  /** The instruction, or where the program called for it when it is the library's. */
  private told(): { f: number; n: number } { const { x, f, n } = this.now; return this.library.has(f) && this.ctxs[x]!.f === f ? this.ctxs[x]!.at : { f, n }; }
  /** The context that the call enters. Calls are told apart by the instruction that calls and by who runs it, a method's
   *  also by the object; when there are too many of those, by the instruction or the object alone; then not at all. A call
   *  from inside of the same function's call stays in there. What the library's classes do depends on the object alone, and
   *  of that each is told apart. What makes an instance is told apart by its class in any case: what a constructor hands to
   *  `super(...)` is most often the tag by which the class is known. */
  private context(n: number | null, f: number, e: number, self: number): number {
    const a = this.vals[self]!, whole = a[0] === "const" || a[0] === "prim" ? this.val(["prim", a[1]]) : self, x = n === null ? 0 : this.now.x, k = `${x} ${n} ${f} ${e} ${whole}`;
    const known = this.enters.get(k);
    if (known) return known[5];
    const made = a[0] === "inst" ? a[2] : a[0] === "obj" ? a[1] : undefined, object = made === undefined ? undefined : whole;
    const call = n === null ? "a conversion" : `${this.now.f} ${n}`, open = this.way.typed && this.apart.fns.get(f) === "calls";
    let y: number | undefined;
    // (a call from inside of the function's own call stays there. Where the types say what comes together, one with a type
    //  parameter may be called from inside for something else: `list(() => list(...))`)
    for (let z = x; z !== 0 && y === undefined; z = this.ctxs[z]!.by) { const c = this.ctxs[z]!; if (c.f === f && c.around === e && c.self === object && (!open || c.call === call)) y = z; }
    if (y === undefined) {
      const rough = object === undefined ? call : `of ${object}`, full = `${rough}, ${call} in ${this.ctxs[x]!.told}`;
      const key = (told: string): string => `${f} ${e} ${told}`, room = (told: string, many: number[]): boolean => this.ctxOf.has(key(told)) || many[f]! < this.calls[f]!;
      // (what a promise's `then` gives depends on the function too, which is the call's)
      const told = this.library.has(f) ? (SITED.has(this.p.fns[f]!.name) ? `${rough}, ${call}` : rough) : this.way.typed && object !== undefined && this.apart.fns.get(f) === "object" ? rough : room(full, this.full) ? full : room(rough, this.rough) ? rough : this.builds.has(f) && a[0] === "inst" ? `as class ${a[1]}` : "";
      y = this.ctxOf.get(key(told));
      if (y === undefined) {
        // (what a method with a type parameter calls is told by where it has been called, and not by its object alone)
        const on = object !== undefined && (open || !this.way.typed) ? `${rough}, ${call}` : rough;
        this.ctxOf.set(key(told), (y = this.begin(f, e, made === undefined ? 1 : this.made[made]!.depth, on, object, call)));
        if (told) (told === full ? this.full : this.rough)[f]!++;
        this.worked(20);
      }
    }
    this.enters.set(k, [x, n, f, e, whole, y]);
    this.worked(3);
    return y;
  }
  /** The name of what the instruction makes, here: `c` is the class, where it makes an instance. */
  private site(c?: number): number {
    const { x, f, n } = this.now, k = `${x} ${n}`, known = this.siteOf.get(k);
    if (known !== undefined) return known;
    const { depth } = this.ctxs[x]!, of = c === undefined ? undefined : this.instances.get(c) ?? new Set<number>();
    // (one of the library's classes: a `Map`, an iterator)
    const collection = c !== undefined && this.p.classes[c]!.members.some((m) => m[1] === "method" && this.library.has(m[2])), deep = this.way.depth + (this.library.has(f) ? DEEPER : 0), text = `${f} ${n} in all`;
    // (what the library makes for one of its objects belongs to that one, however many there are)
    const many = !of || this.library.has(f) ? false : of.size >= (collection && this.way.sites > 0 ? COLLECTIONS : this.way.typed && !this.apart.classes.has(c!) ? 0 : this.way.sites);
    const key = many ? (collection ? text : `class ${c}`) : depth < deep ? k : text;
    let s = this.sites.get(key);
    if (s === undefined) { this.sites.set(key, (s = this.made.length)); this.made.push({ f, n, depth: Math.min(depth + 1, deep) }); }
    if (of) this.instances.set(c!, of.add(s));
    this.siteOf.set(k, s);
    return s;
  }

  // ----- what there is no rule for -----

  private gap(why: string): void { const { f, n } = this.now, at = this.told(); this.gaps.set(`${f} ${n} ${at.f} ${at.n} ${why}`, { f, n, why, at }); }
  private name(v: number): string {
    const a = this.vals[v]!;
    switch (a[0]) {
      case "undef": return "undefined";
      case "const": case "prim": return a[1] === "num" ? "a number" : a[1] === "str" ? "a string" : a[1] === "bool" ? "a boolean" : "a bigint or a symbol";
      case "fn": return `the function ${this.p.fns[a[1]]!.name}`;
      case "cls": return `the class ${this.p.classes[a[1]]!.name}`;
      case "inst": return `an instance of ${this.p.classes[a[1]]!.name}`;
      case "proto": return `the prototype of the class ${this.p.classes[a[1]]!.name}`;
      case "obj": return "an object";
      case "arr": return "an array";
      case "nums": return "an array of numbers";
      case "outside": return "a value from outside";
    }
  }
  /** Nothing may ever stand there but what is plain. */
  private needsPlain(h: Holder, what: string, may = plain): void {
    if (!this.looked.add(-1 - h.id, -2 - this.now.id)) return;
    this.lay(h, this.thrown, (v) => { if (!may(this.vals[v]!)) this.gap(`${this.name(v)} ${what}`); return -1; });
  }
  /** Nor what is no primitive: it could be read there again, or called. */
  private needsFlat(h: Holder, v: number): void { this.needsPlain(h, `stored into ${this.name(v)} under a name that may be no number's`, (a) => a[0] === "undef" || a[0] === "prim" || (a[0] === "const" && maySpell(a[1], a[2]))); }
  /** Nor anywhere in the arguments of a call. */
  private plainArgs([fixed, more]: Args, what: string): void {
    for (const a of fixed) this.needsPlain(this.to(a), what);
    if (more !== undefined) for (const u of this.look(this.to(more))) this.needsPlain(this.every(u), what);
  }

  // ----- what the operations do -----

  /** What reading the property gives: single values, all that is in a holder, and a method of the class `c`. False where there
   *  is no rule. */
  private reading(v: number, k: string, one: (w: number) => void, all: (h: Holder) => void, method: (c: number, f: number) => void): boolean {
    const a = this.vals[v]!, what = this.t.read(a, k);
    switch (what) {
      case "born": for (const h of this.held(v, k)) all(h); return true;
      case "own": case "library": case "static": case "made": {
        const m = what === "own" && (a[0] === "inst" || a[0] === "proto") ? this.t.method(a[1], k) : undefined;
        if (what === "library") one(this.flat[0]!);
        if (what === "static") this.outside.forEach(one); else one(what === "own" ? this.flat[0]! : what === "made" && (a[0] === "inst" || a[0] === "proto") ? this.val(["cls", a[1]]) : this.outside[0]!);
        if (m) method(m[0], m[1]);
        for (const h of this.held(v, k)) all(h);
        if (what !== "static") for (const h of this.inherited(v, k)) all(h);
        return true;
      }
      // (a class's prototype, which nothing stores over)
      case "proto": if (a[0] === "cls") one(this.val(["proto", a[1]])); for (const h of this.held(v, k)) all(h); return true;
      case "size": one(this.flat[0]!); one(this.flat[1]!); return true;
      case "absent": one(this.flat[0]!); return true;
      case "plain": this.outside.forEach(one); return true;
      case "throws": return true;
      case "unknown": return false;
    }
  }
  /** The function `f` of the class comes there, as each evaluation of the class has made it. */
  private bound(c: number, f: number, to: Holder): void { if (this.laid.add(-1 - f, to.id)) this.lay(this.evalsOf(c), to, (e) => this.val(["fn", f, e])); }
  /** The property `k` of `v` comes to the place `d`. A getter runs with `self` for `this`: `v`, but for `super.k`. */
  private readInto(d: number, v: number, k: string, from?: Holder, self = v): void {
    const to = this.to(d);
    // (`Reflect.get(Symbol, "species")`: a symbol of the library's has no rule, however it is read)
    if (symbolNames.has(k) && this.vals[v]![0] === "outside") this.gap(`the library's symbol ${k}`);
    if (!this.reading(v, k, (w) => this.put(to, w), (h) => this.flow(h, to), (c, f) => this.bound(c, f, to))) this.gap(`reading .${k} of ${this.name(v)}`);
    for (const g of this.accessors("getters", v, k)) this.enterFn(g, self, from, [[]], d);
  }
  private storeInto(v: number, k: string, s: number, from?: Holder): void {
    for (const g of this.accessors("setters", v, k)) this.enterFn(g, v, from, [[s]], undefined);
    switch (this.t.store(this.vals[v]!, k)) {
      case "field": this.flow(this.to(s), this.vals[v]![0] === "arr" ? this.slot(v, k) : this.fieldOf(v, k)); return;
      // (its own property is stored where it has one)
      case "accessor": if (this.kept(v, k).some((h) => this.look(h).length > 0)) this.flow(this.to(s), this.fieldOf(v, k)); return;
      case "length": this.coerce(this.to(s)); return;
      case "flat": this.needsFlat(this.to(s), v); return;
      case "throws": return;
      case "unknown": this.gap(`storing .${k} on ${this.name(v)}`);
    }
  }
  /** The names under which a thing has something that it is not given, where an index of the kind may spell them; and those of
   *  its accessors. */
  private special(v: number, w: PKind): string[] {
    const a = this.vals[v]!, names = [...objectMembers, ...functionMembers, ...(a[0] === "inst" || a[0] === "proto" ? this.t.members(a[1]) : [])];
    return names.filter((k) => maySpell(w, k));
  }
  private accessorNames(v: number, w: PKind): string[] {
    const a = this.vals[v]!, own = (b: number): string[] => [...this.all(this.getters, b), ...this.all(this.setters, b)].map(([k]) => k);
    const names = a[0] === "inst" || a[0] === "proto" ? [...this.t.accessorsOf(a[1]), ...[v, ...this.protos(v)].flatMap(own)] : [v, ...this.above(v)].flatMap(own);
    return [...new Set(names)].filter((k) => maySpell(w, k));
  }
  /** All that reading the thing under any name gives, but for what its getters do. */
  private any(v: number): Holder {
    let h = this.anys.get(v);
    if (!h) {
      const any = this.holder({ all: v });
      this.anys.set(v, (h = any));
      this.put(any, this.flat[0]!);
      for (const b of [v, ...this.above(v), ...this.protos(v)]) this.flow(this.every(b), any);
      for (const k of this.special(v, "str")) this.reading(v, k, (w) => this.put(any, w), () => { }, (c, f) => this.bound(c, f, any));
    }
    return h;
  }
  /** It reads a property whose name nobody knows, only the kind of the index that spells it. */
  private readAny(d: number, v: number, w: PKind, from?: Holder): void {
    const to = this.to(d);
    if (!bag(this.vals[v]!)) {
      for (const o of this.outside) this.put(to, o);
      if (this.vals[v]![0] === "arr") this.flow(this.every(v), to);
      return;
    }
    if (w === "str") this.flow(this.any(v), to);
    else {
      this.put(to, this.flat[0]!);
      for (const b of [v, ...this.above(v), ...this.protos(v)]) this.flow(this.numbered(b), to);
      for (const k of this.special(v, w)) this.readInto(d, v, k, from);
    }
    for (const k of this.accessorNames(v, w)) for (const g of this.accessors("getters", v, k)) this.enterFn(g, v, from, [[]], d);
  }
  /** It stores under such a name. */
  private storeAny(v: number, w: PKind, s: number, from?: Holder): void {
    const a = this.vals[v]!, gap = (): void => this.gap(`storing a property of ${this.name(v)} by a computed name`);
    if (a[0] === "nums") { this.needsFlat(this.to(s), v); return; }
    if (!bag(a)) { if (a[0] !== "undef" && a[0] !== "const" && a[0] !== "prim") gap(); return; }
    if (a[0] === "proto" || (a[0] === "cls" && (this.p.classes[a[1]]!.outside || this.p.classes[a[1]]!.library)) || this.special(v, w).some((k) => this.t.store(a, k) === "unknown")) gap();
    for (const k of this.accessorNames(v, w)) for (const g of this.accessors("setters", v, k)) this.enterFn(g, v, from, [[s]], undefined);
    this.flow(this.to(s), w === "str" ? this.anyOf(v) : this.fieldOf(v, NUMBERED));
  }
  /** All that is kept there becomes a primitive. (What runs then is told of where that was first asked.) */
  private coerce(h: Holder): void { if (this.laid.add(h.id * 8 + 1, this.coerced.id)) this.lay(h, this.coerced, (v) => (plain(this.vals[v]!) ? -1 : v), this.told()); }
  private asks(v: number, from: Holder): void { if (!plain(this.vals[v]!)) this.add(this.coerced, v, { ...this.told(), from }); }
  private primitive(v: number): void {
    if (this.vals[v]![0] === "arr") this.coerce(this.every(v));
    if (bag(this.vals[v]!)) { this.invoke(v, null, "toString", [[]], undefined); this.invoke(v, null, "valueOf", [[]], undefined); }
  }
  /** Function `g`, made in context `e`, is called with `self` for `this`; `n` is null where no instruction calls it. Gives
   *  where its result stands. */
  private enter(n: number | null, g: number, e: number, self: number, from: Holder | undefined, [fixed, more]: Args, d: number | undefined): Holder {
    const fn = this.p.fns[g]!, { params, rest } = fn, y = this.context(n, g, e, self), ret = this.in(y, fn.ret);
    this.put(this.in(y, fn.self), self, from);
    params.forEach((q, j) => { const a = fixed[j]; if (a === undefined) this.put(this.in(y, q), this.flat[0]!); else this.flow(this.to(a), this.in(y, q)); });
    const others = more === undefined ? [] : this.arrays(this.to(more));
    for (const u of others) params.slice(fixed.length).forEach((q, j) => { for (const h of this.at(u, String(j))) this.flow(h, this.in(y, q)); });
    if (rest !== null) for (const t of this.arrays(this.in(y, rest))) {
      fixed.slice(params.length).forEach((a, j) => this.flow(this.to(a), this.slot(t, String(j))));
      for (const u of others) this.move(u, t, Math.max(0, params.length - fixed.length), Math.max(0, fixed.length - params.length));
    }
    if (d !== undefined) this.flow(ret, this.to(d));
    return ret;
  }
  /** What stands where only an array can that the program has made. */
  private arrays(h: Holder): number[] {
    return this.look(h).filter((v) => { const is = this.vals[v]![0] === "arr"; if (!is) this.gap(`${this.name(v)} where the arguments of a call are kept`); return is; });
  }
  /** The same of a function's value, by the instruction that is looked at. */
  private enterFn(g: number, self: number, from: Holder | undefined, args: Args, d: number | undefined): Holder | undefined {
    const f = this.vals[g]!;
    return f[0] === "fn" ? this.enter(this.now.n, f[1], f[2], self, from, args, d) : undefined;
  }
  /** The object `t` gets what the value has itself, but for these names. */
  private assign(t: number, u: number, but: readonly string[], from: Holder): void {
    const a = this.vals[u]!, any = this.elemsOf(t), key = `${u} into ${t} but ${but.join()}`;
    for (const w of a[0] === "outside" ? this.outside : a[0] === "nums" ? this.flat : (a[0] === "const" || a[0] === "prim") && a[1] === "str" ? [this.val(["prim", "str"])] : []) this.put(any, w);
    if (!this.copied.has(key)) {
      this.copied.add(key);
      this.anywhereTo(u, any);
      this.follow(u, (k, h) => { if (!but.includes(k)) this.flow(h, this.fieldOf(t, k)); });
    }
    // (what has accessors of its own: an instance may too)
    if (a[0] !== "obj" && a[0] !== "cls" && a[0] !== "inst") return;
    for (const [k, h] of this.all(this.getters, u)) if (!but.includes(k)) for (const g of this.look(h)) { const r = this.enterFn(g, u, from, [[]], undefined); if (r) this.flow(r, this.fieldOf(t, k)); }
    for (const [k, h] of this.all(this.setters, u)) if (!but.includes(k) && this.look(h).length) this.put(this.fieldOf(t, k), this.flat[0]!);
  }
  /** The constructor that makes an instance of the class runs on it. */
  private construct(c: number, v: number, n: number, args: Args, from?: Holder): void {
    const h = this.t.ctor(c);
    if (h) for (const e of this.look(this.evalsOf(h[0]))) this.enter(n, h[1], e, v, from, args, undefined);
  }
  /** The method `k` that `v` has is called with `self` for `this`: with `v`, but for `super.k()`. */
  private invoke(v: number, n: number | null, k: string, args: Args, d: number | undefined, from?: Holder, self = v): void {
    const a = this.vals[v]!;
    for (const h of [...this.held(v, k), ...this.inherited(v, k)]) for (const w of this.look(h)) {
      const b = this.vals[w]!;
      if (b[0] === "fn") this.enter(n, b[1], b[2], self, from, args, d); else if (this.t.callsLibrary(b)) this.gap(`calling .${k} of ${this.name(v)}, which the library made`);
    }
    if (this.accessors("getters", v, k).length) this.gap(`calling what the accessor .${k} of ${this.name(v)} gives`);
    const m = a[0] === "inst" || a[0] === "proto" ? this.t.method(a[1], k) : undefined;
    if (m) for (const e of this.look(this.evalsOf(m[0]))) this.enter(n, m[1], e, self, from, args, d);
    const gives = (vs: number[]): void => { if (d !== undefined) for (const w of vs) this.put(this.to(d), w); };
    switch (this.t.invoke(a, k)) {
      case "throws": return;
      case "prim": { const { kinds, undef } = givenKinds(k); this.plainArgs(args, `given to the library's .${k}()`); gives([...(undef ? [this.flat[0]!] : []), ...kinds.map((w) => this.val(["prim", w]))]); return; }
      case "self": if (d !== undefined) this.put(this.to(d), self, from); return;
      case "nums": this.plainArgs(args, `given to .${k}() of an array of numbers`); gives([this.val(["nums"])]); return;
      case "plain": this.plainArgs(args, `given to .${k}() of something from outside`); gives(this.outside); return;
      case "unknown": this.gap(`calling .${k}() of ${this.name(v)}`);
    }
  }
  /** May the test of the value come out so? (What is asked of two values, and of a number itself, `step` goes through.) */
  private passes(v: number, t: Test, truth: boolean): boolean {
    const a = this.vals[v]!;
    switch (t[0]) {
      case "inst": case "same": case "there": case "value": return false;
      case "has": return this.t.mayHave(a, t[1], truth) || (truth && ([...this.kept(v, t[1]), ...this.inherited(v, t[1])].some((h) => this.look(h).length > 0) || this.accessors("getters", v, t[1]).length > 0 || this.accessors("setters", v, t[1]).length > 0));
      case "arr": return mayArr(a, truth);
      case "typeof": return mayTypeof(a, t[1], truth);
      case "made": return (a[0] === { outside: "outside", literal: "obj", function: "fn", numbers: "nums" }[t[1]]) === truth;
      case "tag": case "number": {
        const es = t[0] === "tag" ? this.look(this.to(t[2])) : [], is = (w: number): boolean => (t[0] === "tag" ? es.some((e) => mayEq(this.vals[w]!, this.vals[e]!, truth)) : mayNumber(this.vals[w]!, t.slice(2) as unknown as Numeric, truth));
        // (what a getter gives this time is not what it gave when it was asked)
        let may = this.accessors("getters", v, t[1]).length > 0;
        this.reading(v, t[1], (w) => { may ||= is(w); }, (h) => { may ||= this.look(h).some(is); }, (c, f) => { may ||= this.look(this.evalsOf(c)).some((e) => is(this.val(["fn", f, e]))); });
        return may;
      }
    }
  }

  private step(i: Instr): void {
    const { x, n } = this.now;
    switch (i[0]) {
      case "prim": this.put(this.to(i[1]), this.val(["prim", i[2]])); return;
      case "const": this.put(this.to(i[1]), this.val(["const", i[2], i[3]])); return;
      case "undef": this.put(this.to(i[1]), this.flat[0]!); return;
      case "op": {
        const d = this.to(i[1]), str = this.val(["prim", "str"]), counts = (a: number): boolean => this.look(this.to(a)).some((v) => { const w = this.vals[v]!; return !((w[0] === "const" || w[0] === "prim") && w[1] === "str"); });
        // (a text and anything are a text)
        if (!(i[3] && i[2].length === 2) || (counts(i[2][0]!) && counts(i[2][1]!))) this.put(d, this.val(["prim", "num"]));
        // (and a bigint comes of bigints alone)
        if (i[2].every((a) => this.look(this.to(a)).some((v) => mayBig(this.vals[v]!)))) this.put(d, this.val(["prim", "other"]));
        if (i[3]) for (const a of i[2]) this.flow(this.to(a), d, 3, (v) => (mayStr(this.vals[v]!) ? str : -1));
        return;
      }
      case "bitwise": {
        const d = this.to(i[1]), op = i[4];
        this.cross(this.to(i[2]), this.to(i[3]), (v, w) => {
          const a = this.vals[v]!, b = this.vals[w]!;
          this.put(d, this.val(bitwise(op, a, b)));
          if (mayBig(a) && mayBig(b)) this.put(d, this.val(["prim", "other"]));
        });
        return;
      }
      case "update": {
        const o = this.to(i[2]), d = this.to(i[1]), k = i[3], op = i[5];
        // (a thing of which nobody knows that has no rule, whether or not there is anything to put together with it)
        const ruled = (v: number): boolean => { const a = this.vals[v]!, store = this.t.store(a, k); return (store === "field" || store === "throws") && this.t.read(a, k) !== "unknown" && !this.accessors("getters", v, k).length && !this.accessors("setters", v, k).length; };
        for (const v of this.look(o)) if (!ruled(v)) this.gap(`changing .${k} of ${this.name(v)}`);
        this.cross(o, this.to(i[4]), (v, w) => {
          if (!ruled(v)) return;
          const b = this.vals[w]!, to = this.t.store(this.vals[v]!, k) === "field" ? [d, this.fieldOf(v, k)] : [d];
          const come = (u: number): void => { const a = this.vals[u]!; for (const h of to) { this.put(h, this.val(bitwise(op, a, b))); if (mayBig(a) && mayBig(b)) this.put(h, this.val(["prim", "other"])); } };
          const made = (u: number): number => this.val(bitwise(op, this.vals[u]!, b)), big = (u: number): number => (mayBig(this.vals[u]!) && mayBig(b) ? this.val(["prim", "other"]) : -1);
          if (!this.reading(v, k, come, (h) => { for (const t of to) { this.lay(h, t, made); if (mayBig(b)) this.lay(h, t, big); } }, (c, f) => { for (const e of this.look(this.evalsOf(c))) come(this.val(["fn", f, e])); }))
            this.gap(`reading .${k} of ${this.name(v)}`);
        });
        return;
      }
      case "fn": this.put(this.to(i[1]), this.val(["fn", i[2], x])); return;
      case "cls":
        this.add(this.evalsOf(i[2]), x, { f: this.now.f, n, from: undefined });
        this.put(this.to(i[1]), this.val(["cls", i[2]]));
        if (i[3] !== null) for (const v of this.fresh(this.to(i[3]))) { const a = this.vals[v]!; if (a[0] !== "cls" || a[1] !== this.p.classes[i[2]]!.parent) this.gap(`extending ${this.name(v)}`); }
        return;
      case "obj": this.put(this.to(i[1]), this.val(["obj", this.site()])); return;
      case "arr": this.put(this.to(i[1]), this.val(["arr", this.site()])); return;
      case "nums": this.put(this.to(i[1]), this.val(["nums"])); return;
      case "outside": case "lib":
        if (i[0] === "lib") this.plainArgs([i[2]], "given to a function of the library");
        for (const v of this.outside) this.put(this.to(i[1]), v);
        return;
      case "copy": this.flow(this.to(i[2]), this.to(i[1])); return;
      case "assume": {
        const s = this.to(i[2]), d = this.to(i[1]), t = i[3], truth = i[4];
        if (t[0] === "inst") this.cross(s, this.to(t[1]), (v, e) => { if (this.t.mayInst(this.vals[v]!, this.vals[e]!, truth)) this.put(d, v, s); });
        // (what equals a number, a text or a truth value is that)
        else if (t[0] === "same") this.cross(s, this.to(t[1]), (v, e) => {
          const a = this.vals[v]!, b = this.vals[e]!;
          if (mayEq(a, b, truth)) this.put(d, truth && a[0] === "prim" && b[0] === "const" && a[1] === b[1] && a[1] !== "other" ? e : v, s);
        });
        // (whatever it is, if there is something at the other place)
        else if (t[0] === "there") { if (this.look(this.to(t[1])).length > 0) this.flow(s, d); }
        // (and of a number is known what it was asked)
        else if (t[0] === "value") {
          const test = t.slice(1) as unknown as Numeric, answer: Answer = [truth, ...test];
          d.tested = withAnswer(s.tested && this.onlyTested.has(i[2]) ? s.tested : ["prim", "num"], answer);
          this.lay(s, d, (v) => {
            const a = this.vals[v]!;
            if (!mayNumber(a, test, truth)) return -1;
            // (nor of one that is known is more said, where there are many)
            return this.val(a[0] === "const" && a[1] === "num" && maySpell("num", a[2]) && d.literals >= FEW ? d.tested! : withAnswer(a, answer));
          });
        } else if (t[0] === "has" || t[0] === "tag" || t[0] === "number") for (const v of this.fresh(s)) {
          if (t[0] !== "has" && this.t.read(this.vals[v]!, t[1]) === "unknown") this.gap(`reading .${t[1]} of ${this.name(v)}`);
          else if (!this.there.has(d.id, v) && this.passes(v, t, truth)) this.put(d, v, s);
        } else this.lay(s, d, (v) => (this.passes(v, t, truth) ? v : -1));
        return;
      }
      case "get": { const o = this.to(i[2]); for (const v of this.fresh(o)) this.readInto(i[1], v, i[3], o); return; }
      case "set": { const o = this.to(i[1]); for (const v of this.fresh(o)) this.storeInto(v, i[2], i[3], o); return; }
      case "own": for (const v of this.fresh(this.to(i[2]))) {
        for (const h of this.kept(v, i[3])) this.flow(h, this.to(i[1]));
        const a = this.vals[v]!, m = a[0] === "proto" ? this.t.method(a[1], i[3]) : undefined;
        if (m) this.bound(m[0], m[1], this.to(i[1]));
      } return;
      // (what a prototype loses every instance does, and finds what is above: no rule follows that yet)
      case "delete": for (const v of this.fresh(this.to(i[1]))) if (this.vals[v]![0] === "proto") this.gap(`deleting a property of ${this.name(v)}`); return;
      case "protoOf": for (const v of this.fresh(this.to(i[2]))) {
        const a = this.vals[v]!, d = this.to(i[1]), outside = this.val(["outside"]), parent = a[0] === "inst" || a[0] === "proto" || a[0] === "cls" ? this.p.classes[a[1]]!.parent : null;
        switch (a[0]) {
          case "undef": break;
          // (that of one of the library's classes, or of a class below one, has what the library has put there)
          case "inst": if (this.t.belowLibrary(a[1])) this.gap(`the prototype of ${this.name(v)}`); else this.put(d, this.val(["proto", a[1]])); break;
          case "proto": case "cls": this.put(d, parent === null ? outside : this.val([a[0], parent])); break;
          // (one may have been made with no prototype, and one from outside may have a property of the name itself)
          case "obj": this.put(d, outside); this.put(d, this.val(["undef"])); break;
          case "outside": for (const w of this.outside) this.put(d, w); break;
          default: this.put(d, outside);
        }
      } return;
      // (of every name, which it looks at again when the object gets another)
      case "accessor": for (const v of this.fresh(this.to(i[2]))) {
        const of = i[4] ? "getters" : "setters";
        for (const h of i[3] === null ? this.all(this[of], v).map(([, h]) => h) : this.ownOf(of, v, i[3])) this.flow(h, this.to(i[1]));
        const a = this.vals[v]!;
        if (a[0] === "proto") for (const k of i[3] === null ? this.t.members(a[1]) : [i[3]]) {
          const m = i[4] ? this.t.getter(a[1], k) : this.t.setter(a[1], k);
          if (m) this.bound(m[0], m[1], this.to(i[1]));
        }
      } return;
      case "define": for (const v of this.fresh(this.to(i[1]))) {
        if (this.t.defines(this.vals[v]!, i[2])) this.flow(this.to(i[3]), this.vals[v]![0] === "arr" ? this.slot(v, i[2]) : this.fieldOf(v, i[2])); else this.gap(`giving ${this.name(v)} a property .${i[2]}`);
      } return;
      case "preset": for (const v of this.fresh(this.to(i[1]))) {
        if (bag(this.vals[v]!)) this.flow(this.to(i[3]), this.fieldOf(v, i[2])); else this.gap(`the library's ${i[2]} of ${this.name(v)}`);
      } return;
      case "getter": case "setter": for (const v of this.fresh(this.to(i[1]))) {
        if (!this.t.accessors(this.vals[v]!, i[2])) { this.gap(`giving ${this.name(v)} an accessor .${i[2]}`); continue; }
        this.flow(this.to(i[3]), this.own(i[0] === "getter" ? "getters" : "setters", v, i[2]), 4, (f) => (this.vals[f]![0] === "fn" ? f : -1));
      } return;
      case "getSuper": { const o = this.to(i[2]), b = this.val(["proto", i[3]]); for (const v of this.fresh(o)) this.readInto(i[1], b, i[4], o, v); return; }
      case "index": this.cross(this.to(i[2]), this.to(i[3]), (v, x) => {
        const a = this.vals[x]!, d = this.to(i[1]);
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.put(d, this.flat[0]!); for (const h of a[0] === "const" ? this.at(v, a[2]) : [this.every(v)]) this.flow(h, d); break;
          case "key": {
            const ks = keysOf(a);
            this.put(d, this.flat[0]!);
            if (ks) for (const k of ks) this.readInto(i[1], v, k, this.to(i[2])); else this.readAny(i[1], v, a[0] === "prim" ? a[1] : "str", this.to(i[2]));
            this.asks(x, this.to(i[3]));
            break;
          }
          case "number": this.put(d, this.flat[0]!); this.put(d, this.flat[1]!); break;
          case "char": this.put(d, this.flat[0]!); this.put(d, this.val(["prim", "str"])); break;
          case "flat": for (const w of this.flat) this.put(d, w); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
        }
      }); return;
      case "setIndex": this.cross(this.to(i[1]), this.to(i[2]), (v, x) => {
        const a = this.vals[x]!;
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.flow(this.to(i[3]), a[0] === "const" ? this.slot(v, a[2]) : this.elemsOf(v)); break;
          case "key": { const ks = keysOf(a); this.asks(x, this.to(i[2])); if (ks) for (const k of ks) this.storeInto(v, k, i[3], this.to(i[1])); else this.storeAny(v, a[0] === "prim" ? a[1] : "str", i[3], this.to(i[1])); break; }
          case "char": case "throws": break;
          case "number": this.coerce(this.to(i[3])); break;
          case "flat": this.needsFlat(this.to(i[3]), v); break;
          case "plain": if (this.vals[v]![0] === "outside") this.needsPlain(this.to(i[3]), `stored into ${this.name(v)}`); break;
        }
      }); return;
      case "defineIndex": this.cross(this.to(i[1]), this.to(i[2]), (v, x) => {
        const o = this.vals[v]!, a = this.vals[x]!, ks = keysOf(a), s = this.to(i[3]);
        this.asks(x, this.to(i[2]));
        if (ks ? !ks.every((k) => this.t.defines(o, k)) : !this.t.definesAny(o)) this.gap(`giving ${this.name(v)} a property by a computed name`);
        else if (ks) for (const k of ks) this.flow(s, o[0] === "arr" ? this.slot(v, k) : this.fieldOf(v, k));
        else this.flow(s, a[0] === "prim" && a[1] !== "str" ? this.fieldOf(v, NUMBERED) : this.anyOf(v));
      }); return;
      case "elem": for (const v of this.fresh(this.to(i[2]))) {
        const d = this.to(i[1]);
        switch (this.t.iterate(this.vals[v]!)) {
          case "elems": this.put(d, this.flat[0]!); this.flow(this.every(v), d); break;
          case "chars": this.put(d, this.val(["prim", "str"])); break;
          case "numbers": this.put(d, this.flat[1]!); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
          case "unknown": this.gap(`iterating over ${this.name(v)}`);
        }
      } return;
      case "putElem": for (const v of this.fresh(this.to(i[1]))) switch (this.t.iterate(this.vals[v]!)) {
        case "elems": this.flow(this.to(i[2]), this.elemsOf(v)); break;
        case "chars": case "throws": break;
        case "plain": this.needsPlain(this.to(i[2]), `put into ${this.name(v)}`); break;
        case "numbers": case "unknown": this.gap(`adding an element to ${this.name(v)}`);
      } return;
      case "spread": {
        for (const t of this.look(this.to(i[1]))) if (this.vals[t]![0] !== "arr") this.gap(`putting elements into ${this.name(t)}`);
        this.cross(this.to(i[1]), this.to(i[2]), (t, u) => {
          if (this.vals[t]![0] !== "arr") return;
          const any = this.elemsOf(t);
          switch (this.t.iterate(this.vals[u]!)) {
            case "elems": this.put(any, this.flat[0]!); this.move(u, t, i[3], i[4]); break;
            case "chars": this.put(any, this.val(["prim", "str"])); break;
            case "numbers": this.put(any, this.flat[1]!); break;
            case "plain": for (const w of this.outside) this.put(any, w); break;
            case "throws": break;
            case "unknown": this.gap(`iterating over ${this.name(u)}`);
          }
        });
        return;
      }
      case "assign": {
        for (const t of this.look(this.to(i[1]))) if (this.vals[t]![0] !== "obj") this.gap(`giving ${this.name(t)} what another thing has`);
        this.cross(this.to(i[1]), this.to(i[2]), (t, u) => { if (this.vals[t]![0] === "obj") this.assign(t, u, i[3], this.to(i[2])); });
        return;
      }
      case "values": for (const v of this.fresh(this.to(i[2]))) {
        this.flow(this.every(v), this.to(i[1]));
        const a = this.vals[v]!;
        if (a[0] === "proto") for (const k of this.t.members(a[1])) { const m = this.t.method(a[1], k); if (m) this.bound(m[0], m[1], this.to(i[1])); }
      } return;
      case "coerce": this.coerce(this.to(i[1])); return;
      case "call": {
        const f = this.to(i[2]), self = this.to(i[3]);
        for (const g of f.values.slice(this.now.done[0])) { const a = this.vals[g]!; if (this.t.callsLibrary(a)) this.gap(a[0] === "outside" ? "calling a function that came from outside the program" : `calling ${this.name(g)}`); }
        this.cross(f, self, (g, v) => { const a = this.vals[g]!; if (a[0] === "fn") this.enter(n, a[1], a[2], v, self, [i[4], i[5]], i[1]); });
        return;
      }
      case "callm": { const o = this.to(i[2]); for (const v of this.fresh(o)) this.invoke(v, n, i[3], [i[4], i[5]], i[1], o); return; }
      case "callSuper": { const o = this.to(i[2]), b = this.val(["proto", i[3]]); for (const v of this.fresh(o)) this.invoke(b, n, i[4], [i[5], i[6]], i[1], o, v); return; }
      case "new": for (const g of this.fresh(this.to(i[2]))) {
        const a = this.vals[g]!;
        if (a[0] === "fn" || a[0] === "outside") this.gap(`new of ${this.name(g)}`);
        else if (a[0] === "cls") {
          const v = this.val(["inst", a[1], this.site(a[1])]);
          this.put(this.to(i[1]), v);
          for (const q of this.t.chain(a[1])) { const h = this.p.classes[q]!.init; if (h !== null) for (const e of this.look(this.evalsOf(q))) this.enter(n, h, e, v, undefined, [[]], undefined); }
          this.construct(a[1], v, n, [i[3], i[4]]);
        }
      } return;
      case "super": { const o = this.to(i[1]); for (const v of this.fresh(o)) this.construct(i[2], v, n, [i[3], i[4]], o); return; }
      case "throw": this.flow(this.to(i[1]), this.thrown); return;
      case "catch": this.flow(this.thrown, this.to(i[1])); for (const v of this.outside) this.put(this.to(i[1]), v); return;
      case "norule": this.gap(i[1]); return;
    }
  }
}
