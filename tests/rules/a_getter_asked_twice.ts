// open:
class T { constructor(readonly id: number) {} }
class Extra { self: T | undefined = undefined; }
class Sig { private extra: Extra | undefined = undefined;
  get self(): T | undefined { const e = this.extra; return e === undefined ? undefined : e.self; }
  set self(t: T | undefined) { if (this.extra === undefined) this.extra = new Extra(); this.extra.self = t; } }
function use(t: T): number { return t.id; }
export function f(s: Sig): number { return s.self !== undefined ? use(s.self) : 0; }
export function g(s: Sig): number { if (s.self === undefined) return 0; const n = 1; return n + use(s.self); }
const s = new Sig(); f(s); g(s); s.self = new T(1); f(s); g(s);
