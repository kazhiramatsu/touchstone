// open: 6:93
// A Date makes a number of what it is given, and of a spread nobody knows how many there are: what has been tested before is another thing.
class A { n = 1; }
const o: { f: A | undefined } = { f: undefined }, seen: any[] = [];
const bad: any = { valueOf() { o.f = undefined; return 1; } };
function dates(xs: any[]): void { o.f = new A(); if (o.f) { new (Date as any)(...xs); const a: A = o.f; seen.push(a); } }
dates([bad]); console.log(seen);
