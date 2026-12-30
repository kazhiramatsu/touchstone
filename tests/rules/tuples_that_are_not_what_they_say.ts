// open: 6:7, 7:1, 8:48, 9:24, 11:7, 14:7, 15:1, 15:16, 16:7, 16:43, 17:20, 19:7, 20:1, 20:15, 21:7, 21:25, 22:7, 26:7, 26:26, 26:27, 27:20, 30:14, 30:15, 30:74, 31:7, 32:20, 33:16, 36:7, 36:39, 36:56, 36:56, 36:78, 36:94, 36:94, 38:52, 38:68
// `[...t, x]` where `t` has more elements than its type says, or fewer, or is no array.
export {};
type Pair = [name: string, size: number];

const long: Pair = ["ab", 2];
long.push("cd");
const more: (string | number | bigint)[] = [...long, 5n];
const third = more[2], fourth = more[3];
if (typeof third === "bigint") console.log("not here");
const none: string | number | undefined = typeof fourth === "bigint" ? (fourth as any) : fourth;
console.log(String(none));

const short: Pair = ["ab", 2];
short.length = 1 as 2;
const few: [string, number, bigint] = [...short, 6n];
console.log(String(few[1]));

const lost: Pair = ["ab", 2];
lost.length = 1 as 2;
const there: Pair = [...lost];
const kind: string = "1" in there ? "there" : (there as any).kind;
console.log(kind);

function* one(): Generator<string> { yield "ab"; }
const walked: Pair = [...(one() as unknown as Pair)];
console.log(String(walked[1]));

// (what follows such a one is somewhere else, too)
const join = (a: Pair, b: Pair): [string, number, string, number] => [...a, ...b];
const moved = join(long, ["ef", 7]);
console.log(String(moved[3]));
const behind = (a: string[], b: string[]): (string | number)[] => [...a, 8, ...b];
const last: string[] = [];
last[2] = "z";
const numbers = behind(last, ["gh"]), eighth: string = numbers[3] as string, after: number = numbers[4] as number;
console.log(String(eighth), String(after));
const letters: (string | number)[] = [..."ij", 9], ninth: number = letters[1] as number;
console.log(String(ninth));
