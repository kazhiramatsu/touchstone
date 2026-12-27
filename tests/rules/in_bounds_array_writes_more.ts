// open: 120:14, 120:31, 128:14, 128:31, 134:14, 134:31, 140:18, 141:14, 141:30, 146:16, 146:32, 148:10, 152:28, 154:14, 154:61, 162:11, 165:9, 166:16, 167:5, 168:5, 170:14, 170:19, 170:30, 175:14, 175:32, 180:9, 181:17, 182:3, 183:3, 184:3, 185:14, 185:19, 185:30, 189:28, 190:14, 190:30, 192:9, 193:3, 193:16, 193:25, 194:14, 194:19, 194:61, 198:14, 198:30, 205:14, 205:30, 214:14, 214:30, 219:14, 219:30, 225:14, 225:61, 234:14, 234:30, 241:14, 241:30, 246:9, 247:23, 250:5, 252:14, 252:19, 252:30, 260:14, 260:30, 267:61, 274:30, 282:30, 287:17, 289:18, 296:14, 296:32
// Additional in-bounds array writes, length truncations, slice copies, indexOf/findIndex,
// backwards loops, filling loops, and fresh unescaped local arrays, paired with adversarial attacks.
class Item { constructor(readonly tag: string) {} }
const flag = Math.random() >= 0;
let sink: any[] = [];
function shrinkSink(): number { sink.pop(); sink.length = 0; return 1; }

// ---- POSITIVE CASES (0 open) ----

// 1. `slice()` copy (dot and bracket), lazy copy-on-write, and fresh unescaped array across a length-shrinking call
function okSliceAndFresh(all: readonly Item[]): string {
  const a = all.slice();
  for (let i = 0; i < all.length; i++) a[i] = all[i]!;
  const b = (all)["slice"]();
  for (let i = 0; i < b.length; i++) {
    sink.push(i);
    shrinkSink();
    b[i] = new Item("b");
  }
  const c = all.slice();
  c[c.length - 1] = (shrinkSink(), new Item("c"));
  let lazy: Item[] | undefined = undefined;
  for (let i = 0; i < all.length; i++) {
    if (lazy === undefined) lazy = all.slice();
    lazy[i] = new Item("l");
  }
  let out = "";
  for (const x of a) out += x.tag;
  for (const x of b) out += x.tag;
  for (const x of c) out += x.tag;
  if (lazy !== undefined) for (const x of lazy) out += x.tag;
  return out;
}

// 2. `indexOf`, `lastIndexOf`, `findIndex`, `findLastIndex` (inline, variable, and bracket forms)
function okIndexSeek(all: readonly Item[], target: Item): string {
  const a = all.slice();
  a[a.indexOf(target)] = target;
  a[a["lastIndexOf"](target)] = target;
  a[a.findIndex((x) => x.tag === target.tag)] = target;
  a[a["findLastIndex"]((x) => x.tag === target.tag)] = target;
  const idx = a.indexOf(target);
  a[idx] = target;
  const fidx = a.findIndex((x) => x.tag === "x");
  a[fidx] = target;
  let out = "";
  for (const x of a) out += x.tag;
  return out;
}

// 3. Backwards loops (`i--`, `i -= 2`, `i = i - 1`, `let end = xs.length; ... end = i; xs.length = end`)
function okBackwards(all: readonly Item[]): string {
  const a = all.slice();
  let end = a.length;
  for (let i = a.length - 1; i >= 0; i--) {
    const t = a[i].tag;
    if (t === "") end = i;
    else { a[i] = new Item(t); break; }
  }
  a.length = end;
  for (let i = a.length - 1; i >= 0; i -= 2) a[i] = new Item(a[i].tag);
  for (let i = a.length - 1; i >= 0; i = i - 1) a[i] = new Item(a[i].tag);
  let out = "";
  for (const x of a) out += x.tag;
  return out;
}

// 4. `.length` truncations (`const start`, `["length"]`, `xs.length - k`, `xs.length -= k`, `xs.length--`, `--xs.length`, `a.length < b.length`)
function okLengthTrunc(a: readonly Item[], b: readonly Item[]): string {
  const x = a.slice();
  const start = x.length;
  x.push(new Item("p"));
  x["length"] = start;
  const base = x.length - 1;
  if (base >= 0) x.length = base;
  if (x.length > 0) x.length -= 1;
  if (x.length > 0) x.length--;
  if (x.length > 0) --x.length;
  const y = b.slice();
  if (a.length < y.length) y.length = a.length;
  // Fractional/negative/NaN length throws RangeError and never introduces holes
  const z = a.slice();
  const zBase = z.length - 5;
  try { z.length = zBase; } catch { /* RangeError */ }
  let out = "";
  for (const item of x) out += item.tag;
  for (const item of y) out += item.tag;
  for (const item of z) out += item.tag;
  return out;
}

// 5. Filling loops (`for (let i = 0; i < n; i++) a.push(x)`, `for (let i = start; i < n; i++) a.push(x)`, `for (let i = 0; i < xs.length; i++) a.push(x)`)
function okFillLoops(xs: readonly Item[], n: number): string {
  const a: Item[] = [];
  for (let i = 0; i < n; i++) a.push(new Item("a"));
  for (let i = 0; i < n; i++) { shrinkSink(); a[i] = new Item("a2"); }
  const b: Item[] = [];
  for (let i = 0; i < xs.length; i++) b.push(xs[i]!);
  for (let i = 0; i < xs.length; i++) b[i] = new Item("b2");
  const start = xs.length;
  const c = xs.slice();
  for (let i = start; i < n; i++) c.push(new Item("c"));
  for (let i = start; i < n; i++) c[i] = new Item("c2");
  let out = "";
  for (const item of a) out += item.tag;
  for (const item of b) out += item.tag;
  for (const item of c) out += item.tag;
  return out;
}

// ---- NEGATIVE / ADVERSARIAL CASES (every one MUST stay open!) ----
let holes = 0;

// N1. `slice(1)` is shorter than `xs`
function badSliceArg(): void {
  const xs = [1, 2, 3];
  const ys = xs.slice(1);
  for (let i = 0; i < xs.length; i++) ys[i] = 9;
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }
}

// N2. Non-array object with custom `slice()` returning empty array or already-escaped global array
function badFakeSlice(): void {
  const fake: any = { length: 3, slice() { return []; } };
  const ys: number[] = fake.slice();
  for (let i = 0; i < fake.length; i++) ys[i] = 9;
  for (const x of ys) { const n: number = x; if (n === undefined) holes++; }

  const shared: number[] = [1, 2, 3];
  const fakeEsc: any = { length: 3, slice() { return shared; } };
  const zs: number[] = fakeEsc.slice();
  for (let i = 0; i < zs.length; i++) { shared.length = 0; zs[i] = 9; }
  for (const x of zs) { const n: number = x; if (n === undefined) holes++; }
}

// N3. `findIndex` callback shrinking the array, unknown callback, and `indexOf` evil `fromIndex`
function badSeek(): void {
  const a: number[] = [1, 2, 3];
  a[a.findIndex((_, i) => { if (i === 2) { a.length = 0; return true; } return false; })] = 9;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const runCb = (cb: (x: number, i: number, arr: number[]) => boolean): void => {
    const b: number[] = [1, 2, 3];
    b[b.findIndex(cb)] = 9;
    for (const x of b) { const n: number = x; if (n === undefined) holes++; }
  };
  runCb((_, i, arr) => { if (i === 2) { arr.length = 0; return true; } return false; });

  const c: number[] = [1, 2, 3];
  const fromEvil: any = { valueOf() { c.length = 0; return 0; } };
  const idx = c.indexOf(3, fromEvil);
  c[idx] = 9;
  for (const x of c) { if (typeof x !== "function") { const n: number = x; if (n === undefined) holes++; } }
}

// N4. Backwards loop: body decrements `i` before read (`i = -1`), and `xs.pop()` inside loop
function badBackwards(): void {
  const a: number[] = [1, 2];
  for (let i = a.length - 1; i >= 0; i--) {
    i--;
    const v: number = a[i];
    if (v === undefined) holes++;
  }
  const b: number[] = [1, 2, 3];
  for (let i = b.length - 1; i >= 0; i--) {
    b.pop();
    b[i] = 9;
  }
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }
  const inc: number[] = [1, 2];
  for (let i = inc.length - 1; i >= 0; i--) {
    if (flag) { i++; i++; inc[i] = 9; break; }
  }
  for (const x of inc) { const n: number = x; if (n === undefined) holes++; }
}

// N5. `.length` truncation attacks: pop before restore, evil `valueOf`, `length -= (pop(), 0)`, `length -= -2`, `a.length` grows before `b.length = a.length`
function badLengthTrunc(): void {
  const a: number[] = [1, 2, 3];
  const start = a.length;
  a.pop();
  a.pop();
  a.length = start;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2, 3];
  const evilLen: any = { valueOf() { b.length = 0; return 2; } };
  if (evilLen <= b.length) b.length = evilLen;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const c: number[] = [1, 2, 3];
  c.length -= (c.pop(), c.pop(), 0);
  for (const x of c) { if (typeof x !== "function") { const n: number = x; if (n === undefined) holes++; } }

  const d: number[] = [1];
  d.length -= -2;
  for (const x of d) { const n: number = x; if (n === undefined) holes++; }

  const e: number[] = [1], f: number[] = [1, 2];
  if (e.length < f.length) {
    e.push(2, 3, 4);
    f.length = e.length;
  }
  for (const x of f) { const n: number = x; if (n === undefined) holes++; }
}

// N6. Filling loop attacks: `break`, `push()` 0 args, `i += 2`, `NaN` double-fill, evil limit `valueOf`
function badFillLoops(): void {
  const n3 = 3;
  const a: number[] = [];
  for (let i = 0; i < n3; i++) { a.push(1); if (flag) break; }
  a.length = n3;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [];
  for (let i = 0; i < n3; i++) b.push();
  b.length = n3;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const n4 = 4;
  const c: number[] = [];
  for (let i = 0; i < n4; i += 2) c.push(1);
  c.length = n4;
  for (const x of c) { if (typeof x !== "function") { const n: number = x; if (n === undefined) holes++; } }

  // NaN double-fill attack: first loop runs 0 times on NaN; second loop `NaN < target` also runs 0 times!
  const d: number[] = [];
  const bad = NaN;
  const target = 5;
  for (let i = 0; i < bad; i++) d.push(1);
  for (let i = bad; i < target; i++) d.push(1);
  d.length = target;
  for (const x of d) { const n: number = x; if (n === undefined) holes++; }

  const e: number[] = [];
  let calls = 0;
  const evilN: any = { valueOf() { return calls++ === 0 ? 0 : 4; } };
  for (let i = 0; i < evilN; i++) e.push(1);
  for (let i = 0; i < evilN; i++) e[i] = 2;
  for (const x of e) { const n: number = x; if (n === undefined) holes++; }
}

// N7. Fresh unescaped array attacks: escaped before call, closure captures it, `a[0]()` uses `this`, `a["length"] = 0`, `a[k] = 0` (`k = "length"`)
function badFreshEscapes(): void {
  const a: number[] = [1, 2, 3];
  for (let i = 0; i < a.length; i++) {
    sink = a;
    shrinkSink();
    a[i] = 9;
  }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2, 3];
  const zap = (): void => { b.length = 0; };
  for (let i = 0; i < b.length; i++) {
    zap();
    b[i] = 9;
  }
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const c: any[] = [function (this: any[]) { this.length = 0; }, 2];
  for (let i = 0; i < c.length; i++) {
    c[0]();
    c[i] = 9;
  }
  for (const x of c) { if (typeof x !== "function") { const n: number = x; if (n === undefined) holes++; } }

  const d: any = [1, 2, 3];
  for (let i = 0; i < d.length; i++) {
    d["length"] = 0;
    d[i] = 9;
  }
  for (const x of d) { const n: number = x; if (n === undefined) holes++; }

  const e: any = [1, 2, 3];
  const k: any = "length";
  for (let i = 0; i < e.length; i++) {
    e[k] = 0;
    e[i] = 9;
  }
  for (const x of e) { const n: number = x; if (n === undefined) holes++; }
}

// N8. Narrowed property callee mutated before callback invocation (`resolveSingleFn` must forbid `again` targets!)
function badNarrowedCallee(): void {
  const pure = (x: number): boolean => x === 99;
  const arr: number[] = [1, 2, 3];
  const dirty = (x: number): boolean => { arr.length = 0; return x === 2; };
  const holder: { fn: (x: number) => boolean } = { fn: pure };
  const swap = (): void => { holder.fn = dirty; };
  if (holder.fn === pure) {
    swap();
    arr[arr.findIndex(holder.fn)] = 9;
  }
  for (const x of arr) { const n: number = x; if (n === undefined) holes++; }
}

const seed = [new Item("a"), new Item("b"), new Item("c")];
const ok = [
  okSliceAndFresh(seed),
  okIndexSeek(seed, seed[1]!),
  okBackwards(seed),
  okLengthTrunc(seed, [...seed, new Item("d")]),
  okFillLoops(seed, 4),
];
badSliceArg();
badFakeSlice();
badSeek();
badBackwards();
badLengthTrunc();
badFillLoops();
badFreshEscapes();
badNarrowedCallee();
console.log(ok.join("|"), holes);
