// open: 112:11, 113:12, 128:11, 129:12, 138:3, 140:1, 142:11, 142:18, 153:1, 155:11, 155:18, 170:11, 171:12, 187:11, 188:12, 201:9, 202:10, 214:9, 215:10, 233:9, 234:10, 251:9, 252:10, 268:3, 271:1, 274:7, 276:11, 277:12, 282:9, 283:10, 287:11, 288:12, 312:11, 313:12, 318:11, 319:12, 325:11, 326:12, 333:11, 334:12, 339:21, 339:53, 344:54, 349:6, 350:52
// Pure class getters and round-trip setters: positive patterns, equivalent syntactic forms, and adversarial traps.
class T { constructor(readonly v: number) {} }
const make = (): T => new T(1);
enum Tag { Ok = 1 }
const CONST_T = new T(2);

// --- 1. Positive: direct 1-hop, private #field, direct 2-hop, method helper, function helper, ?., ??, bracket, parens ---
class Direct1 {
  #val: T | undefined = undefined;
  get item(): T | undefined { return this.#val; }
  set item(v: T | undefined) { this.#val = v; }
  get #privItem(): T | undefined { return this.#val; }
  set #privItem(v: T | undefined) { this.#val = v; }
  usePriv(): number {
    this.#privItem = make();
    const r: T = this.#privItem;
    return r.v;
  }
  get tagged(): T | undefined { return Tag.Ok === 1 ? this.#val : CONST_T; }
}

class Holder {
  val: T | undefined = undefined;
  opt: T | undefined = undefined;
  fnVal: T | undefined = undefined;
  direct2: T | undefined = undefined;
}

function holderOf(o: WithFnHelper): Holder {
  let h = o.box;
  if (h === undefined) { h = new Holder(); o.box = h; }
  return h;
}

class WithFnHelper {
  box: Holder | undefined = undefined;
  get fnVal(): T | undefined { const h = this.box; return h !== undefined ? h.fnVal : undefined; }
  set fnVal(v: T | undefined) { if (v !== undefined || this.box !== undefined) holderOf(this).fnVal = v; }
  get opt(): T | undefined { return this.box?.opt; }
  set opt(v: T | undefined) { (this.box ??= new Holder()).opt = v; }
}

class WithMethodHelper {
  private rare: Holder | undefined = undefined;
  private rareOrNew(): Holder {
    let r = this.rare;
    if (r === undefined) { r = new Holder(); this.rare = r; }
    return r;
  }
  get val(): T | undefined {
    const r = this.rare;
    if (r === undefined) return undefined;
    return r.val;
  }
  set val(v: T | undefined) {
    if (v === undefined && this.rare === undefined) return;
    this.rareOrNew().val = v;
  }
}

class Direct2 {
  readonly box = new Holder();
  get direct2(): T | undefined { return this.box.direct2; }
  set direct2(v: T | undefined) { this.box.direct2 = v; }
}

export function goodPureGetters(): number {
  const d1 = new Direct1();
  d1.item = make();
  const a1: T = d1.item;
  const a2: T = d1["item"];
  const a3: T = (d1).item;
  const a4: number = d1.tagged !== undefined ? d1.tagged.v : 0;

  const wf = new WithFnHelper();
  if (wf.fnVal === undefined) wf.fnVal = make();
  const b1: T = wf.fnVal;
  wf["opt"] ??= make();
  const b2: T = wf.opt;

  const wm = new WithMethodHelper();
  wm.val ??= make();
  const c1: T = wm.val;

  const d2 = new Direct2();
  d2.direct2 = make();
  const e1: T = d2.direct2;

  return a1.v + a2.v + a3.v + a4 + d1.usePriv() + b1.v + b2.v + c1.v + e1.v;
}

// --- 2. Positive: Plain class unaffected by unrelated impure getter or pure getter's extra deps ---
let flip = 0;
class ImpurePeer { get peer(): T | undefined { return flip++ % 2 === 0 ? make() : undefined; } }
class PlainPeer { peer: T | undefined = make(); }
class ExtraPeer { peer: T | undefined = make(); }
class PurePeer {
  extra: ExtraPeer | undefined = new ExtraPeer();
  get peer(): T | undefined { const e = this.extra; return e === undefined ? undefined : e.peer; }
}
export function goodPeerIsolation(p: PlainPeer, u: PurePeer): number {
  if (p.peer !== undefined) {
    u.extra = undefined;
    const r: T = p.peer;
    return r.v;
  }
  return 0;
}
export function badImpurePeer(x: ImpurePeer): number {
  if (x.peer !== undefined) {
    const r: T = x.peer;
    return r.v;
  }
  return 0;
}

// --- 3. Adversarial: mutable outer let read inside getter ---
let outerFlag = true;
class OuterFlagGetter {
  a: T | undefined = make();
  b: T | undefined = undefined;
  get flagVal(): T | undefined { return outerFlag ? this.a : this.b; }
}
export function badOuterFlag(o: OuterFlagGetter): number {
  if (o.flagVal !== undefined) {
    outerFlag = false;
    const r: T = o.flagVal;
    return r.v;
  }
  return 0;
}

// --- 4. Adversarial: coercing operator (`+`) inside getter triggers valueOf ---
let coerceTurn = 0;
class CoercingGetter {
  box: any = { valueOf() { return coerceTurn++ % 2 === 0 ? 1 : 2; } };
  get coerced(): number { return this.box + 0; }
}
export function badCoercingGetter(o: CoercingGetter): number {
  if (o.coerced === 1) {
    const r: 1 = o.coerced as unknown as 1;
    return r;
  }
  return 0;
}

// --- 5. Adversarial: getter reading TypedArray indexed element (`isIndexed`) ---
class IndexedGetter {
  readonly u8 = new Uint8Array(1);
  get idxVal(): number | undefined { return this.u8["0"]; }
}
export function badIndexedGetter(o: IndexedGetter): number {
  if (o.idxVal === 1) {
    const r: 1 = o.idxVal as unknown as 1;
    return r;
  }
  return 0;
}

// --- 6. Adversarial: getter reading a property that has a loose accessor ---
let looseTurn = 0;
const looseObj = { get looseProp(): T | undefined { return looseTurn++ % 2 === 0 ? make() : undefined; } };
class LooseReadGetter {
  ref: any = looseObj;
  get fromLoose(): T | undefined { return this.ref.looseProp; }
}
export function badLooseRead(o: LooseReadGetter): number {
  if (o.fromLoose !== undefined) {
    const r: T = o.fromLoose;
    return r.v;
  }
  return 0;
}

// --- 7. Adversarial: subclass overriding backing field with impure getter ---
let subTurn = 0;
class BaseBacking {
  protected inner: T | undefined = make();
  get backingVal(): T | undefined { return this.inner; }
}
class SubBacking extends BaseBacking {
  override get inner(): T | undefined { return subTurn++ % 2 === 0 ? make() : undefined; }
}
export function badSubBacking(o: BaseBacking): number {
  if (o.backingVal !== undefined) {
    const r: T = o.backingVal;
    return r.v;
  }
  return 0;
}

// --- 8. Adversarial: conditional non-round-trip setter (strict mode) & subclass overriding setter ---
class CondSet {
  #t: T | undefined = undefined;
  get cVal(): T | undefined { return this.#t; }
  set cVal(v: T | undefined) { this.#t = this.#t === undefined ? undefined : v; }
}
export function badCondSet(o: CondSet): number {
  if (o.cVal === undefined) o.cVal = make();
  const r: T = o.cVal;
  return r.v;
}
class BaseSet {
  protected _s: T | undefined = undefined;
  get setVal(): T | undefined { return this._s; }
  set setVal(v: T | undefined) { this._s = v; }
}
class SubSet extends BaseSet {
  override set setVal(_v: T | undefined) { /* ignore */ }
}
export function badSubSet(o: BaseSet): number {
  o.setVal = make();
  const r: T = o.setVal;
  return r.v;
}

// --- 9. Adversarial: subclass overriding helper method used by round-trip setter ---
class BaseHelper {
  protected h: Holder | undefined = undefined;
  protected getOrMake(): Holder {
    if (this.h === undefined) this.h = new Holder();
    return this.h;
  }
  get hVal(): T | undefined { const x = this.h; return x === undefined ? undefined : x.val; }
  set hVal(v: T | undefined) { this.getOrMake().val = v; }
}
class SubHelper extends BaseHelper {
  override getOrMake(): Holder { return new Holder(); }
}
export function badSubHelper(o: BaseHelper): number {
  o.hVal = make();
  const r: T = o.hVal;
  return r.v;
}

// --- 10. Adversarial: own property shadowing helper method on instance ---
class OwnHelper {
  private h: Holder | undefined = undefined;
  private ensure(): Holder {
    if (this.h === undefined) this.h = new Holder();
    return this.h;
  }
  get ownHVal(): T | undefined { const x = this.h; return x === undefined ? undefined : x.val; }
  set ownHVal(v: T | undefined) { this.ensure().val = v; }
}
export function badOwnHelper(): number {
  const o = new OwnHelper();
  (o as any).ensure = (): Holder => new Holder();
  o.ownHVal = make();
  const r: T = o.ownHVal;
  return r.v;
}

// --- 11. Adversarial: holder replaced with impure-getter object, setter-only object, or outside object ---
let trapTurn = 0;
class TrapHolder {
  get hopVal(): T | undefined { return trapTurn++ % 2 === 0 ? make() : undefined; }
}
class DropSetterHolder {
  set hopVal(_v: T | undefined) { /* drop */ }
}
class HopBox {
  hopVal: T | undefined = undefined;
}
class HopOwner {
  h: any = undefined;
  get hopVal(): T | undefined { const x = this.h; return x === undefined ? undefined : x.hopVal; }
  set hopVal(v: T | undefined) { if (this.h === undefined) this.h = new HopBox(); this.h.hopVal = v; }
}
export function badHopAttacks(): number {
  const o1 = new HopOwner();
  o1.h = new TrapHolder();
  let sum = 0;
  if (o1.hopVal !== undefined) {
    const r1: T = o1.hopVal;
    sum += r1.v;
  }
  const o2 = new HopOwner();
  o2.h = new DropSetterHolder();
  o2.hopVal = make();
  const r2: T = o2.hopVal;
  sum += r2.v;
  const o3 = new HopOwner();
  o3.h = process.release;
  if (o3.hopVal instanceof T) {
    const r3: T = o3.hopVal;
    sum += r3.v;
  }
  return sum;
}

// --- 12. Adversarial: fresh holder mutated directly in same function + dropExtra + delete fExtra + 2-level path + 2-level switch fallthrough ---
class FreshExtra { fSelf: T | undefined = undefined; }
class FreshSig {
  fExtra: FreshExtra | undefined;
  constructor(e: FreshExtra) { this.fExtra = e; }
  get fSelf(): T | undefined { const x = this.fExtra; return x === undefined ? undefined : x.fSelf; }
  dropExtra(): void { this.fExtra = new FreshExtra(); }
}
class SwBox {
  e: T | { v: 2 } = new T(1);
  swap(): void { this.e = { v: 2 }; }
}
export function badSameFnFreshAndDelete(): number {
  const e = new FreshExtra();
  e.fSelf = make();
  const s = new FreshSig(e);
  let sum = 0;
  if (s.fSelf !== undefined) {
    e.fSelf = undefined;
    const r1: T = s.fSelf;
    sum += r1.v;
  }
  e.fSelf = make();
  if (s.fSelf !== undefined) {
    s.dropExtra();
    const r1b: T = s.fSelf;
    sum += r1b.v;
  }
  s.fExtra = e;
  e.fSelf = make();
  if (s.fSelf !== undefined) {
    delete (s as any).fExtra;
    const r2: T = s.fSelf;
    sum += r2.v;
  }
  s.fExtra = e;
  e.fSelf = make();
  const wrap = { sig: s };
  if (wrap.sig.fSelf !== undefined) {
    wrap.sig.dropExtra();
    const r3: T = wrap.sig.fSelf;
    sum += r3.v;
  }
  const sw = { box: new SwBox() };
  switch (sw.box.e.v) {
    case 1: sw.box.swap();
    case 3: { const r4: T = sw.box.e as any; sum += r4.v; }
  }
  return sum;
}

const safe = (f: () => number): void => { try { void f(); } catch { } };
safe(goodPureGetters);
safe(() => goodPeerIsolation(new PlainPeer(), new PurePeer()));
safe(() => badImpurePeer(new ImpurePeer()));
safe(() => badOuterFlag(new OuterFlagGetter()));
safe(() => badCoercingGetter(new CoercingGetter()));
const ig = new IndexedGetter(); ig.u8[0] = 1; safe(() => badIndexedGetter(ig));
safe(() => badLooseRead(new LooseReadGetter()));
safe(() => badSubBacking(new BaseBacking()));
safe(() => badSubBacking(new SubBacking()));
safe(() => badCondSet(new CondSet()));
safe(() => badSubSet(new BaseSet()));
safe(() => badSubSet(new SubSet()));
safe(() => badSubHelper(new BaseHelper()));
safe(() => badSubHelper(new SubHelper()));
safe(badOwnHelper);
safe(badHopAttacks);
safe(badSameFnFreshAndDelete);
// in part: 150:3, 151:45, 350:33
