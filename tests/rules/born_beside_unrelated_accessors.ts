// Accessors on unrelated classes do not keep a class's constructor-initialized fields from being born.
class Unrelated {
  private _tag = 1;
  get tag(): number { return this._tag; }
  set tag(v: number) { this._tag = v; }
  get label(): string { return "u"; }
  get count(): number { return 0; }
}
class A {
  tag: number;
  label: string;
  constructor(label: string) {
    this.tag = 2;
    this.label = label;
  }
}
class SubA extends A {
  extra: number;
  constructor(label: string, extra: number) {
    super(label);
    this.extra = extra;
  }
}
class ParamProps {
  constructor(public tag: number, public count: number) {}
}
function unrelatedBase() { return Unrelated; }
class DynamicUnrelated extends unrelatedBase() {
  get score(): number { return 7; }
}
class Plain {
  score: number;
  done: boolean;
  constructor() {
    this.score = 10;
    this.done = true;
  }
}
class OtherTag {
  tag: number = 3;
  other: string = "o";
}
function narrow(x: A | OtherTag): string {
  if (x.tag !== 2) return (x as OtherTag).other;
  return x.label;
}
const u = new Unrelated();
u.tag = 5;
const a = new A("ok"), sub = new SubA("sub", 5), pp = new ParamProps(4, 9), pl = new Plain();
const t1: number = a.tag, s1: string = a.label, e1: number = sub.extra, c1: number = pp.count, sc: number = pl.score;
console.log(t1, s1, e1, c1, sc, narrow(a), narrow(new OtherTag()), new DynamicUnrelated().score, u.tag, u.label, u.count);
