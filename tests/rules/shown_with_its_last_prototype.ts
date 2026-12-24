// open: 7:14, 7:29, 10:3, 10:23, 11:3, 13:33, 19:3, 23:7, 27:33, 44:33
// An object of which no `constructor` says whose instance it is Node shows with the last of its prototypes, and what it asks
// everything that it shows it asks that as well: `this` is the prototype there, and its own methods answer. A class whose
// name is "" says nothing of its instances.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
class Above {
  static name = "";
  get href() { return this.kind(); }
  kind() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "above";
  }
}
class Below extends Above {
  static override name = "";
  override kind() { return "below"; }
}
Object.setPrototypeOf(Above.prototype, null);
console.log(new Below());
const last = {
  __proto__: null,
  get href() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "last";
  },
};
class Low {
  static name = "";
  get href() { return "low"; }
}
Object.setPrototypeOf(Low.prototype, last);
console.log(new Low());
// an error that inherits from nothing any more is shown as one all the same, with its texts
const lost: any = new Error("m");
Object.setPrototypeOf(lost, null);
lost.stack = "";
lost.message = {
  toString() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "text";
  },
};
console.log(Object.create(lost));
// one that is named by a class is asked itself, and its prototypes are not
class Kept {
  get href() { return this.kind(); }
  kind() {
    const b: unknown = new B();
    console.log("never:", use(b as A));
    return "kept";
  }
}
class Near extends Kept { override kind() { return "near"; } }
console.log(new Near());
