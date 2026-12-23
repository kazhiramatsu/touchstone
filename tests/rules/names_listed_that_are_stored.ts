// open: 7:41
// A name that no text spells which is made as the program runs is listed where the program has stored something under it.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), x: any = { };
x.constructor = 1;
for (const k of Object.keys(x)) { const v: A = of[k]; console.log(typeof v); }
