// open: 7:3, 36:18, 36:36, 111:11, 123:13, 137:13, 147:26, 149:1, 152:11, 153:5, 154:11, 161:9, 161:19, 163:15, 165:11, 172:9, 172:17, 175:11, 180:9, 180:17, 181:7, 183:11, 183:18, 194:11, 203:11, 209:11, 220:28, 222:7, 223:13, 227:12
// Positive and adversarial tests for Task B2 (receiver-disjoint writes across same-named fields).
class T { constructor(readonly v: number) {} }
class NodeA {
  init: T | undefined = new T(1);
  #priv: T | undefined = new T(2);
  flags = 0;
  readPriv(): number {
    if (this.#priv !== undefined) {
      const other = new NodeA();
      other.#priv = undefined;
      return this.#priv.v;
    }
    return 0;
  }
}
class NodeB {
  init: T | undefined = new T(3);
  flags = 0;
}
class Factory {
  makeA(): NodeA { return new NodeA(); }
}

const use = (t: T): number => t.v;
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : use(t)); };

function makeFreshA(): NodeA { return new NodeA(); }
function clearFreshInCallee(): NodeA {
  const n = makeFreshA();
  n.init = undefined;
  return n;
}
function clearB(b: NodeB): void { b.init = undefined; }
function clearB2(b: NodeB): void { b.init = undefined; }
function clearB3(b: NodeB): void { b.init = undefined; }

// ---- POSITIVE CASES (all MUST be proved) ----
function posDisjoint(p: NodeA, fac: Factory, otherB: NodeB): number {
  let sum = 0;
  // 1. Fresh write in callee (direct `new`, `returnsFresh` helper, and `callm` `returnsFresh` factory)
  if (p.init !== undefined) {
    clearFreshInCallee();
    const n2 = fac.makeA();
    n2.init = undefined;
    // Syntactic variants: bracket, parens, non-null, compound update, destructuring, object literal init
    n2["init"] = undefined;
    (n2).init = undefined;
    n2!.init = undefined;
    ({ init: n2.init } = { init: undefined });
    const lit = { init: undefined as T | undefined };
    void lit;
    // Cross-class guaranteedClass separation (`NodeB` vs `NodeA`)
    clearB(otherB);
    otherB.init = undefined;
    const ok: T = p.init;
    sum += use(ok);
  }
  // 2. Same-function fresh object allocated BEFORE narrowing, vs pre-existing parameter `p`
  const preAlloc = new NodeA();
  if (p.init !== undefined) {
    preAlloc.init = undefined;
    const ok: T = p.init;
    sum += use(ok);
  }
  // 3. Same-function two disjoint fresh allocation sites
  const a1 = new NodeA();
  const a2 = new NodeA();
  if (Math.random() < 0) a1.init = undefined;
  if (a1.init !== undefined) {
    a2.init = undefined;
    const ok: T = a1.init;
    sum += use(ok);
  }
  // 4. Same-function `isFreshAfter` when `of` is NOT pre-existing (read from an object)
  const holder = { cur: p };
  if (holder.cur.init !== undefined) {
    const after = new NodeA();
    after.init = undefined;
    const ok: T = holder.cur.init;
    sum += use(ok);
  }
  // 5. `this` in non-constructor method is pre-existing vs fresh local
  const m = new MethodHost();
  sum += m.go();
  sum += p.readPriv();
  return sum;
}

class MethodHost {
  init: T | undefined = new T(4);
  go(): number {
    const fresh = new NodeA();
    if (this.init !== undefined) {
      fresh.init = undefined;
      return use(this.init);
    }
    return 0;
  }
}

// ---- ADVERSARIAL CASES (each MUST stay open!) ----

// 1. Reassigned parameter can alias fresh local (`preExistingInFn` MUST reject reassigned param!)
function badReassignedParam(p: NodeA, cond: boolean): void {
  const fresh = new NodeA();
  if (cond) p = fresh;
  if (p.init !== undefined) {
    fresh.init = undefined;
    const x: T = p.init;
    record(x);
  }
}

// 2. Loop-carried allocation from the SAME allocation site (`disjointFresh` MUST reject!)
function badLoopSameSite(): void {
  let prev = new NodeA();
  for (let i = 0; i < 2; i++) {
    const cur = new NodeA();
    if (prev.init !== undefined) {
      cur.init = undefined;
      const x: T = prev.init;
      record(x);
    }
    prev = cur;
  }
}

// 3. Constructor `this` aliased to local (`ctorSelfFresh` MUST NOT treat `this` as pre-existing!)
class BadCtorThis {
  init: T | undefined = new T(1);
  constructor() {
    const alias = this;
    if (this.init !== undefined) {
      alias.init = undefined;
      const x: T = this.init;
      record(x);
    }
  }
}

// 4. Super constructor returning an existing object (`returning` class MUST NOT be fresh!)
const sharedNode = new NodeA();
class ReturningBase {
  init: T | undefined = new T(1);
  constructor() { return sharedNode as unknown as this; }
}
class SubOfReturning extends ReturningBase {}
function badReturningCtor(): void {
  if (sharedNode.init !== undefined) {
    const n = new SubOfReturning();
    n.init = undefined;
    const x: T = sharedNode.init;
    record(x);
  }
}

// 5. `callm` `returnsFresh` type-lie: fake factory returns the narrowed object itself!
function badFactoryLie(p: NodeA): void {
  const fakeFac = ({ makeA(): NodeA { return p; } } as unknown) as Factory;
  if (p.init !== undefined) {
    const n = fakeFac.makeA();
    n.init = undefined;
    const x: T = p.init;
    record(x);
  }
}

// 6. Cross-class separation type-lie: `otherB` is actually `p` (tests `gw`) AND `p` is actually `otherB` (tests `go`)!
function badClassDisjointLie(p: NodeA): void {
  const fakeB = (p as unknown) as NodeB;
  if (p.init !== undefined) {
    clearB2(fakeB);
    const x: T = p.init;
    record(x);
  }
}
function badClassDisjointLie2(b: NodeB): void {
  const fakeA = (b as unknown) as NodeA;
  if (fakeA.init !== undefined) {
    clearB3(b);
    const x: T = fakeA.init;
    record(x);
  }
}

// 6b. `Object.assign` on a non-fresh target in a file with zero accessors/proxies MUST still invalidate!
function badObjectAssignNonFresh(): void {
  const b = new NodeA();
  const dst: { init?: T | undefined } = b;
  if (b.init !== undefined) {
    Object.assign(dst, { init: undefined });
    const x: T = b.init;
    record(x);
  }
}

// 7. Bracket/parens/compound/destructuring write to the SAME object MUST still invalidate!
function badSameSyntax(p: NodeA): void {
  if (p.init !== undefined) {
    p["init"] = undefined;
    const x: T = p.init;
    record(x);
  }
  const p2 = new NodeA();
  if (p2.init !== undefined) {
    ({ init: p2.init } = { init: undefined });
    const x: T = p2.init;
    record(x);
  }
}

// 8. Unexecuted class declared after a throw MUST NOT pass `guaranteedClass`!
function badUnexecutedClass(): void {
  const p = new NodeA();
  if (Math.random() < 0) {
    throw 1;
  }
  function inner(a: NodeA, b: LateClass): void {
    if (a.init !== undefined) {
      b.init = undefined;
      const x: T = a.init;
      record(x);
    }
  }
  inner(p, p as unknown as LateClass);
}
if (Math.random() >= 0) {
  badReassignedParam(new NodeA(), Math.random() >= 0);
  badLoopSameSite();
  new BadCtorThis();
  badReturningCtor();
  badFactoryLie(new NodeA());
  badClassDisjointLie(new NodeA());
  badClassDisjointLie2(new NodeB());
  badObjectAssignNonFresh();
  badSameSyntax(new NodeA());
  try { badUnexecutedClass(); } catch {}
}
class LateClass { init: T | undefined = new T(5); }
if (Math.random() < 0) new LateClass();

const n0 = new NodeA();
if (Math.random() < 0) n0.init = undefined;
const ok = posDisjoint(n0, new Factory(), new NodeB());
console.log(ok, sink.length);
