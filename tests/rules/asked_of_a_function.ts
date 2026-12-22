// open: 6:14, 6:29, 11:34, 20:36, 30:52, 38:31, 50:46
// `bind` asks a function for its length and its name, and Node for its name where it shows one: an accessor of the program's
// may answer there. A name that is no text is shown as what it is.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
function named() { }
Object.defineProperty(named, "name", {
  get() {
    const b: unknown = new B();
    console.log("the name:", use(b as A));
    return "named";
  },
});
named.bind(null)();
const long = (..._given: number[]): void => { };
Object.defineProperty(long, "length", {
  get() {
    const b: unknown = new B();
    console.log("the length:", use(b as A));
    return 1;
  },
});
const bound = long["bind"](null, 1);
bound();
// (what `bind` has made has both itself)
Object.defineProperty(bound, "name", {
  get() {
    const b: unknown = new B();
    console.log("the name of what was bound:", use(b as A));
    return "bound";
  },
});
bound.bind(null)();
class Name {
  get href() {
    const b: unknown = new B();
    console.log("shown:", use(b as A));
    return 1;
  }
}
function odd() { }
Object.defineProperty(odd, "name", { value: new Name() });
console.log(odd);
function other() { }
Object.defineProperty(other, "name", { get: () => new Other() });
class Other {
  get href() {
    const b: unknown = new B();
    console.log("given by an accessor:", use(b as A));
    return 1;
  }
}
console.log([other]);
// to call it asks for nothing
function quiet() { }
Object.defineProperty(quiet, "name", {
  get() {
    const b: unknown = new B();
    console.log("never:", use(b as A));
    return "quiet";
  },
});
quiet();
quiet.call(null);
quiet.apply(null, []);
