// open: 5:12, 7:7, 7:15, 7:37, 8:89
// What `Object.defineProperty` makes no spread finds, unless it says so.
class B { b = 2; }
interface O { x: B; y: B }
const of = (o: O): O => ({ ...o });
const hidden: O = { x: new B(), y: new B() }; Object.defineProperty(hidden, "x", { value: new B(), enumerable: false });
const h1: B = of(hidden).x, h2: B = of(hidden).y;
Object.defineProperty(hidden, "y", { value: new B(), enumerable: true }); const h3: B = of(hidden).y;
console.log(h1, h2.b, h3.b, hidden.x.b);
