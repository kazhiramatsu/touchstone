// open: 5:11, 10:76, 12:78, 14:87, 24:7, 24:50, 26:27, 26:52, 26:59, 26:67, 26:121, 27:23, 27:60, 27:67, 29:7, 29:41
// The handler of a proxy is nobody's but the program's: whoever does something with the proxy, `this` is the handler and the first
// that a trap is given is the target. The rest may be whatever has gone out, and a store through the proxy may be any.
class A { a: any = 1; }
class B { b = 2; }
let count = 0;
class Handler {
  seen: B = new B();
  mine(target: A): void { const me: Handler = this, to: A = target; if (me instanceof Handler && to instanceof A) count++; }
  get(target: A, name: any, receiver: any): any { this.mine(target); const by: A = receiver; void by; return (target as any)[name]; }
  has(target: A, name: any): boolean { this.mine(target); return name in target; }
  set(target: A, _name: any, value: any): boolean { this.mine(target); const x: A = value; target.a = x; return true; }
  deleteProperty(target: A, _name: any): boolean { this.mine(target); return true; }
  defineProperty(target: A, _name: any, how: any): boolean { this.mine(target); const x: A = how.value; void x; return true; }
  getOwnPropertyDescriptor(target: A, name: any): any { this.mine(target); return Object.getOwnPropertyDescriptor(target, name); }
  ownKeys(target: A): any { this.mine(target); return Object.keys(target); }
  getPrototypeOf(target: A): any { this.mine(target); return B.prototype; }
  isExtensible(target: A): boolean { this.mine(target); return true; }
  preventExtensions(target: A): boolean { this.mine(target); Object.preventExtensions(target); return true; }
}
const target = new A(), handler = new Handler(), p: any = new Proxy(target, handler);
p.a = new B(); console.log(p.a instanceof B, "a" in p, delete p.zz, Object.keys(p).join(), p instanceof B);
Object.defineProperty(p, "k", { value: new B(), configurable: true }); console.log(Object.isExtensible(p), Object.isFrozen(p));
const kept: A = target.a, own: B = handler.seen, not: A = p; console.log(kept, own, not === p, count);
const f: any = new Proxy(function (this: any, x: any): any { return x; }, {
  apply(to: any, me: any, all: any[]): any { const x: A = all[0], self: A = me; void self; return Reflect.apply(to, me, [x]); },
  construct(_to: any, all: any[], by: any): object { const x: A = all[0]; void by; return { x }; },
});
const x1: A = f.call(new B(), new B()), x2: A = new f(new B()).x; console.log(x1, x2);
Object.preventExtensions(p); console.log(Object.isExtensible(target));
