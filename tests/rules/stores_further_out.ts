// open: 10:13, 10:14, 10:55, 13:7, 15:12, 17:7, 18:1, 19:7, 19:24, 25:7
// A store behind the last element leaves the first ones where they are, and holes behind them.
export {};
type Input = [text: string, size: number, name?: string, flag?: boolean];

const flagged = (i: Input): Input => { i[3] = true; return i; };
const input = flagged(["ab", 2]);
console.log(input[0].length, input[1].toFixed(), input[2]?.length);

const put = (xs: string[], at: number): string[] => { xs[at] = "z"; return xs; };
const xs = put(["a", "b"], 4);
console.log(xs[0]!.length, xs[1]!.length);
const between: string = xs[3]!;
console.log(String(between));
for (const x of xs) console.log(String(x));

const taken = put(["a", "b"], 3);
taken.shift();
const second: string = taken[1]!;
console.log(String(second));

const emptied = put(["a", "b"], 3);
emptied.length = 0;
put(emptied, 1);
const first: string = emptied[0]!;
console.log(String(first));
