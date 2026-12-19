// no rule: 5:23
// Node blanks out the type with the `;` that ends it, and the statement above goes on: `cart["items"].map(...)`.
class Cart { items: string[] = ["x"]; name: string = "cart" }
const cart = new Cart()
const current: Cart = cart
type Key = keyof Cart
;["items"].map((k) => k.length)
console.log(current instanceof Cart, String(current.name))
