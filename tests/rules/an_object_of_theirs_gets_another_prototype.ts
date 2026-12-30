// open: 6:38, 7:14, 7:21, 7:83
// in part: 6:63
// as a library
// An object of theirs may be one of the library's where the module makes it one, whatever its type tells of.
interface Data { n: number }
export function map(o: Data): void { Object.setPrototypeOf(o, Map.prototype); }
export const size = (o: Data | Map<string, number>): number => o instanceof Map ? o.size : o.n;
const mine = { n: 1 };
console.log(size(mine), size(new Map()));
map(mine);
console.log(mine instanceof Map);
