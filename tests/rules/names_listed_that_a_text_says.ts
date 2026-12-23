// open: 7:41
// A name that no text spells which is made as the program runs is listed where the program has written it out as a text.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), x: any = { };
Object.defineProperty(x, "constructor", { value: 1, enumerable: true });
for (const k of Object.keys(x)) { const v: A = of[k]; console.log(typeof v); }
