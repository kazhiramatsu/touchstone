// What `===` lets through is one of those at the other place: of things that literals have made each itself, whichever came there first. (There are more than a few, or the prover would look at each by itself.)
interface Pair { n: number }
type Some = Pair | string | undefined;
class Made { n: number; constructor(n: number) { this.n = n; } }
const a: Pair = { n: 1 }, b: Pair = { n: 2 }, made = new Made(12);
const xs: Some[] = [a, { n: 4 }, { n: 5 }, { n: 6 }, { n: 7 }, { n: 8 }, { n: 9 }, { n: 10 }, { n: 11 }, made, "text"];
const ys: Pair[] = [a, { n: 14 }, { n: 15 }, { n: 16 }, { n: 17 }, { n: 18 }, { n: 19 }, { n: 20 }, { n: 21 }];
const later = <T>(n: number, p: T): T => (n > 0 ? later(n - 1, p) : p);
for (const x of xs) for (const y of ys) if (x === y) console.log("x", x.n);
for (const x of xs) for (const y of ys) if (y === x) console.log("y", x.n);
ys.push(later(3, made));
const c: Pair = { n: 3 };
ys.push(later(6, b), c);
xs.push(later(9, b), later(2, c));
for (const x of xs) for (const y of ys) if (x === y) console.log("all", x.n);
