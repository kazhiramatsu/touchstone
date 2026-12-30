// open: 8:1, 9:7, 9:34, 9:46
// in part: 7:7, 7:14, 8:1, 8:32
// (what has been made by then inherits from the first one, and so does the second here)
function Point(this: any) { this.x = 1; }
const early = new (Point as any)();
Point.prototype = { kind: "point" };
const Next = function () {} as unknown as { new (): { a: number }; prototype: { a: number } };
Next.prototype = Object.create(Next.prototype);
const kind: string = early.kind, a: number = new Next().a;
console.log(kind, a);
export {};
