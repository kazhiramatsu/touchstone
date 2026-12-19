// Finds a certificate: what can stand at every place, kept in every property and array, thrown and called.
//
// Not trusted. It goes round until nothing is added, remembering where each value came from for the report. The kernel
// checks the result, whatever happened here.
import type { AVal, Cert, Instr, PKind, Program, Test } from "./ir.ts";
import { Tables, bag, mayArr, mayBig, mayEq, mayStr, plain } from "./tables.ts";

/** How a value came to a place: the instruction, and the place, property or array it was in before. */
export interface Origin { f: number; n: number; from: From | undefined }
export type From = { place: number } | { field: number; key: string } | { elem: number };

/** An instruction for which there is no rule, and why. */
export interface Gap { f: number; n: number; why: string }

export interface Proof {
  cert: Cert;
  rounds: number;
  gaps: Gap[];
  /** The values at a place, with how each first came there. */
  at(place: number): { value: AVal; id: number; origin: Origin }[];
  originIn(from: From, id: number): Origin | undefined;
}

type Holder = Map<number, Origin>;

export function prove(p: Program, places: number, limit = Infinity): Proof { return new Prover(p, places).run(limit); }

class Prover {
  private readonly p: Program;
  private readonly t: Tables;
  private readonly vals: AVal[] = [];
  private readonly ids = new Map<string, number>();
  private readonly place: Holder[];
  private readonly field = new Map<number, Map<string, Holder>>();
  private readonly elems = new Map<number, Holder>();
  private readonly thrown: Holder = new Map();
  private readonly coerced: Holder = new Map();
  private readonly runs: boolean[];
  private changed = true;
  private f = 0;
  private n = 0;
  private gaps: Gap[] | undefined;
  private readonly flat: number[];
  private readonly outside: number[];

  constructor(p: Program, places: number) {
    this.p = p;
    this.t = new Tables(p);
    this.place = Array.from({ length: places }, () => new Map());
    this.runs = p.fns.map((_, f) => f === 0);
    this.flat = [this.val(["undef"]), ...(["num", "str", "bool", "other"] as PKind[]).map((k) => this.val(["prim", k]))];
    this.outside = [this.val(["outside"]), ...this.flat];
  }

  private val(v: AVal): number {
    const k = v.join("\u0000");
    let i = this.ids.get(k);
    if (i === undefined) { this.ids.set(k, (i = this.vals.length)); this.vals.push(v); }
    return i;
  }
  private put(h: Holder, v: number, from?: From): void {
    if (h.has(v)) return;
    h.set(v, { f: this.f, n: this.n, from });
    this.changed = true;
  }
  private all(h: Holder, vs: Iterable<number>, from?: From): void { for (const v of [...vs]) this.put(h, v, from); }
  private to(d: number): Holder { return this.place[d]!; }
  private fieldOf(v: number, k: string): Holder {
    let m = this.field.get(v);
    if (!m) this.field.set(v, (m = new Map()));
    let h = m.get(k);
    if (!h) m.set(k, (h = new Map()));
    return h;
  }
  private elemsOf(v: number): Holder { let h = this.elems.get(v); if (!h) this.elems.set(v, (h = new Map())); return h; }
  private gap(why: string): void { this.gaps?.push({ f: this.f, n: this.n, why }); }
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

  run(limit: number): Proof {
    let rounds = 0;
    while (this.changed && rounds < limit) { this.changed = false; rounds++; this.round(); }
    this.gaps = [];
    const gaps = this.gaps;
    if (limit === Infinity) this.round();
    const list = (h: Holder): number[] => [...h.keys()];
    const cert: Cert = {
      vals: this.vals,
      place: this.place.map(list),
      field: [...this.field].flatMap(([v, m]) => [...m].filter(([, h]) => h.size > 0).map(([k, h]): [number, string, number[]] => [v, k, list(h)])),
      elems: [...this.elems].filter(([, h]) => h.size > 0).map(([v, h]): [number, number[]] => [v, list(h)]),
      thrown: list(this.thrown),
      coerced: list(this.coerced),
      runs: this.runs,
    };
    const holder = (from: From): Holder => ("place" in from ? this.to(from.place) : "elem" in from ? this.elemsOf(from.elem) : this.fieldOf(from.field, from.key));
    return { cert, rounds, gaps,
      at: (q) => [...this.to(q)].map(([id, origin]) => ({ value: this.vals[id]!, id, origin })),
      originIn: (from, id) => holder(from).get(id) };
  }

  private round(): void {
    this.p.fns.forEach((fn, f) => {
      if (!this.runs[f]) return;
      this.f = f;
      fn.code.forEach((i, n) => { this.n = n; this.step(i, f, n); });
    });
    for (const [v, by] of [...this.coerced]) {
      ({ f: this.f, n: this.n } = by);          // (what runs now runs where the value was first turned into a primitive)
      for (const w of this.elemsOf(v).keys()) if (!plain(this.vals[w]!)) this.put(this.coerced, w, { elem: v });
      if (bag(this.vals[v]!)) { this.invoke(v, "toString", [], undefined); this.invoke(v, "valueOf", [], undefined); }
    }
  }

  /** What reading the property gives, with where it is kept. */
  private reading(v: number, k: string): [number, From | undefined][] | undefined {
    const a = this.vals[v]!;
    switch (this.t.read(a, k)) {
      case "own": {
        const m = a[0] === "inst" ? this.t.method(a[1], k) : undefined;
        return [[this.flat[0]!, undefined], ...(m === undefined ? [] : [[this.val(["fn", m]), undefined] as [number, undefined]]),
          ...[...this.fieldOf(v, k).keys()].map((w): [number, From] => [w, { field: v, key: k }])];
      }
      case "library": case "made": return [
        [a[0] === "inst" && this.t.read(a, k) === "made" ? this.val(["cls", a[1]]) : this.outside[0]!, undefined],
        ...[...this.fieldOf(v, k).keys()].map((w): [number, From] => [w, { field: v, key: k }])];
      case "size": return [[this.flat[0]!, undefined], [this.flat[1]!, undefined]];
      case "absent": return [[this.flat[0]!, undefined]];
      case "plain": return this.outside.map((w) => [w, undefined]);
      case "throws": return [];
      case "unknown": return undefined;
    }
  }
  private readInto(d: number, v: number, k: string): void {
    const r = this.reading(v, k);
    if (!r) this.gap(`reading .${k} of ${this.name(v)}`);
    else for (const [w, from] of r) this.put(this.to(d), w, from);
  }
  private storeInto(v: number, k: string, s: number): void {
    switch (this.t.store(this.vals[v]!, k)) {
      case "field": this.all(this.fieldOf(v, k), this.to(s).keys(), { place: s }); return;
      case "length": this.coerce(s); return;
      case "throws": return;
      case "unknown": this.gap(`storing .${k} on ${this.name(v)}`);
    }
  }
  private coerce(s: number): void {
    for (const v of this.to(s).keys()) if (!plain(this.vals[v]!)) this.put(this.coerced, v, { place: s });
  }
  private needsPlain(args: number[], what: string): void {
    for (const a of args) for (const v of this.to(a).keys()) if (!plain(this.vals[v]!)) { this.gap(`${this.name(v)} ${what}`); return; }
  }
  private enter(g: number, self: number, from: From | undefined, args: number[], d: number | undefined): void {
    const fn = this.p.fns[g]!;
    if (!this.runs[g]) { this.runs[g] = true; this.changed = true; }
    this.put(this.to(fn.self), self, from);
    fn.params.forEach((q, j) => {
      const a = args[j];
      if (a === undefined) this.put(this.to(q), this.flat[0]!); else this.all(this.to(q), this.to(a).keys(), { place: a });
    });
    if (d !== undefined) this.all(this.to(d), this.to(fn.ret).keys(), { place: fn.ret });
  }
  private invoke(v: number, k: string, args: number[], d: number | undefined, from?: From): void {
    const a = this.vals[v]!;
    for (const w of [...this.fieldOf(v, k).keys()]) {
      const b = this.vals[w]!;
      if (b[0] === "fn") this.enter(b[1], v, from, args, d); else if (b[0] === "outside") this.gap(`calling .${k} of ${this.name(v)}, which the library made`);
    }
    const m = a[0] === "inst" ? this.t.method(a[1], k) : undefined;
    if (m !== undefined) this.enter(m, v, from, args, d);
    const gives = (vs: number[]): void => { if (d !== undefined) this.all(this.to(d), vs); };
    switch (this.t.invoke(a, k)) {
      case "throws": return;
      case "prim": this.needsPlain(args, `given to the library's .${k}()`); gives(this.flat); return;
      case "self": if (d !== undefined) this.put(this.to(d), v, from); return;
      case "plain": this.needsPlain(args, `given to .${k}() of something from outside`); gives(this.outside); return;
      case "unknown": this.gap(`calling .${k}() of ${this.name(v)}`);
    }
  }
  private passes(s: number, v: number, t: Test, truth: boolean): boolean {
    const a = this.vals[v]!;
    switch (t[0]) {
      case "inst": return [...this.to(t[1]).keys()].some((e) => this.t.mayInst(a, this.vals[e]!, truth));
      case "has": return this.t.mayHave(a, t[1], truth) || (truth && this.fieldOf(v, t[1]).size > 0);
      case "arr": return mayArr(a, truth);
      case "tag": {
        const r = this.reading(v, t[1]);
        if (!r) { this.gap(`reading .${t[1]} of ${this.name(v)}`); return false; }
        const es = [...this.to(t[2]).keys()];
        return r.some(([w]) => es.some((e) => mayEq(this.vals[w]!, this.vals[e]!, truth)));
      }
    }
    void s;
  }

  private step(i: Instr, f: number, n: number): void {
    const at = (q: number): number[] => [...this.to(q).keys()];
    switch (i[0]) {
      case "prim": this.put(this.to(i[1]), this.val(["prim", i[2]])); return;
      case "const": this.put(this.to(i[1]), this.val(["const", i[2], i[3]])); return;
      case "undef": this.put(this.to(i[1]), this.flat[0]!); return;
      case "op":
        this.put(this.to(i[1]), this.val(["prim", "num"]));
        for (const a of i[2]) for (const v of at(a)) {
          if (mayBig(this.vals[v]!)) this.put(this.to(i[1]), this.val(["prim", "other"]));
          if (i[3] && mayStr(this.vals[v]!)) this.put(this.to(i[1]), this.val(["prim", "str"]));
        }
        return;
      case "fn": this.put(this.to(i[1]), this.val(["fn", i[2]])); return;
      case "cls":
        this.put(this.to(i[1]), this.val(["cls", i[2]]));
        if (i[3] !== null) for (const v of at(i[3])) { const a = this.vals[v]!; if (a[0] !== "cls" || a[1] !== this.p.classes[i[2]]!.parent) this.gap(`extending ${this.name(v)}`); }
        return;
      case "obj": this.put(this.to(i[1]), this.val(["obj", f, n])); return;
      case "arr": this.put(this.to(i[1]), this.val(["arr", f, n])); return;
      case "outside": this.all(this.to(i[1]), this.outside); return;
      case "lib": this.needsPlain(i[2], "given to a function of the library"); this.all(this.to(i[1]), this.outside); return;
      case "copy": this.all(this.to(i[1]), at(i[2]), { place: i[2] }); return;
      case "assume": for (const v of at(i[2])) if (this.passes(i[2], v, i[3], i[4])) this.put(this.to(i[1]), v, { place: i[2] }); return;
      case "get": for (const v of at(i[2])) this.readInto(i[1], v, i[3]); return;
      case "set": for (const v of at(i[1])) this.storeInto(v, i[2], i[3]); return;
      case "index": for (const v of at(i[2])) for (const x of at(i[3])) {
        const a = this.vals[x]!, d = this.to(i[1]);
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.put(d, this.flat[0]!); this.all(d, this.elemsOf(v).keys(), { elem: v }); break;
          case "key": this.put(d, this.flat[0]!); if (a[0] === "const") this.readInto(i[1], v, a[2]); else this.gap(`a property of ${this.name(v)} by a computed name`); break;
          case "char": this.put(d, this.flat[0]!); this.put(d, this.val(["prim", "str"])); break;
          case "plain": this.all(d, this.outside); break;
          case "throws": break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "setIndex": for (const v of at(i[1])) for (const x of at(i[2])) {
        const a = this.vals[x]!;
        switch (this.t.index(this.vals[v]!, a)) {
          case "elem": this.all(this.elemsOf(v), at(i[3]), { place: i[3] }); break;
          case "key": if (a[0] === "const") this.storeInto(v, a[2], i[3]); else this.gap(`storing a property of ${this.name(v)} by a computed name`); break;
          case "char": case "throws": break;
          case "plain": if (this.vals[v]![0] === "outside") this.gap(`storing into ${this.name(v)}`); break;
          case "unknown": this.gap(`${this.name(v)} indexed by ${this.name(x)}`);
        }
      } return;
      case "elem": for (const v of at(i[2])) {
        const d = this.to(i[1]);
        switch (this.t.iterate(this.vals[v]!)) {
          case "elems": this.put(d, this.flat[0]!); this.all(d, this.elemsOf(v).keys(), { elem: v }); break;
          case "chars": this.put(d, this.val(["prim", "str"])); break;
          case "plain": this.all(d, this.outside); break;
          case "throws": break;
          case "unknown": this.gap(`iterating over ${this.name(v)}`);
        }
      } return;
      case "putElem": for (const v of at(i[1])) switch (this.t.iterate(this.vals[v]!)) {
        case "elems": this.all(this.elemsOf(v), at(i[2]), { place: i[2] }); break;
        case "chars": case "throws": break;
        case "plain": this.needsPlain([i[2]], `put into ${this.name(v)}`); break;
        case "unknown": this.gap(`adding an element to ${this.name(v)}`);
      } return;
      case "coerce": this.coerce(i[1]); return;
      case "call": for (const g of at(i[2])) {
        const a = this.vals[g]!;
        if (a[0] === "fn") for (const v of at(i[3])) this.enter(a[1], v, { place: i[3] }, i[4], i[1]);
        else if (a[0] === "outside") this.gap("calling a function that came from outside the program");
      } return;
      case "callm": for (const v of at(i[2])) this.invoke(v, i[3], i[4], i[1], { place: i[2] }); return;
      case "new": for (const g of at(i[2])) {
        const a = this.vals[g]!;
        if (a[0] === "fn" || a[0] === "outside") this.gap(`new of ${this.name(g)}`);
        else if (a[0] === "cls") {
          const v = this.val(["inst", a[1]]);
          this.put(this.to(i[1]), v);
          for (const q of this.t.chain(a[1])) { const h = this.p.classes[q]!.init; if (h !== null) this.enter(h, v, undefined, [], undefined); }
          const h = this.p.classes[a[1]]!.ctor;
          if (h !== null) this.enter(h, v, undefined, i[3], undefined);
        }
      } return;
      case "throw": this.all(this.thrown, at(i[1]), { place: i[1] }); return;
      case "catch": this.all(this.to(i[1]), this.thrown.keys()); this.all(this.to(i[1]), this.outside); return;
      case "norule": this.gap(i[1]); return;
    }
  }
}
