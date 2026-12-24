// open: 10:1, 10:15, 10:38
// A method can be called `constructor` when its name is computed. Every class has a `constructor` of its own, so from a
// class below the method is not seen: there the name gives the class.
class A { a: string = "a"; }
class Odd { ["constructor"](): string { return "a method"; } }
class Below extends Odd { b: string = "b"; }
const odd: any = new Odd().constructor, below: any = new Below().constructor;
console.log(odd === Below, below === Below, typeof odd, typeof below);
const given: any = new Below();
function take(x: A): string { return x.a; }
if (given instanceof below) console.log(take(given));       // `below` is the class, and not the method
