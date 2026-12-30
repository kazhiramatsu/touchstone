// open:
// in part: 6:7, 6:30
// as a library
// What a function of the module's own makes inherits from what stands under its `prototype`. What callers hand over does not come from there: it is none of the library's, as ever.
interface Data { n: number }
const Bare = /* @__PURE__ */ (() => {
  const C = function () {};
  C.prototype = Object.create(null);
  return C;
})() as unknown as { new (): any };
export const names = (k: string): string[] => { const o = new Bare(); o[k] = 1; return Object.keys(o); };
export const list = (p: Data | number[]): number => Array.isArray(p) ? p.length : p.n;
export const date = (p: Data | Date): number => p instanceof Date ? p.getTime() : p.n;
console.log(names("a"), list([1, 2]), list({ n: 3 }), date({ n: 4 }), date(new Date(5)));
