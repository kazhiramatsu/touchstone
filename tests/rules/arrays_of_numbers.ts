// open: 6:44, 6:84, 8:7, 8:43, 8:67, 8:96, 13:7, 13:26, 13:58, 13:103, 13:154, 13:204, 17:118, 18:7, 18:65, 18:75, 19:86, 22:7, 22:26, 22:57, 22:77, 22:93, 22:108, 23:74, 25:7, 25:80
// An array of numbers keeps what is stored there as a number, and under any other name as it is.
class A { a: string = "a"; }
const bytes = new Uint8Array(8), keys: any = JSON.parse('["undefined", 1, null, true, "01", 2.5, "1e21"]');
for (const k of keys) (bytes as any)[k] = 5;
(bytes as any)[undefined as any] = "text"; bytes[Number("3")] = JSON.parse("[7]"); bytes[4] = { valueOf: () => 300 } as any;
// (what is read there may be what was stored)
const x: A = (bytes as any)["undefined"], y: A = bytes[1] as any, z: A = (bytes as any)["01"], w: A = (bytes as any)[JSON.parse('"null"')];
console.log(x, y, z, w, bytes.join(), (bytes as any)["1e21"], (bytes as any)["true"]);
// and so does what takes over all that it has
const tagged: any = new Uint8Array(1); tagged.tag = "t"; tagged[0] = 7;
const copy: any = { ...tagged }, { length, ...others } = tagged, kinds: Record<string, any> = { t: "a text" };
const tag: A = copy.tag, other: A = (others as any).tag, held: A = (Object.values(tagged) as any)[1], given: A = (Object.assign({}, tagged) as any).tag, entry: A = (Object.entries(tagged) as any)[1][1], nums: A = copy[0];
console.log(tag, other, held, given, entry, nums, length, kinds[copy.tag]);
// what it calls gets numbers and the array, and gives what it gives
const a = new A(), seen: any[] = [];
const squares = bytes.map((n, i, all) => { seen.push(all); return n * n + i + all.length; }), texts: any = bytes.map(() => "12" as any);
const found: A | undefined = bytes.find((n) => n > 250) as any, last: A = bytes.findLast((n) => n === 5) as any;
const kept = bytes.filter((n) => n > 2), sum = bytes.reduce((all, n) => all + n, 0), first: A = bytes.reduce((all: any, n) => (n > 2 ? a : all), undefined);
const down: Uint8Array = bytes.toSorted((p, q) => q - p), up = kept.sort((p, q) => p - q), most: any = bytes.reduceRight((all: any, n) => (all > n ? all : n));
let ended: any; bytes.forEach((n, i) => { ended = n + i; });
const self: A = seen[0], number: A = squares[0] as any, item: A = texts[0], end: A = ended, big: A = most, same: A = up as any;
console.log(squares.join(), texts.join(), found, last, kept.join(), sum, first.a, down.join(), self, number, item, end, big, same);
// and what is not there is not found
const none: A = bytes.find((n) => n > 1000) === undefined ? "none" as any : a, never: A = bytes.findLast((n) => n > 1000) === undefined ? "none" as any : a; console.log(none, never);
console.log(bytes.some((n) => n === 5), bytes.every((n) => n < 9), bytes.findIndex((n) => n === 5), bytes.findLastIndex((n) => n === 5));
// in part: 4:7, 6:44, 6:84, 8:50, 9:25, 17:7, 17:17, 17:34, 17:79, 17:108, 18:30, 18:75, 19:7, 19:14, 19:48, 19:97, 20:7, 20:26, 20:59, 20:64, 20:104, 21:17, 22:38, 23:13, 23:56, 23:83, 25:17, 25:91, 26:13, 26:41, 26:68, 26:101
