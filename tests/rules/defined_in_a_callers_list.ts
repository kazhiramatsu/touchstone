// open: 4:1, 4:1, 4:23, 4:58, 4:115, 4:120
// as a library
// What `Object.defineProperty` gives a list may stand behind its end, whatever says the name.
export function named(xs: string[], k: string): string { Object.defineProperty(xs, k, { value: "a" }); for (const x of xs) return x; return ""; }
console.log(named([], "1"));
