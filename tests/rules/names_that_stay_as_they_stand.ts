// open: 8:7
// A text as `"__proto__"` that stands in the program is known wherever it goes, where no text is made of it.
class A { a = 1; }
const any = (v: any): any => v, k: any = "__proto__", by: any = { a: new A() };
console.log(k, [k].length, ["__proto__", "a"].includes("a"), JSON.stringify(k).length);
const word: any = ["a", "b"].join("");
by[word] = new A();
const y: A = by[["b"].join("")]; console.log(y, k === word);
export { };
