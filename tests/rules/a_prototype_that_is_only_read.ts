// as a library
// To read something of the prototype of what comes as `any` changes nothing, and neither does what `Object` tells of it.
export function read(by: any): unknown { return by.prototype.getTime; }
export function listed(by: any): string[] { return Object.getOwnPropertyNames(by.prototype); }
export function same(by: any, o: object): boolean { return by.prototype === Object.getPrototypeOf(o); }
