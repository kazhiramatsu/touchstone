// open: 5:18, 5:24, 6:44, 7:45
// A field that nothing is stored in is asked all the same, and so it is proved and not "never reached". What an accessor
// gives is asked of the accessor alone.
class A { a: string = "a"; }
interface Held { x: A; y: A } class Held { }
class Got { get x(): A { return new A(); } declare z: A; }
console.log(Object.keys(new Held()).length, new Got().x.a);

/* told:
the program: 13 goals, 9 proved, 4 open

  5:18  the field `Held.x` has to be A
      it can be undefined
        made 5:18

  5:24  the field `Held.y` has to be A
      it can be undefined
        made 5:24

  6:44  the field `Got.z` has to be A
      it can be undefined
        made 6:44

  7:45  the object of `.a` has to be A
      it can be undefined
        made 7:45
*/
