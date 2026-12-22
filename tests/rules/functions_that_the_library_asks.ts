// open: 10:38, 13:66, 15:9, 16:9, 19:9, 20:32, 21:9, 24:9, 25:9, 29:34
// The library asks a function for what it asks any object: for its text, for what it is as JSON, for a `then`, for what it gives
// one by one, for a length and what stands under numbers.
class A { a = 1; }
class B { b = 2; }
let last: any = new B();
const say = (k: string, back: any): any => () => { last = k.length > 0 ? new A() : last; return back; };
const f: any = (): number => 1;
f.toString = say("text", "f");
{ console.log(`${f}`, "" + f); const x: B = last; console.log(x); }
last = new B();
f.toJSON = say("json", 5);
{ console.log(JSON.stringify({ f }), JSON.stringify([f])); const x: B = last; console.log(x); }
f.then = (yes: any): void => { yes(new A()); };
{ const x: B = await f; console.log(x); }
{ const x: B = await Promise.resolve(f); console.log(x); }
const list: any = function (): void { };
list[Symbol.iterator] = function* (): any { yield new A(); };
{ const x: B = [...list][0]; console.log(x); }
{ const [x]: any = list; const y: B = x; console.log(y); }
{ const x: B = Array.from(list)[0] as any; console.log(x); }
const like: any = function (_a: any, _b: any): void { };
like[0] = new A();
{ const x: B = Array.from(like)[0] as any; console.log(x, Array.from(like).length); }
{ const x: B = Array.prototype.slice.call(like)[0]; console.log(x); }
Object.defineProperty(like, "name", { value: { toString: say("name", "called") } });
like.prototype.constructor = like;
last = new B();
{ console.log(new like()); const x: B = last; console.log(x); }
