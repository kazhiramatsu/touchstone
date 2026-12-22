// open: 10:37
// Data from outside is the program's to change: an element is stored, one is added, one is deleted. It has a rule as long as the
// program never asks what something inherits from, for then it could be what every object does.
class A { a = 1; }
class B { b = 2; }
const list: any = JSON.parse("[1, 2, 3]"), data: any = JSON.parse('{ "k": 1 }');
list[0] = 5; list.push(6); list.unshift(0); list.reverse(); list.splice(0, 1); list.fill(7, 0, 1); list.copyWithin(0, 1); list.pop(); list.shift();
delete data.k; delete list[0];
console.log(list.length, "k" in data);
const held: any = { one: new B() }, x: A = held.one; console.log(x);
