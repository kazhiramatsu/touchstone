// no rule: 4:1, 7:1, 8:1, 9:1, 10:1, 11:1, 11:26, 12:1, 13:1, 14:1, 15:1, 16:1, 17:1, 18:15, 19:8, 20:8, 21:36, 22:1, 23:11, 24:11, 25:1, 26:29, 27:69, 28:38, 28:55, 29:1
// What has more than the program's own properties is no prototype here, and gets no other one: an array, a function, a class,
// one of the library's things. A promise with another prototype has no species that anybody would know.
class A { a: string = "a"; }
class B extends A { b: string = "b"; }
const a: any = new A(), list: any[] = [a], f: any = (): any => a, o: any = { }, found: any = "x".match(/x/);
Object.setPrototypeOf(o, list);
Object.setPrototypeOf(o, f);
Object.setPrototypeOf(o, B);
Object.setPrototypeOf(o, found);
Object.setPrototypeOf(o, Object.prototype);
Object.setPrototypeOf(a, list);
Object.setPrototypeOf(A.prototype, f);
Object.setPrototypeOf(list, a);
Object.setPrototypeOf(f, a);
Object.setPrototypeOf(B, a);
Object.setPrototypeOf(B, null);
Object.create(Array.prototype);
void { ["__proto__"]: a };
void { __proto__() { } };
{ const __proto__: any = a; void { __proto__ }; }
list.__proto__ = a;
class P { __proto__: any = a; } new P();
class Q { static __proto__: any = a; }
Reflect.set(o, "__proto__", a);
{ const name = "__proto__"; o[name] = a; }
{ const p: any = Promise.resolve(a); Object.setPrototypeOf(p, { }); await p; }
{ const p: any = Promise.resolve(a); p.__proto__ = o; p.then(f); }
Reflect.construct(f.bind(null), []);
