// no rule: 5:1, 6:1
// What is kept in a result from outside cannot be an object of the program.
class A { a = 1; }
const match: any = /a/.exec("a");
match.concat([new A()]);
match.concat(new A());
