// open: 94:49, 94:75, 98:52, 98:79, 107:9, 108:23, 108:61, 109:59, 109:92, 112:9, 113:12, 113:51, 113:77, 121:25, 121:59, 124:26, 124:59, 125:20, 125:53, 130:11, 131:12, 136:54, 136:81, 141:54, 141:81, 147:1, 147:71, 156:35, 156:77, 168:35, 168:77, 180:35, 180:77, 187:3, 189:35, 189:58, 189:77, 200:70, 200:98, 201:69, 201:97, 202:62, 202:90, 203:7, 203:68, 203:96, 219:68, 219:95, 223:11, 223:38, 228:11, 228:38, 233:11, 233:38, 238:11, 238:38, 243:11, 243:38
// Expanded in-bounds array indexing: cached length, length relations, interprocedural non-neg int returns,
// break-exiting loop mutations, and TypedArray/string/arguments tests.
let flip = false;
const coin = (): boolean => (flip = !flip);

// --- 1. Positive: cached length (`n > 0`, `n >= 2`, `n !== 0`, `if (n)`, `n === 1`, `!(n <= 0)`), conditional sub-length,
//        length relations (`<`, `!==`, string vs array), `.length` non-neg init, interprocedural fn + method, exitsLoop ---
function stepInner(i: number, w: boolean): number { return w ? i + 1 : i; }
function stepWrap(i: number, w: boolean): number { const j = stepInner(i, w); return j; }

class Parser {
  private advance(i: number, skip: boolean): number {
    if (skip) return i + 1;
    return i;
  }
  run(xs: readonly string[]): number {
    let i = 0, sum = 0;
    while (i < xs.length) {
      const s: string = xs[i];
      i++;
      i = i % 2 === 0 ? this.advance(i, s === "-") : this["advance"](i, s === "-");
      sum += s.length;
    }
    return sum;
  }
}

export function goodExpanded(xs: string[], ys: string[], str: string, flag: boolean): number {
  let sum = 0;
  const n = xs.length;
  if (n > 0) sum += xs[n - 1].length;
  if ((n) >= 2) sum += xs[n - 2].length;
  if (n !== 0) sum += xs[n - 1].length;
  if (n) sum += xs[n - 1].length;
  if (n === 1) sum += xs[n - 1].length;
  if (!(n <= 0)) sum += xs[n - 1].length;
  const n2 = xs["length"];
  if (n2 > 0) sum += xs[n2 - 1].length;

  const trimmed = xs.length - (flag ? 1 : 0);
  for (let i = 0; i < trimmed; i++) sum += xs[i].length;
  const count = flag ? xs.length - 1 : xs.length;
  for (let i = 0; i < count; i++) sum += xs[i].length;

  if (ys.length >= xs.length) {
    for (let i = 0; i < xs.length; i++) sum += ys[i].length;
  }
  if (!(ys.length < xs.length)) {
    for (let i = 0; i < xs.length; i++) sum += ys[i].length;
  }
  if (!(ys.length !== xs.length)) {
    for (let i = 0; i < xs.length; i++) sum += ys[i].length;
  }
  if (str.length === xs.length) {
    for (let i = 0; i < str.length; i++) sum += xs[i].length;
  }

  const first = xs.length;
  const arr = xs.slice();
  arr.push("z");
  for (let i = first; i < arr.length; i++) sum += arr[i].length;
  const sStart = str["length"];
  for (let i = sStart; i < arr.length; i++) sum += arr[i].length;

  let wi = 0;
  while (wi < xs.length) {
    sum += xs[wi].length;
    wi = stepWrap(wi + 1, flag);
  }
  sum += new Parser().run(xs);

  // Break-exiting loop mutation (`exitsLoop`), including read-before-mutate inside the breaking branch
  const a = xs.slice(), b = ys.slice();
  const shared = Math.min(a.length, b.length);
  for (let i = 0; i < shared; i++) {
    if (a[i].length !== b[i].length) {
      sum += a[i].length;
      a.length = i;
      break;
    }
  }
  return sum;
}

// --- 2. TypedArrays, strings, and `arguments` with all forms (sound: must not produce false proved) ---
export function checkOtherSeqs(u8: Uint8Array, str: string, xs: string[]): number {
  let sum = 0;
  const nu = u8.length;
  if (nu > 0) sum += u8[nu - 1] ?? 0;
  for (let i = u8.length - 1; i >= 0; i--) sum += u8[i] ?? 0;
  if (u8.length === xs.length) {
    // TypedArray length is excluded from lenLe (SharedArrayBuffer.grow on another thread)
    for (let i = 0; i < u8.length; i++) { const v: string = xs[i]; sum += v.length; }
  }
  // TypedArray.length is a prototype getter and can be shadowed via Object.defineProperty
  const uStart = u8.length;
  for (let i = uStart; i < xs.length; i++) { const v2: string = xs[i]; sum += v2.length; }
  const ns = str.length;
  if (ns > 0) sum += (str[ns - 1] ?? "").length;
  for (let i = str.length - 1; i >= 0; i--) sum += (str[i] ?? "").length;
  return sum;
}
export function badArguments(_a?: string): number {
  (arguments as any).length = 10;
  let sum = 0;
  const na = arguments.length;
  if (na > 0) { const x: string = arguments[na - 1]; sum += x.length; }
  for (let i = arguments.length - 1; i >= 0; i--) { const x: string = arguments[i]; sum += x.length; }
  const xs = ["a"];
  (arguments as any).length = -1;
  const start = arguments.length;
  for (let i = start; i < xs.length; i++) { const x: string = xs[i]; sum += x.length; }
  return sum;
}

// --- 3. Adversarial: fractional `Math.min`, negative `xs.length - 1` with `!== 0` / truthy, mutated `varMin`, fake `length` ---
export function badVarMinAndLen(xs: string[]): number {
  let sum = 0;
  const frac = Math.min(xs.length, 1.5);
  if (frac > 0) { const r1: string = xs[frac - 1]; sum += r1.length; }

  const neg = coin() ? xs.length - 1 : xs.length;
  if (neg !== 0) { const r2: string = xs[neg - 1]; sum += r2.length; }
  if (neg) { const r3: string = xs[neg - 1]; sum += r3.length; }

  let mutN = xs.length;
  if (mutN > 0) {
    mutN = 0;
    const r4: string = xs[mutN - 1];
    sum += r4.length;
  }

  const fakeNaN: any = { length: NaN };
  if (!(xs.length < fakeNaN.length)) {
    for (let i = 0; i < fakeNaN.length; i++) { const r5: string = xs[i]; sum += r5.length; }
  }

  const fakeNeg: any = { length: -1 };
  const badStart = fakeNeg.length;
  for (let i = badStart; i < xs.length; i++) { const r6: string = xs[i]; sum += r6.length; }
  return sum;
}

// --- 4. Adversarial: interprocedural non-neg int traps (falls off, bare return, reassigned param, default param,
//        overridden method, accessor override, own-property method shadow) ---
function mayFallOff(i: number): number { if (coin()) return i; return undefined as unknown as number; }
function fallsOff(i: number): any { if (i > 5) return i; }
function bareRet(i: number): any { if (i === 0) return; return i; }
function mutParam(i: number): number { i = -1; return i; }

class BaseStep {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, s = 0;
    while (i < xs.length) { const x: string = xs[i]; i = this.step(i); s += x.length; }
    return s;
  }
}
class SubStep extends BaseStep {
  override step(_i: number): number { return -1; }
}

class BaseAccStep {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, s = 0;
    while (i < xs.length) { const x: string = xs[i]; i = this.step(i); s += x.length; }
    return s;
  }
}
class SubAccStep extends BaseAccStep {
  override get step(): (i: number) => number { return () => -1; }
}

class OwnStep {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, s = 0;
    while (i < xs.length) { const x: string = xs[i]; i = this.step(i); s += x.length; }
    return s;
  }
}

class ForeignThisStep {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, s = 0;
    while (i < xs.length) { const x: string = xs[i]; i = this.step(i); s += x.length; }
    return s;
  }
}

class EvilStep {
  step(_i: number): number { return -1; }
}

export function badCalls(xs: string[]): number {
  let sum = 0;
  let i1 = 0; i1 = fallsOff(i1) + 1; if (!(i1 >= xs.length)) { const r1: string = xs[i1]; sum += r1.length; }
  let i2 = 0; i2 = bareRet(i2) + 1; if (!(i2 >= xs.length)) { const r2: string = xs[i2]; sum += r2.length; }
  let i3 = 0; i3 = mutParam(i3); if (i3 < xs.length) { const r3: string = xs[i3]; sum += r3.length; }
  let i5 = 0; i5 = mayFallOff(i5); if (!(i5 >= xs.length)) { const r5: string = xs[i5]; sum += r5.length; }
  sum += new SubStep().run(xs);
  sum += new SubAccStep().run(xs);
  const os = new OwnStep();
  (os as any).step = (): number => -1;
  sum += os.run(xs);
  const ft = new ForeignThisStep();
  sum += ft.run.call(new EvilStep(), xs);
  return sum;
}

// --- 5. Adversarial: all `exitsLoop` traps (try/finally, try/catch, switch, inner loop break, break L, continue, inside(at, cur)) ---
export function badExitsLoop(): number {
  let sum = 0;
  const a1 = ["a", "b"], n1 = a1.length;
  for (let i = 0; i < n1; i++) {
    try { if (i === 0) { a1.length = 0; break; } } finally { const r1: string = a1[i]; sum += r1.length; }
  }
  const a2 = ["a", "b"], n2 = a2.length;
  for (let i = 0; i < n2; i++) {
    const r2: string = a2[i]; sum += r2.length;
    try { if (i === 0) { a2.length = 0; throw new Error(); } } catch { }
  }
  const a3 = ["a", "b"], n3 = a3.length;
  for (let i = 0; i < n3; i++) {
    const r3: string = a3[i]; sum += r3.length;
    switch (i) { case 0: { a3.length = 0; break; } }
  }
  const a4 = ["a", "b"], n4 = a4.length;
  for (let i = 0; i < n4; i++) {
    const r4: string = a4[i]; sum += r4.length;
    for (let j = 0; j < 1; j++) { a4.length = 0; break; }
  }
  const a5 = ["a", "b"], n5 = a5.length;
  for (let i = 0; i < n5; i++) {
    const r5: string = a5[i]; sum += r5.length;
    L: { if (i === 0) { a5.length = 0; break L; } }
  }
  const a6 = ["a", "b"], n6 = a6.length;
  for (let i = 0; i < n6; i++) {
    const r6: string = a6[i]; sum += r6.length;
    if (i === 0) { a6.length = 0; continue; }
  }
  return sum;
}

const safe = (f: () => number): void => { try { void f(); } catch { } };
safe(() => goodExpanded(["a", "bc"], ["x", "yz"], "ab", true));
safe(() => goodExpanded(["a"], ["x"], "a", false));
safe(() => goodExpanded([], [], "", true));
safe(() => checkOtherSeqs(new Uint8Array([1, 2]), "ab", ["a", "b"]));
safe(() => badArguments("x"));
safe(() => badVarMinAndLen(["a", "b"]));
safe(() => badVarMinAndLen([]));
safe(() => badCalls(["a", "b"]));
safe(badExitsLoop);
// in part: 87:32, 89:14, 90:22, 91:16, 91:51, 92:7, 94:25, 97:18, 107:14, 108:35, 109:16, 109:71, 112:17
