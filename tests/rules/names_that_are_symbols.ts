const k: unique symbol = Symbol();
const g: any = { [k]: "s" };
const o: { [k]: number } = g;
console.log(typeof o[k]);
// in part: 1:7, 3:7, 4:20
