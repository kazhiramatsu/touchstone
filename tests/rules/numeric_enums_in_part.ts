// open: 50:7, 51:7, 52:7, 55:7, 56:7, 57:7, 58:7, 59:7
// Pure numeric enums accept arbitrary numbers as `in part` (exact members stay `proved`),
// while string enums, mixed enums, non-enum numeric literal unions, partial enum subsets,
// single members of multi-member enums, and non-numbers/undefined stay `open`.
export {};
enum Flags { None = 0, A = 1, B = 2 }
const enum CNum { X = 1, Y = 2 }
enum One { Only = 1 }
enum Comp { A = Math.floor(1.5) }
enum Str { A = "a", B = "b" }
enum Mix { A = 0, B = "b" }

const cond = Math.random() < 0;
const raw: number = Flags.A | Flags.B;

// Exact members -> proved
const ok1: Flags = Flags.A;
const ok2: CNum = CNum.X;
const ok3: One = One.Only;
const ok4: Flags | undefined = cond ? undefined : Flags.B;
const okArr: Flags[] = [Flags.None, Flags.A];

// Non-member numbers -> in part (never proved)
const part1: Flags = raw;
const part2: CNum = (CNum.X | CNum.Y) as CNum;
const part3: One = 99 as any;
const part4: Comp = 99 as any;
const part5: Flags | undefined = cond ? undefined : raw;
const partArr: Flags[] = [raw];
const partTup: [string, Flags] = ["k", raw];
const partObj: { f: Flags } = { f: raw };

// Library generic argument & nested IteratorResult<[string, Flags]> -> in part (never proved)
const pushed: Flags[] = [];
pushed.push(raw);
const m = new Map<string, Flags>();
m.set("k", raw);
let sum = 0;
for (const [k, v] of m) sum += k.length + v;

// Interface and class field with numeric enum -> in part (never proved)
interface FlagRec { f: Flags; }
function takeRec(r: FlagRec): number { return r.f; }
class FlagBox { f: Flags = Flags.None; }
const realBox = new FlagBox();
realBox.f = raw;
sum += takeRec({ f: raw }) + realBox.f;

// MUST stay open: non-number or undefined flowing to numeric enum
const badUndef: Flags = (cond ? undefined : Flags.A) as any;
const badStr: Flags = "nope" as any;
const badNull: Flags | undefined = null as any;

// MUST stay open: string enum, mixed enum, plain numeric literal union, single member, partial subset
const badStrEnum: Str = "other" as any;
const badMixEnum: Mix = 99 as any;
const badLitUnion: 0 | 1 | 2 = raw as any;
const badSingleMember: Flags.A = Flags.B as any;
const badSubset: Flags.A | Flags.B = raw as any;

console.log(ok1, ok2, ok3, ok4, okArr.length, part1, part2, part3, part4, part5, partArr.length, partTup[1], partObj.f, pushed.length, sum, badUndef, badStr, badNull, badStrEnum, badMixEnum, badLitUnion, badSingleMember, badSubset);
// in part: 24:7, 25:7, 25:21, 26:7, 27:7, 28:7, 29:7, 30:7, 31:7, 34:7, 35:1, 35:13, 37:12, 39:12, 39:16, 39:22, 43:18, 43:47, 44:17, 61:82, 61:98, 61:110, 61:121
