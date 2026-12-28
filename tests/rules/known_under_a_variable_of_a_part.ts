// open: 3:1, 3:132, 4:1, 4:125, 5:1, 5:135, 6:1, 6:155
// `x.a[k]` is another one when something else is stored in `x.a`, and `xs[0][k]` when that is an element.
function first(k: string, i: number): number { const xs: any = [{ a: 1 }]; if (xs[0][k] !== 1) return 0; xs[i] = { a: "s" }; const n: number = xs[0][k]; return n; }
function within(k: string): number { const o: any = { in: { a: 1 } }; if (o.in[k] !== 1) return 0; o.in = { a: "s" }; const n: number = o.in[k]; return n; }
function otherwise(k: string): number { const o: any = { in: { a: 1 } }, z = o; if (o.in[k] !== 1) return 0; z.in = { a: "s" }; const n: number = o.in[k]; return n; }
function called(k: string): number { const o: any = { in: { a: 1 } }, put = (): void => { o.in = { a: "s" }; }; if (o.in[k] !== 1) return 0; put(); const n: number = o.in[k]; return n; }
console.log(first("a", 0), within("a"), otherwise("a"), called("a"));
export {};
