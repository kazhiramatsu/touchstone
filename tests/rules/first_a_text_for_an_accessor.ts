// open: 6:13, 6:13, 6:13, 6:13, 8:1, 8:1
// first: 6:13, 6:13, 6:13, 6:13, 8:1, 8:1
// in part: 7:24
// An `accessor` keeps what it is given in a field that nobody can name, and its two functions are written nowhere: no test stands in them.
const lost = (...xs: any[]): any => xs[0];
class Box { accessor a = 1; }
const box = new Box(), { set } = Object.getOwnPropertyDescriptor(Box.prototype, "a")!;
set!.call(box, "s");
const b: any = box, was = b.a;
lost(was);
export {};
// Node's own translation does otherwise: it does not know the word.
