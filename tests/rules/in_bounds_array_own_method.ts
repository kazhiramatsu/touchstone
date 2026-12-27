// open: 10:14, 10:31, 17:31, 25:31, 36:11
// Replacing own array methods (`slice`, `indexOf`, `push`) breaks length/bound assumptions.
let holes = 0;

function badOwnSlice(): void {
  const xs: any = [1, 2, 3];
  xs.slice = () => [];
  const ys: number[] = xs.slice();
  for (let i = 0; i < xs.length; i++) ys[i] = 9;
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
}

function badOwnIndexOf(): void {
  const xs: any = [1];
  xs.indexOf = () => 5;
  xs[xs.indexOf(1)] = 9;
  for (const x of xs) { const n: number = x; if (n === undefined) holes++; }
}

function badOwnPush(): void {
  const xs: any = [];
  xs.push = () => 0;
  for (let i = 0; i < 3; i++) xs.push(1);
  for (let i = 0; i < 3; i++) xs[i] = 9;
  for (const x of xs) { const n: number = x; if (n === undefined) holes++; }
}

function wipeThis(this: any[]): void { this.length = 0; }

function badDynamicOwnPush(): void {
  const f: any = [1, 2, 3];
  const kp: any = "push";
  for (let i = 0; i < f.length; i++) {
    f[kp] = wipeThis;
    f.push(1);
    const v: number = f[i];
    if (v === undefined) holes++;
  }
}

badOwnSlice();
badOwnIndexOf();
badOwnPush();
badDynamicOwnPush();
console.log(holes);
