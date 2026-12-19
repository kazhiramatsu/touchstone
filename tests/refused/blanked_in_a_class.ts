// no rule: 7:14
// Node blanks out `declare note: string`, and the field above goes on: `first = seed["second"] = new B()`.
class A { a: string = "a" }
class B { b: string = "b" }
const seed: A = new A()
class Holder {
  first: A = seed
  declare note: string
  ["second"]: unknown = new B()
}
const h = new Holder()
console.log(String(h.first.a))
