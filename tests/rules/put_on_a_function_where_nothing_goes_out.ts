// open: 6:6
// (and nobody has to have given anything away for that: what is put there may be a number)
class A { a = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const list: any = [1]; list.push.held = 5;
used((Array.prototype.push as any).held);
// (what stands under such a name on an object of the program's is as it was)
const own: any = { get: new A() };
used(own.get);
// (nor is what stands on a function one of the things that the library has once: it can be called)
const all: any = new Map([[1, 2]]), get: any = all.get;
console.log(get.call(all, 1));
