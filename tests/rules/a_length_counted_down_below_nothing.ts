// open: 3:83, 4:78, 6:83
// What was the length of a list, and has been counted down, may be -1 where it is not 0.
function other(xs: string[]): void { let n = xs.length; n--; if (n !== 0) { const c: string = xs[0]!; console.log(c); } }
function truthy(xs: string[]): void { let n = xs.length; n--; if (n) { const c: string = xs[0]!; console.log(c); } }
function above(xs: string[]): void { let n = xs.length; n--; if (n > 0) { const c: string = xs[0]!; console.log(c); } }
function two(xs: string[]): void { const n = xs.length - 2; if (n !== -1) { const c: string = xs[n]!; console.log(c); } }
for (const f of [other, truthy, above, two]) { f([]); f(["a", "b"]); }
export {};
