// open: 4:1, 4:1, 5:1, 5:1
// as a library
// What callers have made themselves they may make shorter, or delete from, whenever code of theirs runs.
export function use(xs: string[], g: () => void): string { if (xs.length > 0) { g(); return xs[0]!; } return ""; }
export function named(o: { [k: string]: string }, g: () => void): string { if (Object.hasOwn(o, "a")) { g(); return o["a"]!; } return ""; }
const xs = ["a"], o: { [k: string]: string } = { a: "a" };
console.log(use(xs, () => { xs.pop(); }), named(o, () => { delete o["a"]; }));
