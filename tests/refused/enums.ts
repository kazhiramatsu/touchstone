// no rule: 6:1, 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 15:1, 18:43, 20:5, 21:5, 22:5, 23:5, 24:5, 25:5, 26:5, 26:13, 27:5, 28:5, 29:5, 29:19
// Members that read as something else than they say, in JavaScript or in some of what makes JavaScript of them.
const k = 1, name = "b";
enum Parts { a }
enum Parts { b = 2 }                      // b is not there before this has run
enum Reversed { "1" = 5, a = 1 }          // `Reversed[1] = "a"` stores over "1"
enum Outside { a = k }                    // a name from outside
enum Text { b = name, a = name }          // without types nobody knows that these are strings: `Text["b"] = "a"`
enum Endless { a = 1 / 0 }                // written out as `Infinity`, which a program may declare
enum Proto { __proto__ = 1 }
enum Power { a = 10 ** -5 }               // the last digit depends on who computes it
enum Early { a = b, b = 1 }               // b is not there yet: undefined, where TypeScript reads a 0
enum Earlier { a = Earlier.b, b = 1 }
enum Sorted { a = 5 }
enum Borrowed { a = 1, b = Sorted.a }     // a name from outside, though this one has an `a` too
enum Indexed { a, b }
declare enum Declared { a = 1 }
enum Written { a = 1 } const other: any = Written;
function say(v: unknown): void { void v; void other; }
say(Parts.b);
say(Reversed["1"]);
say(Outside.a);
say(Text.b);
say(Endless.a);
say(Proto.__proto__);
say(Indexed[Indexed.a]);                  // the name of the member, "a"
say(Declared.a);
say(Written.a);                           // another name for the enum can write to it
say(Early.a); say(Borrowed.b);
