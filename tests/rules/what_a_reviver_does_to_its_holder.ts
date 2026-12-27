// open: 5:11, 7:123, 8:129, 9:171
// The function that `JSON.parse` is given has as its `this` what holds the value, and may change it: each value is read when its
// turn comes. What has been taken away meanwhile is undefined, and an object that was put there is gone through like the rest.
class A { a = 1; }
class B { b = 1; }
const seen: unknown[] = [];
JSON.parse("[1,2]", function (this: any, k: string, v: any): any { if (k === "0") this.length = 1; if (k === "1") { const x: string | number | boolean | object | null = v; seen.push(x); } return v; });
JSON.parse('{"p":1,"q":2}', function (this: any, k: string, v: any): any { if (k === "p") delete this.q; if (k === "q") { const x: string | number | boolean | object | null = v; seen.push(x); } return v; });
JSON.parse("[1,2]", function (this: any, k: string, v: any): any { if (k === "0") this[1] = new B(); if (k === "1" && typeof v === "object" && !Array.isArray(v)) { const x: { a: number } = v; seen.push(x); } return v; });
JSON.parse('{"p":1,"q":2}', function (this: any, k: string, v: any): any { if (k === "p") this.q = { r: new B() }; if (k === "r" && v instanceof B) { const x: B = v; seen.push(x); const y: A | B = v; seen.push(y); } return v; });
console.log(seen.length);
export {};
