// open: 4:1, 4:71
// The first line of a stack is made when somebody asks for that, of an object and of an array too, once they have been given one.
const h: any = { a: 1 }, name: any = { toString() { h.a = "s"; return "E"; } };
function asked(o: any, k: string): number { h.a = 1; void o[k]; const x: number = h.a; return x; }
const o: any = { name }; Error.captureStackTrace(o); console.log(asked(o, ["stack"].join("")));
export {};
