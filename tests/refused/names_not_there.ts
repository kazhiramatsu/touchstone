// no rule: 10:17, 15:29, 20:17, 24:30, 28:37
// A name that TypeScript finds in a declaration of which nothing is left at run time, or where JavaScript does not look.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
const f = (): P => new B();
const make = (): P => new B();
function signature(): P {
  function f(): A;                        // no body follows: `f` is the outer one
  return true ? f() : new A();
}
function declared(): P {
  declare const made: A;
  // (there is no `made` outside either: an error when it runs)
  return String(f) === "" ? made : new A();
}
const b: any = new B();
function shadowed(): P {
  declare const b: A;
  return true ? b : new A();
}
void b;
// a parameter's default value does not see what the body declares
function inBody(g = (): P => make()): P { function make(): P { return new A(); } void make; return g(); }
// the type of the same name is nothing at run time either
function Object(): void;
type Object = number;
const ofTheLibrary = (): unknown => Object as unknown as A;
void ofTheLibrary();
console.log(typeof signature(), typeof declared(), typeof shadowed(), typeof inBody());
