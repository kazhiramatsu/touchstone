// open:
class T { n = 1; }
class L { t: T | undefined = undefined; }
class P {
  private s: string | undefined = undefined;
  dir(): string { if (this.s === undefined) { this.s = String(1); } return this.s; }
}
function viaParam(l: L): T { if (l.t === undefined) l.t = new T(); return l.t; }
function viaConst(ls: L): T { const l = ls; if (l.t === undefined) l.t = make(); return l.t; }
function make(): T { return new T(); }
export const all = [viaParam(new L()), viaConst(new L()), new P().dir()];
