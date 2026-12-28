// open: 3:1, 3:132, 4:1, 4:125
// `x.a[k]` is another one when something else is stored in `x.a`, and `xs[0][k]` when that is an element.
function first(k: string, i: number): number { const xs: any = [{ a: 1 }]; if (xs[0][k] !== 1) return 0; xs[i] = { a: "s" }; const n: number = xs[0][k]; return n; }
function within(k: string): number { const o: any = { in: { a: 1 } }; if (o.in[k] !== 1) return 0; o.in = { a: "s" }; const n: number = o.in[k]; return n; }
console.log(first("a", 0), within("a"));
export {};
