// open: 8:25, 8:52
class T { constructor(readonly id: number) {} }
class Extra { self: T | undefined = undefined; }
class Sig { private readonly extra = new Extra();
  get self(): T | undefined { return this.extra.self; }
  set self(t: T | undefined) { this.extra.self = t; }
  drop(): number { this.extra.self = undefined; return 1; } }
function use(n: number, t: T): number { return n + t.id; }
export function f(s: Sig): number { return s.self !== undefined ? use(s.drop(), s.self) : 0; }
const s = new Sig(); s.self = new T(1); try { f(s); } catch { /* */ }
