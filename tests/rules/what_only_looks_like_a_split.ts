// open: 4:16, 5:7, 5:23, 6:7, 6:22, 7:14, 8:7, 8:30
// A `split` of the program's own gives what it likes, also where the type says that it is a text's
class Own { split(_: string): string[] { const none = ["a"]; none.pop(); return none; } }
const either = (own: boolean): string => (own ? new Own() : "a=b") as any;
const first: string = either(true).split("=")[0];
const last: string = either(true).split("=").pop()!;
const kept = either(true).split("=");
const one: string = kept[0], end: string = kept[kept.length - 1];
console.log(first, last, one, end);
export { };
