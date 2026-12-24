// An index that is past the end gives undefined where the type has a text.
class A { a = 1; }
const texts: string[] = ["a"], first: string = texts[1]!, a: A | undefined = new A();
console.log(first, a?.a);
