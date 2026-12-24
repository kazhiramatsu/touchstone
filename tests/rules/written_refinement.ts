// open: 28:1, 32:10, 34:1, 39:10, 45:11, 45:22, 50:1, 53:15, 53:26, 58:1, 61:10
// Straight-line local assignment refinement (`refineWritten`): `x = rhs; use(x);` narrows `x` to `rhs` until next write.
class Box { v: number; constructor(v: number) { this.v = v; } }
class Other { w: string = "o"; }
function okAfterWrite(): number {
  let x: Box | undefined;
  x = new Box(1);
  const b: Box = x;
  return b.v;
}
function okBeforeLaterReset(flag: boolean): number {
  let x: Box | undefined;
  x = new Box(2);
  const b: Box = x;
  if (flag) x = undefined;
  void x;
  return b.v;
}
function okOverwriteUnion(): number {
  let x: Box | Other = new Other();
  x = new Box(3);
  const b: Box = x;
  return b.v;
}
console.log(okAfterWrite(), okBeforeLaterReset(true), okOverwriteUnion());

// Adversarial cases: every one of these observes undefined at runtime and must stay open.
function badAfterReset(flag: boolean): Box {
  let x: Box | undefined;
  x = new Box(1);
  if (flag) x = undefined;
  return x as Box;
}
function badClosureReset(): Box {
  let x: Box | undefined;
  const wipe = (): void => { x = undefined; };
  x = new Box(1);
  wipe();
  return x as Box;
}
function badLoopReset(): void {
  let x: Box | undefined;
  x = new Box(1);
  for (let i = 0; i < 2; i++) {
    const cur: Box = x as Box;
    console.log(cur);
    x = undefined;
  }
}
function badClosureLater(): Box {
  let x: Box | undefined;
  x = new Box(1);
  const get = (): Box => x as Box;
  x = undefined;
  return get();
}
function maybeBox(flag: boolean): Box | undefined { return flag ? new Box(1) : undefined; }
function badRhsUndef(flag: boolean): Box {
  let x: Box | undefined;
  x = maybeBox(flag);
  return x as Box;
}
console.log(badAfterReset(true), badClosureReset(), badClosureLater(), badRhsUndef(false));
badLoopReset();
