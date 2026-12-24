// open: 12:20, 12:34, 14:24, 17:58, 19:28, 19:80, 22:15, 25:7, 27:35, 27:57, 27:82, 30:28
// What a program stores or defines on a class's prototype under a name that is worked out may stand there under every name: every
// instance finds it where it reads one, by a method that the class has, by one that all objects have, and by an accessor's setter.
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } kept: any = new A(); }
class D extends C { override m(): any { return super.m(); } }
class Other { m(): any { return new A(); } n(): any { return new A(); } toString(): string { return "other"; } }
const gives = (): any => new B(), itself = function (this: any): any { asked = this; return this; };
let asked: any = new A();
for (const k of ["m", "none"]) (C.prototype as any)[k.slice(0)] = gives;
const c = new C(), m: A = c.m(), up: A = new D().m(), kept: A = c.kept; console.log(m, up, kept, "none" in c, new Other().m());
class Late { } (Late.prototype as any)["late".slice(0)] = itself;
const at = new Late(), late: A = (at as any).late(); console.log(late === at as any, (Late.prototype as any).late === itself);

// by a definition, of a value and no accessor; and where the library asks for it
for (const k of ["n", "toString"]) Object.defineProperty(Other.prototype, k.slice(0), { value(this: any): any { asked = this; return "defined"; } });
asked = new A();
const other = new Other(), n: A = other.n(); console.log(n, `${other}`); const text: A = asked; console.log(text === other as any, new Other().m());

// a setter that the class has under the name is asked; and names of numbers, and those that a constant holds
class Asked { set put(v: any) { set = v; } own(): Asked { return this; } }
let set: any = new A();
(Asked.prototype as any)["put".slice(0)] = new B();
const by: A = set, one = new Asked(); console.log(by, (one as any).put, one.own() === one);
class Listed { } for (let i = 0; i < 2; i++) (Listed.prototype as any)[i] = new B();
const listed: any = new Listed(), first: A = listed[0], second: A = listed["1"], none: A = listed.other; console.log(first, second, none);
for (const k in listed) console.log(k, listed[k]);
class Named { x(): any { return new A(); } y(): any { return new A(); } } for (const k of ["x", "z"]) (Named.prototype as any)[k] = gives;
const named = new Named(), x: A = named.x(), y: A = named.y(); console.log(x, y, (named as any).z());
