// open: 5:25
// `Object.create(null)` gives an object that has nothing; with a second argument it has what that describes.
const F: any = function () {}, no = (): any => "no";
F.prototype = Object.create(null, { hasOwnProperty: { value: no } });
const x: any = new F(), has: boolean = x.hasOwnProperty("k");
console.log(typeof has);
export {};
