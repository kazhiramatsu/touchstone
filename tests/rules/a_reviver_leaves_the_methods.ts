// open: 8:7
// What `JSON.parse` goes through is what is listed: a class's prototype keeps its methods whatever the function makes of them, and
// loses what the program has given it beside them.
class P { m(): number { return 1; } n(): any { return "p"; } } class B extends P { b = 2; n(): number { return 3; } }
(B.prototype as any).x = 5; (B.prototype as any).n = (): number => 7;
const seen: string[] = [];
JSON.parse('{"a":1,"c":2}', function (this: any, k: string, v: any): any { seen.push(k); if (k === "a") { this.c = B.prototype; return v; } if (this === B.prototype) return undefined; return v; });
const x: number = (new B() as any).x, y: number = new B().m() + new B().n(); console.log(seen, x, y);
