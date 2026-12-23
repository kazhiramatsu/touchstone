// no rule: 7:1, 8:1, 9:1, 10:1, 11:1
// Who copies all that an object has onto an array gives it what stands under the language's symbols as well, and so does who stores
// on a proxy that has no trap for that.
class B { b = 1; }
const one: any = [], two: any = [], three: any = [], four: any = [], five: any = [], there: any = new B();
const from: any = { *[Symbol.iterator]() { yield there; } };
Object.assign(one, from);
Object.defineProperties(two, { [Symbol.iterator]: { value: from[Symbol.iterator] } });
(new Proxy(three, {}) as any)[Symbol.iterator] = from[Symbol.iterator];
(new Proxy(four, {}) as any).constructor = there;
Object.setPrototypeOf(new Proxy(five, {}), { map: () => there });
for (const x of [...one, ...two, ...three, four.constructor, five.map()]) console.log(x);
