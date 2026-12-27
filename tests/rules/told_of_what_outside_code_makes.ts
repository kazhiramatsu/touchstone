// open: 6:7, 7:13
// in part: 5:17
// What the report says of what a method gives that something from outside has: an array it is not said to be.
class A { a = 1; }
const r: any = (new FormData().getAll("x") as any);
const x: A = r.slice(0);
console.log(x.a);
/* told:
the program: 6 goals, 1 proved, 1 in part, 2 never reached, 2 open from 1 cause

  6:7  the variable `x` has to be A
      it can be something from outside the program
        made 6:14
      it can be undefined
        made 6:14
      it can be null
        made 6:14
      and so is open: the object of `.a` 7:13

  proved in part, for the type says more than is asked here:
  5:17  FormData
*/
