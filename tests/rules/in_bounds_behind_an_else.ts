// What stands behind an `if` with an `else if`, one side of which is left each time, is reached with neither of the two asked for.
let holes = 0;
function both(xs: number[], ys: number[]): void {
  for (let i = 0; i < 5; i++) { if (i >= xs.length) continue; else if (i >= ys.length) continue; const p: number = xs[i]!, q: number = ys[i]!; if (p === undefined || q === undefined) holes++; }
}
both([1, 2, 3], [1, 2, 3, 4]); console.log(holes);
