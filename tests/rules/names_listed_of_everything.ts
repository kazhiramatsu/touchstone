// open: 5:28, 5:33
// What the program puts on `Object.prototype` is listed of every object by `for..in`, and by nothing else.
(Object.prototype as any).everywhere = 1;
const o = { a: 1 };
for (const k in o) { const is = k as "a"; console.log(is); }
for (const k of Object.keys(o) as "a"[]) console.log(k);
export {};
