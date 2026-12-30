// What is the same as another thing is of the type of that as well, where this one's own tells less.
interface Pair { n: number }
const f = (x: Pair | string | undefined, y: Pair): number => (x === y ? x.n : 0);
const g = (x: Pair | null, y: Pair): Pair => { if (x !== y) return y; return x; };
const both = (x: Pair | string | null, y: Pair | number | null): number => (x === y && x !== null ? x.n : 0);
const first = (xs: readonly (Pair | string)[], y: Pair): number => { for (const x of xs) if (y === x) return x.n; return 0; };
const one = (x: string | number, y: string): string => { switch (x) { case y: return x; default: return y; } };
const known = (x: unknown, y: number): number => { if (x !== y) return 0; return x.toFixed().length; };
let now: Pair = { n: 1 };
const again = (x: Pair | string): number => { if (x === (now = { n: 2 })) return x.n; if (now === x) { now = { n: 3 }; return x.n; } return 0; };
console.log(f(now, now), f("a", now), f(undefined, { n: 2 }), g(null, now), g(now, now), both(now, now), both("b", 1), both(null, null));
console.log(first(["c", now], now), one("d", "d"), one(1, "e"), known(1, 1), known("1", 1), again(now), again("f"));
