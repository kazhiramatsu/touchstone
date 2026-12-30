// open: 4:63
// What `new` makes of a function has what the function puts there, also where the program names the `prototype` of none.
function Point(this: any, x: number) { this.x = x; }
const p = new (Point as any)(2), x: number | undefined = p.x, y: string | undefined = p.x;
console.log(x, y);
export {};
