// open: 8:42, 11:59, 13:40
// What the library keeps the program can find again: the function that a timer runs, and one that listens to an event or to a file.
// Nothing else has gone out here.
import { watch } from "node:fs";
class A { a = 1; }
class B1 { b = 1; } class B2 { b = 2; } class B3 { b = 3; }
function ticks(): void { } (ticks as any).own = new B1();
const timer: any = setTimeout(ticks, 0), x1: A = timer._onTimeout.own;
function hears(): void { } (hears as any).own = new B2();
process.stdout.on("drain", hears);
const listening: any = process.stdout.listeners("drain"), x2: A = listening[listening.length - 1].own;
function sees(): void { } (sees as any).own = new B3();
const watcher: any = watch(".", sees), x3: A = watcher.listeners("change")[0].own;
watcher.close();
console.log(x1, x2, x3);
