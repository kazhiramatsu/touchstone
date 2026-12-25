// open: 16:14, 17:14, 18:14
// A function that only asks what it is given, and gives it back or throws: what is known of the call is known of the variable.
// One that does something else as well, or gives back another thing, says nothing.
class A { next: A | undefined = undefined; }
class B { next: A | undefined = undefined; }
let held: A | B | undefined = new A();
const other: A | B | undefined = Math.random() < 2 ? undefined : new A();
function isA(x: any): any { if (x instanceof A) return x as any; throw new TypeError("no A"); }
function early(x: any): any { try { if (x === null || x instanceof A) return x; } catch { } throw new TypeError("no A"); }
function changes(x: any): any { held = undefined; if (x instanceof A) return x; throw new TypeError("no A"); }
function another(x: any): any { if (x === null) return x; return new A(); }
let swapped = function (x: any): any { return x; };
swapped = function (_x: any): any { return new A(); };
function use(_x: A | B): void { }
function too(_x: A | B): void { }
function no1(_x: A | B): void { }
function no2(_x: A | B): void { }
function no3(_x: A | B): void { }
function given(v: any): A | B | undefined { return v; }
const v1 = given(new A()), v2 = given(new A()), v4 = given(other), v5 = given(other);
isA(v1).next; use(v1!);
early(v2).next; too(v2!);
held = new A(); changes(held).next; no1(held!);
another(v4).next; no2(v4!);
swapped(v5).next; no3(v5!);
