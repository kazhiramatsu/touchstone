// no rule: 5:80
// A trap that is told a name stores under it on another proxy, and that one's trap on an array: the name may be one that every array has.
class A { a = 1; }
const ys: any = [new A()];
const two: any = new Proxy({}, { defineProperty(_: any, k: any, d: any): any { ys[k] = d.value; return true; } });
const three: any = new Proxy({}, { get(_: any, k: any): any { Object.defineProperty(two, k, { value: 1, configurable: true }); return undefined; } });
try { [...three]; } catch { }
console.log(ys.length);
