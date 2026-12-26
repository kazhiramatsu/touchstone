// open: 5:11, 5:46, 7:25
// A constructor that calls the same method of two things: of itself, where the field is there already, and of what it is given,
// where it is not.
class A { kind = "a"; }
class O { declare a: A; same(): void { const q: A = this.a; console.log(q === undefined); } }
class Mine extends O { constructor(x: O) { super(); this.a = new A(); [this.same(), x.same()]; } }
class Whole extends O { mine: Mine; constructor() { super(); this.mine = new Mine(this); this.a = new A(); } }
new Whole();
