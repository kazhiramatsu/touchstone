// Proxies that the program makes and that nobody else gets hold of. Such a one is an object that knows what it stands for (BEHIND) and whom it
// asks (ASKS). The lowering splits what it is written for: where one of these may be read, stored into or asked, its trap is called with what
// the language hands it, and where the handler has none the same is done with the target. Whatever else is done with one has no rule here: it
// is gathered at `lost`, and where that holds anything the program is lowered once more, with every proxy taken for something from outside
// (`proxied` in src/library.ts).

import type ts from "typescript";
import { ASKS, BEHIND, CUSTOM, NUMBERED, SYMBOLS, TO_PRIMITIVE, TO_STRING_TAG, type Instr, type Test } from "./ir.ts";

/** What a property is called: by a name that is written out, or by what stands at a place. */
export type Key = { name: string } | { at: number };

export interface Host {
  emit(i: Instr, n: ts.Node): void;
  temp(n: ts.Node): number;
  shape(keys: string[]): number;
  /** Where every proxy goes that comes where there is no rule for it. */
  lost(): number;
  /** A function that is the getter of one under this name, which the kernel calls where it asks for that by itself; and one that nobody calls. */
  reads(k?: string): number;
  /** The names that the types of those tell of which the program makes proxies of. */
  names: ReadonlySet<string>;
  /** The function whose code is being written. */
  within(): number;
}

/** What has no rule where a proxy has come to `lost`. */
export const HANDED_ON = "a proxy that is handed on, or what it stands for";
const NAMED: ReadonlySet<string> = new Set([...SYMBOLS.values(), CUSTOM]);
/** These say something of what an object has or inherits, which a proxy's handler may answer in any way each time. */
const ASKING_IT: ReadonlySet<string> = new Set(["inst", "has", "tag", "number", "prop", "unsaid"]);
/** What is asked of whatever becomes a text or a number. */
export const ASKED_FOR_A_TEXT: readonly string[] = ["toString", "valueOf", TO_PRIMITIVE, TO_STRING_TAG];
/** What is done with the thing at these positions has no rule for a proxy. */
const WITHOUT: Readonly<Record<string, readonly number[]>> = {
  own: [2], accessor: [2], relink: [1, 2], elem: [2], putElem: [1], spread: [1, 2], assign: [1, 2], values: [2],
};

/** Where there are more names than that none is told apart. */
const NAMES = 24;

export class Proxies {
  private readonly host: Host;
  constructor(host: Host) { this.host = host; }

  private test(n: ts.Node, q: number, t: Test, truth: boolean, d = this.host.temp(n)): number { this.host.emit(["assume", d, q, t, truth], n); return d; }
  /** The proxies among what stands there, and all else. */
  those(n: ts.Node, q: number): number { return this.test(n, q, ["born", ASKS], true); }
  others(n: ts.Node, q: number): number { return this.test(n, q, ["born", ASKS], false); }
  /** For what is done with that there is no rule if it is a proxy. */
  lose(n: ts.Node, q: number): void { this.test(n, q, ["born", ASKS], true, this.host.lost()); }
  loseAll(n: ts.Node, args: readonly (number | undefined)[], more?: number): void {
    for (const q of args) if (q !== undefined) this.lose(n, q);
    if (more !== undefined) { const each = this.host.temp(n); this.host.emit(["elem", each, more], n); this.lose(n, each); }
  }
  /** One of a function is called wherever that would be, and there is no rule for its trap. Does this call what stands there, or is it put where the
   *  kernel calls it by itself? */
  loseCalled(n: ts.Node, q: number): void {
    const p = this.those(n, q);
    this.test(n, p, ["there", this.test(n, this.behind(n, p), ["typeof", "function"], true)], true, this.host.lost());
  }
  private own(n: ts.Node, p: number, k: string): number { const d = this.host.temp(n); this.host.emit(["own", d, p, k], n); return d; }
  /** What a trap is told of the name: a text or a symbol. */
  key(n: ts.Node, k: Key): number {
    const d = this.host.temp(n);
    if ("name" in k) {
      if (k.name === NUMBERED) this.host.emit(["prim", d, "sym"], n); else this.host.emit(["const", d, NAMED.has(k.name) ? "sym" : "str", k.name], n);
      return d;
    }
    for (const t of ["string", "symbol"]) this.test(n, k.at, ["typeof", t], true, d);
    // (whatever else it is becomes a text)
    const text = this.host.temp(n);
    this.host.emit(["prim", text, "str"], n);
    this.test(n, text, ["there", this.test(n, this.test(n, k.at, ["typeof", "string"], false), ["typeof", "symbol"], false)], true, d);
    return d;
  }
  /** The trap is called, for the handler and with the target before all else. Where there is none (`silent`) the target is asked itself. */
  ask(n: ts.Node, p: number, trap: string, args: readonly number[]): { gives: number; silent: number } {
    const { emit, temp } = this.host, by = this.own(n, p, ASKS), f = temp(n), gives = temp(n);
    emit(["get", f, by, trap], n);
    this.loseCalled(n, f);
    emit(["call", gives, this.test(n, f, ["typeof", "function"], true), by, [this.own(n, p, BEHIND), ...args]], n);
    return { gives, silent: this.test(n, p, ["there", this.test(n, f, ["truthy"], false)], true) };
  }
  behind(n: ts.Node, p: number): number { return this.own(n, p, BEHIND); }

  /** `new Proxy(to, by)`. The type says under which names one may ask it for something. */
  make(n: ts.Node, d: number, to: number, by: number, names: readonly string[]): void {
    const { emit, temp, shape, lost, reads, within } = this.host;
    emit(["obj", d, shape([ASKS, BEHIND, ...names])], n);
    emit(["define", d, BEHIND, to], n);
    emit(["define", d, ASKS, by], n);
    this.lose(n, to);
    this.lose(n, by);
    // (nobody knows what one from outside does, and what is stored in a prototype everything finds)
    const own = this.test(n, to, ["made", "typed"], false);
    for (const t of ["numbers", "outside", "prototype"] as const) this.test(n, own, ["made", t], true, lost());
    // (whether it keeps to a type is asked of what stands there and of its getters. The traps run for that as if it were read)
    for (const k of names) {
      const g = temp(n);
      emit(["fn", g, reads(k)], n);
      emit(["getter", d, k, g], n);
      emit(["call", temp(n), g, d, []], n);
    }
    for (const k of ASKED_FOR_A_TEXT) { const g = temp(n); emit(["fn", g, reads(k)], n); emit(["getter", d, k, g], n); }
    this.made.push({ n, d, names, within: within() });
  }
  private readonly made: { n: ts.Node; d: number; names: readonly string[]; within: number }[] = [];
  /** Under the other names that the program's types tell of nobody says what they give: whatever asks for one of those has no answer. */
  close(names: ReadonlySet<string>, writing: (f: number, write: () => void) => void): void {
    const { emit, temp, reads } = this.host;
    for (const { n, d, names: own, within } of this.made) writing(within, () => {
      const g = temp(n);
      emit(["fn", g, reads()], n);
      for (const k of names) if (!own.includes(k)) emit(["getter", d, k, g], n);
    });
  }

  /** What stands between the brackets becomes a text where something is asked for it, before any trap runs. */
  private spell(n: ts.Node, k: Key, of: number): void { if ("at" in k) this.host.emit(["coerce", this.test(n, k.at, ["there", of], true)], n); }
  /** What o gives under the name, for `to` where that is not o itself (`Reflect.get(o, k, to)`). */
  read(n: ts.Node, d: number, o: number, k: Key, to?: number): void {
    const { emit } = this.host, p = this.those(n, o), { gives, silent } = this.ask(n, p, "get", [this.key(n, k), to ?? p]);
    this.spell(n, k, p);
    emit(["copy", d, gives], n);
    this.found(n, d, this.behind(n, silent), k, to ?? silent);
    if (to !== undefined) this.found(n, d, this.others(n, o), k, to);
  }
  /** What becomes a text asks it for this method. That of every object gives a text, and asks for no more than the tag, for which there is a getter of
   *  its own (ASKED_FOR_A_TEXT); a list, a date or a function has another, and calls more. */
  method(n: ts.Node, d: number, p: number, k: "toString" | "valueOf"): void {
    const { gives, silent } = this.ask(n, p, "get", [this.key(n, { name: k }), p]), t = this.behind(n, silent), plain = this.test(n, t, ["made", "literal"], true);
    this.host.emit(["copy", d, gives], n);
    this.found(n, d, this.test(n, t, ["made", "literal"], false), { name: k }, silent);
    this.host.emit(["own", d, this.above(n, plain), k], n);
    this.host.emit(["call", d, this.accessors(n, plain, { name: k }, true), silent, []], n);
  }
  /** What t has under the name or inherits, where a getter runs for something else. */
  private found(n: ts.Node, d: number, t: number, k: Key, self: number): void {
    const { emit } = this.host, runs = (t: number, k: Key): void => emit(["call", d, this.accessors(n, t, k, true), self, []], n);
    if ("name" in k) { emit(["get", d, t, k.name], n); runs(t, k); return; }
    const rest = this.spelled(n, d, t, k.at, runs);
    emit(["index", d, t, rest], n);
    runs(this.test(n, t, ["there", rest], true), { at: rest });
  }
  /** `o[i]`: where i is one of the names that a trap is most often told, it is read as it is by that name, for what is made with it has it. (By a
   *  name that is worked out there may be nothing.) Gives what else i may be. (`also`: what is done besides with those of o that are asked for the name.) */
  private spelled(n: ts.Node, d: number, o: number, i: number, also?: (o: number, k: Key) => void): number {
    const { emit, temp, names } = this.host;
    if (names.size <= NAMES) for (const k of names) {
      const text = temp(n);
      emit(["const", text, "str", k], n);
      const asked = this.test(n, o, ["there", this.test(n, i, ["same", text], true)], true);
      emit(["get", d, asked, k], n);
      also?.(asked, { name: k });
      i = this.test(n, i, ["same", text], false);
    }
    return i;
  }
  /** For each of the names that a trap is most often told: what of o has something under it, and what has not. */
  named(n: ts.Node, o: number): { text: number; has: number; lacks: number }[] {
    return this.host.names.size > NAMES ? [] : [...this.host.names].map((k) => {
      const text = this.host.temp(n);
      this.host.emit(["const", text, "str", k], n);
      return { text, has: this.test(n, o, ["has", k], true), lacks: this.test(n, o, ["has", k], false) };
    });
  }
  /** The getters, or the setters, that something finds there. (What whoever calls a library hands over has none: that is taken for granted.) */
  private accessors(n: ts.Node, t: number, k: Key, get: boolean): number {
    const f = this.host.temp(n);
    this.host.emit(["accessor", f, this.above(n, this.test(n, t, ["made", "typed"], false)), "name" in k ? k.name : null, get], n);
    return f;
  }
  /** With t what it inherits from, but for what everything does. */
  private above(n: ts.Node, t: number): number {
    const all = this.host.temp(n), up = this.host.temp(n);
    this.host.emit(["copy", all, t], n);
    this.host.emit(["protoOf", up, all], n);
    return this.test(n, up, ["made", "shared"], false, all);
  }
  /** `o[k] = v`, for `to` where that is not o itself (`Reflect.set(o, k, v, to)`): a setter runs for that, and where there is none it gets the value. */
  write(n: ts.Node, o: number, k: Key, v: number, to?: number): void {
    const { emit, temp } = this.host, p = this.those(n, o), { silent } = this.ask(n, p, "set", [this.key(n, k), v, to ?? p]), t = temp(n), self = to ?? silent;
    this.spell(n, k, to === undefined ? p : o);
    emit(["copy", t, this.behind(n, silent)], n);
    if (to !== undefined) emit(["copy", t, this.others(n, o)], n);
    emit(["call", temp(n), this.accessors(n, t, k, false), self, [v]], n);
    this.ask(n, this.those(n, self), "getOwnPropertyDescriptor", [this.key(n, k)]);
    this.define(n, self, k, v);
  }
  /** o gets the value under the name, whatever it inherits. */
  define(n: ts.Node, o: number, k: Key, v: number): void {
    const { emit, temp } = this.host, said = temp(n);
    emit(["obj", said], n);
    emit(["define", said, "value", v], n);
    for (const flag of ["writable", "enumerable", "configurable"]) { const q = temp(n); emit(["prim", q, "bool"], n); emit(["define", said, flag, q], n); }
    const t = temp(n);
    emit(["copy", t, this.behind(n, this.ask(n, this.those(n, o), "defineProperty", [this.key(n, k), said]).silent)], n);
    emit(["copy", t, this.others(n, o)], n);
    // (what a list, or something of somebody else's, does with it is said by a store)
    const listed = temp(n);
    let rest = t;
    for (const q of [["arr"], ["made", "numbers"], ["made", "outside"]] as Test[]) { this.test(n, rest, q, true, listed); rest = this.test(n, rest, q, false); }
    emit("name" in k ? ["set", listed, k.name, v] : ["setIndex", listed, k.at, v], n);
    emit("name" in k ? ["define", rest, k.name, v] : ["defineIndex", rest, k.at, v], n);
  }
  /** What something keeps under one of these the kernel calls where that becomes a text. */
  private asText(n: ts.Node, k: string, v: number): void { if (ASKED_FOR_A_TEXT.includes(k)) this.loseCalled(n, v); }
  /** What the instruction does with proxies, and what is left of it for all else. (Not where it asks for what only the rules here keep.) */
  beside(i: Instr, n: ts.Node): Instr {
    const { emit, temp } = this.host, but = (at: number): Instr => (i as readonly unknown[]).with(at, this.others(n, i[at] as number)) as unknown as Instr;
    const kept = (k: string): boolean => k.startsWith("\ue001") && !NAMED.has(k) && k !== NUMBERED;
    switch (i[0]) {
      case "get": if (!kept(i[3])) this.read(n, i[1], i[2], { name: i[3] }); return but(2);
      case "index": {
        this.read(n, i[1], i[2], { at: i[3] });
        const o = this.others(n, i[2]);
        return i[4] ? ["index", i[1], o, i[3], true] : ["index", i[1], o, this.spelled(n, i[1], o, i[3])];
      }
      case "callm": {
        if (kept(i[3])) return but(2);
        const f = temp(n), all = but(2) as Extract<Instr, readonly ["callm", ...unknown[]]>;
        this.read(n, f, i[2], { name: i[3] });
        emit(["call", i[1], f, this.those(n, i[2]), ...(i.slice(4) as [number[], number?])], n);
        emit(["get", f, all[2], i[3]], n);
        this.loseCalled(n, f);
        return all;
      }
      case "callSuper": { const f = temp(n); emit(["getSuper", f, i[2], i[3], i[4]], n); this.loseCalled(n, f); return i; }
      case "call": case "new": this.loseCalled(n, i[2]); return i;
      case "getter": case "setter": case "accessorIndex": {
        this.lose(n, i[1]);
        this.loseCalled(n, i[3]);
        // (and so is what a getter gives for one of these names)
        if (i[0] === "accessorIndex" ? i[4] : i[0] === "getter" && ASKED_FOR_A_TEXT.includes(i[2])) { const f = temp(n); emit(["call", f, i[3], i[1], []], n); this.loseCalled(n, f); }
        return i;
      }
      case "set": this.asText(n, i[2], i[3]); if (!kept(i[2])) this.write(n, i[1], { name: i[2] }, i[3]); return but(1);
      case "setIndex": this.loseCalled(n, i[3]); this.write(n, i[1], { at: i[2] }, i[3]); return but(1);
      case "update": {
        const p = this.those(n, i[2]), x = temp(n), is = temp(n);
        this.read(n, x, p, { name: i[3] });
        emit(["coerce", x], n);
        emit(["bitwise", is, x, i[4], i[5]], n);
        emit(["copy", i[1], is], n);
        this.write(n, p, { name: i[3] }, is);
        return but(2);
      }
      case "preset": this.asText(n, i[2], i[3]); return i;
      case "putNamed": this.lose(n, i[1]); this.loseCalled(n, i[2]); return i;
      case "define": this.asText(n, i[2], i[3]); if (!kept(i[2])) this.define(n, this.those(n, i[1]), { name: i[2] }, i[3]); return but(1);
      case "defineIndex": this.loseCalled(n, i[3]); this.define(n, this.those(n, i[1]), { at: i[2] }, i[3]); return but(1);
      case "delete": {
        const any = temp(n);
        if (i[2] === null) for (const kind of ["str", "sym"] as const) emit(["prim", any, kind], n);
        emit(["delete", this.behind(n, this.ask(n, this.those(n, i[1]), "deleteProperty", [i[2] === null ? any : this.key(n, { name: i[2] })]).silent), i[2]], n);
        return but(1);
      }
      case "protoOf": {
        const { gives, silent } = this.ask(n, this.those(n, i[2]), "getPrototypeOf", []);
        emit(["copy", i[1], gives], n);
        emit(["protoOf", i[1], this.behind(n, silent)], n);
        return but(2);
      }
      // (that it is an object it says itself)
      case "assume": if (ASKING_IT.has(i[3][0]) && !(i[3][0] === "has" && i[3][1] === "toString")) {
          emit(["copy", i[1], this.those(n, i[2])], n);
          // (and what an object has under a name may be a proxy, of which the same is so)
          if (i[3][0] === "prop") {
            const [, k, t] = i[3], x = temp(n);
            if (t[0] === "truthy") return i;
            emit(["get", x, i[2], k], n);
            const p = this.those(n, x);
            this.test(n, i[2], ["tag", k, t[0] === "inst" ? p : this.test(n, p, ["there", this.test(n, this.behind(n, p), t, i[4])], true)], true, i[1]);
          }
        }
        // (whether it is an array, and whether it can be called, is what the target says)
        else if (i[3][0] === "arr" || i[3][0] === "typeof") { const p = this.those(n, i[2]); this.test(n, p, ["there", this.test(n, this.behind(n, p), i[3], i[4])], true, i[1]); }
        return i;
      case "lib": this.loseAll(n, i[2]); return i;
      default: for (const at of WITHOUT[i[0]] ?? []) this.lose(n, i[at] as number); return i;
    }
  }
}
