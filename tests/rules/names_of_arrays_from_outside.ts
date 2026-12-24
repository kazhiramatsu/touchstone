// open: 4:11, 10:6, 11:6, 12:6, 13:6, 14:6, 15:6, 18:6, 23:6, 24:6
// Code from outside gives an array that it gets hold of, or an array of numbers, what it likes under a name.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const puts: any = new Function("xs", "b", "xs.wrong = b;");
const there: any = new B();
const xs: any = [], ns: any = new Uint8Array(2), kept: any = [], bytes: any = Buffer.alloc(1);
puts(xs, there); puts(ns, there); puts(bytes, there);
used(xs.wrong);
used(ns.wrong);
used(bytes.wrong);
used(ns[["wro", "ng"].join("")]);
used(xs[["wro", "ng"].join("")]);
used(kept.wrong);
// (what these have from the library is that)
const buffer: any = ns.buffer;
used(buffer.wrong);

// (as a proxy does without a trap for it)
const behind: any = [], through: any = new Proxy(behind, {});
through.late = there;
used(behind.late);
used(through.late);
console.log(xs.length, ns.length, ns[0] + 1);
