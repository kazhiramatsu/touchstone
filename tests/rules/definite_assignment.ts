// open: 103:1, 104:7, 108:1, 109:7, 115:1, 116:7, 123:1, 124:7, 131:1, 132:7, 140:1, 141:7, 145:1, 146:7, 146:19, 150:1, 151:7, 152:9, 154:3, 157:1, 158:7, 159:13, 160:9, 164:1, 165:7, 169:1, 170:7, 178:1, 179:7, 186:1, 187:7, 196:1, 197:7, 198:7, 211:1, 212:7, 219:1, 220:7, 231:1, 232:7, 237:1, 238:7, 239:9, 241:10, 243:1, 244:9, 245:9
// Syntactic definite assignment for uninitialized `let x: T;`: omits initial undefined only when every read
// is provably preceded by an assignment without trusting TypeScript `!` or `any`.
function straight(): number {
  let x: number;
  x = 1;
  return x;
}
function ifElse(flag: boolean): number {
  let x: number;
  if (flag) x = 1;
  else x = 2;
  return x;
}
function ifReturn(flag: boolean): number {
  let x: number;
  if (flag) x = 1;
  else return 0;
  return x;
}
function switchThrow(k: number): number {
  let result: number;
  switch (k) {
    case 1:
      result = 10;
      break;
    case 2:
    case 3:
      result = 20;
      break;
    default:
      throw new Error("bad");
  }
  return result;
}
function switchDefaultNoBreak(k: number): number {
  let result: number;
  switch (k) {
    case 1:
      result = 1;
      break;
    default:
      result = 2;
  }
  return result;
}
function tryCatchBoth(flag: boolean): number {
  let x: number;
  try {
    if (flag) throw new Error("boom");
    x = 1;
  } catch {
    x = 2;
  }
  return x;
}
function tryFinallyAssigns(flag: boolean): number {
  let x: number;
  try {
    if (flag) throw new Error("boom");
  } catch {
    // nothing
  } finally {
    x = 3;
  }
  return x;
}
function endlessForBreak(flag: boolean): number {
  let x: number;
  for (;;) {
    if (flag) { x = 4; break; }
    flag = true;
  }
  return x;
}
function doOnce(): number {
  let x: number;
  do { x = 5; } while (false);
  return x;
}
function closureAfter(flag: boolean): number {
  let x: number;
  if (flag) x = 1;
  else x = 2;
  const f = (): number => x;
  return f();
}
function insideLoop(): number {
  let sum = 0;
  for (let i = 0; i < 2; i++) {
    let x: number;
    if (i === 0) x = 1;
    else x = 2;
    sum += x;
  }
  return sum;
}
const okSum: number = straight() + ifElse(true) + ifReturn(true) + switchThrow(1) + switchDefaultNoBreak(9)
  + tryCatchBoth(true) + tryFinallyAssigns(true) + endlessForBreak(false) + doOnce() + closureAfter(false) + insideLoop();
console.log(okSum);

// Adversarial cases: every one of these observes undefined at runtime and must stay open.
function badPartialIf(flag: boolean): number {
  let x!: number;
  if (flag) x = 1;
  return x;
}
function badSwitchNoDefault(k: number): number {
  let x!: number;
  switch (k) {
    case 1: x = 1; break;
  }
  return x;
}
function badSwitchUnassignedBreak(k: number): number {
  let x!: number;
  switch (k) {
    case 1: break;
    default: x = 1;
  }
  return x;
}
function badSwitchLastFalls(k: number): number {
  let x!: number;
  switch (k) {
    default: x = 1; break;
    case 1: console.log("fall");
  }
  return x;
}
function badSwitchReadBeforeAssign(k: number): number {
  let x!: number;
  switch (k) {
    case 1: x = 1;
    case 2: console.log(x); x = 2; break;
    default: x = 3;
  }
  return x;
}
function badRhsReadsSelf(flag: boolean): number {
  let x!: number;
  x = flag ? 1 : x;
  return x;
}
function badLaterDeclarator(): number {
  let x!: number, y: number = x;
  x = 1;
  return y;
}
function badHoistedFn(): number {
  let x!: number;
  const y: number = read();
  x = 1;
  function read(): number { return x; }
  return y;
}
function badClosureBefore(): number {
  let x!: number;
  const f = (): number => x;
  const y: number = f();
  x = 1;
  return y;
}
function badCondLoop(n: number): number {
  let x!: number;
  for (let i = 0; i < n; i++) x = 1;
  return x;
}
function badEndlessBreakUnassigned(flag: boolean): number {
  let x!: number;
  for (;;) {
    if (flag) break;
    x = 1;
    break;
  }
  return x;
}
function badDoContinue(flag: boolean): number {
  let x!: number;
  do {
    if (flag) continue;
    x = 1;
  } while (false);
  return x;
}
function badTryCatchMisses(flag: boolean): number {
  let x!: number;
  try {
    if (flag) throw new Error("boom");
    x = 1;
  } catch {
    // unassigned
  }
  return x;
}
function badTryFinallyReads(flag: boolean): number {
  let x!: number;
  let seen: number = 0;
  try {
    try {
      if (flag) throw new Error("boom");
      x = 1;
    } finally {
      seen = x;
    }
  } catch {
    // swallowed
  }
  return seen;
}
function badLabeledBreak(flag: boolean): number {
  let x!: number;
  lbl: {
    if (flag) break lbl;
    x = 1;
  }
  return x;
}
function badTryFinallyBreakLabel(flag: boolean): number {
  let x!: number;
  lbl: {
    try {
      if (flag) throw new Error("boom");
      x = 1;
    } finally {
      break lbl;
    }
  }
  return x;
}
function badExplicitUndef(flag: boolean): number {
  let x: number;
  if (flag) x = 1;
  else x = undefined as any;
  return x;
}
function badShorthandRead(): number {
  let x!: number;
  const o: { x: number } = { x };
  x = 1;
  return o.x;
}
function badVar(): number {
  const y: number = v;
  { var v!: number; v = 1; }
  return y;
}
console.log(
  badPartialIf(false),
  badSwitchNoDefault(2),
  badSwitchUnassignedBreak(1),
  badSwitchLastFalls(1),
  badSwitchReadBeforeAssign(2),
  badRhsReadsSelf(false),
  badLaterDeclarator(),
  badHoistedFn(),
  badClosureBefore(),
  badCondLoop(0),
  badEndlessBreakUnassigned(true),
  badDoContinue(true),
  badTryCatchMisses(true),
  badTryFinallyReads(true),
  badLabeledBreak(true),
  badTryFinallyBreakLabel(true),
  badExplicitUndef(false),
  badShorthandRead(),
  badVar(),
);
