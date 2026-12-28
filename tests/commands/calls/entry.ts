// From where each function is called, whatever it is called by there. (The file begins with the mark that some editors put there.)
import half, { Under, given, handed, twice } from "./under.ts";
class Over extends Under { constructor(size: number) { super(size); } }
class Same extends Under { }
const é = "𝒳", by = twice, one = new Over(1), two = new Same(2);
console.log(é, by(half(3)), [1, 2].map(twice), twice.call(null, 4), twice.apply(null, [5]), twice.bind(null, 6)(), Reflect.apply(twice, null, [7]));
one.big = true; two.big ||= one.big;
console.log(`${one}`, given`a${1}b`, [...two]);
const { big } = two, later = new Map([[1, twice]]);
later.forEach((f, n) => { console.log(f(n), big); });
JSON.parse("[]", handed);
(JSON.parse("[]") as any[]).push(handed);
JSON.parse(...(["[]"] as const), handed);
Promise.reject(1).catch(handed);
