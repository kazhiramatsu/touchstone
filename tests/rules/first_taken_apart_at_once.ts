// open: 5:13, 5:15, 5:21
// first: 5:13
// What is handed over goes to a pattern, and no expression reads it: that it is wrong shows where it comes.
interface P { name: string; at?: number }
const of = ({ name, at }: P): string => `${name}${at}`;
console.log(of({ name: "a", at: 1 }), of({ name: "b" }));
console.log(of(["c"] as any));
