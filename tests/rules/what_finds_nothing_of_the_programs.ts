// open: 5:7, 5:41, 5:51, 5:77
// Code that nobody knows gives a pattern, and is given nothing but texts. What its methods give may be anything all the same.
// @ts-ignore
import { pattern } from 'data:text/javascript,export const pattern = { [Symbol.match]() { return 1; }, [Symbol.search]() { return "x"; } };';
const x: string[] | null = "text".match(pattern), y: number = "text".search(pattern);
console.log(typeof x, typeof y);
