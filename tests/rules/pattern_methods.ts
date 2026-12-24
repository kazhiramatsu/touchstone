// open: 6:7, 6:19, 6:28, 7:7, 7:18, 7:39, 9:7, 10:1, 13:7, 17:7, 18:7, 19:7, 19:31, 20:28, 21:30
// The library converts the text. A method under a symbol can return the program's own value.
class A { a = 1; }
class B { b = 2; }
const re = new RegExp("b", "g");
const tested: A = /b/.test(new class { toString() { return "abc"; } }() as any) as any;
const found: A = new RegExp("b").exec(new class { toString() { return "abc"; } }() as any)![0] as any;
re.lastIndex = 1;
const result = re.exec("abc")!;
result["length"] = 2;
const own: any = {};
own.lastIndex = new B();
const kept: A = own.lastIndex;
const s = (Symbol("key") as any).constructor;
const x: any = { [s.match]: () => new B(), [s.search]: () => new B(), [s.matchAll]: () => new B(),
  get flags() { return new class { toString() { return "g"; } }(); } };
const match: A = "abc".match(x) as any;
const search: A = "abc".search(x) as any;
const all: A = "abc".matchAll(x) as any;
console.log(tested, found, result.length, re.lastIndex, kept, match, search, all);
console.log("abc".replaceAll({ [s.match]: true, get flags() { return new class { toString() { return "g"; } }(); } } as any, "d"));
// in part: 5:7, 7:18, 8:1, 9:16, 20:43
