// open: 5:11, 10:6, 11:6, 12:6, 13:6, 15:50, 18:90, 18:104, 19:6, 23:6, 23:22, 23:38, 24:6, 24:19, 24:32, 28:6, 30:6
// in part: 29:20
// The library finds what an array has under a name as what any object has: it describes it, lists it and copies it.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();

const described: any = [right]; described.wrong = there;
used((Object.getOwnPropertyDescriptor(described, "wrong") as any).value);
used((Object.getOwnPropertyDescriptor(described, "0") as any).value);
used((Object.getOwnPropertyDescriptors(described) as any).wrong.value);
used(Reflect.get(described, "wrong"));
used(Reflect.get(described, "0"));
for (const k of Reflect.ownKeys(described)) used(described[k]);

// what a function has been given is an array here
function given(..._xs: any[]): any { const all: any = arguments; all.wrong = there; used(all[0]); used(all.wrong); return all; }
used(given(right).wrong);

// a copy of the elements has none of it
const ys: any = described.slice(), zs: any = [...described], ws: any = Array.from(described);
used(ys.wrong); used(zs.wrong); used(ws.wrong);
used(ys[0]); used(zs[0]); used(ws[0]);

// neither has what the library makes of a text
const parts: any = "a b".split(" "); parts.wrong = there;
used(parts.wrong);
const match: any = /a(?<n>b)/.exec("ab"); match.wrong = there;
used(match.wrong);
console.log(match.index, match.groups.n, Object.keys(parts).join());
