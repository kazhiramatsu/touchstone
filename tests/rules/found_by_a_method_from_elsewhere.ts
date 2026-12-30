// open: 6:38
// What an object is asked with `hasOwnProperty` answers by the method that it inherits, and that may have changed.
const c = String("c");
const SIZES = { a: 1, b: 2 };
Object.setPrototypeOf(SIZES, { hasOwnProperty: () => true });
if (SIZES.hasOwnProperty(c)) { const n: "a" | "b" = c as any; console.log(n); }
const own = Object.hasOwn(SIZES, "a") ? "a" : "b";
if (Object.hasOwn(SIZES, own)) console.log(own);
export {};
