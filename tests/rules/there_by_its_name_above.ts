// open: 4:23, 5:23
// What stands above it may be undefined, where one thing is made the prototype of another.
const key = ["a"].join(""), up: Record<string, number | undefined> = { a: undefined }, o: Record<string, number> = Object.create(up);
if (key in o) { const n: number = o[key]!; console.log(n); }
if ("a" in o) { const n: number = o["a"]!; console.log(n); }
