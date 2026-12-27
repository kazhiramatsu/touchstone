// open:
class T { n = 1; }
class Rare { t: T | undefined = undefined; }
class S { private rare: Rare | undefined = undefined;
  get t(): T | undefined { const r = this.rare; return r === undefined ? undefined : r.t; }
  set t(v: T | undefined) { if (this.rare === undefined) this.rare = new Rare(); this.rare.t = v; } }
export function of(s: S): T { if (s.t === undefined) { s.t = new T(); } return s.t; }
of(new S());
