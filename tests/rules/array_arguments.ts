// open: 
// What an array's method keeps, what it only counts with, and what it gives where it finds nothing.
class A { a: string = "a"; }
class Quiet { toString(): string { return (this as unknown as A).a; } valueOf(): any { return (this as unknown as A).a; } }
const quiet: any = new Quiet(), see = (x: any): void => { console.log(typeof x); };
// where to put it is no element, and what is put there is no number
const xs: any[] = [new A()]; xs.splice(0, 0, new A()); xs.fill(new A(), 0, 1); for (const x of xs) void (x as A);
const ys: any[] = [1]; ys.splice(0, 1, quiet, quiet); ys.fill(quiet, 0, 1); see(ys.includes(quiet, 0)); see(ys.indexOf(quiet)); see(ys.lastIndexOf(quiet));
// nothing there
const none: any[] = [];
see(none.pop()); see(none.shift()); see(none.at(0)); see([1].find(() => false)); see([1].findLast(() => false)); see(none.forEach(see));
see([1].splice(0, 1)[1]); see(none.fill(undefined)[0]);
