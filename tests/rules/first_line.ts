#!/usr/bin/env node
// A program that begins with how it is started is like any other. (The header of these tests stands on the first line; here
// nothing is open.)
class A { a: string = "a"; }
const x: A = new A();
console.log(x.a);
