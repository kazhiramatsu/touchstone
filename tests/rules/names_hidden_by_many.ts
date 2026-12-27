// open: 5:12, 6:106, 6:114
// And `Object.defineProperties`, or what `Object.create` is told besides, may say it of any.
class B { b = 2; }
interface O { x: B }
const of = (o: O): O => ({ ...o });
const hidden: O = Object.defineProperties({ x: new B() }, { x: { value: new B(), enumerable: false } }), h1: B = of(hidden).x;
console.log(h1, hidden.x.b);
