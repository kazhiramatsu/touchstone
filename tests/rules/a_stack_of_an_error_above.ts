// open: 5:1, 5:71
// And of an object whose prototype is an error.
const h: any = { a: 1 };
const e: any = new Error("x"); e.name = { toString() { h.a = "s"; return "E"; } };
function asked(o: any, k: string): number { h.a = 1; void o[k]; const x: number = h.a; return x; }
console.log(asked({ __proto__: e }, ["stack"].join("")));
export {};
