// no rule: 3:1
// What a trap gives is followed by what is written in the program, and a decorator puts something else there.
class A { @((_v: any, _c: any): any => undefined) m(): number { return 1; } }
const p: any = new Proxy(new A(), { get: () => 1 }); console.log(p.m);
export {};
