// no rule: 7:1, 8:1, 9:1, 11:1
// An array's accessor has been called for the array: where something else asks for it, it gets another `this`.
class A { a = 1; }
class B { b = 1; }
const xs: any = [1], heir: any = {}, there: any = new B();
Object.defineProperty(xs, 0, { get(this: any) { return this as A; }, set(this: any, v: any) { void (this as A); } });
Reflect.get(xs, 0, there);
Reflect.set(xs, 0, 1, there);
Object.setPrototypeOf(heir, xs);
function F(this: any) { }
F.prototype = xs;
void heir[0];
