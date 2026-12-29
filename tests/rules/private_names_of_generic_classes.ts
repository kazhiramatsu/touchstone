export {};
// The type of an instance tells of them too, and each is the name of the class that declares it.
class Box<T> {
  #x: T; static #made = 0;
  constructor(x: T) { this.#x = x; Box.#made++; }
  #get(): T { return this.#x; }
  get #its(): T { return this.#x; }
  set #its(x: T) { this.#x = x; }
  get(): T { this.#its = this.#get(); return this.#its; }
  same(o: Box<T>): boolean { return this.#x === o.#x; }
  static of<U>(x: U): Box<U> { return new Box(x); }
  static get made(): number { return Box.#made; }
}
class Below<T> extends Box<T> { #x = 1; #n = 2; count(): number { return this.#x + this.#n; } }
class Maybe<T> { #x?: T; set(x: T): this { this.#x = x; return this; } get(): T | undefined { return this.#x; } }
const a = new Box<string>("a"), b: Below<string> = new Below("b"), c: Box<string> = b, d: Box<number> = Box.of(1), e: Maybe<string> = new Maybe<string>().set("e");
console.log(a.get().length, b.get().length, b.count(), c.same(a), d.get().toFixed(), Box.made, e.get());
const f = new (class<T> { #x: T; constructor(x: T) { this.#x = x; } get(): T { return this.#x; } })("f");
console.log(f.get().length);
