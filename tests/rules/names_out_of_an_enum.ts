// open: 13:7, 13:14, 13:63, 13:83
// A list by the members of an enum has them all, and what it has under one of them is there. So has the enum's own object, by its names and its numbers.
// in part: 4:37, 10:45, 10:86, 10:109, 11:93
const early = (c: Color): string => Color[c] ?? "none";
enum Color { red, green }
enum Way { up = "u", down = "d" }
enum Size { small, large = 7 }
const names: Record<Color, string> = { [Color.red]: "r", [Color.green]: "g" }, ways: Record<Way, (n: number) => string> = { [Way.up]: (n) => "u" + n, [Way.down]: String };
const of = (c: Color): string => names[c], go = (w: Way): string => ways[w](1), by: { 0: string; 1: string } = { 0: "a", 1: "b" }, second: string = by[1];
const every: string[] = Object.values(Way), all: typeof Size = Size, seven: string = all[7], back: string = Color[Color.green];
console.log(of(Color.red), of(Color.green), go(Way.up), go(Way.down), second, every.length, all.small, seven, back, early(Color.red), names[Color.red].length);
// what is not there is undefined, whatever the type says
const some = { [Way.up]: "u" } as Record<Way, string>, none = (w: Way): string => some[w];
console.log(none(Way.up), none(Way.down));
export {};
