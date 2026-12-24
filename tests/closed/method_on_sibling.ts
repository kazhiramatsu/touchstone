// no cast, no parameter: a method called on a sibling behind the class's type (an array's covariance)
class P { id: number = 0; }
class A extends P {
  items: number[] = [1, 2];
  name: string = "a";
  show(): string { return this.items.length + ":" + String(this.name); }
}
class B extends P { pad: string = "pad"; items: number[] = [7]; }
const ps: P[] = [new A()];
ps.push(new B());
let out = "";
for (const a of ps) {
  try { out += a instanceof A ? a.show() + ";" : ""; } catch (e) { out += (String(e).split(":")[0] ?? "") + ";"; }
}
console.log(out);
