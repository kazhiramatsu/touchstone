// open: 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 14:112, 16:13, 18:15, 19:62, 22:45, 22:64, 22:100, 25:1, 29:1, 29:16, 29:85, 33:1, 33:15, 33:35, 33:36, 35:1, 35:58, 35:59
// A part of a pattern says nothing of another that has got its value elsewhere, nor more than the object has had.
class A { a = 1; }
const a = new A(), c = (): boolean => Math.random() < 2;
type Of = { k: "a"; v: any } | { k: "b"; v: any };
const ofA: Of = { k: "a", v: a }, ofB: Of = { k: "b", v: 1 };
function assigned(o: Of): A { let { k, v } = o; v = 2; return k === "a" ? v : a; }
function assignedKind(o: Of): A { let { k, v } = o; k = "a"; return k === "a" ? v : a; }
function byDefault(o: { k: "a"; v?: any } | { k: "b"; v: any }): A { const { k, v = 3 } = o; return k === "a" ? v : a; }
function theOther(o: Of): A { const { k, v } = o; return k !== "a" ? v : a; }
function ofTwo(o: Of, p: Of): A { const { k } = o, { v } = p; return k === "a" ? v : a; }
function theRest(o: ["a", ...any[]] | ["b", ...any[]]): A { const [k, ...v] = o; return k === "a" ? v as any : a; }
// nor does what a call of the function itself says of its own
function itself({ k, v }: Of, p?: Of): boolean { if (p === undefined) return k === "a"; if (itself(p)) { const x: A = v; return false; } return false; }
console.log(itself(ofB, ofA), typeof theRest(["a", a]));
console.log([assigned(ofA), assignedKind(ofB), byDefault({ k: "a" }), theOther(ofB), ofTwo(ofA, ofB)].join());
// the `var` of the round before, while this one's is on its way
const keep = (x: A): string => (x instanceof A ? "w" : "v");
function round(): void { for (const o of [ofB, ofA]) { var { k, [k! === "a" ? keep(v!) : "w"]: w, v } = o as any as { k: "a"; w: any; v: any } | { k: "b"; w: any; v: any }; if (k === "a") console.log(w === 1); } }
round();
// both came from the object, and it had other parts then
const turned: any = { k: "b", v: 4 }; const { k: k1, v: v1 } = turned as Of; turned.k = "a"; const s1: A = k1 === "a" ? v1 : a; console.log(s1 === a);
// what is the same as nothing is one of them
type Num = { k: "a"; v: any } | { k: "b"; v: any };
function nothing(o: Num): A { const { k, v } = o; return k === "a" ? v : a; }
console.log(nothing({ k: "a", v: NaN }));
// what an accessor gives may be another thing each time
let n = 0; class Two { get kind(): any { return n++ % 2 ? "b" : "a"; } get value(): any { return n % 2 ? 5 : a; } }
function asked(o: { kind: "a"; value: any } | { kind: "b"; value: any }): A { const { kind, value } = o; return kind === "a" ? value : a; }
console.log(asked(new Two() as any));
// and what is no array gives what it will
type Pair = ["a", any] | ["b", any];
function pair(p: Pair): A { const [k, v] = p; return k === "a" ? v : a; }
console.log(pair(new Set<any>(["a", 6]) as any), pair((function* (): any { yield "a"; })() as any), pair(["a", a]), pair(["b", 7]));
function moved(p: any): A { p[c() ? 0 : 1] = "a"; return (p as Pair)[0] === "a" ? p[1] : a; }
console.log(typeof moved(["b", "a"]));
export {};
