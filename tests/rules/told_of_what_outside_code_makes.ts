// open: 5:7, 6:13
// What the report says of what a method gives that something from outside has: an array it is not said to be.
class A { a = 1; }
const r: any = /b/.exec("abc")!;
const x: A = r.slice(0);
console.log(x.a);
/* told:
the program: 3 goals, 0 proved, 1 never reached, 2 open

  5:7  the variable `x` has to be A
      it can be something from outside the program
        made 5:14
      and so is open: the object of `.a` 6:13
*/
