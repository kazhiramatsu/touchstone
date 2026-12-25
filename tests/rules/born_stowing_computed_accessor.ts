// open: 3:7, 8:5, 8:15, 16:3, 17:3, 25:13
// Computed-name setter on helper must prevent stowing-this from assuming later fields are born.
const seen: string[] = [];
const keyName: string = Math.random() >= 0 ? "p" : "q";

class ComputedSetterHelper {
  set [keyName](v: any) {
    seen.push(v.later);
  }
  constructor(p: any) {
    (this as any).p = p;
  }
}

class OwnerComputedSetter {
  h: ComputedSetterHelper;
  later: string;
  constructor() {
    this.h = new ComputedSetterHelper(this);
    this.later = "ok";
  }
}

const o = new OwnerComputedSetter();
console.log(seen.join(","), o.later);
