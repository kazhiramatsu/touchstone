// open: 12:14, 13:11, 23:12, 35:5, 37:14, 37:31, 57:14, 57:31, 75:14, 75:31, 92:14, 92:31, 110:14, 110:31, 120:14, 120:31, 130:14, 130:31, 145:14, 145:31, 150:1, 151:7, 153:15, 163:1, 164:7, 166:15, 176:1, 177:7, 179:15, 197:14, 197:32, 215:14, 215:32, 239:12, 245:17, 246:18, 266:15, 267:16, 287:15
// Adversarial cases where a captured loop variable MUST NOT be treated as an immutable per-iteration
// binding or as a non-negative integer inside a closure. Every case iterates the mutated array (or reads
// the element directly) under Node (`--observe`), exposing real holes / `undefined` values at run time.

class A { a = 1; }
class B { b = 2; }

let holes = 0;
function checkDense(arr: number[]): number {
  let sum = 0;
  for (const x of arr) {
    const n: number = x;
    if (n === undefined) holes++; else sum += n;
  }
  return sum;
}

// 1. `var i`: shared across iterations; generator pauses between check and write -> real hole!
function withVar(xs: number[]): number {
  const ys = xs.slice();
  const gens: Generator<void, void, void>[] = [];
  for (var i = 0; i < 2; i++) {
    gens.push((function* () {
      if (i < ys.length) {
        yield;
        ys[i] = 99;
      }
    })());
  }
  i = 0;
  if (gens[0]) {
    gens[0].next(); // sees i === 0 < 1, pauses
    i = 5;          // mutates shared `var i`
    gens[0].next(); // writes ys[5] = 99 -> holes at 1..4!
  }
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 2. `let i` declared outside `for`: shared binding -> real hole!
function withOuterLet(xs: number[]): number {
  const ys = xs.slice();
  let i = 0;
  let g: Generator<void, void, void> | undefined;
  for (i = 0; i < 1; i++) {
    g = (function* () {
      if (i < ys.length) {
        yield;
        ys[i] = 99;
      }
    })();
    g.next();
  }
  i = 5;
  if (g) g.next();
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 3. `for (let i = ...)` mutated inside loop body -> same iteration's binding mutated -> real hole!
function mutatedInBody(xs: number[]): number {
  const ys = xs.slice();
  for (let i = 0; i < 1; i++) {
    const g = (function* () {
      if (i < ys.length) {
        yield;
        ys[i] = 99;
      }
    })();
    g.next();
    i = 5;
    g.next();
  }
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 4. `for (let i = ...)` mutated inside a sibling closure in the loop body -> real hole!
function mutatedInSiblingClosure(xs: number[]): number {
  const ys = xs.slice();
  for (let i = 0; i < 1; i++) {
    const bump = () => { i = 5; };
    const run = () => {
      if (i < ys.length) {
        bump();
        ys[i] = 99;
      }
    };
    run();
  }
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 5. `for (let i = ...)` mutated by a closure created inside `loop.incrementor` (shares next iteration's binding!) -> real hole!
function mutatedByIncrementorClosure(xs: number[]): number {
  const ys = xs.slice();
  let mutateNext: (() => void) | undefined;
  for (let i = 0; i < 2; mutateNext = () => { i = 5; }, i++) {
    const m = mutateNext;
    const run = () => {
      if (i < ys.length) {
        if (m) m();
        ys[i] = 99;
      }
    };
    run();
  }
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 6. Closure created inside `loop.incrementor` before `i += 5` (same binding mutated!) -> real hole!
function closureInIncrementor(xs: number[]): number {
  const ys = xs.slice();
  let g: Generator<void, void, void> | undefined;
  for (let i = 0; i < 1; (g = (function* () { if (i < ys.length) { yield; ys[i] = 99; } })(), g.next()), i += 5) {}
  if (g) g.next();
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 7. Closure created inside `loop.condition` where `i` is mutated in `loop.condition` -> real hole!
function closureInCondition(xs: number[]): number {
  const ys = xs.slice();
  let g: Generator<void, void, void> | undefined;
  for (let i = 0; i === 0 && (g = (function* () { if (i < ys.length) { yield; ys[i] = 99; } })(), g.next(), i = 5, false); i++) {}
  if (g) g.next();
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 8. `for (let i = ...)` mutated inside `loop.condition` while closure is in `loop.statement`
function mutatedInCondition(xs: number[]): number {
  const ys = xs.slice();
  let step = 0;
  for (let i = 0; (step === 0 ? true : (i = 5, false)); ) {
    step++;
    const f = () => {
      if (i < ys.length) ys[i] = 99;
    };
    f();
  }
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
  return ys.length;
}

// 9. Negative start, fractional start, and decrementing `for (let i = ...)` MUST NOT prove reads `ys[i]`
function badNegativeRead(xs: number[]): number {
  let out = 0;
  for (let i = -1; i < xs.length; i++) {
    const f = (): number => {
      const ys = xs.slice();
      if (i < ys.length) return ys[i];
      return 0;
    };
    out = f();
  }
  return out;
}

function badFractionalRead(xs: number[]): number {
  let out = 0;
  for (let i = 0.5; i < xs.length; i++) {
    const f = (): number => {
      const ys = xs.slice();
      if (i < ys.length) return ys[i];
      return 0;
    };
    out = f();
  }
  return out;
}

function badDecrementRead(xs: number[]): number {
  let out = 0;
  for (let i = 1; i > -2; i--) {
    const f = (): number => {
      const ys = xs.slice();
      if (i < ys.length) return ys[i];
      return 0;
    };
    out = f();
  }
  return out;
}

// 10. Missing `if (i < ys.length)` inside closure (outer loop condition does NOT hold after `xs.length = 0`) -> real hole!
function missingInnerCheck(xs: number[]): number {
  const fns: ((t: number) => number[])[] = [];
  for (let i = 0; i < xs.length; i++) {
    fns.push((t) => { const ys = xs.slice(); ys[i] = t; return ys; });
  }
  xs.length = 0;
  const bad = fns[1] ? fns[1](99) : [];
  for (const x of bad) { const n: number = x; if (n === undefined) holes++; }
  return bad.length;
}

// 11. `ys.length = 0` between `if (i < ys.length)` and `ys[i] = t` inside closure -> real hole!
function shrinkBeforeWrite(xs: number[]): number {
  let res: number[] = [];
  for (let i = 0; i < xs.length; i++) {
    const f = (t: number): number[] => {
      const ys = xs.slice();
      if (i < ys.length) {
        ys.length = 0;
        ys[i] = t;
      }
      return ys;
    };
    res = f(99);
  }
  for (const x of res) { const n: number = x; if (n === undefined) holes++; }
  return res.length;
}

// 12. Closure inside `loop.statement` capturing `for (let i = ...)` that has `let` with non-const initializer `arr.length` + mutation in body
function closureBeforeLoop(xs: number[]): number {
  const ys = xs.slice();
  let i = 0;
  const g = (function* () {
    if (i < ys.length) {
      yield;
      ys[i] = 99;
    }
  })();
  g.next();
  for (i = 0; i < 6; i++) {}
  g.next();
  return checkDense(ys);
}

// 13. `var` loop variable narrowed via `instanceof` across `yield` (all mutations in incrementor) -> real `B` in `a: A`!
function withVarNarrow(): number {
  let g: Generator<void, number, void> | undefined;
  let step = 0;
  for (var cur: A | B = new A(); step < 2; cur = new B()) {
    step++;
    if (step === 1) {
      g = (function* () {
        if (cur instanceof A) {
          yield;
          const a: A = cur;
          return a.a;
        }
        return 0;
      })();
      g.next();
    }
  }
  const r = g ? g.next().value : 0;
  return typeof r === "number" ? r : 0;
}

// 14. `for (let cur = ...)` narrowed via `instanceof` across `yield`, mutated in loop body -> real `B` in `a: A`!
function mutatedInBodyNarrow(): number {
  let out = 0;
  let step = 0;
  for (let cur: A | B = new A(); step < 1; cur = new A()) {
    step++;
    const g = (function* () {
      if (cur instanceof A) {
        yield;
        const a: A = cur;
        return a.a;
      }
      return 0;
    })();
    g.next();
    cur = new B();
    const r = g.next().value;
    if (typeof r === "number") out = r;
  }
  return out;
}

// 15. An array of the generator's own, which nobody else can change, and `let i` mutated in the loop body while it waits
function ownArray(): number {
  let missing = 0;
  for (let i = 0; i < 1; i++) {
    const g = (function* () {
      const ys = [new A()];
      if (i < ys.length) {
        yield;
        const x: A = ys[i];
        if (x === undefined) missing++;
      }
    })();
    g.next();
    i = 5;
    g.next();
  }
  return missing;
}

console.log(
  withVar([1]),
  withOuterLet([1]),
  mutatedInBody([1]),
  mutatedInSiblingClosure([1]),
  mutatedByIncrementorClosure([1, 2]),
  closureInIncrementor([1]),
  closureInCondition([1]),
  mutatedInCondition([1]),
  badNegativeRead([10]),
  badFractionalRead([10]),
  badDecrementRead([10]),
  missingInnerCheck([1, 2, 3]),
  shrinkBeforeWrite([1, 2]),
  closureBeforeLoop([1]),
  withVarNarrow(),
  mutatedInBodyNarrow(),
  ownArray(),
  holes,
);
// in part: 250:7, 253:17, 271:5, 273:15
