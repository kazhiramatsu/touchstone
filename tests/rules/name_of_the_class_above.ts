// open: 9:48, 10:55, 12:60
// Node shows a class with the name of the one above it, and an object whose own class has no name with the first name that
// it finds above: it asks each class itself, which is then `this` in an accessor.
const o: any = {}; let out = "";
class Base { b: string = "b"; static get name(): string { o.x = new this(); return "n"; } }
class Low extends Base { d: string = "d"; static s: number = 1; } class Lower extends Low { e: string = "e"; static s: number = 2; }
const None: any = (() => class extends Base { d: string = "d"; })();
const see = (x: any): void => { out += x instanceof Low ? "l" : x instanceof Base ? "b" : "."; };
o.x = new Low(); console.log("", Low); { const x: Low = o.x; see(x); }
o.x = new Low(); console.log("", new None()); { const x: Low = o.x; see(x); }
class Said { b: string = "b"; toString(): string { return "t"; } static get name(): string { o.y = new this(); return "n"; } } class Below extends Said { d: string = "d"; }
o.y = new Below(); console.log("%s", new Below()); { const y: Below = o.y; out += y instanceof Below ? "l" : "b"; }
console.log("", out, Lower.s);
