// open: 6:7, 8:7, 9:7, 10:7, 11:7, 12:7, 13:7, 14:7, 15:7, 16:7, 17:7, 18:7, 25:41
// The text comes from the receiver, the radix and positions from the arguments.
class A { a = 0; }
class Word { toString() { return "abc"; } }
class Index { valueOf() { return 1; } }
const part: A = String.prototype.substr.call(new Word(), new Index() as any, new Index() as any) as any;
const upper = String.prototype.toUpperCase;
const capital: A = upper.apply(new class { toString() { return "a"; } }(), []) as any;
const trimmed: A = String.prototype.trim.bind(new class { toString() { return " b "; } }())() as any;
const fixed: A = Reflect.apply(Number.prototype.toFixed, 3, [new class { valueOf() { return 2; } }()]) as any;
const unboxed: A = Number.prototype.valueOf.call(new Number(123)) as any;
const text: A = String.prototype.toString.call("a") as any;
const truth: A = Boolean.prototype.valueOf.call(false) as any;
const big: A = BigInt.prototype.toString.call(3n, { valueOf() { return 2; } } as any) as any;
const sym: A = Symbol.prototype.valueOf.call(Symbol("s")) as any;
const value: A = String.prototype.valueOf.call(new String("x")) as any;
const digit: A = Number.prototype.toString.call(3, 2) as any;
const char: A = String.prototype[Symbol.iterator].call("xyz").next().value as any;
console.log(part, capital, trimmed, fixed, unboxed, text, truth, big, sym, value, digit, char);
const words = String.prototype.slice;
console.log(words.call(new Word(), 0, new Index() as any), words.name, String.prototype.slice.length);
console.log(String.prototype.replace.call(new Word(), "b", () => "d"));
console.log(String.prototype.isWellFormed.call(new Word()), Boolean.prototype.toString.call(true));
console.log(Symbol.prototype.toString.call(Symbol("s")), BigInt.prototype.valueOf.call(4n));
console.log(String.prototype.slice.call({ toString() { return "abcd"; } }, 1));
// in part: 18:17
