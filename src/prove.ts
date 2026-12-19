// Finds a certificate: what can stand at every place, kept in every property and array, thrown and called.
//
// Not trusted. An instruction is taken up again whenever something that it has looked at has grown, until nothing grows
// any more. Where each value came from is remembered for the report. The kernel checks the result, whatever happened here.
//
// How far calls are told apart is decided here too (`context`, `site`). It is a matter of precision and of time, never of
// truth.
import type { AVal, Cert, Instr, PKind, Program, Test } from "./ir.ts";
import { Tables, bag, mayArr, mayBig, mayEq, mayStr, plain } from "./tables.ts";

/** How a value came to where it is kept: by which instruction, and from where. */
export interface Origin { f: number; n: number; from: Holder | undefined }
/** What is kept in one place, property or array: values by their numbers, as they came. */
export interface Holder {
  is: { place: number } | { field: number; key: string } | { elem: number } | undefined;
  id: number;
  values: number[];
  origins: Map<number, Origin>;
  /** Whoever has looked at it looks again when it has grown. */
  readers: Set<Step>;
}
/** An instruction in one of its contexts; or what happens when `value`, at the instruction, becomes a primitive. */
interface Step { x: number; f: number; n: number; value: number | undefined; waits: boolean }

/** An instruction for which there is no rule, and why. */
export interface Gap { f: number; n: number; why: string }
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

/** `told`: which of its function's calls it is for, roughly. `by`: the context that entered it first. `self`: the object
 *  that its method was called on. */
interface Context { f: number; around: number; depth: number; told: string; by: number; self: number | undefined; places: Map<number, Holder> }

/** Objects made inside of methods of objects made inside of methods ... are one from here on. */
const DEPTH = 2;
/** The calls of a function are told apart while its contexts have no more than so many instructions together, and so many
 *  calls in any case: hundreds of a small function's, four of a large one's. (Then as many again, more roughly.) */
const ROOM_FOR_CALLS = 1000, CALLS = 4;
/** And so many places where instances of one class are made. */
const SITES = 48;
/** What is told apart multiplies what is kept. Where that comes to so many values, the search begins again and tells
 *  nothing apart. (34,000 lines of a compiler in one file come to 7 million, all 180,000 to more than there is memory.) */
const ROOM = 10_000_000;

/** `limit`: how many values may be kept. (The tests ask for certificates that are not finished, and for little room.) */
export const prove = (p: Program, limit = Infinity, room = ROOM): Proof =>
  search(p, p.fns.map((f) => Math.max(CALLS, Math.floor(ROOM_FOR_CALLS / (f.code.length + 1)))), SITES, limit, room) ?? search(p, p.fns.map(() => 0), 0, limit, Infinity)!;
/** (What is too much is let go of before the search begins again.) */
function search(p: Program, calls: number[], places: number, limit: number, room: number): Proof | undefined {
  const s = new Prover(p, calls, places, Math.min(limit, room));
  s.run();
  return s.size < room ? s.proof() : undefined;
}

class Prover {
  private readonly p: Program;
  private readonly t: Tables;
  /** For each function how many of its calls are told apart. */
  private readonly calls: readonly number[];
  private readonly places: number;
  private readonly limit: number;
  private readonly vals: AVal[] = [];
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

  constructor(p: Program, calls: readonly number[], places: number, limit: number) {
    this.p = p;
    this.calls = calls;
    this.places = places;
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
    const cert: Cert = {
      vals: this.vals,
      ctxs: this.ctxs.map((c) => [c.f, c.around]),
      enter: [...this.enters.values()],
      site: [...this.siteOf].map(([k, s]) => { const [x, n] = k.split(" "); return [Number(x), Number(n), s]; }),
      place: this.ctxs.flatMap((c, x) => [...c.places].filter(([, h]) => full(h)).map(([q, h]): [number, number, number[]] => [x, q, list(h)])),
      field: [...this.field].flatMap(([v, m]) => [...m].filter(([, h]) => full(h)).map(([k, h]): [number, string, number[]] => [v, k, list(h)])),
      elems: [...this.elems].filter(([, h]) => full(h)).map(([v, h]): [number, number[]] => [v, list(h)]),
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
    if (i === undefined) { this.ids.set(k, (i = this.vals.length)); this.vals.push(v); }
    return i;
  }
  private holder(is: Holder["is"]): Holder { return { is, id: this.holders++, values: [], origins: new Map(), readers: new Set() }; }
  private look(h: Holder): readonly number[] { h.readers.add(this.now); return h.values; }
  private put(h: Holder, v: number, from?: Holder): void {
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
  private fieldOf(v: number, k: string): Holder {
    let m = this.field.get(v);
    if (!m) this.field.set(v, (m = new Map()));
    let h = m.get(k);
    if (!h) m.set(k, (h = this.holder({ field: v, key: k })));
    return h;
  }
  private elemsOf(v: number): Holder { let h = this.elems.get(v); if (!h) this.elems.set(v, (h = this.holder({ elem: v }))); return h; }
  /** The contexts in which the class statement runs: they have made its functions. */
  private evalsOf(c: number): Holder { let h = this.evals.get(c); if (!h) this.evals.set(c, (h = this.holder(undefined))); return h; }

  // ----- contexts -----

  private begin(f: number, around: number, depth: number, told: string, self: number | undefined): number {
    const x = this.ctxs.push({ f, around, depth, told, by: this.now.x, self, places: new Map() }) - 1;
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
  /** The context that the call enters. Calls are told apart by the instruction that calls and by who runs it, a method's
   *  also by the object; when there are too many of those, by the instruction or the object alone; then not at all. A call
   *  from inside of the same function's call stays in there. */
  private context(n: number | null, f: number, e: number, self: number): number {
    const a = this.vals[self]!, whole = a[0] === "const" ? this.val(["prim", a[1]]) : self, x = n === null ? 0 : this.now.x, k = `${x} ${n} ${f} ${e} ${whole}`;
    const known = this.enters.get(k);
    if (known) return known[5];
    const made = a[0] === "inst" ? a[2] : a[0] === "obj" ? a[1] : undefined, object = made === undefined ? undefined : whole;
    let y: number | undefined;
    for (let z = x; z !== 0 && y === undefined; z = this.ctxs[z]!.by) { const c = this.ctxs[z]!; if (c.f === f && c.around === e && c.self === object) y = z; }
    if (y === undefined) {
      const call = n === null ? "a conversion" : `${this.now.f} ${n}`, rough = object === undefined ? call : `of ${object}`, full = `${rough}, ${call} in ${this.ctxs[x]!.told}`;
      const key = (told: string): string => `${f} ${e} ${told}`, room = (told: string, many: number[]): boolean => this.ctxOf.has(key(told)) || many[f]! < this.calls[f]!;
      const told = room(full, this.full) ? full : room(rough, this.rough) ? rough : "";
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
    const key = of && of.size >= this.places ? `class ${c}` : depth < DEPTH ? k : `${f} ${n} in all`;
    let s = this.sites.get(key);
    if (s === undefined) { this.sites.set(key, (s = this.made.length)); this.made.push({ f, n, depth: Math.min(depth + 1, DEPTH) }); }
    if (of) this.instances.set(c!, of.add(s));
    this.siteOf.set(k, s);
    return s;
  }

  // ----- what there is no rule for -----

  private gap(why: string): void { const { f, n } = this.now; this.gaps.set(`${f} ${n} ${why}`, { f, n, why }); }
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
  private needsPlain(args: number[], what: string): void {
    for (const a of args) { const v = this.at(a).find((v) => !plain(this.vals[v]!)); if (v !== undefined) this.gap(`${this.name(v)} ${what}`); }
  }

  // ----- what the operations do -----

  /** What reading the property gives: single values, and all that is in a holder. False where there is no rule. */
  private reading(v: number, k: string, one: (w: number) => void, all: (h: Holder) => void): boolean {
    const a = this.vals[v]!, what = this.t.read(a, k);
    switch (what) {
      case "own": case "library": case "made": {
        const m = what === "own" && a[0] === "inst" ? this.t.method(a[1], k) : undefined;
        one(what === "own" ? this.flat[0]! : what === "made" && a[0] === "inst" ? this.val(["cls", a[1]]) : this.outside[0]!);
        if (m) for (const e of this.look(this.evalsOf(m[0]))) one(this.val(["fn", m[1], e]));
        all(this.fieldOf(v, k));
        return true;
      }
      case "size": one(this.flat[0]!); one(this.flat[1]!); return true;
      case "absent": one(this.flat[0]!); return true;
      case "plain": this.outside.forEach(one); return true;
      case "throws": return true;
      case "unknown": return false;
    }
  }
  private readInto(d: Holder, v: number, k: string): void {
    if (!this.reading(v, k, (w) => this.put(d, w), (h) => this.flow(h, d))) this.gap(`reading .${k} of ${this.name(v)}`);
  }
  private storeInto(v: number, k: string, s: number): void {
    switch (this.t.store(this.vals[v]!, k)) {
      case "field": this.flow(this.to(s), this.fieldOf(v, k)); return;
      case "length": this.coerce(this.to(s)); return;
      case "throws": return;
      case "unknown": this.gap(`storing .${k} on ${this.name(v)}`);
    }
  }
  /** All that is kept there becomes a primitive. */
  private coerce(h: Holder): void {
    for (const v of this.look(h)) if (!plain(this.vals[v]!) && !this.coerced.origins.has(v)) {
      this.put(this.coerced, v, h);
      this.wake({ x: 0, f: this.now.f, n: this.now.n, value: v, waits: false });      // (what runs then is told of where that was first asked)
    }
  }
  private primitive(v: number): void {
    this.coerce(this.elemsOf(v));
    if (bag(this.vals[v]!)) { this.invoke(v, null, "toString", [], undefined); this.invoke(v, null, "valueOf", [], undefined); }
  }
  /** Function `g`, made in context `e`, is called with `self` for `this`; `n` is null where no instruction calls it. */
  private enter(n: number | null, g: number, e: number, self: number, from: Holder | undefined, args: number[], d: number | undefined): void {
    const fn = this.p.fns[g]!, y = this.context(n, g, e, self);
    this.put(this.in(y, fn.self), self, from);
    fn.params.forEach((q, j) => { const a = args[j]; if (a === undefined) this.put(this.in(y, q), this.flat[0]!); else this.flow(this.to(a), this.in(y, q)); });
    if (d !== undefined) this.flow(this.in(y, fn.ret), this.to(d));
  }
  /** The constructor that makes an instance of the class runs on it. */
  private construct(c: number, v: number, n: number, args: number[], from?: Holder): void {
    const h = this.t.ctor(c);
    if (h) for (const e of this.look(this.evalsOf(h[0]))) this.enter(n, h[1], e, v, from, args, undefined);
  }
  private invoke(v: number, n: number | null, k: string, args: number[], d: number | undefined, from?: Holder): void {
    const a = this.vals[v]!;
    for (const w of this.look(this.fieldOf(v, k))) {
      const b = this.vals[w]!;
      if (b[0] === "fn") this.enter(n, b[1], b[2], v, from, args, d); else if (b[0] === "outside") this.gap(`calling .${k} of ${this.name(v)}, which the library made`);
    }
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
      case "has": return this.t.mayHave(a, t[1], truth) || (truth && this.look(this.fieldOf(v, t[1])).length > 0);
      case "arr": return mayArr(a, truth);
      case "tag": {
        const es = this.at(t[2]), is = (w: number): boolean => es.some((e) => mayEq(this.vals[w]!, this.vals[e]!, truth));
        let may = false;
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
        this.put(this.evalsOf(i[2]), x);
        this.put(this.to(i[1]), this.val(["cls", i[2]]));
        if (i[3] !== null) for (const v of this.at(i[3])) { const a = this.vals[v]!; if (a[0] !== "cls" || a[1] !== this.p.classes[i[2]]!.parent) this.gap(`extending ${this.name(v)}`); }
        return;
      case "obj": this.put(this.to(i[1]), this.val(["obj", this.site()])); return;
      case "arr": this.put(this.to(i[1]), this.val(["arr", this.site()])); return;
      case "outside": case "lib":
        if (i[0] === "lib") this.needsPlain(i[2], "given to a function of the library");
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
      case "get": for (const v of this.at(i[2])) this.readInto(this.to(i[1]), v, i[3]); return;
      case "set": for (const v of this.at(i[1])) this.storeInto(v, i[2], i[3]); return;
      case "index": for (const v of this.at(i[2])) for (const x of this.at(i[3])) {
        const a = this.vals[x]!, d = this.to(i[1]);
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.put(d, this.flat[0]!); this.flow(this.elemsOf(v), d); break;
          case "key": this.put(d, this.flat[0]!); if (a[0] === "const") this.readInto(d, v, a[2]); else this.gap(`a property of ${this.name(v)} by a computed name`); break;
          case "char": this.put(d, this.flat[0]!); this.put(d, this.val(["prim", "str"])); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "setIndex": for (const v of this.at(i[1])) for (const x of this.at(i[2])) {
        const a = this.vals[x]!;
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.flow(this.to(i[3]), this.elemsOf(v)); break;
          case "key": if (a[0] === "const") this.storeInto(v, a[2], i[3]); else this.gap(`storing a property of ${this.name(v)} by a computed name`); break;
          case "char": case "throws": break;
          case "plain": if (this.vals[v]![0] === "outside") this.gap(`storing into ${this.name(v)}`); break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "elem": for (const v of this.at(i[2])) {
        const d = this.to(i[1]);
        switch (this.t.iterate(this.vals[v]!)) {
          case "elems": this.put(d, this.flat[0]!); this.flow(this.elemsOf(v), d); break;
          case "chars": this.put(d, this.val(["prim", "str"])); break;
          case "plain": for (const w of this.outside) this.put(d, w); break;
          case "throws": break;
          case "unknown": this.gap(`iterating over ${this.name(v)}`);
        }
      } return;
      case "putElem": for (const v of this.at(i[1])) switch (this.t.iterate(this.vals[v]!)) {
        case "elems": this.flow(this.to(i[2]), this.elemsOf(v)); break;
        case "chars": case "throws": break;
        case "plain": this.needsPlain([i[2]], `put into ${this.name(v)}`); break;
        case "unknown": this.gap(`adding an element to ${this.name(v)}`);
      } return;
      case "coerce": this.coerce(this.to(i[1])); return;
      case "call": for (const g of this.at(i[2])) {
        const a = this.vals[g]!, self = this.to(i[3]);
        if (a[0] === "fn") for (const v of this.look(self)) this.enter(n, a[1], a[2], v, self, i[4], i[1]);
        else if (a[0] === "outside") this.gap("calling a function that came from outside the program");
      } return;
      case "callm": { const o = this.to(i[2]); for (const v of this.look(o)) this.invoke(v, n, i[3], i[4], i[1], o); return; }
      case "new": for (const g of this.at(i[2])) {
        const a = this.vals[g]!;
        if (a[0] === "fn" || a[0] === "outside") this.gap(`new of ${this.name(g)}`);
        else if (a[0] === "cls") {
          const v = this.val(["inst", a[1], this.site(a[1])]);
          this.put(this.to(i[1]), v);
          for (const q of this.t.chain(a[1])) { const h = this.p.classes[q]!.init; if (h !== null) for (const e of this.look(this.evalsOf(q))) this.enter(n, h, e, v, undefined, [], undefined); }
          this.construct(a[1], v, n, i[3]);
        }
      } return;
      case "super": { const o = this.to(i[1]); for (const v of this.look(o)) this.construct(i[2], v, n, i[3], o); return; }
      case "throw": this.flow(this.to(i[1]), this.thrown); return;
      case "catch": this.flow(this.thrown, this.to(i[1])); for (const v of this.outside) this.put(this.to(i[1]), v); return;
      case "norule": this.gap(i[1]); return;
    }
  }
}
