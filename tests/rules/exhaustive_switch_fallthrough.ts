// open: 79:1, 85:1, 91:1, 97:1, 103:1, 111:1, 121:1, 124:1, 130:1, 136:1, 144:1, 149:1, 155:1, 155:2, 156:1, 158:10, 159:10
// Guarded implicit return undefined for exhaustive constant switch statements without `default` (`emitFallthrough`).
// Node's own translation does otherwise: it writes a member's value where the member is read.
enum Kind { A = 1, B = 2, C = 3 }

// --- Proved cases ---
function okEnumSwitch(k: Kind): number {
  switch (k) {
    case Kind.A: return 10;
    case Kind.B: return 20;
    case Kind.C: return 30;
  }
}
function okStringSwitch(s: "a" | "b"): number {
  switch (s) {
    case "a": return 1;
    case "b": return 2;
  }
}
function okBoolSwitch(b: boolean): number {
  switch (b) {
    case true: return 1;
    case false: return 2;
  }
}
function okFallthroughIntoReturn(k: 1 | 2 | 3): number {
  switch (k) {
    case 1:
    case 2:
      return 12;
    case 3:
      return 3;
  }
}
function okNestedLoopBreak(k: 1 | 2): number {
  switch (k) {
    case 1:
      for (let i = 0; i < 1; i++) { break; }
      return 1;
    case 2:
      return 2;
  }
}
function okIfBranches(flag: boolean, k: 1 | 2): number {
  if (flag) {
    switch (k) {
      case 1: return 1;
      case 2: return 2;
    }
  } else {
    return 3;
  }
}
function okNarrowedBeforeSwitch(k: 1 | 2 | 3): number {
  if (k === 3) return 3;
  switch (k) {
    case 1: return 1;
    case 2: return 2;
  }
}
function okNegativeZero(k: 0 | 1): number {
  switch (k) {
    case -0: return 1;
    case 1: return 2;
  }
}
console.log(
  okEnumSwitch(Kind.A), okEnumSwitch(Kind.B), okEnumSwitch(Kind.C),
  okStringSwitch("a"), okStringSwitch("b"),
  okBoolSwitch(true), okBoolSwitch(false),
  okFallthroughIntoReturn(1), okFallthroughIntoReturn(2), okFallthroughIntoReturn(3),
  okNestedLoopBreak(1), okNestedLoopBreak(2),
  okIfBranches(true, 1), okIfBranches(true, 2), okIfBranches(false, 1),
  okNarrowedBeforeSwitch(1), okNarrowedBeforeSwitch(2), okNarrowedBeforeSwitch(3),
  okNegativeZero(0), okNegativeZero(1),
);

// --- Adversarial cases: every one returns undefined at runtime and must stay open ---
function badUnmatchedConst(k: number): number {
  switch (k) {
    case 1: return 1;
    case 2: return 2;
  }
}
function badUnknownNumber(k: number): number {
  switch (k) {
    case 1: return 1;
    case 2: return 2;
  }
}
function badBreakInCase(k: 1 | 2): number {
  switch (k) {
    case 1: break;
    case 2: return 2;
  }
}
function badLastCaseFalls(k: 1 | 2, flag: boolean): number {
  switch (k) {
    case 1: return 1;
    case 2: if (flag) return 2;
  }
}
function badIfNoElse(flag: boolean, k: 1 | 2): number {
  if (flag) {
    switch (k) {
      case 1: return 1;
      case 2: return 2;
    }
  }
}
function badElseFalls(flag: boolean, k: 1 | 2): number {
  if (flag) {
    switch (k) {
      case 1: return 1;
      case 2: return 2;
    }
  } else {
    void k;
  }
}
function badEmptySwitch(k: 1): number {
  switch (k) {}
}
function badDefaultBreaks(k: 1 | 2): number {
  switch (k) {
    case 1: return 1;
    default: break;
  }
}
function badLabeledBreak(k: 1 | 2): number {
  L: switch (k) {
    case 1: break L;
    case 2: return 2;
  }
}
function badTryFinallyBreak(k: 1 | 2): number {
  switch (k) {
    case 1:
      try { return 1; } finally { break; }
    case 2:
      return 2;
  }
}
function badDynamicCase(k: number, dyn: number): number {
  switch (k) {
    case dyn: return 1;
  }
}
function badNaNConst(k: number): number {
  switch (k) {
    case (1e308 + 1e308) - (1e308 + 1e308): return 1;
  }
}
enum Mut { A = 1, B = 2 }
(Mut as unknown as { A: number }).A = 99;
function badMutatedEnum(k: Mut): number {
  switch (k) {
    case Mut.A: return 1;
    case Mut.B: return 2;
  }
}
let n = 2;
n += 1;
console.log(
  badUnmatchedConst(3),
  badUnknownNumber(n),
  badBreakInCase(1),
  badLastCaseFalls(2, false),
  badIfNoElse(false, 1),
  badElseFalls(false, 1),
  badEmptySwitch(1),
  badDefaultBreaks(2),
  badLabeledBreak(1),
  badTryFinallyBreak(1),
  badDynamicCase(1, 2),
  badNaNConst(0 / 0),
  badMutatedEnum(1 as Mut),
);
