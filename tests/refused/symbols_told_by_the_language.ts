// no rule: 5:69
// A proxy's trap is told a symbol by the language, and stores under it on another proxy, whose trap puts that on an array.
class A { a = 1; }
const ys: any = [new A()];
const two: any = new Proxy({}, { set(_: any, k: any, v: any): any { ys[k] = v; return true; } });
const three: any = new Proxy({}, { get(_: any, k: any): any { two[k] = 1; return undefined; } });
try { [...three]; } catch { }
