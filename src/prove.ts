// Finds a certificate: what can stand at every place, kept in every property and array, thrown and called.
//
// Not trusted. An instruction is taken up again whenever something that it has looked at has grown, until nothing grows
// any more. Where each value came from is remembered for the report. The kernel checks the result, whatever happened here.
//
// How far calls are told apart is decided here too (`context`, `site`). It is a matter of precision and of time, never of
// truth.
import type { Args, AVal, Cert, Instr, PKind, Program, Test } from "./ir.ts";
import { Tables, bag, isIndex, leadsToPrototype, namesElement, objectMembers, mayArr, mayBig, mayEq, mayStr, mayTypeof, plain } from "./tables.ts";

/** How a value came to where it is kept: by which instruction, and from where. */
export interface Origin { f: number; n: number; from: Holder | undefined }
/** What is kept in one place, property or array: values by their numbers, as they came. */
export interface Holder {
  is: { place: number } | { field: number; key: string } | { elem: number } | undefined;
  id: number;
  values: number[];
  origins: Map<number, Origin>;
  /** How many numbers and texts are told by themselves. */
  literals: number;
  /** Whoever has looked at it looks again when it has grown. */
  readers: Set<Step>;
}
/** An instruction in one of its contexts; or what happens when `value`, at the instruction, becomes a primitive. */
interface Step { x: number; f: number; n: number; value: number | undefined; waits: boolean }

/** An instruction for which there is no rule, and why; `at`: where the program calls for it, when it is the library's. */
export interface Gap { f: number; n: number; why: string; at: { f: number; n: number } }
/** A value with its number, and how it first came to where it stands. */
export interface Held { value: AVal; id: number; origin: Origin }

export interface Proof {
  cert: Cert;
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
interface Context { f: number; around: number; depth: number; told: string; by: number; at: { f: number; n: number }; self: number | undefined; places: Map<number, Holder> }

/** How far things are told apart, and how many values that may come to: where it is more, the search begins again with the
 *  next. (What is told apart multiplies what is kept. 34,000 lines of a compiler in one file come to 7 million values in the
 *  second way, all 180,000 to more than there is memory, but for the last.) */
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
  room: number;
}
const WAYS: Way[] = [{ calls: 1000, depth: 3, sites: 48, literals: 1000, room: 3_000_000 }, { calls: 1000, depth: 2, sites: 48, literals: 100, room: 10_000_000 }, { calls: 0, depth: 2, sites: 0, literals: 32, room: Infinity }];
const CALLS = 4;
/** What the library makes is told apart further: its iterators and pairs are made in methods of methods. So is which `Map`
 *  it is, since one for all would mix everything that is ever kept in any: up to so many, and then one for each expression
 *  that makes them. */
const DEEP = 6, COLLECTIONS = 2000;
/** The first indices of an array are told apart, as of a pair. Further on it has elements. */
const INDICES = 8;

/** `library`: the functions that belong to the library's classes. `limit`: how many values may be kept. (The tests ask for
 *  certificates that are not finished, and for little room.) */
export interface Wanted { library?: ReadonlySet<number>; limit?: number; room?: number }
export function prove(p: Program, { library = new Set(), limit = Infinity, room = Infinity }: Wanted = {}): Proof {
  for (const way of WAYS) { const most = way.calls > 0 ? Math.min(way.room, room) : Infinity, found = search(p, library, way, limit, most); if (found) return found; }
  throw new Error("the last way has room for everything");
}
/** (What is too much is let go of before the search begins again.) */
function search(p: Program, library: ReadonlySet<number>, way: Way, limit: number, room: number): Proof | undefined {
  const s = new Prover(p, library, way, Math.min(limit, room));
  s.run();
  return s.size < room ? s.proof() : undefined;
}

class Prover {
  private readonly p: Program;
  private readonly library: ReadonlySet<number>;
  private readonly t: Tables;
  /** The constructors, and the functions that set an instance's fields. */
  private readonly builds: ReadonlySet<number>;
  /** For each function how many of its calls are told apart. */
  private readonly calls: readonly number[];
  private readonly way: Way;
  private readonly limit: number;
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
  /** Who has looked at all that a thing has, and looks again when it has something under another name. */
  private readonly watchers = new Map<number, Set<Step>>();
  private readonly thrown: Holder;
  private readonly coerced: Holder;
  private readonly gaps = new Map<string, Gap>();
  private readonly flat: number[];
  private readonly outside: number[];
  private holders = 0;
  size = 0;
  /** Of one holder's values, how many have gone on to another. */
  private readonly gone = new Map<number, number>();
  private waiting: Step[] = [];
  private now: Step = { x: 0, f: 0, n: 0, value: undefined, waits: false };
  /** How what the step puts somewhere has come there (one object for all that comes from one holder). */
  private origin: Origin | undefined;

  constructor(p: Program, library: ReadonlySet<number>, way: Way, limit: number) {
    this.p = p;
    this.library = library;
    this.builds = new Set(p.classes.flatMap((c) => [c.ctor, c.init]).filter((f) => f !== null));
    this.calls = p.fns.map((f) => (way.calls > 0 ? Math.max(CALLS, Math.floor(way.calls / (f.code.length + 1))) : 0));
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
    for (let steps = this.waiting; steps.length > 0; steps = this.waiting) {
      this.waiting = [];
      for (const s of steps) {
        s.waits = false;
        this.now = s;
        this.origin = undefined;
        if (s.value === undefined) this.step(this.p.fns[s.f]!.code[s.n]!); else this.primitive(s.value);
      }
    }
  }
  proof(): Proof {
    const list = (h: Holder): number[] => [...h.values].sort((a, b) => a - b), full = (h: Holder): boolean => h.values.length > 0;
    const named = (of: Map<number, Map<string, Holder>>): [number, string, number[]][] => [...of].flatMap(([v, m]) => [...m].filter(([, h]) => full(h)).map(([k, h]): [number, string, number[]] => [v, k, list(h)]));
    const cert: Cert = {
      vals: this.vals,
      ctxs: this.ctxs.map((c) => [c.f, c.around]),
      enter: [...this.enters.values()],
      site: [...this.siteOf].map(([k, s]) => { const [x, n] = k.split(" "); return [Number(x), Number(n), s]; }),
      place: this.ctxs.flatMap((c, x) => [...c.places].filter(([, h]) => full(h)).map(([q, h]): [number, number, number[]] => [x, q, list(h)])),
      field: named(this.field),
      elems: [...this.elems].filter(([, h]) => full(h)).map(([v, h]): [number, number[]] => [v, list(h)]),
      getters: named(this.getters),
      setters: named(this.setters),
      thrown: list(this.thrown),
      coerced: list(this.coerced),
      evals: [...this.evals].map(([c, h]) => [c, h.values]),
    };
    const called = new Map<number, Context[]>(), main = this.ctxs[0]!;
    for (const c of this.ctxs) { const same = called.get(c.f); if (same) same.push(c); else called.set(c.f, [c]); }
    // (a place whose function is not around the code that uses it is the module's, to the kernel)
    const at = (q: number): Held[] => [...new Set([...called.get(this.p.home[q]!) ?? [], main])].flatMap((c) => [...c.places.get(q)?.origins ?? []].map(([id, origin]) => ({ value: this.vals[id]!, id, origin })));
    return { cert, size: this.size, gaps: [...this.gaps.values()], at, runs: (f) => called.has(f), madeAt: (s) => this.made[s]! };
  }

  // ----- values and where they are kept -----

  private val(v: AVal): number {
    const k = v.join("\u0000");
    let i = this.ids.get(k);
    if (i === undefined) { this.ids.set(k, (i = this.vals.length)); this.vals.push(v); this.whole.push(v[0] === "const" ? this.val(["prim", v[1]]) : i); }
    return i;
  }
  private holder(is: Holder["is"]): Holder { return { is, id: this.holders++, values: [], origins: new Map(), literals: 0, readers: new Set() }; }
  private look(h: Holder): readonly number[] { h.readers.add(this.now); return h.values; }
  private put(h: Holder, v: number, from?: Holder): void {
    const whole = this.whole[v]!;
    if (whole !== v && !h.origins.has(v) && (h.origins.has(whole) || h.literals++ >= this.way.literals)) v = whole;
    this.add(h, v, from);
  }
  /** (What is added need not be a value: a class statement has contexts.) */
  private add(h: Holder, v: number, from?: Holder): void {
    if (h.origins.has(v) || this.size >= this.limit) return;
    this.size++;
    if (!this.origin || this.origin.from !== from) this.origin = { f: this.now.f, n: this.now.n, from };
    h.values.push(v);
    h.origins.set(v, this.origin);
    for (const s of h.readers) this.wake(s);
  }
  private wake(s: Step): void { if (!s.waits) { s.waits = true; this.waiting.push(s); } }
  /** All that is in the one, now and later, comes to the other. */
  private flow(from: Holder, to: Holder): void {
    const vs = this.look(from), k = from.id * 2 ** 26 + to.id;
    for (let i = this.gone.get(k) ?? 0; i < vs.length; i++) this.put(to, vs[i]!, from);
    this.gone.set(k, vs.length);
  }
  /** What the thing has under the name, in one of the tables. */
  private named(of: Map<number, Map<string, Holder>>, v: number, k: string, is: Holder["is"]): Holder {
    let m = of.get(v);
    if (!m) of.set(v, (m = new Map()));
    let h = m.get(k);
    if (!h) { m.set(k, (h = this.holder(is))); for (const s of this.watchers.get(v) ?? []) this.wake(s); }
    return h;
  }
  /** All that it has there, by the names. */
  private all(of: Map<number, Map<string, Holder>>, v: number): [string, Holder][] {
    let s = this.watchers.get(v);
    if (!s) this.watchers.set(v, (s = new Set()));
    s.add(this.now);
    return [...of.get(v) ?? []];
  }
  private fieldOf(v: number, k: string): Holder { return this.named(this.field, v, k, { field: v, key: k }); }
  /** Where a thing keeps its own property: what a literal has made may have anything under a name that is not known. */
  private kept(v: number, k: string): Holder[] {
    const a = this.vals[v]![0];
    return a === "arr" ? (namesElement(k) ? [...this.there(v, k)] : []) : a === "obj" ? [this.fieldOf(v, k), this.elemsOf(v)] : [this.fieldOf(v, k)];
  }
  /** Where it finds one: a class also in the classes above it. */
  private held(v: number, k: string): Holder[] { return [...this.kept(v, k), ...this.above(v).map((c) => this.fieldOf(c, k))]; }
  /** The classes above a class, as values. */
  private above(v: number): number[] { const a = this.vals[v]!; return a[0] === "cls" ? this.t.chain(a[1]).slice(1).map((c) => this.val(["cls", c])) : []; }
  /** The functions that an accessor of the object's own has. */
  private own(of: "getters" | "setters", v: number, k: string): Holder { return this.named(this[of], v, k, undefined); }
  /** Those that reading the property calls, or storing it. */
  private accessors(of: "getters" | "setters", v: number, k: string): number[] {
    const a = this.vals[v]!;
    if (a[0] === "inst") { const m = of === "getters" ? this.t.getter(a[1], k) : this.t.setter(a[1], k); return m ? this.look(this.evalsOf(m[0])).map((e) => this.val(["fn", m[1], e])) : []; }
    return a[0] === "obj" || a[0] === "cls" ? [v, ...this.above(v)].flatMap((o) => [...this.look(this.own(of, o, k))]) : [];
  }
  /** What may stand at any index, or under any name. */
  private elemsOf(v: number): Holder { let h = this.elems.get(v); if (!h) this.elems.set(v, (h = this.holder({ elem: v }))); return h; }
  /** Where an array keeps what is stored at the index. */
  private slot(v: number, k: string): Holder { return isIndex(k) && Number(k) < INDICES ? this.named(this.field, v, k, { elem: v }) : this.elemsOf(v); }
  /** All that the array has. */
  private every(v: number): Holder[] { return [this.elemsOf(v), ...this.all(this.field, v).map(([, h]) => h)]; }
  /** What the array `u` has at index `drop` the array `t` has at index `to`, and so on. */
  private move(u: number, t: number, drop: number, to: number): void {
    this.flow(this.elemsOf(u), this.elemsOf(t));
    for (const [k, h] of this.all(this.field, u)) if (Number(k) >= drop) this.flow(h, this.slot(t, String(Number(k) - drop + to)));
  }
  /** What it has at the index: what has been stored there, and what may stand anywhere. */
  private there(v: number, k: string): Set<Holder> { return new Set([this.slot(v, k), this.elemsOf(v)]); }
  /** The contexts in which the class statement runs: they have made its functions. */
  private evalsOf(c: number): Holder { let h = this.evals.get(c); if (!h) this.evals.set(c, (h = this.holder(undefined))); return h; }

  // ----- contexts -----

  private begin(f: number, around: number, depth: number, told: string, self: number | undefined): number {
    const x = this.ctxs.push({ f, around, depth, told, by: this.now.x, at: this.told(), self, places: new Map() }) - 1;
    this.p.fns[f]!.code.forEach((_, n) => this.wake({ x, f, n, value: undefined, waits: false }));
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
  private at(q: number): readonly number[] { return this.look(this.to(q)); }
  /** The instruction, or where the program called for it when it is the library's. */
  private told(): { f: number; n: number } { const { x, f, n } = this.now; return this.library.has(f) && this.ctxs[x]!.f === f ? this.ctxs[x]!.at : { f, n }; }
  /** The context that the call enters. Calls are told apart by the instruction that calls and by who runs it, a method's
   *  also by the object; when there are too many of those, by the instruction or the object alone; then not at all. A call
   *  from inside of the same function's call stays in there. What the library's classes do depends on the object alone, and
   *  of that each is told apart. What makes an instance is told apart by its class in any case: what a constructor hands to
   *  `super(...)` is most often the tag by which the class is known. */
  private context(n: number | null, f: number, e: number, self: number): number {
    const a = this.vals[self]!, whole = this.whole[self]!, x = n === null ? 0 : this.now.x, k = `${x} ${n} ${f} ${e} ${whole}`;
    const known = this.enters.get(k);
    if (known) return known[5];
    const made = a[0] === "inst" ? a[2] : a[0] === "obj" ? a[1] : undefined, object = made === undefined ? undefined : whole;
    let y: number | undefined;
    for (let z = x; z !== 0 && y === undefined; z = this.ctxs[z]!.by) { const c = this.ctxs[z]!; if (c.f === f && c.around === e && c.self === object) y = z; }
    if (y === undefined) {
      const call = n === null ? "a conversion" : `${this.now.f} ${n}`, rough = object === undefined ? call : `of ${object}`, full = `${rough}, ${call} in ${this.ctxs[x]!.told}`;
      const key = (told: string): string => `${f} ${e} ${told}`, room = (told: string, many: number[]): boolean => this.ctxOf.has(key(told)) || many[f]! < this.calls[f]!;
      const told = this.library.has(f) ? rough : room(full, this.full) ? full : room(rough, this.rough) ? rough : this.builds.has(f) && a[0] === "inst" ? `as class ${a[1]}` : "";
      y = this.ctxOf.get(key(told));
      if (y === undefined) {
        this.ctxOf.set(key(told), (y = this.begin(f, e, made === undefined ? 1 : this.made[made]!.depth, rough, object)));
        if (told) (told === full ? this.full : this.rough)[f]!++;
      }
    }
    this.enters.set(k, [x, n, f, e, whole, y]);
    return y;
  }
  /** The name of what the instruction makes, here: `c` is the class, where it makes an instance. */
  private site(c?: number): number {
    const { x, f, n } = this.now, k = `${x} ${n}`, known = this.siteOf.get(k);
    if (known !== undefined) return known;
    const { depth } = this.ctxs[x]!, of = c === undefined ? undefined : this.instances.get(c) ?? new Set<number>();
    const collection = c !== undefined && this.p.classes[c]!.members.some((m) => m[1] === "method" && this.library.has(m[2])), deep = this.library.has(f) ? DEEP : this.way.depth, text = `${f} ${n} in all`;
    // (what the library makes for one of its objects belongs to that one, however many there are)
    const many = !of || this.library.has(f) ? false : of.size >= (collection && this.way.sites > 0 ? COLLECTIONS : this.way.sites);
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
      case "obj": return "an object";
      case "arr": return "an array";
      case "outside": return "a value from outside";
    }
  }
  private needsPlain([fixed, more]: Args, what: string): void {
    for (const h of [...fixed.map((a) => this.to(a)), ...(more === undefined ? [] : this.at(more).flatMap((u) => this.every(u)))]) { const v = this.look(h).find((v) => !plain(this.vals[v]!)); if (v !== undefined) this.gap(`${this.name(v)} ${what}`); }
  }

  // ----- what the operations do -----

  /** What reading the property gives: single values, and all that is in a holder. False where there is no rule. */
  private reading(v: number, k: string, one: (w: number) => void, all: (h: Holder) => void): boolean {
    const a = this.vals[v]!, what = this.t.read(a, k);
    switch (what) {
      case "own": case "library": case "static": case "made": {
        const m = what === "own" && a[0] === "inst" ? this.t.method(a[1], k) : undefined;
        if (what === "library") one(this.flat[0]!);
        if (what === "static") this.outside.forEach(one); else one(what === "own" ? this.flat[0]! : what === "made" && a[0] === "inst" ? this.val(["cls", a[1]]) : this.outside[0]!);
        if (m) for (const e of this.look(this.evalsOf(m[0]))) one(this.val(["fn", m[1], e]));
        for (const h of this.held(v, k)) all(h);
        return true;
      }
      case "size": one(this.flat[0]!); one(this.flat[1]!); return true;
      case "absent": one(this.flat[0]!); return true;
      case "plain": this.outside.forEach(one); return true;
      case "throws": return true;
      case "unknown": return false;
    }
  }
  private readInto(d: number, v: number, k: string, from?: Holder): void {
    const to = this.to(d);
    if (!this.reading(v, k, (w) => this.put(to, w), (h) => this.flow(h, to))) this.gap(`reading .${k} of ${this.name(v)}`);
    for (const g of this.accessors("getters", v, k)) this.enterFn(g, v, from, [[]], d);
  }
  private storeInto(v: number, k: string, s: number, from?: Holder): void {
    for (const g of this.accessors("setters", v, k)) this.enterFn(g, v, from, [[s]], undefined);
    switch (this.t.store(this.vals[v]!, k)) {
      case "field": this.flow(this.to(s), this.vals[v]![0] === "arr" ? this.slot(v, k) : this.fieldOf(v, k)); return;
      // (its own property is stored where it has one)
      case "accessor": if (this.look(this.fieldOf(v, k)).length) this.flow(this.to(s), this.fieldOf(v, k)); return;
      case "length": this.coerce(this.to(s)); return;
      case "throws": return;
      case "unknown": this.gap(`storing .${k} on ${this.name(v)}`);
    }
  }
  /** All that is kept there becomes a primitive. */
  private coerce(h: Holder): void {
    for (const v of this.look(h)) if (!plain(this.vals[v]!) && !this.coerced.origins.has(v)) {
      this.put(this.coerced, v, h);
      this.wake({ x: 0, ...this.told(), value: v, waits: false });      // (what runs then is told of where that was first asked)
    }
  }
  private primitive(v: number): void {
    if (this.vals[v]![0] === "arr") for (const h of this.every(v)) this.coerce(h);
    if (bag(this.vals[v]!)) { this.invoke(v, null, "toString", [[]], undefined); this.invoke(v, null, "valueOf", [[]], undefined); }
  }
  /** Function `g`, made in context `e`, is called with `self` for `this`; `n` is null where no instruction calls it. Gives
   *  where its result stands. */
  private enter(n: number | null, g: number, e: number, self: number, from: Holder | undefined, [fixed, more]: Args, d: number | undefined): Holder {
    const fn = this.p.fns[g]!, { params, rest } = fn, y = this.context(n, g, e, self), ret = this.in(y, fn.ret);
    this.put(this.in(y, fn.self), self, from);
    params.forEach((q, j) => { const a = fixed[j]; if (a === undefined) this.put(this.in(y, q), this.flat[0]!); else this.flow(this.to(a), this.in(y, q)); });
    const others = more === undefined ? [] : this.arrays(this.to(more));
    for (const u of others) params.slice(fixed.length).forEach((q, j) => { for (const h of this.there(u, String(j))) this.flow(h, this.in(y, q)); });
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
    const a = this.vals[u]!, any = this.elemsOf(t);
    for (const w of a[0] === "outside" ? this.outside : (a[0] === "const" || a[0] === "prim") && a[1] === "str" ? [this.val(["prim", "str"])] : []) this.put(any, w);
    if (a[0] === "obj" || a[0] === "arr") this.flow(this.elemsOf(u), any);
    for (const [k, h] of this.all(this.field, u)) if (!but.includes(k)) this.flow(h, this.fieldOf(t, k));
    for (const [k, h] of this.all(this.getters, u)) if (!but.includes(k)) for (const g of this.look(h)) { const r = this.enterFn(g, u, from, [[]], undefined); if (r) this.flow(r, this.fieldOf(t, k)); }
    for (const [k, h] of this.all(this.setters, u)) if (!but.includes(k) && this.look(h).length) this.put(this.fieldOf(t, k), this.flat[0]!);
  }
  /** The constructor that makes an instance of the class runs on it. */
  private construct(c: number, v: number, n: number, args: Args, from?: Holder): void {
    const h = this.t.ctor(c);
    if (h) for (const e of this.look(this.evalsOf(h[0]))) this.enter(n, h[1], e, v, from, args, undefined);
  }
  private invoke(v: number, n: number | null, k: string, args: Args, d: number | undefined, from?: Holder): void {
    const a = this.vals[v]!;
    for (const h of this.held(v, k)) for (const w of this.look(h)) {
      const b = this.vals[w]!;
      if (b[0] === "fn") this.enter(n, b[1], b[2], v, from, args, d); else if (b[0] === "outside") this.gap(`calling .${k} of ${this.name(v)}, which the library made`);
    }
    if (this.accessors("getters", v, k).length) this.gap(`calling what the accessor .${k} of ${this.name(v)} gives`);
    const m = a[0] === "inst" ? this.t.method(a[1], k) : undefined;
    if (m) for (const e of this.look(this.evalsOf(m[0]))) this.enter(n, m[1], e, v, from, args, d);
    const gives = (vs: number[]): void => { if (d !== undefined) for (const w of vs) this.put(this.to(d), w); };
    switch (this.t.invoke(a, k)) {
      case "throws": return;
      case "prim": this.needsPlain(args, `given to the library's .${k}()`); gives(this.flat); return;
      case "self": if (d !== undefined) this.put(this.to(d), v, from); return;
      case "plain": this.needsPlain(args, `given to .${k}() of something from outside`); gives(this.outside); return;
      case "unknown": this.gap(`calling .${k}() of ${this.name(v)}`);
    }
  }
  private passes(v: number, t: Test, truth: boolean): boolean {
    const a = this.vals[v]!;
    switch (t[0]) {
      case "inst": return this.at(t[1]).some((e) => this.t.mayInst(a, this.vals[e]!, truth));
      case "has": return this.t.mayHave(a, t[1], truth) || (truth && (this.kept(v, t[1]).some((h) => this.look(h).length > 0) || this.accessors("getters", v, t[1]).length > 0 || this.accessors("setters", v, t[1]).length > 0));
      case "arr": return mayArr(a, truth);
      case "typeof": return mayTypeof(a, t[1], truth);
      case "tag": {
        const es = this.at(t[2]), is = (w: number): boolean => es.some((e) => mayEq(this.vals[w]!, this.vals[e]!, truth));
        // (what a getter gives this time is not what it gave when it was asked)
        let may = this.accessors("getters", v, t[1]).length > 0;
        this.reading(v, t[1], (w) => { may ||= is(w); }, (h) => { may ||= this.look(h).some(is); });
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
      case "op":
        this.put(this.to(i[1]), this.val(["prim", "num"]));
        for (const a of i[2]) for (const v of this.at(a)) {
          if (mayBig(this.vals[v]!)) this.put(this.to(i[1]), this.val(["prim", "other"]));
          if (i[3] && mayStr(this.vals[v]!)) this.put(this.to(i[1]), this.val(["prim", "str"]));
        }
        return;
      case "fn": this.put(this.to(i[1]), this.val(["fn", i[2], x])); return;
      case "cls":
        this.add(this.evalsOf(i[2]), x);
        this.put(this.to(i[1]), this.val(["cls", i[2]]));
        if (i[3] !== null) for (const v of this.at(i[3])) { const a = this.vals[v]!; if (a[0] !== "cls" || a[1] !== this.p.classes[i[2]]!.parent) this.gap(`extending ${this.name(v)}`); }
        return;
      case "obj": this.put(this.to(i[1]), this.val(["obj", this.site()])); return;
      case "arr": this.put(this.to(i[1]), this.val(["arr", this.site()])); return;
      case "outside": case "lib":
        if (i[0] === "lib") this.needsPlain([i[2]], "given to a function of the library");
        for (const v of this.outside) this.put(this.to(i[1]), v);
        return;
      case "copy": this.flow(this.to(i[2]), this.to(i[1])); return;
      case "assume": {
        const s = this.to(i[2]), d = this.to(i[1]), t = i[3];
        for (const v of this.look(s)) {
          if (t[0] === "tag" && this.t.read(this.vals[v]!, t[1]) === "unknown") this.gap(`reading .${t[1]} of ${this.name(v)}`);
          else if (!d.origins.has(v) && this.passes(v, t, i[4])) this.put(d, v, s);
        }
        return;
      }
      case "get": { const o = this.to(i[2]); for (const v of this.look(o)) this.readInto(i[1], v, i[3], o); return; }
      case "set": { const o = this.to(i[1]); for (const v of this.look(o)) this.storeInto(v, i[2], i[3], o); return; }
      case "own": for (const v of this.at(i[2])) for (const h of this.kept(v, i[3])) this.flow(h, this.to(i[1])); return;
      case "define": for (const v of this.at(i[1])) {
        if (this.t.defines(this.vals[v]!, i[2])) this.flow(this.to(i[3]), this.vals[v]![0] === "arr" ? this.slot(v, i[2]) : this.fieldOf(v, i[2])); else this.gap(`giving ${this.name(v)} a property .${i[2]}`);
      } return;
      case "getter": case "setter": for (const v of this.at(i[1])) {
        if (!this.t.accessors(this.vals[v]!, i[2])) { this.gap(`giving ${this.name(v)} an accessor .${i[2]}`); continue; }
        const h = this.own(i[0] === "getter" ? "getters" : "setters", v, i[2]), s = this.to(i[3]);
        for (const f of this.look(s)) if (this.vals[f]![0] === "fn") this.put(h, f, s);
      } return;
      case "getSuper": {
        const d = this.to(i[1]), o = this.to(i[2]), m = this.t.method(i[3], i[4]), g = this.t.getter(i[3], i[4]);
        if (leadsToPrototype(i[4])) { this.gap(`super.${i[4]}`); return; }
        if (m) for (const e of this.look(this.evalsOf(m[0]))) this.put(d, this.val(["fn", m[1], e]));
        for (const w of this.t.member(i[3], i[4]) || !objectMembers.has(i[4]) ? this.flat.slice(0, 1) : this.outside) this.put(d, w);
        if (i[4] === "constructor") this.put(d, this.val(["cls", i[3]]));
        if (g) for (const e of this.look(this.evalsOf(g[0]))) for (const v of this.look(o)) this.enter(n, g[1], e, v, o, [[]], i[1]);
        return;
      }
      case "index": for (const v of this.at(i[2])) for (const x of this.at(i[3])) {
        const a = this.vals[x]!, d = this.to(i[1]);
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.put(d, this.flat[0]!); for (const h of a[0] === "const" ? this.there(v, a[2]) : this.every(v)) this.flow(h, d); break;
          case "key": this.put(d, this.flat[0]!); if (a[0] === "const") this.readInto(i[1], v, a[2], this.to(i[2])); else this.gap(`a property of ${this.name(v)} by a computed name`); break;
          case "char": this.put(d, this.flat[0]!); this.put(d, this.val(["prim", "str"])); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "setIndex": for (const v of this.at(i[1])) for (const x of this.at(i[2])) {
        const a = this.vals[x]!;
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.flow(this.to(i[3]), a[0] === "const" ? this.slot(v, a[2]) : this.elemsOf(v)); break;
          case "key": if (a[0] === "const") this.storeInto(v, a[2], i[3], this.to(i[1])); else this.gap(`storing a property of ${this.name(v)} by a computed name`); break;
          case "char": case "throws": break;
          case "plain": if (this.vals[v]![0] === "outside") this.gap(`storing into ${this.name(v)}`); break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "elem": for (const v of this.at(i[2])) {
        const d = this.to(i[1]);
        switch (this.t.iterate(this.vals[v]!)) {
          case "elems": this.put(d, this.flat[0]!); for (const h of this.every(v)) this.flow(h, d); break;
          case "chars": this.put(d, this.val(["prim", "str"])); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
          case "unknown": this.gap(`iterating over ${this.name(v)}`);
        }
      } return;
      case "putElem": for (const v of this.at(i[1])) switch (this.t.iterate(this.vals[v]!)) {
        case "elems": this.flow(this.to(i[2]), this.elemsOf(v)); break;
        case "chars": case "throws": break;
        case "plain": this.needsPlain([[i[2]]], `put into ${this.name(v)}`); break;
        case "unknown": this.gap(`adding an element to ${this.name(v)}`);
      } return;
      case "spread": for (const t of this.at(i[1])) {
        if (this.vals[t]![0] !== "arr") { this.gap(`putting elements into ${this.name(t)}`); continue; }
        const any = this.elemsOf(t);
        for (const u of this.at(i[2])) switch (this.t.iterate(this.vals[u]!)) {
          case "elems": this.put(any, this.flat[0]!); this.move(u, t, i[3], i[4]); break;
          case "chars": this.put(any, this.val(["prim", "str"])); break;
          case "plain": for (const w of this.outside) this.put(any, w); break;
          case "throws": break;
          case "unknown": this.gap(`iterating over ${this.name(u)}`);
        }
      } return;
      case "assign": { const s = this.to(i[2]); for (const t of this.at(i[1])) {
        if (this.vals[t]![0] === "obj") for (const u of this.look(s)) this.assign(t, u, i[3], s); else this.gap(`giving ${this.name(t)} what another thing has`);
      } return; }
      case "values": for (const v of this.at(i[2])) for (const h of this.every(v)) this.flow(h, this.to(i[1])); return;
      case "coerce": this.coerce(this.to(i[1])); return;
      case "call": for (const g of this.at(i[2])) {
        const a = this.vals[g]!, self = this.to(i[3]);
        if (a[0] === "fn") for (const v of this.look(self)) this.enter(n, a[1], a[2], v, self, [i[4], i[5]], i[1]);
        else if (a[0] === "outside") this.gap("calling a function that came from outside the program");
      } return;
      case "callm": { const o = this.to(i[2]); for (const v of this.look(o)) this.invoke(v, n, i[3], [i[4], i[5]], i[1], o); return; }
      case "new": for (const g of this.at(i[2])) {
        const a = this.vals[g]!;
        if (a[0] === "fn" || a[0] === "outside") this.gap(`new of ${this.name(g)}`);
        else if (a[0] === "cls") {
          const v = this.val(["inst", a[1], this.site(a[1])]);
          this.put(this.to(i[1]), v);
          for (const q of this.t.chain(a[1])) { const h = this.p.classes[q]!.init; if (h !== null) for (const e of this.look(this.evalsOf(q))) this.enter(n, h, e, v, undefined, [[]], undefined); }
          this.construct(a[1], v, n, [i[3], i[4]]);
        }
      } return;
      case "super": { const o = this.to(i[1]); for (const v of this.look(o)) this.construct(i[2], v, n, [i[3], i[4]], o); return; }
      case "throw": this.flow(this.to(i[1]), this.thrown); return;
      case "catch": this.flow(this.thrown, this.to(i[1])); for (const v of this.outside) this.put(this.to(i[1]), v); return;
      case "norule": this.gap(i[1]); return;
    }
  }
}
