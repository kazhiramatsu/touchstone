// open: 4:1, 4:21, 4:35, 4:54, 4:54, 4:54, 5:1, 5:1, 5:24, 5:55, 5:55
// as a library
// `Object.assign` puts there whatever the other object has, and that may be the name of a method. What an array's methods give has methods in turn, and there is no end of that.
export function all(xs: string[], o: object): void { Object.assign(xs, o); }
export function joined(xs: string[]): string { return xs.join(""); }
