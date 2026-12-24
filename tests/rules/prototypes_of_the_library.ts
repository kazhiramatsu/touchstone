// open: 7:28, 11:29, 11:81, 13:13, 13:35, 13:61, 13:93, 13:140, 14:7, 14:9, 14:15, 14:62, 15:55, 15:103, 19:100, 20:7, 20:57, 20:57, 22:45, 22:46, 26:1, 27:7, 27:58, 27:76, 27:87, 27:87, 28:1, 29:7, 29:20, 29:20, 32:31, 33:1, 36:79, 42:46, 45:7
// The prototypes of the library's classes are values as any class's is, and so are those of the program's classes below them:
// what stands there is read, a method is taken from one and called for another, and an object inherits from one. What the
// program puts on the prototype of a class of its own the library finds there.
class A { a = 1; }
class B { b = 2; }
class Gone extends Error { code = 410; self(): Gone { return this; } }
class Own<K, V> extends Map<K, V> { first(): V | undefined { return [...this.values()][0]; } }

// what stands there, and which is above which
const gone = new Gone("g"), top: Error = Object.getPrototypeOf(Gone.prototype), its: Gone = Object.getPrototypeOf(gone);
console.log(top === Error.prototype, its === Gone.prototype, Object.getPrototypeOf(new Map()) === Map.prototype, Object.getPrototypeOf(Own.prototype) === Map.prototype);
console.log(Error.prototype.name, TypeError.prototype.name, Error.prototype.message === "", Gone.prototype.name, "name" in Gone.prototype, Error.prototype.hasOwnProperty("name"));
const { name, message } = RangeError.prototype, Range: any = RangeError.prototype.constructor; console.log(name, message, new Range("r") instanceof RangeError);
for (const C of [Error, TypeError, Gone]) console.log(C.prototype.name, C.prototype instanceof Error, C.prototype.toString());
console.log(Object.getOwnPropertyDescriptor(TypeError.prototype, "name")!.value, Object.getOwnPropertyNames(Error.prototype).length, Object.keys(Error.prototype).length, JSON.stringify(Error.prototype));

// a method and an accessor of one of them, called for another
const m = new Map<string, A>([["a", new A()], ["b", new B() as any]]), proto: any = Map.prototype, size = Object.getOwnPropertyDescriptor(Map.prototype, "size")!.get!;
const got: A = proto.get.call(m, "b"); console.log(got, size.call(m), Map.prototype.has.call(m, "a"));
try { proto.get(1); } catch (e) { console.log(Object.getPrototypeOf(e) === TypeError.prototype); }
try { proto.size; } catch (e) { console.log((e as Error).constructor === TypeError); }

// what the program puts on the prototype of a class of its own
const seen: any[] = [];
Own.prototype.set = function (this: Map<any, any>, k: any, v: any): any { seen.push(v); return Map.prototype.set.call(this, k, v); };
const own = new Own<string, A>([["a", new B() as any]]), put: A = seen[0], first: A = own.first()!; console.log(put, first);
Own.prototype.get = (): any => new B();
const instead: A = own.get("a")!; console.log(instead);
let asked: any = new A();
(Gone.prototype as any).toString = function (this: any): string { asked = this; return "text"; };
console.log(`${gone}`); const said: A = asked; console.log(said === gone as any);
Gone.prototype.name = "Gone"; const later: Gone = new Gone(); console.log(later.name, later.self() === later);

// objects that inherit from one
const o: any = Object.create(Error.prototype, { extra: { value: new B() } }), extra: A = o.extra; console.log(String(o), o.message === "", o instanceof Error, extra);
class Like { like = new A(); } Object.setPrototypeOf(Like.prototype, Set.prototype);
const like: Like = new Like(); console.log(typeof (like as any).add, like instanceof Set, like.like.a);
try { (like as any).add(1); } catch (e) { console.log(e instanceof TypeError); }
let dated: any = new A();
const date: any = { __proto__: Date.prototype, valueOf(): number { return 1; }, toISOString(): string { dated = this; return "iso"; } };
console.log(JSON.stringify({ date })); const iso: A = dated; console.log(iso === date);
let shown: any = new A();
console.log({ __proto__: Error.prototype, stack: "", name: { toString(): string { shown = new B(); return "Shown"; } } });
const text: A = shown; console.log(text);
// in part: 12:21, 12:99, 12:155, 13:13, 13:35, 13:61, 13:140, 14:27, 14:62, 15:12, 15:17, 15:55, 15:73, 15:103, 16:13, 16:45, 16:109, 16:146, 16:186, 19:85, 19:107, 19:139, 21:76, 36:30, 37:70, 41:32, 44:26
