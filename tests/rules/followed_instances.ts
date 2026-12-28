// open: 3:13, 3:20, 3:48, 12:7, 12:101, 12:115, 13:7, 15:7, 15:110, 17:7, 17:67, 19:7, 19:55, 19:152, 19:161, 21:30, 21:93, 21:109, 33:50, 33:107, 35:92, 40:7, 40:58, 40:72
// A proxy of an instance is an instance of the class, as `instanceof` says, where what one reads of it is what the class says.
class Box { a = 1; get next(): number { return this.a + 1; } add(n: number): number { return this.a += n; } }
class Named extends Box { name = "n"; }
const plain: Box = new Proxy(new Box(), {}), one: number = plain.a, two: number = plain.next, three: number = plain.add(1); console.log(one, two, three);
const seen: string[] = [], told: Box = new Proxy(new Named(), { get(o, k, r) { seen.push(String(k)); return Reflect.get(o, k, r); } });
const four: number = told.next, five: number = told.add(2); console.log(four, five, seen.length, told instanceof Box, told instanceof Named);
class Shown extends Box { get shown(): string { const n: number = this.a; return `#${n}`; } }
const text: string = new Proxy(new Shown(), { get(o, k, r) { return Reflect.get(o, k, r); } }).shown; console.log(text);
const many: Box[] = [plain, new Box()]; let sum = 0; for (const b of many) sum += b.next; console.log(sum);
// (it gives something else, for one of the names)
const lies: Box = new Proxy(new Box(), { get: (o: any, k: any): any => (k === "a" ? "s" : o[k]) }), six: number = lies.a; console.log(six);
const never: Box = new Proxy(new Box(), { get: (): any => undefined }); console.log(never);
// (it says itself what it inherits from, which `instanceof` believes)
const unlike: Box = new Proxy(new Box(), { getPrototypeOf: () => null }); console.log(unlike instanceof Box, unlike.a);
// (it is one of the class above alone, of another class, or of none)
const above: Named = new Proxy(new Box(), {}) as any; console.log(above.name);
class Other { a = 1; next = 2; add(n: number): number { return n; } }
const other: Box = new Proxy(new Other(), {}) as any, alike: Box = new Proxy({ a: 1, next: 2, add: (n: number): number => n }, {}) as any; console.log(other.a, alike.a);
// (what stands behind it has lost a field)
const less: Box = new Box(), lost: Box = new Proxy(less, {}); delete (less as any).a; const seven: number = lost.a; console.log(seven);
// A private name is the instance's alone: a method called for the proxy throws there, and gives nothing.
class Vault {
  #v = 1; private kept = 2;
  get value(): number { return this.#v; }
  sum(): number { return this.kept; }
  static is(o: object): boolean { return #v in o; }
}
const vault: Vault = new Proxy(new Vault(), {}); console.log(vault.sum(), Vault.is(vault));
try { const eight: number = vault.value; console.log(eight); } catch { console.log("no"); }
// (something from outside the program is none, though nothing speaks against it)
class Loose { any: any = 1; }
const loose: Loose = new Proxy(new Loose(), {}), theirs: Loose = JSON.parse("{}"); console.log(loose.any, theirs.any);
// (a getter that always throws gives nothing else. Of one that has not run nothing is known)
const throws = { get x(): number { throw "x"; } }, asked: { readonly x: number } = throws, other2: { readonly x: number } = { get x(): number { throw "y"; } };
try { console.log(asked.x); } catch (e) { console.log(e); } void other2;
// a class with a type of its own
class Of<T> { of: T; constructor(of: T) { this.of = of; } get(): T { return this.of; } }
const some: Of<string> = new Proxy(new Of("s"), {}), nine: string = some.get(); console.log(nine);
const wrong: Of<string> = new Proxy(new Of<any>(1), {}), ten: string = wrong.of; console.log(ten);
// a class that is made as often as somebody asks for it
const within = (n: number): number => { class In { n = n; } const p: In = new Proxy(new In(), {}); return p.n; }; console.log(within(1), within(2));
export {};
