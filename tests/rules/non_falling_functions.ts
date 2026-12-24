// open: 83:1, 89:1, 96:1, 103:1, 110:1, 117:1, 124:1, 130:1, 136:1, 142:1, 148:1, 154:1, 158:1, 167:1
// Control-flow completion tracking (`exits`): functions ending in exhaustive switches, endless loops, or
// non-falling try/finally blocks do not return undefined; break/continue/finally overrides keep open goals open.
let log = 0;
function swEnd(x: number): number {
  switch (x) {
    case 1: return 1;
    case 2:
    default: return 2;
  }
}
function swMidFall(x: number): number {
  switch (x) {
    default: log++;
    case 1: return 1;
  }
}
function swFirst(x: number): number {
  switch (x) {
    default: return 1;
    case 1:
    case 2: return 2;
  }
}
function swDeadAfterReturn(x: number): number {
  switch (x) {
    case 1: return 1; break;
    default: return 2;
  }
}
function swInnerLoopBreak(x: number): number {
  switch (x) {
    case 1:
      for (;;) { break; }
    default: return 2;
  }
}
function loopFor(n: number): number {
  for (;;) {
    if (n > 0) return n;
    n++;
    continue;
  }
}
function loopWhile(n: number): number {
  while (true) {
    if (n > 0) return n;
    n++;
  }
}
function loopDo(n: number): number {
  do {
    if (n > 0) return n;
    n++;
  } while (true);
}
function loopLabeledEndless(n: number): number {
  outer: do {
    for (;;) {
      if (n > 0) return n;
      n++;
      continue outer;
    }
  } while (true);
}
function finallyOverridesBreak(): number {
  for (;;) {
    try { break; } finally { return 1; }
  }
}
function finallyNormal(): number {
  try { return 1; } finally { log++; }
}
function finallyReturns(): number {
  try { log++; } finally { return 2; }
}
const ok1: number = swEnd(1) + swEnd(9) + swMidFall(0) + swFirst(2) + swDeadAfterReturn(1) + swInnerLoopBreak(1);
const ok2: number = loopFor(0) + loopWhile(0) + loopDo(0) + loopLabeledEndless(0) + finallyOverridesBreak() + finallyNormal() + finallyReturns();
console.log(ok1, ok2, log);

// Adversarial cases: every one of these can fall off and genuinely returns undefined at runtime.
// @ts-expect-error falls off when x !== 1
function badNoDefault(x: number): number {
  switch (x) {
    case 1: return 1;
  }
}
// @ts-expect-error falls off via break
function badSwitchBreak(x: number): number {
  switch (x) {
    case 1: break;
    default: return 2;
  }
}
// @ts-expect-error falls off at last case after default
function badSwitchLastFalls(x: number): number {
  switch (x) {
    default: return 1;
    case 1: log++;
  }
}
// @ts-expect-error empty default at end falls off
function badSwitchEmptyDefault(x: number): number {
  switch (x) {
    case 1: return 1;
    default:
  }
}
// @ts-expect-error finally break overrides return inside switch
function badSwitchFinallyBreak(x: number): number {
  switch (x) {
    default:
      try { return 1; } finally { break; }
  }
}
// @ts-expect-error for (;;) breaks
function badForBreak(flag: boolean): number {
  for (;;) {
    if (flag) break;
    return 1;
  }
}
// @ts-expect-error finally break overrides return inside for (;;)
function badForFinallyBreak(): number {
  for (;;) {
    try { return 1; } finally { break; }
  }
}
// @ts-expect-error finally break lbl overrides return
function badLabelFinallyBreak(): number {
  lbl: {
    try { return 1; } finally { break lbl; }
  }
}
// @ts-expect-error for..of breaks outer endless loop
function badForOfBreakOuter(): number {
  outer: for (;;) {
    for (const _ of [1]) break outer;
  }
}
// @ts-expect-error continue outer jumps to while (false) and exits
function badContinueDoFalse(): number {
  outer: do {
    for (;;) { continue outer; }
  } while (false);
}
// @ts-expect-error finally continue jumps to while (false) and exits
function badFinallyContinueDoFalse(): number {
  do {
    try { return 1; } finally { continue; }
  } while (false);
}
// @ts-expect-error while condition can be false
function badWhileCond(flag: boolean): number {
  while (flag) return 1;
}
// @ts-expect-error catch falls through when try throws
function badTryCatchFalls(flag: boolean): number {
  try {
    if (flag) throw new Error("boom");
    return 1;
  } catch {
    log++;
  }
}
// @ts-expect-error labeled break inside if must not narrow rest
function badNarrowAfterFinallyBreak(x: number | undefined): number {
  if (x === undefined) {
    lbl: { try { return 0; } finally { break lbl; } }
  }
  return x;
}
console.log(
  badNoDefault(2), badSwitchBreak(1), badSwitchLastFalls(1), badSwitchEmptyDefault(2),
  badSwitchFinallyBreak(0), badForBreak(true), badForFinallyBreak(), badLabelFinallyBreak(),
  badForOfBreakOuter(), badContinueDoFalse(), badFinallyContinueDoFalse(), badWhileCond(false),
  badTryCatchFalls(true), badNarrowAfterFinallyBreak(undefined),
);
