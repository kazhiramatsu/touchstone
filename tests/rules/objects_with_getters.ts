// open: 3:11, 7:32, 7:59, 8:25, 11:79, 11:85, 11:87, 12:7, 12:23, 12:46, 12:56, 13:20, 13:20, 15:7, 15:50, 15:58, 15:96, 15:104, 16:13, 18:7
// An object with a getter has the name from the beginning on: to read it is never undefined because nothing had been stored.
class B { b = 2; }
interface Deep { b: B; readonly depth: number }
const how = { b: new B(), get depth(): number { return this.b.b; } }, asked: Deep = how;
console.log(asked.depth, how.b.b);
const more = { ...how, n: 1 }, copy: Deep = Object.assign({ b: new B(), depth: 0 }, how), m: Deep = more;
console.log(more.depth, copy.depth, m.b.b);
// (what is put over it, and what has only a setter)
let last: B | undefined;
const over = { get b(): B { return new B(); }, ...{ b: { b: "x" } } } as any, set = { set b(v: B) { last = v; } } as { b: B };
const o: Deep = over; set.b = new B(); const none: B = set.b;
console.log(typeof o.b.b, none, last.b);
// (and what is taken away again)
const gone = { get b(): B { return new B(); } }, g1: B = gone.b; delete (gone as any).b; const g2: B = gone.b;
console.log(g1.b, g2);
// (one that nobody reads has nothing to show for it)
const idle = { get b(): B { return new B(); } };
console.log(typeof idle);
