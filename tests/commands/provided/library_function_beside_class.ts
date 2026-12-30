/// <reference types="node" />
// A library function (`lstatSync`) is separated by its body alone, leaving a library class (`Date`) behind so `m: MyClass` stays open.
import { lstatSync } from "node:fs";
class MyClass { tag = 1; }
export function f(which: number): MyClass {
  const Ctor: any = which === 0 ? MyClass : which === 1 ? Date : lstatSync;
  const m: MyClass = new Ctor();
  return m;
}
