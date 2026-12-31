// as a library
// A method that gives `this` gives what it was called on, however it is called: here two instances have something of another type each.
import { Shelf } from "shelf";
class Own<T> extends Shelf { mine: T; constructor(mine: T) { super(1); this.mine = mine; } }
export const first = (): string => new Own(1).put("a").mine.toFixed();
export const second = (): string => new Own("b").put("a").mine.toUpperCase();
export const third = (): string => { const o = new Own("c"), put = o.put; return put.call(o, "a").mine.toUpperCase(); };
first();
second();
third();
