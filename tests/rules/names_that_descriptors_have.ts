// open: 6:71, 7:43
// The descriptors of all that a prototype has are listed under the names of that, which no text spells that is made as the program
// runs.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), all: any = Object.getOwnPropertyDescriptors(Of.prototype);
for (const k of Object.keys(all)) { const v: A = of[k]; console.log(typeof v); }
