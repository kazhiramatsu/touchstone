// open: 4:112, 5:149, 7:99, 8:37, 8:85, 9:25, 9:89, 11:64, 11:101
// What `Reflect.construct` hands over it hands over one by one, as `apply` does.
class Pair { first: any; more: any[]; constructor(a: any, b?: any, ...more: any[]) { this.first = [a, b]; this.more = more; } }
const two: Pair = Reflect.construct(Pair, [1, "b", true]), a: number = two.first[0], b: string = two.first[1], c: boolean = two.more[0];
const list: [number, string] = [2, "c"], again: Pair = Reflect.construct(Pair, list, Pair), d: number = again.first[0], e: string = again.first[1], wrong: number = again.first[1];
// (where there may be fewer than it takes)
const short: any[] = [3], less: Pair = Reflect.construct(Pair, short), f: number = less.first[0], g: string = less.first[1];
class Asks { said: any; constructor(...as: [] | [string]) { this.said = "0" in as ? as[0] : 0; } }
const none: any[] = [], h: string = (Reflect.construct(Asks, none as []) as Asks).said, i: string = (Reflect.construct(Asks, ["x"]) as Asks).said;
// (what is no array is asked for each)
const like: any = { length: 1, get 0(): any { return "l"; } }, j: number = (Reflect.construct(Pair, like) as Pair).first[0];
console.log(a, b, c, d, e, wrong, f, g, h, i, j);
