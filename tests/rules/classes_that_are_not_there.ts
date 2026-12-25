// open: 8:1, 8:15, 8:46, 9:43, 10:7, 11:1
// A class that is only declared makes no instance here: nothing but undefined can stand where a type asks for one.
declare class Elsewhere { name: string; }
class A { a: string = "a"; }
const given: any = new A();
interface Holder { at?: Elsewhere; }
function none(x?: Elsewhere): void { console.log(x === undefined); }
function take(x: Elsewhere): string { return x.name; }
function answer(x: any): unknown { return x as Elsewhere | null; }
const kept: Elsewhere | undefined = given;
function declared(): Elsewhere { return given; }
const holder: Holder = {};
none(); none(holder.at);
console.log(take(given), answer(given) === given, kept === given, declared() === given);

/* told:
the program: 11 goals, 5 proved, 6 open from 5 causes

  8:15  the parameter `x` has to be `Elsewhere`, which nothing in the program is
      it can be A
        made 5:20, `given` 5:7
      and so is open: the object of `.name` 8:46

  8:1  the result of `take` has to be string
      it can be undefined
        made 8:46

  9:43  the cast `x as Elsewhere | null` has to be Elsewhere | null
      it can be A
        made 5:20, `given` 5:7, `x` 9:17

  10:7  the variable `kept` has to be Elsewhere | undefined
      it can be A
        made 5:20, `given` 5:7

  11:1  the result of `declared` has to be `Elsewhere`, which nothing in the program is
      it can be A
        made 5:20, `given` 5:7
*/
