// open: 4:11, 5:7, 6:7, 7:7, 10:55, 11:31, 12:27, 13:23, 13:74, 21:7, 21:21, 23:38
// Wrapping keeps an object. Even a Boolean object for false is an object, and the argument is only tested.
class A { a = 1; }
class B { b = 2; }
const text: A = new String(new class { toString() { return "abc"; } }()) as any;
const number: A = new Number(new class { valueOf() { return 2; } }()) as any;
const flag: A = new Boolean(new class { valueOf() { throw new B(); } }()) as any;
console.log(typeof text, typeof number, typeof flag, (text as any)[1], (number as any).valueOf(), (flag as any).valueOf());
console.log(new String("x") instanceof String, new Number() instanceof Number, new Boolean() instanceof Boolean);
console.log(BigInt.name, BigInt.length, BigInt.asIntN(new class { valueOf() { return 8; } }() as any, 255n));
console.log(BigInt.asUintN(8, new class { valueOf() { return -1n; } }() as any));
console.log(Math.f16round(new class { valueOf() { return 1; } }() as any));
const re = new RegExp(new class { toString() { return "a"; } }() as any, new class { toString() { return "i"; } }() as any);
console.log(re.test("A"), RegExp(re) === re, RegExp.escape("a.b"), re instanceof RegExp, [] instanceof Array);
// RegExp can give back what looks like a pattern. With new, it asks for source and flags.
const match = (Symbol("k") as any).constructor.match;
class Pattern extends B {
  get source() { return new class { toString() { return "b"; } }(); }
  get flags() { return new class { toString() { return "g"; } }(); }
}
const p: A = RegExp({ [match]: true, constructor: RegExp, b: new B() } as any) as any;
const pattern: any = new Pattern(); pattern[match] = true;
console.log((p as any).b, new RegExp(pattern).test("b"));
// in part: 13:7, 14:13, 23:27
