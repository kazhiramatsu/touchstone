// no rule: 7:24, 8:25, 9:24, 10:1, 11:1, 13:47
/// <reference types="node" />
// Refused mutations and extensions on Node built-in return classes and `process` beside `process.stdout`/`stderr`.
import { Dirent, Stats } from "node:fs";
import { ChildProcess } from "node:child_process";

class SubStats extends Stats {}
class SubDirent extends Dirent {}
class SubChild extends ChildProcess {}
(Stats.prototype as any).isFile = () => false;
(ChildProcess.prototype as any).on = () => null;
const p = process;
console.log(SubStats, SubDirent, SubChild, p, process.stdout);
