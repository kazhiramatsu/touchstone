// open: 94:14, 94:30, 97:14, 97:30, 98:9, 98:38, 100:3, 101:14, 101:19, 101:33, 103:35, 108:14, 108:34, 112:14, 112:34, 115:14, 115:34, 117:14, 117:34, 118:9, 119:39, 119:52, 121:12, 121:27, 122:14, 122:19, 122:34, 123:9, 124:42, 124:58, 125:4, 125:13, 126:14, 126:19, 126:37, 130:14, 130:38, 131:9, 132:20, 133:43, 133:61, 134:14, 134:19, 134:37, 139:9, 140:34, 140:43, 142:11, 142:33, 143:14, 143:19, 143:30, 145:9, 146:35, 146:44, 147:11, 147:21, 148:14, 148:19, 148:30, 150:9, 151:35, 151:44, 152:3, 152:5, 153:14, 153:19, 153:30, 155:9, 156:35, 156:44, 157:3, 157:5, 158:14, 158:19, 158:30, 163:9, 164:32, 164:41, 166:11, 166:35, 167:14, 167:19, 167:30, 169:9, 170:32, 170:41, 171:11, 171:33, 172:14, 172:19, 172:30, 174:9, 175:32, 175:41, 176:3, 176:5, 177:14, 177:19, 177:30, 182:9, 183:56, 183:65, 185:11, 185:34, 186:14, 186:19, 186:30, 188:9, 189:56, 189:65, 190:3, 190:5, 191:14, 191:19, 191:30, 196:10, 196:34, 196:44, 200:11, 202:13, 202:42, 203:16, 203:21, 203:32, 204:11, 205:5, 205:7, 206:16, 206:21, 206:32, 212:9, 213:39, 213:48, 216:11, 216:34, 217:14, 217:19, 217:30, 219:9, 220:40, 220:49, 222:3, 222:5, 223:14, 223:19, 223:30, 233:14, 233:37, 237:9, 238:3, 238:3, 238:23, 238:23, 239:14, 239:38, 244:9, 245:59, 245:68, 247:11, 247:54, 248:14, 248:19, 248:30, 250:9, 251:59, 251:68, 252:3, 252:5, 253:14, 253:19, 253:30, 258:9, 260:11, 261:41, 261:50, 262:5, 264:14, 264:19, 264:30, 269:9, 270:44, 270:53, 272:11, 272:32, 273:14, 273:19, 273:30, 275:9, 276:44, 276:53, 277:3, 277:5, 278:14, 278:19, 278:30, 286:30, 291:9, 293:35, 293:44, 295:11, 296:5, 297:5, 299:14, 299:19, 299:30, 307:14, 307:30, 311:14, 311:31
// In-bounds array writes (`0 <= i <= xs.length`, including `xs[0] = v` and `xs[xs.length] = v`) introduce no holes.
// Out-of-bounds writes, writes whose RHS or intervening effects shrink the array (calls, `new` with/without parens,
// tagged templates, `super`, getters, iteration, `using`, `await`, `valueOf` coercion, TypedArray coercion, non-number keys)
// MUST still mark the array sparse so iteration sees `undefined`.
class Item { constructor(readonly tag: string) {} }
const flag = Math.random() >= 0;

// ---- POSITIVE CASES (no holes -> iteration and reads are PROVED non-undefined) ----

// 1. Constant index 0 on empty and non-empty arrays, even when RHS shrinks the array
function writeZero(): string {
  const a: Item[] = [];
  a[0] = new Item("z0");
  const b: Item[] = [new Item("b0"), new Item("b1")];
  b[0] = (b.pop(), new Item("z1"));
  let out = "";
  for (const x of a) out += x.tag;
  for (const x of b) out += x.tag;
  return out;
}

// 2. `xs[xs.length] = v`, `xs[xs.length - 1] = v` (even on empty array -> index `-1` creates no holes), and `holder.items[holder.items.length] = v`
function writeAtLength(): string {
  const xs: Item[] = [];
  const a = new Item("a"), b = new Item("b");
  xs[xs.length - 1] = a;
  xs[xs.length] = a;
  xs[xs.length - 1] = b;
  xs[xs.length] = b;
  const holder = { items: [a] };
  holder.items[holder.items.length] = b;
  let out = "";
  for (const x of xs) out += x.tag;
  for (const x of holder.items) out += x.tag;
  return out;
}

// 3. Loop `for (let i = 0; i < xs.length; i++) xs[i] = obj` and cached length `const len = xs.length`
function writeInLoop(): string {
  const xs: Item[] = [new Item("x"), new Item("y")];
  const rep = new Item("r");
  for (let i = 0; i < xs.length; i++) xs[i] = rep;
  const len = xs.length;
  for (let i = 0; i < len; i++) xs[i] = rep;
  let out = "";
  for (const x of xs) out += x.tag;
  return out;
}

// 4. `if (xs.length > 0) xs[1] = v`, `if (i <= xs.length) xs[i] = v`, `const n = xs.length; xs[n] = v`, dense literal,
// and general `writeLe` (any number `q < xs.length` / `q <= xs.length`, including negative, fractional, NaN — no holes!).
function writeOtherInBounds(xs: Item[], idx: number, raw: number): string {
  const v = new Item("v");
  if (xs.length > 0) xs[1] = v;
  const j = idx >>> 0;
  if (j <= xs.length) xs[j] = v;
  const n = xs.length;
  xs[n] = v;
  if (raw < xs.length) xs[raw] = v;
  if (raw <= xs.length) xs[raw] = v;
  const grown: Item[] = [];
  while (grown.length <= raw) grown.push(v);
  grown[raw] = v;
  const pair: Item[] = [v, v];
  pair[1] = v;
  pair[2] = v;
  let out = "";
  for (const x of xs) out += x.tag;
  for (const x of grown) out += x.tag;
  for (const x of pair) out += x.tag;
  return out;
}

// 5. Compound assignment and `++` on primitive numbers
function writeCompound(): number {
  const ns: number[] = [1, 2, 3];
  for (let i = 0; i < ns.length; i++) {
    ns[i] += 10;
    ns[i]++;
  }
  let sum = 0;
  for (const n of ns) sum += n;
  return sum;
}

// ---- NEGATIVE / ADVERSARIAL CASES (each with its own open goal observing `undefined`!) ----
let holes = 0;

// N1. Out-of-bounds constant writes, same-statement shrink after literal, and `writeLe` MUST NOT discharge array READS
function badConst(raw: number): void {
  const a: number[] = [];
  a[1] = 10;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }
  const b: number[] = [1];
  if (b.length > 0) b[2] = 20;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }
  const pair: number[] = [1, 2], _ = pair.pop();
  void _;
  pair[2] = 20;
  for (const x of pair) { const n: number = x; if (n === undefined) holes++; }
  const dense: number[] = [1, 2];
  if (raw < dense.length) { const readVal: number = dense[raw]; if (readVal === undefined) holes++; }
  const broke: number[] = [];
  const targetIdx = flag ? 2 : 3;
  while (broke.length <= targetIdx) { if (flag) break; broke.push(1); }
  broke[targetIdx] = 9;
  for (const x of broke) { const n: number = x; if (n === undefined) holes++; }
  const reass: number[] = [1, 2];
  let r = raw;
  if (r < reass.length) { r = 5; reass[r] = 9; }
  for (const x of reass) { const n: number = x; if (n === undefined) holes++; }
  const diff1: number[] = [], diff2: number[] = [], longOther: number[] = [1, 2, 3];
  diff1[longOther.length] = 9;
  for (const x of diff1) { const n: number = x; if (n === undefined) holes++; }
  diff2[longOther.length - 1] = 9;
  for (const x of diff2) { const n: number = x; if (n === undefined) holes++; }
  const destr: number[] = [1, 2];
  const shrinkDestr = (): number => { destr.pop(); destr.pop(); return 9; };
  let di = 1;
  if (di < destr.length) [destr[di]] = [shrinkDestr()];
  for (const x of destr) { const n: number = x; if (n === undefined) holes++; }
  const destrLen: number[] = [1, 2];
  const shrinkDestrLen = (): number => { destrLen.pop(); destrLen.pop(); return 9; };
  [destrLen[destrLen.length]] = [shrinkDestrLen()];
  for (const x of destrLen) { const n: number = x; if (n === undefined) holes++; }
  const propSwap = { arr: [1, 2] as number[] };
  const shortSwap: number[] = [];
  if (di < propSwap.arr.length) { propSwap.arr = shortSwap; propSwap.arr[di] = 9; }
  for (const x of shortSwap) { const n: number = x; if (n === undefined) holes++; }
  const chainArr: number[] = [1, 2];
  const chainLen = chainArr.length;
  for (let ci = 0; ci < chainLen; ci++) { chainArr[ci] = 9; chainArr.pop(); }
  for (const x of chainArr) { const n: number = x; if (n === undefined) holes++; }
}

// N2. Function call shrinking between check and write, in RHS of `xs[i] = f()`, and in RHS of `xs[xs.length] = f()`
function badCall(): void {
  const a: number[] = [1, 2];
  const shrink = (): number => { a.pop(); a.pop(); return 9; };
  let i = 1;
  if (i < a.length) { shrink(); a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  const shrinkB = (): number => { b.pop(); b.pop(); return 9; };
  if (i < b.length) b[i] = shrinkB();
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const c: number[] = [1, 2];
  const shrinkC = (): number => { c.pop(); c.pop(); return 9; };
  c[c.length] = shrinkC();
  for (const x of c) { const n: number = x; if (n === undefined) holes++; }

  const d: number[] = [1, 2];
  const shrinkD = (): number => { d.pop(); d.pop(); return 9; };
  d[d.length - 1] = shrinkD();
  for (const x of d) { const n: number = x; if (n === undefined) holes++; }
}

// N3. `new` with parens AND without parens shrinking `xs`
function badNew(): void {
  const a: number[] = [1, 2];
  class PopA { constructor() { a.pop(); a.pop(); } }
  let i = 1;
  if (i < a.length) { new PopA(); a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  class PopB { constructor() { b.pop(); b.pop(); } }
  if (i < b.length) { new PopB; b[i] = 1; }
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const c: number[] = [1, 2];
  class PopC { constructor() { c.pop(); c.pop(); } }
  c[c.length] = (new PopC, 1);
  for (const x of c) { const n: number = x; if (n === undefined) holes++; }
}

// N4. Tagged template shrinking `xs`
function badTag(): void {
  const a: number[] = [1, 2];
  const tagA = (_s: TemplateStringsArray): number => { a.pop(); a.pop(); return 1; };
  let i = 1;
  if (i < a.length) { tagA`pop`; a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  const tagB = (_s: TemplateStringsArray): number => { b.pop(); b.pop(); return 1; };
  b[b.length] = tagB`pop`;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }
}

// N5. `super` method call shrinking `xs`
class SuperBase {
  shrink(xs: number[]): number { xs.pop(); xs.pop(); return 1; }
}
class SuperSub extends SuperBase {
  run(): void {
    const a: number[] = [1, 2];
    let i = 1;
    if (i < a.length) { super.shrink(a); a[i] = 1; }
    for (const x of a) { const n: number = x; if (n === undefined) holes++; }
    const b: number[] = [1, 2];
    b[b.length] = super.shrink(b);
    for (const x of b) { const n: number = x; if (n === undefined) holes++; }
  }
}

// N6. Getter shrinking `xs`, AND unsteady getter returning shorter array on first read than `.length` read
function badGetter(): void {
  const a: number[] = [1, 2];
  class PopGetter { get g(): number { a.pop(); a.pop(); return 1; } }
  const pg = new PopGetter();
  let i = 1;
  if (i < a.length) { void pg.g; a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  class PopGetterB { get g(): number { b.pop(); b.pop(); return 1; } }
  const pgb = new PopGetterB();
  b[b.length] = pgb.g;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }

  const shortArr: number[] = [];
  const longArr: number[] = [1, 2, 3];
  let flakyFlip = false;
  class FlakyBox {
    get items(): number[] { flakyFlip = !flakyFlip; return flakyFlip ? shortArr : longArr; }
  }
  const fb = new FlakyBox();
  fb.items[fb.items.length] = 7;
  for (const x of shortArr) { const n: number = x; if (n === undefined) holes++; }

  const shortArr2: number[] = [];
  let calls2 = 0;
  const looseBox = { get looseItems(): number[] { return calls2++ === 0 ? shortArr2 : longArr; } };
  looseBox.looseItems[looseBox.looseItems.length] = 7;
  for (const x of shortArr2) { const n: number = x; if (n === undefined) holes++; }
}

// N7. Custom iteration shrinking `xs`
function badIter(): void {
  const a: number[] = [1, 2];
  const iterA = { [Symbol.iterator]() { return { next() { a.pop(); a.pop(); return { done: true, value: undefined }; } }; } };
  let i = 1;
  if (i < a.length) { for (const _ of iterA) void _; a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  const iterB = { [Symbol.iterator]() { return { next() { b.pop(); b.pop(); return { done: true, value: undefined }; } }; } };
  b[b.length] = ([...iterB], 1);
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }
}

// N8. `using` disposer shrinking `xs`
function badUsing(): void {
  const a: number[] = [1, 2];
  let i = 1;
  if (i < a.length) {
    { using _d = { [Symbol.dispose]() { a.pop(); a.pop(); } }; void _d; }
    a[i] = 1;
  }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }
}

// N9. `await` allowing a concurrent microtask to shrink `xs`
async function badAwait(): Promise<void> {
  const a: number[] = [1, 2];
  const p = Promise.resolve().then(() => { a.pop(); a.pop(); return 1; });
  let i = 1;
  if (i < a.length) { await p; a[i] = 1; }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }

  const b: number[] = [1, 2];
  const q = Promise.resolve().then(() => { b.pop(); b.pop(); return 1; });
  b[b.length] = await q;
  for (const x of b) { const n: number = x; if (n === undefined) holes++; }
}

// N10. `xs[i]++` where `xs[i]` is an object whose `valueOf()` shrinks `xs`
function badStepCoerce(): void {
  const a: any[] = [1, { valueOf() { a.pop(); a.pop(); return 5; } }];
  let i = 1;
  if (i < a.length) a[i]++;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }
}

// N11. TypedArray store coercing value whose `valueOf()` shrinks `xs`
function badTypedArrayCoerce(): void {
  const a: number[] = [1, 2];
  const ta = new Int32Array(2);
  const evil: any = { valueOf() { a.pop(); a.pop(); return 1; } };
  let i = 1;
  if (i < a.length) {
    ta[0] = evil;
    a[i] = 1;
  }
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }
}

// N12. Non-number index passing `k < a.length` via `valueOf()` (0) while indexing via `toString()` ("5"), plus primitive bigint key
function badNonNumKey(): void {
  const a: number[] = [1];
  const k: any = { valueOf() { return 0; }, toString() { return "5"; } };
  if (k < a.length) a[k] = 1;
  for (const x of a) { const n: number = x; if (n === undefined) holes++; }
  const ab: number[] = [1];
  const kb: any = 0n;
  if (kb < ab.length) ab[kb] = 1;
  for (const x of ab) { const n: number = x; if (n === undefined) holes++; }
}

const ok = [
  writeZero(),
  writeAtLength(),
  writeInLoop(),
  writeOtherInBounds([new Item("init")], 0, -1),
  writeOtherInBounds([new Item("init")], 0, 1.5),
  writeOtherInBounds([new Item("init")], 0, NaN),
  String(writeCompound()),
];
badConst(-1);
badCall();
badNew();
badTag();
new SuperSub().run();
badGetter();
badIter();
badUsing();
badStepCoerce();
badTypedArrayCoerce();
badNonNumKey();
void badAwait();
console.log(ok.join("|"), holes);
// in part: 292:9, 296:5
