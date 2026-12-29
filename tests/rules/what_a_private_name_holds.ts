// open: 5:7, 5:33, 6:1, 7:20, 7:20, 7:36, 7:36
export {};
class Box<T> { #x: T; constructor(x: T) { this.#x = x; } get(): T { return this.#x; } spoil(): void { this.#x = 5 as any; } }
class Late<T> { #x!: T; get(): T { return this.#x; } }
const a = new Box<string>("a"), b = new Late<string>();
a.spoil();
console.log(typeof a.get(), typeof b.get());
