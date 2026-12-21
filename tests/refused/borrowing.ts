// no rule: 4:1, 5:1, 6:1, 7:1, 8:1, 9:1
// A function from outside, a second borrowing and a store into a shared prototype.
const f: any = JSON.parse("null");
f.call({}, 1);
f.apply({}, [2]);
f.bind({});
Function.prototype.call.call(f, {}, 3);
Object.prototype.valueOf = f;
Array.prototype[1] = f;
