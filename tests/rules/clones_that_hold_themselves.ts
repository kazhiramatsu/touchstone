// open: 6:7, 7:1, 7:1, 8:7, 8:24, 8:24, 14:7, 20:7, 26:7, 27:5, 27:56
// What holds itself, directly or by way of something else, does so in its clone as well: a store by the one way is found by the other.
interface Ring { v: number | string; self?: Ring }
const ring: Ring = { v: 1 };
ring.self = ring;
const one = structuredClone(ring);
one.self!.v = "x";
const direct: number = one.v as number;

const held: any = { v: 1, in: { w: 2 } };
held.in.up = held;
const two = structuredClone(held);
two.in.up.v = "x";
const throughAnother: number = two.v;

const list: any[] = [1];
list.push(list);
const three = structuredClone(list);
three[1].push("x");
const ofList: number = three[2];

const inMap: any = { v: 1 };
inMap.m = new Map([["a", inMap]]);
const four = structuredClone(inMap);
four.m.get("a").v = "x";
const throughMap: number = four.v;
if ([direct, throughAnother, ofList, throughMap].some((x) => (x as unknown) !== "x") || ring.v !== 1) throw new Error("not so");
export {};
