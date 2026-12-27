// open: 13:12, 13:17, 14:12, 14:17, 16:12, 16:17, 17:9, 22:20, 23:9
// in part: 8:7, 9:7, 9:47, 15:7
// Between the finds of a pattern that is written there and has no group are texts alone. What a group has found stands among
// them, and undefined where it has found nothing. A pattern is an object, whatever else comes from outside, and so are the
// bytes that the library makes for a number.
for (const x of " a b".trim().split(/\s+/)) console.log(x.length);
for (const x of "a(b".split(/(?:\()|(?=c)|(?!d)e|(?<=f)g|(?<!h)i|\(/, 3)) console.log(x.length);
const pattern: RegExp = /x/;
const room: ArrayBuffer = new ArrayBuffer(8), shared: SharedArrayBuffer = new SharedArrayBuffer(8);
console.log(pattern, room, shared);
setTimeout(() => console.log("later"), 1);

for (const x of "a b".split(/( )|b/)) console.log(x);
for (const x of "a b".split(/(?<name> )|b/)) console.log(x);
const held = /( )|b/;
for (const x of "a b".split(held)) console.log(x);
{ const x: ArrayBuffer = 1 as any; console.log(x); }

// (how large it may become is asked of what is given there)
class A { a = 1; }
let asked: any = new A();
new ArrayBuffer(1, { get maxByteLength(): number { asked = 1; return 2; } } as any);
{ const x: A = asked; console.log(x); }
