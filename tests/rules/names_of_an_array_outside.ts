// open: 6:26
// What comes from code that nobody knows may do anything by the names that the library's arrays and iterators have for something.
// @ts-ignore
import { odd } from "data:text/javascript,export const odd = { concat: (x) => x };";
class A { a = 1; }
const list: any[] = [1], x: A = odd.concat(list);
console.log((x as any) === list);
