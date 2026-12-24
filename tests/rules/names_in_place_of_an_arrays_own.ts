// open: 4:11, 10:54, 11:6, 12:6, 13:6, 14:6, 15:44, 17:6, 20:6, 25:6, 26:6, 28:6, 33:6, 36:52, 38:67, 41:6, 42:6, 43:53, 45:53, 47:60
// What an array is given in place of a method is found there, and called by whoever calls the method or makes a text of the array.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A(), clean: any = [new A()];

// it is what is read there, and what is called; and none of the elements
const calls: any = [new A()];
calls.map = function (this: any, x: any): any { used(this[0]); return x; };
used(calls.map(right));
used(calls.map(there));
used(calls["map"](there));
used(calls.at(0));
const { map } = calls, m = calls.map; used(m.call(clean, there));
for (const x of calls) used(x);
used(clean.map((x: any) => x)[0]);

const spread: any = []; spread.map = (x: any) => x;
used(spread.map(...[there]));

// where it is no function that is only something there
const kept: any = [new A()];
kept.slice = there;
used(kept.slice);
used(kept[0]);
kept.at = undefined;
used(kept.at?.(0));

// the library's method gives what it gave besides
const both: any = [];
both.concat = () => there;
used(both.concat(right));

// a text is made by its `toString` or `join`, or its `valueOf` is asked
const text: any = []; text.toString = () => { used(there); return ""; };
`${text}`;
const joined: any = []; joined.join = function (this: any) { used(this.held); return ""; }; joined.held = there;
[joined] + "";
const given: any = []; given.join = () => there;
used(given.toString());
used(Array.prototype.toString.call(given) as any);
const value: any = []; value.valueOf = () => { used(there); return 1; };
value * 2;
const bytes: any = []; bytes.valueOf = () => { used(there); return ""; };
Buffer.from(bytes);
const local: any = []; local.toLocaleString = () => { used(there); return ""; };
[[local]].toLocaleString();
console.log(calls.length);
