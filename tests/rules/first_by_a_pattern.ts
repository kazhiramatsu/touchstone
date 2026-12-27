// open: 5:13, 5:19, 5:49
// first: 5:13, 5:19
// What a pattern takes apart comes to a variable by no expression: that it is wrong shows where it is read.
interface P { at: { x: number }; name: string }
const of = ({ at, name }: P): string => { const n = name; return `${n}${at.x}`; };
const text = (n: any): any => JSON.parse(JSON.stringify({ n })).n;
console.log(of({ at: { x: 1 }, name: "a" }));
console.log(of({ at: { x: 2 }, name: [text("b")] as any }));
