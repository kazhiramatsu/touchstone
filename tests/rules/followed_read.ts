// open: 15:23, 18:12, 18:43, 22:101
// A proxy that nobody else gets hold of gives what its trap gives, which is told of the target, the name and the proxy itself; without a trap it
// gives what the target has. A getter runs for whoever is read.
class A { a = 1; }
class B { b = "b"; }
const used = (...xs: any[]): number => xs.length;
const target: any = { x: new B(), get own(): any { return this; } };
const handler: any = { get(t: any, k: any, r: any): any { used(this === handler, t === target, r === asked, k); return new A(); } };
const asked: any = new Proxy(target, handler);
const a: A = asked.x, b: A = asked["x" + ""], c: B = target.x;
used(a, b, c, asked[Symbol.iterator], asked[7]);

// (without a trap)
const plain: any = new Proxy(target, {});
const d: B = plain.x, e: B = plain["x" + ""];
used(d, e, plain.own === plain, plain["ow" + "n"] === plain, plain.none, target.own === target);
// (what the target inherits, for the proxy too)
class Up { get me(): any { return this; } say(): any { return this; } }
class Below extends Up { }
const below: any = new Proxy(new Below(), {});
used(below.me === below, below.say() === below);
const bare: any = new Proxy(Object.create({ far: new A(), get near(): any { return this; } }), {}), far: A = bare.far;
used(far, bare.near === bare);
const handed: any = new Proxy({} as any, { get: (): any => JSON.parse("[1]") });
used(handed["x" + ""], handed.y);
// (a trap is told of a name as a text, or as the symbol that it is)
const names: any = new Proxy({} as any, { get(_t: any, k: any): any { return [k]; } }), some: any = [Symbol("s"), 7];
used(names[some[0]], names[some[1]], names[some[2]]);

// a method is called for the proxy, whoever gave it
const methods: any = new Proxy({ mine(this: any): any { return this; } } as any, { get(t: any, k: any): any { return k === "mine" ? t.mine : (x: any): any => [k, x]; } });
used(methods.mine() === methods, methods.other(new A())[0], methods.other(new B())[1], methods["an" + "y"](1)[1]);

// what the handler inherits is asked too, and a handler that is changed is asked as it is then
class Handler { gives: any = new A(); get(_t: any, _k: any): any { return this.gives; } }
const inherited: any = new Proxy({}, new Handler()), f: A = inherited.x;
const later: any = {}, changed: any = new Proxy({ x: new B() } as any, later), g: any = changed.x;
later.get = (): any => new A();
const h: any = changed.x;
used(f, g, h);
const given: any = { get get(): any { return function (this: any): any { return this === given ? "asked for it" : 0; }; } };
used(new Proxy({} as any, given).x);
// (what is there and is undefined, or null, is no trap)
const no: any = new Proxy({ x: new B() } as any, { get: undefined, set: null, has: undefined } as any), i: B = no.x;
no.x = new B();
used(i, "x" in no, no.x);

// what reads and stores at once
const counted: any = new Proxy({ n: 1, s: "s" } as any, { get(t: any, k: any): any { return t[k]; } });
counted.n += 1; counted.n++; counted.n |= 8; counted.s ??= 3; counted.t ??= new A(); counted.n &&= "z"; counted.u ||= counted;
const { n, s = 4, t: { a: one }, v = new B() } = counted;
used(n, s, one, v, counted.u === counted);
const bits: any = new Proxy({ n: "5" } as any, {});
bits.n |= 8;
used(bits.n);

// an optional read and a private name
const maybe: any = [undefined, counted][one % 2];
used(maybe?.n, maybe?.["n"], maybe?.none?.x);
class P { #x = 1; static has(o: any): boolean { return #x in o; } }
used(P.has(new Proxy(new P(), {})), P.has(new P()));
used(typeof plain, !plain, plain == plain, plain === target);
