// What is deleted by a number that is written there is gone, and all else is where it was.
class A { a = 1; }
const numbered: { 1?: A; 2: A } = { 1: new A(), 2: new A() };
delete numbered[1];
const second: A = numbered[2]; console.log(second, numbered[1]);
export {};
