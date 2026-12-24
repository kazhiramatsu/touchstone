// open: 6:15, 9:1, 10:3, 11:3, 11:3, 13:1, 14:1, 17:7, 17:31, 17:60, 17:90, 18:13, 18:13, 18:36, 18:36, 29:1, 30:104, 30:104, 31:1, 32:1, 32:30, 32:46, 33:61, 35:7, 35:37, 39:1, 39:13, 39:13, 39:43, 40:32, 40:55, 40:110, 40:110
// An error that gives itself the prototype of its own class is as it was. The constructor of a class above that does so gives
// its own to an instance of a class below as well, which then is one of the class above and none of its own, if only until its
// own constructor goes on. With `new.target.prototype` it stays what it is.
class Base extends Error {
  constructor(m: string) { super(m); this.name = "Base"; Object.setPrototypeOf(this, Base.prototype); }
  self(): Base { return this; }
}
class Low extends Base {
  constructor() { super("low"); Object.setPrototypeOf(this, Low.prototype); }
  low(): Low { return this; }
}
class Lower extends Low { lower(): Lower { return this; } }
class Left extends Base { left(): Left { return this; } }
const base: Base = new Base("b"), low: Base = new Low(), lower: Base = new Lower(), left: Base = new Left();
console.log(base.self() === base, low.self() === low, lower.self() === lower, left.self() === left, (left as any).left === undefined, left instanceof Left);
const asLow: Low = new Low(), asLowest: Low = new Lower(), asLower: Lower = new Lower(), asLeft: Left = new Left();
console.log(asLow.low() === asLow, asLowest.low() === asLowest, (asLower as any).lower === undefined, (asLeft as any).left === undefined);

class Target extends Error {
  constructor(m: string) { super(m); Object.setPrototypeOf(this, new.target.prototype); }
  self(): Target { return this; }
}
class Under extends Target { under(): Under { return this; } }
const target: Target = new Target("t"), under: Under = new Under("u");
console.log(target.self() === target, under.under() === under, under.self() === under, under instanceof Under);

// one of a class between the two will do, and one of a class beside them will not
class Plain { plain(): Plain { return this; } }
class Middle extends Plain { constructor() { super(); Object.setPrototypeOf(this, Middle.prototype); } middle(): Middle { return this; } }
class End extends Middle { end(): End { return this; } }
class Beside extends Plain { constructor() { super(); Object.setPrototypeOf(this, Middle.prototype); } }
const middle: Middle = new End(), plain: Plain = new End(), end: End = new End();
console.log(middle.middle() === middle, plain.plain() === plain, (end as any).end === undefined);
const beside: Plain = new Beside(), wrong: Beside = new Beside();
console.log((beside as any).middle() === beside, wrong instanceof Middle);
// (of a type that has both it is the one above; and a class whose prototype is given one further up has no instances to those between)
const either: Low | Base = new Lower(); console.log(either.self() === either);
class Top { top(): Top { return this; } } class Mid extends Top { } class Down extends Mid { } Object.setPrototypeOf(Down.prototype, Top.prototype);
const down: Down = new Down(), mid: Mid = new Down(), up: Top = new Down(); console.log(down instanceof Mid, up.top() === up, mid instanceof Top);
