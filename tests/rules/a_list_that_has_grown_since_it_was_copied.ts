// open: 6:21, 6:37
// The list is copied only when something is to be changed, and has become longer since then: what is put where the longer one ends leaves holes in the copy.
function longer(ys: string[], n: number): void {
  let r: string[] | undefined;
  for (let i = 0; i < ys.length; i++) { if (i === n) { r = ys.slice(); grow(ys); continue; } if (i === n + 1) continue; if (r !== undefined) r[i] = "q"; }
  if (r) for (const x of r) { const c: string = x; console.log(c); }
}
function grow(ys: string[]): void { ys.push("y", "z", "u"); }
longer(["a", "b", "c"], 2);
function same(ys: string[], n: number): void {
  let r: string[] | undefined;
  for (let i = 0; i < ys.length; i++) { if (i === n) { if (r === undefined) r = ys.slice(); r[i] = "q"; } }
  if (r) for (const x of r) { const c: string = x; console.log(c); }
}
same(["a", "b", "c"], 2);
export {};
