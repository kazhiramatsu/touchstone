// no rule: 4:17, 5:13, 5:23, 6:16, 7:14, 8:14, 9:14, 10:16, 11:24, 11:46, 12:31, 12:44, 13:55, 13:65, 13:87, 14:53, 15:39, 16:84, 17:23, 18:28, 19:55, 21:195
// Members that read as something else than they say, in JavaScript or in some of what makes JavaScript of them.
const k = 1, name = "b"; let n = 0;
enum Reversed { "1" = 5, a = 1 }          // `Reversed[1] = "a"` stores over "1"
enum Text { b = name, a = name }          // without types nobody knows that these are strings: `Text["b"] = "a"`
enum Endless { a = 1 / 0 }                // written out as `Infinity`, which a program may declare
enum Proto { __proto__ = 1 }
enum Power { a = 10 ** -5 }               // the last digit depends on who computes it
enum Early { a = b, b = 1 }               // b is not there yet: undefined, where TypeScript reads a 0
enum Earlier { a = Earlier.b, b = 1 }
enum Borrowed { a = 1, b = Early.b, c = n++, d = c }      // of another whose members are not known; and what runs again for Node
enum Joined { a = "a".length, b = "b" + a, c = `c${a}` }  // with a member under the text, or without
function given(this: any, x: any): any { enum Inner { a = this, b = arguments.length, c = (() => this)(), d = (function (this: any) { return this; })() } return x && Inner; }
async function waits(): Promise<any> { enum Inner { a = await 1 } return Inner; }
function* gives(): any { enum Inner { a = yield 1 } return Inner; }
class Up { m(): any { return 1; } } class Low extends Up { m(): any { enum Inner { a = super.m() } return Inner; } }
enum Taken { a = 1 } (Taken as any) = { a: 2 };
enum Inside { a = 1, b = ((a as any) = 2) }
enum Lent { a = 1 } (Lent as any).a = 2; enum Lends { a = Lent.a }      // TypeScript writes a 1
function say(v: unknown): void { void v; }
say(Reversed["1"]); say(Text.b); say(Endless.a); say(Proto.__proto__); say(Early.a); say(Borrowed.b); say(Joined.b); say(given(1, 2)); say(waits()); say(gives().next()); say(new Low().m()); say(Taken.a); say(Inside.b); say(Lends.a); say(k);
