// Two variables that get their values from each other hold no other numbers than what is put into one of them.
export {};
function words(xs: string[]): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < xs.length) {
    const x: string = xs[i]!;
    if (x === "(") { let j = i; while (j < xs.length && xs[j]! !== ")") j++; out.push(xs.slice(i, j).join("")); i = j; }
    i++;
  }
  return out;
}
function three(xs: string[], ys: number[]): void {
  let i = 0, j = 0, k = 0;
  for (let n = 0; n < 9 && i < xs.length; n++) { const x: string = xs[i]!; console.log(x); i = j; j = k; k = ys.length; k = i; }
}
console.log(words(["a", "(", "b", ")", "c"]));
three(["a", "b"], [1]);
