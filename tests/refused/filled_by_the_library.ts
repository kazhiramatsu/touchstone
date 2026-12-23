// no rule: 3:1
// `Array.from` puts its elements on what the function makes that is its `this`: here on what all functions inherit from.
const f: any = function (): any { return Object.getPrototypeOf(f); };
try { Array.from.call(f, [1] as any); } catch { }
console.log(f[0]);
