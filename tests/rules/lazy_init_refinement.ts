// open: 64:1, 69:10, 71:1, 77:10, 79:1, 86:10, 88:1, 95:10, 97:1, 101:10, 107:11, 107:22, 112:1, 117:10, 120:1, 123:10, 125:1, 128:16, 128:27, 132:1, 137:10
// Lazy initialization refinement after `if (x === undefined) { x = rhs; }` and symmetric `else`.
class Box {
  v: number;
  constructor(v: number) { this.v = v; }
}
class Host {
  private cached: Box | undefined;
  get box(): Box {
    let b = this.cached;
    if (b === undefined) {
      b = new Box(1);
      this.cached = b;
    }
    return b;
  }
}
function symmetricElse(b: Box | undefined): Box {
  let x = b;
  if (x !== undefined) {
    console.log(x.v);
  } else {
    x = new Box(2);
  }
  return x;
}
function nestedAssign(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) {
    if (flag) x = new Box(3);
    else x = new Box(4);
  }
  return x;
}
function falsyInit(b: Box | undefined): Box {
  let x = b;
  if (!x) x = new Box(5);
  return x;
}
function beforeReassign(b: Box | undefined): Box {
  let x = b;
  if (x === undefined) x = new Box(6);
  const ok: Box = x;
  x = undefined;
  void x;
  return ok;
}
function keepsOuterNarrowing(a: Box | null | undefined): Box {
  let x = a;
  if (x === null) return new Box(7);
  if (x === undefined) x = new Box(8);
  return x;
}
const h = new Host();
const ok1: Box = h.box;
const ok2: Box = symmetricElse(undefined);
const ok3: Box = nestedAssign(undefined, true);
const ok4: Box = falsyInit(undefined);
const ok5: Box = beforeReassign(undefined);
const ok6: Box = keepsOuterNarrowing(undefined);
console.log(ok1.v, ok2.v, ok3.v, ok4.v, ok5.v, ok6.v);

// Adversarial cases: every one of these observes undefined at runtime and must stay open.
function badPartial(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) {
    if (flag) x = new Box(1);
  }
  return x as Box;
}
function badOverwritten(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) {
    x = new Box(1);
    if (flag) x = undefined;
  }
  return x as Box;
}
function badElseAssigns(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) {
    x = new Box(1);
  } else {
    if (flag) x = undefined;
  }
  return x as Box;
}
function badClosureMutates(b: Box | undefined): Box {
  let x = b;
  const reset = (): void => { x = undefined; };
  if (x === undefined) {
    x = new Box(1);
  }
  reset();
  return x as Box;
}
function badAfterReassign(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) x = new Box(1);
  if (flag) x = undefined;
  return x as Box;
}
function badLoopReassign(b: Box | undefined): void {
  let x = b;
  if (x === undefined) x = new Box(1);
  for (let i = 0; i < 2; i++) {
    const cur: Box = x as Box;
    console.log(cur);
    x = undefined;
  }
}
function badCondAssigns(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if ((x = undefined) === undefined && flag) {
    x = new Box(1);
  }
  return x as Box;
}
function maybeBox(flag: boolean): Box | undefined { return flag ? new Box(1) : undefined; }
function badRhsMaybeUndef(b: Box | undefined, flag: boolean): Box {
  let x = b;
  if (x === undefined) x = maybeBox(flag);
  return x as Box;
}
function badClosureReadsLater(b: Box | undefined): Box {
  let x = b;
  if (x === undefined) x = new Box(1);
  const read = (): Box => x as Box;
  x = undefined;
  return read();
}
function badPropertyMutated(): Box {
  const holder: { b: Box | undefined } = { b: undefined };
  const wipe = (): void => { holder.b = undefined; };
  if (holder.b === undefined) holder.b = new Box(1);
  wipe();
  return holder.b as Box;
}
console.log(
  badPartial(undefined, false),
  badOverwritten(undefined, true),
  badElseAssigns(new Box(1), true),
  badClosureMutates(undefined),
  badAfterReassign(undefined, true),
  badCondAssigns(new Box(1), false),
  badRhsMaybeUndef(undefined, false),
  badClosureReadsLater(undefined),
  badPropertyMutated(),
);
badLoopReassign(undefined);
