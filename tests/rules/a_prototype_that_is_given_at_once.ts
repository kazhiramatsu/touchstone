// open: 5:42, 7:77, 7:100, 7:116
// in part: 6:7, 6:14, 7:159
// Where a function gets another object for its `prototype` before anybody can look, nobody ever sees the one that it came with.
function Point(this: any, x: number) { this.x = x; }
Point.prototype = { kind: "point", twice(this: { x: number }): number { return this.x * 2; } };
const Bare = (() => { const C = function () {}; C.prototype = { bare: true }; return C; })() as unknown as { new (): { bare: boolean }; prototype: { bare: boolean } };
const proto: { kind: string } = Point.prototype, p = new (Point as any)(2), kind: string = p.kind, bare: boolean = new Bare().bare, also: { bare: boolean } = Bare.prototype;
console.log(proto.kind, kind, p.twice() as number, bare, also.bare);
export {};
