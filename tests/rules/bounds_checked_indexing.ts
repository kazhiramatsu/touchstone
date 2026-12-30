// open: 96:1, 106:32, 108:33, 110:32, 111:55, 113:74, 114:9, 119:31, 127:28, 134:38, 136:35, 139:40, 145:40, 147:44, 149:49, 151:47, 154:56, 157:32, 164:41, 166:55, 169:41, 172:7, 179:36, 185:27, 187:15, 190:55, 196:9, 197:23, 197:47, 197:54, 199:48, 201:48, 202:9, 203:23, 203:49, 203:56, 209:3, 211:13, 217:35, 221:3, 223:13, 226:30, 232:30, 233:30, 234:51
// Bounds-checked array indexing: proved loops/guards and adversarial open cases.
class A { a = 1; }
class P { p = 1; }
const a = new A();
const pVal = new P();
const useA = (x: A): number => x.a;
const makeDense = (): A[] => { const xs: A[] = []; xs.push(a); xs.push(a); return xs; };

// --- PROVED ---
// 1. Standard for-loop with push to output
{
  const xs = makeDense(), out: A[] = [];
  for (let i = 0; i < xs.length; i++) out.push(xs[i]!);
  for (let i = 0; i < out.length; i++) console.log(useA(out[i]!));
}

// 2. While loop with post-read increment, sum bounds i + 1 and i + n
{
  const xs = makeDense();
  let i = 0;
  while (i < xs.length) {
    const x = xs[i]!;
    console.log(useA(x));
    i++;
  }
  for (let k = 0; k + 1 < xs.length; k += 2) console.log(useA(xs[k]!), useA(xs[k + 1]!));
  let j = 0;
  const step = 1;
  while (j + step < xs.length) { console.log(useA(xs[j]!), useA(xs[j + step]!)); j += step; }
}

// 3. Transitive upper bounds: const len, for-init len, Math.min, nested j < i
{
  const xs = makeDense(), ys = makeDense();
  let sum = 0;
  const len = xs.length;
  for (let i = 0; i < len; i++) sum += useA(xs[i]!);
  for (let i = 0, n = xs.length; i < n; i++) sum += useA(xs[i]!);
  const shared = Math.min(xs.length, ys.length);
  for (let i = 0; i < shared; i++) sum += useA(xs[i]!) + useA(ys[i]!);
  for (let i = 0; i < xs.length; i++) for (let j = 0; j < i; j++) sum += useA(xs[j]!);
  console.log(sum);
}

// 4. minLen guards, early return, ternary, &&, ||, negated >=, <= length - 1
{
  const xs = makeDense();
  if (xs.length > 0) console.log(useA(xs[0]!), useA(xs[xs.length - 1]!));
  if (xs.length >= 2) console.log(useA(xs[0]!), useA(xs[1]!), useA(xs[xs.length - 2]!));
  if (xs.length === 1) console.log(useA(xs[0]!));
  if (xs.length) console.log(useA(xs[0]!));
  console.log(xs.length > 0 ? useA(xs[0]!) : 0);
  console.log(xs.length > 0 && useA(xs[0]!));
  console.log(xs.length === 0 || useA(xs[xs.length - 1]!));
  const f = (list: A[]): number => {
    if (list.length === 0) return 0;
    return useA(list[0]!) + useA(list[list.length - 1]!);
  };
  console.log(f(xs));
  const g = (list: A[]): number => {
    const idx = 0;
    if (idx >= list.length) return 0;
    return useA(list[idx]!);
  };
  console.log(g(xs));
  for (let i = 0; i <= xs.length - 1; i++) console.log(useA(xs[i]!)); for (let i = 0; i <= xs.length - 2; i++) console.log(useA(xs[i + 1]!));
}

// 5. Property receiver `this.items[i]`, >>> 0 non-neg int, dense after pop/length=0, callback after read
class Holder {
  items: A[] = makeDense();
  sum(): number {
    let s = 0;
    for (let i = 0; i < this.items.length; i++) s += useA(this.items[i]!);
    return s;
  }
}
console.log(new Holder().sum());
{
  const xs = makeDense();
  const u = (Math.random() < 0 ? -5 : 0) >>> 0;
  if (u < xs.length) console.log(useA(xs[u]!));
  xs.pop();
  for (let i = 0; i < xs.length; i++) console.log(useA(xs[i]!));
  xs.length = 0;
  xs.push(a);
  for (let i = 0; i < xs.length; i++) console.log(useA(xs[i]!));
  let r = 0;
  const cb = (x: A): boolean => { xs.pop(); return x.a > 0; };
  while (r < xs.length && cb(xs[r]!)) r++;
}

// --- ADVERSARIAL (MUST STAY OPEN) ---
// 6. Unconstrained parameter index (could be 0.5 or -1)
function badParam(xs: A[], i: number): A {
  if (i >= 0 && i < xs.length) return xs[i]!;
  return a;
}
console.log(badParam(makeDense(), 0.5));

// 7. Negative, fractional, decremented, var, closure-mutated index
{
  const xs = makeDense();
  const neg: number = -1;
  if (neg < xs.length) { const x: A = xs[neg]!; console.log(x); }
  const frac = 0.5;
  if (frac < xs.length) { const x: A = xs[frac]!; console.log(x); }
  let dec = 1; dec--; dec--;
  if (dec < xs.length) { const x: A = xs[dec]!; console.log(x); }
  for (var vi: any = 0; vi < xs.length; vi++) { const x: A = xs[vi]!; console.log(x); }
  for (let k = 0; k < 1; k++) {
    if (k === 0) { const y = hoisted + 1; if (!(y >= xs.length)) { const x: A = xs[y]!; console.log(x); } }
    var hoisted = 0;
  }
  let cm = 0;
  const mutateI = (): void => { cm = -1; };
  mutateI();
  if (cm < xs.length) { const x: A = xs[cm]!; console.log(x); }
}

// 8. NaN in transitive negated comparison !(i >= lim)
{
  const xs = makeDense();
  const lim = Math.min(xs.length, 0 / 0);
  const i = 0;
  if (!(i >= lim)) { const x: A = xs[i]!; console.log(x); }
}

// 9. Index incremented BEFORE read or inside condition, or array variable reassigned
{
  const xs = makeDense();
  let i = 0;
  while (i < xs.length) { i++; const x: A = xs[i]!; console.log(x); }
  let j = 0;
  while (j++ < xs.length) { const x: A = xs[j]!; console.log(x); }
  let re = makeDense();
  let r0 = 0;
  if (r0 < re.length) { re = []; const x: A = re[r0]!; console.log(x); }
}

// 10. Array shrunk between check and read (pop, shift, splice, length = 0, comma in condition, comma in index)
{
  const xs = makeDense();
  if (xs.length > 0) { xs.pop(); const x: A = xs[0]!; console.log(x); }
  const xs2 = makeDense();
  if (xs2.length > 0) { xs2.shift(); const x: A = xs2[0]!; console.log(x); }
  const xs3 = makeDense();
  if (xs3.length > 0) { xs3.splice(0, 2); const x: A = xs3[0]!; console.log(x); }
  const xs4 = makeDense();
  if (xs4.length > 0) { xs4.length = 0; const x: A = xs4[0]!; console.log(x); }
  const xs5 = makeDense();
  const i5 = 0;
  if (xs5.length > (xs5.pop(), xs5.pop(), i5)) { const x: A = xs5[i5]!; console.log(x); }
  const xs6 = makeDense();
  const i6 = 0;
  if (i6 < xs6.length) { const x: A = xs6[(xs6.pop(), xs6.pop(), i6)]!; console.log(x); }
}

// 11. Shrinking AFTER read inside loop with cached len, incrementor mutating cached n, lib call in cached loop, or inner loop
{
  const xs = makeDense();
  const len = xs.length;
  for (let i = 0; i < len; i++) { const x: A = xs[i]!; console.log(x); xs.pop(); }
  const xs2 = makeDense();
  for (let i = 0, n = xs2.length; i < n; i++) { const x: A = xs2[i]!; console.log(x); xs2.pop(); }
  const xs3 = makeDense();
  for (let i = 0; i < xs3.length; i++) {
    for (let k = 0; k < 2; k++) { const x: A = xs3[i]!; console.log(x); xs3.pop(); }
  }
  const xs4 = makeDense();
  let bad4: A = a;
  for (let i = 0, n = xs4.length; i < n; i++, n++) { bad4 = xs4[i]!; if (i > 1) break; }
  console.log(bad4);
}

// 12. Unknown callback or closure or await between check and read
function badCallback(xs: A[], cb: () => void): void {
  if (xs.length > 0) { cb(); const x: A = xs[0]!; console.log(x); }
}
const emptied = makeDense(); badCallback(emptied, () => { emptied.length = 0; });
{
  const xs = makeDense();
  let fn: () => A = () => a;
  if (xs.length > 0) fn = () => xs[0]!;
  xs.pop(); xs.pop();
  console.log(fn());
}
async function badAwait(xs: A[]): Promise<void> {
  if (xs.length > 0) { await Promise.resolve(); const x: A = xs[0]!; console.log(x); }
}
void badAwait(makeDense());

// 13. Sparse arrays, plain object with length, getter receiver, Proxy receiver, mutated property, optional chain
{
  const sp: A[] = [, a] as any;
  for (let i = 0; i < sp.length; i++) { const x: A = sp[i]!; console.log(x); }
  const del: A[] = []; del.push(a); del.push(a); delete (del as any)[0];
  for (let i = 0; i < del.length; i++) { const x: A = del[i]!; console.log(x); }
  const far: A[] = []; far.push(a); far[5] = a;
  for (let i = 0; i < far.length; i++) { const x: A = far[i]!; console.log(x); }
  const fake: A[] = { length: 2 } as any;
  for (let i = 0; i < fake.length; i++) { const x: A = fake[i]!; console.log(x); }
}
let shiftyFlip = false;
const shiftyDense = makeDense(), shiftyEmpty: A[] = [];
class Shifty {
  get items(): A[] { shiftyFlip = !shiftyFlip; return shiftyFlip ? shiftyDense : shiftyEmpty; }
  read(): A { for (let i = 0; i < this.items.length; i++) return this.items[i]!; return a; }
}
console.log(new Shifty().read());
{
  let flip = false;
  const p = new Proxy({ items: [pVal] }, {
    get(_t, k) { if (k === "items") { flip = !flip; return flip ? [pVal] : []; } return undefined; }
  });
  if (p.items.length > 0) { const x: P = p.items[0]!; console.log(x); }
}
class Reassign {
  items: A[] = makeDense();
  read(): A { for (let i = 0; i < this.items.length; i++) { this.items = []; return this.items[i]!; } return a; }
}
console.log(new Reassign().read());
{
  const xs: A[] | undefined = makeDense();
  if (xs.length > 0) { const x: A = xs?.[0]!; console.log(x); }
}

// 14. Out-of-bounds minLen and offset
{
  const xs = makeDense();
  if (xs.length > 0) { const x: A = xs[1]!; console.log(x); }
  if (xs.length > 0) { const x: A = xs[xs.length - 2]!; console.log(x); }
  for (let i = 0; i + 1 < xs.length; i++) { const x: A = xs[i + 2]!; console.log(x); }
}
