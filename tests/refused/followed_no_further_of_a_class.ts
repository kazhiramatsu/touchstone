// no rule: 4:17
// A class that extends a proxy asks its trap for all that the class has not itself, and `new` for what it makes: nobody follows that.
const held: any = { p: new Proxy(class { static n = 1; } as any, { get: (t: any, k: any) => (k === "n" ? "trap" : t[k]) }) };
class B extends held.p { }
console.log((B as any).n);
