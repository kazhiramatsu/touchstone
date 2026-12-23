// no rule: 5:47
// A promise that inherits from something else than `Promise.prototype` has no `constructor` that anybody would know, and `await` asks for it.
class A { a = 1; }
const p: any = Promise.resolve(new A());
Object.setPrototypeOf(p, { }); const x: any = await p;
console.log(x);
