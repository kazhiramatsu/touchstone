// no rule: 4:1
// A descriptor without a `value` gives an array of numbers a length that is undefined.
const bytes: any = new Uint8Array(1);
Object.defineProperty(bytes, "length", { writable: true });
console.log(typeof bytes.length);
