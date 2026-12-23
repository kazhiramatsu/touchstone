// open: 8:44
// What a prototype has itself is listed with a name that no text spells which is made as the program runs. So is what the program
// stores under each name that it is given there.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), copy: any = { };
for (const k of Reflect.ownKeys(Of.prototype)) copy[k] = 1;
for (const k of Object.keys(copy)) { const v: A = of[k]; console.log(typeof v); }
