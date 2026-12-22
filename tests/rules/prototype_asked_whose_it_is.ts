// open: 7:7
// Who prints an object that inherits from nothing asks its constructor of the prototype too, where that has said no for the object.
let asked: any;
class Lone { static [Symbol.hasInstance](v: any): boolean { if (v === Lone.prototype) asked = v; return false; } }
Object.setPrototypeOf(Lone.prototype, null);
console.log(new Lone());
const x: Lone = asked;
console.log(x === Lone.prototype);
