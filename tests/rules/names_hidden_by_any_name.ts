// open: 5:12, 6:60, 6:68
// Where it is worked out which name that is it may be any.
class B { b = 2; }
interface O { x: B }
const of = (o: O): O => ({ ...o }), hide = (o: object, k: string): void => { Object.defineProperty(o, k, { value: new B(), enumerable: false }); };
const hidden: O = { x: new B() }; hide(hidden, "x"); const h1: B = of(hidden).x;
console.log(h1, hidden.x.b);
