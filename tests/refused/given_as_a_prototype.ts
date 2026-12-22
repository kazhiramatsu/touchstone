// no rule: 8:1, 9:1, 10:1, 11:1, 12:1, 12:26, 13:1, 14:1, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 20:15, 21:1, 22:1, 23:8, 24:8, 25:8, 26:36, 27:1, 28:11, 29:11, 30:1, 31:29, 32:69, 33:38, 33:55, 34:1, 35:1, 36:1
// What has more than the program's own properties is no prototype here, and gets no other one: an array, a function, a class,
// one of the library's things. A promise with another prototype has no species that anybody would know, and what is made by
// `Reflect.construct` for another class than the one whose constructor runs is an instance of neither.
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
Object.setPrototypeOf(found, a);
Object.create(Array.prototype);
Object.create(list);
Object.create(o, { g: { get(): any { return a; } } });
void { __proto__: f };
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
Reflect.construct(A, [], B);
Reflect.construct(A, ...([[]] as [any]));
Reflect.construct(f.bind(null), []);
