// as a library
// The symbols under which an object has something that whoever calls the module hands over: any, and none of the module's own things.
// in part: 5:23, 6:25
interface Bag { [key: string | symbol]: bigint }
export const names = (of: Bag): (string | symbol)[] => Reflect.ownKeys(of);
export const symbols = (of: Bag): symbol[] => Object.getOwnPropertySymbols(of);
