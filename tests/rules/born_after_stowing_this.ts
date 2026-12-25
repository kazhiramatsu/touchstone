// Fields set after stowing `this` (directly, via a closure, or via a stowing helper constructor) and in exhaustive
// `if`/`else` branches are born and never read as undefined.
class BaseOwner {
  readonly ctx: string;
  constructor(ctx: string) {
    this.ctx = ctx;
  }
}

class SubHelper {
  readonly p: ParserLike;
  constructor(p: ParserLike) {
    this.p = p;
  }
  readLater(): string { return this.p.scanner; }
}

class TransitiveHelper {
  readonly p: ParserLike;
  readonly sub: SubHelper;
  constructor(p: ParserLike) {
    this.p = p;
    this.sub = new SubHelper(p);
  }
  readLater(): string { return this.sub.readLater(); }
}

class ParserLike {
  readonly name: string;
  readonly helper: TransitiveHelper;
  readonly scanner: string;
  readonly extra: number;
  constructor(name: string) {
    this.name = name;
    this.helper = new TransitiveHelper(this);
    this.scanner = name + ":scan";
    this.extra = 42;
  }
}

class ModeBase {
  readonly ctx: string;
  constructor(ctx: string) {
    this.ctx = ctx;
  }
}

class ModeHelper extends ModeBase {
  readonly owner: TransformerLike;
  readonly mode: number;
  constructor(owner: TransformerLike, mode: number) {
    super(owner.ctx);
    this.owner = owner;
    this.mode = mode;
  }
  readAfter(): string { return this.owner.after; }
}

class InheritedModeHelper extends ModeHelper {
  // No own constructor: inherits ModeHelper's stowing constructor
  readInherited(): string { return this.owner.after; }
}

class TransformerLike extends BaseOwner {
  readonly m1: ModeHelper;
  readonly m2: InheritedModeHelper;
  readonly after: string;
  constructor(ctx: string) {
    super(ctx);
    this.m1 = new ModeHelper(this, 1);
    this.m2 = new InheritedModeHelper(this, 2);
    this.after = ctx + ":done";
  }
}

class ParamPropWatcher {
  constructor(
    readonly tag: string,
    readonly onTick: () => string,
  ) {}
}

class WithClosures {
  readonly cb = (): string => this.later;
  readonly watcher: ParamPropWatcher;
  readonly later: string;
  constructor(readonly tag: string) {
    this.watcher = new ParamPropWatcher(tag, () => this.later);
    this.later = tag + ":ready";
  }
}

class SelfStow {
  readonly self: SelfStow;
  readonly value: string;
  constructor(v: string) {
    this.self = this;
    this.value = v;
  }
}

const ConstExprHelper = class {
  readonly owner: WithConstHelper;
  constructor(owner: WithConstHelper) {
    this.owner = owner;
  }
  get(): string { return this.owner.after; }
};

class WithConstHelper {
  readonly h: InstanceType<typeof ConstExprHelper>;
  readonly after: string;
  constructor() {
    this.h = new ConstExprHelper(this);
    this.after = "const-ok";
  }
}

class BranchedInit {
  readonly a: string;
  readonly b: number;
  constructor(flag: boolean) {
    if (flag) {
      this.a = "yes";
      this.b = 1;
    } else {
      this.a = "no";
      this.b = 2;
      this.afterBothSet();
    }
  }
  afterBothSet(): string { return this.a; }
}

const flag = Math.random() >= 0;
const p = new ParserLike("f.ts");
const t = new TransformerLike("emit");
const w = new WithClosures("watch");
const s = new SelfStow("self");
const c = new WithConstHelper();
const b = new BranchedInit(flag);
const out: string[] = [
  p.scanner, p.helper.readLater(),
  t.after, t.m1.readAfter(), t.m2.readInherited(),
  w.later, w.tag, w.cb(), w.watcher.onTick(),
  s.value, s.self.value,
  c.after, c.h.get(),
  b.a, String(b.b),
];
console.log(out.join("|"));
