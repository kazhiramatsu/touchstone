// open: 3:1, 4:1, 5:1, 8:7, 12:7, 14:7, 14:20, 15:13, 15:18, 15:29, 15:34
// What the report says, word for word, of what is no instance any more, and of what never was one.
class A { a: string = "a"; }
class Low extends A { low: string = "l"; }
class B { b: string = "b"; }
const given: any = new Low();
Object.setPrototypeOf(given, new B());
const x: A = given;
class Up extends B { up: string = "u"; }
const up: any = new Up();
Object.setPrototypeOf(Up.prototype, Object.create(null));
const y: B = up, z: Up = up;
const made: any = Object.create(A.prototype);
const w: A = made, found: A = Object.create({ k: new B() }).k;
console.log(x.a, y.b, z.up, w.a, found.a);
/* told:
the program: 25 goals, 14 proved, 11 open from 7 causes

  8:7  the variable `x` has to be A
      it can be Low, which inherits from something else since 7:1
        made 6:20, `given` 6:7
      and so is open: the object of `.a` 15:13

  12:7  the variable `y` has to be B
      it can be Up, which inherits from something else since 11:1
        made 10:17, `up` 10:7
      and so is open: the object of `.b` 15:18

  14:7  the variable `w` has to be A
      it can be the object made at 13:19
        made 13:19, `made` 13:7
      and so is open: the object of `.a` 15:29

  14:20  the variable `found` has to be A
      it can be undefined
        made 14:31
      it can be B
        made 14:50, kept in .k 14:31
      and so is open: the object of `.a` 15:34

  3:1  `this` of `A.(fields)` has to be A
      it can be Low, which inherits from something else since 7:1
        made 6:20

  4:1  `this` of `Low.(fields)` has to be Low
      it can be Low, which inherits from something else since 7:1
        made 6:20

  5:1  `this` of `B.(fields)` has to be B
      it can be Up, which inherits from something else since 11:1
        made 10:17
*/
