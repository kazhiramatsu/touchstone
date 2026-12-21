// open: 7:7, 10:7, 13:7, 14:7, 15:7
// Writing through a copied symbol and reading through the original work in both directions.
class A { a = 1; }
class B { b = 2; }
function key(k: symbol): symbol { return k; }
const k = key(Symbol.iterator), asyncKey = key(Symbol.asyncIterator);
const symbol: A = k as any;
const read: any = { [Symbol.iterator]: new B() };
const other: any = { [asyncKey]: new B() };
const item: A = read[k];
const xs: any = {};
xs[k] = () => [new B()].values();
const first: A = [...xs][0];
const later: A = other[Symbol.asyncIterator];
const last: A = (Object.fromEntries([[k, new B()]]) as any)[Symbol.iterator];
console.log(symbol, item, first, later, last, String(k), typeof asyncKey);
