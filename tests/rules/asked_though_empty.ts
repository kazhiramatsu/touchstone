// A field that nothing is stored in is asked all the same, and so it is proved and not "never reached". What an accessor
// gives is asked of the accessor alone.
class A { a: string = "a"; }
interface Held { x: A; y: A } class Held { }
class Got { get x(): A { return new A(); } declare z: A; }
console.log(Object.keys(new Held()).length, new Got().x.a);

/* told:
the program: 10 goals, 10 proved
*/
