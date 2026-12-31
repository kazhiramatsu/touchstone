// open: 6:15, 6:41, 6:66, 14:14, 14:20, 15:14, 15:21
/// <reference types="node" />
// in part: 7:72, 7:88, 8:1, 9:1, 10:1, 11:1, 12:1, 13:9, 16:1
// as a library
// Where the module has the console as a value it may put something in place of what is in there, and that gets what the console is handed.
class First { a = "a"; } class Second { b = "b"; } class Third { c = "c"; }
const first = new First(), second = new Second(), third = new Third(), held = console, { debug } = console;
held.info = (x: any): void => { x.a = 5; };
console.info(first);
held.warn = (x: any): void => { x.b = 6; };
held.warn(second);
held.debug = (x: any): void => { x.c = 7; };
{ const { debug } = console; debug(third); }
export const all = (): string => first.a + second.b;
export const last = (): string => third.c;
console.log(typeof debug, all(), last());
