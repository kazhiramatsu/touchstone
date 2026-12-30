// `[...t]` has what the tuple `t` has, each at its place.
export {};
type Pair = [name: string, size: number];
type Some = [name: string, size?: number, flag?: boolean];
type Rest = [name: string, size: number, ...flags: boolean[]];

const copy = (p: Pair): Pair => [...p];
const longer = (p: Pair): [string, number, boolean] => [...p, true];
const behind = (p: Pair): [boolean, string, number] => [false, ...p];
const both = (a: Pair, b: Pair): [string, number, string, number] => [...a, ...b];
const some = (p: Some): Some => [...p];
const rest = (p: Rest): Rest => [...p];
const of = <T extends Pair>(p: T): Pair => [...p];
const either = (p: Pair | [name: string, size: number, flag: boolean]): Pair | Rest => [...p];
const unsaid = (p: [name: string | undefined, size: number]): [string | undefined, number] => [...p];
const maybe = (p: [name?: string, size?: number]): [name?: string, size?: number] => [...p];

const pair: Pair = ["ab", 2];
console.log(copy(pair)[0].length, copy(pair)[1].toFixed());
console.log(longer(pair)[1].toFixed(), longer(pair)[2].valueOf());
console.log(behind(pair)[0].valueOf(), behind(pair)[1].length, behind(pair)[2].toFixed());
console.log(both(pair, ["c", 3])[2].length, both(pair, ["c", 3])[3].toFixed());
console.log(some(["d"])[0].length, some(["d"])[1]?.toFixed());
console.log(rest(["e", 5, true])[1].toFixed(), of(pair)[0].length, either(["f", 6, true])[1].toFixed());
console.log(unsaid([undefined, 7])[0]?.length, unsaid(["g", 7])[1].toFixed(), maybe([])[0]?.length);

// (also where something in the middle has been left out)
const open = (p: Some): Some => { p[2] = true; return p; };
const copied = some(open(["h"]));
console.log(copied[0].length, copied[1]?.toFixed(), copied[2]?.valueOf());

// (what follows a list is there, wherever that ends)
const ended = (xs: string[]): string[] => [...xs, "z"];
console.log(ended([])[0]!.length, ended(["a", "b"])[0]!.length);
