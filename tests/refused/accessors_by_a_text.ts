// no rule: 9:1
// Nobody says `get` here, so no accessor is expected under a name that is worked out. The descriptor has one all the same: that
// name is worked out as well.
class A { a = 1; }
class B { b = 2; }
const get = ["g", "et"].join(""), key = ["x", "y"].join("");
const o: any = {}, d: any = { configurable: true, enumerable: true };
d[get] = () => new B();
Object.defineProperty(o, key, d);
const x: A = o.xy;
console.log(x);
