// open: 12:7, 13:21, 14:23, 15:23, 20:3, 21:3, 34:23, 42:3, 43:3
// Proxy wrapping a helper constructor or defineProperty setter on Helper.prototype must prevent stowing-this.
const seen: string[] = [];

class TargetHelper {
  p: any;
  constructor(p: any) {
    this.p = p;
  }
}

const ProxyHelper = new Proxy(TargetHelper, {
  construct(target, args) {
    seen.push(String((args[0] as any).later));
    return new target(args[0]);
  },
});

class OwnerProxyCtor {
  h: TargetHelper;
  later: string;
  constructor() {
    this.h = new ProxyHelper(this);
    this.later = "ok";
  }
}

class DefinedSetterHelper {
  p: any;
  constructor(p: any) {
    this.p = p;
  }
}
Object.defineProperty(DefinedSetterHelper.prototype, "p", {
  set(v: any) {
    seen.push(String(v.later));
  },
  configurable: true,
});

class OwnerDefinedSetter {
  h: DefinedSetterHelper;
  later: string;
  constructor() {
    this.h = new DefinedSetterHelper(this);
    this.later = "ok";
  }
}

const a = new OwnerProxyCtor();
const b = new OwnerDefinedSetter();
console.log(seen.join(","), a.later, b.later);
