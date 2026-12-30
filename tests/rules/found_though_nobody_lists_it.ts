// open: 6:38
// `Object.hasOwn` finds what no list of the names has: what has been defined without saying that it is to be listed.
const c = String("c");
const SIZES = { a: 1, b: 2 };
Object.defineProperty(SIZES, "c", { value: 3 });
if (Object.hasOwn(SIZES, c)) { const n: "a" | "b" = c as any; console.log(n); }
export {};
