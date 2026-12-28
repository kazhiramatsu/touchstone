// no rule: 3:1
// So does `Array.of`, whoever calls it, and by whatever name.
const f: any = function (): any { return Object.getPrototypeOf(f); }, others: any = { of: Array.of }, of: any = others.of;
try { of.call(f, 1); } catch { }
console.log(f[0]);
