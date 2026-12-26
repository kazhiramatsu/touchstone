// open: 6:15, 6:32, 80:29, 88:29, 101:11, 101:19, 102:12, 107:17, 111:17, 124:15, 141:17, 145:15, 145:41, 153:25, 164:17, 174:43, 178:42, 185:38, 195:38, 206:15
// Unified flow-sensitive reaching values for local variables across all JS control-flow constructs.
class A { kind = "a"; v = 1; }
class B { kind = "b"; w = 2; }
const make = (): A => new A();
const useA = (x: A): number => x.v;
let flip = false;
const coin = (): boolean => (flip = !flip);
const mayThrow = (): A => { if (coin()) throw new Error("boom"); return new A(); };

// 1. Nested if / else if / else, logical operators, nullish, ternary, compound logical assignments
export function goodBranches(x: A | undefined, y: A | undefined): number {
  let r: A | undefined = undefined;
  if (x !== undefined) r = x;
  else if (y !== undefined) r = y;
  else r = make();
  let s = x;
  s ??= make();
  let t = y;
  t ||= make();
  let u: A | undefined = make();
  u &&= make();
  let p: A | undefined = undefined;
  (p) = make();
  let q: A | undefined = undefined;
  [q] = [make()];
  let w: A | undefined = x;
  if (!(w === undefined)) w = w; else w = make();
  const z = coin() ? (w = make(), w) : (w = make(), w);
  let selfOk: A | undefined = undefined;
  selfOk = (selfOk = undefined, make());
  return useA(r) + useA(s) + useA(t) + useA(u) + useA(p) + useA(q) + useA(w) + useA(z) + useA(selfOk);
}

// 2. Switch (fallthrough, default, break, all paths assign)
export function goodSwitch(k: number, x: A | undefined): number {
  let r: A | undefined = undefined;
  switch (k) {
    case 0:
    case 1:
      r = make();
      break;
    default:
      r = x ?? make();
      break;
  }
  return useA(r);
}

// 3. Labeled break, try/catch/finally (all paths assign or finally preserves), non-total tag test join
export function goodTryAndLabels(x: A | undefined): number {
  let r: A | undefined = undefined;
  try { r = mayThrow(); } catch { r = make(); }
  let s: A | undefined = undefined;
  try { s = make(); } finally { void coin(); }
  let t: A | undefined = undefined;
  L: {
    if (x !== undefined) { t = x; break L; }
    t = make();
  }
  const c: A | undefined = x;
  let fromClosure = 0;
  if (c !== undefined) {
    const readConst = (): number => useA(c);
    fromClosure = readConst();
  }
  return useA(r) + useA(s) + useA(t) + fromClosure;
}

export function goodNonTotalTag(u: A | undefined): number {
  if ((u as any).kind === "a") void 1; else void 2;
  const narrowed: A = u as any;
  return narrowed.v;
}

// 4. Adversarial: self-assigning RHS leaves undefined
export function badSelfAssign(): number {
  let x: A | undefined = make();
  x = (x = make(), undefined);
  return x ? useA(x) : useA(x as unknown as A);
}

// 5. Adversarial: uninitialized let inside loop
export function badLoopUninit(): number {
  let sum = 0;
  for (let i = 0; i < 2; i++) {
    let x: A | undefined;
    if (coin()) sum += useA(x as unknown as A);
    x = make();
    sum += useA(x);
  }
  return sum;
}

// 6. Adversarial: loop back-edge via for-incrementor & labeled continue & while & do
export function badLoopBackEdges(): number {
  let a: A | undefined = undefined;
  a = make();
  let sum = 0;
  for (let i = 0; i < 2; i++, a = undefined) {
    const ra: A = a as unknown as A;
    sum += ra.v;
  }
  let b: A | undefined = make();
  outer: for (let i = 0; i < 2; i++) {
    if (i === 0) { b = undefined; continue outer; }
    sum += useA(b as unknown as A);
  }
  let d: A | undefined = make();
  do {
    sum += useA(d as unknown as A);
    d = undefined;
  } while (coin());
  return sum;
}

// 7. Adversarial: labeled break exits before assignment
export function badLabeledBreak(): number {
  let x: A | undefined = undefined;
  L: {
    if (coin()) break L;
    x = make();
  }
  return useA(x as unknown as A);
}

// 8. Adversarial: try/catch throw after temporary undefined write, nested return bypassing inner catch into outer finally,
//    finally conditionally overwriting an uninitialized-before-try local
export function badTryCatchFinally(): number {
  let a: A | undefined = make();
  try { a = undefined; mayThrow(); a = make(); } catch { /* a may be undefined */ }
  let b: A | undefined = make();
  let out = 0;
  try {
    try {
      if (coin()) { b = undefined; return out; }
    } catch {
      b = make();
    }
  } finally {
    out += useA(b as unknown as A);
  }
  let d: A | undefined;
  try { d = make(); } finally { if (coin()) d = undefined; }
  return useA(a as unknown as A) + useA(d as unknown as A) + out;
}

// 9. Adversarial: switch fallthrough from undefined write
export function badSwitchFallthrough(k: number): number {
  let x: A | undefined = make();
  switch (k) {
    case 0: x = undefined;
    case 1: return useA(x as unknown as A);
    default: return 0;
  }
}

// 10. Adversarial: outer variable assigned ONLY inside the inner function (recursive re-entry overwrites it!)
let outerVar: A | undefined = undefined;
export function badOuterVar(recurse: boolean): number {
  if (recurse) {
    outerVar = make();
    badOuterVar(false);
    return useA(outerVar as unknown as A);
  }
  outerVar = undefined;
  return 0;
}

// 11. Adversarial: hoisted FunctionDeclaration called before narrowing guard, and closure capturing reassigned local
export function badHoistedFn(x: A | undefined): number {
  const before = helper();
  if (x === undefined) return before;
  function helper(): number { return useA(x as unknown as A); }
  let y: A | undefined = make();
  let later = 0;
  if (y !== undefined) {
    const readLater = (): number => useA(y as unknown as A);
    y = undefined;
    later = readLater();
  }
  let w: A | undefined = make();
  const clearW = (): void => { w = undefined; };
  if (w !== undefined) {
    const readW = (): number => useA(w as unknown as A);
    clearW();
    later += readW();
  }
  return helper() + later + badChosenClosure(make());
}
function badChosenClosure(p: A | undefined): number {
  const fresh = new A();
  let r = 0;
  if (p !== undefined) {
    const readP = (): number => useA(p as unknown as A);
    p = undefined;
    r = readP();
  }
  return r + fresh.v;
}

// 12. Adversarial: &&= can assign undefined when RHS is undefined
export function badAndEquals(): number {
  let x: A | undefined = make();
  x &&= undefined;
  return useA(x as unknown as A);
}

const safe = (f: () => number): void => { try { void f(); } catch { } };
safe(() => goodBranches(new A(), undefined));
safe(() => goodBranches(undefined, new A()));
safe(() => goodBranches(undefined, undefined));
safe(() => goodSwitch(0, undefined));
safe(() => goodSwitch(2, new A()));
safe(() => goodTryAndLabels(new A()));
safe(() => goodTryAndLabels(undefined));
safe(() => goodNonTotalTag(new A()));
safe(() => goodNonTotalTag(undefined));
safe(badSelfAssign);
safe(badLoopUninit);
safe(badLoopBackEdges);
safe(badLabeledBreak);
safe(badTryCatchFinally);
safe(() => badSwitchFallthrough(0));
safe(() => badSwitchFallthrough(1));
safe(() => badOuterVar(true));
safe(() => badHoistedFn(undefined));
safe(() => badHoistedFn(new A()));
safe(badAndEquals);
