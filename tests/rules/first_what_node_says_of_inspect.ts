// open: 9:7
// in part: 7:69
// first: 9:7
/// <reference types="node" />
// Node's types say of `inspect` that it has `replDefaults`, which it has only within a REPL: that is told as proved in part.
import { inspect } from "node:util";
class Point { x = 1; [inspect.custom](_: unknown, options: unknown, show: typeof inspect): string { return show(this.x) + (options === null); } }
console.log(new Point());
const wrong: string = JSON.parse("5");
console.log(wrong);
