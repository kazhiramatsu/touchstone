// open: 4:109, 5:129, 6:134, 7:147
// The same, where one of them gets what is no index of an array.
export {};
function below(xs: string[]): void { let i = 0, j = i; for (let n = 0; n < 5 && i < xs.length; n++) { const x: string = xs[i]!; console.log(x); i = j; j = j - 1; } }
function between(xs: string[], q: number): void { let i = 0, j = 0, k = 0; for (let n = 0; n < 5 && i < xs.length; n++) { const x: string = xs[i]!; console.log(x); i = j; j = k; k = q; } }
function lengths(xs: string[], o: { length: number }): void { let i = 0, j = 0; for (let n = 0; n < 5 && i < xs.length; n++) { const x: string = xs[i]!; console.log(x); i = j; j = n < 2 ? i : o.length; } }
function closures(xs: string[]): void { let i = 0, j = 0; const g = (): void => { j = -1; }; for (let n = 0; n < 5 && i < xs.length; n++) { const x: string = xs[i]!; console.log(x); i = j; if (n > 2) g(); } }
for (const f of [below, (xs: string[]): void => between(xs, 0.5), (xs: string[]): void => lengths(xs, { length: 0.5 }), closures]) f(["a", "b", "c"]);
