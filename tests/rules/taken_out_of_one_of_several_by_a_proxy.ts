// open: 7:1, 7:12, 7:30
// A proxy gives what it will each time, and what a pattern has taken out of it says nothing of its other parts.
class A { a = 1; }
const a = new A();
type Of = { k: "a"; v: any } | { k: "b"; v: any };
const by = new Proxy({ k: "a", v: a } as Of, { get: (t: any, p: any): any => (p === "v" ? 1 : t[p]) });
function f(o: Of): A { const { k, v } = o; return k === "a" ? v : a; }
console.log(f(by), f({ k: "b", v: 2 }) === a);
export {};
