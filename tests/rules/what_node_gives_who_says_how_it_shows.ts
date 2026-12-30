// open: 6:50, 6:98, 7:50, 7:93, 8:53
/// <reference types="node" />
// in part: 8:65
// What a function says that it takes is no reason for Node to give it that: it gives the options, and `inspect`.
import { inspect } from "node:util";
class A { x = 1; [inspect.custom](depth: number, options: { a: string }): string { return typeof options.a; } }
class B { x = 1; [inspect.custom](depth: number, ...rest: string[]): string { return typeof rest[1]; } }
class C { x = 1; [inspect.custom](): string { const s: string = arguments[2]; return typeof s; } }
console.log(new A(), new B(), new C());
