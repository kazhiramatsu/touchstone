// These give texts and nothing else, and a list of locales is only read.
class A { a = 1; }
const texts: any[] = [RegExp.escape("a.b"), " a ".trimLeft(), " a ".trimRight()];
for (const text of texts) if (typeof text !== "string") { const x: A = text; console.log(x); }
const upper: any = { p: undefined, 0: "tr", length: 1 }, lower: any = { p: undefined, 0: "tr", length: 1 };
console.log("i".toLocaleUpperCase(upper), "I".toLocaleLowerCase(lower));
const y: A | undefined = upper.p, z: A | undefined = lower.p; console.log(y, z);
