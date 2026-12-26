// open: 5:14, 5:37
class T { constructor(readonly id: number) {} }
class Sig { protected t: T | undefined = new T(1); get self(): T | undefined { return this.t; } }
class Once extends Sig { override get self(): T | undefined { const t = this.t; this.t = undefined; return t; } }
function use(t: T): number { return t.id; }
export function f(s: Sig): number { return s.self !== undefined ? use(s.self) : 0; }
f(new Sig()); try { f(new Once()); } catch { /* */ }
