// open: 4:20
const g: any = { a: { f: () => "s" } };
const o: { a: { f: () => number } } = g;
console.log(typeof o.a.f());
