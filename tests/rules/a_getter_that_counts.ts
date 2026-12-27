// open: 5:14, 5:37
class T { constructor(readonly id: number) {} }
let n = 0;
class Sig { private readonly t = new T(1); get self(): T | undefined { return n++ % 2 === 0 ? this.t : undefined; } }
function use(t: T): number { return t.id; }
export function f(s: Sig): number { return s.self !== undefined ? use(s.self) : 0; }
try { f(new Sig()); } catch { /* */ }
