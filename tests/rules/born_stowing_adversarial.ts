// open: 6:27, 16:3, 34:3, 45:3, 50:3, 51:3, 72:3, 73:3, 87:3, 88:3, 103:3, 104:3, 117:3, 130:5, 134:3, 135:3, 149:3, 150:3, 160:3, 161:3, 174:3, 175:3, 181:60, 184:3, 185:3, 186:51, 194:11, 200:3, 201:3, 211:3, 212:3, 230:3, 231:3, 232:19, 240:1, 242:3, 244:5, 248:3, 249:3, 251:5, 259:3, 270:3, 287:3, 288:3, 298:3, 299:3, 300:3, 309:3, 310:3, 312:3, 315:1, 322:3, 323:3, 336:5, 336:41
// in part: 171:48
// Adversarial cases where `this` is passed or stowed in ways that CAN observe uninitialized fields.
// Every single `later` field below MUST stay open (never falsely proved) and actually observes `undefined` under Node.
const seen: string[] = [];
function log(tag: string, v: string): void { seen.push(`${tag}:${v}`); }

// 1. Reading stowed field in a later statement before setting `later`
class SafeHelper {
  readonly p: any;
  constructor(p: any) { this.p = p; }
  peek(tag: string): void { log(tag, this.p.later); }
}
class ReadStowedLater {
  h: SafeHelper;
  later: string;
  constructor() {
    this.h = new SafeHelper(this);
    this.h.peek("c1");
    this.later = "ok";
  }
}

// 2. Subclass reading inherited stowed field before setting subclass field
class BaseStow {
  h: SafeHelper;
  baseOk: string;
  constructor() {
    this.h = new SafeHelper(this);
    this.baseOk = "ok";
  }
}
class SubReadsStowed extends BaseStow {
  later: string;
  constructor() {
    super();
    this.h.peek("c2");
    this.later = "ok";
  }
}

// 3. Helper field initializer escaping Helper's `this`
class LeakFieldInitHelper {
  static leaked: LeakFieldInitHelper | undefined;
  trap = (LeakFieldInitHelper.leaked = this);
  p: any;
  constructor(p: any) { this.p = p; }
}
class OwnerLeakFieldInit {
  h: LeakFieldInitHelper;
  later: string;
  constructor() {
    this.h = new LeakFieldInitHelper(this);
    if (LeakFieldInitHelper.leaked) log("c3", LeakFieldInitHelper.leaked.p.later);
    this.later = "ok";
  }
}

// 4. Helper superclass escaping `this` even when `super()` receives no tainted args
class LeakSuper {
  static leaked: any;
  constructor() { LeakSuper.leaked = this; }
}
class ChildOfLeakSuper extends LeakSuper {
  p: any;
  constructor(p: any) {
    super();
    this.p = p;
  }
}
class OwnerLeakSuper {
  h: ChildOfLeakSuper;
  later: string;
  constructor() {
    this.h = new ChildOfLeakSuper(this);
    if (LeakSuper.leaked) log("c4", LeakSuper.leaked.p.later);
    this.later = "ok";
  }
}

// 5a. Setter on Helper for stowed field
class SetterHelper {
  set p(v: any) { log("c5a", v.later); }
  constructor(p: any) { this.p = p; }
}
class OwnerSetterHelper {
  h: SetterHelper;
  later: string;
  constructor() {
    this.h = new SetterHelper(this);
    this.later = "ok";
  }
}

// 5b. Setter on Helper for UNTAINTED parameter property leaking Helper's `this`
class ParamSetterHelper {
  static leaked: any;
  set tag(_v: number) { ParamSetterHelper.leaked = this; }
  p: any;
  constructor(public tag: number, p: any) { this.p = p; }
}
class OwnerParamSetter {
  h: ParamSetterHelper;
  later: string;
  constructor() {
    this.h = new ParamSetterHelper(1, this);
    if (ParamSetterHelper.leaked) log("c5b", ParamSetterHelper.leaked.p.later);
    this.later = "ok";
  }
}

// 6. Setter on Owner for the stowed field
class OwnerWithSetter {
  private _h: any;
  set h(v: SafeHelper) { this._h = v; log("c6", v.p.later); }
  get h(): SafeHelper { return this._h; }
  later: string;
  constructor() {
    this.h = new SafeHelper(this);
    this.later = "ok";
  }
}

// 7. Static list registration + exception escape leaving `this` reachable
class StaticListHelper {
  static list: StaticListHelper[] = [];
  p: any;
  constructor(p: any) {
    this.p = p;
    StaticListHelper.list.push(this);
  }
}
class OwnerThrowsAfterLeak {
  h: StaticListHelper;
  later: string;
  constructor(boom: boolean) {
    this.h = new StaticListHelper(this);
    if (boom) throw new Error("boom");
    this.later = "ok";
  }
}

// 8. Helper reading uninitialized field, reading stowed field, calling method, using `arguments[0]`, calling closure, or escaping via shorthand `{ p }`
class ReadsUninitHelper {
  p: any;
  constructor(p: any) { this.p = p; log("c8a", p.later); }
}
class OwnerReadsUninit {
  h: ReadsUninitHelper;
  later: string;
  constructor() { this.h = new ReadsUninitHelper(this); this.later = "ok"; }
}

class ReadsStowedParamHelper {
  p: any;
  constructor(p: any) { this.p = p; p.h1.peek("c8b"); }
}
class OwnerReadsStowedParam {
  h1: SafeHelper;
  h2: ReadsStowedParamHelper;
  later: string;
  constructor() {
    this.h1 = new SafeHelper(this);
    this.h2 = new ReadsStowedParamHelper(this);
    this.later = "ok";
  }
}

class ArgumentsHelper {
  p: any;
  constructor(p: any) { this.p = p; log("c8c", arguments[0].later); }
}
class OwnerArguments {
  h: ArgumentsHelper;
  later: string;
  constructor() { this.h = new ArgumentsHelper(this); this.later = "ok"; }
}

class CallsClosureHelper {
  cb: () => string;
  constructor(cb: () => string) { this.cb = cb; log("c8d", cb()); }
}
class OwnerCallsClosure {
  h: CallsClosureHelper;
  later: string;
  constructor() { this.h = new CallsClosureHelper(() => this.later); this.later = "ok"; }
}

// 8f. Closure property name (`bind`) colliding with a born field of owner
class ClosureBindHelper {
  cb: () => string;
  constructor(cb: () => string) {
    this.cb = cb;
    const b = cb.bind;
    void b;
  }
}
class OwnerWithBindField {
  bind = 1;
  h: ClosureBindHelper;
  later: string;
  constructor() { this.h = new ClosureBindHelper(() => this.later); this.later = "ok"; }
}

let escapedBox: any = undefined;
class ShorthandEscapeHelper {
  p: any;
  constructor(p: any) { this.p = p; escapedBox = { p }; }
}
class OwnerShorthandEscape {
  h: ShorthandEscapeHelper;
  later: string;
  constructor() {
    this.h = new ShorthandEscapeHelper(this);
    if (escapedBox) log("c8e", escapedBox.p.later);
    this.later = "ok";
  }
}

// 9. Reassigned helper class declaration
class ReassignedHelper {
  p: any;
  constructor(p: any) { this.p = p; }
}
(ReassignedHelper as any) = class {
  p: any;
  constructor(p: any) { this.p = p; log("c9", p.later); }
};
class OwnerReassigned {
  h: ReassignedHelper;
  later: string;
  constructor() { this.h = new ReassignedHelper(this); this.later = "ok"; }
}

// 10. Helper superclass returning a different object (with an own property that leaks)
const returnedBox: any = { ref: undefined };
class BaseReturnsOther {
  constructor() { return returnedBox; }
}
class SubReturnsOther extends BaseReturnsOther {
  ref: any;
  constructor(ref: any) {
    super();
    this.ref = ref;
  }
}
class OwnerReturnsOther {
  h: SubReturnsOther;
  later: string;
  constructor() {
    this.h = new SubReturnsOther(this);
    log("c10", returnedBox.ref.later);
    this.later = "ok";
  }
}

// 11. Branched init where only one branch sets field or one returns early
class PartialBranch {
  later: string;
  other: number = 0;
  constructor(flag: boolean) {
    if (flag) {
      this.later = "ok";
    } else {
      this.other = 1;
    }
  }
}
class EarlyReturnBranch {
  later: string;
  constructor(flag: boolean) {
    if (flag) return;
    this.later = "ok";
  }
}

// 12. Cyclic helpers terminate cleanly
class CycleA {
  b: CycleB | undefined;
  constructor(p: any, d: number) { if (d > 0) this.b = new CycleB(p, d - 1); }
}
class CycleB {
  a: CycleA | undefined;
  constructor(p: any, d: number) { if (d > 0) this.a = new CycleA(p, d - 1); }
}
class OwnerCycle {
  a: CycleA;
  later: string;
  constructor() { this.a = new CycleA(this, 1); this.later = "ok"; }
}

// 13. Helper mutating an already-born field on owner, or calling a method on owner
class MutatesBornHelper {
  p: any;
  constructor(p: any) { this.p = p; p.already = undefined; }
}
class OwnerMutatedBorn {
  already: string = "ok";
  h: MutatesBornHelper;
  later: string;
  constructor() { this.h = new MutatesBornHelper(this); this.later = "ok"; }
}

class CallsMethodHelper {
  p: any;
  constructor(p: any) { this.p = p; log("c13b", p.getLater()); }
}
class OwnerCalledMethod {
  h: CallsMethodHelper;
  later: string;
  constructor() { this.h = new CallsMethodHelper(this); this.later = "ok"; }
  getLater(): string { return this.later; }
}

function peekThis(this: any): string { return this.later; }
class CallsBornFnHelper {
  p: any;
  constructor(p: any) { this.p = p; log("c13c", p.fn()); }
}
class OwnerBornFnField {
  fn = peekThis;
  h: CallsBornFnHelper;
  later: string;
  constructor() { this.h = new CallsBornFnHelper(this); this.later = "ok"; }
}

const f = Math.random() < 0;
new ReadStowedLater();
new SubReadsStowed();
new OwnerLeakFieldInit();
new OwnerLeakSuper();
new OwnerSetterHelper();
new OwnerParamSetter();
new OwnerWithSetter();
try { new OwnerThrowsAfterLeak(true); } catch { /* expected */ }
if (StaticListHelper.list[0]) log("c7", StaticListHelper.list[0].p.later);
new OwnerThrowsAfterLeak(false);
new OwnerReadsUninit();
new OwnerReadsStowedParam();
new OwnerArguments();
new OwnerCallsClosure();
new OwnerWithBindField();
new OwnerShorthandEscape();
new OwnerReassigned();
const ro = new OwnerReturnsOther();
const pb = new PartialBranch(f);
const er = new EarlyReturnBranch(!f);
const oc = new OwnerCycle();
const omb = new OwnerMutatedBorn();
new OwnerCalledMethod();
new OwnerBornFnField();
log("c11a", pb.later);
log("c11b", er.later);
log("c13a", omb.already);
console.log(seen.join(","), ro.later, oc.later);
