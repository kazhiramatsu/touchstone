// open: 4:7, 7:7, 8:7
// The names that something is asked for a property by may be there before it is, and before others are.
const asked: string[] = [];
const named = { toString(): string { asked.push("a"); return "a"; } };
const inside = (n: number, o: any): any => (n > 0 ? inside(n - 1, { a: n, b: [o], c: { a: `${n}`, b: o } }) : o);
const read = (o: any, k: any): any => o[k];
const one: string | number = read(inside(2, { a: "x", b: 1 }), named);
const two: string | number = read(read(inside(3, { c: 1 }), "c"), named);
console.log(one, two, asked.length);
export {};
