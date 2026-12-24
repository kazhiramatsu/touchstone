// open: 7:10, 11:37, 22:3
// `this` is asked for the class its own annotation names, and again where a type guard has given it another.
let out = "";
class Base {
  id = 0;
  // the annotation, not the class the method stands in
  forSub(this: Sub): void { out += String(this.only); }
  isSub(): this is Sub { return true; }
  isThat(): this is Sub { return this instanceof Sub; }
  guarded(): void {
    if (this.isSub()) out += String(this.only);
    if (this instanceof Sub) out += this.only;            // a test that is one
    out += this.id;
  }
}
class Sub extends Base { only = "o"; }
const base: any = new Base();
base.forSub(); base.guarded(); new Sub().guarded(); new Sub().forSub(); void base.isThat();
const loose = {
  n: 1,
  // the type that the literal is given for `this`
  read(): void { out += String(this.only); },
} as { n: number; read(): void } & ThisType<Sub>;
loose.read();
console.log(out);
// in part: 19:7, 19:15, 24:1
