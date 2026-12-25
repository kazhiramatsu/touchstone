// open: 4:16, 5:7, 6:13
// What the report says of what a method gives that something from outside has: an array it is not said to be.
class A { a = 1; }
const r: any = /b/.exec("abc")!;
const x: A = r.slice(0);
console.log(x.a);
/* told:
the program: 6 goals, 1 proved, 2 never reached, 3 open from 2 causes

  5:7  the variable `x` has to be A
      it can be something from outside the program
        made 5:14
      it can be undefined
        made 5:14
      it can be null
        made 5:14
      and so is open: the object of `.a` 6:13

  4:16  the object of `.exec()` has to be RegExp
      it can be undefined
        made 4:16
      it can be null
        made 4:16
      it can be a number
        made 4:16
      it can be a string
        made 4:16
      it can be a boolean
        made 4:16
      it can be a bigint
        made 4:16
      it can be a symbol
        made 4:16
*/
