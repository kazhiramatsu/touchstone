// open: 5:111
// And in the place of the array that is gone through there may be a shorter one.
class Listed {
  xs: number[] = [1, 2];
  sum(j: string): number { let s = 0; for (let i = 0; i < this.xs.length; i++) { (this as any)[j] = []; const x: number = this.xs[i]!; s += x; } return s; }
}
console.log(new Listed().sum(["xs"].join("")));
export {};
