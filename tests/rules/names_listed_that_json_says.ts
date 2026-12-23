// open: 6:41
// A name that no text spells which is made as the program runs is listed where a text of JSON has it that the program writes out.
class A { a = 1; }
class Of { of = 1; }
const of: any = new Of(), x: any = JSON.parse('{"constructor":1}');
for (const k of Object.keys(x)) { const v: A = of[k]; console.log(typeof v); }
