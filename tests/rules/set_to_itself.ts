// `let i = i;` is an error that no text without one has: what is known of i is not looked up in what is just being noted of it, over and over again (src/lower.ts).
function inner(xs: number[]): number {
  let i = 0;
  // @ts-expect-error
  if (i < xs.length) { let i = i; return i; }
  return 1;
}
function least(xs: number[]): number {
  // @ts-expect-error
  for (let i = 0; i < xs.length; i++) { const i = Math.min(i, i); return i; }
  return 1;
}
console.log(inner([]), least([]));
export {};
