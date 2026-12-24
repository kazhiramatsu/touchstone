// open: 7:3, 9:23, 16:25, 16:51, 23:36, 23:79, 32:3, 35:24, 35:42, 35:42
// What `super` names where the class above is one of the library's: its own methods, and what an error has beside them.
class A { a: string = "a"; }
class B { b: string = "b"; }

class Stamp extends Date {
  day: string = "d";
  override valueOf(): number { return super.valueOf() + 1; }
  look(): any { const x: Stamp = super.valueOf() as any; return x; }
  text(): string { return super.toISOString(); }
}
const stamp = new Stamp(5), got: any = stamp.look();
console.log(stamp.valueOf(), typeof got, got.day, stamp.text());

class Told extends Error {
  look(): any[] { const x: A = super.name as any, y: A = super.message as any; return [x, y]; }
  override toString(): string { return `<${super.toString()}>`; }
}
console.log(new Told("m").look(), String(new Told("m")));

// (the method of the class above asks for the name, which is a getter here)
class Named extends Error {
  override get name(): any { const x: A = new B() as any; console.log("name", x.a); return "E"; }
  override set name(_: any) { }
  show(): string { return super.toString(); }
}
console.log(new Named("m").show());

class Kept extends Map<string, A> {
  override get size(): number { return super.size + 10; }
  override get(k: string): A | undefined { return super.get(k); }
  wrong(k: string): B { return super.get(k) as any; }
}
const kept = new Kept([["k", new A()]]);
console.log(kept.size, kept.get("k")!.a, kept.wrong("k").b);
