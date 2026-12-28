// What a program reads under a name that it makes is no error's stack where it is an object that is written out.
const h: any = { a: 1 }, e: any = new Error("x"); e.name = { toString() { h.a = "s"; return "E"; } };
function asked(o: any, k: string): number { h.a = 1; void o[k]; const x: number = h.a; return x; }
const m: any = { b: 1 }; console.log(asked(m, ["stack"].join("")), asked([1], ["stack"].join("")));
export {};
