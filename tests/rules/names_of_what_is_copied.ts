// open: 17:7, 23:43, 25:44, 30:26, 30:49, 31:7, 33:19, 37:7, 37:26, 40:7, 43:7
// A copy has the names that what it is made of has. Where the type does not tell them (a type parameter, `any`), what the program hands over for it
// tells which to ask for, and something that lacks one of them gives undefined there. What is deleted by a name that is worked out is what stands under
// one of the names that it can be.
const omit = <T extends object, K extends keyof T>(o: T, ...ks: K[]): Omit<T, K> => { const r = { ...o }; for (const k of ks) delete r[k]; return r; };
const less = omit({ size: 1, title: "x" }, "size"), title: string = less.title;
const copy = <T extends object>(o: T): T => ({ ...o });
const both = copy({ one: 1, two: "s" }), other = copy({ one: "t" }), one: number = both.one, two: string = both.two, text: string = other.one;
const without = (o: any): any => { const { away, ...rest } = o; return rest; };
const kept: number = without({ away: 1, stays: 2 }).stays;
const held: any = { deep: 1, wide: "x" }, again = { ...held }, wide: string = again.wide;
const often = (o: any, n: number): any => (n ? often(Object.assign({}, o), n - 1) : o);
const last: number = often({ first: 1 }, 2).first;
// what only one of them has is undefined in the copy of the other
const merged = (o: any): any => ({ ...o });
merged({ here: 1, there: 1 });
const missing: number = merged({ here: 1 }).there;
// and what was there before stays where it is missing
const over = (o: any): any => ({ ...{ base: 1 }, ...o }), stays: number = over({}).base;
over({ base: 2 });
// what is inherited or a getter's of the class is not copied
class Above { get high(): number { return 1; } }
const lift = (o: any): any => ({ ...o }), high: number = lift(new Above()).high;
lift({ high: 2 });
const under = (o: any): any => ({ ...o }), low: number = under(Object.create({ low: 1 })).low;
under({ low: 2 });
// a name that is known to be one of two takes that away and no other
const box: { a?: number; b?: number; c: number } = { a: 1, b: 2, c: 3 };
for (const k of ["a", "b"] as const) delete box[k];
const c: number = box.c, gone: number = box.a!, too: number = box.b!;
const part: { x: number; y: number } = { x: 1, y: 2 }, away = Math.random() > 2 ? "x" : "z";
delete (part as any)[away];
const y: number = part.y;
// and one that nobody knows may be any
const drop = (o: any, k: string): void => { delete o[k]; }, bag: any = { p: 1, q: 2 };
drop(bag, ["p", ""].join(""));
const p: number = bag.p, q: number = bag.q;
const named: any = { r: 1, s: 2 }, by: any = { toString: () => "r" };
delete named[by];
const r: number = named.r;
const list: any = [1, 2];
for (const i of ["0"]) delete list[i];
const zero: number = list[0];
console.log(title, one, two, text, kept, wide, last, missing, stays, high, low, c, gone, too, y, p, q, r, zero);
export {};
