// no rule: 3:1
// So does `Array.of`, whoever calls it.
const f: any = function (): any { return Object.getPrototypeOf(f); }, of: any = Array.of;
try { of.call(f, 1); } catch { }
console.log(f[0]);
