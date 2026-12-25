// open: 8:7, 10:7, 13:7, 15:7, 16:7, 17:13, 17:18, 17:23, 17:28, 17:33, 18:42, 18:71
// What the report says, word for word, of what stands under the library's symbols, of an accessor under a name that is worked
// out, of `arguments`, of what is inherited from and of what is caught.
class A { a: string = "a"; }
class B { b: string = "b"; }
const name: string = ["na", "me"].join("");
const kept: any = { [Symbol.toPrimitive]: new B(), get [name]() { return new B(); } };
const w: A = kept[Symbol.toPrimitive];
kept[Symbol.hasInstance] = new B();
const x: A = kept[Symbol.hasInstance];
const own: any = {};
Object.defineProperty(own, name, { get: () => new B(), enumerable: true });
const y: A = Object.getOwnPropertyDescriptor(own, "name")!.get as any;
function handed(..._: any[]): any { return arguments[0]; }
const z: A = handed(new B());
const above: A = Object.getPrototypeOf(Object.create(new B()));
console.log(w.a, x.a, y.a, z.a, above.a);
try { throw new B(); } catch (e) { const c: A = e as any; console.log(c.a); }
/* told:
the program: 27 goals, 11 proved, 2 in part, 2 never reached, 12 open from 6 causes

  8:7  the variable `w` has to be A
      it can be B
        made 7:43, kept in [Symbol.toPrimitive] 8:14
      and so is open: the object of `.a` 17:13

  10:7  the variable `x` has to be A
      it can be undefined
        made 10:14
      it can be B
        made 9:28, kept in [Symbol.hasInstance] 10:14
      and so is open: the object of `.a` 17:18

  13:7  the variable `y` has to be A
      it can be undefined
        made 13:14
      it can be the function (function)
        made 12:41, kept in .get 12:1, an accessor 13:14, kept in .get 13:14
      and so is open: the object of `.a` 17:23

  15:7  the variable `z` has to be A
      it can be undefined
        made 14:44, returned 14:1
      it can be B
        made 15:21, an element 14:44, kept under a number or a symbol 14:44, returned 14:1
      and so is open: the object of `.a` 17:28

  16:7  the variable `above` has to be A
      it can be one of the library's own things
        made 16:18
      it can be null
        made 16:18
      it can be B
        made 16:54, `o` 16:54, inherited from 16:18
      and so is open: the object of `.a` 17:33

  18:42  the variable `c` has to be A
      it can be B
        made 18:13, caught 18:24, `e` 18:31
      it can be something from outside the program
        made 18:24, `e` 18:31
      it can be undefined
        made 18:24, `e` 18:31
      it can be null
        made 18:24, `e` 18:31
      and so is open: the object of `.a` 18:71

  proved in part, for the type says more than is asked here:
  13:14  PropertyDescriptor
  14:44  IArguments
*/
// in part: 13:14, 14:44
