// open: 4:93, 8:5, 12:7, 12:44, 12:99, 15:7, 16:7, 16:20, 16:32, 16:44, 16:56, 16:68, 16:80, 17:7, 18:7, 18:21, 18:33, 18:45, 18:57, 18:69, 20:5, 20:14, 20:34, 20:59, 22:7, 22:32, 24:7, 25:9, 25:9, 29:15, 29:36, 29:41, 29:50, 31:55, 31:73, 31:73, 31:74, 31:124, 31:124, 31:125
// What is said of an open goal: every value that can stand there, by which way it came, and which goals are open because
// of it. The comment at the end has it word for word.
class A { a: string = "a"; [other: string]: any; } class Box<T> { v: T | undefined; } const box: Box<A> = new Box<A>();
class B { b: string = "b"; me(): any { return this; } you(): void { } } class Sub extends A { }
const made: any = new B(), list: any[] = [made], held: any = { it: made };
// one of every sort; and of what comes from outside one thing is said, unless a primitive comes by a way of its own
let v: A = new A(); const set = (x: any): void => { v = x; }, text = (): void => { v = `${v}` as any; }, parse = (): void => { v = process.release as any; };
set(undefined); set(1); set("a"); set(true); set(10n); set(made); set([]); set({}); set(set); set(B); set(A); set(named);
text(); parse(); function named(): void { }
// a number and no string, whatever it is made of; what a function gave back, and an object that gave itself
const less: A = (("5" as any) - 1) as any, neg: A = -("5" as any) as any, back = (): any => made, itself: A = (back() as B).me();
// a long way, with one goal and then seven behind it, and one that is not yet too long, with six
const x1: any = list[0], x2: any = [x1], x3: any = x2[0], x4: any = { x3 }, x5: any = x4.x3, x6: any = x5, x7: any = x6;
const far: A = x7;
const y1: A = far, y2: A = y1, y3: A = y2, y4: A = y3, y5: A = y4, y6: A = y5, y7: A = y6; void y7;
const near: A = x5;
const z1: A = near, z2: A = z1, z3: A = z2, z4: A = z3, z5: A = z4, z6: A = z5; void z6;
// what is open because of two others is told by itself
let two: A = held.it as A; two = "text" as any as A; void two.a;
// one of two classes, in the order in which they are written; and one that says more, not every class below it
const union: B | A = 1 as any, more: A & { x?: number } = 1 as any;
// a name of several lines
void (list[0]  as
    A); box  [
  "v"  ] = made;
// a function that nobody calls, and what stands at each kind of place
function never(x: A): A { return x; } void never;
class Keeps { kept: A | undefined; with(this: A, x: A): A { return this && x; } }
const keeps: any = new Keeps(); keeps.kept = made; const taken: any = keeps.with(made);
const typed: (x: A) => void = (_x: any) => { }; typed(made); list[0].a; (list as A[])[0]!.a; const word: any = "you"; void (list as any as Sub[])[0]![word]();
console.log(typeof taken, typeof v);

/* told:
the program: 62 goals, 19 proved, 3 never reached, 40 open

  15:7  the variable `far` has to be A
      it can be undefined
        made 14:52, `x3` 14:42, kept in .x3 14:87, `x5` 14:77, `x6` 14:94, `x7` 14:108
      it can be B
        made 6:19, `made` 6:7, an element 14:17, `x1` 14:7, ..., `x5` 14:77, `x6` 14:94, `x7` 14:108
      and so are open: the variable `y1` 16:7; the variable `y2` 16:20; the variable `y3` 16:32; the variable `y4` 16:44; the variable `y5` 16:56; the variable `y6` 16:68; and 1 more

  17:7  the variable `near` has to be A
      it can be undefined
        made 14:52, `x3` 14:42, kept in .x3 14:87, `x5` 14:77
      it can be B
        made 6:19, `made` 6:7, an element 14:17, `x1` 14:7, an element 14:52, `x3` 14:42, kept in .x3 14:87, `x5` 14:77
      and so are open: the variable `z1` 18:7; the variable `z2` 18:21; the variable `z3` 18:33; the variable `z4` 18:45; the variable `z5` 18:57; the variable `z6` 18:69

  4:93  the variable `box` has to be Box<A>
      it can be Box
        made 4:107
      and so is open: the object of `[...] =` 25:9

  20:5  the variable `two` has to be A
      it can be B
        made 6:19, `made` 6:7, kept in .it 20:14, claimed by `held.it as A` 20:14
      it can be "text"
        made 20:34, claimed by `"text" as any as A` 20:34
      and so is open: the object of `.a` 20:59

  29:50  the parameter `x` has to be A
      it can be B
        made 6:19, `made` 6:7
      and so is open: the result of `Keeps.with` 29:36

  31:74  the cast `list as A[]` has to be A[]
      it can be the array made at 6:42
        made 6:42, `list` 6:28
      and so is open: the object of `[...]` 31:73

  31:125  the cast `list as any as Sub[]` has to be Sub[]
      it can be the array made at 6:42
        made 6:42, `list` 6:28
      and so is open: the object of `[...]` 31:124

  8:5  the variable `v` has to be A
      it can be undefined
        made 9:5, `x` 8:34
      it can be 1
        made 9:21, `x` 8:34
      it can be "a"
        made 9:29, `x` 8:34
      it can be true
        made 9:39, `x` 8:34
      it can be 10n
        made 9:50, `x` 8:34
      it can be B
        made 6:19, `made` 6:7, `x` 8:34
      it can be the array made at 9:71
        made 9:71, `x` 8:34
      it can be the object made at 9:80
        made 9:80, `x` 8:34
      it can be the function (function)
        made 8:33, `set` 8:27, `x` 8:34
      it can be the class B
        made 5:1, `B` 5:1, `x` 8:34
      it can be the class A
        made 4:1, `A` 4:1, `x` 8:34
      it can be the function named
        made 10:18, `named` 10:18, `x` 8:34
      it can be a string
        made 8:88
      it can be something from outside the program
        made 8:132
      it can be null
        made 8:132

  12:7  the variable `less` has to be A
      it can be a number
        made 12:18

  12:44  the variable `neg` has to be A
      it can be a number
        made 12:53

  12:99  the variable `itself` has to be A
      it can be B
        made 6:19, `made` 6:7, returned 12:82, claimed by `back() as B` 12:112, the object of `.me()` 12:111, `this` 5:28, returned 5:28

  20:14  the cast `held.it as A` has to be A
      it can be B
        made 6:19, `made` 6:7, kept in .it 20:14

  20:34  the cast `"text" as any as A` has to be A
      it can be "text"
        made 20:34

  22:7  the variable `union` has to be B | A
      it can be 1
        made 22:22

  22:32  the variable `more` has to be A & { x?: number | undefined; }
      it can be 1
        made 22:59

  24:7  the cast `list[0] as A` has to be A
      it can be undefined
        made 24:7
      it can be B
        made 6:19, `made` 6:7, an element 24:7

  25:9  what is stored in `box [ "v" ]` has to be A | undefined
      it can be B
        made 6:19, `made` 6:7

  29:41  `this` of `Keeps.with` has to be A
      it can be Keeps
        made 30:20, `keeps` 30:7

  29:15  the field `Keeps.kept` has to be A | undefined
      it can be B
        made 6:19, `made` 6:7, kept in .kept 29:15

  31:55  the argument `x` has to be A
      it can be B
        made 6:19, `made` 6:7

  31:73  the object of `.a` has to be A
      it can be undefined
        made 31:73
      it can be B
        made 6:19, `made` 6:7, an element 31:73

  31:124  the object of `[...]()` has to be Sub
      it can be undefined
        made 31:124
      it can be B
        made 6:19, `made` 6:7, an element 31:124
*/
