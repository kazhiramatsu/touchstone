// Asked for one of two classes, it need not be the nearer one.
class Base extends Error { constructor(m: string) { super(m); Object.setPrototypeOf(this, Base.prototype); } self(): Base { return this; } }
class Low extends Base { constructor() { super("low"); Object.setPrototypeOf(this, Low.prototype); } }
class Lower extends Low { }
const either: Low | Base = new Lower(); console.log(either.self() === either);
