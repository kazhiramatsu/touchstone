// open: 13:7, 14:7, 15:7, 15:23, 18:7, 18:26, 19:5, 19:35
// What a literal has made is cloned name by name: what stands under one name is not taken for what stands under another.
const first = { a: 1, b: "x", get c(): boolean { return true; }, d: null };
const second = structuredClone(first);
const a: number = second.a, b: string = second.b, c: boolean = second.c;
if (`${a.toFixed()}${b.length}${c}` !== "11true") throw new Error("not so");

// What is not there, or is not listed, or is only found above it, is not in the clone.
interface Some { a?: number; b?: number }
const some: Some = { a: 1, b: 2 };
delete some.b;
const less = structuredClone(some);
const lost: number = less.b!;
const above: { a: number } = Object.create({ a: 1 });
const alone: number = structuredClone(above).a;
const quiet: { a: number; q: number } = { a: 1, q: 2 };
Object.defineProperty(quiet, "q", { enumerable: false });
const unlisted: number = structuredClone(quiet).q;
if ([lost, alone, unlisted].some((x) => x !== undefined)) throw new Error("not so");

// What is stored in one later is not in the other.
const kept: { v: number | string } = { v: 1 }, clone = structuredClone(kept);
clone.v = "s";
if (typeof kept.v !== "number" || kept.v !== 1) throw new Error("not so");
export {};
