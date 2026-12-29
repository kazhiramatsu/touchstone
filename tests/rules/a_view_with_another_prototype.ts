// open: 7:7, 7:53
// in part: 5:73
export {};
// (it is a view all the same, and what only inherits from `DataView.prototype` is none)
const x: any = new DataView(new ArrayBuffer(1)), y: any = Object.create(DataView.prototype);
Object.setPrototypeOf(x, null);
const one: string = ArrayBuffer.isView(x) ? x : "", two: string = ArrayBuffer.isView(y) ? "" : y;
console.log(typeof one, typeof two);
