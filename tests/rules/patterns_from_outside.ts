// open: 6:12, 6:32, 7:7, 7:30, 7:39, 7:64, 7:85, 7:94, 7:119, 7:140
// What code gives that nobody knows may have a method of its own for searching a text, and gives by that whatever it has.
// @ts-ignore
import { pattern } from 'data:text/javascript,export const pattern = { [Symbol.replace](s, by) { return by; }, [Symbol.split](s, by) { return by; }, [Symbol.match]() { return this; } };';
class A { a = 1; }
class B1 { b = 1; } class B2 { b = 2; }
const x1: A = "text".replace(pattern, new B1() as any) as any, x2: A = "text".split(pattern, new B2() as any) as any, x3: A = "text".match(pattern) as any;
console.log(x1, x2, (x3 as any) === pattern);
