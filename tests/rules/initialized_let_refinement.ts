// open: 58:1, 61:10, 63:1, 66:10, 68:1, 72:10, 77:11, 77:22, 82:1, 85:9, 85:20, 89:1, 91:15, 91:26, 95:1, 97:13, 97:22
// Initialized `let` refinement (`refineInitialized`) and copy-on-write array parameter splitting (`returnsArrayParam`).
class Box { v: number; constructor(v: number) { this.v = v; } }
class Other { w: string = "o"; }

// --- Proved cases ---
function takesBoxes(xs: Box[]): number { return xs.length; }

function okArrayInitThenReassign(): number {
  const shared: Box[] = [new Box(1)];
  let xs: (Box | undefined)[] = [];
  xs.push(undefined);
  xs = shared;
  void xs;
  return takesBoxes(shared);
}
function okScalarInitThenReset(flag: boolean): number {
  let x: Box | undefined = new Box(1);
  const b: Box = x;
  if (flag) x = undefined;
  void x;
  return b.v;
}
function okOverwriteUnion(): number {
  let x: Box | Other = new Box(2);
  const b: Box = x;
  x = new Other();
  void x;
  return b.v;
}
function okLoopLocalLet(): number {
  let total = 0;
  for (let i = 0; i < 2; i++) {
    let x: Box | undefined = new Box(i);
    const b: Box = x;
    total += b.v;
    x = undefined;
    void x;
  }
  return total;
}
function cowId(xs: (Box | undefined)[]): (Box | undefined)[] {
  for (const x of xs) void x;
  return xs;
}
function okReturnsArrayParam(): number {
  const clean: Box[] = [new Box(1)];
  const same = cowId(clean);
  void same;
  const scratch: (Box | undefined)[] = [new Box(2)];
  const dirty = cowId(scratch);
  dirty.push(undefined);
  return takesBoxes(clean);
}
console.log(okArrayInitThenReassign(), okScalarInitThenReset(true), okOverwriteUnion(), okLoopLocalLet(), okReturnsArrayParam());

// --- Adversarial cases: every one observes undefined at runtime and must stay open ---
function badAfterReset(flag: boolean): Box {
  let x: Box | undefined = new Box(1);
  if (flag) x = undefined;
  return x as Box;
}
function badMultiDecl(flag: boolean): Box {
  let x: Box | undefined = new Box(1), y = flag ? (x = undefined) : undefined;
  void y;
  return x as Box;
}
function badClosureReset(): Box {
  let x: Box | undefined = new Box(1);
  const wipe = (): void => { x = undefined; };
  wipe();
  return x as Box;
}
function badLoopReset(): void {
  let x: Box | undefined = new Box(1);
  for (let i = 0; i < 2; i++) {
    const cur: Box = x as Box;
    console.log(cur);
    x = undefined;
  }
}
function badVarRedecl(flag: boolean): Box {
  var x: Box | undefined = new Box(1);
  var x: Box | undefined = flag ? undefined : new Box(2);
  const out: Box = x as Box;
  if (!flag) x = new Box(3);
  return out;
}
function badClosureLater(): Box {
  let x: Box | undefined = new Box(1);
  const get = (): Box => x as Box;
  x = undefined;
  return get();
}
function badClassFieldLater(): Box {
  let x: Box | undefined = new Box(1);
  class C { p: Box = x as Box; }
  x = undefined;
  return new C().p;
}
console.log(
  badAfterReset(true),
  badMultiDecl(true),
  badClosureReset(),
  badVarRedecl(true),
  badClosureLater(),
  badClassFieldLater(),
);
badLoopReset();
