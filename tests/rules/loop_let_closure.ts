// open:
// Closure-captured `for (let ...)` loop variables have a fresh per-iteration binding.
// When every mutation happens directly in the loop incrementor, a closure created inside the loop body
// sees an immutable value (and inherits guard-free non-negative integer facts), so bounded writes create
// no holes (proved when iterating the returned arrays) and bounded reads return non-undefined elements.

class A { a = 1; }
class B { b = 2; }

function sumAll(arrays: number[][]): number {
  let total = 0;
  for (const arr of arrays) {
    for (const x of arr) {
      const n: number = x;
      total += n;
    }
  }
  return total;
}

// 1. Canonical pattern: `ys[i] = t` inside closure after `if (i < ys.length)` creates no holes
function replaceEach(xs: number[]): number {
  const fns: ((t: number) => number[])[] = [];
  for (let i = 0; i < xs.length; i++)
    fns.push((t) => { const ys = xs.slice(); if (i < ys.length) ys[i] = t; return ys; });
  return sumAll(fns.map((fn) => fn(99)));
}

// 2. Read + write inside closure, step `+= 2`, and early return (`if (i >= ys.length) return ys`)
function readAndWrite(xs: string[]): string {
  const out: string[][] = [];
  const run = (fn: (t: string) => string[]) => { out.push(fn("x")); };
  for (let i = 0; i < xs.length; i += 2) {
    run((t) => {
      const ys = xs.slice();
      if (i >= ys.length) return ys;
      const prev: string = ys[i];
      ys[i] = prev + t;
      return ys;
    });
  }
  let joined = "";
  for (const arr of out) for (const s of arr) { const elem: string = s; joined += elem; }
  return joined;
}

// 3. Doubly nested closure & nested `for (let ...)` loops (read + write + iteration)
function nestedLoops(xs: number[]): number {
  const getters: (() => () => number[])[] = [];
  for (let i = 0; i < xs.length; i++) {
    for (let j = i; j < xs.length; j++) {
      getters.push(() => () => {
        const ys = xs.slice();
        if (i < ys.length && j < ys.length) {
          const v: number = ys[j];
          ys[i] = v;
        }
        return ys;
      });
    }
  }
  return sumAll(getters.map((g) => g()()));
}

// 4. Value narrowing (`instanceof`) on a `for (let cur = ...)` variable inside a closure
function narrowCapturedLet(items: (A | B)[]): number {
  const fns: (() => number)[] = [];
  let idx = 0;
  for (let cur: A | B = items[0] ?? new A(); idx < items.length; cur = items[idx] ?? new B()) {
    idx++;
    fns.push(() => {
      if (cur instanceof A) {
        const a: A = cur;
        return a.a;
      }
      const b: B = cur;
      return b.b;
    });
  }
  let total = 0;
  for (const f of fns) total += f();
  return total;
}

// 5. Arbitrary start index still proves safe write (`addWriteLe`) after `if (i < ys.length)` (no holes on iteration)
function writeWithArbitraryStart(xs: number[], start: number): number {
  const fns: ((t: number) => number[])[] = [];
  for (let i = start; i < xs.length; i++) {
    fns.push((t) => {
      const ys = xs.slice();
      if (i < ys.length) ys[i] = t;
      return ys;
    });
  }
  return sumAll(fns.map((fn) => fn(7)));
}

console.log(
  replaceEach([1, 2, 3]),
  readAndWrite(["a", "b", "c"]),
  nestedLoops([10, 20]),
  narrowCapturedLet([new A(), new B()]),
  writeWithArbitraryStart([1, 2], 0),
  writeWithArbitraryStart([1, 2], -1),
);
